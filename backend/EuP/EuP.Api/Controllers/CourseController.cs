using EuP.Application.Dtos.CourseDtos;
using EuP.Application.Features.CourseFeature.Commands.Create;
using EuP.Application.Features.CourseFeature.Commands.Delete;
using EuP.Application.Features.CourseFeature.Commands.Update;
using EuP.Application.Features.CourseFeature.Queries.Query;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseController : BaseApiController<CourseController>
    {
        // GET: api/<CourseController>
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CourseParamDto param)
        {
            return await APIExecute(new GetAllCourseQuery(param));

        }

        // GET api/<CourseController>/5
        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            return await APIExecute(new GetCourseDtoByIdQuery(id));
        }

        // POST api/<CourseController>
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] CreateCourseDto modle)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCourseCommand(userId, modle));

        }

        // PUT api/<CourseController>/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCourseCommand(userId, model));
        }

        // DELETE api/<CourseController>/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCourseCommand(userId, id));
        }
    }
}
