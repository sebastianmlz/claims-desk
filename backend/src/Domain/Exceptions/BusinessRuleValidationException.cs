namespace ClaimsApp.Domain.Exceptions;

/// <summary>
/// Se lanza cuando se viola una regla de negocio del dominio (por ejemplo,
/// intentar resolver o rechazar un reclamo sin proporcionar un comentario explicativo).
/// El middleware de la API mapea esta excepción a HTTP 422 (Unprocessable Entity).
/// </summary>
public class BusinessRuleValidationException : DomainException
{
    public BusinessRuleValidationException(string message) : base(message)
    {
    }
}
