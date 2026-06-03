using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseFeature.Commands.Delete
{
    public record DeleteCourseCommand(Guid userId, Guid id) : IRequest<Response<bool>>;
}
