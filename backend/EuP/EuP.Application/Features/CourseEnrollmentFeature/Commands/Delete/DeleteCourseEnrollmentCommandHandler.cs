using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Delete
{
    public class DeleteCourseEnrollmentCommandHandler : IRequestHandler<DeleteCourseEnrollmentCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteCourseEnrollmentCommandHandler> _logger;

        public DeleteCourseEnrollmentCommandHandler(
            ApplicationDbContext context, 
            ILogger<DeleteCourseEnrollmentCommandHandler> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<Response<bool>> Handle(DeleteCourseEnrollmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseEnrollments
                    .FirstOrDefaultAsync(x => x.Id == request.id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseEnrollment with Id {Id} not found", request.id);
                    return new Response<bool>
                    {
                        Data = false,
                        Succeeded = false,
                        Message = "CourseEnrollment not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                entity.IsDeleted = true;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseEnrollments.Update(entity);
                var deleted = await _context.SaveChangesAsync(cancellationToken);

                if (deleted > 0)
                {
                    _logger.LogInformation("CourseEnrollment {Id} deleted successfully", request.id);
                    return new Response<bool>
                    {
                        Data = true,
                        Succeeded = true,
                        Message = "Deleted Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while deleting CourseEnrollment");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to delete CourseEnrollment {Id}: {Message}", 
                    request.id, ex.Message);
                throw;
            }
        }
    }
}
