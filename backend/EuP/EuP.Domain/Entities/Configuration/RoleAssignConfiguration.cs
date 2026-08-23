using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace EuP.Domain.Entities.Configuration
{
    public class RoleAssignConfiguration : IEntityTypeConfiguration<IdentityUserRole<string>>
    {
        public void Configure(EntityTypeBuilder<IdentityUserRole<string>> builder)
        {
            builder.HasData(
                new IdentityUserRole<string>
                {
                    UserId = IdentitySeedIds.AdminUserId,
                    RoleId = IdentitySeedIds.AdminRoleId
                },
                new IdentityUserRole<string>
                {
                    UserId = IdentitySeedIds.InstructorUserId,
                    RoleId = IdentitySeedIds.InstructorRoleId
                },
                new IdentityUserRole<string>
                {
                    UserId = IdentitySeedIds.StudentUserId,
                    RoleId = IdentitySeedIds.StudentRoleId
                });
        }
    }
}
