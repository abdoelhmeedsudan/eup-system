using EuP.Application.Dtos.LessonProgressDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.LessonProgressFeature.Commands
{
    public record MarkLessonCompleteCommand(Guid LessonId, int WatchedSeconds) : IRequest<Response<ProgressResultDto>>;
}
