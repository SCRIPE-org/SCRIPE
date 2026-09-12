# Audit-System

Multi-Quellen-Pipeline, Change-Tracker-Mappings, Datenbank-Indizes, Echtzeit-SignalR und CSV/Excel/PDF-Export.

SCRIPE erfasst jede wichtige Aktion im Audit-Log über eine entkoppelte Anfrage- und Datenbank-Pipeline, die HTTP-Anforderungsprotokollierung, EF Core Entitätsänderungsverfolgung und direkte Sicherheitsereignisse umfasst. Alle Ereignisse werden in Echtzeit via SignalR an mandantenspezifische Gruppen übertragen.

## Audit-Architektur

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

Die HTTP-Anforderungsprotokollierung wird von der RequestLoggingMiddleware verarbeitet. Sie erfasst den Anforderungskontext (HTTP-Methode, Pfad, Remote-IP, User-Agent, Benutzer-Claims und Correlation-ID) synchron auf dem Anforderungsthread, bevor HttpContext recycelt wird, und ruft dann den AuditService asynchron in einem Hintergrundtask (Task.Run) auf, um das Blockieren von Anforderungen zu verhindern. Infrastrukturpfamden werden übersprungen und erfolgreiche GET-Anforderungen standardmäßig unterdrückt.

## Abfangen von Entitätsänderungen

Der AuditableEntityInterceptor verfolgt Änderungen auf Datenbankebene, bevor diese gespeichert werden. Er fängt SaveChangesAsync ab und scannt den ChangeTracker nach Entitäten, die IAuditable oder ISoftDeletable implementieren. Bei neu erstellten Entitäten werden alle Felder erfasst. Bei geänderten Entitäten wird ein Eigenschaftsvergleich durchgeführt, sodass nur geänderte Felder gespeichert werden. Bei physischen Löschungen werden alle Originalwerte erfasst. Bei logischen Löschungen (Soft Delete) wird die Entität abgefangen, bevor sie durch den DbContext als geändert markiert wird. Zudem wird der Typ AuditLog selbst übersprungen, um Stack-Overflow-Rekursionen zu verhindern.

## Datenbankschema & Multi-Provider-Indizes

Die Entität AuditLog wird durch leistungsstarke Indizes auf Timestamp, UserId, EventType, CorrelationId, TenantId sowie zusammengesetzte Indizes für häufige Abfragen (Endpoint+Timestamp, EventType+Timestamp, TenantId+Timestamp) unterstützt. Datentypen werden für SQL Server, PostgreSQL und Oracle korrekt gemappt (z. B. bit/boolean/NUMBER(1) und Guid/uuid/RAW(16)), um native Datenbankoperationen optimal zu unterstützen.

## Ereignistypen (35+ Kategorien)

### Authentifizierungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### RBAC-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### Zwei-Faktor-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### Sitzungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### Admin-Verwaltungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### Bulk-Operationen-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### Mandantenereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## Guardian-Schutzereignisse

Protokollierte Blockaden gefährlicher Operationen.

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
> Protokollierte Blockaden gefährlicher Operationen.

## AuditService-Methoden

Das IAuditService-Interface bietet 3 spezialisierte asynchrone Protokollierungsmethoden für Anforderungsmetriken, Datenbankmutationen und Compliance-Logs, ohne die Pipeline zu blockieren.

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

## Echtzeit-Übertragung (Broadcasting)

Audit-Ereignisse werden in Echtzeit via SignalR an mandantenspezifische Gruppen übertragen. Die Übertragung erfolgt sowohl an die Mandantengruppe als auch an eine globale Gruppe für Super-Admins.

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

## Audit-Export

Der AuditExportService bietet Exporte in mehreren Formaten. Der CSV-Export nutzt CsvHelper mit erzwungenen Anführungszeichen (RFC 4180) zur Vermeidung von CSV-Injektionen und fügt ein UTF-8-BOM für Excel hinzu. Der Excel-Export generiert eine ClosedXML-Arbeitsmappe mit drei Tabellenblättern: Executive Summary (KPIs und Statistiken), Audit Data (mit Auto-Filtern, fixierten Kopfzeilen und bedingter Formatierung in Grün/Rot) sowie Security Analysis. Der PDF-Export basiert auf QuestPDF und ist für große Datenmengen als veraltet (Obsolete) markiert. Zum Schutz der Systemressourcen sind alle Exporte auf 10.000 Zeilen begrenzt und werden vor der Übertragung vollständig im Arbeitsspeicher gepuffert.

## Audit-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Die Aufbewahrungsfrist ist pro Mandant konfigurierbar.

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)

