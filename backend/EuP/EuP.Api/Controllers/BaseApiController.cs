using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EuP.Api.Controllers
{
    public abstract class BaseApiController<T> : ControllerBase where T : BaseApiController<T>
    {
        // lazy–resolve Mediator on first access
        protected IMediator Mediator
            => HttpContext.RequestServices.GetRequiredService<IMediator>();

        protected string CurrentUserId
        {
            get
            {
                return User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? User.FindFirstValue("sub")
                    ?? string.Empty;
            }
        }

        protected string CurrentUserName
            => User.FindFirstValue(ClaimTypes.Name) ?? string.Empty;

        protected async Task<ActionResult<Response<TResult>>> APIExecute<TResult>(IRequest<Response<TResult>> req)
        {
            var response = await Mediator.Send(req);
            return Ok(response);
        }
    }
}
