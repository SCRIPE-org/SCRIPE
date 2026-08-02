> **RECOVERED HISTORICAL EVIDENCE**
>
> Not current implementation authority.
> Current code and the current Wave 2B authority stack take precedence.
>
> Recovered from `cb5f962^:reports/SCRIPE_Wave2A_TenantIsolation_Decision_And_Fix.md` on 2026-07-27 (deleted by commit `cb5f962`).
> The Docker-based `NO-GO` verdict in this archive is **historical**; Wave 2B status is governed by
> decision D-06 (`DEFERRED ENVIRONMENT VALIDATION`), not by this file.

---

# Wave 2A — Tenant Isolation: Decision Record and Fix Log

**Date:** 2026-07-12
**Jira:** SFAOCR1-12
**Status:** Implemented, pending build/test verification

## Decision

Do not build a new tenant-isolation mechanism. `BaseDbContext.ApplyTenantFilters()` (`src/Core/Core.Infrastructure/Database/BaseDbContext.cs`) already provides a correct, Oracle-safe global EF Core query filter — `TenantId == null || TenantId == CurrentTenantId`, combined conjunctively with any existing filter on the entity — for any entity with a `Guid`/`Guid?` `TenantId` property. It was already live in 5 of 8 modules (Identity, Entitlements, Compliance, Plugins, Marketplace). The Integrations, Communication, and Media `DbContext`s never called it, leaving `ApiKey`, `ChannelConfiguration`, `SentSmsLog`, `MediaFile`, `MediaFolder`, and `MediaAccessGrant` unfiltered by tenant at the database layer.

The fix was to call `ApplyTenantFilters(modelBuilder)` in the three missing `DbContext`s. That is a one-line change per context. The actual work was auditing every consumer of the newly-strict filter first, because turning it on blind reproduces a bug that was already live in the other 5 modules.

## Root cause found during the audit (pre-existing, independent of the original ask)

`CurrentTenantId` on `BaseDbContext` reads `ICurrentUser.TenantId`, and `CurrentUserService : ICurrentUser` (`src/Core/Core.Infrastructure/Services/CurrentUserService.cs`) resolves entirely from `IHttpContextAccessor`. Background jobs run in a bare DI scope (`IServiceProvider.CreateScope()`) with no `HttpContext`. In that context `CurrentTenantId` is always `null`, so the filter degrades to `TenantId == null` — matching only system-level rows, never a real tenant's data. The failure is silent: no exception, no log, just an empty or wrong result set.

This was not hypothetical. It was already broken in production-path code in the 5 modules that had the filter enabled before this change:

- **Entitlements** — `UserSubscriptionReconciliationJob` (trial→active conversion, active→expired transition, auto-renew extension) and `SignupReconciliationSweepJob` (Stripe checkout-outage safety net) queried `db.Set<UserSubscription>()` / `db.Set<TenantSubscription>()` directly with no filter bypass. Net effect: these lifecycle transitions have not executed for any real tenant since the filter went live.
- **Plugins** — `PluginDataCleanupJob` is the most severe finding: it computed "orphaned" `PluginDataStore` rows as those whose `PluginInstallationId` wasn't in the (filter-collapsed, near-empty) set of live installation IDs, then **deleted** them nightly. This was active data loss, not just a skipped cleanup.
- **Marketplace** — `PayoutBatchJob` aggregated developer revenue from `AppPurchases` without a filter bypass, meaning every tenant's purchases (all but system-level ones) were excluded from monthly payout calculations — a financial correctness bug.
- **Compliance** — `DsrEscalationJob`, `DsrExecutionJob`, `DsrExportCleanupJob`, `RetentionEnforcementJob`, `ConsentExpiryJob` all queried tenant-scoped entities (`DataSubjectRequest`, `RetentionPolicy`, `ConsentSnapshot`) without a filter bypass — GDPR/compliance SLA jobs silently no-op for real tenants.
- **Identity** — `SignupSessionRepository` (3 methods), `QrLoginSessionRepository.DeleteExpiredSessionsAsync`, and `IdentitySoftDeleteCleanupJob.PreCleanupAsync` (role/admin guardian-flag unlocking) were all affected.
- **All 5 modules' soft-delete retention cleanup** — the shared `SoftDeleteCleanupJob<TContext>.DeleteTypedAsync` base method (`src/Core/Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs`) auto-discovers every `ISoftDeletable` entity in a context's model and hard-deletes expired soft-deleted rows. It had the same unfiltered `Context.Set<TEntity>()` call, so retention cleanup for every tenant-scoped soft-deletable entity across all 5 modules was silently skipped.

## Fix applied

Two changes, both reusing patterns already present and proven in the codebase (`IgnoreQueryFilters()`, and the existing `AsNoTrackingIgnoreFilters()` / `AsQueryableIgnoreFilters()` members on `Repository<TEntity, TId>`):

**1. Explicit `IgnoreQueryFilters()` at every background-job / system-sweep call site touching a tenant-scoped entity**, with a comment explaining why the bypass is correct (these are intentionally cross-tenant system sweeps, not user-facing reads). Fixed in:

- `Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs` — `DeleteTypedAsync` (fixes all 5 modules' cleanup jobs in one place, and pre-empts the same bug in Media/Communication/Integrations before their filters were turned on)
- `Identity.Infrastructure` — `SignupSessionRepository` (3 methods), `QrLoginSessionRepository.DeleteExpiredSessionsAsync`, `IdentitySoftDeleteCleanupJob.PreCleanupAsync`
- `Entitlements.Infrastructure` — `SignupReconciliationSweepJob`, `UserSubscriptionReconciliationJob` (3 queries)
- `Compliance.Infrastructure` — `ComplianceDomainRepositories.cs`: `GetApprovedForExecutionAsync`, `GetApproachingDeadlineAsync`, `GetExpiredExportsAsync`, `GetWithHistoryForUpdateAsync`, `GetDueForEvaluationAsync`, `GetSnapshotsWithStaleVersionAsync`
- `Plugins.Infrastructure` — `PluginDataCleanupJob` (both queries), `PluginInstallationRepository.GetActiveTier2ForHealthCheckAsync`
- `Marketplace.Infrastructure` — `PayoutBatchJob`
- `Integrations.Infrastructure` — `ApiKeyQuotaAlertJob`, `ApiKeyQuotaResetJob`, `ApiKeyStatsAggregatorJob` (2 queries)

Left unchanged (verified safe / not tenant-scoped): `GetWithHistoryAsync` (Compliance — legitimate HTTP-path read, correctly tenant-scoped), `WebAuthnChallengeRepository`, `ApiKeyUsageLogCleanupJob`, `MessageRetryJob`/`SentEmailLogRepository` (entities have no `TenantId`), `IdentitySoftDeleteCleanupJob.PostCleanupAsync` and `PendingSignupReaperJob`'s `Tenant` lookups (`Tenant` itself carries no `TenantId` property — it's the tenant, not tenant-scoped data — so the global filter never applies to it).

**2. Enabled `ApplyTenantFilters(modelBuilder)`** in `IntegrationsDbContext`, `CommunicationDbContext`, `MediaDbContext` `OnModelCreating`, closing the original gap — only after confirming (and fixing) every background job in those 3 modules that would have hit the same silent-failure pattern once the filter went live.

## Evidence trail (for reviewer verification)

- `BaseDbContext.cs:264` — `CurrentTenantId => _currentUser?.TenantId`
- `BaseDbContext.cs:279-352` — `ApplyTenantFilters` / `CreateTenantIdExpression`
- `CurrentUserService.cs` — `ICurrentUser` implementation backed by `IHttpContextAccessor`, confirming no fallback for non-HTTP contexts
- Module `DbContext.OnModelCreating` grep — confirmed 5/8 modules called `ApplyTenantFilters` before this change; 3/8 did not
- Full background-job inventory performed via subagent sweep across all 8 modules (jobs implementing `IAutoRegisteredJob`, extending `SoftDeleteCleanupJob<T>`, or under `BackgroundJobs/` folders), cross-referenced against each queried entity's `TenantId` property presence

## What this does not cover

- Seeders (`SubscriptionSeeder`, `DevSeeder`, `RoleAndAdminSeeder`, etc.) run at startup outside HTTP context and read/write tenant-scoped entities. They were flagged during the audit but not deep-dived or modified — they run once at deploy/seed time, not on a recurring schedule, and typically write rather than read-and-filter. Recommend a follow-up pass if seed idempotency checks (`if already exists`) turn out to rely on filtered reads.
- This fix does not change tenant-isolation behavior for any HTTP request path — `ICurrentUser.TenantId` resolution and per-request filtering are unchanged. Only background/system-context bypasses were added.

## Verification

See build/test run logged immediately after this document in the same session. Targeted checks: full backend build, full existing test suite (regression), and confirmation that the 3 newly-filtered `DbContext`s compile and their existing tests (if any) still pass with the filter active.
