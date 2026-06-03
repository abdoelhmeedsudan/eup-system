using EuP.Application.Dtos.CouponDtos;
using EuP.Application.Features.CouponFeature.Commands;
using EuP.Application.Features.CouponFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/Coupon")]
    [ApiController]
    public class CouponController : BaseApiController<CouponController>
    {
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Get([FromQuery] CouponParamDto param)
        {
            return await APIExecute(new GetAllCouponsQuery(param));
        }

        [HttpGet("{id:guid}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetById(Guid id)
        {
            return await APIExecute(new GetCouponByIdQuery(id));
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Post([FromBody] CreateCouponDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCouponCommand(userId, model));
        }

        [HttpPut("{id:guid}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCouponDto model)
        {
            model.Id = id;
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCouponCommand(userId, model));
        }

        [HttpDelete("{id:guid}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCouponCommand(userId, id));
        }

        [HttpGet("validate")]
        [Authorize]
        public async Task<IActionResult> Validate(
            [FromQuery] string code,
            [FromQuery] decimal purchaseAmount,
            [FromQuery] Guid? courseId)
        {
            return await APIExecute(new ValidateCouponQuery(code, purchaseAmount, courseId));
        }
    }
}
