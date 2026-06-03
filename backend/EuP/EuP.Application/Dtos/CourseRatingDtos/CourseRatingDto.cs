namespace EuP.Application.Dtos.CourseRatingDtos
{
    public class CourseRatingDto
    {
        public Guid Id { get; set; }
        public Guid CourseId { get; set; }
        public string StudentId { get; set; } = null!;
        public string StudentName { get; set; } = null!;
        public int Rating { get; set; }
        public string? Comment { get; set; }
        public DateTime CreatedOn { get; set; }
    }
}
