using AutoMapper;
using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Create
{
    public class CreateCourseCategoryCommandHandler : IRequestHandler<CreateCourseCategoryCommand, Response<CourseCategoryDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ILogger<CreateCourseCategoryCommandHandler> _logger;

        public CreateCourseCategoryCommandHandler(ApplicationDbContext context, IMapper mapper, ILogger<CreateCourseCategoryCommandHandler> logger)
        {
            _context = context;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<Response<CourseCategoryDto>> Handle(CreateCourseCategoryCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var codeExists = await _context.CourseCategories
                    .AnyAsync(x => x.Code == request.body.Code && !x.IsDeleted, cancellationToken);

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

                var entity = _mapper.Map<CourseCategory>(request.body);
                entity.CreatedBy = request.userId.ToString();
                _context.CourseCategories.Add(entity);

                var created = await _context.SaveChangesAsync(cancellationToken);

                if (created > 0)
                    return new Response<CourseCategoryDto>
                    {
                        Data = _mapper.Map<CourseCategoryDto>(entity),
                        Succeeded = true,
                        Message = "Created Successfully",
                        HttpStatusCode = HttpStatusCode.Created
                    };

                throw new Exception("Error while creating CourseCategory");
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error when trying to create CourseCategory: {ex.Message} {ex.InnerException?.Message}");
                throw;
            }
        }
    }

}
