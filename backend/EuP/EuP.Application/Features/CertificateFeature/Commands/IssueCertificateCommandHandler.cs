using EuP.Application.Dtos.CertificateDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CertificateFeature.Commands
{
    public class IssueCertificateCommandHandler : IRequestHandler<IssueCertificateCommand, Response<CertificateDto>>
    {
        private readonly ApplicationDbContext _context;

        public IssueCertificateCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<CertificateDto>> Handle(IssueCertificateCommand request, CancellationToken cancellationToken)
        {
            var existing = await _context.CourseCertificates
                .Include(x => x.Student)
                .Include(x => x.Course)
                .FirstOrDefaultAsync(x =>
                    x.StudentId == request.StudentId &&
                    x.CourseId == request.CourseId,
                    cancellationToken);

            if (existing != null)
            {
                return new Response<CertificateDto>
                {
                    Data = CertificateMappings.ToDto(existing),
                    Succeeded = true,
                    Message = "Certificate already issued.",
                    HttpStatusCode = HttpStatusCode.OK
                };
            }

            var student = await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == request.StudentId, cancellationToken);

            var course = await _context.Courses
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == request.CourseId && !x.IsDeleted, cancellationToken);

            if (student == null || course == null)
            {
                return new Response<CertificateDto>
                {
                    Succeeded = false,
                    Message = "Student or course not found.",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            var issuedOn = DateTime.UtcNow;
            var certificate = new CourseCertificate
            {
                EnrollmentId = request.EnrollmentId,
                StudentId = request.StudentId,
                CourseId = request.CourseId,
                IssuedOn = issuedOn,
                CertificateUrl = $"/certificates/{request.StudentId}_{request.CourseId}_{issuedOn:yyyyMMdd}.pdf"
            };

            _context.CourseCertificates.Add(certificate);
            await _context.SaveChangesAsync(cancellationToken);

            return new Response<CertificateDto>
            {
                Data = CertificateMappings.ToDto(certificate, student.FullName, course.TitleAr, course.TitleEn),
                Succeeded = true,
                Message = "Certificate issued successfully.",
                HttpStatusCode = HttpStatusCode.Created
            };
        }

    }
}
