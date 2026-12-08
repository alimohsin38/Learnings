# Dukaan360 Architecture

## Monorepo layout

- `apps/web` – Next.js App Router frontend
- `apps/api` – Express.js TypeScript backend
- `packages/types` – shared domain contracts
- `packages/validation` – Zod validation schemas
- `packages/permissions` – RBAC and permission helpers

## Frontend architecture

The frontend is built with Next.js App Router and Tailwind CSS. It is structured around feature-first folders and shared UI primitives. The initial shell includes a dashboard landing page, app layout, and a clean interface ready for the future modules.

## Backend architecture

The backend uses Express.js with TypeScript and follows a layered design:

- `routes` handle HTTP routing only.
- `controllers` orchestrate request flow and delegate to services.
- `services` hold business logic.
- `repositories` encapsulate database access.
- `validators` validate request payloads with Zod.
- `middleware` handles logging, security, errors, and future auth/tenant checks.
- `config` loads environment variables and service clients.

This keeps controller code thin and makes the codebase easier to scale.

## Data flow

1. HTTP request enters the Express app.
2. Route handles the request.
3. Controller validates the request context and calls a service.
4. Service executes business rules.
5. Repository talks to Prisma/PostgreSQL.
6. Results are normalized and returned as a JSON API response.

## Multi-tenant considerations

- All tenant-scoped records are keyed by `tenantId`.
- APIs should enforce tenant isolation at middleware/service level.
- Roles and permissions are evaluated per tenant context.
- Shared resources are separated by tenant to reduce blast radius.

## Background processing and real-time features

- Redis is used as a cache and message broker foundation.
- BullMQ will host asynchronous jobs for imports, exports, notifications, and sync tasks.
- Socket.IO will power real-time dashboards and operational events.
- S3-compatible object storage will be used for invoices, media, and docs.
