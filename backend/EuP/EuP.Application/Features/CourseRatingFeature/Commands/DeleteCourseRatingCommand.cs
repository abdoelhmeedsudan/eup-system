using EuP.Shared.Wrappers;
using MediatR;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public record DeleteCourseRatingCommand(Guid RatingId) : IRequest<Response<bool>>;
}
