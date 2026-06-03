using AutoMapper;
using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Update
{
    public class UpdateCourseCategoryCommandHandler : IRequestHandler<UpdateCourseCategoryCommand, Response<CourseCategoryDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<UpdateCourseCategoryCommandHandler> _logger;

        public UpdateCourseCategoryCommandHandler(
            ApplicationDbContext context, 
            IMapper mapper, 
            ILogger<UpdateCourseCategoryCommandHandler> logger)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<Response<CourseCategoryDto>> Handle(UpdateCourseCategoryCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _context.CourseCategories
                    .FirstOrDefaultAsync(x => x.Id == request.body.Id && !x.IsDeleted, cancellationToken);

                if (entity == null)
                {
                    _logger.LogWarning("CourseCategory with Id {Id} not found", request.body.Id);
                    return new Response<CourseCategoryDto>
                    {
                        Succeeded = false,
                        Message = "CourseCategory not found",
                        HttpStatusCode = HttpStatusCode.NotFound
                    };
                }

                // Check if Code is unique (excluding current entity)
                var codeExists = await _context.CourseCategories
                    .AnyAsync(x => x.Code == request.body.Code && x.Id != request.body.Id && !x.IsDeleted, cancellationToken);

                if (codeExists)
                {
                    _logger.LogWarning("CourseCategory with Code {Code} already exists", request.body.Code);
                    return new Response<CourseCategoryDto>
                    {
                        Succeeded = false,
                        Message = "A CourseCategory with this Code already exists",
                        HttpStatusCode = HttpStatusCode.BadRequest
                    };
                }

                // Update entity properties
                entity.Code = request.body.Code;
                entity.NameAr = request.body.NameAr;
                entity.NameEn = request.body.NameEn;
                entity.DescriptionAr = request.body.DescriptionAr;
                entity.DescriptionEn = request.body.DescriptionEn;
                entity.ModifiedBy = request.userId.ToString();
                entity.ModifiedOn = DateTime.UtcNow;

                _context.CourseCategories.Update(entity);
                var updated = await _context.SaveChangesAsync(cancellationToken);

                if (updated > 0)
                {
                    _logger.LogInformation("CourseCategory {Id} updated successfully", request.body.Id);
                    return new Response<CourseCategoryDto>
                    {
                        Data = _mapper.Map<CourseCategoryDto>(entity),
                        Succeeded = true,
                        Message = "Updated Successfully",
                        HttpStatusCode = HttpStatusCode.OK
                    };
                }

                throw new Exception("Error while updating CourseCategory");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error when trying to update CourseCategory {Id}: {Message}", 
                    request.body.Id, ex.Message);
                throw;
            }
        }
    }
}
