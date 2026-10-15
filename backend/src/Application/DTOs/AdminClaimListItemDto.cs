namespace ClaimsApp.Application.DTOs;

/// <summary>
/// Elemento devuelto en el listado paginado del panel administrativo (GET /api/admin/claims).
/// Incluye el indicador IsOverdue para alerta visual de reclamos vencidos.
/// </summary>
public class AdminClaimListItemDto
{
    public Guid Id { get; set; }
    public string Folio { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string DocumentId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime DueDate { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public bool IsOverdue { get; set; }
    public string? AssignedToUserName { get; set; }
}
