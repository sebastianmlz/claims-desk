namespace ClaimsApp.Application.DTOs;

/// <summary>
/// Respuesta devuelta tras el registro exitoso de un reclamo (HTTP 201 Created).
/// Provee el folio generado y la fecha límite de atención normativa (5 días hábiles).
/// </summary>
public class CreateClaimResponseDto
{
    public string Folio { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime DueDate { get; set; }
}
