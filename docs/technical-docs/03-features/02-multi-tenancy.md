---
title: "Multi-Tenancy"
description: "Row-level data isolation, hierarchical tenants, per-tenant settings, branding, and scoping architecture."
category: "features"
order: 2
last_updated: "2026-03-16"
---

# Multi-Tenancy

Row-level data isolation, hierarchical tenants, per-tenant settings, branding, and scoping architecture.

NEXORA supports full multi-tenancy with row-level data isolation using EF Core's global query filters. Every entity with a TenantId column is automatically filtered based on the current user's tenant, ensuring complete data separation between tenants.

## Architecture

**Flow Description:**

- Incoming Request ➔ Extract TenantId from JWT
- Extract TenantId from JWT ➔ EF Core Global Query Filter
- EF Core Global Query Filter ➔ SELECT * WHERE TenantId = @tid

```mermaid
graph TD
    req["Incoming Request"]
    jwt["Extract TenantId from JWT"]
    filter["EF Core Global Query Filter"]
    db["SELECT * WHERE TenantId = @tid"]
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Tenant Hierarchy

Tenants form a tree structure via ParentTenantId. Each tenant has a HierarchyLevel (depth counter) and HierarchyPath (materialized path like /root/company/branch/). This enables organizational structures with parent companies, branches, and departments.

<!-- Tenant.cs  Hierarchy Fields -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Flow Description:**

- ACME Corp (Level 0) ➔ Cairo Branch (Level 1)
- ACME Corp (Level 0) ➔ Dubai Branch (Level 1)
- Cairo Branch (Level 1) ➔ HR Department (Level 2)
- Cairo Branch (Level 1) ➔ Finance Dept (Level 2)

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1["Cairo Branch (Level 1)"]
    branch2["Dubai Branch (Level 1)"]
    dept1["HR Department (Level 2)"]
    dept2["Finance Dept (Level 2)"]
    root --> branch1
    root --> branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Tenant Features

### 🔑 Data Isolation
Row-level isolation via EF Core global query filters. Each query automatically includes WHERE TenantId = @CurrentTenant.

### 🔑 Per-Tenant Settings
Each tenant has independent configuration: quotas (MaxAdmins/MaxRoles/MaxSubTenants), security policies, audit settings, and branding.

### 🔑 Custom Branding
Upload tenant logos, set primary color, and customize the company name for each tenant's UI.

### 🔑 User Scoping
Users belong to a single tenant. Tenant admins can only see and manage their own users.

### 🔑 Role Scoping
Roles are scoped to tenants. Each tenant can create custom roles with different permission sets.

### 🔑 Data Scoping
All business data is automatically scoped to the tenant. No risk of cross-tenant data leaks.

## Tenant Settings (Per-Tenant Configuration)

Each tenant has a 1:1 TenantSettings entity with 4 configuration groups. Values of -1 mean unlimited.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Auto-Role Creation

When a new tenant is created via POST /tenants, the system automatically creates two roles: {CODE}_SUPER_ADMIN (with all granted permissions, IsTenantSuperAdmin=true, IsPermissionLocked=true) and {CODE}_DEFAULT (with basic read permissions, IsDefaultRole=true). The creating admin is automatically assigned the super admin role.

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## Cascade Delete Protection

Deleting a tenant is a dangerous operation. The system provides a GET /tenants/{id}/descendant-count endpoint that returns the count of all descendants (sub-tenants, admins, users, roles) that would be affected. Cascade delete requires the special tenants.cascade_delete permission and is fully audited.

> [!WARNING]
> Deleting a tenant is a dangerous operation. The system provides a GET /tenants/{id}/descendant-count endpoint that returns the count of all descendants (sub-tenants, admins, users, roles) that would be affected. Cascade delete requires the special tenants.cascade_delete permission and is fully audited.

## Permission Inheritance

When creating a child tenant, the parent can only grant permissions that it already has. This creates a cascading security model  a child tenant can never have more permissions than its parent. The GET /tenants/creation-permissions endpoint returns the available permission pool filtered by the current user's tenant.

**Flow Description:**

- Parent Tenant (100 permissions) ➔ Admin grants 60 permissions to child
- Admin grants 60 permissions to child ➔ Child Tenant (max 60 permissions)
- Child Tenant (max 60 permissions) ➔ Child grants 30 to grandchild
- Child grants 30 to grandchild ➔ Grandchild (max 30 permissions)

```mermaid
graph TD
    parent["Parent Tenant (100 permissions)"]
    grant["Admin grants 60 permissions to child"]
    child["Child Tenant (max 60 permissions)"]
    grant2["Child grants 30 to grandchild"]
    grandchild["Grandchild (max 30 permissions)"]
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## CRUD Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants` | Paginated list with search, sorting | Public | `None` |
| `GET` | `/api/v1/tenants/{id}` | Full tenant detail with settings | Public | `None` |
| `POST` | `/api/v1/tenants` | Create tenant (auto-creates 2 roles) | Public | `None` |
| `PUT` | `/api/v1/tenants/{id}` | Update name, code, description | Public | `None` |
| `DELETE` | `/api/v1/tenants/{id}` | Soft-delete (cascade requires tenants.cascade_delete) | Public | `None` |
| `PUT` | `/api/v1/tenants/{id}/logo` | Upload tenant branding logo | Public | `None` |

## Hierarchy Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants/hierarchy` | Full tree structure with levels | Public | `None` |
| `GET` | `/api/v1/tenants/my-children` | Direct children of current user's tenant | Public | `None` |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | Current tenant + children (for admin transfer dialog) | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/children` | Sub-tenants tab drill-down | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | Cascade delete warning count | Public | `None` |

## Settings Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants/my-settings` | Get current user's tenant settings | Public | `None` |
| `PUT` | `/api/v1/tenants/my-settings` | Update own tenant settings | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/settings` | Admin view of any tenant's settings | Public | `None` |
| `PUT` | `/api/v1/tenants/{id}/settings` | Admin update of any tenant's settings | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/stats` | Dashboard KPI statistics per tenant | Public | `None` |

## Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants/creation-permissions` | Available permissions for new tenant (filtered by parent) | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/permissions` | Permission pool for role assignment | Public | `None` |
| `PUT` | `/api/v1/tenants/{id}/permissions` | Update tenant's permission pool | Public | `None` |

## Drill-Down Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants/{id}/admins` | List admins in this tenant | Public | `None` |
| `GET` | `/api/v1/tenants/{id}/roles` | List roles in this tenant | Public | `None` |

> [!TIP]
> Tenant logos are served via a static file middleware at /storage/tenants/{tenantId}/logo.{ext}. The frontend uses absolute URLs for logo display.

## Domain Management

Each tenant can have multiple domains — one auto-generated subdomain created at tenant creation, plus optional custom domains added by administrators. The system supports DNS-based domain verification to prove ownership of custom domains before they become active. All domain-related configuration is fully externalized to appsettings.json, enabling seamless rebranding and multi-deployment setups.

### Domain Types

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | app.acme.com | Yes | No — requires DNS verification |

### Domain Resolution Architecture

When a request arrives, the system resolves the tenant by looking up the hostname in the TenantDomain table. Auto-generated domains (e.g. sofa.nexora.com) are always verified and resolve immediately. Custom domains must pass DNS verification first. A fallback mechanism using the ?code= query parameter is available for development environments where DNS is not configured.

**Flow Description:**

- Incoming Request ➔ Extract Host Header / ?domain=
- Extract Host Header / ?domain= ➔ Lookup TenantDomain by FQDN
- Lookup TenantDomain by FQDN ➔ Domain Found & Verified?
- Domain Found & Verified? ➔ Resolve Tenant → Set TenantId
- Domain Found & Verified? ➔ Fallback: ?code=CODE

```mermaid
graph TD
    req["Incoming Request"]
    host["Extract Host Header / ?domain="]
    lookup["Lookup TenantDomain by FQDN"]
    found["Domain Found & Verified?"]
    resolve["Resolve Tenant → Set TenantId"]
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found --> resolve
    found --> fallback
```

### DNS Verification Flow

Custom domains require DNS verification to prove ownership. When an admin adds a custom domain, the system generates a unique verification token. The admin then configures two DNS records: a CNAME record pointing the domain to the platform's CnameTarget, and a TXT record at {VerificationPrefix}.{domain} containing the verification token. Once configured, clicking 'Verify' triggers a DNS lookup to confirm both records are present.

**Flow Description:**

- Admin adds custom domain ➔ System generates verification token
- System generates verification token ➔ Admin configures DNS records
- Admin configures DNS records ➔ CNAME: domain → {CnameTarget}
- Admin configures DNS records ➔ TXT: {VerificationPrefix}.{domain}
- CNAME: domain → {CnameTarget} ➔ Click 'Verify' → DNS lookup
- TXT: {VerificationPrefix}.{domain} ➔ Click 'Verify' → DNS lookup

```mermaid
graph TD
    add["Admin adds custom domain"]
    token["System generates verification token"]
    dns["Admin configures DNS records"]
    cname["CNAME: domain → {CnameTarget}"]
    txt["TXT: {VerificationPrefix}.{domain}"]
    verify["Click 'Verify' → DNS lookup"]
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> DNS verification is currently a UI-driven process where the admin clicks 'Verify' to trigger the check. The backend placeholder is ready for full DNS resolution integration. Auto-generated domains skip verification entirely — they are always trusted.

### Configurable Platform Domain

Every domain-related value is configurable via the Tenancy section in appsettings.json. This means you can rebrand the entire platform — changing the base domain, CNAME target, verification prefix, and token prefix — by editing a single configuration block. Zero code changes required. The backend injects TenancySettings via IOptions<T>, and the frontend receives the CNAME target and verification prefix from the GET /domains API response.

<!-- appsettings.json — Tenancy Section -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "nexora.com",       // Auto-subdomains: {code}.nexora.com
    "CnameTarget": "app.nexora.com",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_nexora-verify",// TXT record: _nexora-verify.{domain}
    "TokenPrefix": "nxr_"                 // Token format: nxr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "nexora.com";
    public string CnameTarget { get; init; } = "app.nexora.com";
    public string VerificationPrefix { get; init; } = "_nexora-verify";
    public string TokenPrefix { get; init; } = "nxr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | nexora.com | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | app.nexora.com | app.myapp.io |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _nexora-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | nxr_ | ma_ |

> [!TIP]
> To deploy on a completely different domain (e.g. myplatform.io instead of nexora.com), simply update the 4 values in appsettings.json. All auto-generated subdomains, DNS instructions, and verification tokens will automatically use the new values.

### Domain API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `GET` | `/api/v1/tenants/{id}/domains` | List all domains + cnameTarget + verificationPrefix | Public | `None` |
| `POST` | `/api/v1/tenants/{id}/domains` | Add custom domain (requires feature: Tenancy.CustomDomain.Enabled) | Public | `None` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | Remove custom domain (auto domains cannot be removed) | Public | `None` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | Trigger DNS verification for a custom domain | Public | `None` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | Set a domain as the tenant's primary domain | Public | `None` |

