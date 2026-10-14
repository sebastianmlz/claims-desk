using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Registro histórico de trazabilidad de los cambios de estado de un reclamo.
/// </summary>
public class ClaimStatusHistory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid ClaimId { get; set; }
    public ClaimStatusId FromStatusId { get; set; }
    public ClaimStatusId ToStatusId { get; set; }
    public Guid? ChangedByUserId { get; set; }
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Propiedades de navegación
    public virtual Claim? Claim { get; set; }
    public virtual ClaimStatus? FromStatus { get; set; }
    public virtual ClaimStatus? ToStatus { get; set; }
    public virtual User? ChangedByUser { get; set; }
}
