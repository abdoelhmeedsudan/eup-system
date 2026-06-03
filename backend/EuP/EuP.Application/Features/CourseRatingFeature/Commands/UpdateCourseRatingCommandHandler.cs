using EuP.Application.Common;
using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public class UpdateCourseRatingCommandHandler : IRequestHandler<UpdateCourseRatingCommand, Response<CourseRatingDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public UpdateCourseRatingCommandHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseRatingDto>> Handle(UpdateCourseRatingCommand request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return Failure("Authentication required.", HttpStatusCode.Unauthorized);
            }

            if (request.Body.Rating < 1 || request.Body.Rating > 5)
            {
                return Failure("Rating must be between 1 and 5.", HttpStatusCode.BadRequest);
            }

            var rating = await _context.CourseRatings
                .Include(x => x.Student)
                .FirstOrDefaultAsync(x =>
                    x.Id == request.Body.RatingId &&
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

            var oldRatingValue = rating.Rating;
            var count = course.RatingsCount;

            rating.Rating = request.Body.Rating;
            rating.Comment = request.Body.Comment;
            rating.ModifiedBy = studentId;
            rating.ModifiedOn = DateTime.UtcNow;

            if (count > 0)
            {
                course.AverageRating = (course.AverageRating * count - oldRatingValue + request.Body.Rating) / count;
            }

            _context.CourseRatings.Update(rating);
            _context.Courses.Update(course);
            await _context.SaveChangesAsync(cancellationToken);

            return new Response<CourseRatingDto>
            {
                Data = CourseRatingMappings.ToDto(rating),
                Succeeded = true,
                Message = "Rating updated successfully.",
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private static Response<CourseRatingDto> Failure(string message, HttpStatusCode code) =>
            new() { Succeeded = false, Message = message, HttpStatusCode = code };
    }
}
