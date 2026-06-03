namespace EuP.Application.Dtos.LessonProgressDtos
{
    public class CourseProgressDto
    {
        public Guid CourseId { get; set; }
        public int ProgressPercent { get; set; }
        public int TotalLessons { get; set; }
        public int CompletedLessons { get; set; }
        public List<SectionProgressDto> Sections { get; set; } = new();
    }

    public class SectionProgressDto
    {
        public Guid SectionId { get; set; }
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;
        public List<LessonProgressItemDto> Lessons { get; set; } = new();
    }

    public class LessonProgressItemDto
    {
        public Guid LessonId { get; set; }
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;
        public bool IsCompleted { get; set; }
        public DateTime? CompletedOn { get; set; }
        public int WatchedSeconds { get; set; }
    }
}
