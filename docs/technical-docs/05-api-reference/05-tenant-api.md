---
title: "Tenant Management API"
description: "Tenant CRUD, hierarchy management, settings, and logo upload for multi-tenant operations."
category: "api-reference"
order: 5
last_updated: "2026-02-20"
lang: "en"
slug: "api-reference/tenant-api"
health_score: 60
health_grade: "Good"
---

# Tenant Management API

Tenant CRUD, hierarchy management, settings, and logo upload for multi-tenant operations.

The Tenant Management API provides full lifecycle management for tenants in the multi-tenant hierarchy. Parent tenants can manage their children, and each tenant has isolated settings, branding, and resource limits.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## Tenant CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | List all tenants visible to the current admin's scope, with pagination. | tenants.view | — |
| `GET` | `/api/v1/tenants/{id}` | Get full tenant details including settings, statistics, and hierarchy info. | tenants.view | — |
| `POST` | `/api/v1/tenants` | Create a new child tenant under the current admin's tenant. | tenants.create | — |
| `PUT` | `/api/v1/tenants/{id}` | Update tenant name, slug, and basic information. | tenants.update | — |
| `DELETE` | `/api/v1/tenants/{id}` | Soft-delete a tenant. Active admins and users are deactivated. | tenants.delete | — |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## Hierarchy & Statistics

Tenants form a tree hierarchy where parent tenants can see and manage their children. The hierarchy endpoint returns the full tree structure, while other endpoints provide tenant-specific statistics and resource listings.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Get the full tenant hierarchy tree from the current admin's scope. | tenants.view | — |
| `GET` | `/api/v1/tenants/{id}/children` | List direct children of a specific tenant. | tenants.view | — |
| `GET` | `/api/v1/tenants/my-children` | List the current admin's tenant's direct children. | Bearer Token | — |
| `GET` | `/api/v1/tenants/{id}/statistics` | Get statistics for a tenant (admin count, user count, storage usage). | tenants.view | — |
| `GET` | `/api/v1/tenants/{id}/admins` | List all admins belonging to a specific tenant. | tenants.view | — |
| `GET` | `/api/v1/tenants/{id}/roles` | List all roles belonging to a specific tenant. | tenants.view | — |
| `GET` | `/api/v1/tenants/{id}/permissions` | List all permissions available in a specific tenant's scope. | tenants.view | — |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## Tenant Settings

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Get the full settings object for a tenant. | tenants.view | — |
| `PUT` | `/api/v1/tenants/{id}/settings` | Update tenant settings (registration policy, language, limits, password policy). | tenants.update | — |
| `PUT` | `/api/v1/tenants/my-settings` | Update the current admin's own tenant settings (shortcut). | Bearer Token | — |
| `POST` | `/api/v1/tenants/{id}/logo` | Upload a tenant logo (max 5 MB, jpg/png/svg/webp). | tenants.update | — |

> [!NOTE]
> Tenant settings include password policies, registration controls, language defaults, and resource limits. Child tenants inherit parent settings by default but can override them.

---

## See Also

- [Admin Management API](../../technical-docs/05-api-reference)
- [Role & Permission API](../../technical-docs/05-api-reference)
- [Data Protection](../../technical-docs/04-security)

