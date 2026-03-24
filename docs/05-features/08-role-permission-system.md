# Role & Permission System

> **Source**: `RolesController.cs` (13KB), `PermissionsController.cs` (3KB), `Role`, `Permission`, `RolePermission`, `TenantPermission`, `AdminRole` entities, `FieldRestriction` system
> **Depth**: Permission categories, IsPermissionLocked, tenant-scoped roles, IsTenantSuperAdmin, restricted field projection.

---

## Permission Architecture

```mermaid
graph TB
    PERM[Permission<br/>Global, system-seeded] --> TP[TenantPermission<br/>Which permissions per tenant]
    PERM --> RP[RolePermission<br/>Which permissions per role]
    RP --> ROLE[Role<br/>Tenant-scoped]
    ROLE --> AR[AdminRole<br/>Which admins have which roles]
    AR --> ADMIN[Admin]
    
    RP --> |RestrictedFields JSON| FR[Field Restrictions<br/>Per-role field projection]
```

## Permission Categories

Permissions follow the `{resource}.{action}` convention:

```
Admins                        Roles                       Tenants
├── admins.view               ├── roles.view              ├── tenants.view
├── admins.create             ├── roles.create            ├── tenants.create
├── admins.edit               ├── roles.edit              ├── tenants.edit
├── admins.delete             ├── roles.delete            ├── tenants.delete
└── admins.block              └── roles.assign            └── tenants.settings

Menus                         Audit                       Dashboard
├── menus.view                ├── audit.view              ├── dashboard.view
├── menus.create              └── audit.export            └── dashboard.export
├── menus.edit
└── menus.delete

Emails                        Webhooks                    Settings
├── emails.view               ├── webhooks.view           ├── settings.view
├── emails.create             ├── webhooks.create         └── settings.edit
└── emails.send               └── webhooks.delete

Templates                     Recycle Bin                 Downloads
├── templates.view            ├── recycle-bin.view        └── downloads.export
├── templates.create          ├── recycle-bin.restore
├── templates.edit            └── recycle-bin.purge
└── templates.delete
```

## TenantPermission — Permission Scoping

Controls which permissions are **available** in a tenant:

```
System Permissions: [admins.view, admins.create, ..., webhooks.delete] (~40 total)

Tenant "Starter" Permissions:    [admins.view, roles.view, ...] (20 granted)
Tenant "Enterprise" Permissions: [all 40] (all granted)
```

When a tenant admin creates a role, they can only assign permissions that exist in `TenantPermission`.

## IsPermissionLocked

When a permission is assigned to a role with `IsLocked = true`:
- It **cannot** be removed from the role via the UI or API
- Used for the super admin role's core permissions
- Ensures protected admins always retain essential access

## Super Admin Detection Chain

```
Admin.IsProtected = true
    └── Assigned to Role.IsProtected = true
        └── Role has ALL TenantPermissions with IsLocked = true
```

## Field Restriction (Projection)

Roles can restrict which fields are visible in API responses:

```csharp
// RolePermission entity
public string? RestrictedFields { get; set; } // JSON: ["salary", "ssn", "bankAccount"]
```

When an admin views data, the `FieldProjectionService` removes restricted fields from the response:

```json
// Admin with "admins.view" + restrictedFields: ["email", "phone"]
{
  "id": "abc-123",
  "name": "John Doe",
  "email": null,     // ← Projected out
  "phone": null      // ← Projected out
}
```

## RolesController Endpoints (8 Endpoints)

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/roles` | `roles.view` | List roles (paginated, tenant-scoped) |
| GET | `/roles/{id}` | `roles.view` | Role detail with permissions |
| POST | `/roles` | `roles.create` | Create role |
| PUT | `/roles/{id}` | `roles.edit` | Update role |
| DELETE | `/roles/{id}` | `roles.delete` | Delete role (non-protected only) |
| GET | `/roles/{id}/permissions` | `roles.view` | Get role's assigned permissions |
| PUT | `/roles/{id}/permissions` | `roles.assign` | Assign permissions to role |
| PUT | `/roles/{id}/restricted-fields` | `roles.assign` | Set field restrictions per permission |
