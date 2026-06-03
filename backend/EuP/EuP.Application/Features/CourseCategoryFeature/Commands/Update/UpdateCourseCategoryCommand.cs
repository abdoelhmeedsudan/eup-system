using EuP.Application.Dtos.CourseCategoryDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseCategoryFeature.Commands.Update
{
    public record UpdateCourseCategoryCommand(Guid userId, UpdateCourseCategoryDto body) : IRequest<Response<CourseCategoryDto>>;
}
