using EuP.Application.Dtos.CouponDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public record UpdateCouponCommand(Guid UserId, UpdateCouponDto Body) : IRequest<Response<CouponDto>>;
}
