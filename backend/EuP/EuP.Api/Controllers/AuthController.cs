using EuP.Api.Models;
using EuP.Domain.Entities.UserManagement;
using EuP.Domain.HelperServices;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.Linq;
using System.Net;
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

        public AuthController(
            IEmailService email,
            UserManager<AppUser> userManager,
            IConfiguration configuration)
        {
            _email = email;
            _userManager = userManager;
            _configuration = configuration;
        }


        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);

            // لا تعلن عن وجود المستخدم
            if (user is null)
            {
                return Ok(new { Message = "If the email exists, a reset message has been sent." });
            }

            var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
            var name = user.FullName ?? user.Email ?? string.Empty;

            await _email.SendWithTemplateAsync(
                subject: "EuP - Reset Password",
                bodyData: new { Name = name, Code = WebUtility.UrlEncode(resetToken) },
                mailTemplateSerial: "FORGOT_PASSWORD",
                receiver: user.Email!,
                receiverName: name
            );

            return Ok(new { Message = "If the email exists, a reset message has been sent." });
        }


        // 1) Register (External Users)
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
        {
            var existing = await _userManager.FindByEmailAsync(req.Email);
            if (existing is not null)
            {
                return BadRequest(new { Message = "Email already exists." });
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
                return BadRequest(new
                {
                    Message = "Registration failed.",
                    Errors = createResult.Errors.Select(e => e.Description)
                });
            }

            var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
            var name = user.FullName ?? user.Email ?? string.Empty;

            // Email: Welcome / Verify
            await _email.SendWithTemplateAsync(
                subject: "EuP - Verify your account",
                bodyData: new { Name = name, Code = WebUtility.UrlEncode(verificationToken) },
                mailTemplateSerial: "REGISTER_VERIFY",
                receiver: user.Email!,
                receiverName: name
            );

            return Ok(new { Message = "Registration created. Verification email sent." });
        }

        [HttpPost("resend-verification")]
        public async Task<IActionResult> ResendVerification([FromBody] ResendVerificationRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);
            if (user is null)
            {
                return Ok(new { Message = "If the email exists, a verification email has been sent." });
            }

            if (user.EmailConfirmed)
            {
                return Ok(new { Message = "Email already confirmed." });
            }

            var verificationToken = await _userManager.GenerateEmailConfirmationTokenAsync(user);
            var name = user.FullName ?? user.Email ?? string.Empty;

            await _email.SendWithTemplateAsync(
                subject: "EuP - Verify your account",
                bodyData: new { Name = name, Code = WebUtility.UrlEncode(verificationToken) },
                mailTemplateSerial: "REGISTER_VERIFY",
                receiver: user.Email!,
                receiverName: name
            );

            return Ok(new { Message = "Verification email sent." });
        }

        [HttpPost("confirm-email")]
        public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);
            if (user is null)
            {
                return BadRequest(new { Message = "Invalid email or token." });
            }

            if (user.EmailConfirmed)
            {
                return Ok(new { Message = "Email already confirmed." });
            }

            var result = await _userManager.ConfirmEmailAsync(user, req.Token);
            if (!result.Succeeded)
            {
                return BadRequest(new
                {
                    Message = "Email confirmation failed.",
                    Errors = result.Errors.Select(e => e.Description)
                });
            }

            return Ok(new { Message = "Email confirmed successfully." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);
            if (user is null)
            {
                return Unauthorized(new { Message = "Invalid credentials." });
            }

            var isPasswordValid = await _userManager.CheckPasswordAsync(user, req.Password);
            if (!isPasswordValid)
            {
                return Unauthorized(new { Message = "Invalid credentials." });
            }

            if (!user.EmailConfirmed)
            {
                return Unauthorized(new { Message = "Email not confirmed." });
            }

            var jwt = GenerateJwt(user);
            return Ok(new
            {
                Token = jwt.AccessToken,
                ExpiresAtUtc = jwt.ExpiresAtUtc
            });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);
            if (user is null)
            {
                return BadRequest(new { Message = "Invalid email or token." });
            }

            var resetResult = await _userManager.ResetPasswordAsync(user, req.CodeOrToken, req.NewPassword);
            if (!resetResult.Succeeded)
            {
                return BadRequest(new
                {
                    Message = "Reset failed.",
                    Errors = resetResult.Errors.Select(e => e.Description)
                });
            }

            var name = user.FullName ?? req.FullName ?? user.Email ?? string.Empty;

            await _email.SendWithTemplateAsync(
                subject: "EuP - Password Reset Successful",
                bodyData: new { Name = name },
                mailTemplateSerial: "RESET_SUCCESS",
                receiver: user.Email!,
                receiverName: name
            );

            return Ok(new { Message = "Password has been reset successfully." });
        }


        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req, CancellationToken ct)
        {
            var user = await _userManager.FindByEmailAsync(req.Email);
            if (user is null)
            {
                return BadRequest(new { Message = "Invalid credentials." });
            }

            var changeResult = await _userManager.ChangePasswordAsync(user, req.CurrentPassword, req.NewPassword);
            if (!changeResult.Succeeded)
            {
                return BadRequest(new
                {
                    Message = "Change password failed.",
                    Errors = changeResult.Errors.Select(e => e.Description)
                });
            }

            var name = user.FullName ?? req.FullName ?? user.Email ?? string.Empty;

            await _email.SendWithTemplateAsync(
                subject: "EuP - Password Changed",
                bodyData: new { Name = name },
                mailTemplateSerial: "CHANGE_PASSWORD",
                receiver: user.Email!,
                receiverName: name
            );

            return Ok(new { Message = "Password changed successfully." });
        }

        private JwtResult GenerateJwt(AppUser user)
        {
            var issuer = _configuration["Jwt:ValidIssuer"];
            var audience = _configuration["Jwt:ValidAudience"];
            var secret = _configuration["Jwt:Secret"] ?? throw new InvalidOperationException("JWT Secret is not configured");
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
            var expires = DateTime.UtcNow.AddHours(2);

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
