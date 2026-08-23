using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Domain.Entities.UserManagement;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.AspNetCore.Identity;
using System.Net;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public class UpdateInstructorCommandHandler
        : IRequestHandler<UpdateInstructorCommand, Response<InstructorDto>>
    {
        private const string InstructorRole = "Instructor";
        private readonly UserManager<AppUser> _userManager;

        public UpdateInstructorCommandHandler(UserManager<AppUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<Response<InstructorDto>> Handle(
            UpdateInstructorCommand request,
            CancellationToken cancellationToken)
        {
            var firstName = request.Body.FirstName?.Trim() ?? string.Empty;
            var lastName = request.Body.LastName?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(request.Id))
                return Failure("Instructor not found.", HttpStatusCode.NotFound);

            if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName))
                return Failure("FirstName and LastName are required.");

            var user = await _userManager.FindByIdAsync(request.Id);
            if (user == null || !await _userManager.IsInRoleAsync(user, InstructorRole))
                return Failure("Instructor not found.", HttpStatusCode.NotFound);

            user.FirstName = firstName;
            user.LastName = lastName;
            user.FullName = $"{firstName} {lastName}".Trim();
            user.PhoneNumber = request.Body.PhoneNumber?.Trim();
            user.Bio = request.Body.Bio?.Trim();
            user.ProfileImageUrl = request.Body.ProfileImageUrl?.Trim();
            user.SpecializationId = request.Body.SpecializationId;

            if (!string.IsNullOrWhiteSpace(request.Body.Email))
            {
                var email = request.Body.Email.Trim();
                var existing = await _userManager.FindByEmailAsync(email);
                if (existing != null && existing.Id != user.Id)
                    return Failure("Email already exists.");

                var emailResult = await _userManager.SetEmailAsync(user, email);
                if (!emailResult.Succeeded)
                    return IdentityFailure("Failed to update instructor email.", emailResult);

                var userNameResult = await _userManager.SetUserNameAsync(user, email);
                if (!userNameResult.Succeeded)
                    return IdentityFailure("Failed to update instructor username.", userNameResult);
            }

            var updateResult = await _userManager.UpdateAsync(user);
            if (!updateResult.Succeeded)
                return IdentityFailure("Failed to update instructor.", updateResult);

            if (!string.IsNullOrWhiteSpace(request.Body.Password))
            {
                if (request.Body.Password.Length < 6)
                    return Failure("Password must be between 6 and 100 characters.");

                var token = await _userManager.GeneratePasswordResetTokenAsync(user);
                var passwordResult = await _userManager.ResetPasswordAsync(user, token, request.Body.Password);
                if (!passwordResult.Succeeded)
                    return IdentityFailure("Failed to update instructor password.", passwordResult);
            }

            if (!await _userManager.IsInRoleAsync(user, InstructorRole))
            {
                var roleResult = await _userManager.AddToRoleAsync(user, InstructorRole);
                if (!roleResult.Succeeded)
                    return IdentityFailure("Instructor updated but role assignment failed.", roleResult);
            }

            return new Response<InstructorDto>
            {
                Data = InstructorMappings.ToDto(user),
                Succeeded = true,
                Message = "Updated Successfully",
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<InstructorDto> Failure(string message, HttpStatusCode code = HttpStatusCode.BadRequest) =>
            new()
            {
                Succeeded = false,
                Message = message,
                HttpStatusCode = code
            };

        private static Response<InstructorDto> IdentityFailure(string message, IdentityResult result) =>
            new()
            {
                Succeeded = false,
                Message = message,
                Errors = result.Errors.Select(e => e.Description).ToList(),
                HttpStatusCode = HttpStatusCode.BadRequest
            };
    }
}
