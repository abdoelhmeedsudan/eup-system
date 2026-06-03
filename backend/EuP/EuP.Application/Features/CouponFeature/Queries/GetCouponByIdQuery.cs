using EuP.Application.Dtos.CouponDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CouponFeature.Queries
{
    public record GetCouponByIdQuery(Guid Id) : IRequest<Response<CouponDto>>;
}
