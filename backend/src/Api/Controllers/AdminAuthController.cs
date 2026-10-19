using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ClaimsApp.Api.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace ClaimsApp.Api.Controllers;

[ApiController]
[Route("api/admin/auth")]
[Produces("application/json")]
public class AdminAuthController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly JwtOptions _jwtOptions;
    private readonly ILogger<AdminAuthController> _logger;

    public AdminAuthController(
        IConfiguration configuration,
        IOptions<JwtOptions> jwtOptions,
        ILogger<AdminAuthController> logger)
    {
        _configuration = configuration;
        _jwtOptions = jwtOptions.Value;
        _logger = logger;
    }

    /// <summary>
    /// Intercambia la clave administrativa configurada por un JWT de corta duración.
    /// La clave se usa solo para iniciar sesión; los endpoints administrativos requieren el token.
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(AdminLoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public IActionResult Login()
    {
        var configuredKey = _configuration["AdminApiKey"];
        var suppliedKey = Request.Headers[AdminApiKeyValidator.HeaderName].ToString();

        if (string.IsNullOrWhiteSpace(configuredKey))
        {
            _logger.LogError("La clave 'AdminApiKey' no está configurada.");
            return Problem(
                statusCode: StatusCodes.Status500InternalServerError,
                title: "Error de configuración",
                detail: "El sistema de autenticación no está configurado adecuadamente en el servidor.");
        }

        if (!AdminApiKeyValidator.IsValid(configuredKey, suppliedKey))
        {
            _logger.LogWarning("Intento de inicio de sesión administrativo inválido desde IP: {RemoteIp}",
                HttpContext.Connection.RemoteIpAddress);
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "No autorizado",
                Detail = "La clave administrativa proporcionada no es válida."
            });
        }

        var now = DateTime.UtcNow;
        var expiresAt = now.AddMinutes(_jwtOptions.ExpirationMinutes);
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, "admin"),
            new Claim(ClaimTypes.Role, "Admin"),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Secret));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            notBefore: now,
            expires: expiresAt,
            signingCredentials: credentials);

        return Ok(new AdminLoginResponse(new JwtSecurityTokenHandler().WriteToken(token), expiresAt));
    }
}

public sealed record AdminLoginResponse(string AccessToken, DateTime ExpiresAt);
