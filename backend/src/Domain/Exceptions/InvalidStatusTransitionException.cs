using ClaimsApp.Domain.Enums;

namespace ClaimsApp.Domain.Exceptions;

/// <summary>
/// Se lanza cuando se intenta realizar una transición de estado no permitida
/// por la matriz de estados de la normativa.
/// El middleware de la API mapea esta excepción a HTTP 409 (Conflict).
/// </summary>
public class InvalidStatusTransitionException : DomainException
{
    public ClaimStatusId FromStatus { get; }
    public ClaimStatusId ToStatus { get; }

    public InvalidStatusTransitionException(ClaimStatusId fromStatus, ClaimStatusId toStatus)
        : base($"No se permite la transición de estado de '{fromStatus}' a '{toStatus}'.")
    {
        FromStatus = fromStatus;
        ToStatus = toStatus;
    }
}
