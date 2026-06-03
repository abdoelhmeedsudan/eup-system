using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Update
{
    public record UpdateCourseSectionCommand(Guid userId, UpdateCourseSectionDto body) : IRequest<Response<CourseSectionDto>>;
}
