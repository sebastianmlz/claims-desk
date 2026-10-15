# Etapa 1: Compilación y Publicación
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copiar solución y proyectos para optimizar el caché de capas de Docker
COPY ClaimsApp.slnx ./
COPY src/Domain/ClaimsApp.Domain.csproj src/Domain/
COPY src/Application/ClaimsApp.Application.csproj src/Application/
COPY src/Infrastructure/ClaimsApp.Infrastructure.csproj src/Infrastructure/
COPY src/Api/ClaimsApp.Api.csproj src/Api/
COPY tests/UnitTests/ClaimsApp.UnitTests.csproj tests/UnitTests/

# Restaurar paquetes NuGet
RUN dotnet restore ClaimsApp.slnx

# Copiar el código fuente completo
COPY . .

# Publicar el artefacto de la API en modo Release
WORKDIR /src/src/Api
RUN dotnet publish ClaimsApp.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

# Etapa 2: Runtime ligero optimizado para producción
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080

# Usuario no root para mejores prácticas de seguridad en contenedores .NET
USER $APP_UID

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "ClaimsApp.Api.dll"]
