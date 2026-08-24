using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Application.Features.InstructorFeature.Commands;
using EuP.Application.Features.InstructorFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/Instructor")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class InstructorController : BaseApiController<InstructorController>
    {
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> Get([FromQuery] InstructorParamDto param)
        {
            return await APIExecute(new GetAllInstructorsQuery(param));
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetById(string id)
        {
            return await APIExecute(new GetInstructorByIdQuery(id));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateInstructorDto model)
        {
            return await APIExecute(new CreateInstructorCommand(model));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateInstructorDto model)
        {
            return await APIExecute(new UpdateInstructorCommand(id, model));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            return await APIExecute(new DeleteInstructorCommand(id));
        }
    }
}
