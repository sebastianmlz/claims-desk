using ClaimsApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ClaimsApp.Api.Controllers;

[ApiController]
[Route("api/claims/stats")]
[Produces("application/json")]
public class PublicStatsController : ControllerBase
{
    private readonly IClaimService _claimService;

    public PublicStatsController(IClaimService claimService)
    {
        _claimService = claimService;
    }

    /// <summary>
    /// Devuelve únicamente el total agregado de reclamos recibidos, sin datos personales.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PublicClaimStatsResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStats(CancellationToken cancellationToken)
    {
        var totalClaims = await _claimService.GetPublicClaimCountAsync(cancellationToken);
        return Ok(new PublicClaimStatsResponse(totalClaims));
    }
}

public sealed record PublicClaimStatsResponse(int TotalClaims);
