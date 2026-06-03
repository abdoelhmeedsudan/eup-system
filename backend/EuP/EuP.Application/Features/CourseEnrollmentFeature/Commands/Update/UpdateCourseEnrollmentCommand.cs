using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Update
{
    public record UpdateCourseEnrollmentCommand(Guid userId, UpdateCourseEnrollmentDto body) : IRequest<Response<CourseEnrollmentDto>>;
}
