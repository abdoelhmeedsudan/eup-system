namespace EuP.Application.Dtos.CourseRatingDtos
{
    public class CreateCourseRatingDto
    {
        public Guid CourseId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
