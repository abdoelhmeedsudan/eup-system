using EuP.Domain.Common;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.Enums;

namespace EuP.Domain.Entities.Application
{
    public class Payment : EntityBase<Guid>
    {
        public string StudentId { get; set; }
        public AppUser Student { get; set; } = null!;

        public Guid CourseId { get; set; }
        public Course Course { get; set; } = null!;

        public decimal OriginalPrice { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal FinalAmount { get; set; }
        public string Currency { get; set; } = "SAR";

        public Guid? CouponId { get; set; }
        public Coupon? Coupon { get; set; }

        public PaymentMethod Method { get; set; }
        public PaymentStatus Status { get; set; } = PaymentStatus.Pending;

        public string Provider { get; set; } = null!;
        public string ProviderPaymentId { get; set; } = null!;
    }


}
