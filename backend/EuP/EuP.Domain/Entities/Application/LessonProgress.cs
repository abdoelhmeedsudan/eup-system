using EuP.Domain.Common;
using EuP.Domain.Entities.UserManagement;

namespace EuP.Domain.Entities.Application
{
    public class LessonProgress : EntityBase<Guid>
    {
        public string StudentId { get; set; } = null!;
        public AppUser Student { get; set; } = null!;

        public Guid LessonId { get; set; }
        public CourseLesson Lesson { get; set; } = null!;

        public bool IsCompleted { get; set; }
        public DateTime? CompletedOn { get; set; }
        public int WatchedSeconds { get; set; }
    }
}
