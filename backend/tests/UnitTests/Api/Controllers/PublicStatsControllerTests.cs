using ClaimsApp.Api.Controllers;
using ClaimsApp.Application.Interfaces;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using NSubstitute;
using Xunit;

namespace ClaimsApp.UnitTests.Api.Controllers;

public class PublicStatsControllerTests
{
    [Fact]
    public async Task GetStats_ShouldReturnOnlyAggregatedClaimCount()
    {
        var claimService = Substitute.For<IClaimService>();
        claimService.GetPublicClaimCountAsync(Arg.Any<CancellationToken>()).Returns(23);
        var controller = new PublicStatsController(claimService);

        var result = await controller.GetStats(CancellationToken.None);

        var response = result.Should().BeOfType<OkObjectResult>().Subject
            .Value.Should().BeOfType<PublicClaimStatsResponse>().Subject;
        response.TotalClaims.Should().Be(23);
        response.GetType().GetProperties().Should().ContainSingle()
            .Which.Name.Should().Be(nameof(PublicClaimStatsResponse.TotalClaims));
        await claimService.Received(1).GetPublicClaimCountAsync(CancellationToken.None);
    }
}
