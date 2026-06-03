using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseSectionDtos
{
    public class CourseSectionParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public Guid? CourseId { get; set; }
    }
}
