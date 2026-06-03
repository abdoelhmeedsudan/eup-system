using EuP.Application.Dtos.FileAttachmentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.FileAttachmentFeature.Queries.Query
{
    public record GetFileAttachmentsByRefIdQuery(Guid RefId) : IRequest<Response<List<FileAttachmentDto>>>;
}
