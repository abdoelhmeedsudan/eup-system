using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseConfiguration : IEntityTypeConfiguration<Course>
    {
        public void Configure(EntityTypeBuilder<Course> builder)
        {
            builder.ToTable("Courses");

            // ========================
            // Key
            // ========================
            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            // ========================
            // Titles (AR / EN)
            // ========================
            builder.Property(x => x.TitleAr)
                   .IsRequired()
                   .HasMaxLength(300);

            builder.Property(x => x.TitleEn)
                   .IsRequired()
                   .HasMaxLength(300);

            builder.Property(x => x.SubtitleAr)
                   .HasMaxLength(500);

            builder.Property(x => x.SubtitleEn)
                   .HasMaxLength(500);

            // ========================
            // Descriptions
            // ========================
            builder.Property(x => x.DescriptionAr)
                   .IsRequired();

            builder.Property(x => x.DescriptionEn)
                   .IsRequired();

            // ========================
            // Category (FK)
            // ========================
            builder.Property(x => x.CategoryId)
                   .IsRequired();

            builder.HasOne(x => x.Category)
                   .WithMany(x => x.Courses)
                   .HasForeignKey(x => x.CategoryId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => x.CategoryId);

            // ========================
            // Pricing
            // ========================
            builder.Property(x => x.Price)
                   .HasPrecision(18, 2)
                   .IsRequired();

            builder.Property(x => x.Currency)
                   .IsRequired()
                   .HasMaxLength(10);

            // ========================
            // Metadata
            // ========================
            builder.Property(x => x.EstimatedDurationMinutes)
                   .IsRequired();

            builder.HasIndex(x => x.Status);
            builder.HasIndex(x => x.Level);

            // ========================
            // Instructor
            // ========================
            builder.Property(x => x.InstructorId)
                   .IsRequired()
                   .HasMaxLength(450);

            builder.HasOne(x => x.Instructor)
                   .WithMany(x => x.Courses)
                   .HasForeignKey(x => x.InstructorId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(x => x.InstructorId);

          
            // ========================
            // Soft Delete
            // ========================
            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }

}
