using AutoMapper;
using AutoMapper.QueryableExtensions;
using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Features.CourseLessonFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseLessonFeature.Queries.Handler
{
    public class GetAllCourseLessonQueryHandler : IRequestHandler<GetAllCourseLessonQuery, Response<PagedList<CourseLessonDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllCourseLessonQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<PagedList<CourseLessonDto>>> Handle(GetAllCourseLessonQuery request, CancellationToken cancellationToken)
        {
            IQueryable<CourseLesson> query = _context.Set<CourseLesson>()
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();

                query = query.Where(x =>
                    x.TitleAr.Contains(search) ||
                    x.TitleEn.Contains(search));
            }

            if (request.Param.SectionId.HasValue)
            {
                query = query.Where(x => x.SectionId == request.Param.SectionId.Value);
            }

            if (request.Param.ContentType.HasValue)
            {
                query = query.Where(x => x.ContentType == request.Param.ContentType.Value);
            }

            var projectedQuery = query
                .OrderBy(x => x.Order)
                .ProjectTo<CourseLessonDto>(_mapper.ConfigurationProvider);

            var data = await PagedList<CourseLessonDto>.ToPagedListAsync(
                projectedQuery,
                request.Param.PageNumber,
                request.Param.PageSize,
                cancellationToken);

            return new Response<PagedList<CourseLessonDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
