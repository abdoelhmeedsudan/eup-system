using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.InstructorFeatureDtos
{
    public class InstructorParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
    }
}
