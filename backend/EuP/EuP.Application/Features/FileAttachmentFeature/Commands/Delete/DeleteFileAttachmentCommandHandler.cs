using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System.Net;

namespace EuP.Application.Features.FileAttachmentFeature.Commands.Delete
{
    public class DeleteFileAttachmentCommandHandler : IRequestHandler<DeleteFileAttachmentCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DeleteFileAttachmentCommandHandler> _logger;

        public DeleteFileAttachmentCommandHandler(
            ApplicationDbContext context,
            ILogger<DeleteFileAttachmentCommandHandler> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<Response<bool>> Handle(DeleteFileAttachmentCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Set<FileAttachment>()
                .FirstOrDefaultAsync(x => x.Id == request.Id && !x.IsDeleted, cancellationToken);

            if (entity == null)
            {
                _logger.LogWarning("FileAttachment with Id {Id} not found", request.Id);
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "FileAttachment not found",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            entity.IsDeleted = true;
            entity.ModifiedBy = request.UserId;
            entity.ModifiedOn = DateTime.UtcNow;

            _context.Set<FileAttachment>().Update(entity);
            var deleted = await _context.SaveChangesAsync(cancellationToken);

            if (deleted <= 0)
            {
                _logger.LogError("No rows affected when deleting FileAttachment {Id}", request.Id);
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "Error while deleting FileAttachment",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<bool>
            {
                Data = true,
                Succeeded = true,
                Message = "Deleted Successfully",
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
