namespace EuP.Api.Models
{
    public sealed record RegisterRequest(string FullName, string Email, string Password);
    public sealed record LoginRequest(string Email, string Password);
    public sealed record ConfirmEmailRequest(string Email, string Token);
    public sealed record ResendVerificationRequest(string Email);
    public sealed record ForgotPasswordRequest(string Email, string? FullName);
    public sealed record ResetPasswordRequest(string Email, string? FullName, string CodeOrToken, string NewPassword);
    public sealed record ChangePasswordRequest(string Email, string? FullName, string CurrentPassword, string NewPassword);
}
