using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public record UpdateCourseRatingCommand(UpdateCourseRatingDto Body) : IRequest<Response<CourseRatingDto>>;
}
