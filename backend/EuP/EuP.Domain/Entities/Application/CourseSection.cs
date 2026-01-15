using EuP.Domain.Common;

namespace EuP.Domain.Entities.Application
{
    public class CourseSection : EntityBase<Guid>
    {
        public Guid CourseId { get; set; }
        public Course Course { get; set; }

        public string TitleAr { get; set; }
        public string TitleEn { get; set; }
        public int Order { get; set; }

        public ICollection<CourseLesson> Lessons { get; set; } = new HashSet<CourseLesson>();
    }


}
