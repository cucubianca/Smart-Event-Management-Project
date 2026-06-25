using System;

namespace WebApplication1.Models.DTOs
{
    public class CreateUserDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string? StudentId { get; set; }
        public string? OrganizationName { get; set; }
        public DateTime? DateOfBirth { get; set; }
    }
}