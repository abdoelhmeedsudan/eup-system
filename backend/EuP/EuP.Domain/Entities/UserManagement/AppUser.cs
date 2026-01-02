using Microsoft.AspNetCore.Identity;

namespace EuP.Domain.Entities.UserManagement
{
    public class AppUser : IdentityUser
    {
        public string FullName { get; set; }
    }
}
