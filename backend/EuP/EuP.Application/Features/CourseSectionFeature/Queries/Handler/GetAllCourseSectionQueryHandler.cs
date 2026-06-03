using AutoMapper;
using AutoMapper.QueryableExtensions;
using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Features.CourseSectionFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseSectionFeature.Queries.Handler
{
    public class GetAllCourseSectionQueryHandler : IRequestHandler<GetAllCourseSectionQuery, Response<PagedList<CourseSectionDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllCourseSectionQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<PagedList<CourseSectionDto>>> Handle(GetAllCourseSectionQuery request, CancellationToken cancellationToken)
        {
            IQueryable<CourseSection> query = _context.Set<CourseSection>()
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();

                query = query.Where(x =>
                    x.TitleAr.Contains(search) ||
                    x.TitleEn.Contains(search));
            }

            if (request.Param.CourseId.HasValue)
            {
                query = query.Where(x => x.CourseId == request.Param.CourseId.Value);
            }

            var projectedQuery = query
                .OrderBy(x => x.Order)
                .ProjectTo<CourseSectionDto>(_mapper.ConfigurationProvider);

            var data = await PagedList<CourseSectionDto>.ToPagedListAsync(
                projectedQuery,
                request.Param.PageNumber,
                request.Param.PageSize,
                cancellationToken);

            return new Response<PagedList<CourseSectionDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
