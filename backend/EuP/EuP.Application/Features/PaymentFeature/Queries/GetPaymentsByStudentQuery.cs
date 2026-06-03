using EuP.Application.Dtos.PaymentDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.PaymentFeature.Queries
{
    public record GetPaymentsByStudentQuery : IRequest<Response<List<PaymentDto>>>;
}
