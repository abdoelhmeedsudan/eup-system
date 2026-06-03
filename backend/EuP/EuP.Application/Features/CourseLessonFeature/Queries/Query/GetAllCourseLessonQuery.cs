using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseLessonFeature.Queries.Query
{
    public record GetAllCourseLessonQuery(CourseLessonParamDto Param) : IRequest<Response<PagedList<CourseLessonDto>>>;
}
