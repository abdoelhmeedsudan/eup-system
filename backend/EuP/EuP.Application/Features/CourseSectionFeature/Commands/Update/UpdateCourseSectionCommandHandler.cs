using AutoMapper;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Features.CourseFeature;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Update
{
    public class UpdateCourseSectionCommandHandler : IRequestHandler<UpdateCourseSectionCommand, Response<CourseSectionDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<UpdateCourseSectionCommandHandler> _logger;
        private readonly ICurrentUserService _currentUserService;

        public UpdateCourseSectionCommandHandler(
            ApplicationDbContext context, 
            IMapper mapper, 
            ILogger<UpdateCourseSectionCommandHandler> logger,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseSectionDto>> Handle(UpdateCourseSectionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseSections
                    .FirstOrDefaultAsync(x => x.Id == request.body.Id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseSection with Id {Id} not found", request.body.Id);
                    return new Response<CourseSectionDto>
                    {
                        Succeeded = false,
                        Message = "CourseSection not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                var authError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseSectionDto>(
                    _context, _currentUserService, entity.CourseId, cancellationToken);
                if (authError != null)
                    return authError;

                if (request.body.CourseId != entity.CourseId)
                {
                    var targetAuthError = await CourseAuthorizationHelper.EnsureCanManageCourseAsync<CourseSectionDto>(
                        _context, _currentUserService, request.body.CourseId, cancellationToken);
                    if (targetAuthError != null)
                        return targetAuthError;
                }

                entity.CourseId = request.body.CourseId;
                entity.TitleAr = request.body.TitleAr;
                entity.TitleEn = request.body.TitleEn;
                entity.Order = request.body.Order;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseSections.Update(entity);
                var updated = await _context.SaveChangesAsync(cancellationToken);

                if (updated > 0)
                {
                    _logger.LogInformation("CourseSection {Id} updated successfully", request.body.Id);
                    return new Response<CourseSectionDto>
                    {
                        Data = _mapper.Map<CourseSectionDto>(entity),
                        Succeeded = true,
                        Message = "Updated Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while updating CourseSection");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to update CourseSection {Id}: {Message}", 
                    request.body.Id, ex.Message);
                throw;
            }
        }
    }
}
