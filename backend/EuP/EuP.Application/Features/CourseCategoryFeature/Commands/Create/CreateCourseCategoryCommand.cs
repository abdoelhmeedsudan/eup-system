using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Create
{
    public record CreateCourseCategoryCommand(Guid userId, CreateCourseCategoryDto body) : IRequest<Response<CourseCategoryDto>>;

}
