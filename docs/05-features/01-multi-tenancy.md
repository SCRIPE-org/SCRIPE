# Multi-Tenancy

> **Source**: `TenantContextMiddleware.cs` (3KB), `TenantsController.cs` (large), `Tenant` entity (40 lines), `TenantSettings`, `TenantPermission`, `ITenantAwareEntity`, `ITenantHierarchyService`, `ITenantGuardianService`, `ITenantQuotaService`, `TenantHierarchyQueryExtensions`, `DataScopeService`, 51 total source files
> **Depth**: Entity hierarchy, middleware validation, query extensions, quota enforcement, permission scoping, settings management.

---

## Tenant Entity

```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; }             // Display name
    
    [Required] [MaxLength(50)]
    public string Code { get; set; }             // Unique short code e.g. "ACME"
    
    public Guid? ParentTenantId { get; set; }    // Self-referencing FK → hierarchy
    
    public int HierarchyLevel { get; set; }      // 0 = root, 1 = child, 2 = grandchild
    
    [MaxLength(1000)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    [MaxLength(500)]
    public string? Description { get; set; }
    
    [MaxLength(500)]
    public string? Address { get; set; }
    
    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual ICollection<Role> Roles { get; set; } = [];
    public virtual ICollection<AdminRole> AdminRoles { get; set; } = [];
    public virtual ICollection<TenantPermission> TenantPermissions { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

## Hierarchy System

```mermaid
graph TB
    ROOT[Root Tenant<br/>Level: 0<br/>Path: /root-id/]
    CHILD1[Branch A<br/>Level: 1<br/>Path: /root-id/branch-a/]
    CHILD2[Branch B<br/>Level: 1<br/>Path: /root-id/branch-b/]
    GRAND[Department<br/>Level: 2<br/>Path: /root-id/branch-a/dept/]
    
    ROOT --> CHILD1
    ROOT --> CHILD2
    CHILD1 --> GRAND
```

### Materialized Path Pattern

The `HierarchyPath` stores the full ancestor chain. This enables efficient queries:

```csharp
// TenantHierarchyQueryExtensions
// Find all descendants: WHERE HierarchyPath LIKE '/root-id/%'
// Find all ancestors: parse HierarchyPath, extract each GUID
// Count depth: split HierarchyPath by '/'
```

## Middleware (TenantContextMiddleware)

```mermaid
sequenceDiagram
    participant Client
    participant MW as TenantContextMiddleware
    participant JWT as JWT Claims
    participant DB as Database
    participant API as Controller

    Client->>MW: Request with JWT
    MW->>JWT: Extract TenantId claim
    
    alt Has TenantId
        MW->>DB: Validate tenant exists & active
        MW->>MW: Set TenantContext (scoped)
        MW->>API: Forward (all repos auto-filter by tenant)
    else No TenantId (System Admin)
        MW->>MW: Set TenantContext = null
        MW->>API: Forward (sees all tenants)
    end
```

## Data Isolation

Every repository query is automatically filtered:

```csharp
// BaseDbContext global query filter
modelBuilder.Entity<Admin>().HasQueryFilter(e => 
    e.TenantId == _currentTenantId || _currentTenantId == null);
```

System admins (no tenant) see everything. Tenant admins only see their own data.

## Supporting Services

| Service Interface | Purpose | Key Methods |
|-------------------|---------|-------------|
| `ITenantHierarchyService` | Navigate tenant tree | `GetDescendants`, `GetAncestors`, `GetPath` |
| `ITenantGuardianService` | Protection rules | `CanDelete`, `CanModify`, `ValidateTransfer` |
| `ITenantQuotaService` | Enforce limits | `CheckAdminQuota`, `CheckUserQuota` |
| `ITenantPasswordValidator` | Tenant-level password rules | `ValidateStrength` |

## Tenant Settings

Each tenant has configurable settings:

| Setting | Type | Purpose |
|---------|------|---------|
| `MaxAdmins` | int | Maximum admin count |
| `MaxUsers` | int | Maximum user count |
| `LogoPath` | string | Custom logo image |
| `PrimaryColor` | string | Theme color |
| `Subdomain` | string | White-label subdomain |

## NEXORA Commands & Queries

| Handler | Type | Description |
|---------|------|-------------|
| `CreateTenantCommandHandler` | Command | Create with hierarchy setup |
| `UpdateTenantCommandHandler` | Command | Update name, settings |
| `DeleteTenantCommandHandler` | Command | Soft-delete (cascade children check) |
| `UpdateTenantPermissionsCommandHandler` | Command | Set available permissions for tenant |
| `UploadTenantLogoCommandHandler` | Command | Image upload + storage |
| `GetTenantsQueryHandler` | Query | Paginated list |
| `GetTenantByIdQueryHandler` | Query | Single tenant detail |
| `GetTenantHierarchyQueryHandler` | Query | Full tree structure |
| `GetTenantChildrenQueryHandler` | Query | Direct children |
| `GetMyTenantAndChildrenQueryHandler` | Query | Current admin's tenant tree |
| `GetTenantPermissionsQueryHandler` | Query | Assigned permissions |
| `GetTenantStatsQueryHandler` | Query | Admin/user counts, hierarchy depth |
| `GetTenantSettingsQueryHandler` | Query | Tenant config |
| `UpdateTenantSettingsCommandHandler` | Command | Update settings |
| `UpdateMyTenantSettingsCommandHandler` | Command | Self-service settings update |
