# Claims Desk

A web application to register financial claims, follow their status and manage them from an admin panel. Each claim gets a sequential folio number for the year and a due date of five business days.

The interface and the API messages are in Spanish, where the app is called _Mini Punto de Reclamo_.

## How it works

- **Registration.** Anyone can submit a claim. The API validates it and returns the folio, the status and the due date.
- **Tracking.** A claim can be looked up with its folio and email, and shows its current status and history. The API returns the same `404` when the folio does not exist and when the email does not match.
- **Management.** The admin panel lists the claims by page, filters them by status and marks the overdue ones. Resolving or rejecting a claim requires a comment.
- **History.** Every status change is stored as a new record and never edited, so the whole path of a claim can be traced.

## API

| Method | Path                               | Access             | What it does                                               |
| ------ | ---------------------------------- | ------------------ | ---------------------------------------------------------- |
| POST   | `/api/claims`                      | Public             | Registers a claim and returns its folio, status and dates  |
| GET    | `/api/claims/{folio}?email=...`    | Public             | Status and history, if the folio and email match           |
| GET    | `/api/claims/stats`                | Public             | Total number of claims, without personal data              |
| POST   | `/api/admin/auth/login`            | Key in `X-Api-Key` | Exchanges the admin key for a temporary JWT                |
| GET    | `/api/admin/claims`                | JWT                | Paginated claims, with a status filter and an overdue flag |
| PATCH  | `/api/admin/claims/{folio}/status` | JWT                | Changes the status and saves the comment                   |

Errors follow RFC 7807 (`ProblemDetails`).

## Design decisions

- **Folios that never repeat.** With `MAX(Folio) + 1`, two requests at the same time can get the same number, and a `lock` inside the API does not help when there is more than one instance. Instead, `FolioSequences` keeps one counter per year, incremented in SQL Server inside a `Serializable` transaction with `UPDLOCK` and `ROWLOCK`. A unique index on `Claims.Folio` is the second barrier. `IDENTITY` would count across all years, and `SEQUENCE` would need one sequence per year. The number is reserved before the claim is inserted, so an error in between can leave a gap.
- **Business rules outside the controllers.** The due date counts Monday to Friday in UTC. `IsOverdue` is calculated from the status and the due date, so no scheduled job has to keep it up to date. `ClaimStatusTransitionPolicy`, in the application layer, holds the allowed transitions, including rejecting a claim straight from `Recibido` (received).
- **The home page is rendered on the server.** `/` is a Server Component that calls `GET /api/claims/stats` with `cache: "no-store"`, so the total arrives with the page and is never an old number. If the API is down, the rest of the page still works. The forms and the admin panel are Client Components because they need interactive state.
- **Two URLs for the same API.** In Docker, Next.js reaches the API through `INTERNAL_API_URL=http://backend:8080`, while the browser uses `NEXT_PUBLIC_API_URL`.

## Limitations

- The unit tests mock the folio generator. They check the application rules, but not the database locks: that needs an integration test that creates claims at the same time on a real SQL Server.
- The admin key is shared. The JWT grants the `Admin` role but does not say who the person is, so the history records every change under a test admin user.
- The JWT is kept in memory, so reloading the page logs the admin out.
- Public holidays are not taken into account in the due date.

## Stack

**Backend:** C# · .NET 10 Web API · Entity Framework Core 10 · SQL Server · FluentValidation · Swagger<br>
**Frontend:** Next.js 16 · React · TypeScript · Tailwind CSS<br>
**Tests and tooling:** xUnit · TestServer · Vitest · Testing Library · ESLint · Prettier · Docker Compose · GitHub Actions

## Running it locally

With Docker:

```bash
cp .env.example .env            # in PowerShell: Copy-Item .env.example .env
docker compose up -d --build
```

- Web app: <http://localhost:3000>
- API and Swagger: <http://localhost:5000/swagger>
- SQL Server: `localhost:1433`

On startup, the API applies the pending migrations and, if the database is empty, loads six made-up claims, one of them overdue.

To run each service on its own you need the .NET 10 SDK, SQL Server or LocalDB, Node.js 24 and pnpm 10:

```bash
# backend, uses LocalDB by default
cd backend
dotnet restore ClaimsApp.slnx
dotnet run --project src/Api/ClaimsApp.Api.csproj

# frontend, in another terminal
cd frontend
pnpm install
pnpm dev
```

To use another SQL Server instance, set `ConnectionStrings:DefaultConnection`. The API accepts CORS requests from `http://localhost:3000` and `http://127.0.0.1:3000`.

Migrations can also be applied by hand with `dotnet-ef`:

```bash
dotnet ef database update --project backend/src/Infrastructure/ClaimsApp.Infrastructure.csproj --startup-project backend/src/Api/ClaimsApp.Api.csproj
```

### Admin access

The admin panel is at `/admin`. In local development the key is `reclamos-admin-secret-key-2026`; in Docker it comes from `ADMIN_API_KEY` in `.env`. The API exchanges it for a JWT that lasts 60 minutes by default.

`JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SECRET` and `JWT_EXPIRATION_MINUTES` are also read from `.env`. The sample values are only for local use: a real deployment needs its own secrets and HTTPS.

## Tests

```bash
# backend, from the root
dotnet test backend/ClaimsApp.slnx --verbosity normal
dotnet format backend/ClaimsApp.slnx --verify-no-changes

# frontend
cd frontend
pnpm test
pnpm lint
pnpm format:check
pnpm build
```

There are 74 tests in the backend, covering validation, due dates, transitions, folios, tracking, authentication and authorization, and 33 in the frontend. GitHub Actions runs all these checks for both projects.

## Project layout

```text
backend/
  src/Domain/          entities, enums and domain rules
  src/Application/     services, DTOs, interfaces and validation
  src/Infrastructure/  Entity Framework Core, SQL Server and repositories
  src/Api/             endpoints, authentication, Swagger and middleware
  tests/UnitTests/     application, API and authentication tests
frontend/
  src/app/             home, /reclamos, /seguimiento and /admin
  src/components/      registration, tracking and admin components
  src/services/        HTTP client for the API
```

More about the frontend in [frontend/README.md](frontend/README.md).
