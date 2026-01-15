using EuP.Domain.Common;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.Enums;

namespace EuP.Domain.Entities.Application
{
    public class CourseEnrollment : EntityBase<Guid>
    {
        public string StudentId { get; set; }

        public AppUser Student { get; set; } = null!;

        public Guid CourseId { get; set; }
        public Course Course { get; set; } = null!;

        public EnrollmentStatus Status { get; set; } = EnrollmentStatus.Active;

        public int ProgressPercent { get; set; }
        public DateTime? CompletedOn { get; set; }

        public Guid? PaymentId { get; set; }
        public Payment? Payment { get; set; }
    }

}
