using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Create
{
    public class CreateCourseLessonCommandHandler : IRequestHandler<CreateCourseLessonCommand, Response<CourseLessonDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<CreateCourseLessonCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public CreateCourseLessonCommandHandler(
            ApplicationDbContext context,
            IMapper mapper,
            ILogger<CreateCourseLessonCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseLessonDto>> Handle(CreateCourseLessonCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var courseId = await CourseAuthorizationHelper.GetCourseIdForSectionAsync(
                    _context, request.body.SectionId, cancellationToken);
                if (!courseId.HasValue)
                {
                    return new Response<CourseLessonDto>
                    {
                        Succeeded = false,
                        Message = "Section not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseLessonDto>(
                    _context, _currentUserService, courseId.Value, cancellationToken);
                if (authError != null)
                    return authError;

                var entity = _mapper.Map<CourseLesson>(request.body);
                entity.CreatedBy = request.userId.ToString();
                _context.CourseLessons.Add(entity);

                var created = await _context.SaveChangesAsync(cancellationToken);

                if (created > 0)
                    return new Response<CourseLessonDto>
                    {
                        Data = _mapper.Map<CourseLessonDto>(entity),
                        Succeeded = true,
                        Message = "Created Successfully",
                        HttpStatusCode = HttpStatusCode.Created
                    };

                throw new Exception("Error while creating CourseLesson");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error when trying to create CourseLesson: {ex.Message} {ex.InnerException?.Message}");
                throw;
            }
        }
    }

}
