using EuP.Application.Dtos.CouponDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Queries
{
    public class GetCouponByIdQueryHandler : IRequestHandler<GetCouponByIdQuery, Response<CouponDto>>
    {
        private readonly ApplicationDbContext _context;

        public GetCouponByIdQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<CouponDto>> Handle(GetCouponByIdQuery request, CancellationToken cancellationToken)
        {
            var entity = await _context.Coupons
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == request.Id && !x.IsDeleted, cancellationToken);

            if (entity == null)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "Coupon not found",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            return new Response<CouponDto>
            {
                Data = CouponMappings.ToDto(entity),
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
