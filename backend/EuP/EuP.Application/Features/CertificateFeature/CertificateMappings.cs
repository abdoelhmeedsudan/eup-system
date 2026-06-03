using EuP.Application.Dtos.CertificateDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.Features.CertificateFeature
{
    internal static class CertificateMappings
    {
        public static CertificateDto ToDto(
            CourseCertificate certificate,
            string? studentName = null,
            string? courseTitleAr = null,
            string? courseTitleEn = null) => new()
        {
            Id = certificate.Id,
            StudentId = certificate.StudentId,
            StudentName = studentName ?? certificate.Student?.FullName ?? string.Empty,
            CourseId = certificate.CourseId,
            CourseTitleAr = courseTitleAr ?? certificate.Course?.TitleAr ?? string.Empty,
            CourseTitleEn = courseTitleEn ?? certificate.Course?.TitleEn ?? string.Empty,
            CertificateUrl = certificate.CertificateUrl,
            IssuedOn = certificate.IssuedOn
        };
    }
}
