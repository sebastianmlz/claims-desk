namespace ClaimsApp.Application.DTOs;

/// <summary>
/// Solicitud administrativa para cambiar el estado de un reclamo (PATCH /api/admin/claims/{folio}/status).
/// </summary>
public class UpdateClaimStatusRequestDto
{
    public string Status { get; set; } = string.Empty;
    public string? Comment { get; set; }
}

/// <summary>
/// Respuesta devuelta tras actualizar el estado de un reclamo.
/// </summary>
public class UpdateClaimStatusResponseDto
{
    public string Folio { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; }
}
