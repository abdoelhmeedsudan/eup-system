using EuP.Application.Common;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public class DeleteCourseRatingCommandHandler : IRequestHandler<DeleteCourseRatingCommand, Response<bool>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public DeleteCourseRatingCommandHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<bool>> Handle(DeleteCourseRatingCommand request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return Failure("Authentication required.", HttpStatusCode.Unauthorized);
            }

            var rating = await _context.CourseRatings
                .FirstOrDefaultAsync(x =>
                    x.Id == request.RatingId &&
                    x.StudentId == studentId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (rating == null)
            {
                return Failure("Rating not found.", HttpStatusCode.NotFound);
            }

            var course = await _context.Courses
                .FirstOrDefaultAsync(x => x.Id == rating.CourseId && !x.IsDeleted, cancellationToken);

            if (course == null)
            {
                return Failure("Course not found.", HttpStatusCode.NotFound);
            }

            var deletedRatingValue = rating.Rating;
            var oldCount = course.RatingsCount;

            rating.IsDeleted = true;
            rating.ModifiedBy = studentId;
            rating.ModifiedOn = DateTime.UtcNow;

            course.RatingsCount = Math.Max(0, oldCount - 1);
            if (course.RatingsCount == 0)
            {
                course.AverageRating = 0;
            }
            else
            {
                course.AverageRating = (course.AverageRating * oldCount - deletedRatingValue) / course.RatingsCount;
            }

            _context.CourseRatings.Update(rating);
            _context.Courses.Update(course);
            await _context.SaveChangesAsync(cancellationToken);

            return new Response<bool>
            {
                Data = true,
                Succeeded = true,
                Message = "Rating deleted successfully.",
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<bool> Failure(string message, HttpStatusCode code) =>
            new() { Data = false, Succeeded = false, Message = message, HttpStatusCode = code };
    }
}
