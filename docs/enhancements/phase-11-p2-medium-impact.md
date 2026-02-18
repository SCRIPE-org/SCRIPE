# Phase 11 — P2: Medium Impact Performance Fixes

> **Status**: ✅ Complete (10/10 assessed — 6 implemented, 1 already existed, 3 deferred with rationale)  
> **Date**: 2026-02-18  
> **Build**: ✅ 0 errors  

## Summary Table

| Item | Status | Layer | Description |
|------|--------|-------|-------------|
| P2.1 | ✅ Already Exists | Frontend | `ModuleErrorBoundary` with retry + go home |
| P2.2 | ✅ Implemented | Frontend | Removed hardcoded `lang="ar" dir="rtl"` → dynamic |
| P2.3 | ⏭️ Deferred | Backend | `Task.Run` usages are safe (pre-captured values) |
| P2.4 | ⏭️ Deferred | Backend | `AdminPermissionCache` is architectural (20+ handlers) |
| P2.5 | ✅ Implemented | Frontend | `compress`, `images.formats`, `poweredByHeader` |
| P2.6 | ✅ Implemented | Backend | Kestrel limits: 30MB body, 1000 conn, 30s headers |
| P2.7 | ⏭️ Deferred | Backend | ADO.NET pool tuning is deployment-specific |
| P2.8 | ✅ Implemented | Backend | `Activity.Current?.Id` for distributed tracing |
| P2.9 | ✅ Implemented | Backend | Serilog 30-day retention + 100MB file limit |
| P2.10 | ✅ Already Correct | Backend | Pipeline already ordered correctly |

---

## Implemented

### P2.2 — Dynamic `lang` / `dir` *(Frontend)*

**File**: `src/app/layout.tsx`

**Problem**: Root layout had hardcoded `lang="ar" dir="rtl"` on `<html>`, causing a flash of wrong direction for English users and incorrect semantics for non-Arabic content.

**Fix**: Removed the hardcoded attributes. The `LanguageProvider` already sets `lang` and `dir` dynamically on `<html>` via `useEffect` (reading from localStorage). Added `suppressHydrationWarning` to prevent hydration mismatch.

```tsx
// Before
<html lang="ar" dir="rtl" suppressHydrationWarning>

// After — LanguageProvider handles this dynamically
<html suppressHydrationWarning>
```

---

### P2.5 — Next.js Config *(Frontend)*

**File**: `next.config.ts`

Added three production optimizations:

```typescript
compress: true,                              // Enable gzip for responses
images: { formats: ["image/avif", "image/webp"] },  // Modern formats
poweredByHeader: false,                      // Hide X-Powered-By
```

> `swcMinify` was not added — it's the default since Next.js 14.

---

### P2.6 — Kestrel Server Limits *(Backend)*

**File**: `Program.cs`

**Problem**: Default Kestrel has no body size limit (unlimited request bodies) and no connection cap, making it vulnerable to memory exhaustion and connection pool starvation.

```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 30 * 1024 * 1024; // 30 MB
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(30);
});
```

| Limit | Value | Defense Against |
|-------|-------|----------------|
| `MaxRequestBodySize` | 30 MB | Memory exhaustion from oversized uploads |
| `MaxConcurrentConnections` | 1000 | Connection pool starvation |
| `RequestHeadersTimeout` | 30s | Slowloris attacks |

---

### P2.8 — LoggingBehavior Distributed Tracing *(Backend)*

**File**: `Core.Application/Behaviors/LoggingBehavior.cs`

**Problem**: Each MediatR pipeline log generated a random `Guid.NewGuid()` for correlation, making it impossible to tie command/query logs back to the originating HTTP request.

**Fix**: Uses `Activity.Current?.Id` — ASP.NET Core's W3C trace context ID — falling back to a short GUID for non-traced contexts (e.g., background jobs).

```csharp
// Before
var requestId = Guid.NewGuid().ToString()[..8];

// After — correlates with HTTP request trace
var requestId = Activity.Current?.Id ?? Guid.NewGuid().ToString()[..8];
```

---

### P2.9 — Serilog File Retention *(Backend)*

**File**: `appsettings.json`

**Problem**: Serilog File sink had no retention limit — daily rolling could create unbounded log files, eventually exhausting disk space in production.

```json
{
  "Name": "File",
  "Args": {
    "path": "Logs/log-.txt",
    "rollingInterval": "Day",
    "retainedFileCountLimit": 30,
    "fileSizeLimitBytes": 104857600,
    "flushToDiskInterval": "00:00:01"
  }
}
```

| Setting | Value | Purpose |
|---------|-------|---------|
| `retainedFileCountLimit` | 30 | Keep max 30 daily log files |
| `fileSizeLimitBytes` | 100 MB | Cap individual file size |
| `flushToDiskInterval` | 1 second | Crash resilience |

---

## Already Correct

### P2.1 — Error Boundaries ✅

`ModuleErrorBoundary` already exists at `@core/ui/module-error-boundary.tsx` with retry button, go-home button, development error display, and `withModuleErrorBoundary` HOC.

### P2.10 — Middleware Order ✅

Pipeline already follows the correct order:

```
GlobalException → Security → CorrelationId → Compression → CORS
→ RateLimiting → Auth → TenantValidation → FieldProjection
→ RequestLogging → ETag → Controllers
```

---

## Deferred

### P2.3 — Fire-and-Forget ⏭️

2 `Task.Run` usages found:
1. `RequestLoggingMiddleware` (line 115): All values pre-captured into a DTO before `Task.Run`. No HttpContext access inside the task.
2. `WebhookService` (line 139): Similarly pre-captures all data before spawning.

Both are safe patterns — converting to `Channel<T>` adds complexity without meaningful benefit for these specific cases.

### P2.4 — AdminPermissionCache ⏭️

`AdminPermissionCache` uses `IMemoryCache` by design for microsecond-latency permission lookups during JWT validation. It's deeply integrated across 20+ command handlers. Migrating to `ICacheService` (Redis-aware) would:
- Add network latency to every permission check
- Require serialization/deserialization overhead
- Need careful cache invalidation across instances

Better approach: Keep local `IMemoryCache` for reads, add Redis pub/sub for cross-instance invalidation (P5 architecture task).

### P2.7 — Connection Pool Tuning ⏭️

ADO.NET connection pool parameters (`Max Pool Size`, `Min Pool Size`, `Connection Lifetime`) are deployment-specific. The EF Core DbContext pool (P1.7, `poolSize: 128`) already handles context reuse. ADO.NET pool tuning should be done in production-specific `appsettings.Production.json`.

---

## Files Modified

| # | File | Change |
|---|------|--------|
| 1 | `layout.tsx` | P2.2: Removed hardcoded `lang`/`dir` |
| 2 | `next.config.ts` | P2.5: `compress`, `images.formats`, `poweredByHeader` |
| 3 | `Program.cs` | P2.6: Kestrel limits |
| 4 | `LoggingBehavior.cs` | P2.8: `Activity.Current?.Id` |
| 5 | `appsettings.json` | P2.9: Serilog retention config |
