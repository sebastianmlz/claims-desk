namespace ClaimsApp.Domain.Enums;

/// <summary>
/// Identificador de los tipos de reclamo permitidos por la normativa.
/// Coincide con las llaves primarias del catálogo ClaimTypes en la base de datos.
/// </summary>
public enum ClaimTypeId
{
    Producto = 1,
    Atencion = 2,
    Cobros = 3,
    Otro = 4
}
