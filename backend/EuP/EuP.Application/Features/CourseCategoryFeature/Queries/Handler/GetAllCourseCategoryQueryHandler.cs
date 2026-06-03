using AutoMapper;
using AutoMapper.QueryableExtensions;
using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Application.Features.CourseCategoryFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseCategoryFeature.Queries.Handler
{
    public class GetAllCourseCategoryQueryHandler : IRequestHandler<GetAllCourseCategoryQuery, Response<PagedList<CourseCategoryDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllCourseCategoryQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<PagedList<CourseCategoryDto>>> Handle(GetAllCourseCategoryQuery request, CancellationToken cancellationToken)
        {
            IQueryable<CourseCategory> query = _context.Set<CourseCategory>()
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();

                query = query.Where(x =>
                    x.NameAr.Contains(search) ||
                    x.NameEn.Contains(search));
            }

            var projectedQuery = query
                .OrderByDescending(x => x.CreatedOn)
                .ProjectTo<CourseCategoryDto>(_mapper.ConfigurationProvider);

            var data = await PagedList<CourseCategoryDto>.ToPagedListAsync(
                projectedQuery,
                request.Param.PageNumber,
                request.Param.PageSize,
                cancellationToken);

            return new Response<PagedList<CourseCategoryDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
