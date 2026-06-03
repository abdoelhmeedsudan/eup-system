using EuP.Application.Features.CertificateFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/Certificate")]
    [ApiController]
    [Authorize]
    public class CertificateController : BaseApiController<CertificateController>
    {
        [HttpGet("my")]
        public async Task<IActionResult> GetMy()
        {
            return await APIExecute(new GetStudentCertificatesQuery());
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            return await APIExecute(new GetCertificateByIdQuery(id));
        }
    }
}
