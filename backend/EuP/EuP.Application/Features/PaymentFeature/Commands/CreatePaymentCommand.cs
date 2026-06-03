using EuP.Application.Dtos.PaymentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.PaymentFeature.Commands
{
    public record CreatePaymentCommand(CreatePaymentDto Body) : IRequest<Response<PaymentDto>>;
}
