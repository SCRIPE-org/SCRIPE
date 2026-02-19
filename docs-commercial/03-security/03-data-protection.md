# Data Protection & Compliance

> Multi-layer data protection covering data at rest, in transit, and in processing.

---

## Data Protection Layers

```mermaid
graph LR
    subgraph "At Rest"
        DB[Database<br/>Encryption at rest]
        BLOB[Blob Storage<br/>Encrypted containers]
        CACHE[Redis Cache<br/>TLS + Auth]
    end
    
    subgraph "In Transit"
        TLS[TLS 1.2+<br/>HTTPS enforced]
        HSTS[HSTS 1-year<br/>No HTTP fallback]
        WS[WSS<br/>Encrypted WebSockets]
    end
    
    subgraph "In Processing"
        ENC[ID Encryption<br/>AES-256-CBC]
        PROJ[Field Projection<br/>Role-based filtering]
        REDACT[Log Redaction<br/>Sensitive field masking]
    end
```

## Data at Rest

| Mechanism | Implementation |
|-----------|---------------|
| **Database encryption** | SQL Server TDE, Oracle TDE, PostgreSQL pgcrypto — no application changes needed |
| **Blob storage encryption** | Azure SSE, S3 SSE-S3, MinIO encryption-at-rest |
| **ID encryption** | AES-256-CBC for external-facing entity IDs (prevents enumeration) |
| **Password hashing** | BCrypt with configurable work factor |
| **Token storage** | Refresh tokens hashed before database storage |

## Data in Transit

| Mechanism | Configuration |
|-----------|--------------|
| **HTTPS** | Enforced — all HTTP requests redirect to HTTPS |
| **HSTS** | `max-age=31536000; includeSubDomains` — browsers remember HTTPS for 1 year |
| **TLS version** | 1.2 minimum, 1.3 preferred |
| **WebSocket** | WSS (encrypted) for SignalR hubs |
| **Certificate pinning** | Supported via client configuration |

## Data in Processing

| Mechanism | What It Protects |
|-----------|-----------------|
| **Field projection** | Hides restricted fields (`salary`, `ssn`) based on admin's role |
| **Log redaction** | Strips `password`, `token`, `secret`, `authorization` from structured logs |
| **ID encryption** | Prevents entity enumeration in public-facing URLs |
| **Parameterized queries** | EF Core prevents SQL injection by default |
| **Input sanitization** | HTML sanitizer strips `<script>`, `javascript:`, event handlers from email bodies |

---

## Compliance Alignment

| Standard | NEXORA Capabilities |
|----------|-------------------|
| **SOC 2 Type II** | Immutable audit trails, access controls, encryption at rest/transit, change management |
| **GDPR** | Data isolation (multi-tenancy), right to deletion (recycle bin → purge), consent tracking (extensible), data export |
| **ISO 27001** | Information security management via RBAC, audit logging, incident response (webhook events) |
| **PCI DSS** | Network segmentation (tenant isolation), encryption, access logging, secure coding practices |
| **HIPAA** | Access controls, audit trails, data encryption, minimum necessary (field projection) |

> **Note**: NEXORA provides the **technical controls** for compliance. Organizational policies, procedures, and external audits are required to achieve formal certification.

---

## Audit Trail for Compliance

Every action is recorded with immutable audit entries:

| Audit Field | Purpose | Compliance Requirement |
|-------------|---------|----------------------|
| **Who** (Admin ID, Name) | Attribution | SOC 2, ISO 27001 |
| **What** (Action, Endpoint) | Activity tracking | All standards |
| **When** (UTC timestamp) | Timeline reconstruction | All standards |
| **Where** (IP address, User Agent) | Source identification | PCI DSS, SOC 2 |
| **Before/After** (Entity snapshots) | Change tracking | GDPR, SOC 2 |
| **Result** (Status code) | Success/failure tracking | SOC 2 |

## Data Retention

| Data Type | Default Retention | Configurable |
|-----------|------------------|-------------|
| Audit logs | 90 days | Yes — per tenant |
| Soft-deleted entities | 30 days before auto-purge | Yes — per tenant |
| Sent email logs | 365 days | Yes |
| Download sessions | 1 hour | Yes |
| Replay nonces | 10 minutes | Fixed (security) |
| Refresh tokens | 7 days | Yes |
