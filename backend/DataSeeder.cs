using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Threading.Tasks;
using WebApplication1.Models;

namespace WebApplication1
{
    public static class DataSeeder
    {
        public static async Task SeedAsync(IServiceProvider services)
        {
            var userManager = services.GetRequiredService<UserManager<SystemUser>>();
            var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();

            string[] roles = { "Administrator", "EventOrganizer", "Attendee" };

            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                    await roleManager.CreateAsync(new IdentityRole(role));
            }

            // Admin 
            await CreateUserIfNotExists(
                userManager,
                email: "admin@admin",
                password: "Admin123!",
                fullName: "System Administrator",
                role: "Administrator"
            );

            // Organizer 
            await CreateUserIfNotExists(
                userManager,
                email: "organizer@org",
                password: "Organizer123!",
                fullName: "Default Organizer",
                role: "EventOrganizer",
                organizationName: "Default Org"
            );

            // Attendee 
            await CreateUserIfNotExists(
                userManager,
                email: "student@stud",
                password: "Student123!",
                fullName: "Default Student",
                role: "Attendee",
                studentId: "STUD001"
            );
        }

        private static async Task CreateUserIfNotExists(    UserManager<SystemUser> userManager,
                                                            string email,
                                                            string password,
                                                            string fullName,
                                                            string role,
                                                            string? studentId = null,
                                                            string? organizationName = null)
        {
            var existing = await userManager.FindByEmailAsync(email);
            if (existing != null)
                return;

            var user = new SystemUser
            {
                UserName = email,
                Email = email,
                FullName = fullName,
                StudentId = studentId,
                OrganizationName = organizationName,
                DateOfBirth = DateTime.UtcNow.AddYears(-20) // default age
            };

            var result = await userManager.CreateAsync(user, password);
            if (result.Succeeded)
                await userManager.AddToRoleAsync(user, role);
        }
    }
}
