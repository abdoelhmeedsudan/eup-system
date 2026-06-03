using EuP.Application.Common;
using EuP.Application.Dtos.LessonProgressDtos;
using EuP.Application.Features.CertificateFeature.Commands;
using EuP.Domain.Entities.Application;
using EuP.Domain.Enums;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.LessonProgressFeature.Commands
{
    public class MarkLessonCompleteCommandHandler : IRequestHandler<MarkLessonCompleteCommand, Response<ProgressResultDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;
        private readonly IMediator _mediator;

        public MarkLessonCompleteCommandHandler(
            ApplicationDbContext context,
            ICurrentUserService currentUserService,
            IMediator mediator)
        {
            _context = context;
            _currentUserService = currentUserService;
            _mediator = mediator;
        }

        public async Task<Response<ProgressResultDto>> Handle(MarkLessonCompleteCommand request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return Failure("Authentication required.", HttpStatusCode.Unauthorized);
            }

            var lesson = await _context.CourseLessons
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == request.LessonId && !x.IsDeleted, cancellationToken);

            if (lesson == null)
                return Failure("Lesson not found.", HttpStatusCode.NotFound);

            var section = await _context.CourseSections
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == lesson.SectionId && !x.IsDeleted, cancellationToken);

            if (section == null)
                return Failure("Section not found.", HttpStatusCode.NotFound);

            var courseId = section.CourseId;

            var enrollment = await _context.CourseEnrollments
                .FirstOrDefaultAsync(x =>
                    x.StudentId == studentId &&
                    x.CourseId == courseId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (enrollment == null)
                return Failure("Not enrolled in this course", HttpStatusCode.BadRequest);

            var progress = await _context.LessonProgress
                .FirstOrDefaultAsync(x =>
                    x.StudentId == studentId &&
                    x.LessonId == request.LessonId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (progress != null && progress.IsCompleted)
            {
                var existing = await BuildProgressResultAsync(studentId, courseId, enrollment, cancellationToken);
                return new Response<ProgressResultDto>
                {
                    Data = existing,
                    Succeeded = true,
                    Message = "Already completed",
                    HttpStatusCode = HttpStatusCode.OK
                };
            }

            if (progress == null)
            {
                progress = new LessonProgress
                {
                    StudentId = studentId,
                    LessonId = request.LessonId,
                    IsCompleted = true,
                    CompletedOn = DateTime.UtcNow,
                    WatchedSeconds = request.WatchedSeconds,
                    CreatedBy = studentId
                };
                _context.LessonProgress.Add(progress);
            }
            else
            {
                progress.IsCompleted = true;
                progress.CompletedOn = DateTime.UtcNow;
                progress.WatchedSeconds = request.WatchedSeconds;
                progress.ModifiedBy = studentId;
                progress.ModifiedOn = DateTime.UtcNow;
                _context.LessonProgress.Update(progress);
            }

            var lessonIdsInCourse = await GetCourseLessonIdsAsync(courseId, cancellationToken);
            var totalLessons = lessonIdsInCourse.Count;

            var completedLessons = totalLessons == 0
                ? 0
                : await _context.LessonProgress
                    .CountAsync(x =>
                        x.StudentId == studentId &&
                        x.IsCompleted &&
                        !x.IsDeleted &&
                        lessonIdsInCourse.Contains(x.LessonId),
                        cancellationToken);

            var progressPercent = totalLessons == 0
                ? 0
                : completedLessons * 100 / totalLessons;

            enrollment.ProgressPercent = progressPercent;

            var courseCompleted = progressPercent == 100;
            if (courseCompleted)
            {
                enrollment.Status = EnrollmentStatus.Completed;
                enrollment.CompletedOn = DateTime.UtcNow;
            }

            _context.CourseEnrollments.Update(enrollment);
            await _context.SaveChangesAsync(cancellationToken);

            if (courseCompleted)
            {
                await _mediator.Send(
                    new IssueCertificateCommand(studentId, courseId, enrollment.Id),
                    cancellationToken);
            }

            var result = new ProgressResultDto
            {
                ProgressPercent = progressPercent,
                IsCompleted = true,
                TotalLessons = totalLessons,
                CompletedLessons = completedLessons,
                CourseCompleted = courseCompleted
            };

            return new Response<ProgressResultDto>
            {
                Data = result,
                Succeeded = true,
                Message = courseCompleted ? "Lesson completed. Course completed!" : "Lesson completed successfully.",
                HttpStatusCode = HttpStatusCode.OK
            };
        }

        private async Task<ProgressResultDto> BuildProgressResultAsync(
            string studentId,
            Guid courseId,
            CourseEnrollment enrollment,
            CancellationToken cancellationToken)
        {
            var lessonIds = await GetCourseLessonIdsAsync(courseId, cancellationToken);
            var total = lessonIds.Count;
            var completed = total == 0
                ? 0
                : await _context.LessonProgress.CountAsync(x =>
                    x.StudentId == studentId &&
                    x.IsCompleted &&
                    !x.IsDeleted &&
                    lessonIds.Contains(x.LessonId),
                    cancellationToken);

            return new ProgressResultDto
            {
                ProgressPercent = enrollment.ProgressPercent,
                IsCompleted = true,
                TotalLessons = total,
                CompletedLessons = completed,
                CourseCompleted = enrollment.Status == EnrollmentStatus.Completed
            };
        }

        private async Task<List<Guid>> GetCourseLessonIdsAsync(Guid courseId, CancellationToken cancellationToken)
        {
            return await _context.CourseSections
                .Where(s => s.CourseId == courseId && !s.IsDeleted)
                .SelectMany(s => s.Lessons.Where(l => !l.IsDeleted).Select(l => l.Id))
                .ToListAsync(cancellationToken);
        }

        private static Response<ProgressResultDto> Failure(string message, HttpStatusCode code) =>
            new()
            {
                Succeeded = false,
                Message = message,
                HttpStatusCode = code
            };
    }
}
