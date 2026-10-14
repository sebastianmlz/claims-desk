namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Representa a un usuario o personal interno del sistema encargado de la gestión de reclamos.
/// </summary>
public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public int RoleId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Propiedades de navegación
    public virtual Role? Role { get; set; }
    public virtual ICollection<Claim> AssignedClaims { get; set; } = new List<Claim>();
}
