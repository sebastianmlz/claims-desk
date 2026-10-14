namespace ClaimsApp.Domain.Enums;

/// <summary>
/// Identificador de los estados del ciclo de vida de un reclamo.
/// Coincide con las llaves primarias del catálogo ClaimStatuses en la base de datos.
/// </summary>
public enum ClaimStatusId
{
    Recibido = 1,
    EnProceso = 2,
    Resuelto = 3,
    Rechazado = 4
}
