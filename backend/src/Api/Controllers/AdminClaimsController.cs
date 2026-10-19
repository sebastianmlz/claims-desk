using ClaimsApp.Application.DTOs;
using ClaimsApp.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClaimsApp.Api.Controllers;

[ApiController]
[Route("api/admin/claims")]
[Produces("application/json")]
[Authorize(Policy = "AdminOnly")]
public class AdminClaimsController : ControllerBase
{
    private readonly IClaimService _claimService;

    public AdminClaimsController(IClaimService claimService)
    {
        _claimService = claimService;
    }

    /// <summary>
    /// Obtiene el listado paginado de reclamos con filtro por estado e indicador IsOverdue.
    /// Requiere un JWT administrativo válido.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PaginatedListDto<AdminClaimListItemDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetClaims(
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var response = await _claimService.GetAdminClaimsAsync(status, page, pageSize, cancellationToken);
        return Ok(response);
    }

    /// <summary>
    /// Cambia el estado de un reclamo aplicando las reglas de transición y comentario obligatorio.
    /// Requiere un JWT administrativo válido.
    /// </summary>
    [HttpPatch("{folio}/status")]
    [ProducesResponseType(typeof(UpdateClaimStatusResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> UpdateStatus(
        [FromRoute] string folio,
        [FromBody] UpdateClaimStatusRequestDto request,
        CancellationToken cancellationToken)
    {
        var response = await _claimService.UpdateClaimStatusAsync(folio, request, cancellationToken);
        return Ok(response);
    }
}
