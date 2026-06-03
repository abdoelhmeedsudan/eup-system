namespace EuP.Application.Common
{
    public interface ICurrentUserService
    {
        string? GetUserId();
        Task<bool> IsInRoleAsync(string role, CancellationToken cancellationToken = default);
        Task<bool> IsInAnyRoleAsync(IEnumerable<string> roles, CancellationToken cancellationToken = default);
    }
}
