# Claims Desk frontend

A Next.js 16 application with App Router, React, TypeScript and Tailwind CSS. It uses the real backend API to register, look up and manage claims. The interface is in Spanish.

## Routes and flows

- `/`: home page with links to each flow and the total number of claims.
- `/reclamos`: validated form; once submitted, it shows the folio and due date returned by the API.
- `/seguimiento`: lookup by folio and email, with the current status and the history in chronological order.
- `/admin`: login with the configured key, paginated list with a status filter, and claim updates.

The HTTP client is separate, in `src/services/claimsApi.ts`. It reads the API errors, including `ProblemDetails`, so the forms can show them next to the right fields. Components show loading, error and empty states; submit buttons are disabled while a request is in progress.

## Data fetched on the server

The `/` page is a Server Component and calls `GET /api/claims/stats` while rendering. I chose to show the total because it gives public context without exposing personal data. The count arrives in the initial HTML, and `cache: "no-store"` avoids reusing an old number between requests. If the API is not available, the home page keeps its content and shows its message without the number.

In Docker, the page reaches the API through the internal network with `INTERNAL_API_URL=http://backend:8080`. In local development it uses `NEXT_PUBLIC_API_URL`, which also sets the URL for requests made by the browser.

## Local setup

Requirements: Node.js 24 and pnpm 10. The API must be available at `http://localhost:5000/api`.

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>. The API URL can be changed in `.env.local`, based on `.env.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Do not put the admin key in a `NEXT_PUBLIC_*` variable. It is entered at `/admin` and sent once to `POST /api/admin/auth/login` in the `X-Api-Key` header. The API returns a temporary JWT, which the client keeps in memory and sends as `Authorization: Bearer`. After reloading the page, the admin has to log in again. For the evaluation key and how to configure it, see the README in the root folder.

## Commands

```bash
pnpm test         # Runs the Vitest tests
pnpm test:watch   # Runs Vitest in watch mode
pnpm lint         # Checks the code with ESLint
pnpm format:check # Checks the formatting with Prettier
pnpm format       # Applies the Prettier formatting
pnpm build        # Builds the application for production
pnpm start        # Serves the production build
```

The suite has 33 tests in 7 files. It covers utilities, the API client, state components, forms, tracking and the admin panel.
