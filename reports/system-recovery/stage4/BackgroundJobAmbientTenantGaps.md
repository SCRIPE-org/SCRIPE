# Background-Job Ambient-Tenant Filter Sweep

> **Scope**: every `IAutoRegisteredJob` implementation in `SCRIPE-Backend/src/` (53 classes: 38 with
> individual business logic + 15 uniform `SoftDeleteCleanupJob<TContext>` module subclasses), checked for
> the INVERSE bug class from `TenantIsolationHorizontal.md` in this same directory: a job that queries a
> `TenantId`-bearing entity through the ordinary `BaseDbContext.ApplyTenantFilters`-protected path, with NO
> `.IgnoreQueryFilters()` (or equivalent) bypass, from a DI scope that has no `HttpContext`. Net effect: the
> query silently returns zero rows for every real tenant, forever, no exception, no log line.
>
> **Why this needed a separate sweep**: `TenantIsolationHorizontal.md`'s method is grep-driven off
> *existing* `IgnoreQueryFilters()`/`AsNoTrackingIgnoreFilters()`/`AsQueryableIgnoreFilters()` call sites —
> it traces outward from places the bypass already appears in source. It structurally cannot find a code
> path that never calls any bypass method anywhere — there is no grep hit to start from. That report's own
> NEW-P0-4 entry (`WebhookRetryJob`) was found only by accident, while tracing a nearby, unrelated call
> site. This sweep instead starts from the canonical job list (`IAutoRegisteredJob` implementors, confirmed
> via `Host/API/Extensions/BackgroundJobsConfiguration.cs`'s `DiscoverJobs`, which resolves every job from
> `scope.ServiceProvider.GetServices<IAutoRegisteredJob>()` inside a scope with no `HttpContext`) and traces
> forward through each job's actual data-access chain.
>
> **Method**: read-only investigation, no source files modified. Job list enumerated directly (grep for
> `IAutoRegisteredJob`/`RecurringJobBase`/`SoftDeleteCleanupJob<` class declarations, cross-checked against
> `DiscoverJobs`'s discovery mechanism). Work was split across 6 parallel background agents (one per
> module group) plus the lead agent's own direct verification of `BaseDbContext`, `CurrentUserService`,
> `IAutoRegisteredJob`/`RecurringJobBase`/`SoftDeleteCleanupJob<TContext>` (shared base classes used by all
> 15 module subclasses), `IdentitySoftDeleteCleanupJob`'s hook overrides, and `WebhookRetryJob`/
> `WebhookRepository`. Each agent was briefed with the bug mechanism and the codebase's own established
> "safe" patterns, and told to independently re-verify (not cite) any claim from the prior sweep.
>
> **Baseline** (recap of `TenantIsolationHorizontal.md`, unchanged): `BaseDbContext.ApplyTenantFilters`
> (`Core.Infrastructure/Database/BaseDbContext.cs:277-350`) attaches the filter
> `TenantId == null || TenantId == CurrentTenantId` to any entity type with a property literally named
> `TenantId` (CLR `Guid`/`Guid?`), reflection-based, opt-in per `DbContext` — all 16 module `DbContext`s call
> it. `CurrentTenantId` reads `ICurrentUser.TenantId` (`CurrentUserService.cs`), which reads
> `HttpContext.User` claims; with no `HttpContext` (every background job scope), it is always `null`.

---

## Correction to `TenantIsolationHorizontal.md`: NEW-P0-4 is already fixed

That report's `WebhookRetryJob.cs:77` finding (missing `.IgnoreQueryFilters()` on the subscription lookup,
"NOT fixed") is **stale**. Current source (`Core.Infrastructure/BackgroundJobs/WebhookRetryJob.cs:81`) reads:

```csharp
// This job runs with no ambient tenant (CurrentTenantId resolves to null), so the
// ordinary filtered GetByIdAsync would collapse to "TenantId == null" and silently
// dead-letter every real tenant's webhook retry on first attempt. See
// SCRIPE_System_Recovery_Master_Ledger.md NEW-P0-4.
var sub = await repo.GetByIdIgnoreFiltersAsync(log.SubscriptionId, ct);
```

Someone already fixed it after that sweep, citing the finding by name. Verified directly: `WebhookRetryJob`
is fully safe today. Recommend whoever owns the ledger update NEW-P0-4's status. Out of scope for this
report to edit that file directly.

---

## Verdict summary

**12 of 38 individually-logicked jobs CONFIRMED AFFECTED. 1 UNCLEAR sub-finding. 25 PROVABLY UNAFFECTED**
(including the already-fixed `WebhookRetryJob` and `RetentionEnforcementJob`). **All 15 `SoftDeleteCleanupJob<TContext>`
module subclasses PROVABLY UNAFFECTED** — the shared base class (`Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs:160-170`)
correctly calls `.IgnoreQueryFilters()` with a comment naming this exact bug class, and the one subclass with
extra hand-written logic (`IdentitySoftDeleteCleanupJob`, guardian-flag unlock + Tenant hard-delete) was
independently verified to bypass correctly where needed and to correctly need no bypass where `Tenant` itself
has no `TenantId` property (it's the tenant root).

**The most important finding is structural, not per-job**: 10 of the 12 confirmed-affected jobs trace back to
just **5 shared low-level repository methods**. Fixing those 5 methods (not 12 separate jobs) closes most of
this sweep's findings at once — see "Shared root causes" below.

| # | Job | Module | Verdict | Root cause (file:line) |
|---|---|---|---|---|
| 1 | `EmailProcessingJob` | Core | **CONFIRMED AFFECTED** | `SentEmailLogRepository.GetPendingEmailsDueAsync` (`Communication.Infrastructure/Persistence/Repositories/SentEmailLogRepository.cs:78-91`) — no bypass |
| 2 | `MessageRetryJob` | Communication | **CONFIRMED AFFECTED** | `SentEmailLogRepository.GetAllAsync` (`SentEmailLogRepository.cs:19-60`) — no bypass |
| 3 | `SignupSessionCleanupJob` | Identity | **CONFIRMED AFFECTED** | `SignupSessionRepository.HardDeleteAsync` (`SignupSessionRepository.cs:89-94`) — `ExecuteDeleteAsync` with no bypass |
| 4 | `DsrEscalationJob` | Compliance | **CONFIRMED AFFECTED** (webhook fan-out only; core DSR path safe) | `WebhookRepository.GetActiveByEventAsync` (`Integrations.Infrastructure/Persistence/Repositories/WebhookRepository.cs:30-46`) — no bypass |
| 5 | `PendingSignupSessionRecoveryJob` | Entitlements | **CONFIRMED AFFECTED** | base `Repository<TEntity,TId>.GetByIdAsync` via `SubscriptionRepository` (unoverridden) — no bypass |
| 6 | `DunningNotificationJob` | Entitlements | **CONFIRMED AFFECTED** | `AdminRepository.GetProtectedAdminAsync` + `DunningNotificationRepository.ExistsAsync` — both no bypass |
| 7 | `CommissionChargeReconciliationJob` | Entitlements | **CONFIRMED AFFECTED** (notifications only; charge logic safe) | `AdminRepository.GetProtectedAdminAsync` — no bypass |
| 8 | `CommissionInvoicingJob` | Entitlements | **CONFIRMED AFFECTED** (notifications only; invoicing logic safe) | `AdminRepository.GetProtectedAdminAsync` — no bypass |
| 9 | `CommissionAutoChargeJob` | Entitlements | **CONFIRMED AFFECTED** (notifications only; charge/retry logic safe) | `AdminRepository.GetProtectedAdminAsync` — no bypass |
| 10 | `SubscriptionReconciliationJob` | Entitlements | **CONFIRMED AFFECTED** (4 side-effects only; core expire/downgrade logic safe) | `AdminRepository.GetProtectedAdminAsync` + `FeatureOverrideRepository.SoftDeleteByTenantAsync` + `DunningNotificationRepository.ExistsAsync` + `QuotaCounterRepository.GetAsync` — all no bypass |
| 11 | `TrialNotificationJob` | Entitlements | **CONFIRMED AFFECTED** | `AdminRepository.GetProtectedAdminAsync` — no bypass |
| 12 | `AnalyticsSnapshotJob` | Entitlements | **CONFIRMED AFFECTED** (cross-module) | Identity's `TenantActivityResolver` (`Identity.Infrastructure/Services/TenantActivityResolver.cs:42-94`, 5 queries) — no bypass |

Full per-module PASS tables and the UNCLEAR item are in the sections below.

---

## Shared root causes (fix leverage — highest priority)

### A. `AdminRepository.GetProtectedAdminAsync` — breaks 6 jobs' tenant-admin-email resolution

`Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:625-629` — plain `AsQueryable()`
(filtered), predicate `a.TenantId == tenantId && a.IsProtected`, `Admin.TenantId: Guid?`. From a job
(`CurrentTenantId == null`), the compiled WHERE becomes `TenantId IS NULL AND TenantId = @realGuid` —
unsatisfiable, always `null`. Contrast the same file's `CountByTenantIdAsync` (`AdminRepository.cs:450-456`),
which correctly bypasses — this specific method was simply missed.

Reached via `ITenantAdminEmailResolver` → `TenantAdminEmailResolver.ResolveAsync` (`Entitlements.Infrastructure/.../TenantAdminEmailResolver.cs:24-38`) from:
- `DunningNotificationJob.cs:127` — zero GraceWarning/GraceFinalWarning dunning emails ever sent to any real tenant.
- `CommissionInvoiceNotificationService.NotifyAsync` (`:40`) — used by `CommissionChargeReconciliationJob`, `CommissionInvoicingJob`, `CommissionAutoChargeJob` — zero Created/Paid/Overdue commission-invoice emails ever sent.
- `SubscriptionReconciliationJob.cs:514-515` — zero "Account Expired/Downgraded" emails ever sent; the `if (contact == null) return;` guard aborts **silently, no log line at all**.
- `TrialNotificationJob.cs:159-166` — zero trial-lifecycle emails (Welcome/Midpoint/3DaysLeft/LastDay/Expired/ReEngagement) ever sent to any real tenant (a per-run warning IS logged here, unlike the others, but easy to lose in noise since it fires uniformly every run).

In every one of these 6 jobs, the underlying business state machine (subscription expiry, commission
charge/invoice, trial tracking) was independently verified correct — only the outbound notification silently
never fires. This is the single highest-leverage fix in this entire sweep.

### B. `SentEmailLogRepository` — breaks 2 jobs, likely more methods on the same class

`GetPendingEmailsDueAsync` (`:78-91`, used by `EmailProcessingJob`) and `GetAllAsync` (`:19-60`, used by
`MessageRetryJob`) both query `SentEmailLog` (`TenantId: Guid?`) with no bypass, from two different jobs.
Recommend auditing every method on this repository class, not just these two call sites — the pattern (some
methods on a class bypass correctly, others on the same class don't) repeats across this whole sweep (see
`AdminRepository` above, where a sibling method IS correct).

### C. Standalone (not part of a cluster)

- **`SignupSessionRepository.HardDeleteAsync`** (`:89-94`) — `ExecuteDeleteAsync` with no bypass. EF applies
  global filters to `ExecuteDelete`/`ExecuteUpdate` too; this codebase's own convention elsewhere
  (`AdminRepository.cs:471-473`, `TenantPermissionRepository.cs:118-120`) chains `.IgnoreQueryFilters()`
  immediately before `ExecuteDeleteAsync` for the identical reason — missed here. Consequence: the method
  returns `Task` not `Task<int>`, so the affected-row count is silently discarded and `SignupSessionCleanupJob`
  logs a false-positive "hard-deleted N sessions" while the table never actually shrinks for real tenants.
- **`WebhookRepository.GetActiveByEventAsync`** (`:30-46`) — `.AsNoTracking()` only. Reached from
  `DsrEscalationJob.cs:108-121` via `IWebhookService.DispatchAsync`. Every SLA-escalation webhook this job
  fires is invisible to tenant-scoped (`TenantOnly`/`TenantWithChildren`) subscriptions at the DB query stage,
  before the in-memory event-type matching even runs; only platform-wide subscriptions ever receive it.
  Confirmed (lead agent, direct grep) this is the *only* background job that calls `DispatchAsync` — the blast
  radius is contained to this one job, not a wider fan-out problem, though the same broken method would
  presumably also affect any other future job-context caller.
- **`SubscriptionRepository`'s unoverridden base `GetByIdAsync`** — used by
  `DirectSignupCheckoutRecoveryService.RecoverPaidSessionAsync` (`Entitlements.Application/Services/DirectSignupCheckoutRecoveryService.cs:298`),
  called by `PendingSignupSessionRecoveryJob` on its main success path. `TenantSubscription.TenantId` is
  non-nullable `Guid`. Consequence: a brand-new tenant's just-provisioned subscription (tenant provisioning
  itself succeeds) can never be found by the recovery job, which then marks the session `"RecoveryPending"`
  with the misleading note *"Provisioned subscription was not found"* and re-attempts provisioning every
  15 minutes, indefinitely, against a session whose paid signup will never reach `"Completed"`.
- **`SubscriptionReconciliationJob`'s other 3 side-effects** (beyond the shared `AdminRepository` issue):
  `FeatureOverrideRepository.SoftDeleteByTenantAsync` (stale per-tenant feature overrides never cleaned up on
  downgrade/expiry), `DunningNotificationRepository.ExistsAsync` (dedup guard always false), and
  `QuotaCounterRepository.GetAsync` (upsert always attempts INSERT on an already-provisioned tenant, violating
  a unique index on `(TenantId, ResourceType)`; the exception is swallowed by `QuotaCounterProvisioner.cs:114-121`,
  so quota limits never actually update to the fallback edition's values post-downgrade). The job's core
  expire/downgrade decision logic itself is correctly bypassed and correct.

## Downstream cascade (not a new instance of the bug — a consequence worth tracking with it)

`AnalyticsSnapshotJob`'s own `EntitlementsDbContext` queries all bypass correctly, but it also calls Identity's
`TenantActivityResolver.GetActivityBatchAsync` (`Identity.Infrastructure/Services/TenantActivityResolver.cs`,
5 separate queries against `AuditLogs`/`Users`, none bypassed). Result: `AdminLoginCount`, `UserLoginCount`,
`ActiveUserCount`, `TotalUserCount`, `ApiCallCount` are hard-zeroed for every real tenant, every night. This
then feeds `TenantHealthScoreJob.ComputeActivityScore` (`TenantHealthScoreJob.cs:182-207`) — that job's own
queries are all correctly bypassed and its logic is sound, but because its input is poisoned by
`AnalyticsSnapshotJob`, every tenant unconditionally hits the "zero activity" floor score (10/100), dragging
down the 30%-weighted composite Health Score and risking false `TenantAtRiskEvent` alerts for healthy, active
tenants. Fixing `TenantActivityResolver` fixes both jobs' observed behavior; `TenantHealthScoreJob` itself
needs no code change.

---

## UNCLEAR

- **`StaleSubmissionReminderJob`** (Marketplace) — core stale-submission detection (keyed on `AppSubmission`,
  no `TenantId`) is unaffected. But its warning-log projection navigates
  `s.AppListing.DeveloperProfile.DeveloperName`, and `DeveloperProfile` does carry a tenant filter; EF applies
  global filters to entities reached via navigation inside `Select` projections too. For a real tenant this
  would likely render `DeveloperName` as "Unknown" in the log message only — flagged UNCLEAR rather than
  confirmed since the agent could not execute the query to inspect the generated SQL directly. Low impact
  (log cosmetics, not the job's actual function) even if confirmed.

---

## PROVABLY UNAFFECTED (25 individually-logicked jobs + 15 SoftDeleteCleanupJob subclasses)

Condensed — full per-job reasoning and file:line evidence is in each dispatched agent's transcript
(available on request); the short reason column below is sufficient to distinguish "nothing to bypass" from
"bypass correctly present."

| Job | Module | Reason |
|---|---|---|
| `OutboxCleanupJob`, `OutboxProcessorJob` | Core | `OutboxMessage`/`InboxMessage` have no `TenantId` property (intentionally tenant-agnostic transport plumbing) |
| `WebhookLogCleanupJob` | Core | `WebhookDeliveryLog`'s tenant column is named `EventTenantId`, never matches the reflection filter at all |
| `WebhookRetryJob` | Core | Already fixed (see correction above) |
| `PendingSignupReaperJob`, `AuthSessionCleanupJob` | Identity | All filtered reads correctly bypassed (`SignupSessionRepository`, `QrLoginSessionRepository`); secondary entities (`Tenant`, `WebAuthnChallenge`) have no `TenantId` |
| `ApiKeyQuotaAlertJob`, `ApiKeyQuotaResetJob`, `ApiKeyStatsAggregatorJob`, `ApiKeyUsageLogCleanupJob` | Integrations | `ApiKey` reads correctly bypassed where needed; `ApiKeyUsageLog`/`ApiKeyDailyStats` have no `TenantId` (scoped transitively via `ApiKeyId`) |
| `PluginDataCleanupJob`, `PluginHealthCheckJob` | Plugins | Correctly bypassed (`.IgnoreQueryFilters()` / `AsNoTrackingIgnoreFilters()`); re-confirmed independently, not just cited from the prior sweep |
| `PayoutBatchJob`, `InstallCountAggregationJob` | Marketplace | Filtered entities correctly bypassed; unfiltered entities have no `TenantId` |
| `RetentionEnforcementJob` | Compliance | Already fixed (this sweep's origin — re-verified correct, see next section) |
| `DsrExportCleanupJob`, `DsrExecutionJob` (core path), `ConsentExpiryJob` | Compliance | All reads correctly bypassed; `RegulationProfile`/`ConsentPurpose`/`DsrModuleExecution` have no `TenantId` |
| `UserSubscriptionReconciliationJob`, `SignupReconciliationSweepJob`, `TenantHealthScoreJob` (own code — see cascade note above), `PaymobRecurringBillingJob`, `AnalyticsReportJob`, `PromoReconcileJob`, `EditionRolloutJob` | Entitlements | All filtered reads correctly bypassed; unfiltered entities (`Edition`/`EditionFeature`/`EditionVersion`/`AnalyticsReportPreference`/`ConnectPlatformSettings`) have no `TenantId` |
| All 15 `*SoftDeleteCleanupJob` subclasses | every module | Shared base class bypasses correctly (`SoftDeleteCleanupJob.cs:165`); `IdentitySoftDeleteCleanupJob`'s extra hooks independently verified correct |

## Re-verified: the fix that started this investigation

`RetentionPolicy.TenantId` is now `Guid?` (`Compliance.Domain/Entities/RetentionPolicy.cs:14`).
`RetentionPolicyRepository.GetDueForEvaluationAsync` (`ComplianceDomainRepositories.cs:210-215`) uses
`AsNoTrackingIgnoreFilters()` plus an explicit `p.TenantId != null` predicate — correctly bypasses the
ambient-null-tenant collapse while still excluding global system-template rows.
`RetentionEnforcementJob.cs:23-35` calls it correctly and has a defensive second check. Confirmed genuinely
fixed, not just claimed.

---

## Recommendations (options, not a decision — per task scope, no fix applied here)

This sweep confirms the bug is real, live, and currently costing the product: trial and dunning emails are
not going out, commission notifications are silent, a chunk of paid signups are stuck retry-looping, and one
tenant health metric is structurally wrong every night. A structural decision is warranted rather than 12
independent patches:

1. **A "system" `ICurrentUser` for background-job DI scopes** — register a job-scoped implementation that
   marks itself as system-context, and have `BaseDbContext` (or a thin wrapper) treat that as "bypass every
   tenant filter, this caller is trusted to filter explicitly per-entity where it needs to." Centralizes the
   decision; risk is it makes bypass the *default* for anything running in a job scope, including future jobs
   that shouldn't have it.
2. **Keep the current per-call-site `IgnoreQueryFilters()` + explicit predicate convention**, and just close
   the specific gaps found here (5 shared repository methods + a few standalone ones). Matches the pattern
   already correct in the majority (25 of 37) of jobs audited. Lower blast radius per fix, but the same class
   of miss can recur on the next new job/repository method.
3. **Hybrid**: fix the 5 shared low-level repository methods identified in "Shared root causes" centrally
   (closes 10 of 12 confirmed-affected jobs), handle the 2 standalone jobs individually, and add a repo-wide
   convention check (e.g. a Roslyn analyzer or the `reports/system-recovery/tools/*-guard.mjs` script pattern
   already established in this repo) that flags any repository method querying a `TenantId`-bearing entity
   with no `IgnoreQueryFilters()` bypass AND no confirmed HTTP-context-only caller — catches this bug class
   at review time instead of via manual sweep.

No source files were modified in this investigation.
