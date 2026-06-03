using EuP.Domain.Common;
using EuP.Domain.Enums;

namespace EuP.Domain.Entities.Application
{
    public class Coupon : EntityBase<Guid>
    {
        public string Code { get; set; } = null!;
        public DiscountType DiscountType { get; set; }
        public decimal Value { get; set; }
        public int? MaxUsageCount { get; set; }
        public int UsageCount { get; set; }
        public decimal? MinPurchaseAmount { get; set; }

        public DateTime? ExpireOn { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
