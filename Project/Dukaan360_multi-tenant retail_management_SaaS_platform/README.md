# Dukaan360

Dukaan360 is a multi-tenant retail management SaaS platform built with a monorepo architecture using Next.js, Express, TypeScript, PostgreSQL, Prisma, Redis, and BullMQ.

## Monorepo structure

- `apps/web` – Next.js frontend with App Router and Tailwind CSS
- `apps/api` – Express.js backend with TypeScript, REST APIs, Prisma, and background workers
- `packages/types` – shared domain types
- `packages/validation` – shared Zod schemas and validators
- `packages/permissions` – shared permission constants and helpers

## Quick start

1. Install dependencies:
   pnpm install
2. Start the API:
   pnpm dev:api
3. Start the web app:
   pnpm dev:web

The frontend runs at http://localhost:4321 and the API runs at http://localhost:4000.

## Additional docs

- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md)
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- [SECURITY.md](SECURITY.md)
