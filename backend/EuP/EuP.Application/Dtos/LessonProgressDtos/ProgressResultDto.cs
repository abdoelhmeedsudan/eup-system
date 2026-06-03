namespace EuP.Application.Dtos.LessonProgressDtos
{
    public class ProgressResultDto
    {
        public int ProgressPercent { get; set; }
        public bool IsCompleted { get; set; }
        public int TotalLessons { get; set; }
        public int CompletedLessons { get; set; }
        public bool CourseCompleted { get; set; }
    }
}
