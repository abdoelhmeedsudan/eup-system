using EuP.Application.Dtos.CouponDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public class UpdateCouponCommandHandler : IRequestHandler<UpdateCouponCommand, Response<CouponDto>>
    {
        private readonly ApplicationDbContext _context;

        public UpdateCouponCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<CouponDto>> Handle(UpdateCouponCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Coupons
                .FirstOrDefaultAsync(x => x.Id == request.Body.Id && !x.IsDeleted, cancellationToken);

            if (entity == null)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "Coupon not found",
                    HttpStatusCode = HttpStatusCode.NotFound
                };
            }

            var code = request.Body.Code.Trim();

            var codeConflict = await _context.Coupons
                .AnyAsync(x =>
                    x.Code.ToLower() == code.ToLower() &&
                    x.Id != request.Body.Id &&
                    !x.IsDeleted,
                    cancellationToken);

            if (codeConflict)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "A coupon with this code already exists.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            entity.Code = code;
            entity.DiscountType = request.Body.DiscountType;
            entity.Value = request.Body.Value;
            entity.ExpireOn = request.Body.ExpireOn;
            entity.IsActive = request.Body.IsActive;
            entity.MaxUsageCount = request.Body.MaxUsageCount;
            entity.MinPurchaseAmount = request.Body.MinPurchaseAmount;
            entity.ModifiedBy = request.UserId.ToString();
            entity.ModifiedOn = DateTime.UtcNow;

            _context.Coupons.Update(entity);
            var updated = await _context.SaveChangesAsync(cancellationToken);

            if (updated <= 0)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "Error while updating coupon.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<CouponDto>
            {
                Data = CouponMappings.ToDto(entity),
                Succeeded = true,
                Message = "Updated Successfully",
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
