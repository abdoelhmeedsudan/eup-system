using EuP.Application.Dtos.CertificateDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CertificateFeature.Queries
{
    public record GetStudentCertificatesQuery : IRequest<Response<List<CertificateDto>>>;
}
