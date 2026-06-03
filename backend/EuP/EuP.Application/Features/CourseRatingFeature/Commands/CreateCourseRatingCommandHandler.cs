using EuP.Application.Common;
using EuP.Application.Dtos.CourseRatingDtos;
using EuP.Domain.Entities.Application;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CourseRatingFeature.Commands
{
    public class CreateCourseRatingCommandHandler : IRequestHandler<CreateCourseRatingCommand, Response<CourseRatingDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public CreateCourseRatingCommandHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseRatingDto>> Handle(CreateCourseRatingCommand request, CancellationToken cancellationToken)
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

            var isEnrolled = await _context.CourseEnrollments
                .AnyAsync(x =>
                    x.StudentId == studentId &&
                    x.CourseId == request.Body.CourseId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (!isEnrolled)
            {
                return Failure("You must be enrolled in this course to rate it.", HttpStatusCode.BadRequest);
            }

            var alreadyRated = await _context.CourseRatings
                .AnyAsync(x =>
                    x.StudentId == studentId &&
                    x.CourseId == request.Body.CourseId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (alreadyRated)
            {
                return Failure("You have already rated this course.", HttpStatusCode.BadRequest);
            }

            var course = await _context.Courses
                .FirstOrDefaultAsync(x => x.Id == request.Body.CourseId && !x.IsDeleted, cancellationToken);

            if (course == null)
            {
                return Failure("Course not found.", HttpStatusCode.NotFound);
            }

            var rating = new CourseRating
            {
                CourseId = request.Body.CourseId,
                StudentId = studentId,
                Rating = request.Body.Rating,
                Comment = request.Body.Comment,
                CreatedBy = studentId
            };

            var oldCount = course.RatingsCount;
            course.RatingsCount = oldCount + 1;
            course.AverageRating = oldCount == 0
                ? request.Body.Rating
                : (course.AverageRating * oldCount + request.Body.Rating) / course.RatingsCount;

            _context.CourseRatings.Add(rating);
            _context.Courses.Update(course);
            await _context.SaveChangesAsync(cancellationToken);

            var student = await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == studentId, cancellationToken);

            if (student != null)
                rating.Student = student;

            return new Response<CourseRatingDto>
            {
                Data = CourseRatingMappings.ToDto(rating),
                Succeeded = true,
                Message = "Rating created successfully.",
                HttpStatusCode = HttpStatusCode.Created
            };
        }

        private static Response<CourseRatingDto> Failure(string message, HttpStatusCode code) =>
            new() { Succeeded = false, Message = message, HttpStatusCode = code };
    }
}
