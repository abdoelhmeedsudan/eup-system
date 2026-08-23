using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Application.Features.CourseCategoryFeature.Commands.Create;
using EuP.Application.Features.CourseCategoryFeature.Commands.Delete;
using EuP.Application.Features.CourseCategoryFeature.Commands.Update;
using EuP.Application.Features.CourseCategoryFeature.Queries.Query;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseCategoryController : BaseApiController<CourseCategoryController>
    {
        // GET: api/<CourseCategoryController>
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CourseCategoryParamDto param)
        {
            return await APIExecute(new GetAllCourseCategoryQuery(param));

        }

        // GET api/<CourseCategoryController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            return await APIExecute(new GetCourseCategoryDtoByIdQuery(id));
        }

        // POST api/<CourseCategoryController>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Post([FromBody] CreateCourseCategoryDto modle)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCourseCategoryCommand(userId, modle));

        }

        // PUT api/<CourseCategoryController>/5
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseCategoryDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCourseCategoryCommand(userId, model));
        }

        // DELETE api/<CourseCategoryController>/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCourseCategoryCommand(userId, id));
        }
    }
}
