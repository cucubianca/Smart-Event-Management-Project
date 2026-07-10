using Microsoft.AspNetCore.Identity;
using System;
using System.Linq;
using System.Threading.Tasks;
using WebApplication1.Models;
using WebApplication1.Models.DTOs;
using WebApplication1.Services.Interfaces;
using WebApplication1.Utils;

namespace WebApplication1.Services.Implementations
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<SystemUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly JwtTokenGenerator _jwtTokenGenerator;

        public AuthService( UserManager<SystemUser> userManager,
                            RoleManager<IdentityRole> roleManager,
                            JwtTokenGenerator jwtTokenGenerator)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _jwtTokenGenerator = jwtTokenGenerator;
        }

        private string GetRoleFromEmail(string email)
        {
            if (email.EndsWith("@stud", StringComparison.OrdinalIgnoreCase))
                return "Attendee";
            if (email.EndsWith("@org", StringComparison.OrdinalIgnoreCase))
                return "EventOrganizer";
            if (email.EndsWith("@admin", StringComparison.OrdinalIgnoreCase))
                return "Administrator";

            return "Attendee";
        }

        private string GetDashboardForRole(string role)
        {
            return role switch
            {
                "Attendee" => "/attendee/dashboard",
                "EventOrganizer" => "/organizer/dashboard",
                "Administrator" => "/admin/dashboard",
                _ => "/attendee/dashboard"
            };
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginDto dto)
        {
            var user = await _userManager.FindByEmailAsync(dto.Email);
            if (user == null)
                return null;

            var valid = await _userManager.CheckPasswordAsync(user, dto.Password);
            if (!valid)
                return null;

            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? GetRoleFromEmail(user.Email ?? string.Empty);

            var token = _jwtTokenGenerator.GenerateToken(user, role);
            var dashboard = GetDashboardForRole(role);

            return new LoginResponseDto
            {
                Token = token,
                Email = user.Email ?? string.Empty,
                FullName = user.FullName,
                Role = role,
                Dashboard = dashboard
            };
        }

        public async Task<bool> CreateUserAsync(CreateUserDto dto)
        {
            var existing = await _userManager.FindByEmailAsync(dto.Email);
            if (existing != null)
                return false;

            var role = GetRoleFromEmail(dto.Email);

            if (!await _roleManager.RoleExistsAsync(role))
            {
                await _roleManager.CreateAsync(new IdentityRole(role));
            }

            var user = new SystemUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FullName = dto.FullName,
                StudentId = dto.StudentId,
                OrganizationName = dto.OrganizationName,
                DateOfBirth = dto.DateOfBirth
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                return false;

            await _userManager.AddToRoleAsync(user, role);
            return true;
        }
    }
}
