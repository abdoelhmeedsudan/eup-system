using EuP.Application.Dtos.CouponDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CouponFeature.Queries
{
    public record ValidateCouponQuery(
        string CouponCode,
        decimal PurchaseAmount,
        Guid? CourseId) : IRequest<Response<ValidateCouponResult>>;
}
