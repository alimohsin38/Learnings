# Database Design

## Database engine

PostgreSQL is the primary transactional datastore. Prisma is used as the ORM layer to model the schema and support future migrations.

## Core entities

### Tenant

Represents a business account or storefront.

Fields:
- id
- name
- slug
- status
- createdAt
- updatedAt

### User

Represents a user belonging to a tenant.

Fields:
- id
- tenantId
- email
- fullName
- password
- isActive
- createdAt
- updatedAt

### Role

Represents a named permission collection within a tenant.

Fields:
- id
- tenantId
- name
- isSystem
- createdAt
- updatedAt

### UserRole

Junction table that maps users to roles.

### AuditLog

Tracks tenant-facing events for operational and compliance purposes.

Fields:
- id
- tenantId
- userId
- action
- entityType
- entityId
- details
- createdAt

## Multi-tenant rules

- All tenant-bound records should include `tenantId`.
- Global identities such as system admin users are separate from tenant users.
- Query patterns should always scope by tenant.
- Use row-level access and service-layer enforcement regardless of framework features.

## Future modules

The initial schema is intentionally minimal so the project can evolve into:

- inventory and stock tracking
- customers and loyalty programs
- orders and payments
- returns and refunds
- products and variants
- supplier and purchase orders
- reports and exports

## Migration workflow

1. Update the Prisma schema in `apps/api/prisma/schema.prisma`.
2. Run `pnpm db:generate`.
3. Run `pnpm db:push` for local development or `pnpm db:migrate` for named migrations.
