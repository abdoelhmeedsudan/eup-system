using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseRatingConfiguration : IEntityTypeConfiguration<CourseRating>
    {
        public void Configure(EntityTypeBuilder<CourseRating> builder)
        {
            builder.ToTable("CourseRatings", t =>
                t.HasCheckConstraint("CK_CourseRatings_Rating_Range", "Rating >= 1 AND Rating <= 5"));

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.HasIndex(x => new { x.CourseId, x.StudentId })
                   .IsUnique()
                   .HasFilter("[IsDeleted] = 0");

            builder.Property(x => x.StudentId)
                   .IsRequired()
                   .HasMaxLength(450);

            builder.Property(x => x.Comment)
                   .HasMaxLength(1000);

            builder.HasOne(x => x.Course)
                   .WithMany()
                   .HasForeignKey(x => x.CourseId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Student)
                   .WithMany()
                   .HasForeignKey(x => x.StudentId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasQueryFilter(x => !x.IsDeleted);
        }
    }
}
