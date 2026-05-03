# Background Jobs System — Full Restructure Implementation Plan

> **Scope**: Complete architectural overhaul of the NEXORA background jobs infrastructure.
> **Goal**: Eliminate coupling, enforce `IAutoRegisteredJob` everywhere, auto-discovery, file-per-type, folder conventions, shrink the 1111-line god file.
> **Approach**: Full Restructure (Approach C from audit).

---

## TABLE OF CONTENTS

1. [Current State Summary](#1-current-state-summary)
2. [Target Architecture](#2-target-architecture)
3. [Phase 1: Interface & Settings Extraction](#phase-1)
4. [Phase 2: RecurringJobBase Decoupling](#phase-2)
5. [Phase 3: SoftDeleteCleanupJob → IAutoRegisteredJob](#phase-3)
6. [Phase 4: Convert OutboxCleanupJob](#phase-4)
7. [Phase 5: Convert EmailJobProcessor](#phase-5)
8. [Phase 6: Convert ReportGenerationJob + Kill Dispatcher](#phase-6)
9. [Phase 7: Move Misplaced Files](#phase-7)
10. [Phase 8: Split ComplianceJobs.cs](#phase-8)
11. [Phase 9: Auto-Discovery in BackgroundJobsConfiguration](#phase-9)
12. [Phase 10: Module DI Cleanup](#phase-10)
13. [Phase 11: Delete Dead Code](#phase-11)
14. [Phase 12: appsettings.json Additions](#phase-12)
15. [Phase 13: Build & Verify](#phase-13)
16. [File Change Summary](#file-change-summary)

---

## 1. Current State Summary

### Every Job (27 items)

| Job | Module | Implements IAutoRegisteredJob? | Folder OK? | File OK? |
|-----|--------|-------------------------------|-----------|----------|
| IdentitySoftDeleteCleanupJob | Identity | ❌ (RecurringJobBase only) | ✅ | ✅ |
| EntitlementsSoftDeleteCleanupJob | Entitlements | ❌ (RecurringJobBase only) | ✅ | ✅ |
| ComplianceSoftDeleteCleanupJob | Compliance | ❌ (RecurringJobBase only) | ✅ | ✅ |
| SubscriptionReconciliationJob | Entitlements | ✅ | ✅ | ✅ |
| TrialNotificationJob | Entitlements | ✅ | ✅ | ✅ |
| DunningNotificationJob | Entitlements | ✅ | ✅ | ✅ |
| EditionRolloutJob | Entitlements | ✅ | ❌ Services/ | ✅ |
| UserSubscriptionReconciliationJob | Entitlements | ✅ | ✅ | ✅ |
| AnalyticsSnapshotJob | Entitlements | ✅ | ✅ | ✅ |
| TenantHealthScoreJob | Entitlements | ✅ | ✅ | ✅ |
| AnalyticsReportJob | Entitlements | ✅ | ✅ | ✅ |
| CommissionInvoicingJob | Entitlements | ✅ | ✅ | ✅ |
| CommissionAutoChargeJob | Entitlements | ✅ | ✅ | ✅ |
| PaymobRecurringBillingJob | Entitlements | ✅ | ✅ | ✅ |
| DsrExecutionJob | Compliance | ✅ | ✅ | ✅ |
| DsrEscalationJob | Compliance | ✅ | ✅ | ❌ Multi-class file |
| DsrExportCleanupJob | Compliance | ✅ | ✅ | ❌ Multi-class file |
| RetentionEnforcementJob | Compliance | ✅ | ✅ | ❌ Multi-class file |
| ConsentExpiryJob | Compliance | ✅ | ✅ | ❌ Multi-class file |
| ReportGenerationJob | Compliance | ❌ Plain class | ✅ | ✅ |
| WebhookRetryJob | Core | ✅ | ❌ Services/ | ✅ |
| WebhookLogCleanupJob | Core | ✅ | ❌ Services/ | ✅ |
| OutboxCleanupJob | Core | ❌ Plain class | Outbox/ (ok) | ✅ |
| EmailJobProcessor | Core | ❌ Not a job | ❌ Services/ | ✅ |
| ReportJobDispatcher | Compliance | N/A — DELETE | ❌ Root | ✅ |
| IReportJobDispatcher | Compliance | N/A — DELETE | App/Abstractions | ✅ |
| HangfireExtensions | Core | N/A — DEAD CODE | BackgroundJobs/ | ✅ |

### Violations Summary

- **V1**: `IRecurringJob.cs` = 3 types in 1 file (IRecurringJob + IAutoRegisteredJob + RecurringJobSettings)
- **V2**: `ComplianceJobs.cs` = 4 classes in 1 file
- **V3**: `EditionRolloutJob` in `Services/` not `BackgroundJobs/`
- **V4**: Core webhook jobs in `Services/` not `BackgroundJobs/`
- **V5**: `ReportJobDispatcher` at Infrastructure root
- **V6**: `ReportGenerationJob` — plain class, not IAutoRegisteredJob
- **V7**: `OutboxCleanupJob` — plain class, NEVER RUNS
- **V8**: `RecurringJobBase` has Hangfire `[AutomaticRetry]` attribute
- **V9**: `EmailJobProcessor` recurring — Hangfire-only, breaks on provider switch
- **V10**: Entitlements jobs double-registered in module DI AND BackgroundJobsConfiguration
- **V11**: `BackgroundJobsConfiguration.cs` = 1111 lines god file
- **V12**: `HangfireExtensions.cs` = dead code
- **V13**: Core jobs missing from BackgroundJobsConfiguration (Hangfire/Quartz never schedule them)
- **V14**: `AnalyticsReportJob` registered as BOTH `AddSingleton` (line 92) AND `AddScoped` (line 153) in Entitlements DI — lifetime conflict!
- **V15**: NO module registers `IAutoRegisteredJob` factory delegates in their own DI — it's ALL done in `BackgroundJobsConfiguration.RegisterModuleJobs()` lines 309-371. This means the plan's Phase 10 is a net-new addition, not a cleanup.
- **V16**: `QuartzRecurringJobAdapter.cs` line 47 casts to `IRecurringJob` and line 58 separately casts to `IAutoRegisteredJob` — after merge, both become a single `IAutoRegisteredJob` cast.

---

## 2. Target Architecture

### Design Principles
1. **Single interface**: Merge `IRecurringJob` INTO `IAutoRegisteredJob`. Every job implements `IAutoRegisteredJob`.
2. **Auto-discovery**: All providers (Native, Hangfire, Quartz) discover jobs from DI via `GetServices<IAutoRegisteredJob>()`. No manual per-job registration.
3. **File-per-type**: Every interface, class, and settings record lives in its own `.cs` file.
4. **Folder convention**: All job implementations live in `BackgroundJobs/` folder within their module's Infrastructure project.
5. **Module owns registration**: Each module registers its own jobs as `IAutoRegisteredJob` in its `DependencyInjection.cs`. `BackgroundJobsConfiguration` NEVER references specific job types.
6. **Config-driven**: All jobs configurable via `appsettings.json > BackgroundJobs:Jobs:{JobId}`.
7. **Provider-agnostic base**: `RecurringJobBase` has NO Hangfire attributes.

### Target File Layout — Core.Infrastructure/BackgroundJobs/

```
Core.Infrastructure/BackgroundJobs/
├── IAutoRegisteredJob.cs          # [RENAMED] The single job interface (was IRecurringJob.cs)
├── RecurringJobSettings.cs        # [NEW] Extracted from IRecurringJob.cs
├── RecurringJobBase.cs            # [MODIFIED] Remove Hangfire [AutomaticRetry]
├── SoftDeleteCleanupJob.cs        # [MODIFIED] Now implements IAutoRegisteredJob
├── NativeRecurringJobService.cs   # [UNCHANGED]
├── QuartzRecurringJobAdapter.cs   # [UNCHANGED]
├── OutboxCleanupJob.cs            # [MOVED from Outbox/] + implements IAutoRegisteredJob
├── EmailProcessingJob.cs          # [NEW] Wraps EmailJobProcessor as IAutoRegisteredJob
├── WebhookRetryJob.cs             # [MOVED from Services/]
├── WebhookLogCleanupJob.cs        # [MOVED from Services/]
└── (HangfireExtensions.cs)        # [DELETED — dead code]
```

### Target File Layout — BackgroundJobsConfiguration.cs (~250 lines)

```
Host/API/Extensions/
├── BackgroundJobsConfiguration.cs      # [REWRITTEN] Generic auto-discovery only
└── BackgroundJobsSettings.cs           # [NEW] Extracted settings classes
└── HangfireDashboardAuthFilter.cs      # [NEW] Extracted from god file
```

---

<a id="phase-1"></a>
## Phase 1: Interface & Settings Extraction (Fixes V1)

### Goal
Split `IRecurringJob.cs` (3 types) into separate files. Merge `IRecurringJob` into `IAutoRegisteredJob`.

### Step 1.1: Create `RecurringJobSettings.cs`

**Create file**: `Core.Infrastructure/BackgroundJobs/RecurringJobSettings.cs`

```csharp
namespace Core.Infrastructure.BackgroundJobs;

/// <summary>
/// Per-job settings from appsettings.json.
/// Config path: "BackgroundJobs:Jobs:{JobId}"
/// </summary>
public class RecurringJobSettings
{
    /// <summary>Whether the job is enabled. Null = use job default (true).</summary>
    public bool? Enabled { get; set; }

    /// <summary>CRON expression override. Null = use job default.</summary>
    public string? CronExpression { get; set; }
}
```

### Step 1.2: Rewrite `IRecurringJob.cs` → Rename to `IAutoRegisteredJob.cs`

**Delete file**: `Core.Infrastructure/BackgroundJobs/IRecurringJob.cs`
**Create file**: `Core.Infrastructure/BackgroundJobs/IAutoRegisteredJob.cs`

```csharp
namespace Core.Infrastructure.BackgroundJobs;

/// <summary>
/// The single contract for ALL recurring background jobs in the system.
/// Every job must implement this interface to be auto-discovered by
/// Native, Hangfire, and Quartz providers.
///
/// Declares its own defaults (JobId, CronExpression, Enabled).
/// Overridable via appsettings.json:
///   "BackgroundJobs:Jobs:{JobId}": { "Enabled": true, "CronExpression": "..." }
/// </summary>
public interface IAutoRegisteredJob
{
    /// <summary>
    /// Unique job identifier. Convention: "{module}-{purpose}".
    /// Example: "entitlements-dunning-notification"
    /// </summary>
    string JobId { get; }

    /// <summary>5-field standard CRON expression for scheduling.</summary>
    string CronExpression { get; }

    /// <summary>Whether this job is enabled by default.</summary>
    bool Enabled => true;

    /// <summary>Execute the job logic.</summary>
    Task ExecuteAsync(CancellationToken ct = default);
}
```

### Step 1.3: Update ALL references

After this rename, every file that uses `IRecurringJob` or `IAutoRegisteredJob` must be updated:

- `RecurringJobBase.cs`: Change `: IRecurringJob` → `: IAutoRegisteredJob`; add `abstract string CronExpression { get; }` and keep `abstract string JobId { get; }`.
- `QuartzRecurringJobAdapter.cs` line 47: Change `as IRecurringJob` → `as IAutoRegisteredJob`; line 58 remove the separate `IAutoRegisteredJob` cast.
- `RegisterQuartzJob<TJob>` constraint: Change `where TJob : class, IRecurringJob` → `where TJob : class, IAutoRegisteredJob`
- `NativeRecurringJobService.cs`: Already uses `IAutoRegisteredJob` — no change needed.
- `HangfireExtensions.cs`: Will be deleted in Phase 11, skip.
- All `SoftDeleteCleanupJob<T>` subclasses: Handled in Phase 3.

**Search command**: `grep -rn "IRecurringJob" --include="*.cs" src/` — update every hit.

---

<a id="phase-2"></a>
## Phase 2: RecurringJobBase Decoupling (Fixes V8)

### Goal
Remove the Hangfire `[AutomaticRetry]` attribute from the base class so it's provider-agnostic.

### Step 2.1: Edit `RecurringJobBase.cs`

**File**: `Core.Infrastructure/BackgroundJobs/RecurringJobBase.cs`

**Changes**:
1. Remove `using Hangfire;` (line 1)
2. Remove `[AutomaticRetry(Attempts = 3, DelaysInSeconds = [60, 300, 900])]` (line 29)
3. Change `: IRecurringJob` → `: IAutoRegisteredJob`
4. Add `public abstract string CronExpression { get; }` (so it satisfies the merged interface)
5. Update the XML comment on `ExecuteAsync` from "Entry point called by Hangfire" to "Entry point called by any provider"

**Result** (full file):
```csharp
using Microsoft.Extensions.Logging;

namespace Core.Infrastructure.BackgroundJobs;

/// <summary>
/// Base class for recurring jobs with logging, error handling, and execution timing.
/// Provider-agnostic — no Hangfire/Quartz dependencies.
/// </summary>
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected readonly ILogger Logger;

    protected RecurringJobBase(ILogger logger)
    {
        Logger = logger;
    }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    /// <summary>Override this to implement job logic.</summary>
    protected abstract Task ExecuteJobAsync(CancellationToken ct);

    /// <summary>Entry point called by any provider (Native/Hangfire/Quartz).</summary>
    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var startTime = DateTime.UtcNow;
        Logger.LogInformation("[{JobId}] Starting execution at {StartTime}", JobId, startTime);

        try
        {
            await ExecuteJobAsync(ct);
            var duration = DateTime.UtcNow - startTime;
            Logger.LogInformation("[{JobId}] Completed successfully in {Duration:F2}s", JobId, duration.TotalSeconds);
        }
        catch (OperationCanceledException)
        {
            Logger.LogWarning("[{JobId}] Execution was cancelled", JobId);
            throw;
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed with error: {Message}", JobId, ex.Message);
            throw;
        }
    }
}
```

**NOTE**: Hangfire retry behavior will be configured globally in `BackgroundJobsConfiguration` via `GlobalJobFilters.Filters.Add(new AutomaticRetryAttribute { ... })` instead of per-class attributes. This is the correct Hangfire pattern for centralized retry config.

---

<a id="phase-3"></a>
## Phase 3: SoftDeleteCleanupJob → IAutoRegisteredJob (Fixes soft-delete jobs)

### Goal
Make all 3 soft-delete cleanup jobs implement `IAutoRegisteredJob` so they're auto-discoverable.

### Step 3.1: Edit `SoftDeleteCleanupJob.cs` base class

**File**: `Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs`

The base class already extends `RecurringJobBase` which now implements `IAutoRegisteredJob`. We need to add the `CronExpression` property using the options.

**Changes**:
1. Add `public override string CronExpression => Options.CronExpression;` after the `JobId` property (which is already abstract and provided by subclasses).

That's it — `SoftDeleteCleanupJob<T>` gets `CronExpression` from `SoftDeleteCleanupOptions.CronExpression` (default: `"0 3 * * *"`). The `JobId` is already overridden by each subclass.

### Step 3.2: No changes needed to subclasses

- `IdentitySoftDeleteCleanupJob` already has `override string JobId => "identity-soft-delete-cleanup";`
- `EntitlementsSoftDeleteCleanupJob` already has `override string JobId => "entitlements-soft-delete-cleanup";`
- `ComplianceSoftDeleteCleanupJob` already has `override string JobId => "compliance-soft-delete-cleanup";`

They inherit `CronExpression` from the base. ✅

### Step 3.3: Register as `IAutoRegisteredJob` in module DI

Each module's `DependencyInjection.cs` must register the job BOTH as concrete AND as `IAutoRegisteredJob`:

**Identity.Infrastructure/DependencyInjection.cs** — add:
```csharp
services.AddScoped<IdentitySoftDeleteCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<IdentitySoftDeleteCleanupJob>());
```

**Entitlements.Infrastructure/DependencyInjection.cs** — already has `AddScoped<EntitlementsSoftDeleteCleanupJob>()`, add:
```csharp
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<EntitlementsSoftDeleteCleanupJob>());
```

**Compliance.Infrastructure/DependencyInjection.cs** — already has `AddScoped<ComplianceSoftDeleteCleanupJob>()`, add:
```csharp
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<ComplianceSoftDeleteCleanupJob>());
```

---

<a id="phase-4"></a>
## Phase 4: Convert OutboxCleanupJob (Fixes V7 — BUG: never runs)

### Goal
Convert `OutboxCleanupJob` to `IAutoRegisteredJob` so it's auto-discovered and actually runs.

### Step 4.1: Move file

**Move**: `Core.Infrastructure/Outbox/OutboxCleanupJob.cs` → `Core.Infrastructure/BackgroundJobs/OutboxCleanupJob.cs`
**Update namespace**: `Core.Infrastructure.Outbox` → `Core.Infrastructure.BackgroundJobs`

### Step 4.2: Rewrite to implement IAutoRegisteredJob

```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Core.Infrastructure.Outbox;

namespace Core.Infrastructure.BackgroundJobs;

/// <summary>
/// Recurring job that removes processed outbox/inbox messages older than retention period.
/// Runs daily at 5:00 AM UTC by default.
/// </summary>
public class OutboxCleanupJob : IAutoRegisteredJob
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OutboxCleanupJob> _logger;
    private const int RetentionDays = 7;

    public string JobId => "core-outbox-cleanup";
    public string CronExpression => "0 5 * * *"; // Daily at 5:00 AM UTC

    public OutboxCleanupJob(IServiceScopeFactory scopeFactory, ILogger<OutboxCleanupJob> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<OutboxDbContext>();
        var cutoff = DateTime.UtcNow.AddDays(-RetentionDays);

        var outboxDeleted = await dbContext
            .OutboxMessages.Where(m => m.ProcessedOn != null && m.ProcessedOn < cutoff)
            .ExecuteDeleteAsync(ct);

        var inboxDeleted = await dbContext
            .InboxMessages.Where(m => m.ProcessedOn < cutoff)
            .ExecuteDeleteAsync(ct);

        if (outboxDeleted > 0 || inboxDeleted > 0)
        {
            _logger.LogInformation(
                "[{JobId}] Deleted {Outbox} outbox + {Inbox} inbox messages older than {Days} days",
                JobId, outboxDeleted, inboxDeleted, RetentionDays);
        }
    }
}
```

### Step 4.3: Update DI registration

**File**: `Core.Infrastructure/DependencyInjection.cs`

**Remove** (line ~241):
```csharp
services.AddSingleton<OutboxCleanupJob>();
```

**Add** (in same area):
```csharp
services.AddScoped<OutboxCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<OutboxCleanupJob>());
```

**Update using**: If the old `using Core.Infrastructure.Outbox;` was needed for OutboxCleanupJob, it may now need `using Core.Infrastructure.BackgroundJobs;` instead. Check imports.

---

<a id="phase-5"></a>
## Phase 5: Convert EmailJobProcessor Recurring (Fixes V9)

### Goal
The `EmailJobProcessor.ProcessPendingEmailsAsync()` is registered as a Hangfire-only recurring job (line 805 of BackgroundJobsConfiguration). It NEVER runs on Native/Quartz providers. Fix by wrapping it in an `IAutoRegisteredJob`.

### Step 5.1: Create `EmailProcessingJob.cs`

**Create file**: `Core.Infrastructure/BackgroundJobs/EmailProcessingJob.cs`

```csharp
using Core.Infrastructure.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Core.Infrastructure.BackgroundJobs;

/// <summary>
/// Recurring job that processes pending deferred emails.
/// Wraps EmailJobProcessor.ProcessPendingEmailsAsync() as IAutoRegisteredJob
/// so it works with ALL providers (Native, Hangfire, Quartz).
/// Runs every 30 seconds by default.
/// </summary>
public class EmailProcessingJob : IAutoRegisteredJob
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<EmailProcessingJob> _logger;

    public string JobId => "core-email-processing";
    public string CronExpression => "* * * * *"; // Every minute (standard CRON minimum)

    public EmailProcessingJob(
        IServiceScopeFactory scopeFactory,
        ILogger<EmailProcessingJob> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var processor = scope.ServiceProvider.GetRequiredService<EmailJobProcessor>();
        await processor.ProcessPendingEmailsAsync();
    }
}
```

**NOTE**: The old Hangfire registration used `"*/30 * * * * *"` (every 30 seconds — 6-field Hangfire CRON). Standard CRON only supports minute-level granularity (`"* * * * *"` = every minute). This is acceptable for deferred email processing.

### Step 5.2: Register in Core DI

**File**: `Core.Infrastructure/DependencyInjection.cs`

Add alongside existing email registrations (around line 202):
```csharp
services.AddScoped<EmailProcessingJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<EmailProcessingJob>());
```

### Step 5.3: Remove Hangfire-only registration

In the new `BackgroundJobsConfiguration` (Phase 9), the old `RecurringJob.AddOrUpdate<EmailJobProcessor>(...)` at line 805 will be REMOVED entirely — it's replaced by auto-discovery of `EmailProcessingJob`.

---

<a id="phase-6"></a>
## Phase 6: Convert ReportGenerationJob + Kill Dispatcher (Fixes V5, V6)

### Goal
1. Convert `ReportGenerationJob` from plain class to `IAutoRegisteredJob` with polling pattern.
2. Delete `IReportJobDispatcher` interface and `ReportJobDispatcher` implementation.
3. Update `GenerateComplianceReportCommand` to stop using the dispatcher.

### Step 6.1: Rewrite `ReportGenerationJob.cs` as polling IAutoRegisteredJob

**File**: `Compliance.Infrastructure/BackgroundJobs/ReportGenerationJob.cs`

```csharp
using Compliance.Domain.Interfaces;
using Core.Infrastructure.BackgroundJobs;
using Microsoft.Extensions.Logging;

namespace Compliance.Infrastructure.BackgroundJobs;

/// <summary>
/// Polling job that finds all pending (IsReady=false) compliance reports
/// and marks them as Ready. Runs every 2 minutes.
///
/// This replaces the old IReportJobDispatcher fire-and-forget pattern
/// with a standard IAutoRegisteredJob polling pattern (same as DsrExecutionJob).
/// </summary>
public class ReportGenerationJob(
    IComplianceReportRepository reportRepo,
    IComplianceUnitOfWork uow,
    ILogger<ReportGenerationJob> logger
) : IAutoRegisteredJob
{
    public string JobId => "compliance-report-generation";
    public string CronExpression => "*/2 * * * *"; // Every 2 minutes

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var pendingReports = await reportRepo.GetPendingReportsAsync(ct);

        if (pendingReports.Count == 0)
            return;

        logger.LogInformation("[{JobId}] Processing {Count} pending reports", JobId, pendingReports.Count);

        foreach (var report in pendingReports)
        {
            try
            {
                // TODO (Phase 2): Generate actual PDF/CSV snapshot here
                // For now: mark ready immediately
                report.IsReady = true;
                report.GeneratedAt = DateTime.UtcNow;
                reportRepo.Update(report);

                logger.LogInformation("[{JobId}] Report {Id} marked Ready", JobId, report.Id);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "[{JobId}] Failed to process report {Id}", JobId, report.Id);
            }
        }

        await uow.SaveChangesAsync(ct);
    }
}
```

### Step 6.2: Add `GetPendingReportsAsync` to repository

**File**: `Compliance.Domain/Interfaces/IComplianceReportRepository.cs`

Add method:
```csharp
Task<List<ComplianceReport>> GetPendingReportsAsync(CancellationToken ct = default);
```

**File**: `Compliance.Infrastructure/Persistence/Repositories/ComplianceReportRepository.cs`

Implement:
```csharp
public async Task<List<ComplianceReport>> GetPendingReportsAsync(CancellationToken ct = default)
{
    return await _context.ComplianceReports
        .Where(r => !r.IsReady && !r.IsDeleted)
        .OrderBy(r => r.CreatedAt)
        .Take(50) // Batch limit
        .ToListAsync(ct);
}
```

### Step 6.3: Update GenerateComplianceReportCommand

**File**: `Compliance.Application/Commands/Reports/GenerateReportCommand.cs`

**Remove** the `IReportJobDispatcher` injection and the `reportJobDispatcher.EnqueueReportGeneration(report.Id)` call. The report is now picked up by the polling job.

**Updated handler**:
```csharp
public class GenerateComplianceReportCommandHandler(
    IComplianceReportRepository reportRepo,
    IRegulationProfileRepository regulationRepo,
    IComplianceUnitOfWork uow
) : ICommandHandler<GenerateComplianceReportCommand, string>
{
    public async Task<Result<string>> Handle(
        GenerateComplianceReportCommand request, CancellationToken ct)
    {
        // ... (keep existing regulation resolution + title logic) ...

        var report = new ComplianceReport { /* same as before */ };

        await reportRepo.AddAsync(report, ct);
        await uow.SaveChangesAsync(ct);

        // Report will be picked up by ReportGenerationJob polling every 2 minutes
        return Result.Success(report.Id.ToString());
    }
}
```

### Step 6.4: Delete dispatcher files

**Delete**: `Compliance.Application/Abstractions/IReportJobDispatcher.cs`
**Delete**: `Compliance.Infrastructure/HangfireReportJobDispatcher.cs`

### Step 6.5: Update Compliance DI

**File**: `Compliance.Infrastructure/DependencyInjection.cs`

**Remove** line 48:
```csharp
services.AddScoped<IReportJobDispatcher, ReportJobDispatcher>();
```

**Add** IAutoRegisteredJob registration for ReportGenerationJob (it's already registered as `AddScoped<ReportGenerationJob>()` on line 73):
```csharp
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<ReportGenerationJob>());
```

### Step 6.6: Revert IBackgroundJobService Expression changes

**File**: `Core.Application/Abstractions/IBackgroundJobService.cs`

If the `Expression<Func<T, Task>>` overload was added specifically for the dispatcher, verify it's still needed by other callers. If not, revert to the simpler signatures. The `HangfireEmailQueue` still uses `Enqueue<T>()` so keep that overload.

---

<a id="phase-7"></a>
## Phase 7: Move Misplaced Files (Fixes V3, V4)

### Goal
Move job files from wrong folders to `BackgroundJobs/`.

### Step 7.1: Move EditionRolloutJob

**Move**: `Entitlements.Infrastructure/Services/EditionRolloutJob.cs` → `Entitlements.Infrastructure/BackgroundJobs/EditionRolloutJob.cs`
**Update namespace**: `Entitlements.Infrastructure.Services` → `Entitlements.Infrastructure.BackgroundJobs`
**Update usings**: grep for `using Entitlements.Infrastructure.Services;` — if it was only for EditionRolloutJob, update to `using Entitlements.Infrastructure.BackgroundJobs;` in files that reference it.

### Step 7.2: Move WebhookRetryJob

**Move**: `Core.Infrastructure/Services/WebhookRetryJob.cs` → `Core.Infrastructure/BackgroundJobs/WebhookRetryJob.cs`
**Update namespace**: `Core.Infrastructure.Services` → `Core.Infrastructure.BackgroundJobs`

### Step 7.3: Move WebhookLogCleanupJob

**Move**: `Core.Infrastructure/Services/WebhookLogCleanupJob.cs` → `Core.Infrastructure/BackgroundJobs/WebhookLogCleanupJob.cs`
**Update namespace**: `Core.Infrastructure.Services` → `Core.Infrastructure.BackgroundJobs`

### Step 7.4: Register Core webhook jobs as IAutoRegisteredJob

**File**: `Core.Infrastructure/DependencyInjection.cs`

Add (if not already present):
```csharp
services.AddScoped<WebhookRetryJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<WebhookRetryJob>());
services.AddScoped<WebhookLogCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<WebhookLogCleanupJob>());
```

---

<a id="phase-8"></a>
## Phase 8: Split ComplianceJobs.cs (Fixes V2)

### Goal
Split the 4-class file into 4 individual files.

### Step 8.1: Create individual files

Extract each class from `ComplianceJobs.cs` into its own file:

1. **Create**: `Compliance.Infrastructure/BackgroundJobs/DsrEscalationJob.cs` — contains only `DsrEscalationJob`
2. **Create**: `Compliance.Infrastructure/BackgroundJobs/DsrExportCleanupJob.cs` — contains only `DsrExportCleanupJob`
3. **Create**: `Compliance.Infrastructure/BackgroundJobs/RetentionEnforcementJob.cs` — contains only `RetentionEnforcementJob`
4. **Create**: `Compliance.Infrastructure/BackgroundJobs/ConsentExpiryJob.cs` — contains only `ConsentExpiryJob`

Each file must:
- Have the same `using` statements as the original
- Have the same `namespace Compliance.Infrastructure.BackgroundJobs;`
- Contain exactly ONE public class

### Step 8.2: Delete the original multi-class file

**Delete**: `Compliance.Infrastructure/BackgroundJobs/ComplianceJobs.cs`

### Step 8.3: Final Compliance BackgroundJobs/ folder should contain

```
Compliance.Infrastructure/BackgroundJobs/
├── ComplianceSoftDeleteCleanupJob.cs
├── ConsentExpiryJob.cs           # [NEW — extracted]
├── DsrEscalationJob.cs           # [NEW — extracted]
├── DsrExecutionJob.cs            # [EXISTING]
├── DsrExportCleanupJob.cs        # [NEW — extracted]
├── ReportGenerationJob.cs        # [REWRITTEN in Phase 6]
└── RetentionEnforcementJob.cs    # [NEW — extracted]
```

---

<a id="phase-9"></a>
## Phase 9: Auto-Discovery BackgroundJobsConfiguration (Fixes V11, V13)

### Goal
Rewrite the 1111-line god file into ~250 lines using generic auto-discovery.

### Step 9.1: Create `BackgroundJobsSettings.cs`

**Create file**: `Host/API/Extensions/BackgroundJobsSettings.cs`

Extract `BackgroundJobsSettings` and `SubscriptionReconciliationSettings` from current file (lines 47-87) into this new file.

### Step 9.2: Create `HangfireDashboardAuthFilter.cs`

**Create file**: `Host/API/Extensions/HangfireDashboardAuthFilter.cs`

Extract `HangfireDashboardAuthorizationFilter` (lines 1098-1110) into this new file.

### Step 9.3: Rewrite `BackgroundJobsConfiguration.cs`

**KEY CHANGE**: Replace ALL per-job `RecurringJob.AddOrUpdate<SpecificJob>()` blocks with a generic loop:

For **Hangfire**:
```csharp
private static void RegisterHangfireRecurringJobs(IServiceProvider sp, BackgroundJobsSettings settings)
{
    using var scope = sp.CreateScope();
    var jobs = scope.ServiceProvider.GetServices<IAutoRegisteredJob>();
    foreach (var job in jobs)
    {
        var (enabled, cron) = ResolveJobSettings(settings, job);
        if (!enabled) continue;
        // Use reflection to call RecurringJob.AddOrUpdate<TJob>()
        RegisterSingleHangfireJob(job.GetType(), job.JobId, cron);
    }
}
```

For **Quartz**: Same loop approach using `q.AddJob<QuartzRecurringJobAdapter>()` for each discovered job.

For **Native**: Already uses auto-discovery — no change needed.

**Also add global Hangfire retry config** (replaces the removed `[AutomaticRetry]`):
```csharp
GlobalJobFilters.Filters.Add(new AutomaticRetryAttribute { Attempts = 3, DelaysInSeconds = [60, 300, 900] });
```

### Step 9.4: Delete `RegisterModuleJobs()` method

The old method (lines 269-372) that manually registered each module's jobs is replaced by module-level DI. Delete entirely.

---

<a id="phase-10"></a>
## Phase 10: Module DI Cleanup (Fixes V10)

### Goal
Each module's `DependencyInjection.cs` is the SINGLE source of truth for its jobs.

### Step 10.1: Entitlements DI (CRITICAL — currently has ZERO IAutoRegisteredJob registrations)

**Current state**: Module registers concrete `AddScoped<Job>()` on lines 133-161 but NEVER registers `IAutoRegisteredJob` delegates. Those are done in `BackgroundJobsConfiguration.RegisterModuleJobs()` which we're deleting.

**Also fix**: `AnalyticsReportJob` is registered as `AddSingleton` on line 92 — this is WRONG for a scoped job. Remove the Singleton line; keep only the Scoped registration.

Add ALL 12 `IAutoRegisteredJob` factory delegates:
```csharp
// After each AddScoped<ConcreteJob>(), add:
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<EntitlementsSoftDeleteCleanupJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<SubscriptionReconciliationJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<TrialNotificationJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<DunningNotificationJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<EditionRolloutJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<UserSubscriptionReconciliationJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<AnalyticsSnapshotJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<TenantHealthScoreJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<AnalyticsReportJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<CommissionInvoicingJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<CommissionAutoChargeJob>());
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<PaymobRecurringBillingJob>());
```

### Step 10.2: Identity DI (CRITICAL — currently has ZERO IAutoRegisteredJob and ZERO job registrations)

**Current state**: `IdentitySoftDeleteCleanupJob` is registered ONLY in `BackgroundJobsConfiguration.RegisterModuleJobs()` line 287. Identity's own `DependencyInjection.cs` has NO job registration at all.

Add:
```csharp
services.AddScoped<IdentitySoftDeleteCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<IdentitySoftDeleteCleanupJob>());
```

### Step 10.3: Compliance DI (has concrete registrations but ZERO IAutoRegisteredJob)

Ensure ALL 7 Compliance jobs have `IAutoRegisteredJob` factory delegates added.

### Step 10.4: Core DI (has ZERO job registrations besides broken OutboxCleanupJob Singleton)

Add ALL 4 Core jobs:
```csharp
services.AddScoped<OutboxCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<OutboxCleanupJob>());
services.AddScoped<EmailProcessingJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<EmailProcessingJob>());
services.AddScoped<WebhookRetryJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<WebhookRetryJob>());
services.AddScoped<WebhookLogCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<WebhookLogCleanupJob>());
```

---

<a id="phase-11"></a>
## Phase 11: Delete Dead Code (Fixes V12)

**DELETE these files**:
1. `Core.Infrastructure/BackgroundJobs/HangfireExtensions.cs`
2. `Core.Infrastructure/BackgroundJobs/IRecurringJob.cs`
3. `Compliance.Application/Abstractions/IReportJobDispatcher.cs`
4. `Compliance.Infrastructure/HangfireReportJobDispatcher.cs`
5. `Compliance.Infrastructure/BackgroundJobs/ComplianceJobs.cs`

**Verify**: `grep -rn "IRecurringJob\b\|IReportJobDispatcher\|HangfireExtensions\|ReportJobDispatcher" --include="*.cs" src/` → 0 hits.

---

<a id="phase-12"></a>
## Phase 12: appsettings.json Additions

Add missing entries under `BackgroundJobs.Jobs`:
```json
"identity-soft-delete-cleanup": { "Enabled": true, "CronExpression": "0 3 1 * *" },
"entitlements-soft-delete-cleanup": { "Enabled": true, "CronExpression": "0 3 1 * *" },
"core-outbox-cleanup": { "Enabled": true, "CronExpression": "0 5 * * *" },
"core-email-processing": { "Enabled": true, "CronExpression": "* * * * *" },
"compliance-report-generation": { "Enabled": true, "CronExpression": "*/2 * * * *" }
```

---

<a id="phase-13"></a>
## Phase 13: Build & Verify

1. `dotnet build` — **0 errors required**
2. Test with `"Provider": "Native"` — verify all jobs log execution
3. Test with `"Provider": "Hangfire"` — verify `/hangfire` shows all jobs
4. Test with `"Provider": "Quartz"` — verify Quartz logs triggers
5. Set a job to `"Enabled": false` — verify it does NOT run

---

## File Change Summary

| Action | Count | Files |
|--------|-------|-------|
| **NEW** | 9 | IAutoRegisteredJob.cs, RecurringJobSettings.cs, EmailProcessingJob.cs, 4x compliance splits, BackgroundJobsSettings.cs, HangfireDashboardAuthFilter.cs |
| **DELETED** | 5 | IRecurringJob.cs, HangfireExtensions.cs, IReportJobDispatcher.cs, HangfireReportJobDispatcher.cs, ComplianceJobs.cs |
| **MOVED** | 4 | OutboxCleanupJob, WebhookRetryJob, WebhookLogCleanupJob, EditionRolloutJob |
| **MODIFIED** | 10+ | RecurringJobBase, SoftDeleteCleanupJob, QuartzAdapter, 4x DependencyInjection.cs, ReportGenerationJob, GenerateReportCommand, BackgroundJobsConfiguration, appsettings.json |

## Execution Order

```
Phase 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13
```

**DO NOT skip phases or reorder. Each depends on the previous.**

> **END OF PLAN** — ~25 files, ~1500 lines changed, ~900 lines deleted.
