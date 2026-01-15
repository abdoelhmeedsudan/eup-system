using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Delete
{
    public record DeleteCourseCategoryCommand(Guid userId, Guid id) : IRequest<Response<bool>>;
}
