using ClaimsApp.Domain.Enums;
using ClaimsApp.Domain.Exceptions;

namespace ClaimsApp.Application.Common;

/// <summary>
/// Máquina de estados que gobierna las transiciones permitidas según la normativa:
/// - Recibido -> EnProceso
/// - EnProceso -> Resuelto o Rechazado (exige comentario obligatorio)
/// - Recibido -> Rechazado (exige comentario obligatorio)
/// Cualquier otra transición lanza InvalidStatusTransitionException (HTTP 409).
/// La ausencia de comentario al resolver o rechazar lanza BusinessRuleValidationException (HTTP 422).
/// </summary>
public static class ClaimStatusTransitionPolicy
{
    public static void ValidateTransition(ClaimStatusId currentStatus, ClaimStatusId newStatus, string? comment)
    {
        // 1. Evaluar si la transición está permitida en la matriz de estados
        var isAllowed = (currentStatus, newStatus) switch
        {
            (ClaimStatusId.Recibido, ClaimStatusId.EnProceso) => true,
            (ClaimStatusId.EnProceso, ClaimStatusId.Resuelto) => true,
            (ClaimStatusId.EnProceso, ClaimStatusId.Rechazado) => true,
            (ClaimStatusId.Recibido, ClaimStatusId.Rechazado) => true,
            _ => false
        };

        if (!isAllowed)
        {
            throw new InvalidStatusTransitionException(currentStatus, newStatus);
        }

        // 2. Regla normativa: Resolver o Rechazar exige obligatoriamente un comentario explicativo
        if (newStatus is ClaimStatusId.Resuelto or ClaimStatusId.Rechazado)
        {
            if (string.IsNullOrWhiteSpace(comment))
            {
                throw new BusinessRuleValidationException(
                    $"Para cambiar el reclamo al estado '{newStatus}' es obligatorio proporcionar un comentario explicativo.");
            }
        }
    }
}
