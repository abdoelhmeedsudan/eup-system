using AutoMapper;
using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Features.CourseSectionFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseSectionFeature.Queries.Handler
{
    public class GetCourseSectionByIdQueryHandler : IRequestHandler<GetCourseSectionDtoByIdQuery, Response<CourseSectionDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCourseSectionByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<CourseSectionDto>> Handle(GetCourseSectionDtoByIdQuery request,
            CancellationToken cancellationToken)
        {
            var CourseSection = await _context.Set<CourseSection>()
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (CourseSection == null)
            {
                return new Response<CourseSectionDto>
                {
                    Succeeded = false,
                    Message = "CourseSection not found",
                    HttpStatusCode = System.Net.HttpStatusCode.NotFound
                };
            }

            var mappedResult = _mapper.Map<CourseSectionDto>(CourseSection);

            return new Response<CourseSectionDto>
            {
                Data = mappedResult,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
