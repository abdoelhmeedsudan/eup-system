using EuP.Application.Dtos.CourseSectionDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseSectionFeature.Queries.Query
{
    public record GetCourseSectionDtoByIdQuery(Guid Id) : IRequest<Response<CourseSectionDto>>;
}
