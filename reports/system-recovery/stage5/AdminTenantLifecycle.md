# Stage 5 — Journey Verification: Platform Admin & Tenant Lifecycle

**Scope:** Platform-admin tenant list/detail/health views, Recycle Bin (regression-check on the
Stage 4 NEW-P0-9 fix), `ToggleSafeModeCommandHandler` (NEW-P0-12), `AddTenantDomainCommandHandler`
(NEW-P0-11), tenant health/analytics aggregation for platform admins vs. tenant admins, and a
sanity check that Audit/Compliance dashboards have a real, tenant-scoped backend.

**Method:** Every file below was opened and read in full (not inferred from name/signature).
`SCRIPE-Frontend` and `SCRIPE-Backend` are separate git repos under the outer `D:\01_PROJECTS\SCRIPE`,
both on branch `scaling/wave2`, both clean at HEAD (`SCRIPE-Backend@c1db0972`,
`SCRIPE-Frontend@7c2fed05`) at the time of this pass. Where a fix's correctness depended on the
EF Core ambient tenant-filter mechanism (not just the code in the file being read), that mechanism
(`BaseDbContext.ApplyTenantFilters`, `Repository<T,TId>.GetByIdAsync`, `HandleAuditableEntities`)
was independently re-traced rather than assumed safe from a doc comment.

---

## 1. Hop-by-hop trace

| # | File:Line | What it does | Tenant / auth / error-handling check |
|---|---|---|---|
| 1 | `SCRIPE-Frontend/src/app/(modules)/(workspace-admin)/tenants/page.tsx` | Thin route → dynamic-imports `TenantsView` from `src/modules/admin/identity/tenants` (the `@modules/identity/tenants` alias resolves there, not to a literal `src/modules/identity/` folder). | — |
| 2 | `SCRIPE-Frontend/.../identity/tenants/src/presentation/viewmodels/useTenantsViewModel.ts:59-98` | `isSystemAdmin` is derived client-side from `user.adminTypeName` containing "super"/"system" (display-only UX branch: system admins call `tenantRepository.getTree()`, everyone else calls `getMyChildren()`). | This is a UI convenience branch only — the actual authorization boundary is server-side (see #12-13 below), so a spoofed client-side flag can't widen server data. |
| 3 | `SCRIPE-Frontend/.../tenants/[id]/page.tsx` → `TenantDetailPage.tsx:105-127` | Renders `TenantHeader`, `TenantStats`, `TenantTabs` for a given `tenantId`. No health tab wired into this specific page (health lives in a separate Revenue Analytics view, see #14-16). | — |
| 4 | `SCRIPE-Frontend/.../recycle-bin/page.tsx` → `RecycleBinView.tsx` / `useRecycleBinViewModel.ts:73-76` | `GET /api/v1/recycle-bin` (no client-supplied tenant filter at all — grouped tenants/admins/users/roles/userGroups response). Restore: `POST /api/v1/recycle-bin/{entityType}/{id}/restore`; bulk: `POST /api/v1/recycle-bin/bulk-restore`. | Client sends no tenant hint anywhere — all scoping must happen server-side (verified below). |
| 5 | `SCRIPE-Backend/src/Host/API/Controllers/System/RecycleBinController.cs:16-84` | Class-level `[AdminOnly]`; `GetDeletedItems` = `[PermissionRequired("recycle_bin.view")]`, `RestoreItem`/`BulkRestoreItems` = `[PermissionRequired("recycle_bin.restore")]`. No system-admin-only attribute at the controller/action level — both are ordinary permissions. | No `recycle_bin.*` permission is wired into any default role seed anywhere in `Identity.Infrastructure/Persistence/Seeding` (grep-confirmed, 0 matches) — exploitability historically depended entirely on a tenant being able to self-grant the permission to a custom role, which is exactly the assumption Stage 4 flagged as unenforced. |
| 6 | `Identity.Domain/Interfaces/IRecycleBinRepository.cs:1-86` | Interface doc now states the contract explicitly: Admin/User/Role/UserGroup get+restore methods take an optional `tenantId` (`null` = platform-admin unrestricted); `GetDeletedTenantsAsync`/`RestoreTenantAsync`/`CascadeRestoreTenantChildrenAsync` have no tenant parameter of their own and are documented platform-admin-only "at the handler layer." | Matches what the implementation actually does (verified next row). |
| 7 | `Identity.Infrastructure/Persistence/Repositories/RecycleBinRepository.cs:21-318` | `GetDeletedAdminsAsync`/`GetDeletedUsersAsync`/`GetDeletedRolesAsync`/`GetDeletedUserGroupsAsync` (lines 31-92): `.IgnoreQueryFilters()` + `.Where(new IsDeletedSpec<T>())`, and **when `tenantId.HasValue`, an additional `.Where(x => x.TenantId == tenantId.Value)`**. `RestoreAdminAsync`/`RestoreUserAsync`/`RestoreRoleAsync`/`RestoreUserGroupAsync` (111-248): the `FirstOrDefaultAsync` predicate itself embeds `(!tenantId.HasValue \|\| x.TenantId == tenantId.Value)` — a mismatched tenant produces `null` (indistinguishable from not-found, no oracle). `CascadeRestoreTenantChildrenAsync` (251-317): every one of its 4 bulk `ExecuteUpdateAsync` calls filters `.Where(x => x.IsDeleted && x.TenantId == tenantId)` (required, non-nullable parameter). `GetDeletedTenantsAsync`/`RestoreTenantAsync` (21-29, 94-109): no tenant filter at all, by design (`Tenant` has no `TenantId` property — it is the tenant root). | Repository-layer scoping is real, not just documented. |
| 8 | `Identity.Application/Queries/RecycleBin/GetDeletedItemsQueryHandler.cs:43-63` | `callerTenantId = _currentUser.TenantId` (context-aware: drill-down-aware, JWT-claim-based). `deletedTenants = callerTenantId.HasValue ? [] : GetDeletedTenantsAsync()`; Admins/Users/Roles/UserGroups all pass `callerTenantId` straight through to the repository. | A tenant-bound caller gets an **empty** tenants array and is transparently scoped to their own tenant's Admins/Users/Roles/UserGroups; a platform admin (`TenantId == null`) sees everything. |
| 9 | `Identity.Application/Commands/RecycleBin/RestoreDeletedItemCommandHandler.cs:50-161` | Same `callerTenantId` pattern. `RestoreTenantAsync` helper (83-102): `if (callerTenantId.HasValue) return Error.Forbidden(...)` **before** ever calling the repository — explicit platform-admin gate. Admin/User/Role/UserGroup restore branches (104-161) pass `callerTenantId` through to the already-scoped repository methods. | Tenant restore is a hard 403 for any tenant-bound caller, not just an empty result. |
| 10 | `Identity.Application/Commands/RecycleBin/BulkRestoreDeletedItemsCommandHandler.cs:54-132` | Same pattern; `RestoreTenantWithCascadeAsync` (108-120) returns `false` (silently skipped in the bulk response count) for any tenant-bound caller instead of erroring the whole batch. | Consistent with the single-item handler's intent, bulk-appropriate semantics. |
| 11 | `Core.Infrastructure/Database/BaseDbContext.cs:393-430` (`HandleAuditableEntities`) | On `EntityState.Deleted` for an `ISoftDeletable` entity: converts to `Modified`, sets only `IsDeleted`/`DeletedAt`/`DeletedBy`. **`TenantId` is never touched.** | Confirms restore (which also never writes `TenantId`) cannot silently drop or corrupt the tenant link — the FK survives the delete→restore round trip untouched at both ends. |
| 12 | `Core.Infrastructure/Services/CurrentUserService.cs:68-163` | `TenantId` returns `ContextTenantId ?? _claimTenantId` (JWT `tenantId` claim). `ContextTenantId` requires `HasPermission("tenants.drill_down")` and a valid `X-Tenant-Context` header; empty/absent header ⇒ `null` ⇒ falls back to the JWT claim. | A tenant-bound admin without `tenants.drill_down` can never make `TenantId` resolve to `null` — confirmed there is no path for an ordinary tenant admin to spoof "platform admin" status via this property. |
| 13 | `Host/API/Middleware/TenantContextMiddleware.cs:34-132` | Second gate on `X-Tenant-Context`: even with `tenants.drill_down`, the target tenant must be the caller's own tenant or a descendant (`ITenantHierarchyService.IsDescendantOrSameAsync`), enforced for everyone except `IsSystemProtectedAdmin` or a caller with no home tenant (`ClaimTenantId == null`, i.e. an already-genuine platform admin). Doc comment states this was itself a prior fix ("Only the first was ever checked... this now enforces it"). | Re-verified intact; closes the one remaining question about whether drill-down could be aimed out-of-hierarchy. |
| 14 | `Host/API/Controllers/Entitlements/AnalyticsController.cs:165-217` | `GET /health` → `GetTenantHealthScoresQuery` (platform-wide ranked list); `GET /health/{tenantId}` → `GetTenantHealthByIdQuery` (single-tenant detail). Both gated by the ordinary `[PermissionRequired("revenue_analytics.view_health")]` (not restricted to platform admins at the controller level). | — |
| 15 | `Entitlements.Application/Queries/Analytics/GetTenantHealthScores/GetTenantHealthScoresQueryHandler.cs:34-45` | `if (_permissionChecker.GetCurrentTenantId().HasValue) return Forbidden("Platform-wide analytics require platform admin access.")` **before** querying; only a caller with `TenantId == null` reaches `_snapshotRepo.GetLatestSnapshotsPagedAsync(...)`, which excludes only the `TenantId == Guid.Empty` platform-aggregate sentinel row — i.e. every real tenant, unfiltered. | Platform admin correctly sees every tenant; a tenant-bound caller is denied outright (stricter than "own tenant only," which is fine since a cross-tenant ranked list has no single-tenant equivalent). |
| 16 | `Entitlements.Application/Queries/Analytics/GetTenantHealthById/GetTenantHealthByIdQueryHandler.cs:34-43` | `if (!await _permissionChecker.CanAccessTenantAsync(request.TenantId, ct)) return NotFound` before fetching `_snapshotRepo.GetLatestForTenantAsync(request.TenantId, ct)`. | `PermissionChecker.CanAccessTenantAsync` (`Core.Application/Authorization/PermissionChecker.cs:63-89`): `IsSystemProtectedAdmin` → true; own-tenant exact match → true; hierarchy descendant → true; anything else, including a "regular" platform admin who hasn't drilled down (`TenantId==null` and not system-protected) → **false**. Verified this is deliberate (matches `BaseDbContext`'s documented "no blanket bypass, must drill down" philosophy), not a broken gate — a real platform admin still reaches any tenant by setting `X-Tenant-Context` first. |
| 17 | `SCRIPE-Frontend/.../billing/entitlements/analytics/src/presentation/components/HealthTab.tsx:1-238` | Renders the platform-wide ranked list (`tenantId`, `tenantName`, `healthScore`, `scoreChange`, `riskLevel`, `mrrEnd`, `activeUserCount/totalUserCount`) — field-for-field match with `GetTenantHealthScoresQueryHandler`'s response shape. Real, live consumer, not a stub. | — |
| 18 | `SCRIPE-Frontend/.../audit/page.tsx` → `AuditView.tsx` → `useAuditViewModel.ts:162-196` | `GET /api/v1/Audit/logs` via `AuditService.getLogs`, real TanStack Query + real HTTP call (no mock). | — |
| 19 | `Host/API/Controllers/System/AuditController.cs:37-79` → `Identity.Application/Queries/Audit/GetAuditLogsQueryHandler.cs:30-56` | `tenantIds = await _dataScopeService.GetAccessibleTenantIdsAsync("audit.view", ct)` → passed into `AuditLogFilter.TenantIds`. | `DataScopeService.GetAccessibleTenantIdsAsync`/`ResolveAllTenantsAsync` (`Core.Infrastructure/Services/DataScopeService.cs:106-199`): returns `null` (unrestricted) **only** when `ClaimTenantId` is truly absent; a tenant admin is capped to their own hierarchy even if a permission-scope override literally says `all_tenants` ("This prevents a tenant admin from EVER seeing parent/sibling tenant data" — in-line comment, verified true by reading the code, not just trusting the comment). `AuditLogRepository.ApplyTenantScope` (`Core.Infrastructure/Persistence/Repositories/AuditLogRepository.cs:618-627`): `tenantIds == null` ⇒ no filter; otherwise `.Where(new AuditByTenantScopeSpec(tenantIds))`. Real, correctly-scoped backend. |
| 20 | `SCRIPE-Frontend/.../compliance/page.tsx` → `ComplianceDashboardView.tsx` → `useDashboardViewModel.ts` | `GET /api/v1/compliance/dashboard` via `DashboardService.getDashboard()`, real HTTP call. | — |
| 21 | `Host/API/Controllers/Compliance/ComplianceDashboardController.cs:26-37` → `Compliance.Application/Queries/Dashboard/GetComplianceDashboardQueryHandler.cs:20-85` | Controller: `tenantId = currentUser.IsSuperAdmin ? null : currentUser.TenantId`. Handler filters every DSR/consent query by `(!request.TenantId.HasValue \|\| x.TenantId == request.TenantId)`. | Checked whether `IsSuperAdmin` (`HasRole("SUPER_ADMIN")`/`HasRole("SYSTEM_SUPER_ADMIN")`, exact-match) could be spoofed by a tenant admin creating a same-named custom role: **no** — `CreateRoleCommandHandler.cs:125-133` always prefixes tenant-scoped role codes with the tenant's own code (`"{tenant.Code}_{request.Code}"`), and creating a genuinely unprefixed `"System_..."` role requires an already-fully-unrestricted `roles.create` data-scope (i.e. already a platform admin). A tenant-bound admin can never mint a literal `SUPER_ADMIN`/`SYSTEM_SUPER_ADMIN`-coded role for themselves. Real backend, correctly scoped. |

---

## 2. Regression-checks — explicit pass/fail

### (2a) `RecycleBinRepository`/`IRecycleBinRepository` — **PASS**
All 11 interface methods read in full (`IRecycleBinRepository.cs`) and cross-checked against the
implementation (`RecycleBinRepository.cs`, all 318 lines read). Every Admin/User/Role/UserGroup
get/restore method now takes an explicit optional `tenantId` and applies it as a real `Where`/predicate
clause, not merely documented. Tenant-targeted operations (`GetDeletedTenantsAsync`, `RestoreTenantAsync`,
`CascadeRestoreTenantChildrenAsync`) carry no tenant parameter of their own by design (`Tenant` has no
`TenantId` column) and are restricted to platform-admin callers **at the handler layer**, confirmed in
both `RestoreDeletedItemCommandHandler.cs:85-86` (`if (callerTenantId.HasValue) return Forbidden`) and
`BulkRestoreDeletedItemsCommandHandler.cs:110-111` (silently skipped, not erroring the batch).

### (2b) 3 consuming handlers — **PASS** on all 3 sub-checks
- **(a) A regular tenant admin cannot list or restore another tenant's deleted items:** `GetDeletedItemsQueryHandler` passes `callerTenantId` (non-null for a tenant-bound caller) into every Admin/User/Role/UserGroup fetch, and returns an empty array for Tenants. `RestoreDeletedItemCommandHandler`/`BulkRestoreDeletedItemsCommandHandler` pass the same `callerTenantId` into the repository's restore predicates — a restore attempt against another tenant's item returns `NotFound` (repository predicate excludes it, `entity == null`), not a silent cross-tenant mutation.
- **(b) A regular tenant admin cannot cascade-restore or touch tenant-level records:** `RestoreTenantAsync`/`RestoreTenantWithCascadeAsync` both gate on `callerTenantId.HasValue` **before** calling into the repository at all (hard 403 for the single-item path, silent no-op-with-`false` for bulk) — `CascadeRestoreTenantChildrenAsync` is only ever reached from inside those two already-gated call sites.
- **(c) Restore re-associates the item correctly, doesn't drop/corrupt the tenant link:** confirmed via `BaseDbContext.HandleAuditableEntities` (`:393-430`) — soft-delete conversion touches only `IsDeleted`/`DeletedAt`/`DeletedBy`; `RecycleBinRepository`'s restore methods likewise never write `TenantId`. The FK is never touched by either half of the delete↔restore cycle, so there is nothing to corrupt.

### (2c) `ToggleSafeModeCommandHandler` — **PASS**
`Identity.Application/Queries/Tenant/ToggleSafeModeCommandHandler.cs:61-62`:
```csharp
if (_currentUser.TenantId.HasValue)
    return Error.Forbidden(ErrorCodes.Forbidden, _l["auth.forbidden"]);
```
This is a real, executable guard immediately after ID decryption and before the tenant is even
fetched — not merely the pre-existing header comment ("system admin only") that Stage 4 found was
previously unenforced. Controller (`CustomizationController.cs:290-291`) still gates only on the
ordinary `[PermissionRequired("tenants.update")]`, confirming the fix is entirely and correctly at
the handler layer, matching the ledger's description.

### (2d) `AddTenantDomainCommandHandler` — **PASS** (see also §3 Finding 1 for an unfixed sibling)
`Identity.Application/Commands/TenantDomain/AddTenantDomainCommandHandler.cs:68-69`:
```csharp
if (_currentUser.TenantId.HasValue && tenantId != _currentUser.TenantId)
    return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("tenant"));
```
A tenant-bound caller can only add a domain to their own tenant (any other `{id}` in the route
produces `NotFound`, not a 403 — avoids confirming the other tenant's existence via a different
status code than "doesn't exist"). A platform admin (`TenantId == null`) is unrestricted, matching
intent. Controller (`TenantsController.cs:66-71`) still gates only on ordinary `tenants.update`,
confirming the fix is entirely at the handler layer as the ledger describes.

---

## 3. Findings

### P0 — `GetTenantDomainsQueryHandler` discloses any tenant's custom-domain list, including the DNS-verification secret token, to any admin holding the ordinary `tenants.view` permission
- **Where:** `Identity.Application/Commands/TenantDomain/GetTenantDomainsQueryHandler.cs:22-65`. No `ICurrentUser` is injected at all. `tenantId` is decrypted straight from the route `{id}` and passed unchecked into `_domainRepo.GetByTenantIdAsync(tenantId, ct)`.
- **Why it's not caught by the ambient EF filter (unlike its 3 siblings, see below):** `TenantDomainRepository.GetByTenantIdAsync` (`Identity.Infrastructure/Persistence/Repositories/TenantDomainRepository.cs:31-39`) explicitly calls `AsNoTrackingIgnoreFilters()`, which bypasses the automatic `TenantId == null || TenantId == CurrentTenantId` query filter that would otherwise apply (confirmed `TenantDomain.TenantId` is a correctly-named, correctly-typed `Guid` property that the reflection-based `BaseDbContext.ApplyTenantFilters` does pick up). With the filter bypassed and no compensating check in the handler, the fetch is fully cross-tenant.
- **Controller:** `Host/API/Controllers/Tenancy/TenantsController.cs:52-60`, `[HttpGet("{id}/domains")] [PermissionRequired("tenants.view")]` — the same ordinary, non-system-restricted permission a ordinary Tenant Owner/Admin holds for their own tenant (class-level `[AdminOnly]` only, no platform-admin restriction anywhere in the chain).
- **Concrete failure scenario:** Tenant A's admin, holding only their own tenant's routine `tenants.view` permission, calls `GET /api/v1/tenants/{TenantB_encrypted_id}/domains` with Tenant B's id (obtainable the same way any other cross-tenant ID has been shown reachable elsewhere in this recovery — e.g. leaked via other list views, or simply brute-guessable if the ID-encryption scheme is deterministic per sequential DB id, which is outside this check's scope to re-verify). The response includes every one of Tenant B's domains — auto-generated subdomain and any custom domains — with `IsPrimary`, `IsVerified`, `VerifiedAt`, `CreatedAt`, and critically **`VerificationToken`**, the 128-bit secret Tenant B is meant to prove exclusive DNS control with. This is cross-tenant disclosure of tenant configuration data and a domain-ownership-proof secret, reachable via a single unauthenticated-beyond-ordinary-permission GET.
- **Relationship to the already-fixed NEW-P0-11:** same root cause, same file family (`Commands/TenantDomain/`), literally the sibling query handler one directory entry away from `AddTenantDomainCommandHandler.cs` — the Stage 4 fix (commit `5fdd8a8d`) added the tenant-ownership check to `AddTenantDomainCommandHandler` only. `GetTenantDomainsQueryHandler` was not touched and was not named in NEW-P0-11's write-up.
- **Suggested fix shape (not applied — read-only investigation):** mirror `AddTenantDomainCommandHandler`'s check — `if (_currentUser.TenantId.HasValue && tenantId != _currentUser.TenantId) return NotFound(...)` — or better, delegate to `_permissionChecker.CanAccessTenantAsync(tenantId, ct)` to also correctly allow hierarchy access, consistent with the Analytics handlers' pattern (§1 row 16).

### Not a finding — `RemoveTenantDomainCommandHandler` / `SetPrimaryDomainCommandHandler` / `VerifyTenantDomainCommandHandler` (same file family, no explicit `ICurrentUser` check, but safe)
These 3 sibling handlers also have no `ICurrentUser` injected and also fetch via
`_domainRepo.GetByIdAsync(domainId, ct: ct)` with a route-supplied `tenantId` compared only via
`domain.TenantId != tenantId`. Verified this **is** safe, unlike the query handler above: `GetByIdAsync`
resolves to the **base** `Repository<TenantDomain, Guid>.GetByIdAsync` (`Core.Infrastructure/Persistence/Repositories/Repository.cs:29-32`), which does **not** call `IgnoreQueryFilters()` — so the automatic
EF tenant filter applies. Traced the filter's exact expression-tree construction
(`BaseDbContext.cs:277-368`) to confirm a non-nullable `Guid TenantId` (as `TenantDomain` has) reduces
the filter to a strict `TenantId == CurrentTenantId` equality (the `TenantId == null` half of the `OR`
can never be true for a non-nullable column), so a tenant-bound caller's `GetByIdAsync(victimDomainId)`
returns `null` for any domain outside their own tenant — the handler's own `domain == null` branch then
correctly reports `NotFound` before the route-supplied `tenantId` is ever trusted for anything. (One
side effect confirmed but not a security issue: a genuine platform admin who has **not** drilled down
via `X-Tenant-Context` gets `null`/`NotFound` from these 3 handlers too, since their `CurrentTenantId`
is also `null` and the filter's non-nullable-column reduction means "no ambient tenant" matches zero
rows here — asymmetric with `AddTenantDomainCommandHandler`, which doesn't need drill-down since it
reads `Tenant`, not `TenantDomain`. Functional/UX inconsistency at most, fails closed, not a P0.)

### P4 (incidental, out of assigned scope, noted for completeness) — malformed route template
`Host/API/Controllers/Customization/CustomizationController.cs:306`:
`[HttpPost("settings\rollback\{targetVersion:int}")]` uses literal backslashes instead of forward
slashes in the route template. Not tenant/auth-related; not investigated further (would very likely
just fail to route/404 rather than create a security gap) — flagged only because it was directly
observed while reading the file for the Safe Mode check.

---

## 4. What was explicitly confirmed working end-to-end

1. Recycle Bin: repository, all 3 handlers, and the soft-delete/restore round trip on `TenantId`
   were each read in full and independently re-verified — the Stage 4 fix is real and correct.
2. `ToggleSafeModeCommandHandler` and `AddTenantDomainCommandHandler`: both fixes are real,
   executable guards, not comments; both correctly distinguish platform-admin (`TenantId == null`)
   from tenant-bound callers.
3. Tenant health/analytics: the platform-wide ranked list is genuinely platform-wide and genuinely
   denied to tenant-bound callers; the single-tenant detail view correctly restricts a tenant admin
   to their own tenant/hierarchy via `CanAccessTenantAsync`, while a real platform admin retains full
   access via the established drill-down mechanism (itself re-verified: permission-gated by
   `tenants.drill_down` and hierarchy-checked by `TenantContextMiddleware`).
4. Audit and Compliance dashboards both have real, non-stubbed backends reachable from the actual
   `(workspace-admin)/audit` and `(workspace-admin)/compliance` pages, both correctly tenant-scoped
   (`IDataScopeService` for Audit — confirmed it caps even an `all_tenants` scope override to a tenant
   admin's own hierarchy; `IsSuperAdmin` role-check for Compliance — confirmed unspoofable by a tenant
   admin because tenant-created role codes are always tenant-code-prefixed).
5. The `X-Tenant-Context` drill-down mechanism that several of the above rely on for "how does a real
   platform admin reach a specific tenant's data" was itself re-verified at both gates (permission +
   hierarchy) rather than assumed safe.

---

## 5. Verdict

VERDICT: NOT YET PASS — the 4 named regression-checks (Recycle Bin repository+handlers, ToggleSafeMode, AddTenantDomain) all independently re-verified PASS, but a new, unfixed P0 was found one file over from AddTenantDomainCommandHandler: `GetTenantDomainsQueryHandler` discloses any tenant's domain list and DNS-verification secret to any admin holding the ordinary `tenants.view` permission.
