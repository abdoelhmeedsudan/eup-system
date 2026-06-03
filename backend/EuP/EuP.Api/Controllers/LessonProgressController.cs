using EuP.Application.Features.LessonProgressFeature.Commands;
using EuP.Application.Features.LessonProgressFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/LessonProgress")]
    [ApiController]
    [Authorize]
    public class LessonProgressController : BaseApiController<LessonProgressController>
    {
        [HttpPost("complete")]
        public async Task<IActionResult> Complete([FromBody] MarkLessonCompleteRequest request)
        {
            return await APIExecute(new MarkLessonCompleteCommand(request.LessonId, request.WatchedSeconds));
        }

        [HttpGet("course/{courseId:guid}")]
        public async Task<IActionResult> GetCourseProgress(Guid courseId)
        {
            return await APIExecute(new GetStudentProgressQuery(courseId));
        }
    }

    public class MarkLessonCompleteRequest
    {
        public Guid LessonId { get; set; }
        public int WatchedSeconds { get; set; }
    }
}
