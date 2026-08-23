using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public record UpdateInstructorCommand(string Id, UpdateInstructorDto Body)
        : IRequest<Response<InstructorDto>>;
}
