using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Domain.Entities.UserManagement;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.AspNetCore.Identity;
using System.Net;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public class CreateInstructorCommandHandler
        : IRequestHandler<CreateInstructorCommand, Response<InstructorDto>>
    {
        private const string InstructorRole = "Instructor";
        private readonly UserManager<AppUser> _userManager;

        public CreateInstructorCommandHandler(UserManager<AppUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<Response<InstructorDto>> Handle(
            CreateInstructorCommand request,
            CancellationToken cancellationToken)
        {
            var firstName = request.Body.FirstName?.Trim() ?? string.Empty;
            var lastName = request.Body.LastName?.Trim() ?? string.Empty;
            var email = request.Body.Email?.Trim() ?? string.Empty;
            var password = request.Body.Password ?? string.Empty;

            if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName))
            {
                return Failure("FirstName and LastName are required.");
            }

            if (string.IsNullOrWhiteSpace(email))
            {
                return Failure("Email is required.");
            }

            if (string.IsNullOrWhiteSpace(password) || password.Length < 6)
            {
                return Failure("Password must be between 6 and 100 characters.");
            }

            var existing = await _userManager.FindByEmailAsync(email);
            if (existing != null)
            {
                return Failure("Email already exists.");
            }

            var user = new AppUser
            {
                FirstName = firstName,
                LastName = lastName,
                FullName = $"{firstName} {lastName}".Trim(),
                Email = email,
                UserName = email,
                PhoneNumber = request.Body.PhoneNumber?.Trim(),
                Bio = request.Body.Bio?.Trim(),
                ProfileImageUrl = request.Body.ProfileImageUrl?.Trim(),
                SpecializationId = request.Body.SpecializationId,
                EmailConfirmed = true
            };

            var createResult = await _userManager.CreateAsync(user, password);
            if (!createResult.Succeeded)
            {
                return new Response<InstructorDto>
                {
                    Succeeded = false,
                    Message = "Failed to create instructor.",
                    Errors = createResult.Errors.Select(e => e.Description).ToList(),
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            var roleResult = await _userManager.AddToRoleAsync(user, InstructorRole);
            if (!roleResult.Succeeded)
            {
                return new Response<InstructorDto>
                {
                    Succeeded = false,
                    Message = "Instructor user created but role assignment failed.",
                    Errors = roleResult.Errors.Select(e => e.Description).ToList(),
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            return new Response<InstructorDto>
            {
                Data = InstructorMappings.ToDto(user),
                Succeeded = true,
                Message = "Instructor created successfully.",
                HttpStatusCode = HttpStatusCode.Created
            };
        }

        private static Response<InstructorDto> Failure(string message) =>
            new()
            {
                Succeeded = false,
                Message = message,
                HttpStatusCode = HttpStatusCode.BadRequest
            };
    }
}
