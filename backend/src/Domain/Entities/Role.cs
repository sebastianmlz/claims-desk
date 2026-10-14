namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Representa un rol dentro del sistema administrativo (ej. Admin, Operador).
/// </summary>
public class Role
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Relación: Un rol puede tener múltiples usuarios
    public virtual ICollection<User> Users { get; set; } = new List<User>();
}
