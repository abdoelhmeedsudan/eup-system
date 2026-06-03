using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseLessonFeature.Commands.Update
{
    public record UpdateCourseLessonCommand(Guid userId, UpdateCourseLessonDto body) : IRequest<Response<CourseLessonDto>>;
}
