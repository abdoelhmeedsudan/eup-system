using AutoMapper;
using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Update
{
    public class UpdateCourseEnrollmentCommandHandler : IRequestHandler<UpdateCourseEnrollmentCommand, Response<CourseEnrollmentDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<UpdateCourseEnrollmentCommandHandler> _logger;

        public UpdateCourseEnrollmentCommandHandler(
            ApplicationDbContext context, 
            IMapper mapper, 
            ILogger<UpdateCourseEnrollmentCommandHandler> logger)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<Response<CourseEnrollmentDto>> Handle(UpdateCourseEnrollmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseEnrollments
                    .FirstOrDefaultAsync(x => x.Id == request.body.Id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseEnrollment with Id {Id} not found", request.body.Id);
                    return new Response<CourseEnrollmentDto>
                    {
                        Succeeded = false,
                        Message = "CourseEnrollment not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                entity.StudentId = request.body.StudentId;
                entity.CourseId = request.body.CourseId;
                entity.Status = request.body.Status;
                entity.ProgressPercent = request.body.ProgressPercent;
                entity.CompletedOn = request.body.CompletedOn;
                entity.PaymentId = request.body.PaymentId;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseEnrollments.Update(entity);
                var updated = await _context.SaveChangesAsync(cancellationToken);

                if (updated > 0)
                {
                    _logger.LogInformation("CourseEnrollment {Id} updated successfully", request.body.Id);
                    return new Response<CourseEnrollmentDto>
                    {
                        Data = _mapper.Map<CourseEnrollmentDto>(entity),
                        Succeeded = true,
                        Message = "Updated Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while updating CourseEnrollment");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to update CourseEnrollment {Id}: {Message}", 
                    request.body.Id, ex.Message);
                throw;
            }
        }
    }
}
