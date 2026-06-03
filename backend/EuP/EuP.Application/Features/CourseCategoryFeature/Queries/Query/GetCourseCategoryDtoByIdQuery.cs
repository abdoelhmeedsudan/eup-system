using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseCategoryFeature.Queries.Query
{
    public record GetCourseCategoryDtoByIdQuery(Guid Id) : IRequest<Response<CourseCategoryDto>>;
}
