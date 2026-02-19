# REST API Reference

> RESTful API with ~119 endpoints across 18 controllers, versioned, and consistently structured.

---

## API Design Principles

| Principle | Implementation |
|-----------|---------------|
| **RESTful** | Standard HTTP methods (GET, POST, PUT, DELETE) |
| **Versioned** | URL-segment versioning: `/api/v1/admins` |
| **Consistent errors** | All errors wrapped in `Result<T>` with error code + message |
| **Paginated** | List endpoints return `PagedResult<T>` with metadata |
| **Filterable** | Query parameters for search, sort, filter |
| **Authenticated** | JWT Bearer tokens via HttpOnly cookie |
| **CSRF Protected** | Mutating endpoints require `X-CSRF-Token` header |

## Base URL

```
Production:    https://api.nexora.com/api/v1/
Staging:       https://staging-api.nexora.com/api/v1/
Development:   https://localhost:5001/api/v1/
```

## Endpoint Catalog

### Authentication (14 endpoints)

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/auth/admin/login` | Open | Admin login with email/password |
| POST | `/auth/admin/register` | Open | Admin self-registration |
| POST | `/auth/admin/refresh` | Cookie | Rotate access + refresh tokens |
| POST | `/auth/admin/logout` | Auth | Invalidate tokens |
| GET | `/auth/admin/me` | Auth | Current admin profile |
| POST | `/auth/admin/otp/verify` | Auth | Verify OTP code |
| POST | `/auth/admin/impersonate/{id}` | Admin | Impersonate another admin |
| POST | `/auth/admin/stop-impersonation` | Admin | Return to own identity |
| POST | `/auth/user/login` | Open | User login |
| POST | `/auth/user/register` | Open | User registration |
| POST | `/auth/user/refresh` | Cookie | User token rotation |
| POST | `/auth/user/logout` | Auth | User logout |
| GET | `/auth/user/me` | Auth | Current user profile |
| POST | `/auth/user/otp/verify` | Auth | User OTP verification |

### Admin Management (27 endpoints)

| Method | Endpoint | Permission | Purpose |
|--------|----------|-----------|---------|
| GET | `/admins` | `admins.view` | List admins (paginated) |
| GET | `/admins/{id}` | `admins.view` | Admin detail |
| POST | `/admins` | `admins.create` | Create admin |
| PUT | `/admins/{id}` | `admins.edit` | Update admin |
| DELETE | `/admins/{id}` | `admins.delete` | Soft-delete admin |
| PUT | `/admins/{id}/active` | `admins.block` | Toggle block status |
| PUT | `/admins/{id}/roles/sync` | `admins.edit` | Replace all role assignments |
| POST | `/admins/bulk/activate` | `admins.block` | Bulk activate |
| POST | `/admins/bulk/deactivate` | `admins.block` | Bulk deactivate |
| POST | `/admins/bulk/delete` | `admins.delete` | Bulk delete |
| PUT | `/admins/{id}/transfer-tenant` | `admins.edit` | Move admin to another tenant |
| PUT | `/admins/{id}/transfer-protection` | System | Transfer super admin status |

### Roles & Permissions (10 endpoints)

| Method | Endpoint | Permission | Purpose |
|--------|----------|-----------|---------|
| GET | `/roles` | `roles.view` | List roles |
| GET | `/roles/{id}` | `roles.view` | Role detail |
| POST | `/roles` | `roles.create` | Create role |
| PUT | `/roles/{id}` | `roles.edit` | Update role |
| DELETE | `/roles/{id}` | `roles.delete` | Delete role |
| GET | `/roles/{id}/permissions` | `roles.view` | Role's permissions |
| PUT | `/roles/{id}/permissions` | `roles.assign` | Set permissions |
| PUT | `/roles/{id}/restricted-fields` | `roles.assign` | Set field restrictions |
| GET | `/permissions` | `roles.view` | All system permissions |
| GET | `/permissions/categories` | `roles.view` | Permissions by category |

## Response Formats

### Success Response

```json
{
  "isSuccess": true,
  "value": {
    "id": "550e8400-...",
    "name": "John Doe",
    "email": "john@acme.com"
  }
}
```

### Paginated Response

```json
{
  "isSuccess": true,
  "value": {
    "items": [...],
    "totalCount": 150,
    "pageSize": 10,
    "currentPage": 2,
    "totalPages": 15,
    "hasPrevious": true,
    "hasNext": true
  }
}
```

### Error Response

```json
{
  "isSuccess": false,
  "error": {
    "code": "ADMIN_EMAIL_DUPLICATE",
    "message": "An admin with this email already exists"
  }
}
```

## Rate Limiting

| Endpoint Group | Limit | Window |
|---------------|-------|--------|
| Authentication | 10 requests | 1 minute |
| All other endpoints | 100 requests | 1 minute |

Exceeded: `429 Too Many Requests` with `Retry-After` header.
