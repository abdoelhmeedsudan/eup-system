using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseFeature.Commands.Create
{
    public class CreateCourseCommandHandler : IRequestHandler<CreateCourseCommand, Response<CourseDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<CreateCourseCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public CreateCourseCommandHandler(
            ApplicationDbContext context,
            IMapper mapper,
            ILogger<CreateCourseCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseDto>> Handle(CreateCourseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var authError = await CourseAuthorizationHelper.EnsureInstructorOrAdminAsync<CourseDto>(
                    _currentUserService, cancellationToken);
                if (authError != null)
                    return authError;

                var instructorId = _currentUserService.GetUserId()!;
                var entity = _mapper.Map<Course>(request.body);
                entity.InstructorId = instructorId;
                entity.CreatedBy = instructorId;
                _context.Courses.Add(entity);

                var created = await _context.SaveChangesAsync(cancellationToken);

                if (created > 0)
                    return new Response<CourseDto>
                    {
                        Data = _mapper.Map<CourseDto>(entity),
                        Succeeded = true,
                        Message = "Created Successfully",
                        HttpStatusCode = HttpStatusCode.Created
                    };

                throw new Exception("Error while creating Course");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error when trying to create Course: {ex.Message} {ex.InnerException?.Message}");
                throw;
            }
        }
    }

}
