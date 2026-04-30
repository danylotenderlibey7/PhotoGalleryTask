using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using PhotoGallery.Api.DTOs.Auth;
using PhotoGallery.Api.Models;
using PhotoGallery.Api.Services.Auth;
using System.Security.Claims;

namespace PhotoGallery.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IJwtTokenService _jwtTokenService;
        private readonly UserManager<ApplicationUser> _userManager;
        public AuthController(IJwtTokenService jwtTokenService, UserManager<ApplicationUser> userManager)
        {
            _jwtTokenService = jwtTokenService;
            _userManager = userManager;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null) return Unauthorized("Invalid email or password.");
            var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
            if (!isPasswordValid) return Unauthorized("Invalid email or password.");

            var roles = await _userManager.GetRolesAsync(user);
            var tokenResult = _jwtTokenService.CreateToken(user, roles);
            var response = new LoginResponse
            {
                Email = user.Email ?? string.Empty,
                Token = tokenResult.Token,
                Roles = roles.ToList(),
                ExpiresAt = tokenResult.ExpiresAt
            };
            return Ok(response);
        }
        [Authorize]
        [HttpGet("me")]
        public ActionResult GetMe()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var email = User.FindFirstValue(ClaimTypes.Email);
            var roles = User.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList();

            return Ok(new
            {
                UserId = userId,
                Email = email,
                Roles = roles
            });
        }
    }
}
