using EuP.Domain.Common;

namespace EuP.Domain.Entities.Application
{
    /// <summary>
    /// مرفق عام مرتبط بأي سجل عبر RefId مع تخزين رابط الملف.
    /// </summary>
    public class FileAttachment : EntityBase<Guid>
    {

        /// <summary>معرف السجل المرتبط (حالة نقل، فاتورة، ...).</summary>
        public Guid RefId { get; set; }

        /// <summary>رابط الملف (URL).</summary>
        public string FileUrl { get; set; } = null!;
    }
}
