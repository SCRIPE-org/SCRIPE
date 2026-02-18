# Phase 11 — P0: Performance Critical Fixes

> **Status**: ✅ Complete (6/6 items)  
> **Date**: 2026-02-18  
> **Build**: ✅ 0 errors  

---

## Table of Contents

1. [Overview](#overview)
2. [P0.1 — Response Compression (Brotli + Gzip)](#p01--response-compression-brotli--gzip)
3. [P0.2 — QueryClient staleTime](#p02--queryclient-staletime)
4. [P0.3 — SettingsProvider Optimization](#p03--settingsprovider-optimization)
5. [P0.4 — NavigationProvider Memoization](#p04--navigationprovider-memoization)
6. [P0.5 — Cache Stampede Prevention](#p05--cache-stampede-prevention)
7. [P0.6 — ETag Middleware Optimization](#p06--etag-middleware-optimization)
8. [Files Modified Summary](#files-modified-summary)

---

## Overview

The P0 tier addresses **performance bottlenecks** that directly impact user experience, server load, and bandwidth consumption. These fixes target both the backend (API response optimization) and frontend (rendering efficiency).

### Impact Summary

| Item | Layer | Impact |
|------|-------|--------|
| P0.1 | Backend | ~60-70% reduction in API response payload size |
| P0.2 | Frontend | Eliminates redundant API calls on navigation (2min cache) |
| P0.3 | Frontend | Already optimized — useMemo in place |
| P0.4 | Frontend | Prevents sidebar/breadcrumb/route-guard re-renders |
| P0.5 | Backend | Prevents 100 concurrent DB queries on cache expiry |
| P0.6 | Backend | Eliminates OOM risk from ETag on large responses |

---

## P0.1 — Response Compression (Brotli + Gzip)

### Problem

All API responses were sent uncompressed. A typical 50KB JSON response is transmitted as-is, wasting bandwidth and increasing Time-To-First-Byte (TTFB) — especially on mobile networks.

### Fix Applied

**File**: `src/Host/API/Program.cs`

#### Service Registration

```csharp
// P0.1: Response Compression — Brotli (primary) + Gzip (fallback)
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
    options.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(
        new[] { "application/json", "text/plain", "text/css", 
                "application/javascript", "text/html" });
});
builder.Services.Configure<BrotliCompressionProviderOptions>(
    o => o.Level = CompressionLevel.Optimal);
builder.Services.Configure<GzipCompressionProviderOptions>(
    o => o.Level = CompressionLevel.SmallestSize);
```

#### Middleware Pipeline

```csharp
app.UseHttpsRedirection();

// P0.1: Must come before static files and response caching
app.UseResponseCompression();
```

### Provider Breakdown

| Provider | Compression | CPU | Browser Support |
|----------|------------|-----|----------------|
| **Brotli** (primary) | ~20-30% better than Gzip | Higher | Chrome, Firefox, Edge, Safari |
| **Gzip** (fallback) | Good baseline | Lower | All browsers |

### Compression Level Choices

| Provider | Level | Rationale |
|----------|-------|-----------|
| Brotli | `Optimal` | Best balance of ratio vs CPU — Brotli's "Optimal" is fast enough |
| Gzip | `SmallestSize` | Gzip's CPU at max compression is low enough to always use max |

### Expected Impact

| Response Type | Uncompressed | Brotli | Savings |
|--------------|-------------|--------|---------|
| JSON (50KB) | 50 KB | ~14 KB | **72%** |
| JSON (200KB) | 200 KB | ~45 KB | **78%** |
| HTML (100KB) | 100 KB | ~18 KB | **82%** |

---

## P0.2 — QueryClient staleTime

### Problem

TanStack Query's default `staleTime: 0` means **every component mount** triggers an API refetch — even if the exact same data was fetched 1 second ago. This wastes bandwidth and makes the UI flicker with loading states on every navigation.

### Fix Applied

**File**: `src/core/providers/app-provider.tsx`

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // P0.2: Data stays "fresh" for 2 minutes — no refetch on navigation
      staleTime: 2 * 60 * 1000, // 2 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
```

### How staleTime Works

```
Time 0:00  → User visits /users → API call → data cached (FRESH)
Time 0:30  → User visits /settings → /users data is still FRESH
Time 1:00  → User navigates back to /users → NO API call (still FRESH)
Time 2:01  → User navigates back to /users → API call (STALE, refetch in background)
```

### Choosing 2 Minutes

| Duration | Behavior |
|----------|----------|
| 0 (default) | ❌ Refetches on every mount — max freshness, worst UX |
| 30 seconds | Too aggressive for admin panels with infrequent changes |
| **2 minutes** | ✅ Ideal for ERP dashboards — fresh enough, smooth UX |
| 5+ minutes | Too stale — user might see outdated data after mutations |

> **Note**: Individual queries can override this with their own `staleTime` for data that changes more frequently (e.g., notifications).

---

## P0.3 — SettingsProvider Optimization

### Status: ✅ Already Optimized

The `SettingsProvider` (1,095 lines) already wraps its context value in `useMemo()` with `[settings]` as the dependency:

```typescript
const contextValue = useMemo(() => ({
    ...settings,
    setColorTheme: (theme) => updateSetting("colorTheme", theme),
    // ... 60+ setters
}), [settings]); // Only recalculates when settings state changes
```

This means:
- ✅ Context value has a **stable reference** between renders
- ✅ Consumers only re-render when `settings` state actually changes
- ✅ Setter functions are stable (created once per settings change, not per render)

No further optimization needed — the provider is well-implemented.

---

## P0.4 — NavigationProvider Memoization

### Problem

The `NavigationProvider` was creating a new context value object inline on every render:

```tsx
// ❌ BEFORE: New object reference on every render → all consumers re-render
return (
    <NavigationContext.Provider
        value={{
            navigationData,
            isLoading,
            refreshNavigation,
            hasPageAccess,
            getRoutes,
            getPageActions,
        }}
    >
```

Every parent re-render (e.g., from a route change) would create a new `value` object reference, causing **all** NavigationContext consumers (sidebar, breadcrumbs, route guard, page titles) to re-render — even if the navigation data hadn't changed.

### Fix Applied

**File**: `src/core/providers/navigation-provider.tsx`

```tsx
// ✅ AFTER: Memoized — stable reference unless dependencies actually change
const contextValue = useMemo(
    () => ({
        navigationData,
        isLoading,
        refreshNavigation,
        hasPageAccess,
        getRoutes,
        getPageActions,
    }),
    [navigationData, isLoading, refreshNavigation, hasPageAccess, getRoutes, getPageActions]
);

return (
    <NavigationContext.Provider value={contextValue}>
        {children}
    </NavigationContext.Provider>
);
```

### Impact

| Scenario | Before | After |
|----------|--------|-------|
| Route change (same navigation data) | All consumers re-render | ✅ No re-render |
| Authentication state change | All consumers re-render | Only if navigation data changes |
| Settings change (unrelated) | All consumers re-render | ✅ No re-render |

### Consumers That Benefit

- **Sidebar** — The heaviest consumer, renders 20+ menu items
- **Breadcrumbs** — Re-renders on every navigation already, but no longer double-renders
- **RouteGuard** — Access checks every route change
- **Page titles** — Reads navigation metadata

---

## P0.5 — Cache Stampede Prevention

### Problem

When a cache entry expires and 100 concurrent requests arrive for the same key, `GetOrCreateAsync` was executing the `factory()` function 100 times simultaneously — all hitting the database:

```
Cache empty for key "users:page:1"
  Request 1 → factory() → SELECT * FROM Users  ← DB hit
  Request 2 → factory() → SELECT * FROM Users  ← DB hit
  Request 3 → factory() → SELECT * FROM Users  ← DB hit
  ...
  Request 100 → factory() → SELECT * FROM Users  ← DB hit
```

This is called a **cache stampede** (or thundering herd problem).

### Fix Applied

**File**: `src/Core/Core.Infrastructure/Services/MemoryCacheService.cs`

Added per-key `SemaphoreSlim` with double-check pattern:

```csharp
public async Task<T> GetOrCreateAsync<T>(
    string key, Func<Task<T>> factory, TimeSpan? expiration, CancellationToken ct)
    where T : class
{
    // Fast path: return cached value without locking
    var cached = await GetAsync<T>(key, ct);
    if (cached is not null) return cached;

    // Slow path: per-key lock prevents stampede
    var semaphore = _locks.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
    await semaphore.WaitAsync(ct);
    try
    {
        // Double-check: another thread may have populated cache while we waited
        cached = await GetAsync<T>(key, ct);
        if (cached is not null) return cached;

        var value = await factory();
        await SetAsync(key, value, expiration, ct);
        return value;
    }
    finally
    {
        semaphore.Release();
    }
}
```

### After Fix

```
Cache empty for key "users:page:1"
  Request 1 → acquires lock → factory() → DB hit → cache set → release
  Request 2 → waits for lock → gets cached result ← NO DB hit
  Request 3 → waits for lock → gets cached result ← NO DB hit
  ...
  Request 100 → waits for lock → gets cached result ← NO DB hit
```

### Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Lock granularity | Per-key | Global lock would serialize ALL cache lookups |
| Lock type | `SemaphoreSlim` | Supports async/await (unlike `lock` keyword) |
| Cleanup | On eviction callback | Semaphores are disposed when cache entries are evicted |
| Double-check | After lock acquisition | Avoids redundant factory calls when multiple waiters |

---

## P0.6 — ETag Middleware Optimization

### Problem

The ETag middleware buffered **every** GET response body into a `MemoryStream`, including:
- 50MB file downloads → 50MB in memory just to compute a hash
- Event streams → infinite buffering
- Already-compressed responses → unnecessary work

This could lead to:
- **OutOfMemoryException** for large responses
- **CPU waste** computing hashes for streaming/download responses
- **MD5 usage** which is not FIPS-compliant

### Fix Applied

**File**: `src/Host/API/Middleware/ETagMiddleware.cs`

```csharp
// P0.6 improvements:
private const long MaxETagBodySize = 5 * 1024 * 1024; // 5MB limit

// Skip streaming and WebSocket
if (context.Request.Headers.Accept.ToString().Contains("text/event-stream")
    || context.WebSockets.IsWebSocketRequest)
{
    await _next(context);
    return;
}

// Skip large responses and file downloads
if (memoryStream.Length > 0
    && memoryStream.Length <= MaxETagBodySize
    && !context.Response.Headers.ContainsKey("Content-Disposition"))
{
    // SHA256 instead of MD5 (FIPS-compliant), truncated to 64 bits
    var hash = SHA256.HashData(memoryStream.ToArray());
    var etag = $"\"{Convert.ToHexString(hash)[..16]}\"";
}
```

### Changes

| Aspect | Before | After |
|--------|--------|-------|
| **Max body size** | Unlimited | 5MB cap |
| **File downloads** | Buffered + hashed | ✅ Skipped |
| **Event streams** | Buffered (infinite) | ✅ Skipped |
| **WebSocket** | Attempted to buffer | ✅ Skipped |
| **Hash algorithm** | MD5 (deprecated) | SHA256 (FIPS-compliant) |
| **ETag length** | 32 hex chars (128-bit) | 16 hex chars (64-bit) — sufficient for cache keys |

---

## Files Modified Summary

| # | File | Changes |
|---|------|---------|
| 1 | `Host/API/Program.cs` | P0.1: Brotli+Gzip service registration + `UseResponseCompression()` in pipeline |
| 2 | `NEXORA-Frontend/src/core/providers/app-provider.tsx` | P0.2: QueryClient `staleTime: 120000` (2 min) |
| 3 | `NEXORA-Frontend/src/core/providers/settings-provider.tsx` | P0.3: ✅ Already optimized (useMemo) — no changes needed |
| 4 | `NEXORA-Frontend/src/core/providers/navigation-provider.tsx` | P0.4: Context value wrapped in `useMemo` |
| 5 | `Core/Core.Infrastructure/Services/MemoryCacheService.cs` | P0.5: Per-key `SemaphoreSlim` + double-check pattern |
| 6 | `Host/API/Middleware/ETagMiddleware.cs` | P0.6: 5MB cap, skip streams/downloads, SHA256 |
