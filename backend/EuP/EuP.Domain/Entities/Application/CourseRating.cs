using EuP.Domain.Common;
using EuP.Domain.Entities.UserManagement;

namespace EuP.Domain.Entities.Application
{
    public class CourseRating : EntityBase<Guid>
    {
        public Guid CourseId { get; set; }
        public Course Course { get; set; } = null!;

        public string StudentId { get; set; } = null!;
        public AppUser Student { get; set; } = null!;

        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
