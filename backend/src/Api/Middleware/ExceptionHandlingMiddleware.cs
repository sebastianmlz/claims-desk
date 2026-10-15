using System.Text.Json;
using ClaimsApp.Domain.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace ClaimsApp.Api.Middleware;

/// <summary>
/// Middleware centralizado para captura y estandarización de excepciones según RFC 7807 (ProblemDetails).
/// Garantiza respuestas de error uniformes y sin fugas de información interna.
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title, detail) = exception switch
        {
            NotFoundException notFoundEx => (
                StatusCodes.Status404NotFound,
                "Recurso No Encontrado",
                notFoundEx.Message),

            InvalidStatusTransitionException transitionEx => (
                StatusCodes.Status409Conflict,
                "Transición de Estado Inválida",
                transitionEx.Message),

            BusinessRuleValidationException validationEx => (
                StatusCodes.Status422UnprocessableEntity,
                "Regla de Negocio Incumplida",
                validationEx.Message),

            _ => (
                StatusCodes.Status500InternalServerError,
                "Error Interno del Servidor",
                "Ha ocurrido un error inesperado al procesar la solicitud.")
        };

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Error no controlado durante la petición a {Path}", context.Request.Path);
        }
        else
        {
            _logger.LogWarning("Excepción de negocio ({StatusCode} - {Title}): {Detail} en {Path}", 
                statusCode, title, detail, context.Request.Path);
        }

        context.Response.ContentType = "application/problem+json";
        context.Response.StatusCode = statusCode;

        var problemDetails = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };

        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
        await context.Response.WriteAsync(JsonSerializer.Serialize(problemDetails, options));
    }
}
