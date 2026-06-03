using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CourseEnrollmentDtos
{
    public class UpdateCourseEnrollmentDto
    {
        public Guid Id { get; set; }
        public string StudentId { get; set; } = null!;
        public Guid CourseId { get; set; }
        public EnrollmentStatus Status { get; set; }
        public int ProgressPercent { get; set; }
        public DateTime? CompletedOn { get; set; }
        public Guid? PaymentId { get; set; }
    }
}
