using EuP.Api.Models;
using EuP.Domain.Entities.UserManagement;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace EuP.Api.Controllers
{
    [Route("api/Admin")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly UserManager<AppUser> _userManager;

        public AdminController(UserManager<AppUser> userManager)
        {
            _userManager = userManager;
        }

        [HttpPost("assign-instructor")]
        public async Task<IActionResult> AssignInstructor([FromBody] AssignInstructorRequest request)
        {
            var user = await _userManager.FindByIdAsync(request.UserId);
            if (user == null)
                return NotFound(ApiResponse.ErrorResponse("User not found."));

            if (await _userManager.IsInRoleAsync(user, "Student"))
            {
                var removeResult = await _userManager.RemoveFromRoleAsync(user, "Student");
                if (!removeResult.Succeeded)
                {
                    return BadRequest(ApiResponse.ErrorResponse(
                        "Failed to remove Student role.",
                        removeResult.Errors.Select(e => e.Description)));
                }
            }

            if (!await _userManager.IsInRoleAsync(user, "Instructor"))
            {
                var addResult = await _userManager.AddToRoleAsync(user, "Instructor");
                if (!addResult.Succeeded)
                {
                    return BadRequest(ApiResponse.ErrorResponse(
                        "Failed to assign Instructor role.",
                        addResult.Errors.Select(e => e.Description)));
                }
            }

            return Ok(ApiResponse.SuccessResponse("Instructor role assigned successfully."));
        }
    }

    public class AssignInstructorRequest
    {
        public string UserId { get; set; } = null!;
    }
}
