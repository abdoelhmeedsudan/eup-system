namespace EuP.Application.Dtos.CourseSectionDtos
{
    public class UpdateCourseSectionDto
    {
        public Guid Id { get; set; }
        public Guid CourseId { get; set; }
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;
        public int Order { get; set; }
    }
}
