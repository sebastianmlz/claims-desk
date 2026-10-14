namespace ClaimsApp.Domain.Exceptions;

/// <summary>
/// Excepción base para todas las excepciones del dominio de negocio.
/// Permite capturar de manera uniforme errores propios de las reglas del negocio.
/// </summary>
public abstract class DomainException : Exception
{
    protected DomainException(string message) : base(message)
    {
    }

    protected DomainException(string message, Exception innerException) : base(message, innerException)
    {
    }
}
