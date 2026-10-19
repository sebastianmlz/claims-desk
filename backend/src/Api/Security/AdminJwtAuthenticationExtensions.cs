using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace ClaimsApp.Api.Security;

public static class AdminJwtAuthenticationExtensions
{
    public static IServiceCollection AddAdminJwtAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var jwtSection = configuration.GetSection(JwtOptions.SectionName);
        services.AddOptions<JwtOptions>()
            .Bind(jwtSection)
            .Validate(options => !string.IsNullOrWhiteSpace(options.Issuer), "Jwt:Issuer es obligatorio.")
            .Validate(options => !string.IsNullOrWhiteSpace(options.Audience), "Jwt:Audience es obligatorio.")
            .Validate(options => Encoding.UTF8.GetByteCount(options.Secret) >= 32,
                "Jwt:Secret debe tener al menos 32 bytes UTF-8.")
            .Validate(options => options.ExpirationMinutes is > 0 and <= 1440,
                "Jwt:ExpirationMinutes debe estar entre 1 y 1440.")
            .ValidateOnStart();

        var jwtOptions = jwtSection.Get<JwtOptions>() ?? new JwtOptions();
        var jwtKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Secret));

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwtOptions.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwtOptions.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = jwtKey,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30),
                    RoleClaimType = ClaimTypes.Role
                };
            });

        services.AddAuthorization(options =>
            options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin")));

        return services;
    }
}
