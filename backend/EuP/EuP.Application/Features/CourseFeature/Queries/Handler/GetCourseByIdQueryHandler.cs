using AutoMapper;
using EuP.Application.Dtos.CourseDtos;
using EuP.Application.Features.CourseFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseFeature.Queries.Handler
{


    public class GetCourseByIdQueryHandler : IRequestHandler<GetCourseDtoByIdQuery, Response<CourseDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCourseByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<CourseDto>> Handle(GetCourseDtoByIdQuery request,
            CancellationToken cancellationToken)
        {
            var Course = await _context.Set<Course>()
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (Course == null)
            {
                return new Response<CourseDto>
                {
                    Succeeded = false,
                    Message = "Course not found",
                    HttpStatusCode = System.Net.HttpStatusCode.NotFound
                };
            }

            var mappedResult = _mapper.Map<CourseDto>(Course);

            return new Response<CourseDto>
            {
                Data = mappedResult,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
