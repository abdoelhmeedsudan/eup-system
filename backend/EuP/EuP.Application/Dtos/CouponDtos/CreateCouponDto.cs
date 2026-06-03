using EuP.Domain.Enums;

namespace EuP.Application.Dtos.CouponDtos
{
    public class CreateCouponDto
    {
        public string Code { get; set; } = null!;
        public DiscountType DiscountType { get; set; }
        public decimal Value { get; set; }
        public DateTime? ExpireOn { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
