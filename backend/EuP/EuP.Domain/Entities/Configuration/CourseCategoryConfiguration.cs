using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseCategoryConfiguration : IEntityTypeConfiguration<CourseCategory>
    {
        public void Configure(EntityTypeBuilder<CourseCategory> builder)
        {
            builder.ToTable("CourseCategories");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.Code)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.HasIndex(x => x.Code)
                   .IsUnique();

            builder.Property(x => x.NameAr)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.Property(x => x.NameEn)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }


}
