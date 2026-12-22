# Claims Desk

An application to register financial claims, check their status and manage how they are handled. Each claim gets a sequential folio number for the year and a due date of five business days.

The user interface and the API messages are in Spanish, where the app is called _Mini Punto de Reclamo_.

## Technologies and structure

- **Backend:** C# and .NET 10 Web API, organized in domain, application, infrastructure and API layers. It uses Entity Framework Core 10, SQL Server, FluentValidation, Swagger and centralized middleware for RFC 7807 errors with event logging.
- **Frontend:** Next.js 16 with App Router, React, TypeScript and Tailwind CSS.
- **Tests and quality:** xUnit, TestServer, Vitest, Testing Library, ESLint, Prettier and `dotnet format`.
- **Running everything locally:** Docker Compose starts SQL Server, the API and the frontend.

```text
backend/
  src/Domain/          Entities, enums and domain rules
  src/Application/     Services, DTOs, interfaces and validation
  src/Infrastructure/  Entity Framework Core, SQL Server and repositories
  src/Api/             Endpoints, authentication, Swagger and middleware
  tests/UnitTests/     Application, API and authentication tests
frontend/
  src/app/
    page.tsx            Home; gets the total count from the server
    reclamos/page.tsx   Claim registration
    seguimiento/page.tsx Public status and history lookup
    admin/page.tsx      Admin panel
  src/components/
    claims/             Registration form and confirmation
    tracking/           Search, summary and timeline
    admin/              Login, list and claim management
  src/services/         HTTP client for the API
```

## Features and endpoints

| Method and path                          | Access             | What it does                                                        |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------- |
| `POST /api/claims`                       | Public             | Registers a claim and returns its folio, status and dates.          |
| `GET /api/claims/{folio}?email=...`      | Public             | Returns the status and history if the folio and email match.        |
| `GET /api/claims/stats`                  | Public             | Returns the total number of claims, without personal data.          |
| `POST /api/admin/auth/login`             | Key in `X-Api-Key` | Exchanges the admin key for a temporary JWT.                        |
| `GET /api/admin/claims`                  | JWT                | Returns paginated claims, with a status filter and an overdue flag. |
| `PATCH /api/admin/claims/{folio}/status` | JWT                | Changes the status and saves the comment that explains the change.  |

The public lookup returns the same `404` when the folio does not exist and when the email does not match. Status transitions follow the business rules, and a comment is required to resolve or reject a claim.

## Requirements

- Docker Desktop with Docker Compose, or .NET 10 SDK, SQL Server/LocalDB, Node.js 24 and pnpm 10 to run the services separately.
- Git.

## Setup

### Docker Compose

From the root of the repository, copy the template and start the services:

```bash
cp .env.example .env
docker compose up -d --build
```

In PowerShell, the first command can be `Copy-Item .env.example .env`. The values in `.env.example` are only for development and evaluation; the `.env` file is excluded from Git.

- Web app: <http://localhost:3000>
- API and Swagger: <http://localhost:5000/swagger>
- SQL Server: `localhost:1433`

On startup, the API applies pending migrations and, if the database is empty, loads the catalogs and six sample claims. One of those claims is overdue. The data is fictitious.

To apply the migrations by hand, with `dotnet-ef` installed:

```bash
dotnet ef database update --project backend/src/Infrastructure/ClaimsApp.Infrastructure.csproj --startup-project backend/src/Api/ClaimsApp.Api.csproj
```

### Running each service separately

The backend's development configuration uses LocalDB. To use another SQL Server instance, set `ConnectionStrings:DefaultConnection` before starting the API.

```bash
cd backend
dotnet restore ClaimsApp.slnx
dotnet run --project src/Api/ClaimsApp.Api.csproj
```

In another terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

The API allows CORS requests from `http://localhost:3000` and `http://127.0.0.1:3000`. The frontend uses `NEXT_PUBLIC_API_URL` for requests made by the browser.

## Server data on the home page

The `/` page is a Server Component. While rendering, it calls `GET /api/claims/stats` and shows the total number of claims. I chose this so the home page includes something useful in its first response without exposing names, folios or emails. The request uses `cache: "no-store"` to avoid reusing an old count. In Docker, Next.js reaches the API through `INTERNAL_API_URL=http://backend:8080`; in local development it uses the public URL configured for the frontend. If the API does not respond, the rest of the home page still works.

## Admin access

In local development, the evaluation key is `reclamos-admin-secret-key-2026`. In Docker it is set with `ADMIN_API_KEY` in `.env`. The frontend sends it to the login endpoint, and the API returns a JWT that expires after 60 minutes by default. Admin requests use that token as `Authorization: Bearer`.

The key is shared: the JWT grants the `Admin` role but does not identify a person. The history records the test admin user as the author of each change. In Docker, `JWT_ISSUER`, `JWT_AUDIENCE`, `JWT_SECRET` and `JWT_EXPIRATION_MINUTES` are also read from `.env`. The sample keys and JWT secret must not be reused in a real deployment, which needs its own secrets and HTTPS.

## Tests and formatting

Backend, from the root:

```bash
dotnet test backend/ClaimsApp.slnx --verbosity normal
dotnet format backend/ClaimsApp.slnx --verify-no-changes
```

The backend has 74 automated tests. They cover validation, due date calculation, transitions, folios, tracking, authentication and HTTP authorization.

Frontend:

```bash
cd frontend
pnpm install
pnpm test
pnpm lint
pnpm format:check
pnpm build
```

The frontend has 33 tests in 7 suites. GitHub Actions runs the formatting, linting, test and build checks for both projects.

Folio generation is coordinated in SQL Server with `Serializable` transactions and `UPDLOCK, ROWLOCK` locks on `FolioSequences`. The service's unit tests mock the generator, so they check the application rules without needing a SQL Server instance.

## Assumptions

- The due date is counted in business days, Monday to Friday, with UTC dates. Public holidays are out of scope.
- Tracking a claim requires its folio and email; any mismatch returns the same `404` response.
- The change history is stored as insert-only records to keep it traceable.

## Decisions

1. **Folios under concurrency:** with a `MAX(Folio) + 1` query, two requests can get the same number. A `lock` inside the API would not coordinate several instances either. That is why I keep one counter per year in `FolioSequences` and increment it in SQL Server inside a `Serializable` transaction, with `UPDLOCK` and `ROWLOCK`; the unique index on `Claims.Folio` adds another layer of protection. `IDENTITY` would be global, and `SEQUENCE` would mean managing one sequence per year. The number is committed before the claim is inserted, so a later error can leave a number unused. The priority is that folios never repeat, not that there are no gaps.
2. **Server for the home page, client for interaction:** the `/` route calls `GET /api/claims/stats` as a Server Component and shows only the total. The server delivers that number with the page, without an extra request from the browser or exposing personal data. In Docker it uses `INTERNAL_API_URL`; browser requests use `NEXT_PUBLIC_API_URL`. The forms and the panel are Client Components because they need interactive state. The JWT is kept in memory and is lost on reload; the session is not persisted.
3. **Due date and transition rules in the domain:** I calculate the due date in UTC, counting Monday to Friday; holidays are left out, as the exercise allows. `IsOverdue` is derived from the status and the due date, instead of being stored and needing a job to update it. `ClaimStatusTransitionPolicy` holds the allowed transitions, including rejecting a claim straight from `Recibido` (received), and the service adds each change to the history.

I left out individual accounts for operators and the holiday calendar. With more time, I would link each change to the authenticated user and test concurrent claim creation against a real SQL Server instance. The unit tests check the application rules, but on their own they do not prove that the database locks work.

While working on this exercise, I looked into how `Serializable` transactions, the `UPDLOCK`/`ROWLOCK` hints and the yearly primary key work together in SQL Server. I also had to separate the API URL used by the browser from the one Next.js needs inside Docker. I learned that a test with mocked repositories does not prove how the system behaves under real concurrency; that takes an integration test against SQL Server.
