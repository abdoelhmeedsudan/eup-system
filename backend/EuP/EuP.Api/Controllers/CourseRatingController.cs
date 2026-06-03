using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Application.Features.CourseRatingFeature.Commands;
using EuP.Application.Features.CourseRatingFeature.Queries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/CourseRating")]
    [ApiController]
    public class CourseRatingController : BaseApiController<CourseRatingController>
    {
        [HttpGet("course/{courseId:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetByCourse(
            Guid courseId,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            var param = new CourseRatingParamDto
            {
                CourseId = courseId,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
            return await APIExecute(new GetCourseRatingsQuery(param));
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Post([FromBody] CreateCourseRatingDto model)
        {
            return await APIExecute(new CreateCourseRatingCommand(model));
        }

        [HttpPut("{id:guid}")]
        [Authorize]
        public async Task<IActionResult> Put(Guid id, [FromBody] UpdateCourseRatingRequest model)
        {
            var body = new UpdateCourseRatingDto
            {
                RatingId = id,
                Rating = model.Rating,
                Comment = model.Comment
            };
            return await APIExecute(new UpdateCourseRatingCommand(body));
        }

        [HttpDelete("{id:guid}")]
        [Authorize]
        public async Task<IActionResult> Delete(Guid id)
        {
            return await APIExecute(new DeleteCourseRatingCommand(id));
        }
    }

    public class UpdateCourseRatingRequest
    {
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
