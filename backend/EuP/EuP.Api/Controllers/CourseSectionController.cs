using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Application.Features.CourseSectionFeature.Commands.Create;
using EuP.Application.Features.CourseSectionFeature.Commands.Delete;
using EuP.Application.Features.CourseSectionFeature.Commands.Update;
using EuP.Application.Features.CourseSectionFeature.Queries.Query;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseSectionController : BaseApiController<CourseSectionController>
    {
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CourseSectionParamDto param)
        {
            return await APIExecute(new GetAllCourseSectionQuery(param));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            return await APIExecute(new GetCourseSectionDtoByIdQuery(id));
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] CreateCourseSectionDto modle)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCourseSectionCommand(userId, modle));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseSectionDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCourseSectionCommand(userId, model));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCourseSectionCommand(userId, id));
        }
    }
}
