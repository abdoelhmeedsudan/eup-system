using EuP.Domain.Enums;

namespace EuP.Application.Dtos.PaymentDtos
{
    public class CreatePaymentDto
    {
        public Guid CourseId { get; set; }
        public string? CouponCode { get; set; }
        public PaymentMethod Method { get; set; }
        public string Provider { get; set; } = null!;
        public string ProviderPaymentId { get; set; } = null!;
        public string Currency { get; set; } = "SAR";
    }
}
