using ClaimsApp.Api.Middleware;
using ClaimsApp.Api.Security;
using ClaimsApp.Application;
using ClaimsApp.Infrastructure;
using ClaimsApp.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

// 1. Cadena de conexión y DbContext
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("No se encontró la cadena de conexión 'DefaultConnection'.");

builder.Services.AddDbContext<ClaimsDbContext>(options =>
    options.UseSqlServer(connectionString));

// 2. Inyección de dependencias de Application e Infrastructure
builder.Services.AddApplication();
builder.Services.AddInfrastructureServices();

// 3. Filtros y Controladores
builder.Services.AddControllers();

builder.Services.AddAdminJwtAuthentication(builder.Configuration);

// 4. Configuración de CORS para permitir peticiones desde el frontend Next.js
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://127.0.0.1:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// 5. Configuración de Swagger / OpenAPI con soporte para JWT Bearer
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Mini Punto de Reclamo API",
        Version = "v1",
        Description = "API REST para gestión, registro y seguimiento de reclamos financieros."
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT administrativo. Ingrese 'Bearer' seguido del token obtenido en POST /api/admin/auth/login.",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });
});

var app = builder.Build();

// 6. Middleware global de manejo de excepciones (RFC 7807 ProblemDetails)
app.UseMiddleware<ExceptionHandlingMiddleware>();

// 7. Migraciones y Seed automático de base de datos
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ClaimsDbContext>();
    await context.Database.MigrateAsync();
    await DbInitializer.SeedAsync(context);
}

// 8. Swagger UI disponible en desarrollo y local
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Mini Punto de Reclamo API v1");
    c.RoutePrefix = "swagger";
});

// 9. Pipeline HTTP
app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    name = "Mini Punto de Reclamo API",
    version = "1.0.0",
    status = "Healthy",
    documentation = "/swagger"
}));

app.Run();
