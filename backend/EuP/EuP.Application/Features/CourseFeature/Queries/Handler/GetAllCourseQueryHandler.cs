using AutoMapper;
using AutoMapper.QueryableExtensions;
using EuP.Application.Common;
using EuP.Application.Dtos.CourseDtos;
using EuP.Application.Features.CourseFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseFeature.Queries.Handler
{
    public class GetAllCourseQueryHandler : IRequestHandler<GetAllCourseQuery, Response<PagedList<CourseDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;
        private readonly ICurrentUserService _currentUserService;

        public GetAllCourseQueryHandler(ApplicationDbContext context, IMapper mapper, ICurrentUserService currentUserService)
        {
            _context = context;
            _mapper = mapper;
            _currentUserService = currentUserService;
        }

        public async Task<Response<PagedList<CourseDto>>> Handle(GetAllCourseQuery request, CancellationToken cancellationToken)
        {
            IQueryable<Course> query = _context.Set<Course>()
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            var userId = _currentUserService.GetUserId();
            if (!string.IsNullOrWhiteSpace(userId) &&
                await _currentUserService.IsInRoleAsync("Instructor", cancellationToken) &&
                !await _currentUserService.IsInRoleAsync("Admin", cancellationToken))
            {
                query = query.Where(x => x.InstructorId == userId);
            }

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();

                query = query.Where(x =>
                    x.TitleAr.Contains(search) ||
                    x.TitleEn.Contains(search) ||
                    x.SubtitleAr.Contains(search) ||
                    x.SubtitleEn.Contains(search));
            }

            if (request.Param.CategoryId.HasValue)
            {
                query = query.Where(x => x.CategoryId == request.Param.CategoryId.Value);
            }

            if (request.Param.Status.HasValue)
            {
                query = query.Where(x => x.Status == request.Param.Status.Value);
            }

            var projectedQuery = query
                .OrderByDescending(x => x.CreatedOn)
                .ProjectTo<CourseDto>(_mapper.ConfigurationProvider);

            var data = await PagedList<CourseDto>.ToPagedListAsync(
                projectedQuery,
                request.Param.PageNumber,
                request.Param.PageSize,
                cancellationToken);

            return new Response<PagedList<CourseDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
