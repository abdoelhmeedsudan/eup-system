using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Update
{
    public class UpdateCourseLessonCommandHandler : IRequestHandler<UpdateCourseLessonCommand, Response<CourseLessonDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<UpdateCourseLessonCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public UpdateCourseLessonCommandHandler(
            ApplicationDbContext context, 
            IMapper mapper, 
            ILogger<UpdateCourseLessonCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseLessonDto>> Handle(UpdateCourseLessonCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseLessons
                    .FirstOrDefaultAsync(x => x.Id == request.body.Id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseLesson with Id {Id} not found", request.body.Id);
                    return new Response<CourseLessonDto>
                    {
                        Succeeded = false,
                        Message = "CourseLesson not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var courseId = await CourseAuthorizationHelper.GetCourseIdForLessonAsync(
                    _context, entity.Id, cancellationToken);
                if (!courseId.HasValue)
                {
                    return new Response<CourseLessonDto>
                    {
                        Succeeded = false,
                        Message = "Course not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseLessonDto>(
                    _context, _currentUserService, courseId.Value, cancellationToken);
                if (authError != null)
                    return authError;

                if (request.body.SectionId != entity.SectionId)
                {
                    var targetCourseId = await CourseAuthorizationHelper.GetCourseIdForSectionAsync(
                        _context, request.body.SectionId, cancellationToken);
                    if (!targetCourseId.HasValue)
                    {
                        return new Response<CourseLessonDto>
                        {
                            Succeeded = false,
                            Message = "CourseSection not found",
                            HttpStatusCode = HttpStatusCode.NotFound
                        };
                    }

                    var targetAuthError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseLessonDto>(
                        _context, _currentUserService, targetCourseId.Value, cancellationToken);
                    if (targetAuthError != null)
                        return targetAuthError;
                }

                entity.SectionId = request.body.SectionId;
                entity.TitleAr = request.body.TitleAr;
                entity.TitleEn = request.body.TitleEn;
                entity.ContentType = request.body.ContentType;
                entity.ContentAr = request.body.ContentAr;
                entity.ContentEn = request.body.ContentEn;
                entity.ContentUrl = request.body.ContentUrl;
                entity.DurationMinutes = request.body.DurationMinutes;
                entity.Order = request.body.Order;
                entity.IsFreePreview = request.body.IsFreePreview;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseLessons.Update(entity);
                var updated = await _context.SaveChangesAsync(cancellationToken);

                if (updated > 0)
                {
                    _logger.LogInformation("CourseLesson {Id} updated successfully", request.body.Id);
                    return new Response<CourseLessonDto>
                    {
                        Data = _mapper.Map<CourseLessonDto>(entity),
                        Succeeded = true,
                        Message = "Updated Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while updating CourseLesson");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to update CourseLesson {Id}: {Message}", 
                    request.body.Id, ex.Message);
                throw;
            }
        }
    }
}
