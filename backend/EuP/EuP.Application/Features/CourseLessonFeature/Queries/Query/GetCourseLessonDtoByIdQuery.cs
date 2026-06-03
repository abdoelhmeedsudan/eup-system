using EuP.Application.Dtos.CourseLessonDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseLessonFeature.Queries.Query
{
    public record GetCourseLessonDtoByIdQuery(Guid Id) : IRequest<Response<CourseLessonDto>>;
}
