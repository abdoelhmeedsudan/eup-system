using AutoMapper;
using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Create
{
    public class CreateCourseEnrollmentCommandHandler : IRequestHandler<CreateCourseEnrollmentCommand, Response<CourseEnrollmentDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<CreateCourseEnrollmentCommandHandler> _logger;

        public CreateCourseEnrollmentCommandHandler(ApplicationDbContext context, IMapper mapper, ILogger<CreateCourseEnrollmentCommandHandler> logger)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<Response<CourseEnrollmentDto>> Handle(CreateCourseEnrollmentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = _mapper.Map<CourseEnrollment>(request.body);
                entity.CreatedBy = request.userId.ToString();
                _context.CourseEnrollments.Add(entity);

                var created = await _context.SaveChangesAsync(cancellationToken);

                if (created > 0)
                    return new Response<CourseEnrollmentDto>
                    {
                        Data = _mapper.Map<CourseEnrollmentDto>(entity),
                        Succeeded = true,
                        Message = "Created Successfully",
                        HttpStatusCode = HttpStatusCode.Created
                    };

                throw new Exception("Error while creating CourseEnrollment");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error when trying to create CourseEnrollment: {ex.Message} {ex.InnerException?.Message}");
                throw;
            }
        }
    }

}
