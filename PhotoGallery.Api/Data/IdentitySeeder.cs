using Microsoft.AspNetCore.Identity;
using PhotoGallery.Api.Models;

namespace PhotoGallery.Api.Data
{
    public static class IdentitySeeder
    {
        public const string AdminRole = "Admin";
        public const string UserRole = "User";

        public const string AdminEmail = "admin@example.com";
        public const string AdminPassword = "Admin123!";

        public const string UserEmail = "user@example.com";
        public const string UserPassword = "User123!";

        public static async Task SeedAsync(WebApplication app)
        {
            using var scope = app.Services.CreateScope();

            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

            await EnsureRoleExistsAsync(roleManager, AdminRole);
            await EnsureRoleExistsAsync(roleManager, UserRole);

            await EnsureUserExistsAsync(
                userManager,
                email: AdminEmail,
                password: AdminPassword,
                role: AdminRole);

            await EnsureUserExistsAsync(
                userManager,
                email: UserEmail,
                password: UserPassword,
                role: UserRole);
        }

        private static async Task EnsureRoleExistsAsync(
            RoleManager<IdentityRole> roleManager,
            string roleName)
        {
            if (await roleManager.RoleExistsAsync(roleName))
            {
                return;
            }

            var result = await roleManager.CreateAsync(new IdentityRole(roleName));

            if (!result.Succeeded)
            {
                var errors = string.Join("; ", result.Errors.Select(e => $"{e.Code}: {e.Description}"));
                throw new InvalidOperationException($"Failed to create role '{roleName}'. Errors: {errors}");
            }
        }

        private static async Task EnsureUserExistsAsync(
            UserManager<ApplicationUser> userManager,
            string email,
            string password,
            string role)
        {
            var user = await userManager.FindByEmailAsync(email);

            if (user == null)
            {
                user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };

                var createResult = await userManager.CreateAsync(user, password);

                if (!createResult.Succeeded)
                {
                    var errors = string.Join("; ", createResult.Errors.Select(e => $"{e.Code}: {e.Description}"));
                    throw new InvalidOperationException($"Failed to create user '{email}'. Errors: {errors}");
                }
            }

            if (!await userManager.IsInRoleAsync(user, role))
            {
                var roleResult = await userManager.AddToRoleAsync(user, role);

                if (!roleResult.Succeeded)
                {
                    var errors = string.Join("; ", roleResult.Errors.Select(e => $"{e.Code}: {e.Description}"));
                    throw new InvalidOperationException($"Failed to assign role '{role}' to user '{email}'. Errors: {errors}");
                }
            }
        }
    }
}