using EuP.Domain.Common;

namespace EuP.Domain.Entities.UserManagement
{
    public class Specialization : EntityBase<Guid>
    {
        public int Id { get; set; }
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
    }
}
