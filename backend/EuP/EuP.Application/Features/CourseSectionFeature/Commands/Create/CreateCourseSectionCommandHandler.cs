using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Create
{
    public class CreateCourseSectionCommandHandler : IRequestHandler<CreateCourseSectionCommand, Response<CourseSectionDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<CreateCourseSectionCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public CreateCourseSectionCommandHandler(
            ApplicationDbContext context,
            IMapper mapper,
            ILogger<CreateCourseSectionCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseSectionDto>> Handle(CreateCourseSectionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseSectionDto>(
                    _context, _currentUserService, request.body.CourseId, cancellationToken);
                if (authError != null)
                    return authError;

                var entity = _mapper.Map<CourseSection>(request.body);
                entity.CreatedBy = request.userId.ToString();
                _context.CourseSections.Add(entity);

                var created = await _context.SaveChangesAsync(cancellationToken);

                if (created > 0)
                    return new Response<CourseSectionDto>
                    {
                        Data = _mapper.Map<CourseSectionDto>(entity),
                        Succeeded = true,
                        Message = "Created Successfully",
                        HttpStatusCode = HttpStatusCode.Created
                    };

                throw new Exception("Error while creating CourseSection");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error when trying to create CourseSection: {ex.Message} {ex.InnerException?.Message}");
                throw;
            }
        }
    }

}
