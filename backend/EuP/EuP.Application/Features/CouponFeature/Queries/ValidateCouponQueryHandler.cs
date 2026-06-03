using EuP.Application.Dtos.CouponDtos;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Queries
{
    public class ValidateCouponQueryHandler : IRequestHandler<ValidateCouponQuery, Response<ValidateCouponResult>>
    {
        private readonly ApplicationDbContext _context;

        public ValidateCouponQueryHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<ValidateCouponResult>> Handle(ValidateCouponQuery request, CancellationToken cancellationToken)
        {
            var code = request.CouponCode.Trim();

            var coupon = await _context.Coupons
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.Code.ToLower() == code.ToLower() && !x.IsDeleted,
                    cancellationToken);

            // a. Exists
            if (coupon == null)
            {
                return Invalid("Coupon not found.");
            }

            // b. Active
            if (!coupon.IsActive)
            {
                return Invalid("Coupon is not active.");
            }

            // c. Not expired
            if (coupon.ExpireOn.HasValue && coupon.ExpireOn.Value < DateTime.UtcNow)
            {
                return Invalid("Coupon has expired.");
            }

            // d. Usage limit
            if (coupon.MaxUsageCount.HasValue && coupon.UsageCount >= coupon.MaxUsageCount.Value)
            {
                return Invalid("Coupon usage limit has been exceeded.");
            }

            // e. Minimum purchase amount
            if (coupon.MinPurchaseAmount.HasValue && request.PurchaseAmount < coupon.MinPurchaseAmount.Value)
            {
                return Invalid($"Minimum purchase amount is {coupon.MinPurchaseAmount.Value}.");
            }

            var discountAmount = coupon.DiscountType == DiscountType.Percent
                ? request.PurchaseAmount * coupon.Value / 100m
                : coupon.Value;

            var finalAmount = Math.Max(0m, request.PurchaseAmount - discountAmount);

            return new Response<ValidateCouponResult>
            {
                Data = new ValidateCouponResult
                {
                    IsValid = true,
                    DiscountType = coupon.DiscountType,
                    Value = coupon.Value,
                    DiscountAmount = discountAmount,
                    FinalAmount = finalAmount,
                    ErrorMessage = null
                },
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<ValidateCouponResult> Invalid(string message) =>
            new()
            {
                Data = new ValidateCouponResult
                {
                    IsValid = false,
                    ErrorMessage = message
                },
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
    }
}
