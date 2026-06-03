using EuP.Domain.Enums;
using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseLessonDtos
{
    public class CourseLessonParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public Guid? SectionId { get; set; }
        public LessonContentType? ContentType { get; set; }
    }
}
