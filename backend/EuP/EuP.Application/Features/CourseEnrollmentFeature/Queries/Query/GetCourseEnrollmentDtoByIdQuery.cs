using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseEnrollmentFeature.Queries.Query
{
    public record GetCourseEnrollmentDtoByIdQuery(Guid Id) : IRequest<Response<CourseEnrollmentDto>>;
}
