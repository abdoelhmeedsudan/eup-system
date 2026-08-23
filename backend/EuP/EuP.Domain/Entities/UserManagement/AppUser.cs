using EuP.Domain.Entities.Application;
using Microsoft.AspNetCore.Identity;

namespace EuP.Domain.Entities.UserManagement
{
    public class AppUser : IdentityUser
    {
        public string FullName { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        // Navigation
        public string? Bio { get; set; }
        public string? ProfileImageUrl { get; set; }
        public Guid? SpecializationId { get; set; }
        public Specialization? Specialization { get; set; }
        public ICollection<Course> Courses { get; set; } = new HashSet<Course>();
        public ICollection<CourseEnrollment> Enrollments { get; set; } = new HashSet<CourseEnrollment>();
    }
}
