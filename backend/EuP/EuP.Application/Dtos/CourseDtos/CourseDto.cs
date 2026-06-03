using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CourseDtos
{
    public class CourseDto
    {
        public Guid Id { get; set; }
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;
        public string SubtitleAr { get; set; } = null!;
        public string SubtitleEn { get; set; } = null!;
        public string DescriptionAr { get; set; } = null!;
        public string DescriptionEn { get; set; } = null!;
        public Guid CategoryId { get; set; }
        public CourseLevel Level { get; set; }
        public decimal Price { get; set; }
        public string Currency { get; set; } = "SAR";
        public string CoverImageUrl { get; set; } = null!;
        public string PromoVideoUrl { get; set; } = null!;
        public int EstimatedDurationMinutes { get; set; }
        public CourseStatus Status { get; set; }
        public string InstructorId { get; set; } = null!;
        public double AverageRating { get; set; }
        public int RatingsCount { get; set; }
        public int EnrollmentsCount { get; set; }
    }
}
