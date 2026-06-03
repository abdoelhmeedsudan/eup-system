using EuP.Application.Dtos.CertificateDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CertificateFeature.Commands
{
    public record IssueCertificateCommand(string StudentId, Guid CourseId, Guid EnrollmentId) : IRequest<Response<CertificateDto>>;
}
