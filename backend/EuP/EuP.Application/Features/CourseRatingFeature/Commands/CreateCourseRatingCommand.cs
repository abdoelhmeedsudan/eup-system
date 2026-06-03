using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public record CreateCourseRatingCommand(CreateCourseRatingDto Body) : IRequest<Response<CourseRatingDto>>;
}
