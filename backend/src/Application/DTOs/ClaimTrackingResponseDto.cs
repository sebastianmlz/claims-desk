namespace ClaimsApp.Application.DTOs;

/// <summary>
/// Respuesta devuelta en la consulta pública de seguimiento (GET /api/claims/{folio}?email=...).
/// </summary>
public class ClaimTrackingResponseDto
{
    public string Folio { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string DocumentId { get; set; } = string.Empty;
    public string ClaimType { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime DueDate { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public bool IsOverdue { get; set; }
    public List<ClaimStatusHistoryDto> StatusHistories { get; set; } = new();
}

public class ClaimStatusHistoryDto
{
    public string FromStatus { get; set; } = string.Empty;
    public string ToStatus { get; set; } = string.Empty;
    public string? Comment { get; set; }
    public DateTime ChangedAt { get; set; }
}
