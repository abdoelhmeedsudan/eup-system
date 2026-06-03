using EuP.Domain.Enums;
using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseDtos
{
    public class CourseParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public Guid? CategoryId { get; set; }
        public CourseStatus? Status { get; set; }
    }
}
