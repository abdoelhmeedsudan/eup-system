using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseRatingFeature.Queries
{
    public record GetCourseRatingsQuery(CourseRatingParamDto Param) : IRequest<Response<PagedList<CourseRatingDto>>>;
}
