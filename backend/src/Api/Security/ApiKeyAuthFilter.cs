using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace ClaimsApp.Api.Security;

/// <summary>
/// Filtro de autorización basado en cabecera HTTP X-Api-Key.
/// Protege las rutas administrativas comparando la clave recibida con la configurada en appsettings.json.
/// </summary>
public class ApiKeyAuthFilter : IAsyncAuthorizationFilter
{
    public const string ApiKeyHeaderName = "X-Api-Key";
    private readonly IConfiguration _configuration;
    private readonly ILogger<ApiKeyAuthFilter> _logger;

    public ApiKeyAuthFilter(IConfiguration configuration, ILogger<ApiKeyAuthFilter> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var expectedApiKey = _configuration["AdminApiKey"];

        if (string.IsNullOrWhiteSpace(expectedApiKey))
        {
            _logger.LogError("La clave 'AdminApiKey' no está configurada en appsettings o variables de entorno.");
            context.Result = new ObjectResult(new ProblemDetails
            {
                Status = StatusCodes.Status500InternalServerError,
                Title = "Error de Configuración",
                Detail = "El sistema de autenticación no está configurado adecuadamente en el servidor."
            })
            {
                StatusCode = StatusCodes.Status500InternalServerError
            };
            return Task.CompletedTask;
        }

        if (!context.HttpContext.Request.Headers.TryGetValue(ApiKeyHeaderName, out var extractedApiKey) ||
            string.IsNullOrWhiteSpace(extractedApiKey))
        {
            _logger.LogWarning("Intento de acceso administrativo sin cabecera X-Api-Key desde IP: {RemoteIp}", 
                context.HttpContext.Connection.RemoteIpAddress);

            context.Result = new UnauthorizedObjectResult(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "No Autorizado",
                Detail = "Se requiere una clave de acceso válida en la cabecera 'X-Api-Key' para realizar esta operación."
            });
            return Task.CompletedTask;
        }

        if (!string.Equals(expectedApiKey, extractedApiKey.ToString(), StringComparison.Ordinal))
        {
            _logger.LogWarning("Intento de acceso administrativo con clave inválida desde IP: {RemoteIp}", 
                context.HttpContext.Connection.RemoteIpAddress);

            context.Result = new UnauthorizedObjectResult(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "No Autorizado",
                Detail = "La clave 'X-Api-Key' proporcionada no es válida."
            });
            return Task.CompletedTask;
        }

        return Task.CompletedTask;
    }
}
