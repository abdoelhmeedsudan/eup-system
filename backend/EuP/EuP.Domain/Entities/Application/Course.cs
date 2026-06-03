using EuP.Domain.Common;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.Enums;

namespace EuP.Domain.Entities.Application
{
    public class Course : EntityBase<Guid>
    {
        // ========================
        // Titles
        // ========================
        public string TitleAr { get; set; } = null!;
        public string TitleEn { get; set; } = null!;

        public string SubtitleAr { get; set; } = null!;
        public string SubtitleEn { get; set; } = null!;

        // ========================
        // Descriptions
        // ========================
        public string DescriptionAr { get; set; } = null!;
        public string DescriptionEn { get; set; } = null!;

        // ========================
        // Category (FK)
        // ========================
        public Guid CategoryId { get; set; }
        public CourseCategory Category { get; set; } = null!;

        public CourseLevel Level { get; set; }

        // ========================
        // Pricing
        // ========================
        public decimal Price { get; set; }
        public string Currency { get; set; } = "SAR";

        // ========================
        // Media
        // ========================
        public string CoverImageUrl { get; set; } = null!;
        public string PromoVideoUrl { get; set; } = null!;

        // ========================
        // Metadata
        // ========================
        public int EstimatedDurationMinutes { get; set; }
        public CourseStatus Status { get; set; } = CourseStatus.Draft;

        // ========================
        // Instructor
        // ========================
        public string InstructorId { get; set; } = null!;
        public AppUser Instructor { get; set; } = null!;

        // ========================
        // Social Proof
        // ========================
        public double AverageRating { get; set; }
        public int RatingsCount { get; set; }
        public int EnrollmentsCount { get; set; }

        // ========================
        // Navigation
        // ========================
        public ICollection<CourseSection> Sections { get; set; } = new HashSet<CourseSection>();
        public ICollection<CourseEnrollment> Enrollments { get; set; } = new HashSet<CourseEnrollment>();
    }



}
