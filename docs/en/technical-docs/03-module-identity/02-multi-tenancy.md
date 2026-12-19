# Multi-Tenancy

Row-level data isolation, hierarchical tenants, per-tenant settings, branding, and scoping architecture.

SCRIPE supports full multi-tenancy with row-level data isolation using EF Core's global query filters. Every entity with a TenantId column is automatically filtered based on the current user's tenant, ensuring complete data separation between tenants.

## Architecture

Row-level data isolation is achieved dynamically via EF Core Global Query Filters. The base DB context dynamically builds query filters that restrict access to the current tenant (`CurrentTenantId`) or platform-wide records (`TenantId == null`). Rather than capturing a static value during compilation, EF Core dynamically evaluates the active tenant's context on each database query execution.

<!-- BaseDbContext.cs (EF Core Global Filters) -->
```csharp
protected void ApplyTenantFilters(ModelBuilder modelBuilder)
{
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        var tenantIdProperty = entityType.FindProperty("TenantId");
        var tenantIdClrType = tenantIdProperty?.ClrType;

        if (tenantIdClrType == typeof(Guid) || tenantIdClrType == typeof(Guid?))
        {
            var method = typeof(BaseDbContext)
                .GetMethod(
                    nameof(ApplyTenantFilterForEntity),
                    System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance
                )!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(this, new object[] { modelBuilder, tenantIdClrType });
        }
    }
}

private void ApplyTenantFilterForEntity<TEntity>(ModelBuilder modelBuilder, Type tenantIdClrType)
    where TEntity : class
{
    var parameter = Expression.Parameter(typeof(TEntity), "e");
    var tenantId = CreateTenantIdExpression(parameter, tenantIdClrType);
    var currentTenantId = Expression.Property(
        Expression.Constant(this),
        typeof(BaseDbContext).GetProperty(
            nameof(CurrentTenantId),
            System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic
        )!
    );

    // e.TenantId == null || e.TenantId == this.CurrentTenantId
    var tenantFilterBody = Expression.OrElse(
        Expression.Equal(tenantId, Expression.Constant(null, typeof(Guid?))),
        Expression.Equal(tenantId, currentTenantId)
    );

    var entityBuilder = modelBuilder.Entity<TEntity>();

    foreach (var existingFilter in entityBuilder.Metadata.GetDeclaredQueryFilters())
    {
        var existingExpression = existingFilter.Expression;
        if (existingExpression is null) continue;

        var existingBody = new ParameterReplaceVisitor(
            existingExpression.Parameters[0],
            parameter
        ).Visit(existingExpression.Body)!;

        tenantFilterBody = Expression.AndAlso(existingBody, tenantFilterBody);
    }

    entityBuilder.HasQueryFilter(
        Expression.Lambda<Func<TEntity, bool>>(tenantFilterBody, parameter)
    );
}
```

**Multi-Tenant Data Isolation & Context Resolution**

```mermaid
graph TD
    req["Incoming Request"]
    context(["X-Tenant-Context Header?"])
    perm{{"Verify tenants.drill_down Permission"}}
    decrypt(["AES Decrypt & Overwrite CurrentTenantId"])
    jwt(["Extract TenantId from JWT Claims"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @CurrentTenantId OR TenantId IS NULL"])
    req --> context
    context -->|"Header Present"| perm
    perm -->|"Permitted"| decrypt
    context -->|"Header Absent"| jwt
    jwt --> filter
    decrypt --> filter
    filter --> db
```

System administrators do not bypass tenant data boundaries implicitly. Bypassing requires a drill-down action where the client app attaches the encrypted tenant ID in the `X-Tenant-Context` header. The middleware firewall intercepts the request, checks for the `tenants.drill_down` permission, decrypts the header using AES, and overrides the active tenant ID context for the duration of the request.

<!-- CurrentUserService.cs (Admin Drill-Down Scoping) -->
```csharp
public Guid? ContextTenantId
{
    get
    {
        if (!HasPermission("tenants.drill_down")) return null;

        var header = _httpContextAccessor.HttpContext?.Request.Headers["X-Tenant-Context"];
        var contextTenantStr = header?.ToString();
        if (string.IsNullOrEmpty(contextTenantStr)) return null;

        var decryptedId = _idEncryptionService.TryDecrypt(contextTenantStr) ?? Guid.Empty;
        return decryptedId != Guid.Empty ? decryptedId : null;
    }
}

public Guid? TenantId => ContextTenantId.HasValue ? ContextTenantId.Value : _claimTenantId;
```

<!-- TenantContextMiddleware.cs (Middleware Firewall) -->
```csharp
var tenantContextHeader = context.Request.Headers["X-Tenant-Context"].FirstOrDefault();
if (!string.IsNullOrEmpty(tenantContextHeader))
{
    if (!currentUser.HasPermission("tenants.drill_down"))
    {
        context.Response.StatusCode = 403;
        await context.Response.WriteAsJsonAsync(new {
            error = "TENANT_CONTEXT_FORBIDDEN",
            message = "You do not have permission to switch tenant context. Missing: tenants.drill_down"
        });
        return;
    }
}
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Tenant Hierarchy

Tenants form a tree structure via ParentTenantId. Each tenant has a HierarchyLevel (depth counter) and HierarchyPath (materialized path like /root/company/branch/). This enables organizational structures with parent companies, branches, and departments.

<!-- Tenant.cs Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK -> tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

Instead of relying on database-specific recursive CTE queries, SCRIPE scaffolds tenant hierarchy on child tenant creation by concatenating materialized paths (`HierarchyPath`) like `/{grandparent-id}/{parent-id}/`. Ancestry checks and descendants sub-tree queries are executed in constant time using indexed starts-with/contains string checks, which translate into highly performant SQL `LIKE` queries.

<!-- TenantHierarchyService.cs (Constant-Time Queries) -->
```csharp
// Descendant Verification (StartsWith path matching utilizes indexes)
public async Task<bool> IsDescendantOrSameAsync(Guid parentTenantId, Guid targetTenantId, CancellationToken ct = default)
{
    if (parentTenantId == targetTenantId) return true;

    var targetPath = await GetHierarchyPathAsync(targetTenantId, ct);
    if (string.IsNullOrEmpty(targetPath)) return false;

    return targetPath.Contains($"/{parentTenantId}/");
}

// Sub-tree Retrieval using StartsWith (LIKE 'path%')
public async Task<IReadOnlyList<Guid>> GetDescendantIdsAsync(Guid parentTenantId, CancellationToken ct = default)
{
    var parentPath = await GetHierarchyPathAsync(parentTenantId, ct);
    if (string.IsNullOrEmpty(parentPath)) return Array.Empty<Guid>();

    var descendants = await _tenantRepository.GetDescendantsAsync(parentPath, ct);
    return descendants.Select(t => t.Id).ToList();
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Tenant Features

### shield Data Isolation

Row-level isolation via EF Core global query filters. Each query automatically includes WHERE TenantId = @CurrentTenant.

### settings Per-Tenant Settings

Each tenant has independent configuration: quotas (MaxAdmins/MaxRoles/MaxSubTenants), security policies, audit settings, and branding.

### image Custom Branding

Upload tenant logos, set primary color, and customize the company name for each tenant's UI.

### users User Scoping

Users belong to a single tenant. Tenant admins can only see and manage their own users.

### key Role Scoping

Roles are scoped to tenants. Each tenant can create custom roles with different permission sets.

### database Data Scoping

All business data is automatically scoped to the tenant. No risk of cross-tenant data leaks.

## Tenant Settings (Per-Tenant Configuration)

Each tenant has a 1:1 TenantSettings entity with 4 configuration groups. Values of -1 mean unlimited.

#### Quota Settings

```csharp
// TenantSettings.cs Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs Per-Tenant Security & Password Policy
public int PasswordMinLength { get; set; } = 8;
public bool PasswordRequireUppercase { get; set; } = true;
public bool PasswordRequireLowercase { get; set; } = false;
public bool PasswordRequireNumber { get; set; } = true;
public bool PasswordRequireSpecial { get; set; } = false;
public int PasswordHistoryCount { get; set; } = 5;          // 0..24 previous passwords
public bool CheckBreachedPasswords { get; set; } = true;    // 8,616-entry NFKC denylist
public int? PasswordExpiryDays { get; set; }                // null = never expires

// Lockout Policy (overrideable per-tenant; bounded by Identity.Login.MaxAttempts entitlement)
public int LoginLockoutThreshold { get; set; } = 5;         // Failed attempts before lockout
public int LoginLockoutMinutes { get; set; } = 15;          // Lockout window duration

// Two-Factor Auth (triggers RequireMfaEnrollmentMiddleware "mfa_enroll=true" gate)
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Auto-Role Creation

Creating a tenant dynamically provisions roles and an administrator account within an atomic transaction. Roles created are `{CODE}_SUPER_ADMIN` and `{CODE}_DEFAULT`. The Super Admin role follows a lock state transition: during scaffolding, it is unlocked (`IsPermissionLocked = false`) to configure initial permissions via plan edition assignment before transition to a locked state (`IsPermissionLocked = true`) preventing further modifications.

<!-- CreateTenantCommandHandler.cs (Auto-Role Scaffolding) -->
```csharp
// Provisioning Super Admin & Default Roles within an atomic database transaction
var superAdminRole = Role.Create("${tenant.Code}_SUPER_ADMIN", "Super Administrator", tenant.Id);
superAdminRole.IsSystem = true;
superAdminRole.IsDeletable = false;
superAdminRole.IsTenantSuperAdmin = true;
superAdminRole.IsPermissionLocked = false; // Unlocked for scaffolding

var defaultRole = Role.Create("${tenant.Code}_DEFAULT", "Default User Role", tenant.Id);
defaultRole.IsSystem = true;
defaultRole.IsDeletable = false;
defaultRole.IsDefaultRole = true;

await _roleRepository.AddAsync(superAdminRole, ct);
await _roleRepository.AddAsync(defaultRole, ct);

// Lock transition phase:
// 1. AssignEditionCommand executes post-creation, raising SubscriptionChangedEvent.
// 2. SyncSuperAdminRolePermissionsAsync copies edition permissions to SUPER_ADMIN.
// 3. SUPER_ADMIN is set to IsPermissionLocked = true, freezing permissions.
```

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant via plan edition |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=false, Priority=100 | Basic read-only permissions |

## Cascade Delete Protection

Tenant deletion enforces strict security check gates. If descendants exist, deletion is blocked unless the request sets `CascadeChildren` to `true`. Execution enforces the `Identity.CascadeDelete.Enabled` plan gate, validation of `tenants.cascade_delete` RBAC permissions, and performs a bottom-up reverse path deletion (deepest children first) along with bulk soft deletes and immediate cleanup of junction table records (domains, direct permissions) to avoid hostage domains, followed by quota counter reconciliation.

**Cascade Delete Dependency Check Flow**

```mermaid
graph TD
    start["Delete Tenant Request"]
    checkChild(["Has Child Tenants?"])
    cascadeFlag{{"CascadeChildren Parameter == true?"}}
    blockDelete["Block Deletion (Validation Error)"]
    planGate(["Verify Plan Gate: Identity.CascadeDelete.Enabled"])
    permCheck{{"Verify tenants.cascade_delete Permission"}}
    execCascade(["Execute Bottom-Up Cascade Deletion"])
    bulkUser(["Bulk Soft Delete Users & Roles"])
    junctionClean(["Clean Permissions & Domains"])
    auditQuota(["Log Audit Event & Reconcile Quotas"])
    start --> checkChild
    checkChild -->|"No Children"| planGate
    checkChild -->|"Has Children"| cascadeFlag
    cascadeFlag -->|"No"| blockDelete
    cascadeFlag -->|"Yes"| planGate
    planGate --> permCheck
    permCheck --> execCascade
    execCascade --> bulkUser
    bulkUser --> junctionClean
    junctionClean --> auditQuota
```

<!-- DeleteTenantCommandHandler.cs (Cascade Gates & Bottom-Up Deletion) -->
```csharp
// 1. Descendant check gate
if (tenant.ChildTenants?.Count > 0 && !request.CascadeChildren)
{
    var childCount = await _tenantRepository.GetDescendantCountAsync(tenant.Id, ct);
    return Error.Validation(
        ErrorCodes.ValidationFailed,
        _l["tenant.cannotDeleteWithDescendants", new { count = childCount }]
    );
}

// 2. Plan feature check & permissions validation
var cascadeEnabled = await _featureChecker.IsEnabledAsync(_currentUser.TenantId.Value, "Identity.CascadeDelete.Enabled", ct);
if (!cascadeEnabled) return Error.Forbidden(ErrorCodes.Forbidden, _l["feature.notAvailable"]);

if (!_currentUser.HasPermission("tenants.cascade_delete")) return Error.Forbidden(ErrorCodes.Forbidden, _l["permission.missing"]);

// 3. Bottom-up deletion ordering (deepest children soft-deleted first)
var descendantIds = await _tenantRepository.GetDescendantIdsAsync(tenant.Id, ct);
foreach (var descendantId in descendantIds.Reverse())
{
    var descendant = await _tenantRepository.GetByIdAsync(descendantId, ct);
    if (descendant != null && !descendant.IsDeleted)
    {
        _tenantRepository.Delete(descendant);
    }
}

// 4. Bulk soft deletes and junction cleanups
await _adminRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);
await _roleRepository.BulkSoftDeleteByTenantIdsAsync(targetTenantIds, ct);

foreach (var tenantId in targetTenantIds)
{
    await _tenantPermissionRepository.RemoveAllDirectAsync(tenantId, ct);
    await _tenantDomainRepository.SoftDeleteAllForTenantAsync(tenantId, ct);
}

// 5. Auditing & Quota Reconciliation
await _auditService.LogEntityChangeAsync(
    targetTenantIds.Count > 1 ? AuditEventTypes.BulkTenantCascadeDelete : AuditEventTypes.Delete,
    "Tenant", tenant.Id.ToString(), auditDetails, null, null, ct
);

if (tenant.ParentTenantId.HasValue)
    await _quotaService.OnResourceDeletedAsync(tenant.ParentTenantId.Value, "subtenant", ct);
```

## Permission Inheritance

When creating a child tenant, the parent can only grant permissions that it already has. This creates a cascading security model  a child tenant can never have more permissions than its parent. The GET /tenants/creation-permissions endpoint returns the available permission pool filtered by the current user's tenant.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## Tenant API Endpoints

### CRUD Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

### Hierarchy Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

### Settings Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

### Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

### Drill-Down Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> Tenant logos are served via a static file middleware at /storage/tenants/{tenantId}/logo.{ext}. The frontend uses absolute URLs for logo display.

## Domain Management

Each tenant can have multiple domains — one auto-generated subdomain created at tenant creation, plus optional custom domains added by administrators. The system supports DNS-based domain verification to prove ownership of custom domains before they become active. All domain-related configuration is fully externalized to appsettings.json, enabling seamless rebranding and multi-deployment setups.

### Domain Types

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### Domain Resolution Architecture

Incoming requests resolve the tenant context via the client-side `useTenantResolution` hook and server-side `ResolveTenantByDomainQueryHandler`. The client checks if the hostname is a local/platform domain, otherwise query the API. The server looks up the TenantDomain table, verifies `IsVerified == true`, deep-merges tenant-specific login branding overrides, or falls back to `?code=` query parameters in developer mode.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Host Sniffer (useTenantResolution Hook)"])
    checkPlatform(["Is Localhost or Platform Domain?"])
    platBranding(["Load Platform Branding"])
    resolveQuery{{"ResolveTenantByDomain Query"}}
    domainLookup(["Query TenantDomain (IsVerified == true)"])
    mergeBranding(["Deep-Merge LoginBranding (Safe Mode Checked)"])
    fallback["Dev Fallback (?code= / ?_tenant=)"]
    req --> host
    host --> checkPlatform
    checkPlatform -->|"Yes"| platBranding
    checkPlatform -->|"No"| resolveQuery
    resolveQuery --> domainLookup
    domainLookup -->|"Found"| mergeBranding
    domainLookup -->|"Not Found"| fallback
```

<!-- useTenantResolution.ts (Client Domain Sniffer) -->
```typescript
const hostname = window.location.hostname;
const isPlatform = hostname === "localhost" || hostname === new URL(import.meta.env.VITE_APP_URL || window.location.origin).hostname;

if (isPlatform) {
  loadPlatformBranding();
} else {
  const resolved = await resolveTenantApi(hostname);
  loadTenantBranding(resolved);
}
```

<!-- ResolveTenantByDomainQueryHandler.cs (Server Resolution) -->
```csharp
public async Task<Result<TenantResolutionResponse>> Handle(ResolveTenantByDomainQuery request, CancellationToken ct)
{
    // Query verified domain from TenantDomain table
    var domain = await _tenantDomainRepository.GetByDomainAsync(request.Host, ct);
    if (domain == null || !domain.IsVerified)
    {
        // Dev Mode Fallback: query by ?code= parameter
        return await ResolveByCodeAsync(request.Code, ct);
    }
    
    var tenant = await _tenantRepository.GetByIdAsync(domain.TenantId, ct);
    var settings = tenant.Settings;
    
    // Deep-merge login branding override on top of default platform settings
    var branding = settings?.IsSafeMode == true ? null 
        : (settings?.LoginBrandingJson ?? sys?.LoginBrandingJson);
}
```

### DNS Verification Flow

Custom domains must be validated against RFC 1123, reserved subdomains list, and the tenant's `Tenancy.MaxCustomDomains` quota limit. Ownership is proved by generating a verification token (`scr_` prefix) and checking the presence of a CNAME target mapping and a matching TXT record (`_scr-verify.{domain}`) utilizing DNS lookup queries.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin Adds Custom Domain (RFC 1123 & Quota Checked)"]
    token(["System Generates scr_ Verification Token"])
    dns{{"Admin Configures DNS Records"}}
    cname(["CNAME: domain.com -> app.scripe.com"])
    txt(["TXT: _scr-verify.domain.com = scr_{token}"])
    verify(["Click Verify -> DnsClient.NET Query TXT"])
    isMatch(["Token Found in DNS TXT Records?"])
    active(["Set IsVerified = true & Activate Domain"])
    fail["Show Verification Error"]
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
    verify --> isMatch
    isMatch -->|"Yes"| active
    isMatch -->|"No"| fail
```

<!-- VerifyTenantDomainCommandHandler.cs (DNS lookup validation) -->
```csharp
// Verify custom domain using DnsClient.NET TXT record checking
var domain = await _tenantDomainRepository.GetByIdAsync(request.DomainId, ct);
var expectedHost = $"\{_tenancySettings.VerificationPrefix\}.\{domain.Domain\}";
var result = await lookup.QueryAsync(expectedHost, QueryType.TXT, ct);

// Checks if TXT record includes the verification token
var verified = result.Answers.TxtRecords().Any(r => r.Text.Contains(domain.VerificationToken));
if (verified)
{
    domain.IsVerified = true;
    await _unitOfWork.SaveChangesAsync(ct);
}
```

> [!NOTE]
> DNS verification is currently a UI-driven process where the admin clicks 'Verify' to trigger the check. The backend placeholder is ready for full DNS resolution integration. Auto-generated domains skip verification entirely — they are always trusted.

### Configurable Platform Domain

Every domain-related value is configurable via the Tenancy section in appsettings.json. This means you can rebrand the entire platform — changing the base domain, CNAME target, verification prefix, and token prefix — by editing a single configuration block. Zero code changes required. The backend injects TenancySettings via IOptions<T>, and the frontend receives the CNAME target and verification prefix from the GET /domains API response.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
{
  "Tenancy": {
    "PlatformDomain": "scripe.com",       // Auto-subdomains: {code}.scripe.com
    "CnameTarget": "app.scripe.com",      // DNS instruction: CNAME -> this
    "VerificationPrefix": "_scr-verify",  // TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.com";
    public string CnameTarget { get; init; } = "app.scripe.com";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.com | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [app.scripe.com] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _custom-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | verify_ |

> [!TIP]
> To deploy on a completely different domain (e.g. myplatform.io instead of scripe.com), simply update the 4 values in appsettings.json. All auto-generated subdomains, DNS instructions, and verification tokens will automatically use the new values.

### Domain API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [Authentication](../../technical-docs/03-module-identity)
- [Roles & Permissions](../../technical-docs/03-module-identity)

