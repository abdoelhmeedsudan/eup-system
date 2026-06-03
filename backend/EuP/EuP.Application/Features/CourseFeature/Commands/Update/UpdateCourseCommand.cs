using EuP.Application.Dtos.CourseDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseFeature.Commands.Update
{
    public record UpdateCourseCommand(Guid userId, UpdateCourseDto body) : IRequest<Response<CourseDto>>;
}
