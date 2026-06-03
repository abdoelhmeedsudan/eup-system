using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class FileAttachmentConfiguration : IEntityTypeConfiguration<FileAttachment>
    {
        public void Configure(EntityTypeBuilder<FileAttachment> builder)
        {
            builder.ToTable("FileAttachments");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.RefId)
                   .IsRequired();

            builder.HasIndex(x => x.RefId);

            builder.Property(x => x.FileUrl)
                   .IsRequired()
                   .HasMaxLength(2000);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }
}
