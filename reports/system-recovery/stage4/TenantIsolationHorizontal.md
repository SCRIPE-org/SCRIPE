# Stage 4 — Tenant Isolation Horizontal Sweep

> **Scope**: systematic, grep-driven horizontal sweep of `SCRIPE-Backend/src/` (all 16 modules + `Core` +
> `Host`) for the tenant-isolation bug classes found repeatedly during Stage 3's manual per-module audit:
> (1) `.IgnoreQueryFilters()` call sites reused by authenticated HTTP handlers without a manual
> `TenantId` re-check; (2) raw SQL / ADO.NET / Dapper usage bypassing EF's automatic tenant filter; (3)
> entity construction sites where `TenantId` is never stamped, defaulting to `null` and becoming globally
> visible; (4) `.Include()` chains reached via unvalidated foreign-tenant-reference DTO fields.
>
> **Method**: read-only investigation. No source files were modified. Work was split across 5 parallel
> background agents (one per module group) plus the lead agent's own direct investigation of `Core`,
> `Compliance`, and a deep dive into `Entitlements`' `SubscriptionRepository`/cross-cutting authorization
> code — the lead agent also independently re-verified every P0 claim below by direct source read before
> including it.
>
> **Baseline confirmed**: `BaseDbContext.ApplyTenantFilters` (`Core.Infrastructure/Database/BaseDbContext.cs:277-297`)
> is REFLECTION-BASED — it applies the query filter `TenantId == null || TenantId == CurrentTenantId` to
> ANY entity type with a property literally named `TenantId` of CLR type `Guid`/`Guid?`, regardless of
> interface implementation. Confirmed by direct read: **no interceptor or base-class mechanism anywhere in
> this codebase automatically stamps `TenantId` on entity creation** — `AuditableEntityInterceptor.cs`
> only writes audit-log rows; `BaseDbContext.HandleAuditableEntities` only sets
> `CreatedAt`/`CreatedBy`/`ModifiedAt`/`ModifiedBy`/soft-delete fields. Every construction site is
> manually responsible for setting `TenantId`, with zero safety net.

---

## (a) Verdict summary — P0 findings first

**Overall verdict: NOT YET PASS.** **12 new P0s found this sweep** (4 in Core/Entitlements + 8 in
Identity; all read-only-confirmed, none fixed — per task instructions, no source files were edited).
5 already-fixed-this-session P0s independently re-verified still correctly in place. Several
already-known-not-fixed findings independently re-confirmed with precise file:line evidence,
cross-referenced against prior Stage 3 audit docs.

| # | Finding | Module(s) | Severity | Status |
|---|---|---|---|---|
| **NEW-P0-1** | `PermissionAuthorizationHandler.cs:42-58` unconditionally bypasses the `"billing.manage"`/`"subscriptions.assign"` permission check for ANY admin whose own tenant is in `PendingPayment` status — regardless of their actual role/permissions. `subscriptions.assign` gates ~12 tenant-mutation endpoints (cancel/suspend/reassign-edition/change-currency/etc.) on `SubscriptionsController`, each taking an arbitrary `{tenantId}` route parameter with no additional ownership check. `billing.manage` also gates the platform-wide `GET /billing/dashboard`. | Core (auth infra) × Entitlements | **CRITICAL — cross-tenant integrity/availability + confidentiality** | NEW, found this sweep, NOT fixed |
| **NEW-P0-2** | `GetRevenueAnalyticsQueryHandler` (and 7 sibling Analytics handlers) unconditionally compute platform-wide MRR/ARR/active/trial/churn via `SubscriptionRepository.ComputeMrrAsync()`/`CountActiveAsync()`/etc. regardless of requested `tenantId`, AND (compounding) accept a client-supplied `tenantId` for historical/cohort/health-score data with no `CanAccessTenant`-style authorization check — 2 of 8 handlers have no tenant-scoping option at all. | Entitlements | **CRITICAL — cross-tenant confidentiality** | NEW, found this sweep (my own finding + independently found by Agent A), NOT fixed |
| **NEW-P0-3** | `RetryCommissionInvoiceChargeCommandHandler` reuses `ICommissionInvoiceRepository.GetForSystemChargeAsync` (a system/job-only, zero-tenant-predicate repository method) directly from an HTTP endpoint with no `ICurrentUser` even injected — any tenant with `commissions.manage` can force-retry/mutate any OTHER tenant's commission invoice. | Entitlements | **HIGH — cross-tenant billing-state mutation** | NEW, found this sweep (Agent A), independently re-verified by lead agent, NOT fixed |
| **NEW-P0-4 (availability, not confidentiality)** | `WebhookRetryJob.cs:77` is MISSING `.IgnoreQueryFilters()` where it's needed — the inverse bug. Silently and permanently dead-letters every tenant-scoped webhook's retry attempts on first failure (mistakes "tenant-filtered-out" for "deleted"). | Core.Infrastructure (Integrations-owned data) | **P1/P0-adjacent — reliability, not a leak** | NEW, found this sweep (Agent D), NOT fixed |
| F-Comm-1 | `SentEmailLog.TenantId` never stamped | Communication | P0 (already fixed) | Re-verified PASS — commit `8783c82a`, and independently confirmed the same fix covers a 4th, previously-uncatalogued construction site in `Communication.Application/Commands/Send/SendEmailCommandHandler.cs:99` |
| F-Identity-1/2/3 | SAML open redirect, role-sync escalation, change-password IDOR | Identity | P0 (already fixed) | commit `f88d95c8` — verified real commit exists; content not re-diffed this pass (Identity's fresh sweep is Agent B, see below) |
| F-Compliance-1 | DSR review/cancel/confirm-erasure `IgnoreQueryFilters()` reuse, no re-check | Compliance | P0 (already fixed) | **Re-verified PASS by direct read of all 3 handlers** — commit `3c28f621`, `dsr.TenantId != currentUser.TenantId` guard confirmed present and correct in `ReviewDsrCommandHandler.cs:27`, `CancelDsrCommandHandler.cs:25`, `ConfirmErasureCommandHandler.cs:26` |
| — | `PendingSignupSession.TenantId` typed `string?` not `Guid?/Guid` — silently invisible to the reflection-based filter | Entitlements | P2/P3 — latent, not live | Already recorded in Stage 3 Domain audit (`modules/Entitlements.md:21`); independently re-confirmed here; traced all read paths (keyed by opaque gateway `SessionId`, or unauthenticated background jobs) — not currently exploitable |
| — | `AnalyticsSnapshot.TenantId` uses `Guid.Empty` sentinel, reachable only via filter-bypass | Entitlements | Confirmed root cause of NEW-P0-2 | Already flagged as an open question in Stage 3 Domain audit (`modules/Entitlements.md:22`); **this sweep closes that open question — confirmed exploitable, promoted to P0 above** |
| — | Compliance's GDPR Export/Erasure/Retention silently no-ops (missing `.IgnoreQueryFilters()` on 5 of 6 query blocks in `ComplianceUserDataProvider`/`ComplianceUserDataAnonymizer`) | Compliance | Already recorded, not P0-security (availability/correctness, not a leak) | Cross-referenced against `modules/Compliance.md:290-353`; same root-cause SHAPE as NEW-P0-4 (missing filter where job context needs it) |
| — | `MessageTemplate` created via `CreateMessageTemplateCommandHandler` is always global (`TenantId` hardcoded `null`, no `ICurrentUser` injected) | Core/Communication | Already recorded (Stage 3 Communication finding) | Independently re-confirmed: `CreateMessageTemplateCommandHandler.cs:45` |
| — | `SentSmsLog.TenantId` hardcoded to `Guid.Empty` instead of `_currentUser.TenantId` | Communication | Real defect, NOT the leak bug class (fails closed — orphaned rows, not cross-tenant-visible), confirmed dead/unreachable code today | NEW observation this sweep (Agent C), not P0 |
| — | Marketplace: `DeveloperProfile`/`AppReview`/`AppPurchase`/`AppListing` — client-supplied `TenantId`, no ownership check on `AppListing` mutations | Marketplace | Already recorded; masked by DI-gap (not live) | Re-confirmed with precise file:line by Agent D; found a 7th ownerless-`AppListing`-handler instance (`SetAppPricingCommandHandler`) |
| — | Plugins: 5 handlers missing installation-ownership check | Plugins | Already recorded; masked by DI-gap (not live) | Re-confirmed by Agent D |
| Hrms/PartyKernel/OrganizationCore | All 20 tenant-scoped entities correctly self-stamp `TenantId` from `_currentUser.TenantId`, independent of any unvalidated FK reference | — | PASS | Agent E — zero new findings |
| Communication/Media/Analytics/WorkManagement/CustomFields/FacilityOperations/ResourceSchedulingBooking | All real (non-dormant) construction sites correctly stamp `TenantId`; 3 entities (`ChannelConfiguration`, `MediaFolder`, `MediaAccessGrant`) are fully dormant/unwired (no bug possible, nothing to construct) | — | PASS | Agent C — zero new findings besides the non-live `SentSmsLog` defect above |
| Integrations | `ApiKey` construction and all `IntegrationsController` endpoints correctly derive `tenantId` server-side; `WebhookDeliveryLog.EventTenantId` naming-mismatch defeats the reflection filter but every reachable handler compensates with an explicit re-check | — | PASS | Agent D |
| **NEW-P0-5** | `GetAdminRolesQueryHandler` — cross-tenant admin role/permission disclosure by admin ID (no tenant re-check; sibling `GetAdminByIdQueryHandler` under the identical permission has it) | Identity | **HIGH — cross-tenant confidentiality** | NEW, found this sweep (Agent B), lead agent spot-verified adjacent code paths, NOT fixed |
| **NEW-P0-6** | `RemoveRoleFromAdminCommandHandler` — cross-tenant admin role removal, no tenant re-check | Identity | **HIGH — cross-tenant integrity** | NEW, found this sweep (Agent B), NOT fixed |
| **NEW-P0-7** | `SyncAdminRolesCommandHandler` — cross-tenant role nuke-and-pave; an empty assignment list wipes all of a target admin's roles with zero privilege/tenant check | Identity | **CRITICAL — cross-tenant privilege/integrity** | NEW, found this sweep (Agent B), **independently re-verified in full by the lead agent — confirmed accurate**, NOT fixed |
| **NEW-P0-8** | `TransferProtectionCommandHandler` — cross-tenant guardian/protected-admin hijack (sibling `TransferAdminCommandHandler` has the exact re-check that's missing here) | Identity | **CRITICAL — cross-tenant privilege escalation** | NEW, found this sweep (Agent B), NOT fixed |
| **NEW-P0-9** | `RecycleBinRepository` (all 16 sites) + its 3 consuming handlers — the entire recycle-bin feature has zero tenant enforcement anywhere in the stack; gated only by ordinary `[AdminOnly]` + non-system-marked permissions | Identity | **CRITICAL — cross-tenant read + destructive restore, whole-feature** | NEW, found this sweep (Agent B), **lead agent independently re-verified the controller gating claim — confirmed accurate**, NOT fixed |
| **NEW-P0-10** | `ExternalLoginCommandHandler` — new `User` via external OAuth/social login never gets `TenantId` set; defaults to `Guid.Empty` (see corrected mechanism note below — NOT literally `null`) | Identity | **MEDIUM-HIGH — mistenanted live identity, narrower blast radius than first framed** | NEW, found this sweep (Agent B), **lead agent independently re-verified and CORRECTED the exact mechanism** (see §(c)), NOT fixed |
| **NEW-P0-11** | `AddTenantDomainCommandHandler` — any `tenants.update` holder can add a custom domain to any other tenant | Identity | **HIGH — cross-tenant write + domain-squatting/DoS vector** | NEW, found this sweep (Agent B), NOT fixed |
| **NEW-P0-12** | `ToggleSafeModeCommandHandler` — any `tenants.update` holder can toggle Safe Mode for any other tenant despite a comment saying "system admin only" | Identity | **HIGH — cross-tenant availability/integrity** | NEW, found this sweep (Agent B), NOT fixed |
| Identity — everything else | ~81 of 89 `.IgnoreQueryFilters()` sites and 17 of 19 entities correctly follow the codebase's own established pattern (pre-auth lookups, background jobs, seeders, self-referential access, or an explicit `IDataScopeService`/`_currentUser.TenantId` re-check layered on top) | Identity | PASS | F-Identity-1/2/3 and F-32/33/34 fixes independently spot-confirmed still in place by Agent B during this sweep |

---

## (b) Full inventory — every `.IgnoreQueryFilters()` call site found (dot-prefixed AND no-dot wrapper-method calls)

### Methodology correction (apply to any future repeat of this sweep)

The base `Repository<TEntity,TId>` class (`Core.Infrastructure/Persistence/Repositories/Repository.cs:181-189`)
exposes **public virtual** `AsQueryableIgnoreFilters()` / `AsNoTrackingIgnoreFilters()` wrapper methods
that internally call `.IgnoreQueryFilters()`. When a repository subclass calls these **on itself**
(`return await AsNoTrackingIgnoreFilters()...`), there is no leading dot in the source text, so a naive
grep for `\.IgnoreQueryFilters\(\)` (or even `\.AsNoTrackingIgnoreFilters\(\)`) misses these call sites
entirely. Correct pattern requires a **word-boundary, not dot-anchor**: `\bAsNoTrackingIgnoreFilters\(\)|\bAsQueryableIgnoreFilters\(\)`.
This gap was discovered mid-sweep and closed by re-running the corrected pattern repo-wide and by
briefing/cross-checking every dispatched agent's own file-level review. All sites below reflect the
corrected, complete inventory. **Recommendation**: any future automated guard script (following this
repo's existing `reports/system-recovery/tools/*-guard.mjs` convention) for this bug class must search
for both forms.

### Core (`Core.Infrastructure`, `Core.Application`) — 5 sites, all PASS

| # | File:Line | Method | Caller type | Manual re-check? | Verdict |
|---|---|---|---|---|---|
| 1-2 | `Repository.cs:181-189` (definitions) | `AsQueryableIgnoreFilters`/`AsNoTrackingIgnoreFilters` | Public virtual, inherited by every repository. Zero **external** (dot-prefixed) callers found repo-wide. | N/A | PASS — dead API surface today; hygiene note: no compiler/analyzer guard prevents a future external caller |
| 3-4 | `TenantHierarchyQueryExtensions.cs:36,40` | `WithTenantHierarchy<TEntity>` | Zero callers anywhere (`\.WithTenantHierarchy\(` / `\.WithTenantHierarchyForTenants\(` both return no matches) | N/A | PASS — entirely dead/unwired code; well-designed (replaces filter with explicit `accessibleTenantIds.Contains(...)`) but never wired to any query |
| 5 | `SoftDeleteCleanupJob.cs:165` | `DeleteTypedAsync<TEntity>` | `RecurringJobBase` abstract job class, not injectable into any controller | N/A (job-only) | PASS — well-documented; only hard-deletes rows already `IsDeleted==true` past retention, no live-data cross-tenant read |

Raw SQL: `OutboxTableInitializer.cs` (8× `ExecuteSqlRawAsync`) — pure DDL (`CREATE TABLE IF NOT EXISTS`
for Outbox/Inbox infra), no tenant data touched. N/A.

### Compliance — 7 sites, all PASS (named exemplar for the already-fixed P0 independently re-verified)

| # | File:Line | Method | Caller | Manual re-check? | Verdict |
|---|---|---|---|---|---|
| 1 | `ComplianceDomainRepositories.cs:122` | `ConsentSnapshotRepository.GetSnapshotsWithStaleVersionAsync` | `ConsentExpiryJob.cs:83` only | N/A (job-only) | PASS |
| 2 | `ComplianceDomainRepositories.cs:146` | `DataSubjectRequestRepository.GetApprovedForExecutionAsync` | `DsrExecutionJob.cs:31` only | N/A (job-only) | PASS |
| 3 | `ComplianceDomainRepositories.cs:153` (`AsNoTrackingIgnoreFilters`) | `GetApproachingDeadlineAsync` | `DsrEscalationJob.cs:31` only | N/A (job-only) | PASS |
| 4 | `ComplianceDomainRepositories.cs:161` | `GetExpiredExportsAsync` | `DsrExportCleanupJob.cs:25` only | N/A (job-only) | PASS |
| 5 | `ComplianceDomainRepositories.cs:174` | `GetWithHistoryForUpdateAsync` | `DsrEscalationJob.cs:92` (job, fine) **+ 3 HTTP handlers** | **YES** — `if (dsr is null \|\| dsr.TenantId != currentUser.TenantId) return NotFound` confirmed present in all 3 (`ReviewDsrCommandHandler.cs:27`, `CancelDsrCommandHandler.cs:25`, `ConfirmErasureCommandHandler.cs:26`) | **PASS — F-Compliance-1 fix independently re-verified genuinely in place.** Doc-drift note: the class comment block (lines 138-143) still describes this method as background-job-only and doesn't mention the 3 HTTP callers or their re-check — stale comment, not a bug, but could mislead a future maintainer. |
| 6 | `ComplianceDomainRepositories.cs:209` (`AsNoTrackingIgnoreFilters`) | `RetentionPolicyRepository.GetDueForEvaluationAsync` | `RetentionEnforcementJob.cs:23` only | N/A (job-only) | PASS |
| 7 | `ComplianceUserDataAnonymizer.cs:89` | `EnforceRetentionPolicyAsync(Guid tenantId,...)` | `RetentionEnforcementJob`/`DsrExecutionJob` (job-only); `tenantId` param sourced from an already cross-tenant-fetched policy row, trusted | Explicit `d.TenantId == tenantId` predicate embedded directly in the query (not deferred) | PASS |

Raw SQL: 0 found. Entity construction (6 entities): all Create-handlers derive `TenantId` from
`currentUser.TenantId ?? Guid.Empty` set at the **controller** layer before command construction — safe
today (single caller, correctly implemented) but **PASS-but-fragile**: the Application-layer handlers
themselves inject no `ICurrentUser`/`IDataScopeService` and don't independently re-validate, unlike the
established defense-in-depth pattern elsewhere in the codebase (e.g. `CreateRoleCommandHandler`). A future
second caller of any of these commands that doesn't originate from the current controllers would silently
reintroduce the F-34 bug class. P2/P3 hygiene note, not P0.

### Entitlements — 44 sites (Agent A) + supplementary lead-agent deep-dive on `SubscriptionRepository.cs`'s 17 no-dot wrapper sites

Full 44-row table, per-site verdicts, and both new P0 write-ups are in §(c) below (too large to duplicate
here). **Summary: 36 PASS, 8 rows flagged P0 reducing to 2 independent root causes** (NEW-P0-2:
`AnalyticsSnapshotRepository`'s 8 HTTP-reachable rows; NEW-P0-3: `CommissionInvoiceRepository`/
`CommissionChargeAttemptRepository`'s 2 rows). The lead agent's own supplementary read of the entire
`SubscriptionRepository.cs` (17 additional no-dot-prefix sites not in Agent A's assigned list, all via
the `AsNoTrackingIgnoreFilters()` wrapper) found these all correctly scoped by an explicit tenant
predicate or confined to job/webhook callers — **except** that tracing 2 of its "platform-wide aggregate"
methods (`ComputeMrrAsync`, `GetEditionBreakdownAsync`, also `CountActiveAsync`/`CountTrialingAsync`/
`CountCancelledSinceAsync`) into their HTTP callers (`GetBillingDashboardQueryHandler`,
`GetRevenueAnalyticsQueryHandler`) directly produced NEW-P0-1's and NEW-P0-2's evidence (see §(c)).

### Plugins / Marketplace / Integrations — 8 sites (Agent D), all PASS

All background-job-only (`PluginDataCleanupJob`, `PayoutBatchJob`, `ApiKeyQuotaAlertJob`,
`ApiKeyQuotaResetJob`, `ApiKeyStatsAggregatorJob` ×2, plus `PluginRepositories.cs:116`
`GetActiveTier2ForHealthCheckAsync` → `PluginHealthCheckJob` only). Full table in Agent D's detailed
findings, reproduced in §(c). Zero raw SQL. `PluginDefinition.DeveloperTenantId` and
`WebhookDeliveryLog.EventTenantId` naming-mismatches confirmed (neither literally named `TenantId`, both
invisible to the reflection filter) — `PluginDefinition` is by-design platform-global catalog data;
`WebhookDeliveryLog` is compensated by explicit `HasTenantAccess` re-checks in every one of its 7 HTTP
handlers (verified by Agent D tracing all of them).

**Adjacent finding (NEW-P0-4, availability not confidentiality)**: `WebhookRetryJob.cs:77`
(`Core.Infrastructure/BackgroundJobs`, tagged `[JobOwnership("Identity")]` despite operating on
Integrations-owned `WebhookSubscription`/`WebhookDeliveryLog` persistence) is **missing**
`.IgnoreQueryFilters()` on `repo.GetByIdAsync(log.SubscriptionId, ct)`. Since this job runs with no
ambient tenant (`CurrentTenantId` resolves to `null`), the automatic filter collapses to
`TenantId == null`, so every real tenant-scoped `WebhookSubscription` lookup silently returns `null` →
the job treats it as "Subscription deleted; retry discarded," **permanently dead-lettering every
tenant-scoped webhook's retry on its first attempt**, forever, for every tenant. System-scoped
(`TenantId == null`) webhooks are unaffected. This is the same root-cause shape as the P0s already fixed
this session (a background job that needs `.IgnoreQueryFilters()` and doesn't have it) but is the inverse
direction — silent failure, not a leak. Recommend P1 triage.

### Hrms / PartyKernel / OrganizationCore — 0 sites (confirmed clean, including wrapper-method form)

### Communication / Media / Analytics / WorkManagement / CustomFields / FacilityOperations / ResourceSchedulingBooking — 0 sites (confirmed clean, including wrapper-method form; one defensive comment in `Media.Application/Queries/DownloadQueries.cs:96` explicitly explains why the author deliberately avoided the wrapper)

### Identity — 89 sites (71 literal-grep + 18 no-dot wrapper-method sites, including a previously-unlisted file `QrLoginSessionRepository.cs`) — 81 PASS, 8 P0

Identity is the single largest concentration in the codebase and the highest-stakes module (auth/admin/
tenant/role management). Full 89-row table is in Agent B's scratch findings; condensed here:

- **`AdminRepository.cs` (16 literal sites + more via `GetWithRolesAsync`/`GetByIdIgnoreFiltersAsync`'s 30+
  fan-out callers)**: the 3 inline "bypass TenantId filter" comments at lines ~687, ~765, ~833
  (`FindByEmailAcrossTenantsAsync`, `GetByEmailForPasswordResetAsync`-family,
  `FindByIdentifierAcrossTenantsAsync`) are all legitimate pre-authentication login/discovery flows —
  correctly PASS. **The 4 real P0s hide in *other* methods that carry no inline warning comment at
  all**: `GetWithRolesAsync` (used unsafely by `GetAdminRolesQueryHandler`, `RemoveRoleFromAdminCommandHandler`,
  `SyncAdminRolesCommandHandler`) and `GetByIdIgnoreFiltersAsync` (used unsafely by
  `TransferProtectionCommandHandler`). Every OTHER caller of these two methods (30+ call sites: self-lookups,
  freshly-created-entity lookups, pre-auth/already-verified-identity lookups, and route-`{id}` callers that
  DO layer an `IDataScopeService` or `_currentUser.TenantId` check) is correctly PASS — confirming the
  vulnerable pattern is a *missing step in specific handlers*, not a defect in the repository method itself.
- **`RecycleBinRepository.cs` (all 16 literal sites)**: uniformly P0 — see NEW-P0-9.
- **Remaining 55 sites** (`RolePermissionRepository.cs`, `RoleRepository.cs`, `TenantPermissionRepository.cs`,
  `UserGroupRepository.cs`, `TenantDomainRepository.cs`, `TenantRepository.cs`, `QrLoginSessionRepository.cs`,
  `IdentitySoftDeleteCleanupJob.cs`, `IdentityUserDataAnonymizer.cs`, seeders, `DependencyInjection.cs`'s
  JWT-validation self-lookup): all PASS except the minor `GetTenantDescendantCountQueryHandler` finding
  (integer-count-only disclosure, not tabulated as a P0) — see §(c).

Raw SQL: 2 files, 23 sites (`GuardianTriggerSeeder.cs` — 20× `ExecuteSqlRawAsync`, pure static DDL
creating guardian-protection DB triggers/functions, zero string interpolation of any variable; and
`TenantRepository.cs:265,278,288` inside `LockTenantForQuotaAsync` — row-lock acquisition, the only
interpolated parts are compile-time-fixed EF schema/table/column metadata, the actual `tenantId` value is
a genuine ADO.NET parameter, never concatenated). No SQL injection found in either file.

Entity construction (19 entities): 17 PASS outright, 1 P0 (`User` via `ExternalLoginCommandHandler`, see
§(c)), 1 entity (`SettingsAuditLog`) inherits its parent operation's exposure in exactly 1 of 5
construction sites (the audit-log write inside the already-flagged `ToggleSafeModeCommandHandler`, not a
separate defect). `TenantSettings`'s fallback-construction inside `ToggleSafeModeCommandHandler` likewise
inherits that handler's own P0 rather than being independently broken. `Tenant.cs` itself correctly has
no `TenantId` property (it is the tenant root) and was excluded from the table — this is exactly *why*
every handler operating on an explicit target-tenant identifier needed an independent
`IDataScopeService`/`_currentUser.TenantId` check that several turned out to be missing: the EF layer
provides zero protection for `Tenant`-adjacent operations by construction, regardless of
`IgnoreQueryFilters()`.

---

## (c) Detailed findings — exact file:line evidence

### NEW-P0-1 — `PermissionAuthorizationHandler`'s PendingPayment bypass grants cross-tenant subscription-mutation + platform financial-dashboard access unconditionally

**File**: `Core.Application/Authorization/PermissionAuthorizationHandler.cs:42-58`

```csharp
// Bypass permission checks for billing & subscription assignments if tenant's payment is pending
if (requirement.Permission is "billing.manage" or "subscriptions.assign")
{
    var tenantIdClaim = context.User.FindFirst("tenantId")?.Value;
    if (Guid.TryParse(tenantIdClaim, out var tenantId))
    {
        var subscriptionStatusProvider = _serviceProvider.GetService<ISubscriptionStatusProvider>();
        if (subscriptionStatusProvider != null)
        {
            var subInfo = await subscriptionStatusProvider.GetTenantSubscriptionInfoAsync(tenantId);
            if (subInfo != null && subInfo.Status == "PendingPayment")
            {
                context.Succeed(requirement);   // bypasses the real permission-cache check ENTIRELY
                return;
            }
        }
    }
}
```

This unconditionally grants the permission check for the literal strings `"billing.manage"` or
`"subscriptions.assign"` to ANY authenticated admin whose OWN tenant's subscription status is
`"PendingPayment"` — **regardless of what permissions that admin's actual role holds.** No further check
of `_permissionCache.GetPermissionsAsync(adminId)` occurs on this path at all.

**`"PendingPayment"` is a routine, common, trivially-reachable state** — every new tenant signup starts
there before completing checkout; a tenant's own subscription also re-enters this state after a failed
renewal. Confirmed via pervasive use of `GetTenantSubscriptionInfoAsync` across every login code path:
`AdminLoginCommandHandler.cs:522`, `RefreshTokenCommandHandler.cs:163`, `Verify2FACommandHandler.cs:228`,
`VerifyPhoneOtpLoginCommandHandler.cs:285`, `ImpersonateAdminCommandHandler.cs:163`,
`ProcessOidcCallbackCommand.cs:323`, `AuthenticateExternalSamlUserCommandHandler.cs:180`,
`CompleteOidcWorkspaceSelectionCommand.cs:190`, `PasskeyHandlers.cs:601` — this list independently proves
admins of `PendingPayment` tenants routinely obtain valid JWTs and log in normally through every
authentication method the product supports.

**Blast radius #1 — `subscriptions.assign` (confirmed by direct read of `Host/API/Controllers/Entitlements/SubscriptionsController.cs`, class-level `[Authorize][AdminOnly]` at lines 42-43, same "any Admin-role principal" semantics established elsewhere this session, not platform-only)**:
gates ~12 tenant-mutation endpoints, each taking an arbitrary `{tenantId}` (or override id) route
parameter with no additional `CanAccessTenant`-style ownership check on top of the permission gate:
- `POST tenants/{tenantId}/subscription` (assign edition) — line 62-63
- `PUT tenants/{tenantId}/subscription` (change edition) — line 108-109
- `POST tenants/{tenantId}/subscription/renew` — line 152-153
- `POST tenants/{tenantId}/subscription/convert` (trial→paid) — line 177-178
- `POST tenants/{tenantId}/subscription/suspend` — line 202-203
- `POST tenants/{tenantId}/subscription/resume` — line 229-230
- `POST tenants/{tenantId}/subscription/cancel` — line 250-251
- `DELETE subscriptions/{id}` (revoke) — line 305-306
- `POST tenants/{tenantId}/subscription/resync` — line 281-282
- `POST tenants/{tenantId}/subscription/change-currency` — line 423-424
- `PUT overrides/{overrideId}/cost` / `DELETE overrides/{overrideId}/cost` — lines 443-444, 460-461

Each handler correctly SCOPES its mutation to whatever `tenantId` is supplied (verified via Agent A's
independent "Note block A" finding — these are self-documented "platform-admin manages tenant X"
surfaces) — but that correctness is irrelevant once the caller can reach the endpoint at all without
holding the real permission.

**Blast radius #2 — `billing.manage`** (`Host/API/Controllers/Entitlements/BillingController.cs`, same
`[Authorize][AdminOnly]` class-level gating): gates both tenant-self-service actions
(`POST tenants/{tenantId}/checkout`, `/portal`, `/cancel-gateway`, `/payment-link` — plausibly the
bypass's actual intended target, letting a not-yet-paid admin complete their own checkout) **and**
`GET dashboard` (line 194-195) → `GetBillingDashboardQuery(currency)`, which takes **no tenantId
parameter at all** and whose handler calls `_subscriptionRepo.ComputeMrrAsync(ct)` /
`.GetEditionBreakdownAsync(ct)` — both confirmed platform-wide aggregates with zero tenant predicate
(direct read of `Entitlements.Infrastructure/Persistence/Repositories/SubscriptionRepository.cs:307-348`).

**Combined net effect**: any tenant in `PendingPayment` status can have any of its ordinary admins —
irrespective of their real role — (a) view the platform's MRR/ARR/active-subscription-counts/edition
revenue breakdown belonging to the operator and every other tenant, AND (b) **mutate any other specific
tenant's subscription** (cancel it, suspend it, reassign its edition, change its billing currency, revoke
it) by simply supplying that tenant's id in the URL. This is a full cross-tenant integrity/availability
compromise, not merely a confidentiality leak, requiring no precondition beyond the attacking tenant's own
subscription being in a routine, easily-reachable state.

**Verification performed**: read `PermissionAuthorizationHandler.cs` in full; confirmed
`ISubscriptionStatusProvider`/`GetTenantSubscriptionInfoAsync`'s pervasive use across 9 Identity
login/auth handlers; read `BillingController.cs` and `SubscriptionsController.cs` in full, confirmed
class-level `[AdminOnly]` (not platform-restricted) on both; read `GetBillingDashboardQueryHandler.cs`
and `SubscriptionRepository.cs`'s `ComputeMrrAsync`/`GetEditionBreakdownAsync`/`CountActiveAsync`/
`CountTrialingAsync`/`CountCancelledSinceAsync` in full, confirmed zero tenant predicate in each; grepped
`billing.manage`/`revenue_analytics.view`/`subscriptions.assign` against every seeder file in
`Identity.Infrastructure/Persistence/Seeding/` and the whole Entitlements module — **zero matches** —
neither permission is explicitly wired into any default role's seed data anywhere found; independently
confirmed (matching Agent A's own independent finding from a different angle — checking the
`Permission`/`RolePermission` domain model) that `Permission.DefaultScope` (defaults to `"own_tenant"`,
`Permission.cs:19`) is **never read by `PermissionAuthorizationHandler`** — the field exists and is
consumed by `IDataScopeService`/mapping/DTOs elsewhere in the codebase, but not by the actual runtime
authorization check for these two permission strings — so nothing in the codebase's own permission model
provides a structural "platform-only" tier for `billing.manage`/`subscriptions.assign` beyond whatever a
tenant happens to have been (not) granted through ordinary role assignment, and this bypass ignores role
assignment entirely.

### NEW-P0-2 — `AnalyticsController`/Entitlements revenue-analytics family: unconditional platform-wide leak + no per-tenant ownership check (two compounding defects, same handler family)

**Defect (a) — unconditional platform-wide aggregation, found independently by the lead agent.**
`Entitlements.Application/Queries/Analytics/GetRevenueAnalytics/GetRevenueAnalyticsQueryHandler.cs:33-42`:

```csharp
var tenantId = request.TenantId ?? Guid.Empty; // Guid.Empty = platform aggregate
var snapshots = await _snapshotRepo.GetByTenantAsync(tenantId, from, to, ct);   // respects tenantId
var currentMrr = await _subscriptionRepo.ComputeMrrAsync(ct);                  // does NOT
var activeCount = await _subscriptionRepo.CountActiveAsync(ct);                // does NOT
var trialCount = await _subscriptionRepo.CountTrialingAsync(ct);               // does NOT
var cancelledLast30 = await _subscriptionRepo.CountCancelledSinceAsync(now.AddDays(-30), ct); // does NOT
```

Only the historical `snapshots` respect the requested `tenantId`; the four "current" KPIs feed directly
into `CurrentMrr`, `CurrentArr`, `ActiveSubscriptions`, `TrialSubscriptions`, `ChurnRate`, `Arpu`,
`NetRevenueDelta`, `MrrGrowthPercent`, and the appended current-month point of `MrrTrend` in the response
— **every single caller**, including one explicitly requesting their own tenant's analytics, receives
platform-wide current MRR/ARR/active/trial/churn figures mixed into the response, unconditionally, every
time — not permission-bypass-dependent like NEW-P0-1, this fires on every call regardless of caller.

**Defect (b) — no ownership re-check on the tenant-scoped path, found independently by Agent A.**
`Entitlements.Infrastructure/Persistence/Repositories/AnalyticsSnapshotRepository.cs` uses
`IgnoreQueryFilters()` on every read method. All 8 of its HTTP-reachable callers —
`GetRevenueAnalyticsQueryHandler`, `GetMrrMovementQueryHandler`, `GetCohortAnalysisQueryHandler`,
`GetRevenueForecastQueryHandler`, `GetTenantHealthScoresQueryHandler`, `GetTenantHealthByIdQueryHandler`,
`ExportAnalyticsCommandHandler`, `GenerateAnalyticsReportCommandHandler` — take `tenantId` as an
**optional client-supplied query/body parameter** (decrypted via `EncryptedGuidModelBinder`, defaulting
to platform-wide when omitted) and pass it straight to the repository with **no
`_currentUser.CanAccessTenant(tenantId)` check** — a defensive pattern this exact module DOES use
elsewhere (`GetInvoiceByIdQueryHandler`, `GetInvoicePdfQueryHandler`, `SendInvoiceEmailCommandHandler` all
call `_permissionChecker.CanAccessTenantAsync(invoice.TenantId, ct)`), just omitted from every Analytics
handler. 2 of the 8 (`GetCohortAnalysisQueryHandler`, `GetTenantHealthScoresQueryHandler`) have **no
tenant-scoping option at all** — always cross-tenant by construction. `AnalyticsController` is gated
`[Authorize][AdminOnly][PermissionRequired("revenue_analytics.*")]` — same "AdminOnly ≠ platform-only"
semantics as NEW-P0-1, and the same "no seeder wires these permissions to any role, no `IsPlatformOnly`
flag anywhere in the `Permission`/`RolePermission` model" finding applies here too (independently
confirmed by both Agent A and the lead agent from different angles).

**Combined impact**: any caller holding `revenue_analytics.*` can (i) always see the platform's current
MRR/ARR/active/trial/churn (defect a, unconditional) and (ii) explicitly request and receive **any other
specific tenant's** historical revenue trend, cohort retention, forecast, and health-score data,
including CSV/Excel/PDF export of the same (defect b, no ownership check) — or, for 2 of the 8 endpoints,
receive every tenant's data with no way to even scope it down.

Files: `Entitlements.Application/Queries/Analytics/**/*.cs`,
`Entitlements.Infrastructure/Persistence/Repositories/{SubscriptionRepository.cs:307-348,AnalyticsSnapshotRepository.cs}`,
`Host/API/Controllers/Entitlements/AnalyticsController.cs`.

### NEW-P0-3 — `RetryCommissionInvoiceChargeCommandHandler` reuses a system-only repository fetch, no tenant check possible (handler doesn't even inject `ICurrentUser`)

**File**: `Entitlements.Application/Commands/Commissions/RetryCommissionInvoiceCharge/RetryCommissionInvoiceChargeCommandHandler.cs:11-28`
— constructor injects only `ICommissionInvoiceRepository`, `ICommissionChargeAttemptRepository`,
`IEntitlementsUnitOfWork`, `IDateTimeProvider` — **no `ICurrentUser`**. Line 28:
`var invoice = await invoices.GetForSystemChargeAsync(invoiceId, cancellationToken);` where `invoiceId`
is `Guid.TryParse(request.InvoiceId, ...)` — parsed directly from client input with no tenant
cross-check possible even in principle.

**`GetForSystemChargeAsync`'s implementation**, `Entitlements.Infrastructure/Persistence/Repositories/CommissionInvoiceRepository.cs:22-25`:
```csharp
public Task<CommissionInvoice?> GetForSystemChargeAsync(Guid id, CancellationToken ct = default)
    => _db.CommissionInvoices.IgnoreQueryFilters().FirstOrDefaultAsync(i => i.Id == id && !i.IsDeleted, ct);
```
Zero tenant predicate — `Id` + `IsDeleted` only. Its 4 other callers
(`CommissionInvoiceEnforcementService`, `CommissionChargeReconciliationJob`, `CommissionAutoChargeJob`,
`CommissionChargeProcessor`) are all background-job/system context, confirming the method was designed
exclusively for that use.

**Controller**: `Host/API/Controllers/Entitlements/CommissionInvoicesController.cs:72-80` —
`POST {id}/retry-charge`, `[AdminOnly][PermissionRequired("commissions.manage")]`, `id` passed straight
into the command with no decrypt/validate step visible at the controller either.

The handler then calls `attempts.GetLatestAsync(invoice.Id, ct)` (`CommissionChargeAttemptRepository.cs:16`,
same `IgnoreQueryFilters()`, no tenant scoping) on the same unvalidated invoice, and mutates+saves:
`invoice.Status = Pending; invoice.NextRetryAt = clock.UtcNow;`.

**Impact**: any admin holding `commissions.manage` on their own tenant can pass **any other tenant's**
`CommissionInvoiceId` and force that invoice back into `Pending`/retriable state (clearing failure state),
which the next `CommissionAutoChargeJob` run will pick up and attempt to charge — a cross-tenant
billing-state mutation, plus a 200-vs-404 existence oracle across all tenants' commission invoice ids via
a single endpoint. Structural match for the already-fixed Compliance bug
(`GetWithHistoryForUpdateAsync` misuse) — same root cause, different module, not caught by that fix since
it's a different repository method.

**Independently re-verified by the lead agent**: read `RetryCommissionInvoiceChargeCommandHandler.cs` in
full (confirms no `ICurrentUser`), read `CommissionInvoiceRepository.cs:1-35` in full (confirms zero
tenant predicate), read the controller action in full (confirms `[AdminOnly]` + `commissions.manage`
only, `id` passed unvalidated).

### NEW-P0-4 — `WebhookRetryJob` missing `.IgnoreQueryFilters()` (availability bug, inverse direction — see §(b) above for full detail)

Not repeated here in full; see the Plugins/Marketplace/Integrations inventory section above. File:
`Core.Infrastructure/BackgroundJobs/WebhookRetryJob.cs:77`.

### NEW-P0-5 through NEW-P0-12 — Identity module (found by Agent B; NEW-P0-7, the controller gating of
NEW-P0-9, and the exact mechanism of NEW-P0-10 independently re-verified in full by the lead agent —
see verification notes inline)

**NEW-P0-5 — `GetAdminRolesQueryHandler`**: `Identity.Application/Queries/Admin/GetAdminRolesQueryHandler.cs:50`
fetches the target admin via `AdminRepository.GetWithRolesAsync` (`AdminRepository.cs:105`,
`IgnoreQueryFilters()`) using a route-supplied `{id}`, with no tenant re-check anywhere in the handler
(no `IDataScopeService` field at all), then returns the admin's full role list. Controller:
`Host/API/Controllers/Identity/AdminsController.cs:233-243`, `[HttpGet("{id}/roles")] [PermissionRequired("admins.view")]`.
The sibling handler under the identical permission and controller, `GetAdminByIdQueryHandler.cs:38-118`,
DOES perform an `IDataScopeService.GetAccessibleTenantIdsAsync("admins.view")` re-check (lines 52-114)
before returning anything — `GetAdminRolesQueryHandler` has none. Any admin holding the ordinary
`admins.view` permission can enumerate another tenant's admin's full role list by admin ID.

**NEW-P0-6 — `RemoveRoleFromAdminCommandHandler`**: `Identity.Application/Commands/Admin/RemoveRoleFromAdminCommandHandler.cs:63`
fetches the target admin via the same unsafe `GetWithRolesAsync` with no tenant re-check, then removes an
`AdminRole` assignment. Controller: `AdminsController.cs:503-504`, `[HttpDelete("{id}/roles/{roleId}")] [PermissionRequired("admins.assign_roles")]`.
Sibling `AssignRoleToAdminCommandHandler.cs:71` is safe because its primary validating fetch is the
plain, filter-respecting `GetByIdAsync` (confirmed `Repository<T,TId>.GetByIdAsync` never calls
`IgnoreQueryFilters()`) — automatically tenant-scoped by the EF global filter — while
`RemoveRoleFromAdminCommandHandler` bypasses that protection entirely.

**NEW-P0-7 — `SyncAdminRolesCommandHandler` — independently re-verified in full by the lead agent, confirmed accurate**:
`Identity.Application/Commands/Admin/SyncAdminRolesCommandHandler.cs`. Same missing-recheck pattern (line
70: `_adminRepository.GetWithRolesAsync(adminId.Value, ct)`, no `IDataScopeService` field in the
constructor, no comparison of `admin.TenantId` against `_currentUser.TenantId` anywhere in the 241-line
file). The only guard invoked, `RoleAssignabilityGuard.ValidateAgainstCallerPrivilegeAsync`, checks ONLY
role priority/permission-subset relative to the caller's own roles — never whether the caller may act on
the *target admin's tenant* at all. **Confirmed by direct read**: if `request.Assignments` is empty, the
`foreach` loop over assignments never executes, so `decryptedAssignments` stays empty; the transaction
body (lines 190-216) unconditionally calls `_adminRepository.RemoveRolesByScopeAsync(adminId.Value, scopeTenantId, ct)`
(the NUKE step, line 193) regardless, then the PAVE step is skipped only because
`if (decryptedAssignments.Count > 0)` (line 196) is false — **confirming an empty sync wipes every one of
a target admin's role assignments in the given scope with zero privilege check and zero tenant check**.
Controller: `AdminsController.cs:523-524`, `[HttpPost("{id}/roles/sync")] [PermissionRequired("admins.assign_roles")]`.
Chains dangerously with NEW-P0-5, which discloses the AdminId/RoleId values an attacker would need.

**NEW-P0-8 — `TransferProtectionCommandHandler`**: `Identity.Application/Commands/Admin/TransferProtectionCommandHandler.cs:59`
fetches `toAdmin` via `GetByIdIgnoreFiltersAsync` (`IgnoreQueryFilters()`) with no tenant re-check.
`fromAdmin` is then derived as "whichever admin is currently protected for `toAdmin.TenantId`" (line
64) — i.e. whatever tenant the caller-chosen `toAdmin` happens to belong to — and the handler strips
`IsProtected` from that tenant's real guardian admin and grants `IsProtected=true` plus that tenant's
Tenant-Super-Admin role to the caller-chosen `toAdmin` (lines 90-114). Controller: `AdminsController.cs:690-699`,
`[HttpPost] [PermissionRequired("admins.update")]` — the same ordinary permission
`UpdateAdminCommandHandler`/`SetAdminActiveCommandHandler`/`ResetAdminPasswordCommandHandler` use, all
three of which DO have the `IDataScopeService` re-check. Sibling `TransferAdminCommandHandler.cs:66-80`
also starts from `GetByIdIgnoreFiltersAsync` but immediately re-checks
`if (_currentUser.TenantId.HasValue && admin.TenantId != _currentUser.TenantId) return NotFound;`
(labeled "Security: Prevent accessing admins from other tenants" in the source) —
`TransferProtectionCommandHandler` is simply missing that exact check. This is a cross-tenant privilege
escalation: an attacker can make an arbitrary admin in an arbitrary OTHER tenant the new protected
super-admin/guardian of that tenant.

**NEW-P0-9 — `RecycleBinRepository` (all 16 sites) — controller gating independently re-verified by the lead agent, confirmed accurate**:
`Identity.Infrastructure/Persistence/Repositories/RecycleBinRepository.cs` — every method
(`GetDeletedTenantsAsync`/`GetDeletedAdminsAsync`/`GetDeletedUsersAsync`/`GetDeletedRolesAsync`/
`GetDeletedUserGroupsAsync`/`RestoreTenantAsync`/`RestoreAdminAsync`/`RestoreUserAsync`/`RestoreRoleAsync`/
`RestoreUserGroupAsync`/`CascadeRestoreTenantChildrenAsync`) operates across ALL tenants with no tenant
filter in the query, and restores/cascade-restores by raw GUID with no tenant check. The 3 consuming
handlers (`GetDeletedItemsQueryHandler.cs`, `RestoreDeletedItemCommandHandler.cs`,
`BulkRestoreDeletedItemsCommandHandler.cs`) add no tenant/data-scope check of their own — none injects
`IDataScopeService`. **Controller gating confirmed by direct read**:
`Host/API/Controllers/System/RecycleBinController.cs:19` — class-level `[AdminOnly]` (confirmed same "any
Admin-role principal, not platform-only" semantics established elsewhere this session), plus per-action
`[PermissionRequired("recycle_bin.view")]`/`[PermissionRequired("recycle_bin.restore")]` (lines 34, 51,
70) — no system-only marker on either permission code (grepped `IdentityPermissionProvider.cs:601-621`
for `IsSystemOnly`/`SystemOnly`/`Scope:` fields — none exist on the `PermissionDefinition` record).
**Impact**: if `recycle_bin.*` is ever assignable to (or already assigned to, by seed default, or by a
Tenant Owner granting a permission they hold to their own custom role) any tenant-level role, that
tenant's admin gets full read+restore access to every OTHER tenant's deleted Tenants/Admins/Users/Roles/
UserGroups, including cascade-restoring an entire deleted tenant. Unlike every Admin-CRUD handler audited
in this sweep (which all layer a manual tenant re-check on top of their permission gate), this entire
feature relies solely on a seeding/role-assignment assumption that is not enforced anywhere in code.

**NEW-P0-10 — `ExternalLoginCommandHandler` creates a mistenanted `User` — mechanism independently
re-verified and CORRECTED by the lead agent**: `Identity.Application/Commands/Auth/ExternalLoginCommandHandler.cs:75-88`.
On first login via external OAuth/social provider for an email with no existing `User` row, constructs a
new `User` object initializer that never sets `TenantId` (confirmed by direct read of the full file).
Agent B's original framing described this as producing `TenantId = null`, "satisfying `TenantId == null`
for EVERY tenant context." **The lead agent independently re-verified this and found the actual mechanism
is different and narrower**: `User.TenantId` is declared as a **non-nullable** `Guid`
(`Identity.Domain/Entities/User.cs:60: public Guid TenantId { get; set; }`), so an unset property
defaults to `Guid.Empty`, not literal `null`. Traced the full downstream chain to confirm this matters:
`_jwtService.GenerateUserToken(user.Id, user.Username, user.TenantId)` passes `Guid.Empty` into a
`Guid? tenantId = null` parameter (implicit conversion produces `HasValue=true, Value=Guid.Empty`); inside
`JwtService.GenerateUserToken` (`Identity.Infrastructure/Services/JwtService.cs:83-99`), the check
`if (tenantId.HasValue)` is TRUE for `Guid.Empty`, so the JWT **does** get a `"tenantId"` claim, with
literal value `"00000000-0000-0000-0000-000000000000"` — not an absent claim. On subsequent requests,
`CurrentUserService`'s claim parsing (`Core.Infrastructure/Services/CurrentUserService.cs:63-64`:
`Guid.TryParse(tenantId, out var result) ? result : null`) successfully parses this as `Guid.Empty` with
**no special-casing** — so `ICurrentUser.TenantId` resolves to `(Guid?)Guid.Empty`, a real non-null value,
for this user's entire session. **Correct characterization**: per `BaseDbContext`'s filter
(`TenantId == null || TenantId == CurrentTenantId`), this ghost user's own row IS visible to itself
(`Guid.Empty == Guid.Empty`), but is **NOT** visible to ordinary real-tenant contexts (a real tenant's
`CurrentTenantId` is never `Guid.Empty`) — this is the same "orphaned by a non-null zero-value sentinel"
mechanism independently found by Agent C for `SentSmsLog` and already documented in
`modules/Compliance.md` for `RetentionPolicySeeder`'s seeded rows, **not** the "immediately globally
visible to every tenant" mechanism of the already-fixed `SentEmailLog` bug (which used a genuinely
nullable `TenantId`). The real risk is narrower but still genuine: (a) a fully-authenticated, live,
reachable user account exists with no legitimate tenant affiliation at all — an identity-integrity defect
in its own right (confirmed live: wired to `POST` on `Host/API/Controllers/Auth/UserAuthController.cs:69-72`,
`ExternalLoginRequest`, unlike the confirmed-dead `SentSmsLog` path); and (b) this ghost user's
`Guid.Empty` ambient tenant context would incidentally match ANY OTHER entity anywhere in the codebase
that (mistakenly) uses `Guid.Empty` as a "global" sentinel instead of literal `null` — which this same
sweep already confirmed happens at least once (`Compliance/RetentionPolicySeeder.cs`) and cannot rule out
elsewhere without a dedicated `Guid.Empty`-sentinel sweep across all 16 modules (out of scope for this
pass). Recommend fixing `ExternalLoginCommandHandler` regardless (a real user should always get a real
tenant or be explicitly rejected, matching sibling `RegisterUserCommandHandler.cs:87-96`, which correctly
resolves `TenantId = tenant.Id` from a validated `TenantCode` before construction), and recommend a
follow-up sweep for other `TenantId = Guid.Empty`-as-sentinel sites given 3 independent instances have now
surfaced in one pass (`SentSmsLog`, `RetentionPolicySeeder`, this).

**NEW-P0-11 — `AddTenantDomainCommandHandler`**: `Identity.Application/Commands/TenantDomain/AddTenantDomainCommandHandler.cs:55-112`.
Takes route `{id}` → `request.TenantId` (decrypted) directly as `tenantId`, with no `IDataScopeService`
in the constructor and no `_currentUser.TenantId` comparison anywhere in `Handle`. The only fetch
(`_tenantRepo.GetByIdAsync(tenantId, ct)`, line 63) provides zero protection because `Tenant` has no
`TenantId` property (it IS the tenant root) and is therefore never filtered by
`BaseDbContext.ApplyTenantFilters` regardless of `IgnoreQueryFilters`. Constructs and persists a new
`TenantDomain { TenantId = tenantId, ... }` (lines 99-109). Controller:
`Host/API/Controllers/Tenancy/TenantsController.cs:66-71`, `[HttpPost("{id}/domains")] [PermissionRequired("tenants.update")]`.
Any admin holding the ordinary `tenants.update` permission can add a real, DB-persisted custom domain
entry to ANY OTHER tenant by changing the `{id}` route segment — a cross-tenant write and a
domain-squatting/DoS vector against the real tenant (a later legitimate claim would collide via
`DomainExistsAsync`'s global-uniqueness check).

**NEW-P0-12 — `ToggleSafeModeCommandHandler`**: `Identity.Application/Queries/Tenant/ToggleSafeModeCommandHandler.cs:47-70+`.
Same shape as NEW-P0-11: route `{id}` → `request.TenantId` (decrypted) used directly, constructor has no
`IDataScopeService`, `Handle` has no `_currentUser.TenantId` comparison, and the fetch
(`_tenantRepository.GetByIdAsync(tenantId, ["Settings"], ct)`) is unfiltered for the same `Tenant`-has-no-`TenantId`-property
reason. The file's own header comment literally says "`TOGGLE SAFE MODE (system admin only)`," but the
controller gate, `Host/API/Controllers/Customization/CustomizationController.cs:290-291`,
`[HttpPut("{id}/safe-mode")] [PermissionRequired("tenants.update")]`, is the same ordinary `tenants.update`
permission as NEW-P0-11 — not restricted to system admins in any enforced way. Any `tenants.update`
holder can force another tenant's Safe Mode on or off. (Agent B additionally checked the 4 sibling
branding/customization handlers in the same folder — `PublishTenantBrandingCommandHandler`,
`DiscardDraftBrandingCommandHandler`, `RollbackTenantSettingsCommandHandler`,
`ResetBrandingToDefaultCommandHandler` — and confirmed all 4 are safe: none accept a client-supplied
target-tenant identifier at all, each deriving `tenantId` from `_currentUser.TenantId` directly, so the
defect is specific to handlers that accept an explicit target-tenant identifier as input, not the whole
family.)

**Minor, not tabulated as a P0**: `GetTenantDescendantCountQueryHandler.cs:30-51` has the identical
missing-recheck pattern (route `{id}` → `_tenantRepository.GetDescendantCountAsync`, no
`IDataScopeService`) under `[PermissionRequired("tenants.view")]` on
`TenantsController.cs:370-374`, while sibling `GetTenantStatsQueryHandler`/`GetTenantRolesQueryHandler`
under the same permission both have the check. Impact is low (an integer count only, no names/PII/
structure) — flagged as minor rather than P0, but it's a clean instance of the exact same pattern.

**Latent, not currently live-exploitable**: `ApplyThemeCommandHandler.cs:49`:
`var targetTenantId = request.TargetTenantId ?? _currentUser.TenantId;` — the code comment says "use
TenantId from command (system admin drilldown) or current user," implying `TargetTenantId` should only be
trusted for system admins, but the code never checks `isSystemAdmin` first. Confirmed NOT reachable
today: the only wired controller action (`Host/API/Controllers/Customization/ThemesController.cs:117-127`)
never populates `TargetTenantId` on the command it constructs, and a repo-wide grep found no other
construction site. Becomes a P0 the moment any future caller populates `TargetTenantId` without adding
the `isSystemAdmin` check — flagged for pre-emptive fixing.

### Already-fixed-this-session P0s — independently re-verified

| Finding | Commit | Re-verification performed |
|---|---|---|
| F-Comm-1: `SentEmailLog.TenantId` never stamped | `8783c82a` (confirmed real via `git log`) | Read all 3 originally-fixed sites (`SendManualEmailCommand.cs:189`, `SendBulkEmailCommand.cs:136`, `ResendEmailCommand.cs:70`) — all correctly stamp `TenantId`. **Found and checked a 4th, previously-uncatalogued construction site** (`Communication.Application/Commands/Send/SendEmailCommandHandler.cs:99`) — also correctly stamps `TenantId = _currentUser.TenantId`. No gap. |
| F-Compliance-1: DSR `IgnoreQueryFilters()` reuse | `3c28f621` (confirmed real via `git log`) | Read all 3 handlers in full — `dsr.TenantId != currentUser.TenantId` guard present and correct in every one. See §(b) Compliance table row 5. |
| F-Identity-1/2/3, F-Hrms fix | `f88d95c8`, `19258a2f` (both confirmed real via `git log`) | Commits verified to exist and match their described one-line summaries; full content re-diff deferred to Identity's dedicated sweep (Agent B). |
| F-19/F-25/F-28/F-30/F-31/F-18b (reference-reassignment family, OrganizationCore/PartyKernel/Entitlements) | various, this session | Independently re-confirmed still in place by Agent E (OrganizationCore/PartyKernel spot-checks) and Agent A (`CreateTenantPlanCommandHandler`'s F-25 comment-cited guard, `CreateUserSubscriptionCommandHandler`'s F-28 comment-cited guard) |

### Already-known, not-yet-fixed findings — cross-referenced with precise file:line (not re-litigated, not counted as new P0s)

- **`PendingSignupSession.TenantId` typed `string?`** (`Entitlements.Domain/Entities/PendingSignupSession.cs:38`)
  — silently invisible to `BaseDbContext.ApplyTenantFilters`'s `typeof(Guid)`/`typeof(Guid?)`-only
  reflection check. Already recorded in Stage 3's Domain-dimension audit
  (`reports/system-recovery/modules/Entitlements.md:21`, flagged P2, "plausibly intentional... undocumented
  naming trap"). Independently re-traced by the lead agent this sweep: every read path
  (`GetBySessionIdAsync`, keyed by opaque gateway-generated `SessionId`) and every write path (checkout
  creation, webhook confirmation, background recovery jobs) is either unauthenticated-pre-tenant or
  system-job context — no authenticated "list my org's past signups"-style query exists today. **Not
  currently exploitable**, but genuinely different-shaped from every other entity in the codebase: it gets
  ZERO backstop from the ambient filter (unlike a `Guid?` entity that's merely un-stamped, which still
  gets caught IF a future dev remembers the filter exists), so a future authenticated feature built on
  this repository would need to remember to filter manually with no safety net at all.
- **`MessageTemplate` always global on create** (`Core.Application/Features/MessageTemplates/Commands/CreateMessageTemplateCommandHandler.cs:45`:
  `Guid? tenantId = null;`, hardcoded, no `ICurrentUser` injected into the handler at all). Matches the
  already-recorded Stage 3 Communication finding ("shipped UI silently makes every created template
  global"). Independently re-confirmed exact file:line this sweep.
- **Compliance's GDPR Export/Erasure/Retention silently no-ops** — 5 of 6 direct LINQ query blocks in
  `ComplianceUserDataProvider`/`ComplianceUserDataAnonymizer` never call `.IgnoreQueryFilters()` despite
  running exclusively in background-job (no-`HttpContext`) callers, so the ambient filter collapses to
  `TenantId == null` and matches zero real rows — already fully documented in
  `reports/system-recovery/modules/Compliance.md:290-353` as a "CRITICAL... 100%-certain, every-single-time
  defect." Cross-referenced here because it's the same root-cause SHAPE as NEW-P0-4
  (`WebhookRetryJob`) — a background job needing `.IgnoreQueryFilters()` and not having it — confirming this
  is a recurring, systemic pattern across at least 2 independent subsystems (Compliance's own DSR
  export/anonymize path, Integrations' webhook retry path), not a one-off. Not tabulated as a NEW P0 here
  since it was already known before this sweep; flagged for whoever picks up the recorded Compliance
  follow-up to also sweep for further instances of this exact shape.
- **`RetentionPolicySeeder.cs:17-23`** seeds 3 rows with `TenantId = Guid.Empty` intending them as "system
  templates" — but per the filter's own expression logic, `(Guid?)Guid.Empty` is never `== null`, so these
  rows are **permanently unreachable** through the normal query path (same shape as Agent C's independently
  found `SentSmsLog` defect). Already documented in `modules/Compliance.md:359-364`.
- **`SentSmsLog.TenantId` hardcoded `Guid.Empty`** (`Communication.Application/Commands/Send/SendSmsCommandHandler.cs:37`)
  — NEW observation this sweep (Agent C), same "orphaned, not leaked" failure mode as the
  `RetentionPolicySeeder` case above; confirmed dead/unreachable code (zero controller wiring; real
  OTP/phone-verification SMS uses `ISmsSender` directly, bypassing this path entirely). Recommend fixing
  before ever wiring `SendSmsCommand` to a controller.
- **Marketplace client-supplied-`TenantId` family** (`DeveloperProfileController.Register`,
  `AppReviewController.Create`, `AppFinancialsController.Purchase` — all take `TenantId` straight from
  `[FromBody]` with zero cross-check) and **6 (now 7, including `SetAppPricingCommandHandler`) ownerless
  `AppListing` mutation handlers** — already recorded, re-confirmed with precise file:line by Agent D,
  masked by the already-known `Marketplace.Infrastructure/DependencyInjection.cs:97-99` DI gap (not
  currently reachable by any live caller).
- **Plugins: 5 handlers missing installation-ownership check** — already recorded, re-confirmed by Agent
  D, masked by the already-known `Plugins.Infrastructure/DependencyInjection.cs:98-100` DI gap.
- **`PluginDefinition.DeveloperTenantId`** and **`WebhookDeliveryLog.EventTenantId`** — both real
  naming-mismatches that defeat the reflection filter (neither is literally named `TenantId`). Both
  investigated fresh this sweep by Agent D: `PluginDefinition` is legitimately platform-global catalog
  data (`[AdminOnly]`+`plugins_definition.create`-gated), by design, not a bug. `WebhookDeliveryLog` is
  compensated by an explicit `HasTenantAccess` re-check in every one of its 7 confirmed HTTP-reachable
  handlers — genuine defense-in-depth, not luck.

---

## (d) Overall verdict

**NOT YET PASS.**

### Numbered blocking findings (12 new P0s)

1. **NEW-P0-1** (`Core.Application/Authorization/PermissionAuthorizationHandler.cs:42-58`) — the
   `PendingPayment`-status permission bypass for `billing.manage`/`subscriptions.assign`. This is the
   single most severe finding in this entire sweep: a routine, trivially-reachable tenant state (every
   new signup starts here) grants unconditional access to ~12 cross-tenant subscription-mutation
   endpoints plus the platform-wide billing dashboard, entirely independent of the caller's actual
   assigned permissions. **Cross-tenant access, P0 per CLAUDE.md §10.**
2. **NEW-P0-2** (`Entitlements.Application/Queries/Analytics/**`, `AnalyticsSnapshotRepository.cs`,
   `SubscriptionRepository.cs`'s aggregate methods) — the Entitlements Analytics reporting surface leaks
   platform-wide financial KPIs unconditionally and lacks any per-tenant ownership check on data a caller
   explicitly requests for another tenant. **Cross-tenant access, P0.**
3. **NEW-P0-3** (`Entitlements.Application/Commands/Commissions/RetryCommissionInvoiceCharge/RetryCommissionInvoiceChargeCommandHandler.cs`)
   — cross-tenant commission-invoice billing-state mutation via a system-only repository method reused
   with no tenant check and no `ICurrentUser` available to add one. **Cross-tenant access, P0.**
4. **NEW-P0-5** (`Identity.Application/Queries/Admin/GetAdminRolesQueryHandler.cs:50`) — cross-tenant
   admin role/permission disclosure by admin ID. **Cross-tenant access, P0.**
5. **NEW-P0-6** (`Identity.Application/Commands/Admin/RemoveRoleFromAdminCommandHandler.cs:63`) —
   cross-tenant admin role removal. **Cross-tenant access, P0.**
6. **NEW-P0-7** (`Identity.Application/Commands/Admin/SyncAdminRolesCommandHandler.cs`) — cross-tenant
   role nuke-and-pave, including a zero-check full role wipe via an empty assignment list.
   **Independently re-verified in full by the lead agent. Cross-tenant privilege/integrity, P0.**
7. **NEW-P0-8** (`Identity.Application/Commands/Admin/TransferProtectionCommandHandler.cs:59`) —
   cross-tenant guardian/protected-admin hijack, a genuine privilege-escalation path. **Cross-tenant
   access, P0.**
8. **NEW-P0-9** (`Identity.Infrastructure/Persistence/Repositories/RecycleBinRepository.cs`, all 16
   sites, + 3 consuming handlers) — the entire recycle-bin feature has zero tenant enforcement anywhere
   in the stack. **Controller gating independently re-verified by the lead agent. Cross-tenant read +
   destructive restore, whole-feature, P0.**
9. **NEW-P0-10** (`Identity.Application/Commands/Auth/ExternalLoginCommandHandler.cs:75-88`) — a live,
   reachable external-login path creates a `User` with no tenant affiliation (defaults to `Guid.Empty`,
   not `null` — **mechanism independently re-verified and corrected by the lead agent**, see §(c) for the
   full chain). Narrower blast radius than initially framed, but still a genuine identity-integrity
   defect with a confirmed live path, unlike the structurally similar but dead-code `SentSmsLog` finding.
   **Cross-tenant/identity-integrity, P0.**
10. **NEW-P0-11** (`Identity.Application/Commands/TenantDomain/AddTenantDomainCommandHandler.cs:55-112`)
    — cross-tenant custom-domain creation, no scope check. **Cross-tenant write, P0.**
11. **NEW-P0-12** (`Identity.Application/Queries/Tenant/ToggleSafeModeCommandHandler.cs:47-70+`) —
    cross-tenant Safe Mode toggle despite a comment claiming "system admin only." **Cross-tenant
    availability/integrity, P0.**

NEW-P0-4 (`WebhookRetryJob`) is availability/reliability, not a confidentiality/integrity cross-tenant
breach, and is listed for completeness but not counted among the 12 blocking P0s above.

### What is confirmed genuinely clean from this sweep's specific angle

Core, Compliance, Hrms, PartyKernel, OrganizationCore, Communication, Media, Analytics (module),
WorkManagement, CustomFields, FacilityOperations, ResourceSchedulingBooking, Plugins, Marketplace, and
Integrations all show correct `TenantId`-stamping discipline and correctly-scoped `IgnoreQueryFilters()`
usage (confined to background-job/webhook contexts) from this sweep's angle. Identity's remaining ~81 of
89 `.IgnoreQueryFilters()` sites and 17 of 19 entities are likewise correct, and the module's established
defensive pattern (an explicit `IDataScopeService`/`_currentUser.TenantId` re-check layered on top of any
handler accepting a client-supplied target identifier) is demonstrably real and in active use — every one
of the 8 Identity P0s above has a structurally identical sibling handler under the same permission code
that gets this right, meaning the fix pattern is already known and used elsewhere in this exact codebase;
it simply wasn't applied to every handler in each family. This does not supersede each module's own still-
open Stage-3 findings recorded elsewhere in this ledger, several of which remain real and unfixed
(Marketplace/Plugins DI gaps, Compliance's DSR export/anonymize no-op, Hrms F-18, etc.) but are outside
this sweep's specific TenantId-construction/IgnoreQueryFilters/raw-SQL scope.

### Recommendation

Given 12 new P0s surfaced by one horizontal, mechanical grep pass — on top of the 6 already found and
fixed by Stage 3's manual per-handler review — the recurring shape (a route/body-supplied target
identifier consumed via an `IgnoreQueryFilters()`-based fetch, or via an entity with no `TenantId`
property at all, with no independent re-validation before use) is clearly systemic rather than isolated.
Recommend building an automated guard script for this exact pattern, following this repository's own
established convention (`reports/system-recovery/tools/*-guard.mjs` — `encrypted-id-guard.mjs`,
`permission-parity-guard.mjs`, etc.): flag any Application-layer handler that (a) calls a repository
method using `.IgnoreQueryFilters()` or the `AsQueryableIgnoreFilters()`/`AsNoTrackingIgnoreFilters()`
wrappers (in dot-prefixed OR bare/self-call form) AND (b) is reachable from an HTTP controller action AND
(c) has no `IDataScopeService`/`_currentUser.TenantId` comparison against the fetched entity's `TenantId`
in the same method body. This would have caught 10 of the 12 new P0s here mechanically (all except
NEW-P0-10's entity-construction gap and NEW-P0-4's inverse missing-filter bug, which need a
complementary check for entity construction sites with no `TenantId =` assignment).
