using EuP.Application.Common;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Delete
{
    public class DeleteCourseLessonCommandHandler : IRequestHandler<DeleteCourseLessonCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteCourseLessonCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public DeleteCourseLessonCommandHandler(
            ApplicationDbContext context, 
            ILogger<DeleteCourseLessonCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<bool>> Handle(DeleteCourseLessonCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseLessons
                    .FirstOrDefaultAsync(x => x.Id == request.id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseLesson with Id {Id} not found", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "CourseLesson not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var courseId = await CourseAuthorizationHelper.GetCourseIdForLessonAsync(
                    _context, entity.Id, cancellationToken);
                if (!courseId.HasValue)
                {
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Course not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<bool>(
                    _context, _currentUserService, courseId.Value, cancellationToken);
                if (authError != null)
                    return authError;

                entity.IsDeleted = true;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseLessons.Update(entity);
                var deleted = await _context.SaveChangesAsync(cancellationToken);

                if (deleted > 0)
                {
                    _logger.LogInformation("CourseLesson {Id} deleted successfully", request.id);
                    return new Response<bool>
                    {
                        Data = true,
                        Succeeded = true,
                        Message = "Deleted Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while deleting CourseLesson");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to delete CourseLesson {Id}: {Message}", 
                    request.id, ex.Message);
                throw;
            }
        }
    }
}
