using Microsoft.AspNetCore.Identity;
using System;

namespace WebApplication1.Models
{
    public class SystemUser : IdentityUser
    {
        public string FullName { get; set; } = string.Empty;

        // attendees
        public string? StudentId { get; set; }

        // organizers
        public string? OrganizationName { get; set; }

        // everyone
        public DateTime? DateOfBirth { get; set; }
    }
}
