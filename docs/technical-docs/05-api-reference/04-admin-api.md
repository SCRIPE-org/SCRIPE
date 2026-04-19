---
title: "Admin Management API"
description: "Full CRUD, account actions, bulk operations, impersonation, and query parameters for admin user management."
category: "api-reference"
order: 4
last_updated: "2026-02-20"
lang: "en"
slug: "api-reference/admin-api"
health_score: 60
health_grade: "Good"
---

# Admin Management API

Full CRUD, account actions, bulk operations, impersonation, and query parameters for admin user management.

The Admin Management API provides full lifecycle management for admin accounts within a tenant. All endpoints require Bearer token authentication and appropriate permissions from the admins.* permission group.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## Admin CRUD Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | List admins with pagination, search, sorting, and role/status filters. | admins.view | — |
| `GET` | `/api/v1/admins/{id}` | Get a single admin by ID, including role details and last login. | admins.view | — |
| `POST` | `/api/v1/admins` | Create a new admin account with email, role, and tenant assignment. | admins.create | — |
| `PUT` | `/api/v1/admins/{id}` | Update an admin's name, phone, role, or active status. | admins.update | — |
| `DELETE` | `/api/v1/admins/{id}` | Soft-delete an admin. Can be restored from the recycle bin. | admins.delete | — |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## Account Actions

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Activate a deactivated admin account. | admins.update | — |
| `POST` | `/api/v1/admins/{id}/deactivate` | Deactivate an admin account (prevents login). | admins.update | — |
| `POST` | `/api/v1/admins/{id}/block` | Block an admin account (immediate lockout). | admins.update | — |
| `POST` | `/api/v1/admins/{id}/unblock` | Unblock a blocked admin account. | admins.update | — |
| `POST` | `/api/v1/admins/{id}/unlock` | Unlock a locked-out account (reset failed login attempts). | admins.update | — |
| `POST` | `/api/v1/admins/{id}/reset-password` | Force-reset an admin's password. Sends a new temporary password via email. | admins.update | — |

## Bulk Operations

Bulk operations accept either an array of specific IDs or a filter object that matches all records meeting criteria. The bulk-delete-all variant uses the current filter context to select records, with an optional excludeIds array to protect specific accounts.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Activate multiple admin accounts by ID list. | admins.update | — |
| `POST` | `/api/v1/admins/bulk-deactivate` | Deactivate multiple admin accounts by ID list. | admins.update | — |
| `POST` | `/api/v1/admins/bulk-delete` | Soft-delete multiple admins by ID list. | admins.delete | — |
| `POST` | `/api/v1/admins/bulk-delete-all` | Soft-delete all admins matching the current filter (with exclusions). | admins.delete | — |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## Impersonation

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Start impersonating another admin. Receive their JWT with your audit trail attached. | SuperAdmin only | — |
| `POST` | `/api/v1/admins/stop-impersonation` | Stop impersonation and return to your original admin session. | Impersonating admin | — |
| `POST` | `/api/v1/admins/{id}/transfer` | Transfer SuperAdmin role to another admin. You lose SuperAdmin privileges. | SuperAdmin only | — |
| `POST` | `/api/v1/admins/{id}/protect` | Toggle protection flag on an admin account (protected accounts cannot be deleted). | SuperAdmin only | — |

> [!WARNING]
> Impersonation is a powerful feature restricted to SuperAdmins. All actions performed during impersonation are logged with both the impersonator's and the target's identity. The impersonation session is time-limited and automatically ends after 1 hour.

## Query Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [Authentication API (Admin)](../../technical-docs/05-api-reference)
- [Role & Permission API](../../technical-docs/05-api-reference)
- [Tenant Management API](../../technical-docs/05-api-reference)

