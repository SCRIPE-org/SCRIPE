# Audit System

Multi-source pipeline, change tracker mappings, database indexes, real-time SignalR, and CSV/Excel/PDF export.

SCRIPE captures every significant action in the audit log through a decoupled request and database pipeline, incorporating HTTP request logging, EF Core entity mutation change tracking, and direct security logging. All events are broadcasted in real-time via SignalR to tenant-scoped groups.

## Audit Architecture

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

The HTTP request auditing is handled by the RequestLoggingMiddleware. It captures the request context (HTTP method, path, remote IP, User-Agent, user claims, and Correlation ID) synchronously on the request thread before HttpContext is recycled, and then invokes the AuditService asynchronously in a fire-and-forget background Task.Run to prevent blocking requests. Operations that match specific infrastructure paths are skipped, and successful GET requests are suppressed by default unless configured.

## Entity Mutation Interception

The AuditableEntityInterceptor tracks database-level audits before changes are saved. It intercepts SaveChangesAsync and scans the ChangeTracker for entities implementing IAuditable or ISoftDeletable. For created entities, it captures all fields. For modified entities, it performs property diffing, storing only modified fields to save storage. For hard deletions, it captures all original values. For soft-deletions, it intercepts the entity before it is marked as modified by the DbContext, logging a special delete event. It also checks for the AuditLog entity type itself to prevent stack overflow recursion.

## Database Schema & Multi-Provider Indexes

The AuditLog entity is backed by high-performance indexes on Timestamp, UserId, EventType, CorrelationId, TenantId, and composite keys for common queries (Endpoint+Timestamp, EventType+Timestamp, and TenantId+Timestamp). Data types are mapped correctly across SQL Server, PostgreSQL, and Oracle (using bit/boolean/NUMBER(1) and Guid/uuid/RAW(16) respectively) to support native database operations.

## Event Types (35+ Categories)

### Authentication Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### RBAC Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### Two-Factor Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### Session Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### Admin Management Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### Bulk Operation Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### Tenant Events

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## Guardian Protection Events

Guardian events are audit records created when the system BLOCKS a dangerous operation. These are the safety net that prevents catastrophic actions like deleting the last super admin in a tenant.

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
> Guardian events are audit records created when the system BLOCKS a dangerous operation. These are the safety net that prevents catastrophic actions like deleting the last super admin in a tenant.

## AuditService Methods

The IAuditService interface exposes 3 specialized logging methods, capturing request metrics, database-level mutations, and compliance/security logs asynchronously to avoid blocking the request pipeline.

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

## Real-Time Broadcasting

Every audit event is broadcast in real-time via SignalR. Connected clients receive events scoped to their tenant, enabling live audit dashboards and instant security alerts. Events are sent to both the tenant group and a global group (for super admins).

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

## Audit Export

The AuditExportService provides multi-format exports. CSV export uses CsvHelper with quotes around all fields to prevent CSV injection (RFC 4180) and a UTF-8 BOM prefix for Excel. Excel export generates a ClosedXML workbook with three detailed sheets: Executive Summary (dashboard stats/KPIs), Audit Data (with auto-filters, frozen headers, and green/red conditional formatting), and Security Analysis. PDF export uses QuestPDF layout engine, which is marked as Obsolete for large datasets due to memory footprint. To protect resources, all exports are capped to a maximum of 10,000 rows and loaded in-memory before transmission.

## Audit API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Audit logs are retained per-tenant via TenantSettings.AuditRetentionDays. Set to 0 for indefinite retention. A background job automatically purges expired records.

---

## See Also

- [Authentication](../../technical-docs/03-features)
- [Roles & Permissions](../../technical-docs/03-features)

