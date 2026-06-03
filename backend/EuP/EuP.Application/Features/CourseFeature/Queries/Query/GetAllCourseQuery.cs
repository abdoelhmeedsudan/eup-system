using EuP.Application.Dtos.CourseDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseFeature.Queries.Query
{
    public record GetAllCourseQuery(CourseParamDto Param) : IRequest<Response<PagedList<CourseDto>>>;
}
