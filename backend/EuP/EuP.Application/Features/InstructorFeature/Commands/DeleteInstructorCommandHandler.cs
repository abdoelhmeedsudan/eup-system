using EuP.Domain.Entities.UserManagement;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public class DeleteInstructorCommandHandler
        : IRequestHandler<DeleteInstructorCommand, Response<bool>>
    {
        private const string InstructorRole = "Instructor";
        private readonly UserManager<AppUser> _userManager;
        private readonly ApplicationDbContext _context;

        public DeleteInstructorCommandHandler(
            UserManager<AppUser> userManager,
            ApplicationDbContext context)
        {
            _userManager = userManager;
            _context = context;
        }

        public async Task<Response<bool>> Handle(
            DeleteInstructorCommand request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Id))
                return NotFound();

            var user = await _userManager.FindByIdAsync(request.Id);
            if (user == null || !await _userManager.IsInRoleAsync(user, InstructorRole))
                return NotFound();

            var hasCourses = await _context.Courses
                .AnyAsync(x => x.InstructorId == user.Id && !x.IsDeleted, cancellationToken);

            if (hasCourses)
            {
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "Cannot delete instructor because they have associated courses.",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            var deleteResult = await _userManager.DeleteAsync(user);
            if (!deleteResult.Succeeded)
            {
                return new Response<bool>
                {
                    Data = false,
                    Succeeded = false,
                    Message = "Failed to delete instructor.",
                    Errors = deleteResult.Errors.Select(e => e.Description).ToList(),
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<bool>
            {
                Data = true,
                Succeeded = true,
                Message = "Deleted Successfully",
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<bool> NotFound() =>
            new()
            {
                Data = false,
                Succeeded = false,
                Message = "Instructor not found.",
                HttpStatusCode = HttpStatusCode.NotFound
            };
    }
}
