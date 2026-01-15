using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Delete
{
    public class DeleteCourseCategoryCommandHandler : IRequestHandler<DeleteCourseCategoryCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteCourseCategoryCommandHandler> _logger;

        public DeleteCourseCategoryCommandHandler(
            ApplicationDbContext context, 
            ILogger<DeleteCourseCategoryCommandHandler> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<Response<bool>> Handle(DeleteCourseCategoryCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseCategories
                    .Include(x => x.Courses)
                    .FirstOrDefaultAsync(x => x.Id == request.id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseCategory with Id {Id} not found", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "CourseCategory not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                // Check if category has associated courses
                if (entity.Courses != null && entity.Courses.Any(c => !c.IsDeleted))
                {
                    _logger.LogWarning("Cannot delete CourseCategory {Id} because it has associated courses", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "Cannot delete CourseCategory because it has associated courses. Please remove or reassign courses first.",
                        HttpStatusCode = HttpStatusCode.BadRequest
                    };
                }

                // Soft delete
                entity.IsDeleted = true;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseCategories.Update(entity);
                var deleted = await _context.SaveChangesAsync(cancellationToken);

                if (deleted > 0)
                {
                    _logger.LogInformation("CourseCategory {Id} deleted successfully", request.id);
                    return new Response<bool>
                    {
                        Data = true,
                        Succeeded = true,
                        Message = "Deleted Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while deleting CourseCategory");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to delete CourseCategory {Id}: {Message}", 
                    request.id, ex.Message);
                throw;
            }
        }
    }
}
