namespace ClaimsApp.Domain.Exceptions;

/// <summary>
/// Se lanza cuando un recurso solicitado no existe o no supera las comprobaciones
/// de seguridad (por ejemplo, folio inexistente o email no coincidente para anti-enumeración).
/// El middleware de la API mapea esta excepción a HTTP 404 (Not Found).
/// </summary>
public class NotFoundException : DomainException
{
    public NotFoundException(string message) : base(message)
    {
    }
}
