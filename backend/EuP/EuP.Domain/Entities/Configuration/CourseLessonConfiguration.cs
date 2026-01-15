using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseLessonConfiguration : IEntityTypeConfiguration<CourseLesson>
    {
        public void Configure(EntityTypeBuilder<CourseLesson> builder)
        {
            builder.ToTable("CourseLessons");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            // ============================
            // Titles (AR/EN)
            // ============================
            builder.Property(x => x.TitleAr)
                   .IsRequired()
                   .HasMaxLength(200);

            builder.Property(x => x.TitleEn)
                   .IsRequired()
                   .HasMaxLength(200);

            // ============================
            // Content (AR/EN) + URL
            // ============================
            builder.Property(x => x.ContentAr)
                   .HasColumnType("nvarchar(max)");

            builder.Property(x => x.ContentEn)
                   .HasColumnType("nvarchar(max)");

            builder.Property(x => x.ContentUrl)
                   .HasMaxLength(2000);

            // ============================
            // Relationships
            // ============================
            builder.HasOne(x => x.Section)
                   .WithMany(x => x.Lessons)
                   .HasForeignKey(x => x.SectionId)
                   .OnDelete(DeleteBehavior.Cascade);

            // ترتيب الدروس داخل نفس القسم
            builder.HasIndex(x => new { x.SectionId, x.Order });

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }
}
