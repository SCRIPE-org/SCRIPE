---
title: "API Reference"
description: "Complete REST API documentation with endpoints, request/response examples, authentication, and rate limiting."
category: "api-reference"
order: 1
last_updated: "2026-02-19"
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
|---|---|---|---|---|
| `POST` | `/auth/login` | Authenticate user with email/password | Public | `None` |
| `POST` | `/auth/refresh` | Refresh access token using refresh token | Public | `None` |
| `POST` | `/auth/logout` | Invalidate refresh token and end session | Public | `None` |
| `POST` | `/auth/verify-2fa` | Verify two-factor authentication OTP | Public | `None` |
| `POST` | `/auth/forgot-password` | Send password reset email | Public | `None` |
| `POST` | `/auth/reset-password` | Reset password with token | Public | `None` |
| `GET` | `/auth/me` | Get current authenticated user | Public | `None` |

## Admin Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/admin` | List admins with pagination/search | Public | `None` |
| `POST` | `/admin` | Create a new admin user | Public | `None` |
| `GET` | `/admin/{id}` | Get admin by ID with roles | Public | `None` |
| `PUT` | `/admin/{id}` | Update admin details | Public | `None` |
| `DELETE` | `/admin/{id}` | Soft-delete admin | Public | `None` |
| `PUT` | `/admin/{id}/block` | Block/unblock admin account | Public | `None` |
| `POST` | `/admin/{id}/impersonate` | Impersonate admin user | Public | `None` |

## User Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/users` | List users (tenant-scoped) | Public | `None` |
| `POST` | `/users` | Create user | Public | `None` |
| `GET` | `/users/{id}` | Get user details | Public | `None` |
| `PUT` | `/users/{id}` | Update user | Public | `None` |
| `DELETE` | `/users/{id}` | Soft-delete user | Public | `None` |
| `PUT` | `/users/{id}/block` | Block/unblock user | Public | `None` |
| `PUT` | `/users/{id}/avatar` | Upload user avatar | Public | `None` |

## Role & Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/roles` | List roles (tenant-scoped) | Public | `None` |
| `POST` | `/roles` | Create custom role | Public | `None` |
| `GET` | `/roles/{id}` | Get role with permissions | Public | `None` |
| `PUT` | `/roles/{id}` | Update role | Public | `None` |
| `PUT` | `/roles/{id}/permissions` | Assign permissions to role | Public | `None` |
| `DELETE` | `/roles/{id}` | Delete role | Public | `None` |

## Tenant Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/tenants` | List tenants | Public | `None` |
| `POST` | `/tenants` | Create tenant | Public | `None` |
| `GET` | `/tenants/{id}` | Get tenant details + settings | Public | `None` |
| `PUT` | `/tenants/{id}` | Update tenant | Public | `None` |
| `PUT` | `/tenants/{id}/logo` | Upload tenant logo | Public | `None` |
| `PUT` | `/tenants/{id}/settings` | Update tenant settings | Public | `None` |

## Other Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/dashboard/stats` | Dashboard KPI statistics | Public | `None` |
| `GET` | `/dashboard/charts` | Chart data (users over time) | Public | `None` |
| `GET` | `/audit` | Search audit logs | Public | `None` |
| `GET` | `/audit/export` | Export audit logs (CSV/PDF) | Public | `None` |
| `GET` | `/menus` | Get menu tree | Public | `None` |
| `POST` | `/menus` | Create menu item | Public | `None` |
| `PUT` | `/menus/reorder` | Reorder menu items | Public | `None` |
| `GET` | `/notifications` | List notifications | Public | `None` |
| `PUT` | `/notifications/{id}/read` | Mark notification read | Public | `None` |
| `GET` | `/recycle-bin` | List soft-deleted items | Public | `None` |
| `PUT` | `/recycle-bin/{id}/restore` | Restore deleted item | Public | `None` |
| `GET` | `/health` | Health check (liveness) | Public | `None` |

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

