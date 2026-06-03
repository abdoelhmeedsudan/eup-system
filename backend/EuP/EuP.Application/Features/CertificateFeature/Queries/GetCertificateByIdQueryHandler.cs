using EuP.Application.Common;
using EuP.Application.Dtos.CertificateDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CertificateFeature.Queries
{
    public class GetCertificateByIdQueryHandler : IRequestHandler<GetCertificateByIdQuery, Response<CertificateDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public GetCertificateByIdQueryHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CertificateDto>> Handle(GetCertificateByIdQuery request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return new Response<CertificateDto>
                {
                    Succeeded = false,
                    Message = "Authentication required.",
                    HttpStatusCode = HttpStatusCode.Unauthorized
                };
            }

            var certificate = await _context.CourseCertificates
                .AsNoTracking()
                .Include(x => x.Course)
                .Include(x => x.Student)
                .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            if (certificate == null || certificate.StudentId != studentId)
            {
                return new Response<CertificateDto>
                {
                    Succeeded = false,
                    Message = "Certificate not found.",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            return new Response<CertificateDto>
            {
                Data = CertificateMappings.ToDto(certificate),
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
