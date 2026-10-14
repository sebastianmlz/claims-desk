using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Entidad principal que representa un reclamo registrado en el Punto de Reclamo.
/// </summary>
public class Claim
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Folio { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string DocumentId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public ClaimTypeId ClaimTypeId { get; set; }
    public ClaimStatusId StatusId { get; set; } = ClaimStatusId.Recibido;
    public Guid? AssignedToUserId { get; set; }
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    /// <summary>
    /// Regla de negocio: Un reclamo se considera vencido si no está en estado final
    /// (Resuelto o Rechazado) y la fecha y hora actual en UTC supera la fecha límite (DueDate).
    /// </summary>
    public bool IsOverdue => StatusId != ClaimStatusId.Resuelto && 
                             StatusId != ClaimStatusId.Rechazado && 
                             DateTime.UtcNow > DueDate;

    // Propiedades de navegación
    public virtual ClaimType? ClaimType { get; set; }
    public virtual ClaimStatus? Status { get; set; }
    public virtual User? AssignedToUser { get; set; }
    public virtual ICollection<ClaimStatusHistory> StatusHistories { get; set; } = new List<ClaimStatusHistory>();
}
