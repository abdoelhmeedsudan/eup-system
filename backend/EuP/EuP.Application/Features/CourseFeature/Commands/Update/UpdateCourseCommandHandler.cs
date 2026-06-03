using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseDtos;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseFeature.Commands.Update
{
    public class UpdateCourseCommandHandler : IRequestHandler<UpdateCourseCommand, Response<CourseDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<UpdateCourseCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public UpdateCourseCommandHandler(
            ApplicationDbContext context, 
            IMapper mapper, 
            ILogger<UpdateCourseCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseDto>> Handle(UpdateCourseCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.Courses
                    .FirstOrDefaultAsync(x => x.Id == request.body.Id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("Course with Id {Id} not found", request.body.Id);
                    return new Response<CourseDto>
                    {
                        Succeeded = false,
                        Message = "Course not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseDto>(
                    _context, _currentUserService, entity.Id, cancellationToken);
                if (authError != null)
                    return authError;

                // Update entity properties
                entity.TitleAr = request.body.TitleAr;
                entity.TitleEn = request.body.TitleEn;
                entity.SubtitleAr = request.body.SubtitleAr;
                entity.SubtitleEn = request.body.SubtitleEn;
                entity.DescriptionAr = request.body.DescriptionAr;
                entity.DescriptionEn = request.body.DescriptionEn;
                entity.CategoryId = request.body.CategoryId;
                entity.Level = request.body.Level;
                entity.Price = request.body.Price;
                entity.Currency = request.body.Currency;
                entity.CoverImageUrl = request.body.CoverImageUrl;
                entity.PromoVideoUrl = request.body.PromoVideoUrl;
                entity.EstimatedDurationMinutes = request.body.EstimatedDurationMinutes;
                entity.Status = request.body.Status;
                entity.ModifiedBy = _currentUserService.GetUserId() ?? request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.Courses.Update(entity);
                var updated = await _context.SaveChangesAsync(cancellationToken);

                if (updated > 0)
                {
                    _logger.LogInformation("Course {Id} updated successfully", request.body.Id);
                    return new Response<CourseDto>
                    {
                        Data = _mapper.Map<CourseDto>(entity),
                        Succeeded = true,
                        Message = "Updated Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while updating Course");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to update Course {Id}: {Message}", 
                    request.body.Id, ex.Message);
                throw;
            }
        }
    }
}
