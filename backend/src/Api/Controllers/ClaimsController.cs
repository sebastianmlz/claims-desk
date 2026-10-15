using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ClaimsApp.Api.Controllers;

[ApiController]
[Route("api/claims")]
[Produces("application/json")]
public class ClaimsController : ControllerBase
{
    private readonly IClaimService _claimService;

    public ClaimsController(IClaimService claimService)
    {
        _claimService = claimService;
    }

    /// <summary>
    /// Registra un nuevo reclamo y devuelve el folio correlativo y la fecha límite de atención.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(CreateClaimResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> CreateClaim(
        [FromBody] CreateClaimRequestDto request, 
        CancellationToken cancellationToken)
    {
        var response = await _claimService.CreateClaimAsync(request, cancellationToken);
        return CreatedAtAction(
            nameof(GetTracking), 
            new { folio = response.Folio, email = request.Email }, 
            response);
    }

    /// <summary>
    /// Consulta el estado actual y el historial cronológico de un reclamo.
    /// Devuelve 404 genérico si el folio no existe o el email no coincide (anti-enumeración).
    /// </summary>
    [HttpGet("{folio}")]
    [ProducesResponseType(typeof(ClaimTrackingResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetTracking(
        [FromRoute] string folio, 
        [FromQuery] string email, 
        CancellationToken cancellationToken)
    {
        var response = await _claimService.GetClaimTrackingAsync(folio, email, cancellationToken);
        return Ok(response);
    }
}
