# Mini Punto de Reclamo - Sistema de Gestión de Reclamos Financieros

Aplicación web para el registro, seguimiento y administración de reclamos. Permite a los clientes registrar solicitudes de reclamo de forma pública, recibir un folio único correlativo y consultar su avance. Asimismo, provee al personal interno herramientas para gestionar las transiciones de estado y supervisar el cumplimiento del plazo normativo de atención (5 días hábiles).

---

## Arquitectura de la Solución

El backend está estructurado bajo principios de arquitectura en capas, separando el dominio del negocio de las dependencias externas:

```
├── .github/workflows/          # Pipeline de Integración Continua (CI)
├── backend/
│   ├── ClaimsApp.slnx          # Archivo de solución .NET
│   ├── .editorconfig           # Reglas de formato y estilos de código C#
│   ├── src/
│   │   ├── Domain/             # Entidades POCO, enums y excepciones de negocio
│   │   ├── Application/        # DTOs, validaciones FluentValidation y servicios de aplicación
│   │   ├── Infrastructure/     # Entity Framework Core, SQL Server, migraciones y secuencias
│   │   └── Api/                # Controladores REST, autenticación X-Api-Key y middleware RFC 7807
│   └── tests/
│       └── UnitTests/          # Pruebas unitarias con xUnit y FluentAssertions
└── frontend/                   # Aplicación web en Next.js (React + TypeScript)
```

---

## Requisitos del Entorno

- .NET 10 SDK (versión 10.0 o superior).
- Microsoft SQL Server (`MSSQLLocalDB`, SQL Server Express o contenedor Docker).
- Node.js versión 20 o superior y npm (para el frontend).
- Git.

---

## Base de Datos y Datos Semilla

El acceso a datos se gestiona mediante Entity Framework Core 10 contra SQL Server.

### Cadena de Conexión
Definida en `backend/src/Api/appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=ClaimsDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

### Migraciones y Creación Automática
Al iniciar la API, el método de arranque en `Program.cs` ejecuta de forma automática:
1. `context.Database.MigrateAsync()`: Aplica las migraciones pendientes en caso de que la base de datos no exista o requiera actualización.
2. `DbInitializer.SeedAsync(context)`: Si la base de datos no contiene registros, inserta los datos iniciales y los reclamos de prueba.

Para ejecutar las migraciones manualmente desde la consola:
```bash
dotnet ef database update --project backend/src/Infrastructure/ClaimsApp.Infrastructure.csproj --startup-project backend/src/Api/ClaimsApp.Api.csproj
```

### Datos Semilla
El inicializador carga los siguientes registros de prueba:
- **Roles:** `Admin` (Id: 1) y `Operador` (Id: 2).
- **Usuarios:** `admin@reclamos.com` (Administrador General) y `claudia.ramos@reclamos.com` (Operadora de atención).
- **Catálogos:** 
  - Tipos de reclamo: `Producto`, `Atencion`, `Cobros`, `Otro`.
  - Estados: `Recibido`, `EnProceso`, `Resuelto`, `Rechazado`.
- **Secuencia:** Registro inicial en `FolioSequences` para el año 2026.
- **6 Reclamos de prueba:**
  1. `REC-2026-000001`: Tipo Cobros, estado Recibido, plazo vigente.
  2. `REC-2026-000002`: Tipo Atención, estado En Proceso, asignado a operadora, plazo vigente.
  3. `REC-2026-000003`: Tipo Producto, estado Resuelto, con comentario de resolución y fecha de cierre.
  4. `REC-2026-000004`: Tipo Otro, estado Rechazado, con justificación de rechazo.
  5. `REC-2026-000005`: Tipo Cobros, estado Recibido, **vencido** (registrado hace 14 días calendario, superando los 5 días hábiles).
  6. `REC-2026-000006`: Tipo Atención, estado En Proceso, plazo vigente.

---

## Ejecución del Proyecto

### Opción 1: Base de Datos y Backend API en Docker Compose (Recomendado)
```bash
# 1. Crear el archivo .env a partir de la plantilla si no existe
cp .env.example .env

# 2. Levantar la base de datos SQL Server 2022 y la Web API .NET 10
docker compose up -d --build
```
- **API REST & Swagger:** `http://localhost:5000/swagger`
- **SQL Server:** `localhost:1433` (Base de datos: `ClaimsDb`)

### Opción 2: Localmente con .NET CLI
```bash
cd backend
dotnet restore ClaimsApp.slnx
dotnet run --project src/Api/ClaimsApp.Api.csproj
```
La API se ejecutará en `http://localhost:5000` (con documentación interactiva en `http://localhost:5000/swagger`).

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
La aplicación web se ejecutará en `http://localhost:3000`.

---

## Autenticación de Administración y Seguridad

Las rutas administrativas (`/api/admin/*`) están protegidas mediante validación de clave de acceso. Se debe enviar en cada solicitud la cabecera:

```http
X-Api-Key: reclamos-admin-secret-key-2026
```

### Gestión de Secretos y Alcance de Auditoría
- **Separación de entornos:** El archivo base `appsettings.json` mantiene `AdminApiKey: ""` vacío para no exponer claves predeterminadas en el repositorio.
- **Desarrollo local (CLI):** Provee una clave simulada de prueba en `appsettings.Development.json` (`reclamos-admin-secret-key-2026`) para permitir ejecutar el proyecto localmente sin configuración manual adicional.
- **Contenedores Docker:** La clave se inyecta mediante la variable de entorno `ADMIN_API_KEY` leída desde el archivo local `.env` (excluido de Git mediante `.gitignore`, generado a partir de `.env.example`).
- **Alcance de la Auditoría y Seguridad:** Siguiendo los requerimientos de la prueba, la autenticación por `X-Api-Key` valida la autorización a nivel de rol administrativo general. El modelo relacional en la base de datos ya cuenta con la clave foránea `ChangedByUserId` en `ClaimStatusHistories` (vinculada al usuario administrador semilla `admin@reclamos.com`), quedando 100% preparada para registrar la identidad individual del operador cuando se integre autenticación JWT (marcada como un plus en la consigna).

---

## Pruebas Unitarias

Para ejecutar el conjunto de pruebas unitarias:
```bash
dotnet test backend/ClaimsApp.slnx --verbosity normal
```

---

## Supuestos Tomados

1. **Cálculo de Días Hábiles:** El plazo de 5 días hábiles normativos se calcula considerando únicamente de lunes a viernes en horario UTC. Los feriados locales o nacionales se excluyen del cómputo inicial para mantener la lógica determinista y verificable sin depender de calendarios bancarios externos.
2. **Anti-enumeración de Folios:** En el endpoint público de consulta (`GET /api/claims/{folio}?email=...`), si el folio no existe o el correo no coincide con el registrado, la API devuelve una respuesta uniforme `404 Not Found`. Esto previene que usuarios no autorizados puedan deducir folios existentes mediante prueba y error.
3. **Inmutabilidad del Historial:** Los registros de la tabla `ClaimStatusHistories` son de solo inserción (append-only). No se permite la actualización ni eliminación de transiciones previas para preservar la trazabilidad del proceso.

---

## Decisiones de Diseño

### 1. Tres decisiones de diseño importantes

1. **Generación atómica de folios mediante `FolioSequence`:**
   En lugar de consultar el último valor con `SELECT MAX(Folio)`, se implementó una tabla técnica de secuencias numéricas por año (`FolioSequences`). Esta aproximación permite incrementar el contador mediante bloqueos a nivel de fila dentro de transacciones controladas, evitando condiciones de carrera cuando ingresan solicitudes concurrentes y eliminando la necesidad de aplicar bloqueos sobre la tabla completa de reclamos.

2. **Modelo relacional normalizado (3FN) con entidades desacopladas:**
   Se separaron los catálogos de tipos, estados, roles y usuarios en tablas relacionales con claves foráneas e integridad referencial, enlazándolos en el dominio de C# mediante enumeradores tipados. Esto deja la base de datos lista para escenarios multiusuario y auditoría sin degradar el rendimiento con consultas redundantes en tiempo de ejecución.

3. **Propiedad calculada dinámica para reclamos vencidos (`IsOverdue`):**
   El estado de vencimiento no se persiste como una columna fija en la base de datos, sino que se evalúa en el dominio (`StatusId` no final y `DateTime.UtcNow > DueDate`). Esto evita inconsistencias temporales o la necesidad de tareas programadas (background jobs) para actualizar banderas estáticas conforme avanza el tiempo.

### 2. Qué se dejó fuera por tiempo y qué se haría con más horas

- **Autenticación con JWT:** Para esta entrega se implementó la autenticación con `X-Api-Key` según los requerimientos base. Con más tiempo, se integraría autenticación mediante tokens JWT aprovechando las tablas de usuarios y roles ya configuradas en el modelo relacional.
- **Gestión de feriados bancarios:** Incorporación de un catálogo de días no laborables por país/región para ajustar el cálculo del vencimiento según el calendario de la autoridad regulatoria.
- **Notificaciones automáticas:** Disparo de eventos asíncronos para el envío de correos electrónicos al cliente al momento de registrar el reclamo o cuando el estado cambie a resuelto o rechazado.

### 3. Aprendizaje e investigación durante el desarrollo

- **Mapeo de enumeradores fuertemente tipados a tablas de catálogo en EF Core 10:** Configuración de claves primarias explícitas con `ValueGeneratedNever()` para que los IDs numéricos del enum en C# correspondan exactamente con los registros de las tablas maestras de la base de datos.
- **Alineación de GitHub Actions con Node 24:** Actualización de las acciones de CI (`checkout` y `setup-dotnet`) a sus versiones compatibles con el runtime Node 24 exigido por los runners modernos de GitHub.
