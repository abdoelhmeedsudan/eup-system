using EuP.Domain.Enums;

namespace EuP.Application.Dtos.PaymentDtos
{
    public class PaymentDto
    {
        public Guid Id { get; set; }
        public string StudentId { get; set; } = null!;
        public Guid CourseId { get; set; }
        public string CourseTitleAr { get; set; } = null!;
        public string CourseTitleEn { get; set; } = null!;
        public decimal OriginalPrice { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal FinalAmount { get; set; }
        public string Currency { get; set; } = "SAR";
        public Guid? CouponId { get; set; }
        public PaymentMethod Method { get; set; }
        public PaymentStatus Status { get; set; }
        public string Provider { get; set; } = null!;
        public string ProviderPaymentId { get; set; } = null!;
        public DateTime CreatedOn { get; set; }
    }
}
