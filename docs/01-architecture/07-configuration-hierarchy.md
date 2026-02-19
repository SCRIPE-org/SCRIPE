# Configuration Hierarchy

> **Source**: `Program.cs` Lines 28-35 | `appsettings.json` (6KB) | `appsettings.Development.json` (866B)
> **Depth**: Every configuration source, priority order, and override mechanism.

---

## Configuration Priority Chain

```mermaid
graph TB
    US["1. UserSecrets<br/>(Dev only)<br/>HIGHEST PRIORITY"]
    ENV["2. Environment Variables<br/>(prefix: NEXORA_)"]
    SEC["3. appsettings.Secrets.json<br/>(gitignored)"]
    BASE["4. appsettings.json<br/>(base config)<br/>LOWEST PRIORITY"]

    US --> ENV --> SEC --> BASE
    
    style US fill:#ff6b6b,color:#fff
    style ENV fill:#f9ca24,color:#333
    style SEC fill:#45b7d1,color:#fff
    style BASE fill:#4ecdc4,color:#fff
```

### Override Example

If `ConnectionStrings:DefaultConnection` is set in all four sources:
1. ✅ UserSecrets value wins (Development)
2. ✅ `NEXORA_ConnectionStrings__DefaultConnection` env var wins (Production)
3. ⬜ `appsettings.Secrets.json` value (ignored if higher priority exists)
4. ⬜ `appsettings.json` value (base fallback)

---

## Configuration Sources

### Source 1: `appsettings.json` (Base — 6KB)

Contains all default configuration. This is the **only** config file committed to source control.

Key sections:
```json
{
  "ConnectionStrings": { "DefaultConnection": "..." },
  "DatabaseOptions": { "Provider": "SqlServer" },
  "JwtSettings": { "SecretKey": "...", "Issuer": "...", "Audience": "..." },
  "CorsSettings": { "AllowedOrigins": ["..."] },
  "RateLimitingOptions": { "GlobalLimit": 100 },
  "TenantLogoSettings": { "StoragePath": "...", "RequestPath": "..." },
  "AdminImageSettings": { "StoragePath": "...", "RequestPath": "..." },
  "AuditOptions": { "LogGetRequests": false },
  "ObservabilityOptions": { "EnableTracing": true },
  "DistributedLock": { "Provider": "InMemory" },
  "BlobStorage": { "Provider": "Local" }
}
```

### Source 2: `appsettings.Secrets.json` (Gitignored)

For local development secrets that shouldn't be committed:
```json
{
  "ConnectionStrings": { "DefaultConnection": "Server=.;Database=NEXORA;..." },
  "JwtSettings": { "SecretKey": "my-local-secret-key-256-bits" },
  "SmtpSettings": { "Password": "my-email-password" }
}
```

### Source 3: Environment Variables (Production)

Used in Docker/K8s deployments. The `NEXORA_` prefix ensures only NEXORA-specific variables are loaded:
```bash
NEXORA_ConnectionStrings__DefaultConnection="Server=prod-db;..."
NEXORA_JwtSettings__SecretKey="prod-secret-key"
NEXORA_DatabaseOptions__Provider="PostgreSql"
NEXORA_MODULE_NAME="Identity"
```

**Note**: Double underscore `__` maps to `:` in the configuration hierarchy.

### Source 4: UserSecrets (Development Only)

Managed via `dotnet user-secrets`:
```bash
dotnet user-secrets set "JwtSettings:SecretKey" "dev-secret-key"
```

---

## Database Provider Profiles

NEXORA supports three database providers, each with example configuration:

| Provider | Config File | Key Setting |
|----------|-------------|-------------|
| SQL Server | `appsettings.json` (default) | `"Provider": "SqlServer"` |
| Oracle | `appsettings.Oracle.example.json` | `"Provider": "Oracle"` |
| PostgreSQL | `appsettings.PostgreSQL.example.json` | `"Provider": "PostgreSql"` |

### Switching Providers

1. Set `DatabaseOptions.Provider` in configuration
2. The `BaseDbContext.DetectProvider()` method reads this at runtime
3. Provider-specific conventions are automatically applied

---

## Feature-Toggle Configuration

| Setting | Type | Default | Purpose |
|---------|------|---------|---------|
| `AuditOptions.LogGetRequests` | `bool` | `false` | Log GET requests in audit trail |
| `ObservabilityOptions.EnableTracing` | `bool` | `true` | OpenTelemetry tracing |
| `DistributedLock.Provider` | `string` | `"InMemory"` | Lock implementation |
| `BlobStorage.Provider` | `string` | `"Local"` | Storage backend |
| `RateLimitingOptions.Enabled` | `bool` | `true` | Rate limiting on/off |
