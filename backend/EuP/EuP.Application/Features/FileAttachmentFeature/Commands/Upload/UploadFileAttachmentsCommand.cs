using EuP.Application.Dtos.FileAttachmentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.FileAttachmentFeature.Commands.Upload
{
    public record UploadFileAttachmentsCommand(string UserId, UploadFileAttachmentsDto Body) : IRequest<Response<List<FileAttachmentDto>>>;
}
