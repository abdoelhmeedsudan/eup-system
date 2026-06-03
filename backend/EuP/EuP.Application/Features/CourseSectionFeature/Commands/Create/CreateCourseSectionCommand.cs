using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseSectionFeature.Commands.Create
{
    public record CreateCourseSectionCommand(Guid userId, CreateCourseSectionDto body) : IRequest<Response<CourseSectionDto>>;

}
