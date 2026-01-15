using EuP.Shared.Wrappers;

namespace EuP.Application.CourseCategoryDtos
{
    public class CourseCategoryParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }

        public bool IsActive { get; set; }
    }
}
