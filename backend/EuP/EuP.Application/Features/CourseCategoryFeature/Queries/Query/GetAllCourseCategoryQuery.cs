using EuP.Application.CourseCategoryDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseCategoryFeature.Queries.Query
{
    public record GetAllCourseCategoryQuery(CourseCategoryParamDto Param) : IRequest<Response<PagedList<CourseCategoryDto>>>;
}
