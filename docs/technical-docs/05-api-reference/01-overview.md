---
title: "API Reference"
description: "Complete REST API documentation with endpoints, request/response examples, authentication, and rate limiting."
category: "api-reference"
order: 1
last_updated: "2026-02-19"
lang: "en"
slug: "api-reference/overview"
health_score: 60
health_grade: "Good"
---

# API Reference

Complete REST API documentation with endpoints, request/response examples, authentication, and rate limiting.

The NEXORA API is a RESTful JSON API. All endpoints use JWT Bearer-token authentication (unless marked public), standard HTTP status codes, and a consistent envelope response format. Swagger UI is available at /swagger for interactive testing.

## Base Information

| Property | Value |
| --- | --- |
| Base URL | https://localhost:5001/api/v1 |
| API Versioning | URL path versioning (/api/v1/) |
| Content Type | application/json |
| Authentication | Bearer JWT token in Authorization header |
| Rate Limiting | 100 requests/minute per IP |
| Swagger UI | https://localhost:5001/swagger |

## Authentication Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/auth/login` | [Authenticate user with email/password] | None | — |
| `POST` | `/auth/refresh` | [Refresh access token using refresh token] | Refresh Token | — |
| `POST` | `/auth/logout` | [Invalidate refresh token and end session] | Bearer | — |
| `POST` | `/auth/verify-2fa` | [Verify two-factor authentication OTP] | Partial | — |
| `POST` | `/auth/forgot-password` | [Send password reset email] | None | — |
| `POST` | `/auth/reset-password` | [Reset password with token] | None | — |
| `GET` | `/auth/me` | [Get current authenticated user] | Bearer | — |

## Admin Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admin` | [List admins with pagination/search] | admin.read | — |
| `POST` | `/admin` | [Create a new admin user] | admin.create | — |
| `GET` | `/admin/{id}` | [Get admin by ID with roles] | admin.read | — |
| `PUT` | `/admin/{id}` | [Update admin details] | admin.update | — |
| `DELETE` | `/admin/{id}` | [Soft-delete admin] | admin.delete | — |
| `PUT` | `/admin/{id}/block` | [Block/unblock admin account] | admin.block | — |
| `POST` | `/admin/{id}/impersonate` | [Impersonate admin user] | admin.impersonate | — |

## User Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/users` | [List users (tenant-scoped)] | users.read | — |
| `POST` | `/users` | [Create user] | users.create | — |
| `GET` | `/users/{id}` | [Get user details] | users.read | — |
| `PUT` | `/users/{id}` | [Update user] | users.update | — |
| `DELETE` | `/users/{id}` | [Soft-delete user] | users.delete | — |
| `PUT` | `/users/{id}/block` | [Block/unblock user] | users.block | — |
| `PUT` | `/users/{id}/avatar` | [Upload user avatar] | users.update | — |

## Role & Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/roles` | [List roles (tenant-scoped)] | roles.read | — |
| `POST` | `/roles` | [Create custom role] | roles.create | — |
| `GET` | `/roles/{id}` | [Get role with permissions] | roles.read | — |
| `PUT` | `/roles/{id}` | [Update role] | roles.update | — |
| `PUT` | `/roles/{id}/permissions` | [Assign permissions to role] | roles.assign | — |
| `DELETE` | `/roles/{id}` | [Delete role] | roles.delete | — |

## Tenant Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/tenants` | [List tenants] | tenants.read | — |
| `POST` | `/tenants` | [Create tenant] | tenants.create | — |
| `GET` | `/tenants/{id}` | [Get tenant details + settings] | tenants.read | — |
| `PUT` | `/tenants/{id}` | [Update tenant] | tenants.update | — |
| `PUT` | `/tenants/{id}/logo` | [Upload tenant logo] | tenants.update | — |
| `PUT` | `/tenants/{id}/settings` | [Update tenant settings] | tenants.settings | — |

## Other Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/dashboard/stats` | [Dashboard KPI statistics] | dashboard.stats | — |
| `GET` | `/dashboard/charts` | [Chart data (users over time)] | dashboard.charts | — |
| `GET` | `/audit` | [Search audit logs] | audit.read | — |
| `GET` | `/audit/export` | [Export audit logs (CSV/PDF)] | audit.export | — |
| `GET` | `/menus` | [Get menu tree] | menus.read | — |
| `POST` | `/menus` | [Create menu item] | menus.create | — |
| `PUT` | `/menus/reorder` | [Reorder menu items] | menus.reorder | — |
| `GET` | `/notifications` | [List notifications] | Bearer | — |
| `PUT` | `/notifications/{id}/read` | [Mark notification read] | Bearer | — |
| `GET` | `/recycle-bin` | [List soft-deleted items] | recycleBin.read | — |
| `PUT` | `/recycle-bin/{id}/restore` | [Restore deleted item] | recycleBin.restore | — |
| `GET` | `/health` | [Health check (liveness)] | None | — |

## Response Format

#### Success Response

```json
{
  "isSuccess": true,
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Operation completed successfully",
  "statusCode": 200
}
```

#### Error Response

```json
{
  "isSuccess": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already taken" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ],
  "statusCode": 400
}
```

#### Paginated Response

```json
{
  "isSuccess": true,
  "data": {
    "items": [...],
    "totalCount": 250,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 25,
    "hasPreviousPage": false,
    "hasNextPage": true
  },
  "statusCode": 200
}
```

> [!TIP]
> All API endpoints are also documented in the built-in Swagger UI at /swagger. You can authorize with a JWT token and try requests interactively.

---

## See Also

- [Authentication](../../technical-docs/03-features)
- [Data Flow](../../technical-docs/02-architecture)

