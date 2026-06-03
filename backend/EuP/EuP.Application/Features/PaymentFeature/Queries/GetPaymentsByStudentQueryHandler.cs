using EuP.Application.Common;
using EuP.Application.Dtos.PaymentDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.PaymentFeature.Queries
{
    public class GetPaymentsByStudentQueryHandler : IRequestHandler<GetPaymentsByStudentQuery, Response<List<PaymentDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public GetPaymentsByStudentQueryHandler(
            ApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<List<PaymentDto>>> Handle(GetPaymentsByStudentQuery request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return new Response<List<PaymentDto>>
                {
                    Succeeded = false,
                    Message = "Authentication required.",
                    HttpStatusCode = HttpStatusCode.Unauthorized
                };
            }

            var payments = await _context.Payments
                .AsNoTracking()
                .Include(x => x.Course)
                .Where(x => x.StudentId == studentId && !x.IsDeleted)
                .OrderByDescending(x => x.CreatedOn)
                .ToListAsync(cancellationToken);

            var data = payments.Select(PaymentMappings.ToDto).ToList();

            return new Response<List<PaymentDto>>
            {
                Data = data,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
