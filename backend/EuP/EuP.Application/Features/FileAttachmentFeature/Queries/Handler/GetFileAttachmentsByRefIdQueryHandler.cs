using EuP.Application.Dtos.FileAttachmentDtos;
using EuP.Application.Features.FileAttachmentFeature.Queries.Query;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.FileAttachmentFeature.Queries.Handler
{
    public class GetFileAttachmentsByRefIdQueryHandler : IRequestHandler<GetFileAttachmentsByRefIdQuery, Response<List<FileAttachmentDto>>>
    {
        private readonly ApplicationDbContext _context;

        public GetFileAttachmentsByRefIdQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<List<FileAttachmentDto>>> Handle(GetFileAttachmentsByRefIdQuery request, CancellationToken cancellationToken)
        {
            var attachments = await _context.Set<FileAttachment>()
                .AsNoTracking()
                .Where(x => x.RefId == request.RefId && !x.IsDeleted)
                .OrderByDescending(x => x.CreatedOn)
                .ToListAsync(cancellationToken);

            var mapped = attachments
                .Select(x =>
                {
                    var fileName = Path.GetFileName(x.FileUrl);
                    return new FileAttachmentDto
                    {
                        Id = x.Id,
                        RefId = x.RefId,
                        FileUrl = x.FileUrl,
                        FileName = fileName,
                        FileExtension = Path.GetExtension(fileName),
                        CreatedOn = x.CreatedOn
                    };
                })
                .ToList();

            return new Response<List<FileAttachmentDto>>
            {
                Data = mapped,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
