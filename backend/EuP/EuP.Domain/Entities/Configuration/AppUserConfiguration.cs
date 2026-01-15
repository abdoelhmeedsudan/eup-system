using EuP.Domain.Entities.UserManagement;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class AppUserConfiguration : IEntityTypeConfiguration<AppUser>
    {
        private const string AdministratorId = "B22698B8-42A2-4115-9631-1C2D1E2AC5F7";
        public void Configure(EntityTypeBuilder<AppUser> builder)
        {
            var admin = new AppUser
            {
                Id = AdministratorId,
                UserName = "Admin",
                NormalizedUserName = "Admin".ToUpper(),
                Email = "abdoelhmeedsudan@gmail.com",
                NormalizedEmail = "abdoelhmeedsudan@gmail.com",
                EmailConfirmed = true,
                FullName = "System Administrator",
            };
            admin.PasswordHash = PassGenerate(admin);

            builder.HasData(admin);
        }
        public string PassGenerate(AppUser user)
        {
            var passHash = new PasswordHasher<AppUser>();
            return passHash.HashPassword(user, "Admin@0489");
        }
    }

}
