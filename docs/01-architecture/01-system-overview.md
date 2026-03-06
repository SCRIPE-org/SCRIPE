# System Overview

> **Source**: `Host/API/Program.cs` (288 lines, 10KB) | `Core.Infrastructure/DependencyInjection.cs` (11KB)
> **Depth**: Planck-Scale — covers every environment variable, conditional branch, and startup decision.

---

## Architecture Topology

NEXORA operates in **three deployment modes** controlled entirely by a single environment variable:

```
┌─────────────────────────────────────────────────────────────────┐
│                    MODULE_NAME Environment Variable               │
├─────────────────────────────────────────────────────────────────┤
│  "" (empty/unset)  →  MONOLITH: All modules loaded               │
│  "Gateway"         →  GATEWAY: YARP proxy only, no modules       │
│  "Identity"        →  MICROSERVICE: Identity module only         │
│  "Inventory"       →  MICROSERVICE: Inventory module only        │
│  "Orders"          →  MICROSERVICE: Orders module only           │
└─────────────────────────────────────────────────────────────────┘
```

### Detection Logic (Program.cs, Lines 58-60)

```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);
```

**Critical Detail**: The comparison uses `StringComparison.OrdinalIgnoreCase`, meaning `"gateway"`, `"GATEWAY"`, and `"Gateway"` all resolve to the same mode.

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Host Layer"
        API["API Host<br/>Program.cs (288 lines)"]
        MW["10 Middleware"]
        CTRL["18 Controllers"]
    end

    subgraph "Application Layer"
        NEXORA["MediatR NEXORA"]
        BH["3 Pipeline Behaviors"]
        VAL["FluentValidation"]
    end

    subgraph "Domain Layer"
        ENT["15 Identity Entities"]
        SPEC["Specifications"]
        EVT["Domain Events"]
    end

    subgraph "Infrastructure Layer"
        DB["BaseDbContext<br/>Multi-Provider"]
        CACHE["Memory + Redis Cache"]
        OUTBOX["Outbox Pattern"]
        LOCK["Distributed Locking"]
        EBUS["Event Bus"]
        BLOB["Blob Storage (4 providers)"]
    end

    API --> MW --> CTRL
    CTRL --> NEXORA --> BH --> VAL
    NEXORA --> ENT
    ENT --> SPEC
    ENT --> EVT
    NEXORA --> DB
    NEXORA --> CACHE
    EVT --> OUTBOX --> EBUS
    DB --> LOCK
```

---

## Monolith vs Microservice: Same Binary, Different Config

### Monolith Mode (Default)

When `MODULE_NAME` is not set, ALL modules register their services:

```csharp
// Program.cs, Lines 74-78
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    mediatRAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}
```

**Key Insight**: The `isMonolith` flag ensures ALL modules load. Each future module (Inventory, Orders, etc.) will follow this exact pattern — a simple `if` guard around `AddXxxModule()`.

### Microservice Mode

When `MODULE_NAME = "Identity"`, only Identity services load. All other module guards fail.

### Gateway Mode

When `MODULE_NAME = "Gateway"`:
- No modules load at all
- YARP reverse proxy activates via `app.UseGatewayConfiguration()`
- The gateway routes requests to individual microservice instances

```mermaid
graph LR
    CLIENT[Client] --> GW[Gateway<br/>MODULE_NAME=Gateway]
    GW -->|/api/identity/*| ID[Identity Service<br/>MODULE_NAME=Identity]
    GW -->|/api/inventory/*| INV[Inventory Service<br/>MODULE_NAME=Inventory]
    GW -->|/api/orders/*| ORD[Orders Service<br/>MODULE_NAME=Orders]
```

---

## Service Registration Order

The order of service registration in `Program.cs` is **architecturally significant**. Changing the order can cause runtime failures.

### Registration Sequence (Lines 38-131)

| Order | Registration | File Size | Purpose |
|-------|-------------|-----------|---------|
| 1 | `AddInfrastructureServices` | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | `AddCorsConfiguration` | 5KB | Dev vs Production CORS policies |
| 3 | `AddRateLimitingConfiguration` | 13KB | DDoS, Per-IP, Login rate limits |
| 4 | `AddSwaggerConfiguration` | 8KB | OpenAPI documentation |
| 5 | `AddNexoraObservability` | 8KB | OpenTelemetry tracing + metrics |
| 6 | `AddCoreInfrastructure` | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | `AddBlobStorage` | 2KB | Local/Azure/S3/MinIO storage |
| 8 | `AddIdentityModule` | Module | Identity-specific services |
| 9 | `AddCoreApplication` | 2KB | MediatR + Behaviors + Domain Events |
| 10 | `AddHealthCheckConfiguration` | 2KB | Health endpoints |
| 11 | `AddBackgroundJobsConfiguration` | 13KB | Multi-provider background jobs (Native, Hangfire, Quartz) |
| 12 | `AddSignalRConfiguration` | 2KB | Real-time hubs |
| 13 | `AddGatewayConfiguration` | 4KB | YARP reverse proxy |
| 14 | `AddResponseCaching` | Built-in | Cache headers support |
| 15 | Response Compression | Inline | Brotli + Gzip |
| 16 | `AuditOptions` | Inline | GET request logging toggle |

### Why Order Matters

1. **`AddCoreInfrastructure` before modules**: Modules depend on `ICurrentUser`, `IApiService`, etc.
2. **`AddCoreApplication` after modules**: MediatR needs module assembly markers collected first.
3. **`AddSignalRConfiguration` last**: Hubs depend on auth services being registered.

---

## Module Registry

After all services are registered, modules self-register with the `ModuleRegistry`:

```csharp
// Program.cs, Lines 136-143
var moduleRegistry = app.Services.GetRequiredService<ModuleRegistry>();
foreach (var registration in app.Services.GetServices<IModuleRegistration>())
{
    registration.Register(moduleRegistry);
}
```

This registry enables runtime introspection of active modules — used by the Dashboard, Health Checks, and the CLI.

---

## Environment Profiles

| Environment | Config File | Features |
|------------|-------------|----------|
| Development | `appsettings.Development.json` | Swagger enabled, verbose logging, UserSecrets |
| Production | `appsettings.json` | HSTS, minimal logging, no Swagger |
| Oracle | `appsettings.Oracle.example.json` | Oracle provider config |
| PostgreSQL | `appsettings.PostgreSQL.example.json` | PostgreSQL provider config |

### Secrets Provider Chain (Lines 28-35)

```
Priority (highest wins):
1. UserSecrets (Development only)
2. Environment Variables (prefix: NEXORA_)
3. appsettings.Secrets.json (optional)
4. appsettings.json (base)
```

```csharp
builder.Configuration
    .AddJsonFile("appsettings.Secrets.json", optional: true, reloadOnChange: true)
    .AddEnvironmentVariables("NEXORA_");

if (builder.Environment.IsDevelopment())
{
    builder.Configuration.AddUserSecrets<Program>(optional: true);
}
```

**Critical Detail**: The `NEXORA_` prefix means only environment variables starting with `NEXORA_` are loaded. For example, `NEXORA_ConnectionStrings__DefaultConnection` overrides the connection string.

---

## Key File References

| File | Size | Lines | Purpose |
|------|------|-------|---------|
| `Host/API/Program.cs` | 10KB | 288 | Application entry point, all wiring |
| `Core.Infrastructure/DependencyInjection.cs` | 11KB | ~300 | Core service registration |
| `Identity.Infrastructure/DependencyInjection.cs` | ~8KB | ~200 | Identity module registration |
| `Core.Application/DependencyInjection.cs` | 2KB | ~60 | MediatR + Behaviors |
| `API/Extensions/GatewayConfiguration.cs` | 4KB | ~100 | YARP proxy setup |
