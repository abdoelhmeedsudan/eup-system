using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.FileAttachmentFeature.Commands.Delete
{
    public record DeleteFileAttachmentCommand(string UserId, Guid Id) : IRequest<Response<bool>>;
}
