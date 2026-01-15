using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseSectionConfiguration : IEntityTypeConfiguration<CourseSection>
    {
        public void Configure(EntityTypeBuilder<CourseSection> builder)
        {
            builder.ToTable("CourseSections");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.TitleAr)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.Property(x => x.TitleEn)
                .IsRequired()
                .HasMaxLength(200);

            builder.HasOne(x => x.Course)
                   .WithMany(x => x.Sections)
                   .HasForeignKey(x => x.CourseId);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }

}
