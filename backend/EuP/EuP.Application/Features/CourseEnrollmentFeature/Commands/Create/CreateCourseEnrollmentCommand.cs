using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Create
{
    public record CreateCourseEnrollmentCommand(Guid userId, CreateCourseEnrollmentDto body) : IRequest<Response<CourseEnrollmentDto>>;

}
