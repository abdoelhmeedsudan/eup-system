using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class LessonProgressConfiguration : IEntityTypeConfiguration<LessonProgress>
    {
        public void Configure(EntityTypeBuilder<LessonProgress> builder)
        {
            builder.ToTable("LessonProgress");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.Property(x => x.StudentId)
                   .IsRequired()
                   .HasMaxLength(450);

            builder.HasIndex(x => new { x.StudentId, x.LessonId })
                   .IsUnique();

            builder.Property(x => x.IsCompleted)
                   .HasDefaultValue(false);

            builder.Property(x => x.WatchedSeconds)
                   .HasDefaultValue(0);

            builder.HasOne(x => x.Student)
                   .WithMany()
                   .HasForeignKey(x => x.StudentId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Lesson)
                   .WithMany()
                   .HasForeignKey(x => x.LessonId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }
}
