using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using WebApplication1.Models.DTOs;
using WebApplication1.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using WebApplication1.Models;
using Microsoft.EntityFrameworkCore;

namespace WebApplication1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly UserManager<SystemUser> _userManager;
        public AuthController(IAuthService authService, UserManager<SystemUser> userManager)
        {
            _authService = authService;
            _userManager = userManager;
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var result = await _authService.LoginAsync(dto);
            if (result == null)
                return Unauthorized("Invalid email or password.");

            return Ok(result);
        }

        [HttpPost("create-user")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserDto dto)
        {
            var success = await _authService.CreateUserAsync(dto);
            if (!success)
                return BadRequest("User could not be created (email already exists).");

            return Ok("User created successfully.");
        }

        [HttpGet("users")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userManager.Users
                .Select(u => new {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.StudentId,
                    u.OrganizationName
                })
                .ToListAsync();

            return Ok(users);
        }
    }
}
