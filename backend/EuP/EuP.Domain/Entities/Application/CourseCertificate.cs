using EuP.Domain.Entities.UserManagement;

namespace EuP.Domain.Entities.Application
{
    public class CourseCertificate
    {
        public Guid Id { get; set; }
        public Guid EnrollmentId { get; set; }
        public CourseEnrollment Enrollment { get; set; } = null!;

        public string StudentId { get; set; } = null!;
        public AppUser Student { get; set; } = null!;

        public Guid CourseId { get; set; }
        public Course Course { get; set; } = null!;

        public string CertificateUrl { get; set; } = null!;
        public DateTime IssuedOn { get; set; }
    }
}
