# Система аудита

Многоканальный конвейер, сопоставление отслеживания изменений, индексы БД, SignalR в реальном времени и экспорт в CSV/Excel/PDF.

SCRIPE фиксирует все значимые действия в журнале аудита через разделенный конвейер запросов и баз данных, включающий логирование HTTP-запросов, отслеживание изменений EF Core и события безопасности. Все события транслируются в реальном времени через SignalR в изолированные группы тенантов.

## Архитектура аудита

**Audit Pipeline & Persistence Architecture**

```mermaid
graph TD
    client(["Client Request / API Call"])
    %% client: Initiates HTTP transaction
    middleware(["RequestLoggingMiddleware"])
    %% middleware: Synchronously captures context, awaits next, Task.Run background write
    mediator["AstraFlow Mediator Behaviors"]
    %% mediator: LoggingBehavior & FeatureCheckBehavior pipeline execution
    handler(["Command / Query Handler"])
    %% handler: Processes request, triggers unit of work save changes
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: ChangeTracker inspection for CRUD & Soft Delete before saving
    service(["AuditService"])
    %% service: Orchestrates database writes & hub broadcasting
    db(["IdentityDbContext (AuditLogs Table)"])
    %% db: Multi-provider indexed persistent store
    signalr(["SignalR AuditHub"])
    %% signalr: Broadcasts events to tenant-scoped groups
    client --> middleware
    middleware -->|"Pipeline execution"| mediator
    middleware -.->|"Fire-and-forget (Task.Run)"| service
    mediator --> handler
    handler -->|"SaveChanges"| interceptor
    interceptor -.->|"LogEntityChangeAsync"| service
    service --> db
    service -->|"Broadcasting"| signalr
```

Аудит HTTP-запросов обрабатывается с помощью RequestLoggingMiddleware. Оно синхронно фиксирует контекст запроса (HTTP-метод, путь, удаленный IP-адрес, User-Agent, утверждения пользователя и Correlation ID) в потоке запроса до утилизации HttpContext, а затем асинхронно вызывает AuditService в фоновом потоке (Task.Run) во избежание блокировки запросов. Пути инфраструктуры игнорируются, а успешные GET-запросы по умолчанию подавляются.

## Перехват изменений сущностей

AuditableEntityInterceptor отслеживает изменения на уровне базы данных перед их сохранением. Он перехватывает SaveChangesAsync и сканирует ChangeTracker на наличие сущностей, реализующих IAuditable или ISoftDeletable. Для создаваемых сущностей фиксируются все поля. Для измененных сущностей выполняется сравнение свойств с сохранением только изменившихся значений для экономии места. При физическом удалении сохраняются все исходные значения. При логическом удалении (Soft Delete) перехват происходит до изменения сущности контекстом DbContext с логированием специального события удаления. Сам тип AuditLog игнорируется во избежание бесконечной рекурсии.

## Схема базы данных и мультипровайдерные индексы

Сущность AuditLog поддерживается высокопроизводительными индексами по полям Timestamp, UserId, EventType, CorrelationId, TenantId и составными индексами для частых запросов (Endpoint+Timestamp, EventType+Timestamp, TenantId+Timestamp). Типы данных корректно сопоставляются для SQL Server, PostgreSQL и Oracle (с использованием bit/boolean/NUMBER(1) и Guid/uuid/RAW(16) соответственно) для обеспечения максимальной производительности.

## Типы событий (35+ категорий)

### События аутентификации

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### События RBAC

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### События 2FA

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### События сессий

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### События управления админами

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### События массовых операций (Bulk)

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### События тенантов

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## События-защитники (Guardian)

Записи аудита, создаваемые, когда система БЛОКИРУЕТ опасную операцию (например, удаление последнего суперадмина).

| Guardian Event | Blocked Action | Why It's Blocked |
| --- | --- | --- |
| GuardianAdminDeleteBlocked | Deleting last super admin | Tenant would be orphaned with no admin access |
| GuardianTransferBlocked | Transferring last super admin out | Same as above  no admin left in source tenant |
| GuardianDemoteBlocked | Removing super admin role from last holder | Tenant needs at least one super admin |
| GuardianDeactivateBlocked | Deactivating last super admin | All remaining admins need active super admin |
| GuardianRoleDeleteBlocked | Deleting a system/super-admin role | System roles are protected from deletion |
| GuardianRolePermissionBlocked | Modifying locked role's permissions | IsPermissionLocked roles cannot be changed |
| GuardianTenantCreated | N/A (informational) | Logged when tenant auto-roles are created |

> [!WARNING]
> Записи аудита, создаваемые, когда система БЛОКИРУЕТ опасную операцию (например, удаление последнего суперадмина).

## Методы AuditService

Интерфейс IAuditService предоставляет 3 специализированных асинхронных метода логирования для метрик запросов, изменений БД и логов безопасности без блокировки основного конвейера.

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 17 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request and general log writing (asynchronous background persistence)
    Task WriteLogAsync(AuditLog log);

    // 2. Entity mutation change tracking (with change tracker mapping & soft delete capture)
    Task LogEntityChangeAsync(
        string eventType,
        string entityType,
        string? entityId,
        string action,
        string? oldValues,
        string? newValues,
        CancellationToken ct = default);

    // 3. Security, authentication, and compliance logging
    Task LogSecurityEventAsync(
        string eventType,
        string description,
        Guid? userId = null,
        Dictionary<string, object>? metadata = null);
}
```

## Широковещание в реальном времени

Каждое событие транслируется в реальном времени через SignalR в группы, ограниченные тенантом (Tenant-Scoped). Трансляция выполняется как в группу тенанта, так и в глобальную группу для суперадминистраторов.

<!-- AuditHub  SignalR Broadcasting -->
<!-- highlight lines: 3, 15 -->
```csharp
// In AuditService.BroadcastAuditEventAsync:
await _hubContext.Clients
    .Group($"tenant-{tenantId}")     // Tenant-scoped group
    .SendAsync("ReceiveAuditEvent", new {
        Id = auditLog.Id,
        EventType = auditLog.EventType,
        Description = auditLog.Description,
        Timestamp = auditLog.CreatedAt,
        AdminName = auditLog.AdminName,
        Metadata = auditLog.Metadata
    });

// Also broadcast to super admin global group
await _hubContext.Clients
    .Group("global-audit")
    .SendAsync("ReceiveAuditEvent", auditEvent);
```

## Экспорт аудита

AuditExportService обеспечивает экспорт логов в различных форматах. Экспорт CSV использует библиотеку CsvHelper с принудительным квотированием полей для предотвращения CSV-инъекций (RFC 4180) и префиксом UTF-8 BOM для корректного открытия в Excel. Экспорт Excel создает рабочую книгу ClosedXML с тремя вкладками: Executive Summary (сводка/KPI), Audit Data (с автофильтрами, закрепленной шапкой и условным форматированием зеленый/красный) и Security Analysis. Экспорт PDF основан на движке QuestPDF и помечен как устаревший (Obsolete) для больших объемов данных из-за высокого потребления памяти. Для защиты ресурсов все виды экспорта ограничены лимитом в 10 000 строк и буферизуются полностью в памяти перед отправкой.

## API-эндпоинты аудита

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Срок хранения логов настраивается в TenantSettings. Фоновая задача Hangfire автоматически очищает устаревшие записи.

---

## See Also

- [Аутентификация](../../technical-docs/03-features)
- [Роли и права (RBAC)](../../technical-docs/03-features)

