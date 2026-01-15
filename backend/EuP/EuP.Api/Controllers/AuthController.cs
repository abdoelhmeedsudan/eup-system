using EuP.Api.Models;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.HelperServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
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

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req, CancellationToken ct)
        {
            // Validate ModelState
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var user = await _userManager.FindByEmailAsync(req.Email);

                // لا تعلن عن وجود المستخدم (Security by Obscurity)
                if (user is null)
                {
                    _logger.LogWarning("Forgot password request for non-existent email: {Email}", req.Email);
                    return Ok(ApiResponse.SuccessResponse("If the email exists, a reset message has been sent."));
                }

                var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
                var name = user.FullName ?? user.Email ?? string.Empty;

                // Encode token properly for URL
                var encodedToken = WebUtility.UrlEncode(resetToken);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Reset Password",
                    bodyData: new { Name = name, Code = encodedToken },
                    mailTemplateSerial: "FORGOT_PASSWORD",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                {
                    _logger.LogError("Failed to send password reset email to {Email}", user.Email);
                    // Don't reveal email sending failure to user for security
                }
                else
                {
                    _logger.LogInformation("Password reset email sent to {Email}", user.Email);
                }

                return Ok(ApiResponse.SuccessResponse("If the email exists, a reset message has been sent."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ForgotPassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
        {
            // Validate ModelState
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                var existing = await _userManager.FindByEmailAsync(req.Email);
                if (existing is not null)
                {
                    _logger.LogWarning("Registration attempt with existing email: {Email}", req.Email);
                    return BadRequest(ApiResponse.ErrorResponse("Email already exists."));
                }

                var user = new AppUser
                {
                    FullName = req.FullName,
                    Email = req.Email,
                    UserName = req.Email,
                    EmailConfirmed = false
                };

                var createResult = await _userManager.CreateAsync(user, req.Password);
                if (!createResult.Succeeded)
                {
                    _logger.LogWarning("Registration failed for {Email}. Errors: {Errors}", 
                        req.Email, string.Join(", ", createResult.Errors.Select(e => e.Description)));
                    return BadRequest(ApiResponse.ErrorResponse(
                        "Registration failed.",
                        createResult.Errors.Select(e => e.Description)));
                }

                var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
                var name = user.FullName ?? user.Email ?? string.Empty;

                // Encode token properly for URL
                var encodedToken = WebUtility.UrlEncode(verificationToken);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Verify your account",
                    bodyData: new { Name = name, Code = encodedToken },
                    mailTemplateSerial: "REGISTER_VERIFY",
                    receiver: user.Email!,
                    receiverName: name);

                if (emailResult <= 0)
                {
                    _logger.LogError("Failed to send verification email to {Email}", user.Email);
                    // Continue anyway - user can request resend
                }
                else
                {
                    _logger.LogInformation("Verification email sent to {Email}", user.Email);
                }

                _logger.LogInformation("User registered successfully: {Email}", user.Email);
                return Ok(ApiResponse.SuccessResponse("Registration created. Verification email sent."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in Register for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        [HttpPost("resend-verification")]
        public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationRequest req, CancellationToken ct)
        {
            // Validate ModelState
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
                    _logger.LogWarning("Resend verification request for non-existent email: {Email}", req.Email);
                    return Ok(ApiResponse.SuccessResponse("If the email exists, a verification email has been sent."));
                }

                if (user.EmailConfirmed)
                {
                    _logger.LogInformation("Resend verification requested for already confirmed email: {Email}", req.Email);
                    return Ok(ApiResponse.SuccessResponse("Email already confirmed."));
                }

                var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
                var name = user.FullName ?? user.Email ?? string.Empty;

                // Encode token properly for URL
                var encodedToken = WebUtility.UrlEncode(verificationToken);

                var emailResult = await _email.SendWithTemplateAsync(
                    subject: "EuP - Verify your account",
                    bodyData: new { Name = name, Code = encodedToken },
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

        [HttpPost("confirm-email")]
        public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequest req, CancellationToken ct)
        {
            // Validate ModelState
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

                var result = await _userManager.ConfirmEmailAsync(user, req.Token);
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

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
        {
            // Validate ModelState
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

                // Check if account is locked
                if (await _userManager.IsLockedOutAsync(user))
                {
                    _logger.LogWarning("Login attempt for locked account: {Email}", req.Email);
                    return Unauthorized(ApiResponse.ErrorResponse("Account is locked. Please try again later."));
                }

                var jwt = GenerateJwt(user);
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

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req, CancellationToken ct)
        {
            // Validate ModelState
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

                var resetResult = await _userManager.ResetPasswordAsync(user, req.CodeOrToken, req.NewPassword);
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
                {
                    _logger.LogError("Failed to send password reset confirmation email to {Email}", user.Email);
                    // Continue anyway - password was reset successfully
                }
                else
                {
                    _logger.LogInformation("Password reset confirmation email sent to {Email}", user.Email);
                }

                _logger.LogInformation("Password reset successfully for {Email}", req.Email);
                return Ok(ApiResponse.SuccessResponse("Password has been reset successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ResetPassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        [HttpPost("change-password")]
        [Authorize] // Require authentication
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req, CancellationToken ct)
        {
            // Validate ModelState
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors.Select(e => e.ErrorMessage));
                return BadRequest(ApiResponse.ErrorResponse("Validation failed", errors));
            }

            try
            {
                // Get current user from JWT token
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

                // Verify that the email in request matches the authenticated user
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
                {
                    _logger.LogError("Failed to send password change confirmation email to {Email}", user.Email);
                    // Continue anyway - password was changed successfully
                }
                else
                {
                    _logger.LogInformation("Password change confirmation email sent to {Email}", user.Email);
                }

                _logger.LogInformation("Password changed successfully for {Email}", req.Email);
                return Ok(ApiResponse.SuccessResponse("Password changed successfully."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in ChangePassword for email: {Email}", req.Email);
                return StatusCode(500, ApiResponse.ErrorResponse("An error occurred while processing your request."));
            }
        }

        private JwtResult GenerateJwt(AppUser user)
        {
            var issuer = _configuration["Jwt:ValidIssuer"];
            var audience = _configuration["Jwt:ValidAudience"];
            var secret = _configuration["Jwt:Secret"] 
                ?? throw new InvalidOperationException("JWT Secret is not configured");
            
            // Get expiration hours from configuration, default to 2 hours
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
