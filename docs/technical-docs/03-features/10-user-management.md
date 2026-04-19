---
title: "User Management"
description: "Complete admin/user lifecycle with 27 endpoints, bulk operations, impersonation, and protected admin rules."
category: "features"
order: 10
last_updated: "2026-02-20"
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
|---|---|---|---|---|
| `GET` | `/admins` | Paginated list (data-scope aware) | Public | `admins.view` |
| `GET` | `/admins/{id}` | Single admin detail | Public | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | Admins by specific tenant | Public | `admins.view` |
| `GET` | `/admins/my-tenant` | Admins in caller's tenant | Public | `admins.view` |
| `POST` | `/admins` | Create with explicit TenantId | Public | `admins.create` |
| `POST` | `/admins/my-tenant` | Create for caller's tenant (from JWT) | Public | `admins.create` |
| `PUT` | `/admins/{id}` | Update admin | Public | `admins.edit` |
| `DELETE` | `/admins/{id}` | Soft delete admin | Public | `admins.delete` |

## Account Operations

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `PUT` | `/admins/{id}/active` | Activate/deactivate | Public | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | Change own password | Public | `None` |
| `PUT` | `/admins/{id}/reset-password` | Super admin resets password | Public | `admins.edit` |

## Role Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/admins/{id}/roles` | Get assigned roles | Public | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | Assign single role | Public | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | Remove single role | Public | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | Nuke & Pave  replace all roles | Public | `admins.edit` |

## Bulk Operations

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/admins/bulk/activate` | Activate selected IDs | Public | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | Deactivate selected IDs | Public | `admins.edit` |
| `POST` | `/admins/bulk/delete` | Delete selected IDs | Public | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | Activate ALL matching filter | Public | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | Deactivate ALL matching filter | Public | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | Delete ALL matching filter | Public | `admins.delete` |

## Enterprise Operations

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/admins/{id}/impersonate` | Impersonate another admin | Public | `None` |
| `POST` | `/admins/{id}/transfer` | Move admin to different tenant | Public | `None` |
| `POST` | `/admins/{id}/transfer-protection` | Transfer 'protected' flag | Public | `None` |

## Protected Admin Rules

Each tenant has exactly one protected admin  the super admin who created the tenant. The protected flag prevents accidental deletion or deactivation of the tenant's primary administrator.

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Flow Description:**

- Protected Admin ➔ Cannot be Deleted
- Protected Admin ➔ Cannot be Deactivated
- Protected Admin ➔ Cannot be Transferred (unless by another protected)
- Protected Admin ➔ Owns Protected Super Admin Role
- Owns Protected Super Admin Role ➔ Gets All Tenant Permissions

```mermaid
graph TD
    pa["Protected Admin"]
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer["Cannot be Transferred (unless by another protected)"]
    sr["Owns Protected Super Admin Role"]
    all["Gets All Tenant Permissions"]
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

