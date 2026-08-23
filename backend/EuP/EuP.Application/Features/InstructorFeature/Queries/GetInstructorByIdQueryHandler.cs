using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Domain.Entities.UserManagement;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.AspNetCore.Identity;
using System.Net;

namespace EuP.Application.Features.InstructorFeature.Queries
{
    public class GetInstructorByIdQueryHandler
        : IRequestHandler<GetInstructorByIdQuery, Response<InstructorDto>>
    {
        private const string InstructorRole = "Instructor";
        private readonly UserManager<AppUser> _userManager;

        public GetInstructorByIdQueryHandler(UserManager<AppUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<Response<InstructorDto>> Handle(
            GetInstructorByIdQuery request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Id))
            {
                return NotFound();
            }

            var user = await _userManager.FindByIdAsync(request.Id);
            if (user == null || !await _userManager.IsInRoleAsync(user, InstructorRole))
            {
                return NotFound();
            }

            return new Response<InstructorDto>
            {
                Data = InstructorMappings.ToDto(user),
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<InstructorDto> NotFound() =>
            new()
            {
                Succeeded = false,
                Message = "Instructor not found.",
                HttpStatusCode = HttpStatusCode.NotFound
            };
    }
}
