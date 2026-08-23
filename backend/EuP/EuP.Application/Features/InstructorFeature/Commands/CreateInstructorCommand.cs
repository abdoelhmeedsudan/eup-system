using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.InstructorFeature.Commands
{
    public record CreateInstructorCommand(CreateInstructorDto Body) : IRequest<Response<InstructorDto>>;
}
