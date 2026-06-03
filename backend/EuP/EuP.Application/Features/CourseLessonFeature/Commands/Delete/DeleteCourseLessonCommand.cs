using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Delete
{
    public record DeleteCourseLessonCommand(Guid userId, Guid id) : IRequest<Response<bool>>;
}
