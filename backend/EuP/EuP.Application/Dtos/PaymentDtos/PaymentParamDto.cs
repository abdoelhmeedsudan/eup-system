using EuP.Domain.Enums;
using EuP.Shared.Wrappers;

namespace EuP.Application.Dtos.PaymentDtos
{
    public class PaymentParamDto : PaginationParamsDto
    {
        public string? SearchTerm { get; set; }
        public Guid? CourseId { get; set; }
        public string? StudentId { get; set; }
        public PaymentStatus? Status { get; set; }
        public PaymentMethod? Method { get; set; }
    }
}
