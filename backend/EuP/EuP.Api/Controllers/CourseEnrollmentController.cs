using EuP.Application.Dtos.CourseEnrollmentDtos;
using EuP.Application.Features.CourseEnrollmentFeature.Commands.Create;
using EuP.Application.Features.CourseEnrollmentFeature.Commands.Delete;
using EuP.Application.Features.CourseEnrollmentFeature.Commands.Update;
using EuP.Application.Features.CourseEnrollmentFeature.Queries.Query;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseEnrollmentController : BaseApiController<CourseEnrollmentController>
    {
        [HttpGet]
        public async Task<IActionResult> Get([FromQuery] CourseEnrollmentParamDto param)
        {
            return await APIExecute(new GetAllCourseEnrollmentQuery(param));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(Guid id)
        {
            return await APIExecute(new GetCourseEnrollmentDtoByIdQuery(id));
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Post([FromBody] CreateCourseEnrollmentDto modle)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new CreateCourseEnrollmentCommand(userId, modle));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseEnrollmentDto model)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new UpdateCourseEnrollmentCommand(userId, model));
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var userId = Guid.TryParse(CurrentUserId, out var parsedUserId) ? parsedUserId : Guid.Empty;
            return await APIExecute(new DeleteCourseEnrollmentCommand(userId, id));
        }
    }
}
