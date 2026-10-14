using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Tabla catálogo para los tipos de reclamo (Producto, Atención, Cobros, Otro).
/// </summary>
public class ClaimType
{
    public ClaimTypeId Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Relación: Un tipo de reclamo clasifica a múltiples reclamos
    public virtual ICollection<Claim> Claims { get; set; } = new List<Claim>();
}
