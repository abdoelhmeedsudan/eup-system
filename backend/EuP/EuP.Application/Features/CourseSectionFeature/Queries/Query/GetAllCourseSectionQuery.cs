using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseSectionFeature.Queries.Query
{
    public record GetAllCourseSectionQuery(CourseSectionParamDto Param) : IRequest<Response<PagedList<CourseSectionDto>>>;
}
