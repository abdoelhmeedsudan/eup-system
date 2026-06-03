using AutoMapper;
using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Application.Features.CourseEnrollmentFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace EuP.Application.Features.CourseEnrollmentFeature.Queries.Handler
{
    public class GetCourseEnrollmentByIdQueryHandler : IRequestHandler<GetCourseEnrollmentDtoByIdQuery, Response<CourseEnrollmentDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCourseEnrollmentByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Response<CourseEnrollmentDto>> Handle(GetCourseEnrollmentDtoByIdQuery request,
            CancellationToken cancellationToken)
        {
            var CourseEnrollment = await _context.Set<CourseEnrollment>()
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (CourseEnrollment == null)
            {
                return new Response<CourseEnrollmentDto>
                {
                    Succeeded = false,
                    Message = "CourseEnrollment not found",
                    HttpStatusCode = System.Net.HttpStatusCode.NotFound
                };
            }

            var mappedResult = _mapper.Map<CourseEnrollmentDto>(CourseEnrollment);

            return new Response<CourseEnrollmentDto>
            {
                Data = mappedResult,
                Succeeded = true,
                HttpStatusCode = System.Net.HttpStatusCode.OK
            };
        }
    }
}
