using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public record DeleteInstructorCommand(string Id) : IRequest<Response<bool>>;
}
