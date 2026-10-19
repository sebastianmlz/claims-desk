using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using ClaimsApp.Api.Controllers;
using ClaimsApp.Api.Security;
using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Interfaces;
using FluentAssertions;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;
using Xunit;

namespace ClaimsApp.UnitTests.Api;

public class AdminJwtFlowIntegrationTests
{
    private const string AdminApiKey = "integration-admin-key";

    [Fact]
    public async Task ProtectedAdminEndpoint_ShouldRejectMissingOrInvalidJwt_AndAcceptLoginToken()
    {
        await using var app = await CreateApiAsync();
        using var client = app.GetTestClient();

        var missingTokenResponse = await client.GetAsync("/api/admin/claims");
        missingTokenResponse.StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "not-a-jwt");
        var invalidTokenResponse = await client.GetAsync("/api/admin/claims");
        invalidTokenResponse.StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        using var loginRequest = new HttpRequestMessage(HttpMethod.Post, "/api/admin/auth/login");
        loginRequest.Headers.Add(AdminApiKeyValidator.HeaderName, AdminApiKey);
        using var loginResponse = await client.SendAsync(loginRequest);
        loginResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        using var loginBody = await JsonDocument.ParseAsync(await loginResponse.Content.ReadAsStreamAsync());
        var accessToken = loginBody.RootElement.GetProperty("accessToken").GetString();
        accessToken.Should().NotBeNullOrWhiteSpace();

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        var authorizedResponse = await client.GetAsync("/api/admin/claims");
        authorizedResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var claimService = app.Services.GetRequiredService<IClaimService>();
        await claimService.Received(1).GetAdminClaimsAsync(
            null,
            1,
            10,
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task LoginEndpoint_ShouldRejectAnIncorrectApiKey()
    {
        await using var app = await CreateApiAsync();
        using var client = app.GetTestClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/admin/auth/login");
        request.Headers.Add(AdminApiKeyValidator.HeaderName, "incorrect-key");

        using var response = await client.SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    private static async Task<WebApplication> CreateApiAsync()
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["AdminApiKey"] = AdminApiKey,
            ["Jwt:Issuer"] = "ClaimsApp.IntegrationTests",
            ["Jwt:Audience"] = "ClaimsApp.Admin.IntegrationTests",
            ["Jwt:Secret"] = "integration-test-secret-with-at-least-32-characters",
            ["Jwt:ExpirationMinutes"] = "10"
        });

        var claimService = Substitute.For<IClaimService>();
        claimService.GetAdminClaimsAsync(
                Arg.Any<string?>(),
                Arg.Any<int>(),
                Arg.Any<int>(),
                Arg.Any<CancellationToken>())
            .Returns(new PaginatedListDto<AdminClaimListItemDto>([], 0, 1, 10));

        builder.Services.AddSingleton(claimService);
        builder.Services.AddControllers()
            .AddApplicationPart(typeof(AdminClaimsController).Assembly);
        builder.Services.AddAdminJwtAuthentication(builder.Configuration);

        var app = builder.Build();
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();
        await app.StartAsync();

        return app;
    }
}
