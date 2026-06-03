namespace EuP.Application.Dtos.FileAttachmentDtos
{
    public class UploadFileAttachmentsDto
    {
        public Guid RefId { get; set; }
        public List<string> FileUrls { get; set; } = new();
    }
}
