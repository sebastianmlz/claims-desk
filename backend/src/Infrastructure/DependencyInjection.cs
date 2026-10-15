using ClaimsApp.Application.Interfaces;
using ClaimsApp.Infrastructure.Persistence.Repositories;
using ClaimsApp.Infrastructure.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ClaimsApp.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services)
    {
        // Registrar repositorios y generadores de infraestructura
        services.AddScoped<IClaimRepository, ClaimRepository>();
        services.AddScoped<IFolioGenerator, SqlFolioGenerator>();

        return services;
    }
}
