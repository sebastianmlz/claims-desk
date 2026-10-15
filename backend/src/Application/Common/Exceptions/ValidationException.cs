using ClaimsApp.Domain.Exceptions;
using FluentValidation.Results;

namespace ClaimsApp.Application.Common.Exceptions;

/// <summary>
/// Excepción que agrupa los errores de validación de entradas de FluentValidation.
/// Provee un diccionario de errores indexado por propiedad en formato camelCase
/// para ser consumido directamente por el frontend mediante ValidationProblemDetails (RFC 7807).
/// </summary>
public class ValidationException : BusinessRuleValidationException
{
    public IDictionary<string, string[]> Errors { get; }

    public ValidationException(IEnumerable<ValidationFailure> failures)
        : base("Ocurrieron uno o más errores de validación en la solicitud.")
    {
        Errors = failures
            .GroupBy(e => e.PropertyName, e => e.ErrorMessage)
            .ToDictionary(
                failureGroup => ToCamelCase(failureGroup.Key),
                failureGroup => failureGroup.ToArray());
    }

    private static string ToCamelCase(string propertyName)
    {
        if (string.IsNullOrWhiteSpace(propertyName) || char.IsLower(propertyName[0]))
        {
            return propertyName;
        }

        return char.ToLowerInvariant(propertyName[0]) + propertyName[1..];
    }
}
