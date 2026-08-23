using EuP.Application.Features.FileAttachmentFeature.Commands.Delete;
using EuP.Application.Features.FileAttachmentFeature.Commands.Upload;
using EuP.Application.Features.FileAttachmentFeature.Queries.Query;
using EuP.Application.Dtos.FileAttachmentDtos;
using EuP.Domain.HelperServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FileAttachmentController : BaseApiController<FileAttachmentController>
    {
        private readonly IFileStorageService _fileStorageService;

        public FileAttachmentController(IFileStorageService fileStorageService)
        {
            _fileStorageService = fileStorageService;
        }

        [HttpPost("upload")]
        [Consumes("multipart/form-data")]
        [Authorize]
        public async Task<IActionResult> Upload([FromForm] Guid refId, [FromForm] List<IFormFile> files, CancellationToken cancellationToken)
        {
            if (files == null || files.Count == 0)
                return BadRequest("At least one file is required.");

            var urls = new List<string>();
            foreach (var file in files)
            {
                await using var stream = file.OpenReadStream();
                var url = await _fileStorageService.SaveAsync(stream, file.FileName, "uploads", cancellationToken);
                urls.Add(url);
            }

            var body = new UploadFileAttachmentsDto
            {
                RefId = refId,
                FileUrls = urls
            };

            return await APIExecute(new UploadFileAttachmentsCommand(CurrentUserId, body));
        }

        [HttpGet("by-ref/{refId:guid}")]
        public async Task<IActionResult> GetByRefId(Guid refId)
        {
            return await APIExecute(new GetFileAttachmentsByRefIdQuery(refId));
        }

        [HttpDelete("{id:guid}")]
        [Authorize]
        public async Task<IActionResult> Delete(Guid id)
        {
            return await APIExecute(new DeleteFileAttachmentCommand(CurrentUserId, id));
        }
    }
}
