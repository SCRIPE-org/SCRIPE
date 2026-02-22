# User Groups System

> **Source**: `UserGroupsController.cs`, `UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction` entities
> **Depth**: Group-based role assignment, additive field restrictions, tenant-scoped groups, bulk admin cascading operations.

---

## Architectural Overview

The User Groups System provides an enterprise-grade abstraction layer for batch-assigning roles and field-level restrictions to admins. Instead of micromanaging permissions for every individual admin, tenant owners can group admins logically (e.g., "HR Managers", "Support Tier 1", "Finance Team") and assign roles directly to the group.

```mermaid
graph TB
    ADMIN[Admin] -->|Belongs to| AUG[AdminUserGroup]
    AUG --> UG[UserGroup]
    
    UG -->|Assigned| UGR[UserGroupRoles]
    UG -->|Assigned| UGRE[UserGroupRestrictions]
    
    UGR --> ROLE[Roles]
    ROLE --> RP[RolePermissions]
    RP --> PERM[Permissions]
    
    UGRE -->|Additive JSON| FR[Field Restrictions]
```

## Core Concepts & Capabilities

The system is designed to handle complex organizational structures while eliminating repetitive administrative overhead.

### 1. Unified Authentication Resolution
When an Admin logs in or their JWT token is minted, the `AdminSecurityService` automatically compiles a unified profile:
- **Direct Roles**: Roles explicitly assigned to the Admin.
- **Inherited Roles**: Roles inherited through active User Group memberships.
The system automatically deduplicates roles, meaning if an Admin has the "Auditor" role directly and also inherits it from the "Finance" group, the system processes it seamlessly as a single role.

### 2. Additive Field-Level Restrictions
Field restrictions define exactly which data fields an Admin is **prohibited** from seeing (e.g., hiding `salary` in an Employee API response). 
When an Admin belongs to multiple groups, or has direct role restrictions, the User Group System merges them using an **Additive Union** approach:
- **Group A Restriction:** `["salary"]`
- **Group B Restriction:** `["ssn"]`
- **Resulting Projection:** The Admin will NOT see `salary` OR `ssn`.

### 3. Strict Tenant Scoping and Data Isolation
User Groups are inherently bound to the Tenant in which they are created. 
- A group created by `Tenant A` cannot contain admins from `Tenant B`.
- Roles assigned to the group must be available within that specific tenant's permission pool.
- Global System Admins can create System-level groups (`TenantId = null`) to manage global administrators.

### 4. Idempotent State Management
Adding an admin to a group they already belong to, or removing them from a group they aren't part of, is handled with strict idempotency at the database level. Transactional integrity ensures no duplicate records or foreign key violations occur even under high concurrency.

## Advanced Cascade Operations

The User Groups System features deep integration with the application's bulk action and recycle bin mechanisms. When modifying a group, the platform offers true cascading options.

### Cascade Deletion
When a User Group is deleted, the administrator can choose to cascade the deletion to its members:
- **Standard Delete**: The group is soft-deleted, and all admin memberships (`AdminUserGroup` junction) are hard-deleted. Admins remain untouched. 
  - *Fallback Safety*: If an admin loses their last group and has no direct roles, the system automatically assigns them the `SYSTEM_DEFAULT` role to prevent total lockout.
- **Cascade Delete**: The group is soft-deleted, and **every admin** inside that group is also soft-deleted. The platform actively protects the root `superadmin` account (`IsProtected = true`) from being swept up in a cascade, ensuring system integrity.

### Cascade Status Toggles
Administrators can activate or deactivate groups.
- Deactivating a group immediately voids the inherited roles for all members during their next JWT refresh.
- Selecting **Cascade Deactivate** will effectively deactivate the group AND suspend every user account within that group instantly.

## Controllers & Endpoints

The implementation is housed in the `UserGroupsController` with comprehensive validation pipelines.

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/api/v1/UserGroups` | `user_groups.view` | List groups (paginated, tenant-scoped) |
| GET | `/api/v1/UserGroups/myTenantGroups` | `user_groups.view` | Quick access to current user's tenant groups |
| GET | `/api/v1/UserGroups/{id}` | `user_groups.view` | Group details, roles, members, and restrictions |
| POST | `/api/v1/UserGroups` | `user_groups.create` | Create a new user group |
| PUT | `/api/v1/UserGroups/{id}` | `user_groups.update` | Update group metadata (name, description) |
| DELETE | `/api/v1/UserGroups/{id}` | `user_groups.delete` | Delete group (supports optional cascade) |
| POST | `/api/v1/UserGroups/{id}/members` | `user_groups.update` | Add admins to the group |
| DELETE | `/api/v1/UserGroups/{id}/members/{adminId}` | `user_groups.update` | Remove a specific admin from the group |
| PUT | `/api/v1/UserGroups/{id}/roles` | `user_groups.update` | Set the complete list of roles for the group |
| PUT | `/api/v1/UserGroups/{id}/restrictions` | `user_groups.update` | Set field-level restrictions |
| POST | `/api/v1/UserGroups/bulk/activate` | `user_groups.update` | Bulk activate multiple groups with cascading |
| POST | `/api/v1/UserGroups/bulk/deactivate` | `user_groups.update` | Bulk deactivate multiple groups with cascading |
| POST | `/api/v1/UserGroups/bulk/delete` | `user_groups.delete` | Bulk soft-delete groups with cascading |

## ⚡ Performance & Caching Strategy

The system is optimized for zero-latency authorization resolution at runtime. 
Instead of querying the database on every authenticated request to resolve a user's group memberships and restrictions, NEXORA uses an upfront **JWT Compilation Strategy**.

1. **Login Phase**: During login or token refresh, the `AdminSecurityService` performs a single, highly optimized SQL query (utilizing eager loading) to fetch all direct roles, group roles, and restrictions.
2. **Merge & Flatten**: The system flattens the graph. It performs the intersection of restrictions and the union of roles in memory.
3. **Payload Construction**: The final effective permission set and serialized JSON restrictions are minted directly into the JWT claims payload.
4. **Runtime Resolution**: When a user accesses an endpoint, the `RequirePermission` attribute and `FieldProjectionMiddleware` parse the JWT claims entirely in memory. **Zero database hits are made for authorization.**

## 🛡️ Security & Edge Cases

The User Groups feature is fortified with multiple layers of logical protection:

| Security Vector | Mitigation Strategy | Resulting Protection |
|-----------------|---------------------|----------------------|
| **Tenant Boundary Leak** | Root Entity inherits `ITenantAwareEntity`. Global EF Query Filters applied. | A tenant admin cannot assign roles from another tenant or group admins from another tenant. Cross-tenant leakage is cryptographically impossible. |
| **Cascade Deletion of Root** | System checks `IsProtected` flag during bulk cascade operations. | The Tenant Owner (Root) admin is immune to bulk cascading deletes from malicious or accidental User Group purges. |
| **Cyclic/Stale JWTs** | Removing a user from a group revokes the Refresh Token session family. | If an admin is removed from the "Finance" group, their current access token expires in max 15 minutes, and their refresh token is instantly invalidated natively. |
| **Permission Escalation** | `user_groups.update` requires exact permission presence. | An admin cannot create a group and assign a Role to it that they themselves do not possess, preventing lateral privilege escalation. |

## 📦 API Payload Anatomy

Understanding the exact data structure exchanged during Group creation illustrates the power of the feature.

### Creation Payload (Nuke-and-Pave Pattern)
When creating or updating a group, the frontend sends the *entire* desired state. The backend uses a specialized Entity Framework synchronization algorithm to add/remove differences, ensuring exact state matching.

```json
{
  "nameEn": "Global Supervisors",
  "nameAr": "المشرفين العامين",
  "code": "GLB_SUP",
  "description": "Supervisors with global view access, but restricted from financial data.",
  "isActive": true,
  "roleIds": [
    "3fa85f64-5717-4562-b3fc-2c963f66afa6", 
    "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d"
  ],
  "restrictions": [
    {
      "permissionCode": "financial.view",
      "restrictedFields": ["salary", "bankDetails", "taxId"]
    }
  ]
}
```

## 🏆 Administration Best Practices

To get the most out of NEXORA's User Group architecture, adhere to the following principles:

1. **Favor Small, Purpose-Built Groups**: Avoid monolithic groups like "All Staff". Instead, use atomic groups like "Blog Writers", "Order Viewers", and "Support Agents". Because an admin can belong to infinite groups, composability is better than monoliths.
2. **Use Additive Restrictions Tactically**: Apply restrictions only where necessary. If 90% of the company shouldn't see Salaries, create a "General Staff" group with `["salary"]` restricted, rather than manually restricting it on 50 different individual roles.
3. **Audit Group Changes**: Every change to a User Group generates a granular Audit Trail. Monitor changes to Group `RoleIds` via the real-time SignalR `/hangfire` or Audit dashboard to detect anomalous permission assignments.
