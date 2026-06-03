using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CouponFeature.Commands
{
    public record DeleteCouponCommand(Guid UserId, Guid Id) : IRequest<Response<bool>>;
}
