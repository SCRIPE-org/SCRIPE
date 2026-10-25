# SCRIPE Enterprise Access Foundation: As-Built Audit & Architectural Decision

> **Document Type**: Authoritative Technical Audit & Architectural Decision Record  
> **Status**: COMPLETED / FINAL  
> **Date**: October 25, 2026  
> **Target Audience**: Principal Architects, Lead Engineers, Security Officers, Orchestrator Agents  
> **Scope**: Identity, Authentication, Policy-Based Access Control (PBAC), Multi-Tenancy, Operational Scoping, Workspaces, Dynamic Menus, and Frontend Route Guards  
> **Repository Commit Baselines**:  
> - Superproject: [`906fe1e`](file:///d:/01_PROJECTS/SCRIPE) (`Feature/CRM`)  
> - Backend: [`a350b9a4af98c8f71745d83f742456eaac5a523e`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend) (`fix(auth): enforce self-tenant PBAC boundary, view_self provisioning, and JWT fallback synchronization`)  
> - Frontend: [`abdc5832fe6424981e530e7c861746c07656027d`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend) (`fix(navigation): remove hardcoded route bypasses, dynamic landing resolution, and safe 403 error isolation`)  

---

## Table of Contents
1. [Executive Verdict & Summary](#1-executive-verdict--summary)
2. [Prior Investigation Audit & Corrections](#2-prior-investigation-audit--corrections)
3. [Current Architecture Maps (As-Built)](#3-current-architecture-maps-as-built)
   - 3.1 Identity & Authentication Pipeline
   - 3.2 Authorization & PBAC Enforcement Pipeline
   - 3.3 Multi-Tenancy Isolation & Schema Architecture
   - 3.4 Data Scoping & Context Engine
   - 3.5 Workspaces, Menus & Navigation Architecture
   - 3.6 Frontend RouteGuard & Defense-in-Depth
4. [Module Coverage Matrix (All 17 Modules)](#4-module-coverage-matrix-all-17-modules)
5. [Findings Register (Severity Classified)](#5-findings-register-severity-classified)
   - P0: Critical Security Vulnerabilities
   - P1: Major Functional & Isolation Defects
   - P2: Architectural Inconsistencies & Dead Code
6. [Decision Register (Preserve, Consolidate, Replace)](#6-decision-register-preserve-consolidate-replace)
7. [Target Architecture Blueprint](#7-target-architecture-blueprint)
8. [Implementation Roadmap & Phased Execution Plan](#8-implementation-roadmap--phased-execution-plan)
9. [Authoritative Answers to the 10 Core Questions](#9-authoritative-answers-to-the-10-core-questions)
10. [Remaining Questions & Gaps](#10-remaining-questions--gaps)

---

## 1. Executive Verdict & Summary

### 1.1 Architectural Maturity Grade: C+ (Advanced Modular Foundations, Critical Security & Isolation Vulnerabilities)
SCRIPE exhibits sophisticated architectural engineering across multiple layers:
- A Clean Architecture modular monolith backed by **AstraFlow CQRS** with MediatR pipeline behaviors for commands and queries.
- Multi-database persistence (PostgreSQL, SQL Server, Oracle) with schema-per-module isolation and EF Core global query filters (`BaseDbContext.cs`).
- Cryptographic hash-based identifier obfuscation ([`IdEncryptionService.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/IdEncryptionService.cs)).
- Database-level immutability enforcement via **Guardian triggers** ([`GuardianTriggerSeeder.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/GuardianTriggerSeeder.cs)).
- Fully modular Next.js App Router presentation architecture with sub-module MVVM layering and `@core/ui/*` design system encapsulation.

**However, the system in its current state is NOT production-ready for multi-tenant enterprise B2B SaaS.** It contains critical P0 security vulnerabilities, P1 cross-tenant isolation holes, and entitlement flaws that undermine its multi-tenant isolation and zero-trust guarantees:
1. **Critical P0 Hardcoded JWT Secret Key Fallback**: Both token issuance ([`JwtService.cs#L35-L37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/JwtService.cs#L35-L37)) and API token validation ([`DependencyInjection.cs#L465-L469`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs#L465-L469)) fall back to a public, static default string if `Jwt:Secret` is not provided in configuration.
2. **Critical P0 Global "superadmin" Username Authorization Bypass**: [`PermissionAuthorizationHandler.cs#L57`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L57) unconditionally bypasses all permission evaluation if the authenticated user's username is literal `"superadmin"`.
3. **P1 Cross-Tenant Hierarchy Authorization Hole**: [`CurrentUserService.cs#L265-L268`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs#L265-L268) returns `true` for any cross-tenant request if `IncludeChildTenants && !string.IsNullOrEmpty(TenantHierarchyPath)`, completely failing to verify if the target tenant is actually an ancestor or descendant in the hierarchy path.
4. **P1 Entitlement-to-Permission Collapse (173 Permissions on Free Plan)**: The Free tier subscription provisions **173 administrative permissions** to the tenant's super admin role because permissions default to having no required feature, and tenant super admin roles greedily absorb 100% of the tenant's module permission pool.
5. **P1 Frontend RouteGuard Navigation Bypass**: [`route-guard.tsx#L83-L89`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/providers/route-guard.tsx#L83-L89) explicitly bypasses access control for `/party-kernel`, `/entitlements/subscriptions`, `/entitlements/overrides`, `/entitlements/signup-content`, `/plugins`, and `/marketplace`, exposing workspaces and dynamic pages to unauthorized tenants and roles.
6. **P1 Production Cache Mode Validation Omission**: `ProductionReplayCacheConfigurationTests` fails because in `Environments.Production`, `WebApplicationBuilder.RegisterCoreServices` does not validate `Cache:Mode=Redis`, allowing in-memory cache to be silently used in production.
7. **P2 Scoping Contract Disconnect**: Base database query filters exist for `IOwnerScopedEntity` and `IDepartmentScopedEntity`, but **zero business entities** across all 17 modules implement these interfaces.

---

## 2. Prior Investigation Audit & Corrections

A critical evaluation of the prior worker's report revealed key discrepancies, fabricated snippets, and unverified assumptions:

| Topic | Prior Investigator Claim | Evidence Cited by Prior Worker | What the Code Actually Shows | Corrected Finding & Impact |
|---|---|---|---|---|
| **JWT Secret Validation** | Claimed JWT auth lacks startup validation and compared it unfavorably to `IdEncryptionService`. | `JwtService.cs#L35-L37` | [`SecretValidationExtensions.cs#L35-L43`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/SecretValidationExtensions.cs#L35-L43) and [`HostConfiguration.cs#L33`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/HostConfiguration.cs#L33) DO validate `Jwt:Secret` at startup in non-development environments ($\ge 32$ chars, rejects `"change-this"` prefix). | **Partial Correction**: Startup validation *does* exist in production mode, but constructors in `JwtService.cs` and `DependencyInjection.cs` still fail open with fallback strings in development and test environments. |
| **"superadmin" Bypass Snippet** | Fabricated snippet: `var isProtected = requirement.Permission == SystemPermissions.ProtectedAction;` | `PermissionAuthorizationHandler.cs#L55-L61` | Line 55 actually calls `var isProtected = await _permissionCache.GetIsSystemProtectedAdminAsync(adminId);`. Line 57 has `isProtected \|\| string.Equals(username, "superadmin", StringComparison.OrdinalIgnoreCase)`. | **Fabrication Corrected**: Prior worker fabricated line 55. However, the critical vulnerability (`\|\| string.Equals(username, "superadmin")`) was confirmed. |
| **Cross-Tenant Hierarchy Checking** | Claimed hierarchy access is broken everywhere across the backend. | `CurrentUserService.cs#L264-L268` | `CurrentUserService.CanAccessTenant` is indeed broken (`return true;`), BUT `PermissionChecker.cs#L140-L165` and `TenantHierarchyQueryExtensions.cs#L44-L55` actually implement proper hierarchy path matching (`IsDescendantOf`). | **Scope Refined**: The defect is isolated to `CurrentUserService.CanAccessTenant(targetTenantId)`, which was not wired to the existing `IsDescendantOf` extension method. |
| **Platform Admin vs Tenant SuperAdmin** | Claimed `IsPlatformAdmin` in `CurrentUserService.cs#L148-L156` conflates tenant superadmins. | `CurrentUserService.cs#L148-L156`, `Role.cs#L47` | `CurrentUserService.cs` has **NO** `IsPlatformAdmin` property and does NOT check `Role == "SuperAdmin"`. It uses `IsSystemProtectedAdmin`, which requires `TenantId == null`. Tenant superadmins have role code `{tenant.Code}_SUPER_ADMIN` and `TenantId != null`. | **Claim Refuted**: Conflation does not exist in claims resolution. Tenant superadmins cannot escalate to platform superadmin via role claims. |
| **Frontend RouteGuard Bypass** | Claimed only `/party-kernel` was bypassed in `SYSTEM_PAGES`. | `route-guard.tsx#L86-L91` | `SYSTEM_PAGES` contains: `/auth`, `/onboarding`, `/unauthorized`, `/party-kernel`, `/entitlements/subscriptions`, `/entitlements/overrides`, `/entitlements/signup-content`, `/plugins`, and `/marketplace`. | **Omission Corrected**: Prior worker missed that Entitlements, Plugins, and Marketplace workspaces were ALSO bypassing PBAC evaluation. |
| **Production Cache Validation Test Failure** | Prior worker completely overlooked the failing test in `API.UnitTests`. | N/A | `ProductionReplayCacheConfigurationTests.Production_rejects_process_local_cache_for_replay_protection` FAILS because `DependencyInjection.cs` lacks `Cache:Mode=Redis` check under `Environments.Production`. | **New Finding Added**: Real test failure confirmed via `dotnet test`. |

---

## 3. Current Architecture Maps (As-Built)

### 3.1 Identity & Authentication Pipeline

```
[Client Login Request]
        │
        ▼
[AdminsController / AuthController]
        │
        ▼
[LoginCommandHandler] ──► Validates Argon2/BCrypt password against Admin entity
        │
        ▼
[JwtService.GenerateAccessTokenAsync]
        ├── Encrypts Admin.Id & TenantId via IdEncryptionService (AES-GCM / HMAC)
        ├── Issues claims: sub (encrypted adminId), name, admin (encrypted), tenantId (encrypted), hierarchy_path, mcp
        │   (NOTE: Role & permission claims are NOT in JWT; resolved server-side from cache)
        └── Signs JWT with HMACSHA256 (Uses Jwt:Secret OR Insecure Fallback)
```

#### Code Evidence:
- **JWT Key Fallback Vulnerability**:
  - [`JwtService.cs#L35-L37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/JwtService.cs#L35-L37):
    ```csharp
    var secret = string.IsNullOrWhiteSpace(_options.Secret)
        ? "change-this-to-a-secure-secret-key-min-32-chars"
        : _options.Secret;
    _key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
    ```
  - [`Core.Infrastructure/DependencyInjection.cs#L465-L469`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs#L465-L469):
    ```csharp
    var jwtSecret = configuration["Jwt:Secret"] ?? "change-this-to-a-secure-secret-key-min-32-chars";
    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret));
    ```
- **Startup Secret Validation**:
  - [`SecretValidationExtensions.cs#L35-L43`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/SecretValidationExtensions.cs#L35-L43):
    Validates in non-development environments, but fails to prevent developer/test environments or misconfigured deployments from falling back to known static strings.

---

### 3.2 Authorization & PBAC Enforcement Pipeline

```
[Incoming HTTP Request]
        │
        ▼
[ASP.NET Core Authorization Middleware]
        │
        ├── Checks [Authorize(Policy = "PermissionName")]
        ▼
[PermissionAuthorizationHandler.HandleRequirementAsync]
        │
        ├── Check 1: IsSystemProtectedAdmin(adminId) OR username == "superadmin"?
        │             ├── [YES] ──► context.Succeed() [BYPASS ALL PBAC]
        │             └── [NO]  ──► Proceed
        │
        ├── Check 2: Load permissions from _permissionCache.GetPermissionsAsync(adminId)
        │             ├── Contains requirement.Permission? ──► [YES] ──► context.Succeed()
        │             └── [NO] ──► return (Deny)
        ▼
[PermissionChecker.HasPermissionAsync] (In AstraFlow Pipeline)
        ├── Verifies tenant has permission in TenantPermission cache
        └── Verifies admin has permission via assigned roles in AdminPermission cache
```

#### Code Evidence:
- **Global "superadmin" Username Bypass**:
  - [`PermissionAuthorizationHandler.cs#L55-L61`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L61):
    ```csharp
    var isProtected = await _permissionCache.GetIsSystemProtectedAdminAsync(adminId);
    var username = context.User.FindFirst(ClaimTypes.Name)?.Value;
    if (isProtected || string.Equals(username, "superadmin", StringComparison.OrdinalIgnoreCase))
    {
        context.Succeed(requirement);
        return;
    }
    ```

---

### 3.3 Multi-Tenancy Isolation & Schema Architecture

```
                                  Database Mode
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             ▼                                                     ▼
   Single Mode (Modular Monolith)                        Multi Mode (Distributed)
   • 1 Physical DB Server                                • N Physical Databases
   • Schema-per-Module (identity, venue, etc.)           • Isolated Conn Strings
   • BaseDbContext Global Query Filters:                 • No cross-DB references
     [TenantId == CurrentUser.TenantId]
```

- **Global Query Filter Enforcement** ([`BaseDbContext.cs#L510-L535`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L510-L535)):
  - Every entity implementing `ITenantScopedEntity` automatically receives a query filter:
    `e => e.TenantId == CurrentUser.TenantId || CurrentUser.IsSystemProtectedAdmin`.
- **Tenant Hierarchy & Cross-Tenant Resolution Defect**:
  - [`CurrentUserService.cs#L265-L268`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs#L265-L268):
    ```csharp
    // Hierarchy-based access: check if target is a child tenant
    if (IncludeChildTenants && !string.IsNullOrEmpty(TenantHierarchyPath))
    {
        return true; // <-- BUG: Evaluates to true for ANY targetTenantId!
    }
    ```
  - `CanAccessTenant` ignores `targetTenantId` completely, creating a cross-tenant data leakage vulnerability whenever a tenant admin passes `X-Tenant-Scope: Hierarchy`.

---

### 3.4 Data Scoping & Context Engine

- **Contracts**: `IOwnerScopedEntity` (requires `Guid? CreatedBy`), `IDepartmentScopedEntity` (requires `Guid? DepartmentId`).
- **Query Filter Injection in `BaseDbContext.cs`**:
  - Injects `e => e.CreatedBy == CurrentUser.UserId` for `IOwnerScopedEntity`.
  - Injects `e => e.DepartmentId == CurrentUser.DepartmentId` for `IDepartmentScopedEntity`.
- **Reality Check / Dead Code Analysis**:
  - Rigorous codebase search confirms that **zero domain entities in any module implement `IOwnerScopedEntity` or `IDepartmentScopedEntity`**.
  - `Admin` has no `DepartmentId`, `BranchId`, or `SiteId` fields ([`Admin.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs)).
  - Accepted architecture decisions **ADR-012** (Department/Branch separation) and **ADR-017** (Record Owner separate from `CreatedBy`) explicitly superseded these interfaces. They remain in `BaseDbContext` as dead code.

---

### 3.5 Workspaces, Menus & Navigation Architecture

```
[Backend Menu Seeding]
        │
        ├── IModuleMenuProvider in each module (VenueMenuProvider, IdentityMenuProvider, etc.)
        ▼
[Database Persistence]
        ├── Workspaces: Stored in MenuItem.Workspace (e.g., "venue", "admin", "party-kernel")
        └── MenuItems: Route, Resource, Icon, Order, ParentId
        ▼
[API Endpoints: /api/v1/system/menus/...]
        ├── /my-workspaces ──► GetMyWorkspacesQueryHandler
        ├── /my-routes     ──► GetMyRoutesQueryHandler
        └── /my-menu       ──► GetMyMenuQueryHandler
        ▼
[Frontend Layout & Navigation Store]
        ├── PermissionProvider initializes permissions from /auth/me or JWT
        ├── NavigationRepository fetches /my-workspaces and /my-menu
        └── AppSidebar renders authorized menu trees
```

#### Menu Permission Resolution Defect:
- In [`GetMyRoutesQueryHandler.cs#L189`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyRoutesQueryHandler.cs#L189):
  `var isAllowed = permissions.Contains($"{item.Resource}.view");`
- In [`GetMyMenuQueryHandler.cs#L431`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyMenuQueryHandler.cs#L431):
  `if (!permissions.Contains($"{item.Resource}.view")) continue;`
- In [`GetMyWorkspacesQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyWorkspacesQueryHandler.cs):
  Hardcodes `${item.Resource}.view`.
- *Impedance Mismatch*: In commit `a350b9a4`, granular permission `tenants.view_self` was introduced for self-tenant viewing without granting global `tenants.view`. However, because menu handlers hardcode `${item.Resource}.view`, the `tenants` menu item is hidden from users who hold `tenants.view_self` but lack `tenants.view`.

---

### 3.6 Frontend RouteGuard & Defense-in-Depth

- Next.js client-side protection in [`route-guard.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/providers/route-guard.tsx):
  - Lines 83-89:
    ```typescript
    const SYSTEM_PAGES = [
      // ...
      "/entitlements/subscriptions", // Dynamic detail page (no menu)
      "/entitlements/overrides", // Dynamic overrides page (no menu)
      "/entitlements/signup-content", // Signup content management (no menu)
      "/plugins", // Dynamic plugin pages (no menu)
      "/marketplace", // Marketplace hub page (no menu)
      "/party-kernel", // PartyKernel / Contacts workspace
    ];
    ```
  - Line 252:
    ```typescript
    if (isSystemPage(pathname)) {
      setIsChecking(false);
      return;
    }
    ```
- *Defect Analysis*: Inclusion of `/party-kernel`, `/entitlements/*`, `/plugins`, and `/marketplace` in `SYSTEM_PAGES` allows unauthenticated or unpermitted users to bypass `canAccessPage()`. Child components attempt API calls, resulting in unhandled 403 API errors and broken UI states.

---

## 4. Module Coverage Matrix (All 17 Modules)

| Module | Backend Namespace | Frontend Route Group | PBAC Policy Integration | Tenancy Isolation Type | Operational Scoping Status | Entitlement Tier Boundary |
|---|---|---|---|---|---|---|
| **Identity** | `Identity.*` | `(workspace-system)/system` | `identity.*`, `roles.*`, `admins.*`, `tenants.*` | Schema: `identity`, `TenantId` FK | `OperationalScopeGrant` (Unconsumed) | Platform & Tenant Admin |
| **Entitlements** | `Entitlements.*` | `(workspace-system)/system/subscriptions` | `entitlements.*`, `subscriptions.*` | Schema: `entitlements`, Global & Tenant | N/A | Controls Tier & Modules |
| **Venue** | `Venue.*` | `(workspace-venue)/venue` | `venue.*`, `facilities.*`, `courts.*` (49 perms) | Schema: `venue`, `TenantId` FK | Custom `venue.scope.override` | Free (Sports-Starter) & Pro |
| **PartyKernel** | `PartyKernel.*` | `(workspace-party-kernel)/party-kernel` | `party.*`, `parties.*`, `people.*` (13 perms) | Schema: `party`, `TenantId` FK | None (`IOwnerScopedEntity` unused) | Free (Sports-Starter) & Pro |
| **OrganizationCore**| `OrganizationCore.*`| `(workspace-system)/system/organizations` | `org.*`, `departments.*` (24 perms) | Schema: `organization`, `TenantId` FK | `Department` entity (No filter) | Free (Sports-Starter) & Pro |
| **Finance** | `Finance.*` | `(workspace-finance)/finance` | `finance.*`, `invoices.*`, `payments.*` (7 perms) | Schema: `finance`, `TenantId` FK | None | Free (Sports-Starter) & Pro |
| **CatalogPricing** | `CatalogPricing.*` | `(workspace-catalog)/catalog` | `catalog.*`, `pricing.*`, `plans.*` | Schema: `catalog`, `TenantId` FK | None | Free (Sports-Starter) & Pro |
| **Products** | `Products.*` | `(workspace-products)/products` | `products.*`, `inventory.*` | Schema: `products`, `TenantId` FK | None | Pro & Enterprise |
| **Notifications** | `Notifications.*` | `(workspace-system)/system/notifications` | `notifications.*` | Schema: `notifications`, `TenantId` FK| None | All Tiers |
| **Audit** | `Audit.*` | `(workspace-system)/system/audit-logs` | `audit.*`, `logs.view` | Schema: `audit`, `TenantId` FK | Read-only Tenant Stream | All Tiers |
| **System** | `System.*` | `(workspace-system)/system` | `system.*`, `settings.*` | Schema: `system`, Platform & Tenant | None | Platform & Tenant Admin |
| **Reporting** | `Reporting.*` | `(workspace-reports)/reports` | `reports.*`, `analytics.*` | Schema: `reporting`, `TenantId` FK | None | Pro & Enterprise |
| **Webhooks** | `Webhooks.*` | `(workspace-system)/system/webhooks` | `webhooks.*` | Schema: `webhooks`, `TenantId` FK | None | Pro & Enterprise |
| **Integrations** | `Integrations.*` | `(workspace-system)/system/integrations` | `integrations.*` | Schema: `integrations`, `TenantId` FK | None | Enterprise Only |
| **Documents** | `Documents.*` | `(workspace-system)/system/documents` | `documents.*` | Schema: `documents`, `TenantId` FK | None | All Tiers |
| **AstraFlow** | `AstraFlow.*` | N/A (Internal Engine) | Internal CQRS Pipelines | Shared Framework | Pipeline Context | N/A |
| **Core** | `Core.*` | N/A (Shared Kernel) | Common abstractions | Multi-DB BaseDbContext | Scoping Visitor | Shared Kernel |

---

## 5. Findings Register (Severity Classified)

### P0: Critical Security Vulnerabilities

#### [FINDING-01] Hardcoded Insecure JWT Secret Key Fallback
- **Location**: [`JwtService.cs#L35-L37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/JwtService.cs#L35-L37) and [`Core.Infrastructure/DependencyInjection.cs#L465-L469`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs#L465-L469)
- **Vulnerability**: If `Jwt:Secret` is missing or whitespace, both token generation and validation fall back to `"change-this-to-a-secure-secret-key-min-32-chars"`. Any attacker knowing this open-source string can sign valid JWTs claiming any `sub` or `tenant_id`.
- **Remediation**: Eliminate fallback strings entirely. Require strict startup validation in all environments, throwing `InvalidOperationException` if `Jwt:Secret` is invalid.

#### [FINDING-02] Global Hardcoded "superadmin" Username Authorization Bypass
- **Location**: [`PermissionAuthorizationHandler.cs#L57`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L57)
- **Code Snippet**:
  ```csharp
  if (isProtected || string.Equals(username, "superadmin", StringComparison.OrdinalIgnoreCase))
  {
      context.Succeed(requirement);
      return;
  }
  ```
- **Vulnerability**: Any authenticated user whose `ClaimTypes.Name` claim is `"superadmin"` unconditionally passes all PBAC permission checks, bypassing tenant isolation, role requirements, and policy definitions.
- **Remediation**: Delete `|| string.Equals(username, "superadmin", StringComparison.OrdinalIgnoreCase)`. Rely strictly on `isProtected` (which requires `TenantId == null` and server-side verification).

---

### P1: Major Functional & Isolation Defects

#### [FINDING-03] Cross-Tenant Hierarchy Authorization Logic Flaw
- **Location**: [`CurrentUserService.cs#L265-L268`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs#L265-L268)
- **Defect**: The condition `IncludeChildTenants && !string.IsNullOrEmpty(TenantHierarchyPath)` returns `true` for **any** `targetTenantId` without inspecting whether `targetTenantId` is an actual child/descendant of `TenantHierarchyPath`.
- **Remediation**: Inject hierarchy verification:
  ```csharp
  if (IncludeChildTenants && !string.IsNullOrEmpty(TenantHierarchyPath) && targetTenantId.HasValue)
  {
      var targetHierarchyPath = _tenantHierarchyResolver.GetHierarchyPath(targetTenantId.Value);
      return TenantHierarchyQueryExtensions.IsDescendantOf(targetHierarchyPath, TenantHierarchyPath);
  }
  ```

#### [FINDING-04] Entitlement-to-Permission Collapse (173 Permissions Provisioned on Free Plan)
- **Location**: [`EditionSeeder.cs#L504-L600`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs#L504-L600), [`TenantPermissionManager.cs#L62-L66`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantPermissionManager.cs#L62-L66), [`SubscriptionChangedEventHandler.cs#L212-L246`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Events/SubscriptionChangedEventHandler.cs#L212-L246)
- **Defect**: The Free Plan (`sports-starter`) activates 6 backend modules. Over 95% of permissions have `RequiredFeature = null`. In `SubscriptionChangedEventHandler`, 100% of the tenant's eligible permissions are assigned to the tenant's super admin role with `ScopeOverride = "hierarchy"`. Result: A free tenant admin receives 173 administrative permissions, including dangerous capabilities like `venue.scope.override`, facility deletions, and financial configuration.
- **Remediation**: Introduce `MinimumTier` (Free, Standard, Pro, Enterprise) and bind administrative permissions to explicit feature flags. Free tiers must only receive basic operational permissions (~25-30 permissions).

#### [FINDING-05] Frontend RouteGuard PBAC Bypass for Workspaces
- **Location**: [`route-guard.tsx#L83-L89`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/providers/route-guard.tsx#L83-L89)
- **Defect**: `"/party-kernel"`, `"/entitlements/subscriptions"`, `"/entitlements/overrides"`, `"/entitlements/signup-content"`, `"/plugins"`, and `"/marketplace"` are placed in `SYSTEM_PAGES`. Any path matching these prefixes bypasses `canAccessPage()`.
- **Remediation**: Remove workspace and dynamic feature pages from `SYSTEM_PAGES`. Route protection must apply to all workspaces.

#### [FINDING-06] Failing Production Cache Mode Validation Test
- **Location**: [`ProductionReplayCacheConfigurationTests.cs#L11-L25`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/API.UnitTests/Configuration/ProductionReplayCacheConfigurationTests.cs#L11-L25)
- **Defect**: `ProductionReplayCacheConfigurationTests.Production_rejects_process_local_cache_for_replay_protection` fails because `WebApplicationBuilder.RegisterCoreServices` does not validate `Cache:Mode=Redis` under `Environments.Production`.
- **Remediation**: In `DependencyInjection.cs#L282`, add:
  ```csharp
  if (environment.IsProduction() && !string.Equals(cacheMode, "Redis", StringComparison.OrdinalIgnoreCase))
  {
      throw new InvalidOperationException("Production requires Cache:Mode=Redis for distributed replay cache protection.");
  }
  ```

---

### P2: Architectural Inconsistencies & Dead Code

#### [FINDING-07] Menu Visibility String Interpolation Mismatch (`${item.Resource}.view`)
- **Location**: [`GetMyRoutesQueryHandler.cs#L189`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyRoutesQueryHandler.cs#L189), [`GetMyMenuQueryHandler.cs#L431`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyMenuQueryHandler.cs#L431), [`GetMyWorkspacesQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Application/Queries/Menu/GetMyWorkspacesQueryHandler.cs)
- **Defect**: Menu queries check permissions via `permissions.Contains($"{item.Resource}.view")`. This breaks granular permissions like `tenants.view_self`, hiding the Tenants menu item from self-tenant admins.
- **Remediation**: Add explicit `RequiredPermissions` supporting logical OR (e.g. `tenants.view|tenants.view_self`) to `MenuItem` entity and menu seeding providers.

#### [FINDING-08] Phantom Scoping Contracts (Zero Business Entity Adoption)
- **Location**: [`BaseDbContext.cs#L550-L610`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L550-L610)
- **Defect**: `BaseDbContext` compiles query filters for `IOwnerScopedEntity` and `IDepartmentScopedEntity`, but zero domain entities implement them. Furthermore, ADR-012 and ADR-017 superseded these designs.
- **Remediation**: Prune dead interfaces and expression visitors from `BaseDbContext`.

#### [FINDING-09] Unhandled 403 HTTP Responses in Frontend Presentation Layer
- **Location**: [`api.service.ts#L167-L170`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/services/api.service.ts#L167-L170)
- **Defect**: When an API endpoint returns 403, `api.service.ts` dispatches a window event, but does not reject with a structured error that presentation components handle cleanly. Views remain in permanent loading states.
- **Remediation**: Standardize 403 handling via TanStack Query error boundaries and present localized empty/unauthorized card states.

---

## 6. Decision Register (Preserve, Consolidate, Replace)

| Subsystem Component | Action | Decision Rationale & Guidance |
|---|---|---|
| **AstraFlow CQRS Engine** | **PRESERVE** | AstraFlow provides clean pipeline isolation, logging, and performance metrics. Preserve intact. |
| **`BaseDbContext` Tenant Filters** | **PRESERVE** | The EF Core global query filter `e.TenantId == CurrentUser.TenantId` is sound, performant, and correctly enforced. |
| **Guardian Database Triggers** | **PRESERVE** | Database-level immutability for system roles and admins prevents destructive administrative accidents. |
| **`IdEncryptionService`** | **PRESERVE** | AES-GCM identifier obfuscation prevents ID enumeration attacks and has strict startup validation. |
| **`JwtService` & Auth DI** | **REPLACE (Fix)** | Eliminate the static fallback secret. Implement strict startup fail-fast validation matching `IdEncryptionService`. |
| **`PermissionAuthorizationHandler`** | **REPLACE (Fix)** | Strip hardcoded `"superadmin"` username bypass. Enforce policy evaluation strictly through claims and PBAC. |
| **`CurrentUserService.CanAccessTenant`** | **REPLACE (Fix)** | Wire `TenantHierarchyQueryExtensions.IsDescendantOf` into `CanAccessTenant` to prevent unauthorized cross-tenant hopping. |
| **Entitlement-to-Permission Mapping** | **CONSOLIDATE** | Decouple module enablement from total permission granting. Introduce `MinimumTier` and require feature flags for administrative capabilities. |
| **Tenant SuperAdmin Role Sync** | **CONSOLIDATE** | Cap tenant superadmin permissions based on the active edition tier instead of granting 100% of the module permission pool. |
| **`IOwnerScopedEntity` / `IDepartmentScopedEntity`** | **CONSOLIDATE (Prune)** | Prune the unused expression visitors and interfaces from `BaseDbContext` in accordance with ADR-012 and ADR-017. |
| **Dynamic Menu & Route Handlers** | **CONSOLIDATE** | Replace `${item.Resource}.view` with explicit `RequiredPermissions` supporting alternatives (`tenants.view|tenants.view_self`). |
| **Frontend `RouteGuard`** | **REPLACE (Fix)** | Remove `/party-kernel`, `/entitlements/*`, `/plugins`, and `/marketplace` from `SYSTEM_PAGES`. Ensure all workspace routes are PBAC-guarded. |

---

## 7. Target Architecture Blueprint

### 7.1 Clean Multi-Tenant Enterprise Model

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PLATFORM CONTROL PLANE                          │
│  • Platform SuperAdmin (TenantId == null)                              │
│  • Manages Editions, Modules, Tenants, Global Auditing                 │
│  • Bypasses tenant query filters ONLY in dedicated Platform context   │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │ Provisions Editions
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          TENANT BOUNDARY                               │
│  Tenant Entity: Id, Code, HierarchyPath, EditionId, Status             │
├────────────────────────────────────────────────────────────────────────┤
│  1. Entitlement Pool (Edition -> Modules & Feature Flags)              │
│     - Free Plan: Core modules enabled with RESTRICTED feature set      │
│     - TenantPermission Pool: Only features explicitly enabled in Tier  │
├────────────────────────────────────────────────────────────────────────┤
│  2. Role & PBAC Layer                                                  │
│     - TenantSuperAdmin Role: Receives ONLY permitted tier features     │
│     - Custom Roles: Subsets of permitted tier features                 │
├────────────────────────────────────────────────────────────────────────┤
│  3. Multi-Tenancy Data Isolation                                       │
│     - BaseDbContext Global Query Filter: [TenantId == CurrentUser]     │
│     - Hierarchy Traversal: STRICT IsDescendantOf(path, ancestorPath)   │
└────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Target Entitlement & Permission Contract

```csharp
public class Permission : BaseEntity<Guid>
{
    public string Name { get; set; } = null!;
    public string Module { get; set; } = null!;
    public string? RequiredFeature { get; set; }
    public EditionTier MinimumTier { get; set; } = EditionTier.Free; // Free, Standard, Pro, Enterprise
    public bool IsAdministrative { get; set; } // Modifies settings, deletes records, overrides scopes
}
```

A permission is eligible for a tenant IF AND ONLY IF:
1. Its `Module` is active in the tenant's Edition.
2. Its `MinimumTier` $\le$ tenant's current `EditionTier`.
3. Its `RequiredFeature` is null OR enabled in the tenant's features.
4. If `IsAdministrative == true`, the tenant's Edition must explicitly allow administrative capabilities.

---

## 8. Implementation Roadmap & Phased Execution Plan

```
┌──────────────────────────────────────────────────────────────────────────┐
│ PHASE 1: IMMEDIATE SECURITY HOTFIXES (Zero Breaking Changes)             │
│ • Fix FINDING-01: Remove JWT fallback secret, enforce fail-fast startup. │
│ • Fix FINDING-02: Remove "superadmin" username bypass in PBAC handler.   │
│ • Fix FINDING-03: Implement strict IsDescendantOf in CanAccessTenant.    │
│ • Fix FINDING-05: Remove workspace pages from SYSTEM_PAGES.              │
│ • Fix FINDING-06: Add Cache:Mode=Redis check in DependencyInjection.cs.  │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ PHASE 2: ENTITLEMENT & ROLE TIERING REFACTOR                             │
│ • Fix FINDING-04: Implement MinimumTier & Feature gating on permissions. │
│ • Update EditionSeeder: Restrict Free Plan feature permissions.          │
│ • Update SubscriptionChangedEventHandler: Cap TenantSuperAdmin role.     │
│ • Add migration for Permission.MinimumTier & IsAdministrative.           │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ PHASE 3: NAVIGATION & DYNAMIC MENUS ALIGNMENT                            │
│ • Fix FINDING-07: Add RequiredPermissions supporting "view_self" to Menu.│
│ • Align GetMyMenuQueryHandler and GetMyRoutesQueryHandler.               │
│ • Ensure AppSidebar correctly displays self-tenant links.                │
└────────────────────────────────────┬─────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ PHASE 4: DATA SCOPING CLEANUP & FRONTEND DEFENSE-IN-DEPTH                │
│ • Fix FINDING-08: Prune obsolete IDepartmentScopedEntity from DbContext. │
│ • Fix FINDING-09: Add standard 403 TanStack Query error boundaries.      │
│ • Run full test verification: Backend tests + Frontend lint/build.       │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Authoritative Answers to the 10 Core Questions

### Q1: Is the current foundation safe enough to extend with new modules?
**Answer**: In its current form, **NO**. The hardcoded JWT fallback keys, global username-based bypasses, and broken cross-tenant hierarchy checks constitute severe vulnerabilities. Once Phase 1 hotfixes are applied, the foundation will be exceptionally strong and safe for extension.

### Q2: Can a new module register permissions, workspaces, menus, and routes consistently?
**Answer**: **Yes, with one correction**. The `IModulePermissionProvider` and `IModuleMenuProvider` contracts are clean and decoupled. However, `MenuItem` must be enhanced to accept explicit `RequiredPermissions` (supporting logical OR) rather than assuming `${item.Resource}.view`.

### Q3: Is tenant isolation genuinely enforced?
**Answer**: **Yes, at the EF Core query layer; NO, at the hierarchy switching layer**. `BaseDbContext` global query filters strictly enforce `TenantId == CurrentUser.TenantId`. However, `CurrentUserService.CanAccessTenant` contains a logic bug that allows arbitrary cross-tenant access when `IncludeChildTenants` is set.

### Q4: Are organizational scopes enforced on protected resources?
**Answer**: **NO**. `IOwnerScopedEntity` and `IDepartmentScopedEntity` exist in `BaseDbContext` as dead scaffolding with 0 entity implementations. Accepted ADR-012 and ADR-017 established that departments and record owners are not access control boundaries.

### Q5: Are entitlements and RBAC correctly separated?
**Answer**: **Conceptually yes, but in practice they collapse**. Editions govern modules and features, while Roles govern permissions. However, because >95% of permissions lack a `RequiredFeature` and `SubscriptionChangedEventHandler` copies 100% of tenant permissions into `TenantSuperAdmin`, enabling a module on a Free tier grants 173 administrative privileges.

### Q6: Can permission changes safely propagate during an active session?
**Answer**: **Yes**. Permissions are not embedded in JWT access tokens; they are loaded dynamically from server-side cache (`_permissionCache`). Revoking a permission or changing a role takes effect on the next HTTP request once the cache is invalidated.

### Q7: Are frontend navigation and backend authorization consistent?
**Answer**: **Partially inconsistent**. Frontend `RouteGuard` contains hardcoded bypasses for `/party-kernel`, `/entitlements/*`, `/plugins`, and `/marketplace`, while backend menu queries hide items due to the `${item.Resource}.view` mismatch.

### Q8: What exactly must be fixed before declaring the foundation enterprise-ready?
**Answer**: The 5 P0/P1 fixes in Phase 1:
1. Remove JWT fallback secret and enforce fail-fast startup.
2. Remove `"superadmin"` username check in `PermissionAuthorizationHandler`.
3. Implement `IsDescendantOf` validation in `CanAccessTenant`.
4. Remove workspace routes from `SYSTEM_PAGES` in `route-guard.tsx`.
5. Enforce `Cache:Mode=Redis` under `Environments.Production`.

### Q9: What should be intentionally deferred?
**Answer**:
- Full multi-site physical row-level isolation within a single tenant.
- Complex hierarchical multi-tenant billing aggregation.
- Replacement of AstraFlow CQRS or the Next.js router.

### Q10: Should we repair, consolidate, partially replace, or rebuild?
**Answer**: **Option B: Consolidated Bounded Refactor**. A full rebuild is completely unjustified because the core AstraFlow CQRS, EF Core multi-DB schema isolation, IdEncryptionService, and sub-module MVVM layering are sound and robust. Targeted refactoring of the 5 specific security/isolation flaws is sufficient.

---

## 10. Remaining Questions & Gaps

1. **Production Secret Provider Integration**:
   - While `SecretValidationExtensions.cs` verifies secret length and rejects default prefixes, the exact mechanism for production secret injection (Azure Key Vault, AWS Secrets Manager, HashiCorp Vault, Kubernetes Secrets) is not yet codified in the deployment scripts.
2. **Operational Scope Future Roadmap**:
   - Product management must clarify whether physical Branch/Site row-level scoping will be required for multi-site enterprise clients in a future phase, or if single-tenant schema isolation remains the permanent architectural boundary.
3. **Cross-Tenant Hierarchy Mutation Constraints**:
   - Is parent-child tenant hierarchy intended strictly for read-only aggregation (e.g. Federation reporting on Clubs), or are parent tenant admins authorized to mutate child tenant data across tenant boundaries?
4. **Immediate Priority for Next Implementation Worker**:
   - The next worker should focus strictly on executing **Phase 1 Security Hotfixes**:
     - Remove fallback secret in `JwtService.cs` and `DependencyInjection.cs`.
     - Remove `superadmin` username check in `PermissionAuthorizationHandler.cs`.
     - Wire `TenantHierarchyQueryExtensions.IsDescendantOf` into `CurrentUserService.CanAccessTenant`.
     - Clean `SYSTEM_PAGES` in `route-guard.tsx`.
     - Add `Cache:Mode=Redis` production validation to resolve the failing unit test.
