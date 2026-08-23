using EuP.Domain.Entities.UserManagement;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class AppUserConfiguration : IEntityTypeConfiguration<AppUser>
    {
        public void Configure(EntityTypeBuilder<AppUser> builder)
        {
            builder.Ignore(x => x.FirstName);
            builder.Ignore(x => x.LastName);
            builder.Ignore(x => x.Bio);
            builder.Ignore(x => x.ProfileImageUrl);
            builder.Ignore(x => x.Specialization);
            builder.Ignore(x => x.SpecializationId);

            builder.HasData(
                new AppUser
                {
                    Id = IdentitySeedIds.AdminUserId,
                    UserName = "Admin",
                    NormalizedUserName = "ADMIN",
                    Email = "Admin@gmail.com",
                    NormalizedEmail = "Admin@gmail.com",
                    EmailConfirmed = true,
                    FullName = "System Administrator",
                    PasswordHash = "AQAAAAIAAYagAAAAEJlosrdx0U+icw9Ls7wZWShlA7o0Qko529WhiIA61XjfJz6rVbf61Z37mGbcLlIf5Q==",
                    SecurityStamp = "d95ee4b8-2aa2-4c81-97b9-37f35a93face",
                    ConcurrencyStamp = "d6391cdc-4738-4126-aa78-82743aa68ba9",
                    LockoutEnabled = false,
                    AccessFailedCount = 0,
                    PhoneNumberConfirmed = false,
                    TwoFactorEnabled = false
                },
                new AppUser
                {
                    Id = IdentitySeedIds.InstructorUserId,
                    UserName = "Instructor",
                    NormalizedUserName = "INSTRUCTOR",
                    Email = "Instructor@gmail.com",
                    NormalizedEmail = "INSTRUCTOR@GMAIL.COM",
                    EmailConfirmed = true,
                    FullName = "Seed Instructor",
                    PasswordHash = "AQAAAAIAAYagAAAAEHBUb177uGbLEtPkUH9AsGKPnAKIVivoA479mVMuae1/9yMR8AYJd+HFoSr9Euvvxg==",
                    SecurityStamp = "b3c8e1d0-7a14-4f2c-9e55-21aa0c4d8f01",
                    ConcurrencyStamp = "e1a9c4b2-6d33-4a70-8c11-90bb2f7e4d02",
                    LockoutEnabled = false,
                    AccessFailedCount = 0,
                    PhoneNumberConfirmed = false,
                    TwoFactorEnabled = false
                },
                new AppUser
                {
                    Id = IdentitySeedIds.StudentUserId,
                    UserName = "Student",
                    NormalizedUserName = "STUDENT",
                    Email = "Student@gmail.com",
                    NormalizedEmail = "STUDENT@GMAIL.COM",
                    EmailConfirmed = true,
                    FullName = "Seed Student",
                    PasswordHash = "AQAAAAIAAYagAAAAEHPxguSpE+2GH8NPxjMBRIX03twXEPXXGoriXFwTyZkdTQHyfUnmTv+vyoy1mMuDwA==",
                    SecurityStamp = "c4d9f2e1-8b25-503d-af66-32bb1d5e9a12",
                    ConcurrencyStamp = "f2b0d5c3-7e44-5b81-9d22-a1cc308f5e13",
                    LockoutEnabled = false,
                    AccessFailedCount = 0,
                    PhoneNumberConfirmed = false,
                    TwoFactorEnabled = false
                });
        }
    }
}
