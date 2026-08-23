using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CourseCategoryDtos
{
    public class CourseCategoryParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
    }
}
