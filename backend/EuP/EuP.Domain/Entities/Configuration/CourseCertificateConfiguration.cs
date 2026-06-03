using EuP.Domain.Entities.Application;
using EuP.Shared.Wrappers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class CourseCertificateConfiguration : IEntityTypeConfiguration<CourseCertificate>
    {
        public void Configure(EntityTypeBuilder<CourseCertificate> builder)
        {
            builder.ToTable("CourseCertificates");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                   .HasDefaultValueSql(GuidConstant.SequentialGuid);

            builder.HasIndex(x => new { x.StudentId, x.CourseId })
                   .IsUnique();

            builder.Property(x => x.StudentId)
                   .IsRequired()
                   .HasMaxLength(450);

            builder.Property(x => x.CertificateUrl)
                   .IsRequired()
                   .HasMaxLength(2000);

            builder.HasOne(x => x.Enrollment)
                   .WithMany()
                   .HasForeignKey(x => x.EnrollmentId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Student)
                   .WithMany()
                   .HasForeignKey(x => x.StudentId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(x => x.Course)
                   .WithMany()
                   .HasForeignKey(x => x.CourseId)
                   .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
