---
title: "User Management"
description: "Complete admin/user lifecycle with 27 endpoints, bulk operations, impersonation, and protected admin rules."
category: "features"
order: 10
last_updated: "2026-02-20"
lang: "en"
slug: "features/user-management"
health_score: 75
health_grade: "Good"
---

# User Management

Complete admin/user lifecycle with 27 endpoints, bulk operations, impersonation, and protected admin rules.

## Admin vs User Model

NEXORA separates admins and users as distinct entities. Admins manage the platform and have full RBAC with assigned roles. Users are end-users of the tenant's application with limited, self-service capabilities.

| Aspect | Admin | User |
| --- | --- | --- |
| Entity | Admin (extends AuditableEntity) | User (extends AuditableEntity) |
| Auth Prefix | /api/auth/admin/* | /api/auth/user/* |
| Permissions | Full RBAC, assigned roles | Limited, self-service |
| Can Manage Others | Yes (CRUD admins/users) | No |
| Tenant Scoped | Yes | Yes |
| Has Roles | Yes (many-to-many AdminRole) | No |
| Protected Flag | IsProtected on super admin | No |
| Controller | AdminsController (27 endpoints) | UsersController |

## AdminsController  CRUD Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins` | [Paginated list (data-scope aware)] | JWT | `admins.view` |
| `GET` | `/admins/{id}` | [Single admin detail] | JWT | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | [Admins by specific tenant] | JWT | `admins.view` |
| `GET` | `/admins/my-tenant` | [Admins in caller's tenant] | JWT | `admins.view` |
| `POST` | `/admins` | [Create with explicit TenantId] | JWT | `admins.create` |
| `POST` | `/admins/my-tenant` | [Create for caller's tenant (from JWT)] | JWT | `admins.create` |
| `PUT` | `/admins/{id}` | [Update admin] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}` | [Soft delete admin] | JWT | `admins.delete` |

## Account Operations

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/admins/{id}/active` | [Activate/deactivate] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | [Change own password] | JWT (Self only) | — |
| `PUT` | `/admins/{id}/reset-password` | [Super admin resets password] | JWT | `admins.edit` |

## Role Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins/{id}/roles` | [Get assigned roles] | JWT | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | [Assign single role] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | [Remove single role] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | [Nuke & Pave  replace all roles] | JWT | `admins.edit` |

## Bulk Operations

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/bulk/activate` | [Activate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | [Deactivate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete` | [Delete selected IDs] | JWT | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | [Activate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | [Deactivate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | [Delete ALL matching filter] | JWT | `admins.delete` |

## Enterprise Operations

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/{id}/impersonate` | [Impersonate another admin] | Super admin | — |
| `POST` | `/admins/{id}/transfer` | [Move admin to different tenant] | Super admin | — |
| `POST` | `/admins/{id}/transfer-protection` | [Transfer 'protected' flag] | Super admin | — |

## Protected Admin Rules

Each tenant has exactly one protected admin  the super admin who created the tenant. The protected flag prevents accidental deletion or deactivation of the tenant's primary administrator.

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Protected Admin Rules**

```mermaid
graph TD
    pa(["Protected Admin"])
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer{{"Cannot be Transferred (unless by another protected)"}}
    sr(["Owns Protected Super Admin Role"])
    all(["Gets All Tenant Permissions"])
    pa --> del
    pa --> deact
    pa --> xfer
    pa --> sr
    sr --> all
```

## Nuke & Pave Pattern

<!-- AdminsController.cs -->
```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction  no partial states
}
```

> [!TIP]
> Use Nuke & Pave (PUT /admins/{id}/roles/sync) instead of individual add/remove when assigning roles from a UI checklist. It eliminates race conditions and ensures the database always matches the UI state exactly.

---

## See Also

- [Roles & Permissions](../../technical-docs/03-features)
- [Recycle Bin](../../technical-docs/03-features)

