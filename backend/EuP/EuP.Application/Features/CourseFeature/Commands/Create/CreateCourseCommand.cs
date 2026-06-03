using EuP.Application.Dtos.CourseDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseFeature.Commands.Create
{
    public record CreateCourseCommand(Guid userId, CreateCourseDto body) : IRequest<Response<CourseDto>>;

}
