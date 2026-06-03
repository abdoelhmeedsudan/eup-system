using AutoMapper;
using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Application.Features.CourseCategoryFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseCategoryFeature.Queries.Handler
{



    public class GetCourseCategoryByIdQueryHandler : IRequestHandler<GetCourseCategoryDtoByIdQuery, Response<CourseCategoryDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCourseCategoryByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<CourseCategoryDto>> Handle(GetCourseCategoryDtoByIdQuery request,
            CancellationToken cancellationToken)
        {
            var CourseCategory = await _context.Set<CourseCategory>()
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (CourseCategory == null)
            {
                return new Response<CourseCategoryDto>
                {
                    Succeeded = false,
                    Message = "CourseCategory not found",
                    HttpStatusCode = System.Net.HttpStatusCode.NotFound
                };
            }

            var mappedResult = _mapper.Map<CourseCategoryDto>(CourseCategory);

            return new Response<CourseCategoryDto>
            {
                Data = mappedResult,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
