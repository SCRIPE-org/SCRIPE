# Audit System

> **Source**: `AuditService.cs` (9KB), `RequestLoggingMiddleware.cs` (8KB), `AuditableEntityInterceptor`, `AuditHub`, `AuditController` (5KB)
> **Depth**: Every component in the audit pipeline.

---

## Audit Pipeline

```mermaid
graph LR
    subgraph "Request Level"
        MW[RequestLoggingMiddleware<br/>8KB] --> LOG[AuditLog Entry]
    end
    
    subgraph "Entity Level"
        INT[AuditableEntityInterceptor] --> TRAIL[Audit Trail]
    end
    
    subgraph "Service Level"
        SVC[AuditService<br/>9KB] --> DB[(AuditLog Table)]
    end
    
    subgraph "Real-Time"
        HUB[AuditHub<br/>SignalR] --> CLIENT[Admin Dashboard]
    end
    
    LOG --> SVC
    TRAIL --> SVC
    SVC --> DB
    SVC --> HUB
```

## AuditService (9KB)

The central audit orchestrator. Creates `AuditLog` entries with:
- **Action**: `Create`, `Update`, `Delete`, `Login`, `Logout`, etc.
- **Entity**: Which entity type was affected
- **OldValues** / **NewValues**: JSON diff of changes
- **User**: Who performed the action
- **IP Address** / **User Agent**: Client information
- **Duration**: How long the operation took

## RequestLoggingMiddleware (8KB)

Logs every HTTP request with configurable depth:

```json
{
  "AuditOptions": {
    "LogGetRequests": false  // Set to true for full audit trail including reads
  }
}
```

When `LogGetRequests = false` (default):
- POST, PUT, DELETE, PATCH → logged
- GET → skipped (reduces audit log volume)

## AuditableEntityInterceptor

EF Core `SaveChangesInterceptor` that automatically captures:
- Entity state changes (Added, Modified, Deleted)
- Property-level diffs (old value → new value)
- Soft-delete operations (intercepted before SaveChanges)

## AuditHub (SignalR)

Pushes audit events in real-time to connected admin dashboards:
```csharp
await _hubContext.Clients
    .Group($"tenant_{tenantId}")
    .SendAsync("AuditLogCreated", auditLogEntry);
```

## AuditController (5KB)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/audit` | GET | Paginated audit logs |
| `/api/audit/{id}` | GET | Single audit log detail |
| `/api/audit/export` | GET | Export audit logs (CSV/Excel) |
| `/api/audit/statistics` | GET | Audit statistics (counts by type) |
