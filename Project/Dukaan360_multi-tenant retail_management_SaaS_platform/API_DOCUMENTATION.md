# API Documentation

## Base URL

- Local development: `http://localhost:4000/api`
- Frontend dev server: `http://localhost:4321`

## Health endpoints

### GET /api/health

Returns the current API health status.

Example response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "api",
    "timestamp": "2026-11-16T00:00:00.000Z",
    "uptime": 123.45
  }
}
```

## Tenant endpoints

### GET /api/tenants

Returns a list of tenants.

### POST /api/tenants

Creates a new tenant.

Request body:

```json
{
  "name": "Northwind Retail",
  "slug": "northwind-retail",
  "status": "ACTIVE"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Northwind Retail",
    "slug": "northwind-retail",
    "status": "ACTIVE"
  },
  "message": "Tenant created successfully"
}
```

## API conventions

- JSON responses use `success`, `data`, and optional `message`.
- Validation failures return a `400` response with the error message.
- Not found routes return `404` responses.
- Server errors return `500` responses.

## Future endpoints

The foundation is staged for modules such as:

- authentication and user sessions
- role and permission management
- products and inventory
- customers and orders
- invoicing and payments
- uploads and asset management
- reports and exports
