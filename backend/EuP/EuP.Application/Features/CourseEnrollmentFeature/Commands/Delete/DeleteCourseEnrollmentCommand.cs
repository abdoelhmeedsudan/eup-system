using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseEnrollmentFeature.Commands.Delete
{
    public record DeleteCourseEnrollmentCommand(Guid userId, Guid id) : IRequest<Response<bool>>;
}
