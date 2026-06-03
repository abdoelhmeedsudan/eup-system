using AutoMapper;
using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Features.CourseLessonFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseLessonFeature.Queries.Handler
{
    public class GetCourseLessonByIdQueryHandler : IRequestHandler<GetCourseLessonDtoByIdQuery, Response<CourseLessonDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCourseLessonByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<CourseLessonDto>> Handle(GetCourseLessonDtoByIdQuery request,
            CancellationToken cancellationToken)
        {
            var CourseLesson = await _context.Set<CourseLesson>()
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (CourseLesson == null)
            {
                return new Response<CourseLessonDto>
                {
                    Succeeded = false,
                    Message = "CourseLesson not found",
                    HttpStatusCode = System.Net.HttpStatusCode.NotFound
                };
            }

            var mappedResult = _mapper.Map<CourseLessonDto>(CourseLesson);

            return new Response<CourseLessonDto>
            {
                Data = mappedResult,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
