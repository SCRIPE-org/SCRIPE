---
title: "Background Jobs"
description: "Background job processing (Native, Hangfire, Quartz.NET)  recurring cleanup, outbox processor, token cleanup, and dashboard."
category: "infrastructure"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "infrastructure/background-jobs"
health_score: 75
health_grade: "Good"
---

# Background Jobs

Background job processing (Native, Hangfire, Quartz.NET)  recurring cleanup, outbox processor, token cleanup, and dashboard.

NEXORA uses multiple providers (Native, Hangfire, Quartz.NET) setup via appsettings.json for background job processing. Jobs include soft-delete cleanup, outbox event processing, token cleanup, audit log archiving, and tenant quota monitoring.

## Background Job Architecture

**Background Job Processing Pipeline**

```mermaid
graph TD
    trigger(["Job Trigger"])
    %% trigger: Recurring, Enqueued, Scheduled, or Continuation
    hangfire(["Hangfire Server"])
    %% hangfire: Worker threads process jobs
    storage{{"Job Storage"}}
    %% storage: SQL Server / Memory
    dashboard(["Hangfire Dashboard"])
    %% dashboard: /hangfire (admin-only)
    retry["Retry Policy"]
    %% retry: Auto-retry on failure
    trigger --> hangfire
    hangfire -->|"persists state"| storage
    storage -->|"visualizes"| dashboard
    hangfire -->|"on failure"| retry
```

## Recurring Jobs

| Job | Schedule | Description |
| --- | --- | --- |
| SoftDeleteCleanupJob | Daily at 2:00 AM | Permanently deletes soft-deleted entities older than retention period |
| OutboxProcessorJob | Every 30 seconds | Processes pending domain events from Outbox table |
| OutboxCleanupJob | Daily at 3:00 AM | Removes processed outbox messages older than 7 days |
| TokenCleanupJob | Every 6 hours | Removes expired refresh tokens and 2FA session tokens |
| AuditLogArchiveJob | Weekly on Sunday | Archives old audit logs to compressed storage |
| TenantQuotaCheckJob | Every hour | Checks tenant storage/user quotas and sends warnings |

<!-- Recurring Job Registration — Program.cs -->
```csharp
// In BackgroundJobsConfiguration.RegisterRecurringJobs()
RecurringJob.AddOrUpdate<ISoftDeleteCleanupJob>(
    "identity-soft-delete-cleanup",
    x => x.ExecuteAsync(CancellationToken.None),
    Cron.Daily(2, 0),             // 2:00 AM
    new RecurringJobOptions { TimeZone = TimeZoneInfo.Utc }
);

RecurringJob.AddOrUpdate<IOutboxProcessor>(
    "outbox-processor",
    x => x.ProcessAsync(CancellationToken.None),
    "*/30 * * * * *",              // Every 30 seconds
    new RecurringJobOptions { TimeZone = TimeZoneInfo.Utc }
);

RecurringJob.AddOrUpdate<IOutboxCleanupJob>(
    "outbox-cleanup",
    x => x.ExecuteAsync(CancellationToken.None),
    Cron.Daily(3, 0)               // 3:00 AM
);
```

## Soft-Delete Cleanup Job

The SoftDeleteCleanupJob permanently deletes soft-deleted entities older than the retention period (default: 30 days). It processes entities in dependency order to respect foreign key constraints.

<!-- SoftDeleteCleanupJob — Deletion Order -->
<!-- highlight lines: 10, 11, 19, 32, 33 -->
```csharp
/// <summary>
/// Permanently deletes soft-deleted entities older than retention period.
/// CRITICAL: Must delete in correct order to respect foreign key constraints.
/// The tenant hierarchy (ParentTenantId → self-referencing FK) requires
/// children to be deleted before parents.
/// </summary>
public class SoftDeleteCleanupJob : ISoftDeleteCleanupJob
{
    // Deletion order: child entities first, then parents
    private static readonly Type[] DeletionOrder = new[]
    {
        typeof(AuditLog),          // No FK dependencies
        typeof(RolePermission),     // FK → Role, Permission
        typeof(AdminRole),          // FK → Admin, Role
        typeof(Admin),              // FK → Tenant
        typeof(User),               // FK → Tenant
        typeof(Role),               // FK → Tenant
        typeof(Permission),         // Can be independent
        typeof(Tenant),             // Self-referencing FK (children first!)
    };

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var cutoffDate = DateTime.UtcNow.AddDays(-_retentionDays);

        foreach (var entityType in DeletionOrder)
        {
            // For Tenant: delete children before parents (deepest level first)
            if (entityType == typeof(Tenant))
            {
                await DeleteTenantsHierarchically(cutoffDate, ct);
                continue;
            }

            await _context.Set(entityType)
                .Where(e => e.IsDeleted && e.DeletedAt < cutoffDate)
                .ExecuteDeleteAsync(ct);
        }
    }
}
```

## Background Jobs Dashboard (Hangfire)

The Hangfire Dashboard (if Hangfire is selected as provider) is available at /hangfire and requires SuperAdmin authentication. It shows job status, history, recurring job schedules, and allows manual job triggering.

<!-- Dashboard Authorization Filter -->
```csharp
// Only authenticated admins can access /hangfire dashboard
public class HangfireDashboardAuthorizationFilter : IDashboardAuthorizationFilter
{
    public bool Authorize(DashboardContext context)
    {
        var httpContext = context.GetHttpContext();
        var user = httpContext.User;

        return user.Identity?.IsAuthenticated == true
            && user.IsInRole("SuperAdmin");
    }
}

// Registration:
app.MapHangfireDashboard("/hangfire", new DashboardOptions
{
    Authorization = new[] { new HangfireDashboardAuthorizationFilter() },
    IsReadOnlyFunc = _ => false,
    DashboardTitle = "NEXORA Background Jobs",
});
```

## Configuration

<!-- appsettings.json — Hangfire Configuration -->
```json
{
  "Hangfire": {
    "WorkerCount": 5,
    "ServerName": "nexora-identity",
    "Storage": "SqlServer",
    "Queues": ["critical", "default", "low"],
    "HeartbeatInterval": "00:00:30",
    "JobExpirationTimeout": "7.00:00:00"
  },
  "SoftDeleteCleanup": {
    "RetentionDays": 30,
    "BatchSize": 100
  },
  "OutboxProcessor": {
    "BatchSize": 50,
    "MaxRetries": 3,
    "RetryDelaySeconds": 60
  }
}
```

> [!WARNING]
> Background jobs run outside of HTTP request context, so there is no tenant context available. Jobs that process tenant-specific data must explicitly set the tenant scope for each operation.

---

## See Also

- [Domain Events](../../technical-docs/02-architecture)
- [Audit & Compliance](../../technical-docs/04-security)
- [Resilience Patterns](../../technical-docs/07-infrastructure)

