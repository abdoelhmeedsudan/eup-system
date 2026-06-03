using EuP.Application.Dtos.LessonProgressDtos;
using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.LessonProgressFeature.Queries
{
    public record GetStudentProgressQuery(Guid CourseId) : IRequest<Response<CourseProgressDto>>;
}
