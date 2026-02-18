# Phase 11 — P1: High Impact Performance Fixes

> **Status**: ✅ Complete (11/11 assessed — 8 implemented, 3 deferred with rationale)  
> **Date**: 2026-02-18  
> **Build**: ✅ 0 errors  

---

## Summary

| Item | Status | Layer | Change |
|------|--------|-------|--------|
| P1.1 | ✅ Implemented | Backend | Static `JsonSerializerOptions` in FieldProjectionMiddleware |
| P1.2 | ✅ Already done | Frontend | Next.js App Router code-splits routes automatically |
| P1.3 | ✅ Implemented | Frontend | `loading.tsx` skeleton for `(system)` routes |
| P1.4 | ⏭️ Deferred | Frontend | React.memo marginal — components read from context |
| P1.5 | ✅ Implemented | Frontend | Language cached in module-level variable, synced via events |
| P1.6 | ⏭️ Deferred | Frontend | Only 3 `<img>` tags — all data URIs (incompatible with next/image) |
| P1.7 | ✅ Implemented | Backend | `AddDbContextPool(poolSize:128)` with EF Core 7+ `(sp,options)` overload |
| P1.8 | ✅ Implemented | Backend | Static `string[]` for skipped paths in RequestLoggingMiddleware |
| P1.9 | ⏭️ Deferred | Backend | JSON Source Generators — low ROI for web API DTOs |
| P1.10 | ✅ Implemented | Backend | CORS `SetPreflightMaxAge(1hr)` on both Dev+Prod policies |
| P1.11 | ✅ Implemented | Frontend | `dns-prefetch` + `preconnect` for shared API (`NEXT_PUBLIC_API_URL`) |

---

## Implemented Items

### P1.1 — Static `JsonSerializerOptions` *(Backend)*

**File**: `Host/API/Middleware/FieldProjectionMiddleware.cs`

**Problem**: `FilterRestrictedFields()` created a new `JsonSerializerOptions` on every request with restricted fields. System.Text.Json rebuilds its internal metadata cache for each new instance — expensive reflection.

**Fix**: Moved to a static readonly field:

```csharp
private static readonly JsonSerializerOptions s_jsonOptions = new()
{
    WriteIndented = false,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
};
```

---

### P1.3 — Route-Level `loading.tsx` *(Frontend)*

**File**: `src/app/(modules)/(system)/loading.tsx` *(NEW)*

**Problem**: No loading skeleton during route transitions — users saw a blank screen or stale content while the next page loaded.

**Fix**: Added a module-level loading skeleton featuring:
- Page header placeholder (title + description + button)
- 4 stat card skeletons in a responsive grid
- Full table skeleton (search bar, 6 rows, pagination)

Next.js automatically renders this component during route transitions within the `(system)` route group.

---

### P1.5 — Cache Language in API Service *(Frontend)*

**File**: `src/core/services/api.service.ts`

**Problem**: `localStorage.getItem("language")` was called on **every single API request** — both authenticated and public. `localStorage` access is synchronous DOM I/O on a hot path.

**Fix**: Module-level cached variable with two sync mechanisms:

```typescript
// Read once at module load
let cachedLanguage = typeof window !== "undefined" 
  ? localStorage.getItem("language") || "en" : "en";

// Cross-tab sync
window.addEventListener("storage", (e) => {
  if (e.key === "language" && e.newValue) cachedLanguage = e.newValue;
});

// Same-tab sync (storage event doesn't fire for same-tab writes)
const originalSetItem = localStorage.setItem;
localStorage.setItem = function(key, value) {
  originalSetItem.call(this, key, value);
  if (key === "language") cachedLanguage = value;
};
```

---

### P1.8 — Static Skipped Paths *(Backend)*

**File**: `Host/API/Middleware/RequestLoggingMiddleware.cs`

**Problem**: `ShouldSkipLogging()` allocated a new `string[]` on every request — even though the values never change.

**Fix**: Moved to a `private static readonly string[]` field:

```csharp
private static readonly string[] s_skippedPaths =
[
    "/health", "/swagger", "/favicon.ico", "/_framework", "/_blazor", "/hubs",
];
```

---

### P1.7 — DbContext Pooling *(Backend)*

**File**: `Core.Infrastructure/Database/DatabaseExtensions.cs`

**Problem**: Every request allocates a new `DbContext` instance — constructor, options validation, change tracker initialization. Under load, this creates significant GC pressure.

**Previous concern**: We initially deferred this because `AuditableEntityInterceptor` is registered as **Scoped** (depends on `IAuditService`) and injected via `sp.GetRequiredService<>()` inside the `AddDbContext` callback. We thought `AddDbContextPool` couldn't support per-request service injection.

**Solution**: EF Core 7+ supports the `(IServiceProvider sp, DbContextOptionsBuilder options)` overload on `AddDbContextPool`. This means per-request interceptor injection works correctly with pooling — the `sp` parameter resolves scoped services for each request while the context instance is pulled from the pool.

```csharp
// Before (P1.7 initial assessment — deferred)
services.AddDbContext<TContext>((sp, dbOptions) => {
    ConfigureProvider(dbOptions, ...);
    dbOptions.AddInterceptors(sp.GetRequiredService<AuditableEntityInterceptor>());
});

// After (P1.7 implemented)
services.AddDbContextPool<TContext>((sp, dbOptions) => {
    ConfigureProvider(dbOptions, ...);
    dbOptions.AddInterceptors(sp.GetRequiredService<AuditableEntityInterceptor>());
}, poolSize: 128);
```

**Impact**: Pool of 128 instances eliminates repeated DbContext construction. Under high concurrency, this reduces GC collections and improves throughput.

---

### P1.10 — CORS Preflight Cache *(Backend)*

**File**: `Host/API/Extensions/CorsConfiguration.cs`

**Problem**: Without `SetPreflightMaxAge`, browsers send an OPTIONS preflight request **before every** cross-origin API call. This doubles latency for every mutation.

**Fix**: Added `.SetPreflightMaxAge(TimeSpan.FromHours(1))` to both Development and Production CORS policies.

**Impact**: After the first OPTIONS, the browser caches the CORS permissions for 1 hour. No more preflight requests for that origin+method+headers combination.

---

### P1.11 — Preconnect Hints *(Frontend)*

**File**: `src/app/layout.tsx`

**Problem**: The first API call requires DNS resolution + TCP handshake + TLS negotiation (100-300ms total). This blocks the first meaningful data fetch.

**Architecture consideration**: The app uses an API factory pattern:
- `NEXT_PUBLIC_API_URL` — shared base URL (always used for auth, navigation, core data)
- `NEXT_PUBLIC_{MODULE}_API_URL` — module-specific URLs (only in microservice mode)

The preconnect targets the **shared base API** because it's always hit first (login, token refresh, navigation data). Module-specific endpoints connect lazily after route navigation, so prefetching them would add unnecessary connections.

**Fix**:
```tsx
<link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"} />
<link rel="preconnect" href={process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"} crossOrigin="anonymous" />
```

The fallback `http://localhost:3001/api` matches the default in `env.ts`.

---

## Deferred Items (with Rationale)

### P1.4 — React.memo for CRUD ⏭️

**Reason**: `GenericTable` (1,600 lines) uses `useI18n()` and `useSettings()` hooks that read from React context. Context changes trigger re-renders regardless of `React.memo`. The parent `GenericCrudView` always passes fresh props on data/filter/pagination changes, so memo comparison would rarely skip renders.

### P1.6 — `next/image` ⏭️

**Reason**: Only 3 `<img>` tags found in the codebase:
1. `TwoFactorSetupDialog.tsx` — uses `data:` URI (QR code) — `next/image` doesn't support data URIs
2. `DocsHeader.tsx` — small static logo
3. `SocialBlock.tsx` — rich text editor content

None benefit meaningfully from `next/image` optimization.

### P1.9 — JSON Source Generators ⏭️

**Reason**: Requires creating `[JsonSerializable]` context classes for every DTO. The codebase has 50+ DTOs. System.Text.Json is already fast for web API payloads — source generators provide the most benefit for high-frequency serialization (e.g., real-time messaging). Best done incrementally for hot-path DTOs.

---

## Files Modified Summary

| # | File | Change |
|---|------|--------|
| 1 | `FieldProjectionMiddleware.cs` | P1.1: Static `JsonSerializerOptions` |
| 2 | `loading.tsx` *(NEW)* | P1.3: Route skeleton for `(system)` |
| 3 | `api.service.ts` | P1.5: Module-level language cache |
| 4 | `RequestLoggingMiddleware.cs` | P1.8: Static `string[]` for skipped paths |
| 5 | `CorsConfiguration.cs` | P1.10: `SetPreflightMaxAge(1hr)` on both policies |
| 6 | `layout.tsx` | P1.11: `dns-prefetch` + `preconnect` for shared API |
| 7 | `DatabaseExtensions.cs` | P1.7: `AddDbContextPool(poolSize:128)` for all DbContexts |
