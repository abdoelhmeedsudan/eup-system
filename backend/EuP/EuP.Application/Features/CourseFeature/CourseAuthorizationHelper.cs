using EuP.Application.Common;
using EuP.Persistent.Contexts;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using System.Net;

namespace EuP.Application.Features.CourseFeature
{
    internal static class CourseAuthorizationHelper
    {
        public static async Task<Response<T>?> EnsureInstructorOrAdminAsync<T>(
            ICurrentUserService currentUser,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(currentUser.GetUserId()))
            {
                return new Response<T>
                {
                    Succeeded = false,
                    Message = "Authentication required.",
                    HttpStatusCode = HttpStatusCode.Unauthorized
                };
            }

            var allowed = await currentUser.IsInAnyRoleAsync(new[] { "Instructor", "Admin" }, cancellationToken);
            if (!allowed)
            {
                return new Response<T>
                {
                    Succeeded = false,
                    Message = "Insufficient permissions.",
                    HttpStatusCode = HttpStatusCode.Forbidden
                };
            }

            return null;
        }

        public static async Task<Response<T>?> EnsureCanManageCourseAsync<T>(
            ApplicationDbContext context,
            ICurrentUserService currentUser,
            Guid courseId,
            CancellationToken cancellationToken)
        {
            var authError = await EnsureInstructorOrAdminAsync<T>(currentUser, cancellationToken);
            if (authError != null)
                return authError;

            if (await currentUser.IsInRoleAsync("Admin", cancellationToken))
                return null;

            var userId = currentUser.GetUserId()!;
            var ownsCourse = await context.Courses
                .AsNoTracking()
                .AnyAsync(c => c.Id == courseId && c.InstructorId == userId && !c.IsDeleted, cancellationToken);

            if (!ownsCourse)
            {
                return new Response<T>
                {
                    Succeeded = false,
                    Message = "You can only manage your own courses.",
                    HttpStatusCode = HttpStatusCode.Forbidden
                };
            }

            return null;
        }

        public static async Task<Guid?> GetCourseIdForSectionAsync(
            ApplicationDbContext context,
            Guid sectionId,
            CancellationToken cancellationToken)
        {
            return await context.CourseSections
                .AsNoTracking()
                .Where(s => s.Id == sectionId && !s.IsDeleted)
                .Select(s => (Guid?)s.CourseId)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public static async Task<Guid?> GetCourseIdForLessonAsync(
            ApplicationDbContext context,
            Guid lessonId,
            CancellationToken cancellationToken)
        {
            return await context.CourseLessons
                .AsNoTracking()
                .Where(l => l.Id == lessonId && !l.IsDeleted)
                .Join(
                    context.CourseSections.Where(s => !s.IsDeleted),
                    l => l.SectionId,
                    s => s.Id,
                    (l, s) => (Guid?)s.CourseId)
                .FirstOrDefaultAsync(cancellationToken);
        }
    }
}
