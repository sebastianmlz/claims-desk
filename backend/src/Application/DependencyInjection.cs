using ClaimsApp.Application.Interfaces;
using ClaimsApp.Application.Services;
using ClaimsApp.Application.Validators;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace ClaimsApp.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Registrar todos los validadores de FluentValidation del ensamblado
        services.AddValidatorsFromAssemblyContaining<CreateClaimRequestValidator>();

        // Registrar servicios de aplicación
        services.AddScoped<IClaimService, ClaimService>();

        return services;
    }
}
