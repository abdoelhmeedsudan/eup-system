using EuP.Application.Common;
using EuP.Application.Dtos.LessonProgressDtos;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.LessonProgressFeature.Queries
{
    public class GetStudentProgressQueryHandler : IRequestHandler<GetStudentProgressQuery, Response<CourseProgressDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public GetStudentProgressQueryHandler(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        public async Task<Response<CourseProgressDto>> Handle(GetStudentProgressQuery request, CancellationToken cancellationToken)
        {
            var studentId = _currentUserService.GetUserId();
            if (string.IsNullOrWhiteSpace(studentId))
            {
                return new Response<CourseProgressDto>
                {
                    Succeeded = false,
                    Message = "Authentication required.",
                    HttpStatusCode = HttpStatusCode.Unauthorized
                };
            }

            var enrollment = await _context.CourseEnrollments
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.StudentId == studentId &&
                    x.CourseId == request.CourseId &&
                    !x.IsDeleted,
                    cancellationToken);

            if (enrollment == null)
            {
                return new Response<CourseProgressDto>
                {
                    Succeeded = false,
                    Message = "Not enrolled in this course",
                    HttpStatusCode = HttpStatusCode.BadRequest
                };
            }

            var sections = await _context.CourseSections
                .AsNoTracking()
                .Where(s => s.CourseId == request.CourseId && !s.IsDeleted)
                .OrderBy(s => s.Order)
                .Include(s => s.Lessons.Where(l => !l.IsDeleted))
                .ToListAsync(cancellationToken);

            var lessonIds = sections.SelectMany(s => s.Lessons.Select(l => l.Id)).ToList();

            var progressList = await _context.LessonProgress
                .AsNoTracking()
                .Where(p => p.StudentId == studentId && lessonIds.Contains(p.LessonId) && !p.IsDeleted)
                .ToListAsync(cancellationToken);

            var progressLookup = progressList.ToDictionary(p => p.LessonId);

            var totalLessons = lessonIds.Count;
            var completedLessons = progressList.Count(p => p.IsCompleted);

            var dto = new CourseProgressDto
            {
                CourseId = request.CourseId,
                ProgressPercent = enrollment.ProgressPercent,
                TotalLessons = totalLessons,
                CompletedLessons = completedLessons,
                Sections = sections.Select(s => new SectionProgressDto
                {
                    SectionId = s.Id,
                    TitleAr = s.TitleAr,
                    TitleEn = s.TitleEn,
                    Lessons = s.Lessons.OrderBy(l => l.Order).Select(l =>
                    {
                        progressLookup.TryGetValue(l.Id, out var progress);
                        return new LessonProgressItemDto
                        {
                            LessonId = l.Id,
                            TitleAr = l.TitleAr,
                            TitleEn = l.TitleEn,
                            IsCompleted = progress?.IsCompleted ?? false,
                            CompletedOn = progress?.CompletedOn,
                            WatchedSeconds = progress?.WatchedSeconds ?? 0
                        };
                    }).ToList()
                }).ToList()
            };

            return new Response<CourseProgressDto>
            {
                Data = dto,
                Succeeded = true,
                HttpStatusCode = HttpStatusCode.OK
            };
        }
    }
}
