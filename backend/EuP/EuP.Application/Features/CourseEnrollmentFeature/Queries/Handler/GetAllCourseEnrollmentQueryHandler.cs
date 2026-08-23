using AutoMapper;
using AutoMapper.QueryableExtensions;
using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Application.Features.CourseEnrollmentFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseEnrollmentFeature.Queries.Handler
{
    public class GetAllCourseEnrollmentQueryHandler : IRequestHandler<GetAllCourseEnrollmentQuery, Response<PagedList<CourseEnrollmentDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllCourseEnrollmentQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<PagedList<CourseEnrollmentDto>>> Handle(GetAllCourseEnrollmentQuery request, CancellationToken cancellationToken)
        {
            IQueryable<CourseEnrollment> query = _context.Set<CourseEnrollment>()
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(request.Param.SearchTerm))
            {
                var search = request.Param.SearchTerm.Trim();
                query = query.Where(x => x.Course.TitleAr.Contains(search) || x.Course.TitleEn.Contains(search));
            }

            if (request.Param.CourseId.HasValue)
            {
                query = query.Where(x => x.CourseId == request.Param.CourseId.Value);
            }

            if (!string.IsNullOrWhiteSpace(request.Param.StudentId))
            {
                query = query.Where(x => x.StudentId == request.Param.StudentId);
            }

            if (request.Param.Status.HasValue)
            {
                query = query.Where(x => x.Status == request.Param.Status.Value);
            }

            var projectedQuery = query
                .OrderByDescending(x => x.CreatedOn)
                .ProjectTo<CourseEnrollmentDto>(_mapper.ConfigurationProvider);

            var data = await PagedList<CourseEnrollmentDto>.ToPagedListAsync(
                projectedQuery,
                request.Param.PageNumber,
                request.Param.PageSize,
                cancellationToken);

            return new Response<PagedList<CourseEnrollmentDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
