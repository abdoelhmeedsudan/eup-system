using EuP.Application.Dtos.PaymentDtos;
using EuP.Application.Features.PaymentFeature.Commands;
using EuP.Application.Features.PaymentFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/Payment")]
    [ApiController]
    public class PaymentController : BaseApiController<PaymentController>
    {
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Post([FromBody] CreatePaymentDto model)
        {
            return await APIExecute(new CreatePaymentCommand(model));
        }

        [HttpGet("my")]
        [Authorize]
        public async Task<IActionResult> GetMy()
        {
            return await APIExecute(new GetPaymentsByStudentQuery());
        }
    }
}
