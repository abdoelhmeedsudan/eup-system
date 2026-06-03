using EuP.Application.Dtos.FileAttachmentDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.FileAttachmentFeature.Commands.Upload
{
    public class UploadFileAttachmentsCommandHandler : IRequestHandler<UploadFileAttachmentsCommand, Response<List<FileAttachmentDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<UploadFileAttachmentsCommandHandler> _logger;

        public UploadFileAttachmentsCommandHandler(
            ApplicationDbContext context,
            ILogger<UploadFileAttachmentsCommandHandler> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<Response<List<FileAttachmentDto>>> Handle(UploadFileAttachmentsCommand request, CancellationToken cancellationToken)
        {
            if (request.Body.FileUrls == null || request.Body.FileUrls.Count == 0)
            {
                return new Response<List<FileAttachmentDto>>
                {
                    Data = new List<FileAttachmentDto>(),
                    Succeeded = false,
                    Message = "No files to save.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            var entities = request.Body.FileUrls
                .Where(url => !string.IsNullOrWhiteSpace(url))
                .Select(url => new FileAttachment
                {
                    RefId = request.Body.RefId,
                    FileUrl = url,
                    CreatedBy = request.UserId
                })
                .ToList();

            _context.Set<FileAttachment>().AddRange(entities);
            var saved = await _context.SaveChangesAsync(cancellationToken);

            if (saved <= 0)
            {
                _logger.LogError("No rows affected when uploading file attachments for RefId {RefId}", request.Body.RefId);
                throw new InvalidOperationException("Error while saving file attachments.");
            }

            var result = entities
                .Select(x => new FileAttachmentDto
                {
                    Id = x.Id,
                    RefId = x.RefId,
                    FileUrl = x.FileUrl
                })
                .ToList();

            return new Response<List<FileAttachmentDto>>
            {
                Data = result,
                Succeeded = true,
                Message = "Uploaded Successfully",
                HttpStatusCode = HttpStatusCode.Created
            };
        }
    }
}
