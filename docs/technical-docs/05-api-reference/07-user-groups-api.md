---
title: "User Groups API"
description: "Manage large fleets of administrators via unified User Groups. Supports bulk operations, cascading deletions, and additive role assignments."
category: "api-reference"
order: 7
last_updated: "2026-02-22"
lang: "en"
slug: "api-reference/user-groups-api"
health_score: 60
health_grade: "Good"
---

# User Groups API

Manage large fleets of administrators via unified User Groups. Supports bulk operations, cascading deletions, and additive role assignments.

The User Groups API manages bulk collections of roles and field restrictions assigned to administrators. Removing a group, restricting a permission, or cascading a deletion updates all attached administrators instantly at their next token refresh.

## User Groups CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Retrieve a paginated list of all User Groups. SuperAdmins see global groups; Tenant Admins see only their tenant's. | user_groups.view | — |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Quick-fetch essential group data for the authenticated user's active tenant (optimized for dropdowns). | user_groups.view | — |
| `GET` | `/api/v1/usergroups/{id}` | Fetch massive detail for a specific User Group, including all active members, roles, and JSON field restrictions. | user_groups.view | — |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | SuperAdmin only. Fetch groups filtered directly by a specific TenantId. | user_groups.view | — |
| `POST` | `/api/v1/usergroups` | Create a new User Group, strictly validating that the provided RoleIds exist and belong to the target Tenant. | user_groups.create | — |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Create a new User Group automatically mapped to the JWT's TenantId context. | user_groups.create | — |
| `PUT` | `/api/v1/usergroups/{id}` | Update core group metadata (Name, Description, Status) and perform a full nuke-and-pave synchronization of RoleIds. | user_groups.update | — |
| `DELETE` | `/api/v1/usergroups/{id}` | Soft-delete a User Group (AdminUserGroup relations are automatically orphaned). | user_groups.delete | — |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## Group Members

Manage the administrators assigned to a specific User Group.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | Append one or more AdminIds to the group. This operation is idempotent. | user_groups.update | — |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Sever the link between an Admin and the Group. Does not affect the Admin's directly assigned roles. | user_groups.update | — |

## Group Roles & Restrictions

Manage the exact role payloads and field-level serialization blocks inherited by the group's members.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Perform a destructive, nuke-and-pave synchronization of all RoleIds assigned to the Group. | user_groups.update | — |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Perform a destructive, nuke-and-pave synchronization of all JSON field restrictions for the Group. | user_groups.update | — |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## Bulk & Cascade Operations

Execute massive operational commands across thousands of records simultaneously, optionally cascading the effects down to the associated member administrators.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | Bulk set IsActive=true for multiple User Groups. Options to cascade activation to members. | user_groups.update | — |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Bulk set IsActive=false for multiple User Groups. Options to cascade deactivation to members. | user_groups.update | — |
| `POST` | `/api/v1/usergroups/bulk/delete` | Bulk soft-delete multiple User Groups. Options to cascade soft-delete to members. | user_groups.delete | — |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Cascade operations securely skip Protected Admins. If you attempt to cascade a delete onto the Tenant Owner, the group is deleted, but the Owner is completely spared.

---

## See Also

- [Role & Permission API](../../technical-docs/05-api-reference)
- [Admin Management API](../../technical-docs/05-api-reference)

