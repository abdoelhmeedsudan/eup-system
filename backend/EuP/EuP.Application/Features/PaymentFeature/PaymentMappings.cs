using EuP.Application.Dtos.PaymentDtos;
using EuP.Domain.Entities.Application;

namespace EuP.Application.Features.PaymentFeature
{
    internal static class PaymentMappings
    {
        public static PaymentDto ToDto(Payment payment) => new()
        {
            Id = payment.Id,
            StudentId = payment.StudentId,
            CourseId = payment.CourseId,
            CourseTitleAr = payment.Course?.TitleAr ?? string.Empty,
            CourseTitleEn = payment.Course?.TitleEn ?? string.Empty,
            OriginalPrice = payment.OriginalPrice,
            DiscountAmount = payment.DiscountAmount,
            FinalAmount = payment.FinalAmount,
            Currency = payment.Currency,
            CouponId = payment.CouponId,
            Method = payment.Method,
            Status = payment.Status,
            Provider = payment.Provider,
            ProviderPaymentId = payment.ProviderPaymentId,
            CreatedOn = payment.CreatedOn
        };
    }
}
