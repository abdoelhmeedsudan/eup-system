using EuP.Api.Models;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.HelperServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace EuP.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IEmailService _email;
        private readonly UserManager<AppUser> _userManager;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthController> _logger;

        // عدّلها لاحقًا إلى الدومين الحقيقي أو من appsettings
        private const string PublicBaseUrl = "http://localhost:5027";

        public AuthController(
            IEmailService email,
            UserManager<AppUser> userManager,
            IConfiguration configuration,
            ILogger<AuthController> logger)
        {
            _email = email;
            _userManager = userManager;
            _configuration = configuration;
            _logger = logger;
        }

        // ========================= Helpers =========================
        private static string ToBase64Url(string token)
            => WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

        private static string FromBase64Url(string tokenBase64Url)
            => Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(tokenBase64Url));

        private static string BuildConfirmEmailUrl(string email, string tokenBase64Url)
            => $"{PublicBaseUrl}/api/auth/confirm-email?email={Uri.EscapeDataString(email)}&token={Uri.EscapeDataString(tokenBase64Url)}";

        private static string BuildResetPasswordUrl(string email, string tokenBase64Url)
            => $"{PublicBaseUrl}/api/auth/reset-password-link?email={Uri.EscapeDataString(email)}&token={Uri.EscapeDataString(tokenBase64Url)}";

        // ========================= Forgot Password (Link) =========================
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var email = req.Email?.Trim() ?? string.Empty;
                var user = await _userManager.FindByEmailAsync(email);

                // Security: لا تفصح عن وجود المستخدم
                if (user is null)
                {
                    _logger.LogWarning("Forgot password request for non-existent email: {Email}", email);
                    return Ok(ApiResponse.SuccessResponse("If the email exists, a reset message has been sent."));
                }

                var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
                var tokenBase64Url = ToBase64Url(resetToken);

                var name = user.FullName ?? user.Email ?? string.Empty;

                // ✅ Reset link
                var actionUrl = BuildResetPasswordUrl(user.Email!, tokenBase64Url);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Reset Password",
                    bodyData: new { Name = name, ActionUrl = actionUrl },
                    mailTemplateSerial: "FORGOT_PASSWORD",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                    _logger.LogError("Failed to send password reset email to {Email}", user.Email);
                else
                    _logger.LogInformation("Password reset email sent to {Email}", user.Email);

                return Ok(ApiResponse.SuccessResponse("If the email exists, a reset message has been sent."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ForgotPassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // (اختياري) رابط reset يفتح صفحة/فرونت—هنا نرجع JSON للاختبار
        [HttpGet("reset-password-link")]
        [AllowAnonymous]
        public IActionResult ResetPasswordLink([FromQuery] string email, [FromQuery] string token)
        {
            return Ok(ApiResponse.SuccessResponse(new { Email = email, Token = token }, "Open your reset password screen using this token."));
        }

        // ========================= Register (Verify Link) =========================
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var email = req.Email?.Trim() ?? string.Empty;

                var existing = await _userManager.FindByEmailAsync(email);
                if (existing is not null)
                {
                    _logger.LogWarning("Registration attempt with existing email: {Email}", email);
                    return BadRequest(ApiResponse.ErrorResponse("Email already exists."));
                }

                var user = new AppUser
                {
                    FullName = req.FullName?.Trim(),
                    Email = email,
                    UserName = email,
                    EmailConfirmed = false
                };

                var createResult = await _userManager.CreateAsync(user, req.Password);
                if (!createResult.Succeeded)
                {
                    _logger.LogWarning("Registration failed for {Email}. Errors: {Errors}",
                        email, string.Join(", ", createResult.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Registration failed.",
                        createResult.Errors.Select(e => e.Description)));
                }

                var roleResult = await _userManager.AddToRoleAsync(user, "Student");
                if (!roleResult.Succeeded)
                {
                    _logger.LogWarning("Failed to assign Student role for {Email}. Errors: {Errors}",
                        email, string.Join(", ", roleResult.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Registration succeeded but role assignment failed.",
                        roleResult.Errors.Select(e => e.Description)));
                }

                var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
                var tokenBase64Url = ToBase64Url(verificationToken);

                var name = user.FullName ?? user.Email ?? string.Empty;

                // ✅ Verify link
                var actionUrl = BuildConfirmEmailUrl(user.Email!, tokenBase64Url);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Verify your account",
                    bodyData: new { Name = name, ActionUrl = actionUrl },
                    mailTemplateSerial: "REGISTER_VERIFY",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                    _logger.LogError("Failed to send verification email to {Email}", user.Email);
                else
                    _logger.LogInformation("Verification email sent to {Email}", user.Email);

                _logger.LogInformation("User registered successfully: {Email}", user.Email);

                return Ok(ApiResponse.SuccessResponse("Registration created. Verification email sent."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in Register for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Resend Verification (Verify Link) =========================
        [HttpPost("resend-verification")]
        public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var email = req.Email?.Trim() ?? string.Empty;
                var user = await _userManager.FindByEmailAsync(email);

                if (user is null)
                {
                    _logger.LogWarning("Resend verification request for non-existent email: {Email}", email);
                    return Ok(ApiResponse.SuccessResponse("If the email exists, a verification email has been sent."));
                }

                if (user.EmailConfirmed)
                {
                    _logger.LogInformation("Resend verification requested for already confirmed email: {Email}", email);
                    return Ok(ApiResponse.SuccessResponse("Email already confirmed."));
                }

                var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
                var tokenBase64Url = ToBase64Url(verificationToken);

                var name = user.FullName ?? user.Email ?? string.Empty;

                // ✅ Verify link
                var actionUrl = BuildConfirmEmailUrl(user.Email!, tokenBase64Url);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Verify your account",
                    bodyData: new { Name = name, ActionUrl = actionUrl },
                    mailTemplateSerial: "REGISTER_VERIFY",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                {
                    _logger.LogError("Failed to send verification email to {Email}", user.Email);
                    return StatusCode(500, ApiResponse.ErrorResponse("Failed to send verification email. Please try again later."));
                }

                _logger.LogInformation("Verification email resent to {Email}", user.Email);
                return Ok(ApiResponse.SuccessResponse("Verification email sent."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ResendVerification for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Confirm Email - GET (Email Link) =========================
        [HttpGet("confirm-email")]
        [AllowAnonymous]
        public async Task<IActionResult> ConfirmEmailGet([FromQuery] string email, [FromQuery] string token, CancellationToken ct)
        {
            try
            {
                var user = await _userManager.FindByEmailAsync(email);
                if (user is null)
                {
                    _logger.LogWarning("Email confirmation attempt for non-existent email: {Email}", email);
                    return BadRequest(ApiResponse.ErrorResponse("Invalid email or token."));
                }

                if (user.EmailConfirmed)
                {
                    _logger.LogInformation("Email confirmation requested for already confirmed email: {Email}", email);
                    return Ok(ApiResponse.SuccessResponse("Email already confirmed."));
                }

                // ✅ decode Base64Url -> original Identity token
                var decodedToken = FromBase64Url(token);

                var result = await _userManager.ConfirmEmailAsync(user, decodedToken);
                if (!result.Succeeded)
                {
                    _logger.LogWarning("Email confirmation failed for {Email}. Errors: {Errors}",
                        email, string.Join(", ", result.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Email confirmation failed.",
                        result.Errors.Select(e => e.Description)));
                }

                _logger.LogInformation("Email confirmed successfully for {Email}", email);
                return Ok(ApiResponse.SuccessResponse("Email confirmed successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ConfirmEmailGet for email: {Email}", email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Confirm Email - POST (Client) =========================
        [HttpPost("confirm-email")]
        [AllowAnonymous]
        public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(req.Email);
                if (user is null)
                {
                    _logger.LogWarning("Email confirmation attempt for non-existent email: {Email}", req.Email);
                    return BadRequest(ApiResponse.ErrorResponse("Invalid email or token."));
                }

                if (user.EmailConfirmed)
                {
                    _logger.LogInformation("Email confirmation requested for already confirmed email: {Email}", req.Email);
                    return Ok(ApiResponse.SuccessResponse("Email already confirmed."));
                }

                // ✅ token expected Base64Url
                var decodedToken = FromBase64Url(req.Token);

                var result = await _userManager.ConfirmEmailAsync(user, decodedToken);
                if (!result.Succeeded)
                {
                    _logger.LogWarning("Email confirmation failed for {Email}. Errors: {Errors}",
                        req.Email, string.Join(", ", result.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Email confirmation failed.",
                        result.Errors.Select(e => e.Description)));
                }

                _logger.LogInformation("Email confirmed successfully for {Email}", req.Email);
                return Ok(ApiResponse.SuccessResponse("Email confirmed successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ConfirmEmail for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Login =========================
        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(req.Email);
                if (user is null)
                {
                    _logger.LogWarning("Login attempt with non-existent email: {Email}", req.Email);
                    return Unauthorized(ApiResponse.ErrorResponse("Invalid credentials."));
                }

                var isPasswordValid = await _userManager.CheckPasswordAsync(user, req.Password);
                if (!isPasswordValid)
                {
                    _logger.LogWarning("Login attempt with invalid password for email: {Email}", req.Email);
                    return Unauthorized(ApiResponse.ErrorResponse("Invalid credentials."));
                }

                if (!user.EmailConfirmed)
                {
                    _logger.LogWarning("Login attempt with unconfirmed email: {Email}", req.Email);
                    return Unauthorized(ApiResponse.ErrorResponse("Email not confirmed."));
                }

                if (await _userManager.IsLockedOutAsync(user))
                {
                    _logger.LogWarning("Login attempt for locked account: {Email}", req.Email);
                    return Unauthorized(ApiResponse.ErrorResponse("Account is locked. Please try again later."));
                }

                var jwt = await GenerateJwtAsync(user);
                _logger.LogInformation("User logged in successfully: {Email}", req.Email);

                return Ok(ApiResponse<LoginResponse>.SuccessResponse(
                    new LoginResponse
                    {
                        Token = jwt.AccessToken,
                        ExpiresAtUtc = jwt.ExpiresAtUtc
                    },
                    "Login successful"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in Login for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Reset Password (expects Base64Url token) =========================
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(req.Email);
                if (user is null)
                {
                    _logger.LogWarning("Password reset attempt for non-existent email: {Email}", req.Email);
                    return BadRequest(ApiResponse.ErrorResponse("Invalid email or token."));
                }

                // ✅ token expected Base64Url
                var decodedResetToken = FromBase64Url(req.CodeOrToken);

                var resetResult = await _userManager.ResetPasswordAsync(user, decodedResetToken, req.NewPassword);
                if (!resetResult.Succeeded)
                {
                    _logger.LogWarning("Password reset failed for {Email}. Errors: {Errors}",
                        req.Email, string.Join(", ", resetResult.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Reset failed.",
                        resetResult.Errors.Select(e => e.Description)));
                }

                var name = user.FullName ?? req.FullName ?? user.Email ?? string.Empty;

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Password Reset Successful",
                    bodyData: new { Name = name },
                    mailTemplateSerial: "RESET_SUCCESS",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                    _logger.LogError("Failed to send password reset confirmation email to {Email}", user.Email);
                else
                    _logger.LogInformation("Password reset confirmation email sent to {Email}", user.Email);

                _logger.LogInformation("Password reset successfully for {Email}", req.Email);
                return Ok(ApiResponse.SuccessResponse("Password has been reset successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ResetPassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= Change Password =========================
        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req, CancellationToken ct)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

                if (string.IsNullOrEmpty(userId))
                {
                    _logger.LogWarning("Change password attempt without valid authentication");
                    return Unauthorized(ApiResponse.ErrorResponse("Authentication required."));
                }

                var user = await _userManager.FindByIdAsync(userId);
                if (user is null)
                {
                    _logger.LogWarning("Change password attempt for non-existent user: {UserId}", userId);
                    return BadRequest(ApiResponse.ErrorResponse("User not found."));
                }

                if (!string.Equals(user.Email, req.Email, StringComparison.OrdinalIgnoreCase))
                {
                    _logger.LogWarning("Change password attempt with mismatched email. User: {UserId}, Requested: {Email}",
                        userId, req.Email);
                    return StatusCode(403, ApiResponse.ErrorResponse("You can only change your own password."));
                }

                var changeResult = await _userManager.ChangePasswordAsync(user, req.CurrentPassword, req.NewPassword);
                if (!changeResult.Succeeded)
                {
                    _logger.LogWarning("Password change failed for {Email}. Errors: {Errors}",
                        req.Email, string.Join(", ", changeResult.Errors.Select(e => e.Description)));

                    return BadRequest(ApiResponse.ErrorResponse(
                        "Change password failed.",
                        changeResult.Errors.Select(e => e.Description)));
                }

                var name = user.FullName ?? req.FullName ?? user.Email ?? string.Empty;

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Password Changed",
                    bodyData: new { Name = name },
                    mailTemplateSerial: "CHANGE_PASSWORD",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                    _logger.LogError("Failed to send password change confirmation email to {Email}", user.Email);
                else
                    _logger.LogInformation("Password change confirmation email sent to {Email}", user.Email);

                _logger.LogInformation("Password changed successfully for {Email}", req.Email);
                return Ok(ApiResponse.SuccessResponse("Password changed successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ChangePassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        // ========================= JWT =========================
        private async Task<JwtResult> GenerateJwtAsync(AppUser user)
        {
            var issuer = _configuration["Jwt:ValidIssuer"];
            var audience = _configuration["Jwt:ValidAudience"];
            var secret = _configuration["Jwt:Secret"]
                ?? throw new InvalidOperationException("JWT Secret is not configured");

            var expirationHours = _configuration.GetValue<int>("Jwt:ExpirationHours", 2);

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.Name, user.UserName ?? string.Empty),
                new Claim(ClaimTypes.NameIdentifier, user.Id)
            };

            var roles = await _userManager.GetRolesAsync(user);
            claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddHours(expirationHours);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expires,
                signingCredentials: creds);

            return new JwtResult
            {
                AccessToken = new JwtSecurityTokenHandler().WriteToken(token),
                ExpiresAtUtc = expires
            };
        }

        private sealed class JwtResult
        {
            public string AccessToken { get; set; } = string.Empty;
            public DateTime ExpiresAtUtc { get; set; }
        }
    }
}


