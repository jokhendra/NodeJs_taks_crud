# Task Management System – Architecture Design

This document describes how to design the application for high traffic, high availability, and scalability, with PostgreSQL, Keycloak RBAC, caching, and message queuing.

---

## 1. Architecture Overview

```
                    [Users / Clients]
                            |
                    [Load Balancer]
                            |
        +-------------------+-------------------+
        |                   |                   |
   [API Node 1]       [API Node 2]        [API Node N]
        |                   |                   |
        +-------------------+-------------------+
                            |
        +-------------------+-------------------+
        |                   |                   |
   [Keycloak]          [Redis Cache]      [Message Queue]
   (Auth/RBAC)         (Tasks, Sessions)  (e.g. Bull/Redis or RabbitMQ)
        |                   |                   |
        +-------------------+-------------------+
                            |
                    [PostgreSQL]
                  (Primary + Read Replicas)
                            |
                    [Background Workers]
                  (consume queue for async jobs)
```

- **Clients** hit a **load balancer**, which forwards to multiple **API nodes**.
- **Keycloak** issues and validates JWTs; the API validates access tokens (JWKS) and exchanges refresh tokens via Keycloak’s token endpoint.
- **Redis** is used for caching (e.g. frequently accessed tasks) and optionally for session or rate-limiting data.
- A **message queue** (Redis-backed like Bull/BullMQ or RabbitMQ) is used for background job processing.
- **PostgreSQL** is the primary store; read replicas can be used for scaling reads.
- **Background workers** consume the queue for notifications, reports, analytics, etc.

---

## 2. Database Design (PostgreSQL)

- **Schema:** A single `tasks` table with: `id` (UUID, PK), `title`, `description`, `status` (enum: pending, in_progress, completed), `created_at`, `updated_at`.
- **Indexes:** On `status` and `created_at` for list/filter queries; when adding multi-tenancy, add a composite index on `(user_id, status)`.
- **Scaling reads:** Use read replicas; send read-only queries (e.g. list tasks, get by ID) to replicas and writes to the primary. This can be done via connection string routing or Prisma’s multi-datasource support.
- **High availability:** Run PostgreSQL in a managed offering (e.g. AWS RDS, Azure PostgreSQL) with multi-AZ and automated failover. Use connection pooling (PgBouncer or Prisma’s pooling) to handle many concurrent connections.

---

## 3. API Scalability

- **Stateless API:** No in-memory session state; all auth state is in the JWT. This allows horizontal scaling behind a load balancer (e.g. AWS ALB, Nginx).
- **Pagination:** GET /tasks is always paginated (default 10 per page, configurable max limit) to avoid large responses and high memory/DB load.
- **Rate limiting:** Apply rate limiting (per IP or per user) at the load balancer or in the app to protect the API and database.

---

## 4. Authentication and RBAC (Keycloak)

- **Keycloak** is the identity provider. The API validates JWT access tokens (signature, issuer, audience, expiry) using Keycloak’s JWKS endpoint. Refresh tokens are exchanged via Keycloak’s token endpoint.
- **Access token:** Required in `Authorization: Bearer <token>` for protected routes. The API validates header format (e.g. with Joi) and then verifies the JWT with Keycloak’s JWKS. Missing, malformed, or invalid/expired tokens result in 401 with a consistent error body.
- **Refresh token:** POST /auth/refresh accepts a body with `refresh_token`, validated with Joi. The API calls Keycloak’s token endpoint to exchange it for a new access token (and optionally refresh token). Invalid or expired refresh tokens result in 401.
- **RBAC:** Realm roles (e.g. `task_viewer`, `task_editor`, `admin`) are mapped to operations:
  - List tasks: `task_viewer`, `task_editor`, or `admin`
  - Create/Update/Delete tasks: `task_editor` or `admin`
- After JWT verification, the decoded payload (e.g. `realm_access.roles`) is attached to the request (e.g. `req.user`); middleware checks roles and returns 403 with a consistent body when the role is insufficient.

---

## 5. Caching (Frequently Accessed Tasks)

- **Technology:** Redis.
- **What to cache:** Individual task by ID (e.g. key `task:{id}`) and optionally the first page of the list (e.g. `tasks:list:page:1:limit:10`) with a short TTL.
- **Strategy:** Read-through: on GET task by ID (if exposed), check Redis first; on miss, read from DB and set the cache with a TTL (e.g. 60–300 seconds). On create/update/delete, invalidate `task:{id}` and any relevant list cache keys.
- **Invalidation:** On any write that affects a task or the list, delete the corresponding cache keys so the next read is consistent.

---

## 6. Message Queuing (Background Task Processing)

- **Use cases:** Sending notifications, generating reports, syncing to analytics, or any heavy work that should not block the API.
- **Technology:** Redis-backed queue (e.g. Bull/BullMQ) or RabbitMQ. Redis is simpler when already used for cache; RabbitMQ can provide stronger guarantees and more complex routing.
- **Flow:** The API publishes a message (e.g. “task created”, “task completed”) to a queue with a minimal payload (e.g. task ID). Worker processes consume the queue and load full data from the DB if needed.
- **Reliability:** Use retries with backoff and a dead-letter queue for failed jobs; design for at-least-once or exactly-once semantics as required by the use case.

---

## 7. Logging and Monitoring

- **Logging:** Structured JSON logs (e.g. Pino). Each request has a `requestId` (UUID). Log at request start (method, path, requestId, optional userId) and at response (requestId, statusCode, durationMs). In the central error middleware, log all errors with requestId, statusCode, error code, message; include stack only in non-production or in a secure log sink. Never log full tokens. Use levels: info (request/response), warn (4xx), error (5xx). Send logs to a central store (e.g. ELK, Loki, or cloud logging) for troubleshooting and metrics.
- **Monitoring:** Expose GET /health for the load balancer and orchestrator (e.g. Kubernetes). Add metrics (e.g. Prometheus): request count, latency histograms, error rate, DB connection pool usage. Optionally add distributed tracing (e.g. OpenTelemetry) for request flow across API, DB, cache, and queue.
