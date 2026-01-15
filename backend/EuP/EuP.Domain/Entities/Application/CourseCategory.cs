using EuP.Domain.Common;

namespace EuP.Domain.Entities.Application
{
    public class CourseCategory : EntityBase<Guid>
    {
        // EN: Unique key used internally (optional, useful later)
        // AR: مفتاح داخلي (اختياري)
        public string Code { get; set; } = null!;

        // EN / AR Names
        public string NameAr { get; set; } = null!;
        public string NameEn { get; set; } = null!;

        // EN: Optional description
        // AR: وصف اختياري
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }

        // Navigation
        public ICollection<Course> Courses { get; set; } = new HashSet<Course>();
    }


}
