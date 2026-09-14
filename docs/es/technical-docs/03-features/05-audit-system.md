# Sistema de Auditoría

Pipeline de múltiples fuentes, mapeos de rastreadores de cambios, índices de base de datos, SignalR en tiempo real y exportación en CSV/Excel/PDF.

SCRIPE captura cada acción significativa en el registro de auditoría a través de un pipeline desacoplado de solicitudes y bases de datos, que incluye registro de solicitudes HTTP, seguimiento de mutaciones de EF Core y registro de seguridad. Todos los eventos se transmiten en tiempo real a los clientes conectados por SignalR a grupos con ámbito de inquilino.

## Arquitectura de Auditoría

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

La auditoría de solicitudes HTTP es manejada por el RequestLoggingMiddleware. Captura el contexto de la solicitud (método HTTP, ruta, IP remota, User-Agent, reclamos de usuario e ID de correlación) de forma síncrona en el hilo de solicitud antes de que se recicle el HttpContext, y luego invoca el AuditService de forma asíncrona en una tarea en segundo plano Task.Run para evitar bloquear solicitudes. Se omiten las rutas de infraestructura y se suprimen las solicitudes GET exitosas por defecto a menos que se configure lo contrario.

## Interceptación de mutaciones de entidades

El AuditableEntityInterceptor rastrea los cambios a nivel de base de datos antes de que se guarden. Intercepta SaveChangesAsync y escanea el ChangeTracker en busca de entidades que implementen IAuditable o ISoftDeletable. Para las creaciones, captura todos los campos. Para las modificaciones, realiza un diff de propiedades, guardando solo los campos modificados. Para eliminaciones físicas, captura todos los valores originales. Para eliminaciones lógicas (Soft Delete), intercepta la entidad antes de que sea modificada por el DbContext y registra un evento de eliminación especial. También ignora la entidad AuditLog en sí para evitar recursividad infinita.

## Esquema de base de datos e índices de múltiples proveedores

La entidad AuditLog está respaldada por índices de alto rendimiento en Timestamp, UserId, EventType, CorrelationId, TenantId y claves compuestas para consultas comunes (Endpoint+Timestamp, EventType+Timestamp y TenantId+Timestamp). Los tipos de datos se asignan correctamente en SQL Server, PostgreSQL y Oracle (usando bit/boolean/NUMBER(1) y Guid/uuid/RAW(16) respectivamente).

## Tipos de Eventos (Más de 35 Categorías)

### Eventos de Autenticación

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### Eventos RBAC

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### Eventos 2FA

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### Eventos de Sesión

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### Eventos de Gestión de Admins

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### Eventos de Operaciones en Lote (Bulk)

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### Eventos de Inquilinos

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## Eventos de Protección Guardian

Los eventos Guardian son registros creados cuando el sistema BLOQUEA una operación peligrosa, como borrar al último super administrador.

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
> Los eventos Guardian son registros creados cuando el sistema BLOQUEA una operación peligrosa, como borrar al último super administrador.

## Métodos del AuditService

La interfaz IAuditService expone 3 métodos de registro especializados que recopilan métricas de solicitudes, mutaciones a nivel de base de datos y registros de seguridad de forma asíncrona para evitar bloquear el pipeline.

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

## Transmisión en Tiempo Real (SignalR)

Cada evento de auditoría se transmite en tiempo real a los clientes conectados agrupados por su inquilino, habilitando dashboards en vivo. Los eventos se envían tanto al grupo del inquilino como a un grupo global para superadministradores.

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

## Exportación de Auditoría

El AuditExportService proporciona exportaciones multiformato. La exportación CSV utiliza CsvHelper con comillas forzadas alrededor de todos los campos para evitar la inyección de CSV (RFC 4180) y un prefijo UTF-8 BOM para Excel. La exportación a Excel genera un libro de ClosedXML con tres hojas detalladas: Executive Summary (KPI y estadísticas), Audit Data (con filtros automáticos, cabeceras congeladas y formato condicional verde/rojo) y Security Analysis. La exportación PDF utiliza el motor de QuestPDF, el cual está marcado como Obsoleto para grandes conjuntos de datos debido al consumo de memoria. Para proteger los recursos, todas las exportaciones están limitadas a un máximo de 10,000 filas y se cargan en memoria antes de la transmisión.

## Endpoints de Auditoría

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Los registros se retienen por inquilino. Un proceso en segundo plano de Hangfire los purga automáticamente según la configuración.

---

## See Also

- [Autenticación](../../technical-docs/03-features)
- [Roles y Permisos (RBAC)](../../technical-docs/03-features)

