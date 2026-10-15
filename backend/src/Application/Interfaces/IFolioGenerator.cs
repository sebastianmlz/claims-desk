namespace ClaimsApp.Application.Interfaces;

/// <summary>
/// Contrato para la generación atómica y correlativa de folios por año (REC-AAAA-NNNNNN).
/// </summary>
public interface IFolioGenerator
{
    /// <summary>
    /// Genera de manera atómica el siguiente folio correlativo para el año en curso,
    /// garantizando unicidad estricta incluso ante ráfagas de solicitudes simultáneas.
    /// </summary>
    Task<string> GenerateNextFolioAsync(CancellationToken cancellationToken = default);
}
