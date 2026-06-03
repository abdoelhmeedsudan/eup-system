using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Create
{
    public record CreateCourseLessonCommand(Guid userId, CreateCourseLessonDto body) : IRequest<Response<CourseLessonDto>>;

}
