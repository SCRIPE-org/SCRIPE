# Phase 20: Enterprise Security Suite — Detailed Design

> **Goal**: Build comprehensive enterprise security covering encryption, network controls, session management, API keys, audit trail, and security dashboard.
> **Dependency**: Independent — can parallel with Phases 17-19
> **Size**: XL

---

## 1. Overview — Eight Security Engines

| Engine | Purpose |
|---|---|
| **PII Field Encryption** | AES-256-GCM encryption for sensitive fields at rest |
| **IP Allowlist & Geo-Blocking** | Network-level access control per tenant |
| **Session Management** | Concurrent session limits, device tracking, remote termination |
| **API Key Management** | Scoped API keys for programmatic access |
| **Enhanced Audit Trail** | Immutable, hash-chained audit log with field-level changes |
| **Security Dashboard** | Real-time threat indicators, anomaly detection |
| **Compliance Exports** | SOC 2 / ISO 27001 evidence bundles |
| **Security Alerts** | Configurable alert rules with auto-response |

---

## 2. Backend Architecture

### 2.1 Module Structure

```
src/Modules/Security/
├── Security.Domain/
│   ├── Entities/
│   │   ├── EncryptionKeyRecord.cs        # Per-tenant encryption key metadata
│   │   ├── IpAllowlistRule.cs            # IP/CIDR allowlist entry
│   │   ├── GeoBlockRule.cs               # Country/region block rule
│   │   ├── UserSession.cs                # Active user session record
│   │   ├── SessionDevice.cs              # Device fingerprint for session
│   │   ├── ApiKeyRecord.cs               # Scoped API key
│   │   ├── ApiKeyScope.cs                # Permission scope for API key
│   │   ├── AuditLogEntry.cs              # Immutable audit log entry
│   │   ├── AuditFieldChange.cs           # Field-level change (old→new)
│   │   ├── SecurityAlertRule.cs           # Configurable alert trigger
│   │   ├── SecurityAlert.cs              # Triggered alert instance
│   │   ├── SecurityEvent.cs              # Raw security event (login, access, etc.)
│   │   ├── ComplianceExport.cs           # Generated compliance report
│   │   └── ThreatIndicator.cs            # Anomaly detection result
│   ├── Enums/
│   │   ├── EncryptionAlgorithm.cs        # AES256GCM (only option, but extensible)
│   │   ├── KeyStatus.cs                  # Active, Rotating, Retired
│   │   ├── IpRuleType.cs                 # Allow, Deny
│   │   ├── GeoBlockAction.cs             # Block, AllowWithMfa, LogOnly
│   │   ├── SessionTerminationReason.cs    # ManualLogout, AdminTerminated, Expired, ConcurrentLimitExceeded
│   │   ├── ApiKeyStatus.cs               # Active, Expired, Revoked
│   │   ├── SecurityEventType.cs           # LoginSuccess, LoginFailed, PasswordChanged, PermissionElevation, SuspiciousActivity, ApiKeyUsed, SessionCreated, SessionTerminated, IpBlocked, GeoBlocked
│   │   ├── AlertSeverity.cs              # Info, Low, Medium, High, Critical
│   │   ├── ThreatType.cs                 # BruteForce, ImpossibleTravel, UnusualAccess, PrivilegeEscalation, DataExfiltration
│   │   └── ComplianceStandard.cs         # SOC2, ISO27001, GDPR, HIPAA
│   ├── Events/
│   │   ├── SecurityEventRaisedEvent.cs
│   │   ├── KeyRotationStartedEvent.cs
│   │   ├── KeyRotationCompletedEvent.cs
│   │   ├── SessionTerminatedEvent.cs
│   │   └── SecurityAlertTriggeredEvent.cs
│   └── Interfaces/
│       ├── IEncryptionKeyRepository.cs
│       ├── IIpAllowlistRepository.cs
│       ├── IUserSessionRepository.cs
│       ├── IApiKeyRepository.cs
│       ├── IAuditLogRepository.cs
│       ├── ISecurityAlertRepository.cs
│       ├── IFieldEncryptor.cs            # Encrypt/decrypt individual fields
│       ├── IGeoIpService.cs              # IP → country/region lookup
│       ├── ISessionManager.cs            # Session lifecycle
│       └── IAnomalyDetector.cs           # Threat detection logic
```

### 2.2 PII Field Encryption

```csharp
// Core abstraction (in Core.Application)
public interface IFieldEncryptor
{
    string Encrypt(string plainText, Guid tenantId);
    string Decrypt(string cipherText, Guid tenantId);
    Task RotateKeyAsync(Guid tenantId, CancellationToken ct);
}

// Implementation uses AES-256-GCM
// Per-tenant key stored in EncryptionKeyRecord (encrypted by master key)
// Dual-key rotation: old key decrypts, new key encrypts during rotation window
```

**EF Core Integration** via Value Converter:
```csharp
// In entity configuration:
builder.Property(x => x.Email)
    .HasConversion(new EncryptedStringConverter(encryptor, tenantId))
    .HasMaxLength(512); // Encrypted values are longer

// The converter automatically encrypts on write, decrypts on read
// Searchable encrypted fields use deterministic encryption (same input → same output)
// Non-searchable fields use randomized encryption (more secure)
```

**Key Rotation** (zero-downtime):
```
1. Generate new key (status: Rotating)
2. Background job re-encrypts all fields with new key
3. During rotation: old key decrypts, new key encrypts
4. Completion: old key retired, new key active
5. Progress tracking: X/Y fields re-encrypted
```

### 2.3 IP Allowlist & Geo-Blocking

```csharp
public class IpAllowlistRule : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string CidrRange { get; set; }       // "192.168.1.0/24" or single IP "10.0.0.1/32"
    public string? Label { get; set; }           // "Office Network", "VPN"
    public IpRuleType RuleType { get; set; }     // Allow or Deny
    public bool IsActive { get; set; } = true;
    public DateTime? ExpiresAt { get; set; }     // Temporary rules
}

public class GeoBlockRule : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string CountryCode { get; set; }      // ISO 3166-1 alpha-2: "CN", "RU"
    public string? RegionCode { get; set; }      // Optional sub-region
    public GeoBlockAction Action { get; set; }   // Block, AllowWithMfa, LogOnly
    public bool IsActive { get; set; } = true;
}
```

**Middleware pipeline:**
```
Request → Extract IP → Check IP Allowlist
                            ↓ Denied
                        Return 403
                            ↓ Allowed
                      GeoIP Lookup (MaxMind GeoIP2)
                            ↓
                      Check Geo-Block Rules
                            ↓ Blocked
                        Return 403 + log
                            ↓ Allowed
                      Continue pipeline
```

### 2.4 Session Management

```csharp
public class UserSession : AuditableEntity
{
    public Guid TenantId { get; set; }
    public Guid UserId { get; set; }
    public string SessionToken { get; set; }      // Unique session identifier
    public string IpAddress { get; set; }
    public string UserAgent { get; set; }
    public string? DeviceFingerprint { get; set; }
    public string? GeoLocation { get; set; }      // "Cairo, Egypt"
    public DateTime CreatedAt { get; set; }
    public DateTime LastActivityAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsActive { get; set; } = true;
    public SessionTerminationReason? TerminationReason { get; set; }
}
```

**Concurrent session enforcement:**
```
User logs in → Check concurrent session count
                    ↓
              Count < MaxConcurrentSessions (feature-gated)
                    ↓ YES
              Create session, continue
                    ↓ NO
              Terminate oldest session OR reject login (configurable)
```

### 2.5 API Key Management

```csharp
public class ApiKeyRecord : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; }             // "CI/CD Pipeline", "Mobile App"
    public string KeyHash { get; set; }          // SHA-256 hash (never store plaintext)
    public string KeyPrefix { get; set; }        // First 8 chars for identification: "nxk_abc1"
    public ApiKeyStatus Status { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public DateTime? LastUsedAt { get; set; }
    public long UsageCount { get; set; }
    public string? AllowedIps { get; set; }      // Optional IP restriction

    public virtual ICollection<ApiKeyScope> Scopes { get; set; } = [];
}

public class ApiKeyScope : AuditableEntity
{
    public Guid ApiKeyId { get; set; }
    public string Permission { get; set; }       // "admins.view", "reports.export"
}
```

**Key format**: `nxk_<random32chars>` — shown once at creation, then only hash stored.

### 2.6 Enhanced Audit Trail

```csharp
public class AuditLogEntry : BaseEntity  // NOT AuditableEntity — no soft delete!
{
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }
    public string Action { get; set; }           // "Create", "Update", "Delete", "Login", "Export"
    public string EntityType { get; set; }       // "Admin", "Invoice", "Workflow"
    public Guid? EntityId { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public DateTime Timestamp { get; set; }
    public string? PreviousHash { get; set; }    // Hash of previous entry (chain)
    public string Hash { get; set; }             // SHA-256 hash of this entry
    public string? MetadataJson { get; set; }

    public virtual ICollection<AuditFieldChange> FieldChanges { get; set; } = [];
}

public class AuditFieldChange
{
    public Guid AuditLogEntryId { get; set; }
    public string FieldName { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
}
```

**Hash chain** ensures tamper detection:
```
Entry1.Hash = SHA256(Entry1.Data)
Entry2.Hash = SHA256(Entry1.Hash + Entry2.Data)
Entry3.Hash = SHA256(Entry2.Hash + Entry3.Data)
```
If any entry is modified, all subsequent hashes break → tampering detected.

### 2.7 Security Dashboard Data

```csharp
// Aggregated security metrics for the dashboard
public record SecurityDashboardData
{
    public int ActiveSessions { get; init; }
    public int FailedLoginsLast24h { get; init; }
    public int BlockedIpsLast24h { get; init; }
    public int GeoBlockedLast24h { get; init; }
    public int ActiveApiKeys { get; init; }
    public int ActiveAlerts { get; init; }
    public IReadOnlyList<ThreatIndicator> Threats { get; init; }
    public IReadOnlyList<LoginHeatmapEntry> LoginHeatmap { get; init; }
    public IReadOnlyList<GeoAccessEntry> GeoAccess { get; init; }
    public DateTime? LastKeyRotation { get; init; }
    public double SecurityScore { get; init; }  // 0-100 overall security posture
}
```

---

## 3. Frontend Architecture

### 3.1 Frontend Module

```
src/modules/security/
├── index.ts
├── di.ts
└── src/
    ├── domain/entities/
    ├── domain/interfaces/
    ├── data/ (services, repositories, mappers, models)
    └── presentation/
        ├── viewmodels/
        │   ├── useSecurityDashboardViewModel.ts
        │   ├── useIpAllowlistViewModel.ts
        │   ├── useGeoBlockingViewModel.ts
        │   ├── useSessionManagementViewModel.ts
        │   ├── useApiKeyViewModel.ts
        │   ├── useAuditLogViewModel.ts
        │   ├── useEncryptionViewModel.ts
        │   ├── useSecurityAlertViewModel.ts
        │   └── useComplianceExportViewModel.ts
        ├── views/
        │   ├── SecurityDashboardView.tsx          # Main security overview
        │   ├── IpAllowlistView.tsx                # CIDR rules management
        │   ├── GeoBlockingView.tsx                # Country blocking with map
        │   ├── SessionManagementView.tsx           # Active sessions grid
        │   ├── ApiKeyManagementView.tsx            # API key CRUD
        │   ├── AuditLogView.tsx                    # Searchable audit trail
        │   ├── EncryptionManagementView.tsx        # Key rotation, encrypted fields
        │   ├── SecurityAlertsView.tsx              # Alert rules + triggered alerts
        │   └── ComplianceExportView.tsx            # Generate compliance bundles
        └── components/
            ├── SecurityScoreGauge.tsx
            ├── LoginHeatmap.tsx
            ├── ThreatIndicatorCard.tsx
            ├── GeoAccessMap.tsx
            ├── SessionCard.tsx
            ├── ApiKeyCreateDialog.tsx
            ├── KeyRotationProgress.tsx
            ├── AuditTimelineEntry.tsx
            ├── AlertRuleBuilder.tsx
            └── ComplianceChecklistCard.tsx
```

---

## 4. Sub-Phases

### Phase 20A: Security Domain & Infrastructure
- All domain entities, enums, events, interfaces
- SecurityDbContext, configurations, repositories
- Migrations
- **Verify**: `nexora build backend`

### Phase 20B: PII Field Encryption
- `IFieldEncryptor` implementation (AES-256-GCM)
- Per-tenant key management
- EF Core value converter for transparent encryption
- Key rotation with dual-key transition
- Background job for bulk re-encryption
- **Verify**: Encrypt/decrypt round-trip tests

### Phase 20C: Network Controls (IP + Geo)
- IP allowlist CRUD + middleware
- GeoIP integration (MaxMind GeoIP2)
- Geo-blocking rules + middleware
- Super admin bypass
- **Verify**: Blocked requests return 403

### Phase 20D: Sessions & API Keys
- Session creation/tracking middleware
- Concurrent session enforcement
- Remote session termination
- API key CRUD with scoped permissions
- API key authentication middleware
- **Verify**: Session limits enforced, API keys work

### Phase 20E: Audit Trail & Compliance
- Immutable audit log with hash chain
- Field-level change tracking
- Retention policy enforcement (background job)
- Compliance export generation (PDF/Excel bundles)
- **Verify**: Hash chain integrity validation test

### Phase 20F: Frontend Security Suite
- Security dashboard (gauges, heatmaps, threat cards)
- IP allowlist / geo-blocking management UIs
- Session management (terminate, view devices)
- API key management (create, revoke, scopes)
- Audit log viewer (searchable, filterable)
- Encryption management (key rotation, status)
- Security alerts configuration
- Compliance export generator
- **Verify**: `nexora build frontend`

---

## 5. Permissions

```
Security.Dashboard.View
Security.IpAllowlist.View
Security.IpAllowlist.Manage
Security.GeoBlocking.View
Security.GeoBlocking.Manage
Security.Sessions.View
Security.Sessions.Terminate
Security.ApiKeys.View
Security.ApiKeys.Create
Security.ApiKeys.Revoke
Security.AuditLog.View
Security.AuditLog.Export
Security.Encryption.View
Security.Encryption.ManageKeys
Security.Encryption.RotateKeys
Security.Alerts.View
Security.Alerts.Configure
Security.Compliance.View
Security.Compliance.Export
```

---

> **This is Part 7 of 8. Proceed to Part 8 (Phases 21-22: Integration Hub & Platform Polish) next.**
