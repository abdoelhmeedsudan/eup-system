using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.CouponDtos
{
    public class CouponParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public bool? IsActive { get; set; }
    }
}
