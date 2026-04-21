# Фоновые задачи (Background Jobs)

Обработка задач через Hangfire: очистка БД, процессор Outbox и панель управления.

Делегирование тяжелых операций в фон для поддержания высокой отзывчивости API.

## Архитектура Hangfire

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

## Регулярные задачи (Cron)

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

## Задача очистки мягкого удаления (Soft-Delete Cleanup)

Удаляет записи старше 30 дней с учетом внешних ключей (foreign keys).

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

## Панель управления Hangfire

Встроенный дашборд по адресу /hangfire, доступный только для SuperAdmin.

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

## Конфигурация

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
> Фоновые задачи выполняются без HTTP-контекста. Необходимо вручную устанавливать область тенанта в коде (Tenant Scope) для доступа к данным.

---

## See Also

- [События домена (Domain Events)](../../technical-docs/02-architecture)
- [Аудит и комплаенс (Compliance)](../../technical-docs/04-security)
- [Паттерны отказоустойчивости (Resilience)](../../technical-docs/07-infrastructure)

