# SCRIPE Feature & Permission Lifecycle Specification

> **Document Scope:** Canonical end-to-end lifecycle specification governing how capabilities and permissions transition across **Defined -> Available -> Assignable -> Assigned -> Effective** in SCRIPE (`.NET 10` + `AstraFlow` + `Next.js 16`), including multi-subscription merging, non-destructive feature toggles, cache eviction ordering, and standing cross-tenant membership enforcement.

---

## 1. The 5-State Feature & Permission Lifecycle

| State | Authority / Store | Governing Component(s) | Invariant & Failure Mode |
| --- | --- | --- | --- |
| **1. Defined** | Compile-time `IModulePermissionProvider` (`490`) & `IModuleFeatureProvider` (`190`) + DB `Permissions` / `Features` tables | `PermissionDefinition`, `IPermissionCatalogCache` (`FrozenDictionary`), `PermissionSeeder`, `FeatureSeeder` | `0` duplicate keys; `0` invalid `RequiredFeature` refs; every permission declares `RequiredFeature`, `RequiredAnyFeatures` (`10`), or explicit `IsGloballyAvailable` (`10`). Unknown codes fail closed. |
| **2. Available** | Tenant active/trialing subscriptions + `EditionFeatures` + `TenantFeatureOverrides` -> `TenantPermissions` table | `EffectiveFeatureMapBuilder`, `FeaturePackExpansion.ApplyVenuePackDefaults`, `SubscriptionChangedEventHandler`, `TenantPermissionManager` | Precedence: `TenantFeatureOverride` -> `EditionFeature` -> `FeaturePackExpansion` -> `Feature.DefaultValue` (`IsMarketingOnly` always reset to `DefaultValue`). Only `!PlatformOnly && IsFeatureSatisfied(code, effectiveFeatures)` rows enter `TenantPermissions` (`389` on `scripe-internal`). `IsGloballyAvailable` tenant modules (`Identity`, `Entitlements`) are retained even if module feature toggles are `"false"`. |
| **3. Assignable** | Tenant RBAC & UserGroup Picker APIs | `PermissionsController` (`GetPermissions`, `GetGroupedPermissions`), `RolesController` (`GetCurrentTenantAvailablePermissions*`) | When `_currentUser.TenantId != null`, strictly returns ONLY `!PlatformOnly && InTenantPool && LiveFeatureSatisfied` codes. Zero leakage of the `69` `PlatformOnly` or `32` disabled-module (`Plugins`/`Marketplace`) codes. |
| **4. Assigned** | `RolePermissions`, `UserGroupRoles`, `UserGroupRestrictions`, `AdminRoles`, `AdminDelegations` | `AssignPermissionsToRoleCommandHandler`, `SetGroupRestrictionsCommandHandler`, `PermissionResourceNormalizer`, `CreateRole/CloneRoleCommandHandler` | Tenant roles forbid `all_tenants` (`own`, `own_tenant`, `hierarchy` only); `Priority >= 0` (`0` = highest, protected against non-SA escalation); `UserGroupRestriction` preserves dotted resources (`crm.opportunities`, `finance.payments`); disabling a feature **never deletes** regular `RolePermission` rows. |
| **5. Effective** | Runtime HTTP Pipeline + MediatR + Background Workers + Next.js Principal State | `MiddlewarePipeline`, `TenantContextMiddleware`, `PermissionAuthorizationHandler`, `IPermissionContextValidator`, `IFeatureChecker`, `AdminSecurityService`, `FieldLevelSecurityMergeHelper`, `EndpointResourceResolver` | Even with a valid unexpired JWT, live `IFeatureChecker` rejects disabled features (`403 Forbidden`); multi-role FLS intersects across read-capable roles and **unions** `UserGroupRestriction` overlays; queued `DataTransfer` jobs re-verify `IFeatureChecker` before execution. |

---

## 2. Lifecycle State Machine & Non-Destructive Feature Toggle Flow

```mermaid
stateDiagram-v2
    [*] --> Defined: Startup DI + PermissionSeeder / FeatureSeeder
    Defined --> PlatformOnlyBlocked: PlatformOnly == true (69 perms)
    Defined --> Available: Tenant Edition + Overrides Satisfy Feature (389 on SCRIPE)
    Defined --> FeatureDisabled: Edition/Override == false (32 on SCRIPE: Plugins + Marketplace)

    Available --> Assignable: !PlatformOnly + Tenant Pool + Live IFeatureChecker
    Assignable --> Assigned: RolePermission (own/own_tenant/hierarchy) + UserGroupRestriction
    Assigned --> Effective: Runtime Middleware + AdminSecurityService + FLS Merge

    Effective --> FeatureDisabled: Admin Disables Feature Override / Edition Downgrade
    FeatureDisabled --> Effective: Admin Re-Enables Feature (Custom RolePermissions Intact!)

    PlatformOnlyBlocked --> [*]: Never Assignable or Effective in Tenant Context
```

### Non-Destructive Downgrade & Re-Enable Invariant
1. **When a feature is disabled** (`TenantFeatureOverride("CRM.Enabled", "false")` or edition downgrade):
   - `TenantPermissionManager.SyncPermissionsForModulesAsync` removes `crm.*` from `TenantPermissions` and `SubscriptionChangedEventHandler.RoleSync` mirrors the removal on `T_SCRIPE_SA` (`IsTenantSuperAdmin = true`).
   - Regular/custom `RolePermission` rows (`T_SCRIPE_CRM_MANAGER`, `T_SCRIPE_CRM_SALES_REP`, `T_SCRIPE_CRM_SDR`, etc.) are **preserved in DB** (`TenantPermissionManager` non-destructive sync).
   - At runtime, `PermissionAuthorizationHandler` + `IPermissionContextValidator` check live `IFeatureChecker` (`FeatureCache`), immediately returning `403 Forbidden` even for stale JWTs or cached `AdminPermissionCache` entries.
2. **When the feature is re-enabled** (`"true"`):
   - `EffectiveFeatureMapBuilder` recomputes the merged feature map across all active/trialing subscriptions + overrides + `Venue` pack expansion.
   - `TenantPermissions` and `T_SCRIPE_SA` regain `crm.*`, and all custom `RolePermission` assignments (`ScopeOverride`, `RestrictedFieldsJson`) immediately become `Effective` again without operator re-configuration.

---

## 3. Feature Resolution Precedence & Multi-Subscription Safety

All `SubscriptionChangedEvent` publishers (command handlers, rollout jobs, reconciliation jobs, Stripe webhooks, and fallback downgrade services) and runtime `FeatureChecker.Resolution` MUST use the exact same precedence order:

1. **Tenant Active Subscriptions (`Active` or `Trialing` — excluding `PastDue`):**
   - Base edition metadata (`Tenant.EditionId`, `Tenant.EditionName`, `Tenant.EditionEndDate`, `SubscriptionStatus`) resolves strictly from the **Base** subscription (`SubscriptionType.Base`, fallback `subs[0]`) so Add-On editions never overwrite the tenant's displayed base plan.
   - Feature values merge across ALL active/trialing subscriptions (`Base` + `AddOn`).
2. **`FeaturePackExpansion.ApplyVenuePackDefaults`:**
   - Applied after explicit `EditionFeature` rows and **before** `TenantFeatureOverride` / `Feature.DefaultValue` `"false"` fallbacks: if `Venue.Enabled == "true"`, defaults `CatalogPricing.{Enabled,DynamicRules.Enabled,TaxesDiscounts.Enabled}` and `Finance.Enabled` via `TryAdd` so explicit edition/tenant `"false"` overrides always win.
3. **`TenantFeatureOverride`:**
   - Tenant-level explicit overrides supersede edition and pack values (except `IsMarketingOnly` features, which always reset to `Feature.DefaultValue`).
4. **Fail-Closed `HttpFeatureChecker` (Microservices Mode):**
   - `HttpFeatureChecker` fails closed (`false` / `0` or exception) on Entitlements transport/timeout errors, matching `FeatureChecker.Resolution`.

---

## 4. Commit-Before-Invalidate Cache Eviction Sequence

To eliminate stale `30s` `admin:principal:*` windows, pre-commit stale cache re-population, and cross-session leaks:

```mermaid
sequenceDiagram
    autonumber
    actor Op as Admin / Entitlements Command
    participant UoW as DB + IUnitOfWork
    participant FC as IFeatureCache / ITenantFeatureCacheInvalidator
    participant Bus as SubscriptionChangedEvent / Domain Event
    participant TPM as TenantPermissionManager
    participant APC as AdminPermissionCache
    participant PRH as PrincipalResponseCacheHelper
    participant FE as Next.js TanStack + Zustand

    Op->>UoW: SaveChangesAsync(ct) [Commit First!]
    UoW-->>Op: Transaction Committed
    Op->>FC: InvalidateTenant(tenantId) / InvalidateAll()
    Op->>Bus: Publish(SubscriptionChangedEvent)
    Bus->>TPM: SyncPermissionsForModulesAsync(enabledModules)
    TPM->>APC: InvalidateAdmin(id) / InvalidateAll()
    APC->>PRH: Bump Version Stamp (admin:principal:*)
    Note over FE: Next API call or 401/403 / mutation callback
    FE->>FE: use-authorization-sync invalidates entitlements, nav, pickers
    FE->>Op: GET /auth/admin/principal (fresh permissions, [] overwrite, FLS)
```

### Eviction Guarantees
- **Commit-Before-Invalidate:** Every Entitlements mutation (`SetEditionFeature`, `RemoveEditionFeature`, `PublishEditionVersion`, `DirectApplyEditionFeatures`, `SetFeatureOverride`, `RemoveFeatureOverride`, `ResyncTenantPermissions`, `AssignEdition`, `ChangeEdition`, `ResumeSubscription`) awaits `_unitOfWork.SaveChangesAsync(ct)` **before** clearing `_featureCache` or publishing `SubscriptionChangedEvent`.
- **Lifecycle Event Parity:** `SubscriptionCanceled`, `SubscriptionExpired`, `SubscriptionSuspended`, and `SubscriptionResumed` event handlers evict both `IAdminPermissionCache` (which cascades to `PrincipalResponseCacheHelper`) and `ITenantFeatureCacheInvalidator` for the tenant and suspended child tenants.
- **Background Job Re-Validation:** `DataExchangeOrchestrator` (`ExecuteExportJobCoreAsync`, `ExecuteJobCoreAsync`) re-evaluates `IFeatureChecker` (`DataTransfer.Access`, `Import`/`Export`, module feature) and live admin status at execution start rather than trusting frozen `ActorSnapshotJson`.

---

## 5. Runtime Request Pipeline & Context-Switch Parity

```text
UseAuthentication
  -> ApiKeyUsageMiddleware
  -> RateLimiting
  -> CsrfProtection
  -> InputSanitization
  -> TrustedCidrEnforcementMiddleware
  -> MustChangePasswordMiddleware
  -> UseTenantContextValidation  (TenantContextMiddleware: sets EffectivePermissions + EffectiveRestrictedFields)
       └─ Guard: unauthenticated callers pass straight through (no false 403 on AllowAnonymous/401)
  -> RequireMfaEnrollmentMiddleware (reads ValidatedContextMode / ValidatedTenantId!)
  -> UseAuthorization (PermissionAuthorizationHandler + IPermissionContextValidator)
       ├─ Rejects PlatformOnly if ClaimTenantId != null OR IsMembershipContext == true
       ├─ Intersects pat_scope claims on Personal Access Tokens (blocks SystemProtected bypass)
       └─ Evaluates live IFeatureChecker on EffectiveTenantId for !PlatformOnly permissions
  -> UseReplayProtection
  -> EndpointResourceResolver -> RestrictedFieldsAuthorizationFilter / FieldProjectionMiddleware
```

### Multi-Role FLS & Context-Switch Rules
- **`Home A = false, Target B = true` vs `Home A = true, Target B = false`:** Because `UseTenantContextValidation` executes **before** `UseAuthorization`, `MembershipMode` resolves target tenant `EffectivePermissions`, `EffectiveRestrictedFields`, and `ValidatedTenantId` cleanly in both directions (`A=false, B=true -> 200 OK`; `A=true, B=false -> 403 Forbidden`).
- **Multi-Role FLS Resolution (`FieldLevelSecurityMergeHelper`):**
  1. Normalize resources with `PermissionResourceNormalizer` (preserving dotted resources like `crm.opportunities`, `finance.payments`, `datatransfer.jobs`).
  2. Filter to active, non-deleted, tenant-entitled `RolePermission` rows.
  3. Prefer roles holding at least one read-capable action (`StartsWith("view")`, `StartsWith("export")`, `read`, `list`, `audit`) before intersecting across roles (`CRM_SALES_REP ∩ CRM_MANAGER = []`).
  4. **Union** all active `UserGroupRestriction` overlays (`GRP_SCRIPE_PII_MASKED`) on top (`OrdinalIgnoreCase` on both resource keys and field sets).
- **Frontend State Reset (`SCRIPE-Frontend`):**
  - `applyRefreshedPrincipal` overwrites `roles`/`permissions`/`restrictedFields` even when `[]` (zero stale retention) and clears Zustand + navigation + `queryClient` on `401`/`403`.
  - Context switches (`redirectTo: null`) immediately trigger `getCurrentPrincipal` resync and purge `["tenant-entitlements"]`, `["user-subscription", "me"]`, `["navigation"]`, and permission-picker caches.
