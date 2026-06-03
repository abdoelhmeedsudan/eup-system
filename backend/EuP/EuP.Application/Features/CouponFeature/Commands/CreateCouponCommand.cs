using EuP.Application.Dtos.CouponDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public record CreateCouponCommand(Guid UserId, CreateCouponDto Body) : IRequest<Response<CouponDto>>;
}
