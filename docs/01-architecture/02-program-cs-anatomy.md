# Program.cs Anatomy — Line-by-Line Walkthrough

> **Source**: `Host/API/Program.cs` — 288 lines, 10,450 bytes
> **Depth**: Every line explained. This is the most critical file in the entire backend.

---

## Overview

`Program.cs` is the **single entry point** for the entire NEXORA backend. It orchestrates:
1. **Builder Phase** (Lines 1-132): Service registration — dependency injection configuration
2. **App Phase** (Lines 133-287): Middleware pipeline — HTTP request processing order

Both phases are **order-sensitive**. Rearranging lines can break authentication, security, or data isolation.

---

## Phase 1: Builder (Service Registration)

### Lines 1-17: Imports & Builder Creation

```csharp
var builder = WebApplication.CreateBuilder(args);
```

The `CreateBuilder` method reads `appsettings.json`, sets up Kestrel, and creates the DI container.

### Lines 20-26: Kestrel Server Limits

```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 30 * 1024 * 1024; // 30 MB
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(30);
});
```

| Limit | Value | Why |
|-------|-------|-----|
| `MaxRequestBodySize` | 30 MB | Allows file uploads (tenant logos, admin images) while preventing abuse |
| `MaxConcurrentConnections` | 1000 | Prevents connection exhaustion DDoS |
| `RequestHeadersTimeout` | 30 seconds | Kills slowloris attacks |

**Security Tag**: `P2.6` — Defense against oversized uploads and connection exhaustion.

### Lines 28-35: Secrets Provider Chain

```csharp
builder.Configuration
    .AddJsonFile("appsettings.Secrets.json", optional: true, reloadOnChange: true)
    .AddEnvironmentVariables("NEXORA_");

if (builder.Environment.IsDevelopment())
{
    builder.Configuration.AddUserSecrets<Program>(optional: true);
}
```

**Override Priority** (highest wins):
1. `UserSecrets` (Development only) — never committed to source control
2. `NEXORA_*` environment variables — for Docker/K8s deployments
3. `appsettings.Secrets.json` — for local secret overrides (gitignored)
4. `appsettings.json` — base configuration

**Security Tag**: `S0.8`

### Lines 38-48: Core Service Registration

```csharp
builder.Services.AddInfrastructureServices(builder);     // Serilog, versioning, controllers
builder.Services.AddCorsConfiguration(builder.Configuration);  // CORS policies
builder.Services.AddRateLimitingConfiguration(builder.Configuration);  // Rate limits
builder.Services.AddSwaggerConfiguration(builder.Configuration);  // OpenAPI
```

### Lines 58-81: Module Conditional Loading

```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// Core always loads (ICurrentUser, Audit, Cache)
builder.Services.AddNexoraObservability(builder.Configuration);
builder.Services.AddCoreInfrastructure(builder.Configuration);
builder.Services.AddBlobStorage(builder.Configuration);

// MediatR assembly markers
var mediatRAssemblies = new List<Type>();

if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    mediatRAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// Core Application LAST (needs all module markers)
builder.Services.AddCoreApplication(mediatRAssemblies.ToArray());
```

> **⚠️ CRITICAL**: `AddCoreApplication` MUST be called AFTER all module registrations because it needs the `mediatRAssemblies` array fully populated to scan for MediatR handlers.

### Lines 83-131: Infrastructure Services

```csharp
builder.Services.AddHealthCheckConfiguration();
builder.Services.AddBackgroundJobsConfiguration(builder.Configuration);
builder.Services.AddSignalRConfiguration();
builder.Services.AddGatewayConfiguration(builder.Configuration);
builder.Services.AddResponseCaching();

// CookieAuth options
builder.Services.Configure<CookieAuthOptions>(options => { });

// Response Compression: Brotli (primary) + Gzip (fallback)
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

// Audit options
builder.Services.Configure<AuditOptions>(
    builder.Configuration.GetSection("AuditOptions")
);
```

---

## Phase 2: App (Middleware Pipeline)

### Lines 133-143: Module Registry Auto-Registration

```csharp
var app = builder.Build();

var moduleRegistry = app.Services.GetRequiredService<ModuleRegistry>();
foreach (var registration in app.Services.GetServices<IModuleRegistration>())
{
    registration.Register(moduleRegistry);
}
```

### Lines 145-287: The Sacred Middleware Order

> **⚠️ THE MOST CRITICAL SECTION IN THE ENTIRE CODEBASE**

The middleware pipeline processes HTTP requests in **exact top-to-bottom order**. Each middleware wraps the next. Response processing flows in **reverse order**.

```
REQUEST →  GlobalException → Security → CorrelationId → Observability → HTTPS
        → Compression → Localization → StaticFiles → CORS → BackgroundJobs
        → RateLimiting → ResponseCaching → CacheHeaders → CookieAuth
        → Authentication → Authorization → CSRF → ReplayProtection
        → TenantValidation → FieldProjection → RequestLogging
        → HealthChecks → ETag → Controllers → SignalR → Gateway
```

| Line | Middleware | Why This Position |
|------|-----------|-------------------|
| 146 | `GlobalExceptionMiddleware` | **FIRST** — catches ALL exceptions, prevents stack trace leakage |
| 151 | Swagger (Dev only) | Only in Development |
| 156 | HSTS (Prod only) | Only in Production |
| 160 | `SecurityConfiguration` | Early — sets security headers before any content |
| 163 | `CorrelationId` | Before logging — ensures all logs have correlation ID |
| 166 | `ObservabilityMiddleware` | Enriches OpenTelemetry spans |
| 168 | HTTPS Redirection | Standard |
| 171 | Response Compression | Before static files and caching |
| 175 | Request Localization | Sets `CultureInfo` from `Accept-Language` header |
| 198 | Static Files (Tenant Logos) | Serves `/tenant-logos/*` |
| 223 | Static Files (Admin Images) | Serves `/admin-images/*` |
| 236 | CORS | After static files (they don't need CORS) |
| 239 | Background Jobs Dashboard | `/hangfire` endpoint (when Hangfire provider enabled) |
| 245 | Rate Limiting | Before auth — protects login endpoints |
| 248 | Response Caching | Standard |
| 251 | `CacheHeadersMiddleware` | Sets cache control headers |
| **254** | **`CookieAuth`** | **⚠️ BEFORE Authentication — intercepts responses to set httpOnly cookies** |
| **256** | **`Authentication`** | **Validates JWT tokens** |
| **257** | **`Authorization`** | **Checks policies** |
| **260** | **`CSRF`** | **⚠️ AFTER Authorization — needs to know if user is authenticated** |
| **263** | **`ReplayProtection`** | **After auth — validates timestamp + nonce** |
| 266 | `TenantContextValidation` | Checks tenant switching permissions |
| 269 | `FieldProjectionMiddleware` | Filters response fields by role |
| 272 | `RequestLogging` | After auth — logs with user context |
| 274 | Health Check Endpoints | `/health/*` |
| 277 | `ETagMiddleware` | Wraps controller execution for conditional responses |
| 279 | `MapControllers` | API endpoints |
| 282 | SignalR Hubs | After auth — JWT validated for WebSocket upgrade |
| 285 | YARP Gateway | Microservice proxy routes |

### Critical Ordering Constraints

1. **`CookieAuth` BEFORE `Authentication`**: The cookie middleware intercepts authentication responses to extract the refresh token and set it as an httpOnly cookie. If it runs after Authentication, the response is already committed.

2. **`CSRF` AFTER `Authorization`**: The CSRF middleware needs `HttpContext.User` populated to determine if the request is from an authenticated user. Running it before auth means `User` is null.

3. **`RequestLogging` AFTER `Authorization`**: Audit logs need the authenticated user's ID and tenant context.

4. **`SignalR` AFTER `Authentication`**: WebSocket upgrade requests carry JWT tokens that must be validated first.

---

## Key File References

| File | Size | Purpose |
|------|------|---------|
| `Program.cs` | 10KB | The file documented in this page |
| `GlobalExceptionMiddleware.cs` | 3KB | Exception → ProblemDetails conversion |
| `CookieAuthMiddleware.cs` | 13KB | httpOnly refresh token cookie handling |
| `CsrfMiddleware.cs` | 5KB | Double-submit cookie validation |
| `ReplayProtectionMiddleware.cs` | 5KB | Timestamp + nonce replay prevention |
| `FieldProjectionMiddleware.cs` | 8KB | Role-based field filtering |
| `RequestLoggingMiddleware.cs` | 8KB | Audit trail logging |
