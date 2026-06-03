using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CourseEnrollmentDtos
{
    public class CreateCourseEnrollmentDto
    {
        public string StudentId { get; set; } = null!;
        public Guid CourseId { get; set; }
        public EnrollmentStatus Status { get; set; } = EnrollmentStatus.Active;
        public Guid? PaymentId { get; set; }
    }
}
