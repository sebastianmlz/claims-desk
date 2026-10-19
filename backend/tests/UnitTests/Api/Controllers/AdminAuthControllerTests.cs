using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ClaimsApp.Api.Controllers;
using ClaimsApp.Api.Security;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using NSubstitute;
using Xunit;

namespace ClaimsApp.UnitTests.Api.Controllers;

public class AdminAuthControllerTests
{
    private const string AdminKey = "sample-admin-key";
    private const string JwtSecret = "unit-test-signing-secret-at-least-32-bytes-long";

    [Fact]
    public void Login_WithValidApiKey_ShouldReturnSignedAdminJwt()
    {
        var controller = CreateController(AdminKey);
        controller.Request.Headers[AdminApiKeyValidator.HeaderName] = AdminKey;

        var result = controller.Login().Should().BeOfType<OkObjectResult>().Subject;
        var response = result.Value.Should().BeOfType<AdminLoginResponse>().Subject;
        var tokenHandler = new JwtSecurityTokenHandler();
        var validationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = "ClaimsApp.Tests",
            ValidateAudience = true,
            ValidAudience = "ClaimsApp.Admin.Tests",
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(JwtSecret)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
        var principal = tokenHandler.ValidateToken(response.AccessToken, validationParameters, out var validatedToken);
        var token = (JwtSecurityToken)validatedToken;

        token.Issuer.Should().Be("ClaimsApp.Tests");
        token.Audiences.Should().Contain("ClaimsApp.Admin.Tests");
        token.ValidTo.Should().BeCloseTo(response.ExpiresAt, TimeSpan.FromSeconds(1));
        principal.Claims.Should().Contain(claim => claim.Type == ClaimTypes.NameIdentifier && claim.Value == "admin");
        principal.Claims.Should().Contain(claim => claim.Type == ClaimTypes.Role && claim.Value == "Admin");
    }

    [Fact]
    public void Login_WithInvalidApiKey_ShouldReturnUnauthorizedWithoutToken()
    {
        var controller = CreateController(AdminKey);
        controller.Request.Headers[AdminApiKeyValidator.HeaderName] = "wrong-key";

        var result = controller.Login().Should().BeOfType<UnauthorizedObjectResult>().Subject;

        result.Value.Should().BeOfType<ProblemDetails>()
            .Which.Status.Should().Be(StatusCodes.Status401Unauthorized);
    }

    [Fact]
    public void Login_WhenAdminKeyIsNotConfigured_ShouldReturnServerError()
    {
        var controller = CreateController(null);

        var result = controller.Login().Should().BeOfType<ObjectResult>().Subject;

        result.StatusCode.Should().Be(StatusCodes.Status500InternalServerError);
    }

    private static AdminAuthController CreateController(string? adminKey)
    {
        var configuration = Substitute.For<IConfiguration>();
        configuration["AdminApiKey"].Returns(adminKey);

        var jwtOptions = Options.Create(new JwtOptions
        {
            Issuer = "ClaimsApp.Tests",
            Audience = "ClaimsApp.Admin.Tests",
            Secret = JwtSecret,
            ExpirationMinutes = 60
        });

        var controller = new AdminAuthController(
            configuration,
            jwtOptions,
            Substitute.For<ILogger<AdminAuthController>>());
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext()
        };

        return controller;
    }
}
