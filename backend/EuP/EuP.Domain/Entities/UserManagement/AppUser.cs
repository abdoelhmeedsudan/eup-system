using EuP.Domain.Entities.Application;
using Microsoft.AspNetCore.Identity;

namespace EuP.Domain.Entities.UserManagement
{
    public class AppUser : IdentityUser
    {
        public string FullName { get; set; }
        // Navigation
        public ICollection<Course> Courses { get; set; } = new HashSet<Course>();
        public ICollection<CourseEnrollment> Enrollments { get; set; } = new HashSet<CourseEnrollment>();
    }
}
