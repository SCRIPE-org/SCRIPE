---
title: "User Groups"
description: "Group-based role and restriction assignment with tenant scoping, member management, and additive merge at login."
category: "features"
order: 14
last_updated: "2026-02-21"
lang: "en"
slug: "features/user-groups"
health_score: 90
health_grade: "Excellent"
---

# User Groups

Group-based role and restriction assignment with tenant scoping, member management, and additive merge at login.

User Groups provide a scalable way to assign roles and field-level restrictions to large numbers of administrators. Instead of assigning roles individually to each admin, you create a group, add roles and restrictions to it, then add admins as members. All members automatically inherit the group's roles and restrictions on their next login.

## Architecture

Each UserGroup belongs to a single tenant and contains three collections: Members (AdminUserGroup junction), Roles (UserGroupRole), and Restrictions (UserGroupRestriction). The group inherits from AuditableEntity for soft-delete support and implements ITenantAwareEntity for automatic tenant scoping.

**User Group Hierarchy**

```mermaid
graph TD
    tenant["Tenant"]
    group["UserGroup"]
    members["Members (Admins)"]
    roles["Assigned Roles"]
    restrictions["Field Restrictions"]
    jwt["JWT Claims"]
    tenant -->|"owns"| group
    group -->|"AdminUserGroup"| members
    group -->|"UserGroupRole"| roles
    group -->|"UserGroupRestriction"| restrictions
    members -->|"inherits"| jwt
    roles -->|"merge"| jwt
    restrictions -->|"merge"| jwt
```

## Domain Model

The User Groups feature adds 4 entities to the Identity domain. UserGroup is the aggregate root. AdminUserGroup is the many-to-many junction between Admin and UserGroup. UserGroupRole assigns a role to all group members. UserGroupRestriction defines per-permission field restrictions.

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| UserGroup | Named container for batch assignments | NameEn, NameAr, Code, TenantId, IsActive, Description |
| AdminUserGroup | Many-to-many junction (Admin ↔ Group) | AdminId, UserGroupId, JoinedAt |
| UserGroupRole | Assigns a Role to a Group | UserGroupId, RoleId |
| UserGroupRestriction | Field-level restriction per permission | UserGroupId, PermissionCode, RestrictedFieldsJson |

<!-- UserGroup.cs — Domain Entity -->
<!-- highlight lines: 1, 12, 13, 17, 18, 19, 20 -->
```csharp
public class UserGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    [Required, MaxLength(200)]
    public string NameEn { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? NameAr { get; set; }

    [Required, MaxLength(100)]
    public string Code { get; set; } = string.Empty;

    public Guid TenantId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<AdminUserGroup> Members { get; set; } = [];
    public virtual ICollection<UserGroupRole> Roles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> Restrictions { get; set; } = [];
}
```

## How It Works at Login

When an admin logs in, the AdminSecurityService loads their direct roles AND all groups they belong to. For each group, it collects the group's roles and restrictions. The final set of permissions is the UNION of direct roles and all group-inherited roles. Restrictions are merged additively — if any source restricts a field, it is restricted in the effective claim set.

**Login → Group Resolution → JWT**

```mermaid
graph LR
    login["Admin Login"]
    direct["Direct Roles"]
    groups["Group Roles + Restrictions"]
    merge["Union/Merge"]
    cache["Cache Prime"]
    jwt["JWT Token"]
    login -->|"AdminRoles"| direct
    login -->|"AdminUserGroups"| groups
    direct --> merge
    groups --> merge
    merge -->|"Effective perms"| cache
    cache --> jwt
```

> [!NOTE]
> Group roles and restrictions are additive — they can only EXPAND an admin's effective restrictions, never remove direct role assignments. This matches the 'deny wins' security principle.

## Member Management

Adding members is idempotent — posting an admin ID that is already a member silently succeeds. Removing a member removes the junction record; the admin retains all directly-assigned roles. The member list is queryable with admin metadata (name, email, status).

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## Role Assignment

Group roles use a nuke-and-pave pattern (PUT replaces all). This ensures the database always matches the UI state. Each role must belong to the same tenant as the group. Roles assigned via groups appear alongside directly-assigned roles in the admin's effective permission set.

## Field Restrictions

Group restrictions follow the same model as role-level RestrictedFields. Each restriction targets a specific permission code and lists the fields to hide. At login, the system takes the UNION of all restricted fields across direct roles and all group memberships — if any source restricts 'salary', it's restricted regardless of other assignments.

<!-- UserGroupRestriction Example -->
<!-- highlight lines: 3, 4, 11 -->
```json
// Group "Finance Team" restriction for "admins.view" permission
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "["salary", "bankAccount", "ssn"]"
}

// At login, these fields are merged with direct role restrictions:
// Direct:   ["salary"]
// Group 1:  ["salary", "bankAccount", "ssn"]
// Group 2:  ["nationalId"]
// Effective: ["salary", "bankAccount", "ssn", "nationalId"]  ← UNION
```

## Cascade Operations

User Groups support massive bulk operations and cascading soft-deletes. When a UserGroup is deactivated or deleted, an administrator can optionally trigger a cascade operation to also deactivate or soft-delete all Administrators exclusively belonging to that group.

**Cascade Delete Logic with Root Immunity**

```mermaid
graph TD
    trigger["Bulk Delete (Cascade = true)"]
    soft_del_group{{"Soft Delete Selected UserGroups"}}
    find_admins(["Retrieve Assigned Admins"])
    is_protected(["Check: IsProtected Admin?"])
    immune(["Skip (Root Admin Immune)"])
    soft_del_admin["Soft Delete Admin"]
    trigger --> soft_del_group
    soft_del_group --> find_admins
    find_admins --> is_protected
    is_protected -->|"Yes (System Root)"| immune
    is_protected -->|"No (Cascades)"| soft_del_admin
```

> [!NOTE]
> Cascade operations automatically skip Protected Admins (like the tenant creator). This ensures that a massive group deletion cannot accidentally wipe out the tenant's primary recovery account.

## API Endpoints (12)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | [Paginated list (SuperAdmin: all tenants)] | user_groups.view | — |
| `GET` | `/api/v1/usergroups/myTenantGroups` | [Groups for current user's tenant] | user_groups.view | — |
| `GET` | `/api/v1/usergroups/{id}` | [Full detail with members, roles, restrictions] | user_groups.view | — |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | [Groups for a specific tenant] | user_groups.view | — |
| `POST` | `/api/v1/usergroups` | [Create group (specify tenant)] | user_groups.create | — |
| `POST` | `/api/v1/usergroups/createForMyTenant` | [Create group for JWT tenant] | user_groups.create | — |
| `PUT` | `/api/v1/usergroups/{id}` | [Update group metadata] | user_groups.update | — |
| `DELETE` | `/api/v1/usergroups/{id}` | [Soft-delete group] | user_groups.delete | — |
| `POST` | `/api/v1/usergroups/bulk/activate` | [Bulk activate groups (supports Cascade Admins)] | user_groups.update | — |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | [Bulk deactivate groups (supports Cascade Admins)] | user_groups.update | — |
| `POST` | `/api/v1/usergroups/bulk/delete` | [Bulk soft-delete groups (supports Cascade Admins)] | user_groups.delete | — |
| `POST` | `/api/v1/usergroups/{id}/members` | [Add members (idempotent)] | user_groups.update | — |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | [Remove member] | user_groups.update | — |
| `PUT` | `/api/v1/usergroups/{id}/roles` | [Set roles (nuke-and-pave)] | user_groups.update | — |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | [Set restrictions (nuke-and-pave)] | user_groups.update | — |

## Frontend Module

The frontend module follows the standard NEXORA module structure with domain, data, and presentation layers. The list page uses GenericCrudView for standard CRUD operations. The detail page provides 3 tabs for managing members, roles, and restrictions independently.

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> User Groups are tenant-scoped. SuperAdmins see all groups across tenants. Tenant admins can only manage groups within their own tenant. All mutations are audited and require the user_groups.* permission set.

---

## See Also

- [Roles & Permissions](../../technical-docs/03-features)
- [Multi-Tenancy](../../technical-docs/03-features)
- [User Management](../../technical-docs/03-features)

