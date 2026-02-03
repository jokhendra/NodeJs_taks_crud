# Task Management System

Node.js (TypeScript) Task Management API with PostgreSQL, Keycloak authentication, Joi validation, and structured error handling.

## Requirements

- **Node.js** >= 20 (LTS recommended)
- **PostgreSQL** 14+ (or use Docker)
- **Keycloak** (for JWT auth and refresh tokens)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and set values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default `3000`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `KEYCLOAK_ISSUER_URL` | Keycloak realm issuer URL (e.g. `http://localhost:8080/realms/master`) |
| `KEYCLOAK_TOKEN_URL` | Keycloak token endpoint (e.g. `http://localhost:8080/realms/master/protocol/openid-connect/token`) |
| `KEYCLOAK_CLIENT_ID` | Keycloak client ID |
| `KEYCLOAK_CLIENT_SECRET` | Keycloak client secret |
| `KEYCLOAK_AUDIENCE` | JWT audience (e.g. `account`) |
| `EXPOSE_STACK_IN_ERROR` | Set to `true` only in dev to include stack in 500 responses |

### 3. Database

Create a PostgreSQL database, then run migrations:

**Development (creates and applies migration):**

```bash
npm run prisma:migrate
```

**Production (apply existing migrations only):**

```bash
npm run prisma:migrate:deploy
```

Generate Prisma Client after schema changes:

```bash
npm run prisma:generate
```

### 4. Keycloak configuration

**Option A – Keycloak in Docker (good for local/testing):**

```bash
docker compose up -d
```

Then create the client and test user in the admin UI. Full steps: [docs/KEYCLOAK-DOCKER.md](docs/KEYCLOAK-DOCKER.md).

**Option B – Existing Keycloak:**

1. Create a realm (or use `master`).
2. Create a client for this API (e.g. `task-management-api`) with:
   - Client authentication: ON
   - Valid redirect URIs and web origins as needed
   - Create a client secret and set `KEYCLOAK_CLIENT_SECRET`
3. Create realm roles: `task_viewer`, `task_editor`, `admin`.
4. Assign roles to users. For protected task endpoints:
   - List tasks: `task_viewer`, `task_editor`, or `admin`
   - Create/Update/Delete tasks: `task_editor` or `admin`
5. Set `KEYCLOAK_ISSUER_URL` to your realm issuer (e.g. `http://localhost:8080/realms/your-realm`).
6. Set `KEYCLOAK_AUDIENCE` to the audience your access tokens use (often `account` or the client id).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run with tsx watch (development) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled app (`node dist/index.js`) |
| `npm test` | Run Jest tests (health, auth, tasks, errors, **CRUD integration**) |
| `npm run test:watch` | Run Jest in watch mode |

**CRUD integration tests** (`tests/crud.integration.test.ts`) hit the real API and PostgreSQL. They use a test-only auth bypass (`NODE_ENV=test` + header `X-Test-Auth: true`) so Keycloak is not required. Ensure `DATABASE_URL` in `.env` points to a running database and migrations are applied (`npm run prisma:migrate:deploy` or `prisma:migrate`).
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Create and apply migrations (dev) |
| `npm run prisma:migrate:deploy` | Apply migrations (production) |
| `npm run prisma:studio` | Open Prisma Studio |

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/health` | Health check (DB connectivity) | No |
| POST | `/auth/refresh` | Exchange refresh token for new access token | No (body: `refresh_token`) |
| POST | `/tasks` | Create task | Bearer JWT (task_editor/admin) |
| GET | `/tasks` | List tasks (paginated) | Bearer JWT (task_viewer+) |
| PATCH | `/tasks/:id` | Update task | Bearer JWT (task_editor/admin) |
| DELETE | `/tasks/:id` | Delete task | Bearer JWT (task_editor/admin) |

### Task payloads

- **Create (POST /tasks):** `{ "title": "string", "description?": "string", "status?": "pending" | "in_progress" | "completed" }`
- **Update (PATCH /tasks/:id):** `{ "title?": "string", "status?": "pending" | "in_progress" | "completed" }` (at least one required)
- **List (GET /tasks):** Query `page` (default 1), `limit` (default 10, max 100). Response: `{ data, total, page, limit }`

### Error response format

All errors return JSON in this shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [{ "field": "title", "message": "..." }]
  },
  "requestId": "uuid"
}
```

Codes: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_ERROR`.

## Architecture

- [ARCHITECTURE.md](ARCHITECTURE.md) – High-level design, Keycloak RBAC, caching, and message queuing.
- [docs/SCALABILITY.md](docs/SCALABILITY.md) – **Can it handle millions of tasks and concurrent users?** What’s ready today and what to add (horizontal scaling, DB replicas, pooling, Redis, rate limiting).
