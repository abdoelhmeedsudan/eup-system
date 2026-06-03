using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Delete
{
    public record DeleteCourseSectionCommand(Guid userId, Guid id) : IRequest<Response<bool>>;
}
