using EuP.Application.Common;
using EuP.Application.Dtos.CertificateDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CertificateFeature.Queries
{
    public class GetStudentCertificatesQueryHandler : IRequestHandler<GetStudentCertificatesQuery, Response<List<CertificateDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public GetStudentCertificatesQueryHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<List<CertificateDto>>> Handle(GetStudentCertificatesQuery request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return new Response<List<CertificateDto>>
                {
                    Succeeded = false,
                    Message = "Authentication required.",
                    HttpStatusCode = HttpStatusCode.Unauthorized
                };
            }

            var certificates = await _context.CourseCertificates
                .AsNoTracking()
                .Include(x => x.Course)
                .Include(x => x.Student)
                .Where(x => x.StudentId == studentId)
                .OrderByDescending(x => x.IssuedOn)
                .ToListAsync(cancellationToken);

            var data = certificates.Select(c => CertificateMappings.ToDto(c)).ToList();

            return new Response<List<CertificateDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
