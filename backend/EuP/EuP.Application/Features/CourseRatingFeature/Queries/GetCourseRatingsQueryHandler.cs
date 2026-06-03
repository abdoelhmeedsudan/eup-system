using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Application.Features.CourseRatingFeature;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CourseRatingFeature.Queries
{
    public class GetCourseRatingsQueryHandler : IRequestHandler<GetCourseRatingsQuery, Response<PagedList<CourseRatingDto>>>
    {
        private readonly ApplicationDbContext _context;

        public GetCourseRatingsQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<PagedList<CourseRatingDto>>> Handle(GetCourseRatingsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.CourseRatings
                .AsNoTracking()
                .Include(x => x.Student)
                .Where(x => x.CourseId == request.Param.CourseId && !x.IsDeleted)
                .OrderByDescending(x => x.CreatedOn);

            var totalCount = await query.CountAsync(cancellationToken);

            var items = await query
                .Skip((request.Param.PageNumber - 1) * request.Param.PageSize)
                .Take(request.Param.PageSize)
                .ToListAsync(cancellationToken);

            var mapped = items.Select(CourseRatingMappings.ToDto).ToList();

            var paged = new PagedList<CourseRatingDto>(
                mapped,
                totalCount,
                request.Param.PageNumber,
                request.Param.PageSize);

            return new Response<PagedList<CourseRatingDto>>
            {
                Data = paged,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
