# Audit & Compliance

> Comprehensive, immutable audit trail capturing every API request with before/after entity snapshots.

---

## What Gets Audited

```mermaid
graph TB
    subgraph "Automatic Auditing"
        REQ[Every API Request<br/>RequestLoggingMiddleware]
        ENTITY[Entity Changes<br/>AuditableEntityInterceptor]
        AUTH[Auth Events<br/>Login, Logout, OTP]
        SECURITY[Security Events<br/>CSRF failures, replay attempts]
    end
    
    subgraph "Audit Storage"
        DB[(AuditLog Table)]
        HUB[AuditHub<br/>Real-time streaming]
    end
    
    REQ --> DB
    ENTITY --> DB
    AUTH --> DB
    SECURITY --> DB
    DB --> HUB
```

## Audit Log Fields

| Field | Type | Example |
|-------|------|---------|
| **Id** | GUID | `550e8400-...` |
| **AdminId** | GUID | Who performed the action |
| **AdminName** | String | Human-readable name |
| **Action** | String | `POST /api/admins` |
| **EntityType** | String | `Admin`, `Role`, `Tenant` |
| **EntityId** | String | Affected entity ID |
| **OldValues** | JSON | Entity state before change |
| **NewValues** | JSON | Entity state after change |
| **IPAddress** | String | `192.168.1.100` |
| **UserAgent** | String | `Mozilla/5.0...` |
| **Timestamp** | DateTime | `2024-01-15T10:30:00Z` |
| **StatusCode** | Int | `201` (Created) |
| **Duration** | Int | `45` (milliseconds) |
| **TenantId** | GUID | Tenant context |

## Real-Time Audit Streaming

```mermaid
sequenceDiagram
    participant Admin as Admin (Browser)
    participant API as API Server
    participant Hub as AuditHub (WebSocket)
    participant Monitor as Monitoring Dashboard

    Admin->>API: POST /api/admins (create admin)
    API->>API: Create admin + write AuditLog
    API->>Hub: Broadcast AuditEntry
    Hub->>Monitor: Real-time audit event
    API-->>Admin: 201 Created
```

Security teams can monitor all system activity in real-time via the AuditHub WebSocket connection.

## Query & Export

| Feature | Endpoint | Description |
|---------|----------|-------------|
| **List logs** | `GET /api/audit` | Paginated, filterable by date, admin, action, entity |
| **Detail** | `GET /api/audit/{id}` | Full audit entry with before/after snapshots |
| **Statistics** | `GET /api/audit/statistics` | Counts by action type, time period, admin |
| **Export** | `GET /api/audit/export` | CSV/Excel download for compliance reporting |

## Recycle Bin Integration

Soft-deleted entities are recoverable:

| Action | Result | Reversible? |
|--------|--------|------------|
| **Delete** | `IsDeleted = true` | ✅ Yes — restore via Recycle Bin |
| **Restore** | `IsDeleted = false` | ✅ Yes — delete again |
| **Purge** | Hard `DELETE FROM` | ❌ No — permanently removed |

Cascade restore automatically recovers tenant children (admins, users, roles) when a parent tenant is restored.

## Compliance Alignment

| Standard | Audit Capability |
|----------|-----------------|
| **SOC 2** | Complete activity logging, access controls, change tracking |
| **GDPR** | Data access logs, deletion records, consent tracking |
| **ISO 27001** | Information security event logging, incident detection |
| **PCI DSS** | Cardholder data access logging, network monitoring |
| **HIPAA** | PHI access audit trail, minimum necessary verification |
