namespace EuP.Application.Dtos.FileAttachmentDtos
{
    public class FileAttachmentDto
    {
        public Guid Id { get; set; }
        public Guid RefId { get; set; }
        public string FileUrl { get; set; } = null!;
        public string FileName { get; set; } = string.Empty;
        public string FileExtension { get; set; } = string.Empty;
        public DateTime CreatedOn { get; set; }
    }
}
