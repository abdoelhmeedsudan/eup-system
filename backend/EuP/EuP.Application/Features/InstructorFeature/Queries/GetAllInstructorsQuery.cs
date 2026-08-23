using EuP.Application.Dtos.InstructorFeatureDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.InstructorFeature.Queries
{
    public record GetAllInstructorsQuery(InstructorParamDto Param)
        : IRequest<Response<PagedList<InstructorDto>>>;
}
