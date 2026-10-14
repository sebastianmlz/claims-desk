namespace ClaimsApp.Domain.Entities;

/// <summary>
/// Control atómico y correlativo para la generación de folios por año (REC-AAAA-NNNNNN).
/// </summary>
public class FolioSequence
{
    public int Year { get; set; }
    public int LastNumber { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
