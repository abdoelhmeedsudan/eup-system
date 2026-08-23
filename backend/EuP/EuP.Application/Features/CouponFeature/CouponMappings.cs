using EuP.Application.Dtos.CouponDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.Features.CouponFeature
{
    internal static class CouponMappings
    {
        public static CouponDto ToDto(Coupon entity) => new()
        {
            Id = entity.Id,
            Code = entity.Code,
            DiscountType = entity.DiscountType,
            Value = entity.Value,
            ExpireOn = entity.ExpireOn,
            IsActive = entity.IsActive,
            MaxUsageCount = entity.MaxUsageCount,
            UsageCount = entity.UsageCount,
            MinPurchaseAmount = entity.MinPurchaseAmount
        };
    }
}
