# Mini Punto de Reclamo

Aplicación para registrar reclamos financieros, consultar su estado y gestionar su atención. Cada registro recibe un folio anual correlativo y una fecha límite de cinco días hábiles.

## Tecnologías y estructura

- **Backend:** C# y .NET 10 Web API, organizada en capas de dominio, aplicación, infraestructura y API. Usa Entity Framework Core 10, SQL Server, FluentValidation, Swagger y middleware centralizado de errores RFC 7807 con registro de eventos.
- **Frontend:** Next.js 16 con App Router, React, TypeScript y Tailwind CSS.
- **Pruebas y calidad:** xUnit, TestServer, Vitest, Testing Library, ESLint, Prettier y `dotnet format`.
- **Ejecución local integrada:** Docker Compose levanta SQL Server, la API y el frontend.

```text
backend/
  src/Domain/          Entidades, enumeraciones y reglas del dominio
  src/Application/     Servicios, DTOs, interfaces y validaciones
  src/Infrastructure/  Entity Framework Core, SQL Server y repositorios
  src/Api/             Endpoints, autenticación, Swagger y middleware
  tests/UnitTests/     Pruebas de aplicación, API y autenticación
frontend/
  src/app/
    page.tsx            Inicio; consulta el conteo agregado desde el servidor
    reclamos/page.tsx   Registro de reclamos
    seguimiento/page.tsx Consulta pública de estado e historial
    admin/page.tsx      Panel de administración
  src/components/
    claims/             Formulario y confirmación de registro
    tracking/           Búsqueda, resumen y línea de tiempo
    admin/              Acceso, listado y gestión de reclamos
  src/services/         Cliente HTTP de la API
```

## Funcionalidad y endpoints

| Método y ruta                            | Acceso               | Función                                                                        |
| ---------------------------------------- | -------------------- | ------------------------------------------------------------------------------ |
| `POST /api/claims`                       | Público              | Registra un reclamo y devuelve folio, estado y fechas.                         |
| `GET /api/claims/{folio}?email=...`      | Público              | Devuelve el estado y el historial si el folio y correo coinciden.              |
| `GET /api/claims/stats`                  | Público              | Devuelve el total agregado de reclamos, sin datos personales.                  |
| `POST /api/admin/auth/login`             | Clave en `X-Api-Key` | Intercambia la clave administrativa por un JWT temporal.                       |
| `GET /api/admin/claims`                  | JWT                  | Devuelve reclamos paginados, con filtro por estado e indicador de vencimiento. |
| `PATCH /api/admin/claims/{folio}/status` | JWT                  | Cambia el estado y registra el comentario de gestión.                          |

La consulta pública devuelve el mismo `404` cuando el folio no existe o el correo no coincide. Las transiciones de estado respetan las reglas de negocio y requieren comentario para resolver o rechazar un reclamo.

## Requisitos

- Docker Desktop con Docker Compose, o bien .NET 10 SDK, SQL Server/LocalDB, Node.js 24 y pnpm 10 para ejecutar los servicios por separado.
- Git.

## Configuración y ejecución

### Docker Compose

En la raíz del repositorio, se copia la plantilla y levanta los servicios:

```bash
cp .env.example .env
docker compose up -d --build
```

En PowerShell, el primer comando puede hacerse con `Copy-Item .env.example .env`. Los valores de `.env.example` son solo para desarrollo y evaluación; el archivo `.env` está excluido de Git.

- Aplicación web: <http://localhost:3000>
- API y Swagger: <http://localhost:5000/swagger>
- SQL Server: `localhost:1433`

Al iniciar, la API aplica las migraciones pendientes y carga catálogos y seis reclamos de ejemplo si la base está vacía. Uno de esos reclamos está vencido. Los datos son ficticios.

Para aplicar las migraciones manualmente, con `dotnet-ef` instalado:

```bash
dotnet ef database update --project backend/src/Infrastructure/ClaimsApp.Infrastructure.csproj --startup-project backend/src/Api/ClaimsApp.Api.csproj
```

### Ejecución local por separado

La configuración de desarrollo del backend usa LocalDB. Si se utiliza otra instancia de SQL Server, configura `ConnectionStrings:DefaultConnection` antes de iniciar la API.

```bash
cd backend
dotnet restore ClaimsApp.slnx
dotnet run --project src/Api/ClaimsApp.Api.csproj
```

En otra terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

La API permite solicitudes CORS desde `http://localhost:3000` y `http://127.0.0.1:3000`. El frontend usa `NEXT_PUBLIC_API_URL` para las solicitudes del navegador.

## Datos del servidor en la página de inicio

La página `/` es un Server Component. Durante el renderizado, consulta `GET /api/claims/stats` y muestra el total agregado de reclamos. Elegí este enfoque para que la portada incluya un dato útil en su respuesta inicial sin exponer nombres, folios ni correos. La consulta usa `cache: "no-store"` para no reutilizar un conteo anterior. En Docker, Next.js llega a la API por `INTERNAL_API_URL=http://backend:8080`; en desarrollo local usa la URL pública configurada para el frontend. Si la API no responde, el resto de la portada sigue disponible.

## Acceso administrativo

En desarrollo local, la clave de evaluación es `reclamos-admin-secret-key-2026`. En Docker se configura mediante `ADMIN_API_KEY` en `.env`. El frontend la envía al endpoint de inicio de sesión; la API devuelve un JWT con vencimiento de 60 minutos por defecto. Las solicitudes de administración usan ese token como `Authorization: Bearer`.

La clave es compartida: el JWT autoriza el rol `Admin`, pero no identifica a una persona. El historial usa el usuario administrador de prueba como responsable. En Docker, `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SECRET` y `JWT_EXPIRATION_MINUTES` también se leen desde `.env`. Las claves y el secreto JWT de ejemplo no deben reutilizarse en un despliegue real; allí se deben configurar secretos propios y usar HTTPS.

## Pruebas y formato

Backend, desde la raíz:

```bash
dotnet test backend/ClaimsApp.slnx --verbosity normal
dotnet format backend/ClaimsApp.slnx --verify-no-changes
```

El backend tiene 74 pruebas automatizadas. Cubren validaciones, cálculo del plazo, transiciones, folios, seguimiento, autenticación y autorización HTTP.

Frontend:

```bash
cd frontend
pnpm install
pnpm test
pnpm lint
pnpm format:check
pnpm build
```

El frontend tiene 33 pruebas en 7 suites. GitHub Actions ejecuta las verificaciones de formato, análisis, pruebas y compilación de ambos proyectos.

La generación de folios se coordina en SQL Server con transacciones `Serializable` y bloqueos `UPDLOCK, ROWLOCK` sobre `FolioSequences`. Las pruebas unitarias del servicio simulan el generador para verificar las reglas de aplicación sin depender de una instancia de SQL Server.

## Supuestos

- El plazo se calcula en días laborables de lunes a viernes con fechas UTC. Los feriados quedan fuera de alcance.
- El seguimiento requiere folio y correo; los errores de coincidencia devuelven una respuesta uniforme `404`.
- El historial de cambios se conserva como registros de solo inserción para mantener la trazabilidad.

## Decisiones

1. **Folios bajo concurrencia:** una consulta `MAX(Folio) + 1` puede hacer que dos solicitudes obtengan el mismo número. Un `lock` dentro de la API tampoco coordinaría varias instancias. Por eso mantengo un contador por año en `FolioSequences` y lo incremento en SQL Server dentro de una transacción `Serializable`, con `UPDLOCK` y `ROWLOCK`; el índice único de `Claims.Folio` añade otra protección. `IDENTITY` sería global y con `SEQUENCE` habría que gestionar una secuencia por año. La reserva se confirma antes de insertar el reclamo, así que un error posterior puede dejar un número sin usar. Se prioriza que no se repitan folios, no que la numeración quede libre de huecos.
2. **Servidor para la portada, cliente para la interacción:** la ruta `/` consulta `GET /api/claims/stats` como Server Component y muestra solo el total agregado. Así el servidor entrega ese dato con la página, sin una petición adicional del navegador ni exponer datos personales. En Docker usa `INTERNAL_API_URL`; las solicitudes del navegador usan `NEXT_PUBLIC_API_URL`. Los formularios y el panel son Client Components porque necesitan estado interactivo. El JWT se mantiene en memoria y se pierde al recargar; no hay persistencia de sesión.
3. **Reglas de vencimiento y transición en el dominio:** calculo el plazo en UTC contando de lunes a viernes; los feriados quedan fuera, como permite la prueba. `IsOverdue` se deriva del estado y la fecha límite, en lugar de guardarse y requerir una tarea que la actualice. `ClaimStatusTransitionPolicy` concentra las transiciones permitidas, incluida la posibilidad de rechazar un reclamo desde `Recibido`, y el servicio agrega cada cambio al historial.

Dejé fuera las cuentas individuales para operadores y el calendario de feriados. Con más tiempo, vincularía cada cambio al usuario autenticado y probaría la creación concurrente de reclamos contra una instancia real de SQL Server. Las pruebas unitarias verifican las reglas de aplicación, pero no comprueban por sí solas los bloqueos de la base de datos.

Durante la prueba investigué cómo se combinan las transacciones `Serializable`, los hints `UPDLOCK`/`ROWLOCK` y la clave primaria anual de SQL Server. También tuve que separar la URL de la API que usa el navegador de la que necesita Next.js dentro de Docker. Aprendí que un test con repositorios simulados no demuestra el comportamiento de concurrencia real; para eso hace falta una prueba de integración contra SQL Server.
