using EuP.Application.Common;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Delete
{
    public class DeleteCourseSectionCommandHandler : IRequestHandler<DeleteCourseSectionCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteCourseSectionCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public DeleteCourseSectionCommandHandler(
            ApplicationDbContext context, 
            ILogger<DeleteCourseSectionCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<bool>> Handle(DeleteCourseSectionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseSections
                    .Include(x => x.Lessons)
                    .FirstOrDefaultAsync(x => x.Id == request.id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseSection with Id {Id} not found", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "CourseSection not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<bool>(
                    _context, _currentUserService, entity.CourseId, cancellationToken);
                if (authError != null)
                    return authError;

                if (entity.Lessons != null && entity.Lessons.Any(l => !l.IsDeleted))
                {
                    _logger.LogWarning("Cannot delete CourseSection {Id} because it has associated lessons", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Cannot delete CourseSection because it has associated lessons. Please remove lessons first.",
                        HttpStatusCode = HttpStatusCode.BadRequest
                    };
                }

                entity.IsDeleted = true;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseSections.Update(entity);
                var deleted = await _context.SaveChangesAsync(cancellationToken);

                if (deleted > 0)
                {
                    _logger.LogInformation("CourseSection {Id} deleted successfully", request.id);
                    return new Response<bool>
                    {
                        Data = true,
                        Succeeded = true,
                        Message = "Deleted Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while deleting CourseSection");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to delete CourseSection {Id}: {Message}", 
                    request.id, ex.Message);
                throw;
            }
        }
    }
}
