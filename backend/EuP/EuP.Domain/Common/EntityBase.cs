using System.ComponentModel.DataAnnotations;

namespace EuP.Domain.Common
{
    public class EntityBase<T>
    {
        [Key]
        public T Id { get; set; }
        public DateTime CreatedOn { get; set; } = DateTime.Now;

        public string CreatedBy { get; set; } = null!;

        public DateTime? ModifiedOn { get; set; }

        public string? ModifiedBy { get; set; }

        public bool IsDeleted { get; set; } = false;
    }
}
