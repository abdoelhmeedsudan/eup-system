namespace EuP.Application.Dtos.CertificateDtos
{
    public class CertificateDto
    {
        public Guid Id { get; set; }
        public string StudentId { get; set; } = null!;
        public string StudentName { get; set; } = null!;
        public Guid CourseId { get; set; }
        public string CourseTitleAr { get; set; } = null!;
        public string CourseTitleEn { get; set; } = null!;
        public string CertificateUrl { get; set; } = null!;
        public DateTime IssuedOn { get; set; }
    }
}
