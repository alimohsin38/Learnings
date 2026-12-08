# Security Design

## Core security principles

- Prefer explicit permission checks over implicit access.
- Enforce tenant isolation in every service and repository boundary.
- Validate every inbound payload using Zod.
- Use secure secrets from environment variables only.
- Ensure audit logs are emitted for sensitive changes.

## Infrastructure protections

- Express uses Helmet to set security headers.
- CORS is enabled with explicit origin configuration in production.
- Input validation is performed with Zod.
- Redis and PostgreSQL credentials stay in `.env` files or secret management systems.

## Authentication and authorization

The project will use JWT-based authentication with tenant-aware RBAC. The foundation includes shared permission constants and role maps so access control is centralized and reusable.

Planned controls:

- tenant-scoped JWT claims
- token expiration and refresh-token rotation
- role-based access checks per route and service
- rate limiting for public endpoints
- audit logging for create, update, delete, and export actions

## Storage security

S3-compatible storage should be configured with least-privilege credentials and bucket-level policies. Public access must remain disabled unless explicitly required.

## Production hardening checklist

- run behind a reverse proxy
- enable TLS termination and HSTS
- configure Redis persistence and backups
- restrict database network access
- rotate secrets periodically
- set up monitoring and alerting for failed auth attempts
