using EuP.Domain.Entities.Application;
using EuP.Domain.Entities.Configuration;
using EuP.Domain.Entities.UserManagement;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace EuP.Persistent.Contexts
{
    public class ApplicationDbContext : IdentityDbContext<AppUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
           : base(options)
        {
        }

        public DbSet<Course> Courses => Set<Course>();
        public DbSet<CourseSection> CourseSections => Set<CourseSection>();
        public DbSet<CourseLesson> CourseLessons => Set<CourseLesson>();
        public DbSet<CourseEnrollment> CourseEnrollments => Set<CourseEnrollment>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<Coupon> Coupons => Set<Coupon>();
        public DbSet<CourseCategory> CourseCategories => Set<CourseCategory>();
        public DbSet<FileAttachment> FileAttachments => Set<FileAttachment>();
        public DbSet<LessonProgress> LessonProgress => Set<LessonProgress>();
        public DbSet<CourseRating> CourseRatings => Set<CourseRating>();
        public DbSet<CourseCertificate> CourseCertificates => Set<CourseCertificate>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User Management
            modelBuilder.ApplyConfiguration(new AppUserConfiguration());
            modelBuilder.ApplyConfiguration(new RoleConfiguration());
            modelBuilder.ApplyConfiguration(new RoleAssignConfiguration());

            // Courses
            modelBuilder.ApplyConfiguration(new CourseConfiguration());
            modelBuilder.ApplyConfiguration(new CourseSectionConfiguration());
            modelBuilder.ApplyConfiguration(new CourseLessonConfiguration());
            modelBuilder.ApplyConfiguration(new CourseEnrollmentConfiguration());
            modelBuilder.ApplyConfiguration(new CourseCategoryConfiguration());

            // Payments
            modelBuilder.ApplyConfiguration(new PaymentConfiguration());
            modelBuilder.ApplyConfiguration(new CouponConfiguration());
            modelBuilder.ApplyConfiguration(new FileAttachmentConfiguration());
            modelBuilder.ApplyConfiguration(new LessonProgressConfiguration());
            modelBuilder.ApplyConfiguration(new CourseRatingConfiguration());
            modelBuilder.ApplyConfiguration(new CourseCertificateConfiguration());
        }
    }

}
