using EuP.Domain.Enums;
using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseEnrollmentDtos
{
    public class CourseEnrollmentParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public Guid? CourseId { get; set; }
        public string? StudentId { get; set; }
        public EnrollmentStatus? Status { get; set; }
    }
}
