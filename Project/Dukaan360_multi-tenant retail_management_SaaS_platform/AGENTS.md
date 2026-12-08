# Dukaan360 AGENTS.md

This file contains the permanent project instructions for Dukaan360. Follow it for all code changes, architecture work, testing, and documentation updates.

## 1. Project overview

Dukaan360 is a multi-tenant retail management SaaS platform for retail operations, sub-admin portfolio management, shop ownership/transfer workflows, subscriptions, accounting, inventory, and operational governance.

The project uses:
- Frontend: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Express.js, Node.js, TypeScript
- Database: PostgreSQL and Prisma
- Validation: Zod
- AuthZ: backend-enforced permissions and tenant scoping

Important constraints:
- Never use NestJS.
- Always use strict TypeScript.
- Keep business logic out of React components and Express controllers.
- Enforce permissions on the backend, not in the UI alone.
- Use Prisma transactions for financial operations.
- Use Decimal/NUMERIC for monetary values.
- Never fake payment success.
- Keep historical financial records immutable.
- Preserve all confirmed Dukaan360 business rules in future work.
- Update documentation whenever architecture or API contracts change.
- Never overwrite existing working code without inspection.

## 2. Required technology stack and standards

### Frontend
- Next.js App Router
- React + TypeScript
- Tailwind CSS
- shadcn/ui component patterns when adding UI
- Keep UI state and display concerns separate from domain logic
- Do not place business rules inside React components
- Prefer typed props and shared domain contracts

### Backend
- Express.js with Node.js and TypeScript
- Modular architecture: routes, controllers, services, repositories, middleware, validators, config
- Keep handlers thin; move business rules to services
- Repositories must encapsulate Prisma/PostgreSQL access
- Middleware must handle auth, tenant checks, permission checks, validation wrappers, and security
- Validation must use Zod in request validators or shared validation packages

### Data layer
- PostgreSQL as the source of truth
- Prisma as the ORM and schema layer
- Decimal/NUMERIC for all monetary fields
- Use transaction boundaries for financial postings, reversals, transfers, and settlement flows
- Preserve immutable accounting history and avoid overwriting audit records

### Security and access control
- Permissions must be enforced at the backend
- Tenant isolation must be enforced at the service and repository layers
- JWT claims and role checks must be evaluated server-side
- Validate all inbound payloads with Zod
- Do not trust client-side role or tenant data

## 3. Architectural rules

### Layering
The default project pattern is:
- routes/ -> HTTP route definitions only
- controllers/ -> orchestrate http request flow and delegate to services
- services/ -> implement business logic and orchestration
- repositories/ -> Prisma access and persistence logic
- middleware/ -> auth, tenant checks, permissions, validation, security, logging
- validators/ -> Zod schemas and validation helpers
- config/ -> environment configuration and clients

### Responsibilities
- Controllers handle request/response flow only.
- Services contain business rules.
- Repositories contain database access logic.
- Middleware enforces auth, permission, and request validation.
- React components render data and trigger actions; they do not implement business logic.

### Financial integrity rules
- Use Prisma transactions for all financial operations.
- Account postings must remain balanced.
- Do not mutate historical journal entries after confirmation.
- Reversal entries must be explicit and auditable.
- Monetary values must use Decimal/NUMERIC semantics rather than floating-point primitives.
- Never fake successful payment or settlement confirmation.

## 4. Repository structure

The monorepo is organized as follows:

- apps/web/ - Next.js frontend application
  - app/ - App Router pages and route-based UI
  - components/ - reusable UI building blocks
  - lib/ - front-end helpers and adapters
- apps/api/ - Express.js backend
  - src/routes/ - route declarations
  - src/controllers/ - controllers
  - src/services/ - business logic
  - src/repositories/ - database access
  - src/middleware/ - auth, tenant, permissions, validation, error handling
  - src/validators/ - Zod schema validation
  - src/config/ - environment config and clients
  - prisma/ - Prisma schema and migrations
- packages/types/ - shared domain types
- packages/validation/ - shared validation helpers and Zod schemas
- packages/permissions/ - shared role and permission constants

## 5. Coding conventions

- Use strict TypeScript everywhere.
- Prefer explicit types over `any`.
- Write small, composable functions with clear names.
- Avoid circular dependencies.
- Keep files focused on one responsibility.
- Keep business logic in services and repositories, not in controllers.
- Prefer typed domain models and shared package contracts over ad hoc strings.
- Do not create mock business behavior that masquerades as production data.
- Any demo or placeholder content must be clearly labeled as DEMO.
- Use descriptive commit-level and code-level naming; avoid vague or misleading names.

## 6. Required business rules to preserve

These rules are part of the confirmed Dukaan360 business model and must remain intact when implementing or changing features.

### Roles
- Supported roles: SUPER_ADMIN, SUB_ADMIN, SHOP_OWNER, SHOP_EMPLOYEE.
- Permissions must be checked server-side for every protected route and protected action.
- Sub-admin accounts are free and should not be treated as paid subscription accounts.

### Registration rules
- Registration requests must support both shopkeeper and sub-admin applicants.
- Duplicate applicant registration checks must prevent duplicate submissions for the same email and mobile combination.
- Required identity, GST, and document verification fields must be respected.
- Registration status transitions must remain auditable.
- Pending registrations must be reviewable by the appropriate admin actor.
- Approved registrations may trigger onboarding flows such as trial, ownership assignment, or account creation.

### Ownership and portfolio rules
- Shops may be owned by the Super Admin, a sub-admin, or a shop owner as appropriate to the workflow.
- Ownership transfers must preserve legal, GST, and historical records.
- Ownership changes must be auditable.
- Platform ownership is not automatically treated as a full legal transfer; transfer logic must preserve auditability and legal context.

### Trial and subscription rules
- Trials are part of onboarding and must be explicit and auditable.
- A two-month trial may be initiated after approval as per the project rules.
- Trial periods are non-commissionable.
- Commission accrual must only happen for eligible paid subscription months.
- Paid subscription months are the basis for commission eligibility.
- Payment success must be confirmed by real verification, not by client-side or mock success signals.
- Subscription expiry, grace periods, and unpaid states must be handled as first-class lifecycle states.

### Commission rules
- Default commission: ₹100 per eligible paid subscription month per shop.
- Commission should not be paid during trial periods.
- Commission should not be paid for unpaid, expired, refunded, or chargebacked periods.
- Commission accrual should be protected from duplicates using a deterministic duplicate key or equivalent guard.
- Commission payouts must be auditable and subject to safe approval flows.
- All approved payouts must remain traceable back to the eligible subscription/owner context.

### Shop transfer rules
- All transfers require Super Admin approval.
- Payment must be initiated and verified before final reassignment.
- Payment idempotency keys must prevent duplicate processing.
- A transfer must be atomic from the perspective of assignment, audit trail, and commission eligibility updates.
- Legal ownership, GST context, and historical records must remain protected and auditable.
- Transfer requests and payment attempts must be recorded with timeline and audit entries.

### Accounting and inventory rules
- Use double-entry accounting semantics for balanced journals.
- Journal entries and financial-year records must remain consistent and auditable.
- Financial-year logic must follow the Indian FY convention: April 1 to March 31.
- Locked financial years must reject new posting activity.
- Inventory movements must be represented as ledger-style operational records with explicit movement types.
- Customer and supplier ledgers must remain traceable to financial transactions.
- Financial reporting (trial balance, P&L, balance sheet, cash flow) must be based on real journal data, not mock values.

### Audit and compliance rules
- Audit logs must capture sensitive changes and operational events.
- Historical financial records must be immutable.
- Every high-risk action must emit an audit trail entry.
- Role and permission changes, approval changes, subscription lifecycle changes, transfer approvals, and financial entries must be logged.
- Audit logs and financial records must not be overwritten or silently replaced.

## 7. Testing requirements

- Write tests for critical business logic before or alongside production changes.
- Cover key rules such as registration validation, subscription lifecycle, commission eligibility, transfer approval, and accounting balancing.
- Prefer real behavior tests over mock-only assertions.
- Do not add test-only methods to production code.
- Tests must validate actual business behaviors, not UI implementation details.

## 8. Documentation requirements

- Update documentation when architecture changes, APIs change, or business rules are clarified.
- Keep README, ARCHITECTURE.md, DATABASE_DESIGN.md, API_DOCUMENTATION.md, and SECURITY.md aligned with real implementation.
- Document any major workflow change, permission change, or financial rule adjustment.
- Do not leave stale or contradictory project instructions in documentation.

## 9. Demo data and safety rules

- Clearly identify demo data with DEMO labels in both UI and data objects.
- Demo data must never be used as if it were actual business information in production workflows.
- Do not treat placeholder records as live tenant data.
- Prefer explicit seed data markers and safe default demo-only content over hidden fake values.

## 10. Working safely with an existing codebase

- Never overwrite existing working code without inspection.
- Read the relevant files before changing behavior.
- Preserve established patterns unless there is a clear root-cause need to update them.
- If unsure, inspect the service, repository, validator, or middleware layer before editing a route or controller.
- Keep changes minimal, targeted, and consistent with the existing architecture.

## 11. Expected outcome

All contributors should work toward a secure, multi-tenant, operationally auditable, financial-data-safe Dukaan360 implementation that preserves the project’s confirmed business rules and follows the structured Express + Prisma + PostgreSQL architecture described above.

This file is the source of truth for project-wide instructions. When a conflict exists between this file and a code comment or older doc, follow this file and then review the relevant code before changing behavior.
