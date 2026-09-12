# Système d'Audit

Pipeline multi-sources, mappages change tracker, index de base de données, SignalR en temps réel et export CSV/Excel/PDF.

SCRIPE capture chaque action significative dans le journal d'audit via un pipeline découplé de requêtes et de base de données, intégrant les journaux HTTP, le suivi des mutations EF Core et le logging de sécurité. Tous les événements sont diffusés en temps réel via SignalR vers les groupes de locataires.

## Architecture d'Audit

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

L'audit des requêtes HTTP est géré par le RequestLoggingMiddleware. Il capture le contexte de la requête (méthode HTTP, chemin, adresse IP distante, User-Agent, revendications de l'utilisateur et Correlation ID) de manière synchrone sur le thread de requête avant que l'HttpContext ne soit recyclé, puis appelle l'AuditService de manière asynchrone dans une tâche de fond (Task.Run) pour éviter de bloquer les requêtes. Les chemins d'infrastructure sont ignorés et les requêtes GET réussies sont supprimées par défaut.

## Interception des mutations d'entités

L'AuditableEntityInterceptor suit les modifications au niveau de la base de données avant leur enregistrement. Il intercepe SaveChangesAsync et scannt den ChangeTracker pour les entités implémentant IAuditable ou ISoftDeletable. Pour les créations, il capture tous les champs. Pour les modifications, il effectue un différentiel et ne stocke que les colonnes modifiées afin d'économiser l'espace. Pour les suppressions physiques, il capture les valeurs originales. Pour les suppressions logiques (Soft Delete), il intercepte l'entité avant sa modification par le DbContext et crée un événement de suppression dédié. Il ignore également le type AuditLog lui-même pour éviter une récursion infinie.

## Schéma de base de données et index multi-fournisseurs

L'entité AuditLog s'appuie sur des index performants sur Timestamp, UserId, EventType, CorrelationId, TenantId, ainsi que des index composites (Endpoint+Timestamp, EventType+Timestamp, TenantId+Timestamp). Les types de données sont mappés correctement pour SQL Server, PostgreSQL et Oracle (en utilisant bit/boolean/NUMBER(1) et Guid/uuid/RAW(16)) pour des performances optimales.

## Types d'Événements (Plus de 35 Catégories)

### Événements d'Authentification

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### Événements RBAC

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### Événements 2FA

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### Événements de Session

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### Événements de Gestion des Admins

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### Événements d'Opérations en Lot (Bulk)

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### Événements des Locataires

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## Événements de Protection Guardian

Les événements Guardian sont des journaux de sécurité créés lorsque le système BLOQUE une opération dangereuse.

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
> Les événements Guardian sont des journaux de sécurité créés lorsque le système BLOQUE une opération dangereuse.

## Méthodes de AuditService

L'interface IAuditService expose 3 méthodes de journalisation asynchrones qui capturent les métriques de requête, les mutations en base de données et les journaux de sécurité sans bloquer la requête principale.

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

## Diffusion en Temps Réel (SignalR)

Chaque événement d'audit est diffusé en temps réel via SignalR aux clients connectés regroupés par leur locataire. Les événements sont diffusés à la fois au groupe du locataire et à un groupe global pour les super-administrateurs.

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

## Exportation d'Audit

L'AuditExportService fournit des exports multi-formats. L'export CSV utilise CsvHelper en forçant les guillemets (RFC 4180) pour éviter l'injection CSV, avec un préambule UTF-8 BOM pour Excel. L'export Excel génère un classeur ClosedXML avec trois onglets : Executive Summary (statistiques/KPI), Audit Data (avec filtres automatiques, en-têtes figés et mise en forme conditionnelle vert/rouge) et Security Analysis. L'export PDF utilise le moteur QuestPDF, marqué comme obsolète pour les grands jeux de données en raison de sa consommation mémoire. Pour protéger les ressources, les exports sont limités à 10 000 lignes et chargés entièrement en mémoire avant l'envoi.

## Endpoints API d'Audit

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Les journaux d'audit sont conservés selon TenantSettings.AuditRetentionDays. Un travail en arrière-plan purge les anciens enregistrements.

---

## See Also

- [Authentification](../../technical-docs/03-features)
- [Rôles et Permissions (RBAC)](../../technical-docs/03-features)

