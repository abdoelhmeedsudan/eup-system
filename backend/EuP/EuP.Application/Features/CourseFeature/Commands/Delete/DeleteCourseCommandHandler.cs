using EuP.Application.Common;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseFeature.Commands.Delete
{
    public class DeleteCourseCommandHandler : IRequestHandler<DeleteCourseCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteCourseCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public DeleteCourseCommandHandler(
            ApplicationDbContext context, 
            ILogger<DeleteCourseCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<bool>> Handle(DeleteCourseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.Courses
                    .Include(x => x.Sections)
                    .Include(x => x.Enrollments)
                    .FirstOrDefaultAsync(x => x.Id == request.id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("Course with Id {Id} not found", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Course not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<bool>(
                    _context, _currentUserService, entity.Id, cancellationToken);
                if (authError != null)
                    return authError;

                // Check if course has associated sections or enrollments
                if (entity.Sections != null && entity.Sections.Any(s => !s.IsDeleted))
                {
                    _logger.LogWarning("Cannot delete Course {Id} because it has associated sections", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Cannot delete Course because it has associated sections. Please remove sections first.",
                        HttpStatusCode = HttpStatusCode.BadRequest
                    };
                }

                if (entity.Enrollments != null && entity.Enrollments.Any(e => !e.IsDeleted))
                {
                    _logger.LogWarning("Cannot delete Course {Id} because it has associated enrollments", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Cannot delete Course because it has associated enrollments.",
                        HttpStatusCode = HttpStatusCode.BadRequest
                    };
                }

                // Soft delete
                entity.IsDeleted = true;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.Courses.Update(entity);
                var deleted = await _context.SaveChangesAsync(cancellationToken);

                if (deleted > 0)
                {
                    _logger.LogInformation("Course {Id} deleted successfully", request.id);
                    return new Response<bool>
                    {
                        Data = true,
                        Succeeded = true,
                        Message = "Deleted Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while deleting Course");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to delete Course {Id}: {Message}", 
                    request.id, ex.Message);
                throw;
            }
        }
    }
}
