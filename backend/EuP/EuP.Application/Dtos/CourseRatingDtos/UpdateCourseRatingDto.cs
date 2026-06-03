namespace EuP.Application.Dtos.CourseRatingDtos
{
    public class UpdateCourseRatingDto
    {
        public Guid RatingId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
