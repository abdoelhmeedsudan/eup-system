using EuP.Domain.Common;
using EuP.Domain.Enums;

namespace EuP.Domain.Entities.Application
{
    public class CourseLesson : EntityBase<Guid>
    {
        public Guid SectionId { get; set; }
        public CourseSection Section { get; set; } = null!;

        // ========================
        // Title (AR / EN)
        // ========================
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;

        public LessonContentType ContentType { get; set; }


        public string? ContentAr { get; set; }
        public string? ContentEn { get; set; }

        // EN: Use this when content is a URL (video/file/link)
        // AR: استخدمه عندما يكون المحتوى رابط
        public string? ContentUrl { get; set; }

        public int DurationMinutes { get; set; }
        public int Order { get; set; }

        public bool IsFreePreview { get; set; }
    }


}
