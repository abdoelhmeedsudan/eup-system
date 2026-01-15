using EuP.Domain.Entities.Application;
using Microsoft.AspNetCore.Identity;

namespace EuP.Domain.Entities.UserManagement
{
    public class AppUser : IdentityUser
    {
        public string FullName { get; set; }
        // Navigation
        public ICollection<CourseSection> Sections { get; set; } = new HashSet<CourseSection>();
        public ICollection<CourseEnrollment> Enrollments { get; set; } = new HashSet<CourseEnrollment>();
    }
}
