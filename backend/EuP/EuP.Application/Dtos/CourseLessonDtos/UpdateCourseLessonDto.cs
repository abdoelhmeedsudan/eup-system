using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CourseLessonDtos
{
    public class UpdateCourseLessonDto
    {
        public Guid Id { get; set; }
        public Guid SectionId { get; set; }
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;
        public LessonContentType ContentType { get; set; }
        public string? ContentAr { get; set; }
        public string? ContentEn { get; set; }
        public string? ContentUrl { get; set; }
        public int DurationMinutes { get; set; }
        public int Order { get; set; }
        public bool IsFreePreview { get; set; }
    }
}
