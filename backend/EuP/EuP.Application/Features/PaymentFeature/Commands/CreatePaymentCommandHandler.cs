using EuP.Application.Common;
using EuP.Application.Dtos.PaymentDtos;
using EuP.Domain.Entities.Application;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.PaymentFeature.Commands
{
    public class CreatePaymentCommandHandler : IRequestHandler<CreatePaymentCommand, Response<PaymentDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public CreatePaymentCommandHandler(
            ApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<PaymentDto>> Handle(CreatePaymentCommand request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return Failure("Authentication required.", HttpStatusCode.Unauthorized);
            }

            var course = await _context.Courses
                .FirstOrDefaultAsync(x => x.Id == request.Body.CourseId && !x.IsDeleted, cancellationToken);

            if (course == null)
            {
                return Failure("Course not found.", HttpStatusCode.NotFound);
            }

            var originalPrice = course.Price;
            decimal discountAmount = 0;
            decimal finalAmount = originalPrice;
            Guid? couponId = null;
            Coupon? coupon = null;

            if (!string.IsNullOrWhiteSpace(request.Body.CouponCode))
            {
                var code = request.Body.CouponCode.Trim();

                coupon = await _context.Coupons
                    .FirstOrDefaultAsync(x =>
                        x.Code.ToLower() == code.ToLower() &&
                        x.IsActive &&
                        !x.IsDeleted,
                        cancellationToken);

                if (coupon == null)
                {
                    return Failure("Coupon not found.", HttpStatusCode.BadRequest);
                }

                if (coupon.ExpireOn.HasValue && coupon.ExpireOn.Value < DateTime.UtcNow)
                {
                    return Failure("Coupon has expired.", HttpStatusCode.BadRequest);
                }

                if (coupon.MaxUsageCount.HasValue && coupon.UsageCount >= coupon.MaxUsageCount.Value)
                {
                    return Failure("Coupon usage limit has been exceeded.", HttpStatusCode.BadRequest);
                }

                if (coupon.MinPurchaseAmount.HasValue && originalPrice < coupon.MinPurchaseAmount.Value)
                {
                    return Failure($"Minimum purchase amount is {coupon.MinPurchaseAmount.Value}.", HttpStatusCode.BadRequest);
                }

                discountAmount = coupon.DiscountType == DiscountType.Percent
                    ? originalPrice * coupon.Value / 100m
                    : coupon.Value;

                finalAmount = Math.Max(0m, originalPrice - discountAmount);
                couponId = coupon.Id;
                coupon.UsageCount += 1;
            }

            var alreadyEnrolled = await _context.CourseEnrollments
                .AnyAsync(x =>
                    x.StudentId == studentId &&
                    x.CourseId == request.Body.CourseId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (alreadyEnrolled)
            {
                return Failure("Student already enrolled in this course", HttpStatusCode.BadRequest);
            }

            var payment = new Payment
            {
                StudentId = studentId,
                CourseId = request.Body.CourseId,
                OriginalPrice = originalPrice,
                DiscountAmount = discountAmount,
                FinalAmount = finalAmount,
                Currency = request.Body.Currency,
                CouponId = couponId,
                Method = request.Body.Method,
                Status = PaymentStatus.Paid,
                Provider = request.Body.Provider,
                ProviderPaymentId = request.Body.ProviderPaymentId,
                CreatedBy = studentId
            };

            _context.Payments.Add(payment);

            var enrollment = new CourseEnrollment
            {
                StudentId = studentId,
                CourseId = request.Body.CourseId,
                Payment = payment,
                Status = EnrollmentStatus.Active,
                ProgressPercent = 0,
                CompletedOn = null,
                CreatedBy = studentId
            };

            _context.CourseEnrollments.Add(enrollment);
            course.EnrollmentsCount += 1;

            var saved = await _context.SaveChangesAsync(cancellationToken);

            if (saved <= 0)
            {
                return Failure("Error while processing payment.", HttpStatusCode.BadRequest);
            }

            payment.Course = course;

            return new Response<PaymentDto>
            {
                Data = PaymentMappings.ToDto(payment),
                Succeeded = true,
                Message = "Payment completed and enrollment created successfully.",
                HttpStatusCode = HttpStatusCode.Created
            };
        }

        private static Response<PaymentDto> Failure(string message, HttpStatusCode statusCode) =>
            new()
            {
                Succeeded = false,
                Message = message,
                HttpStatusCode = statusCode
            };
    }
}
