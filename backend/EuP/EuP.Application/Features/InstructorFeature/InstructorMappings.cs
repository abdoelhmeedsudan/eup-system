using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Domain.Entities.UserManagement;

namespace EuP.Application.Features.InstructorFeature
{
    internal static class InstructorMappings
    {
        public static InstructorDto ToDto(AppUser user) => new()
        {
            Id = user.Id,
            FirstName = user.FirstName ?? string.Empty,
            LastName = user.LastName ?? string.Empty,
            FullName = user.FullName ?? $"{user.FirstName} {user.LastName}".Trim(),
            Email = user.Email ?? string.Empty,
            PhoneNumber = user.PhoneNumber,
            Bio = user.Bio,
            ProfileImageUrl = user.ProfileImageUrl,
            SpecializationId = user.SpecializationId,
            Role = "Instructor"
        };
    }
}
