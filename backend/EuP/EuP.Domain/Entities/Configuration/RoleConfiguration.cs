using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class RoleConfiguration : IEntityTypeConfiguration<IdentityRole>
    {
        private const string Admin = "2301D884-221A-4E7D-B509-0113DCC043E1";
        private const string Instructor = "A1B2C3D4-E5F6-7890-ABCD-EF1234567890";
        private const string Student = "B2C3D4E5-F6A7-8901-BCDE-F12345678901";

        public void Configure(EntityTypeBuilder<IdentityRole> builder)
        {
            builder.HasData(
                new IdentityRole { Id = Admin, Name = "Admin", NormalizedName = "Admin".ToUpper() },
                new IdentityRole { Id = Instructor, Name = "Instructor", NormalizedName = "Instructor".ToUpper() },
                new IdentityRole { Id = Student, Name = "Student", NormalizedName = "Student".ToUpper() }
                );
        }
    }
}
