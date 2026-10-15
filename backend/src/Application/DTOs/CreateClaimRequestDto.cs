namespace ClaimsApp.Application.DTOs;

/// <summary>
/// Solicitud de registro de reclamo enviada por el cliente desde el portal público.
/// </summary>
public class CreateClaimRequestDto
{
    public string FullName { get; set; } = string.Empty;
    public string DocumentId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}
