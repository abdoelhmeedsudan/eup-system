using EuP.Application.Dtos.CouponDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public class CreateCouponCommandHandler : IRequestHandler<CreateCouponCommand, Response<CouponDto>>
    {
        private readonly ApplicationDbContext _context;

        public CreateCouponCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Response<CouponDto>> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
        {
            var code = request.Body.Code.Trim();

            var codeExists = await _context.Coupons
                .AnyAsync(x => x.Code.ToLower() == code.ToLower() && !x.IsDeleted, cancellationToken);

            if (codeExists)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "A coupon with this code already exists.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            var entity = new Coupon
            {
                Code = code,
                DiscountType = request.Body.DiscountType,
                Value = request.Body.Value,
                ExpireOn = request.Body.ExpireOn,
                IsActive = request.Body.IsActive,
                MaxUsageCount = request.Body.MaxUsageCount,
                MinPurchaseAmount = request.Body.MinPurchaseAmount,
                UsageCount = 0,
                CreatedBy = request.UserId.ToString()
            };

            _context.Coupons.Add(entity);
            var saved = await _context.SaveChangesAsync(cancellationToken);

            if (saved <= 0)
            {
                return new Response<CouponDto>
                {
                    Succeeded = false,
                    Message = "Error while creating coupon.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<CouponDto>
            {
                Data = CouponMappings.ToDto(entity),
                Succeeded = true,
                Message = "Created Successfully",
                HttpStatusCode = HttpStatusCode.Created
            };
        }
    }
}
