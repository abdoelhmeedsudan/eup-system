using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Application.Features.CourseLessonFeature.Commands.Create;
using EuP.Application.Features.CourseLessonFeature.Commands.Delete;
using EuP.Application.Features.CourseLessonFeature.Commands.Update;
using EuP.Application.Features.CourseLessonFeature.Queries.Query;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseLessonController : BaseApiController<CourseLessonController>
    {
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CourseLessonParamDto param)
        {
            return await APIExecute(new GetAllCourseLessonQuery(param));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            return await APIExecute(new GetCourseLessonDtoByIdQuery(id));
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] CreateCourseLessonDto modle)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCourseLessonCommand(userId, modle));
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseLessonDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCourseLessonCommand(userId, model));
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCourseLessonCommand(userId, id));
        }
    }
}
