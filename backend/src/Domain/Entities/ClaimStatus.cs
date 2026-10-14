using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Tabla catálogo para los estados del reclamo (Recibido, EnProceso, Resuelto, Rechazado).
/// </summary>
public class ClaimStatus
{
    public ClaimStatusId Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsFinal { get; set; }
    public int Order { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Relación: Un estado está presente en múltiples reclamos
    public virtual ICollection<Claim> Claims { get; set; } = new List<Claim>();
}
