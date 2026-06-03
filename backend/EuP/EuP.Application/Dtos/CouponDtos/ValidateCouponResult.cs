using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CouponDtos
{
    public record ValidateCouponResult
    {
        public bool IsValid { get; init; }
        public DiscountType? DiscountType { get; init; }
        public decimal Value { get; init; }
        public decimal DiscountAmount { get; init; }
        public decimal FinalAmount { get; init; }
        public string? ErrorMessage { get; init; }
    }
}
