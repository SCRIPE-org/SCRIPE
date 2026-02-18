# Phase 11 — P3: Lower Priority Performance Fixes

> **Status**: ✅ Complete (8/8 assessed — 4 implemented, 4 deferred)  
> **Date**: 2026-02-18  
> **Build**: Backend ✅ 0 errors  

## Summary Table

| Item | Status | Layer | Description |
|------|--------|-------|-------------|
| P3.1 | ⏭️ Keep | Frontend | AuthRefreshProvider provides clean interval API |
| P3.2 | ✅ Implemented | Frontend | `font-display: swap` on all 8 @font-face |
| P3.3 | ⏭️ Covered | Frontend | Already handled by P1.3 `loading.tsx` |
| P3.4 | ⏭️ Deferred | Frontend | Optimistic updates are per-module concern |
| P3.5 | ⏭️ Keep | Frontend | NavigationProvider caching is necessary |
| P3.6 | ✅ Implemented | Backend | Redis batch `KeyDeleteAsync(keys[])` |
| P3.7 | ✅ Implemented | Frontend | SecureTokenService cached access token |
| P3.8 | ✅ Implemented | Backend | MemoryCacheService bounded `_keys` tracking |

---

## Implemented

### P3.2 — `font-display: swap` *(Frontend)*

**File**: `src/app/fonts.css`

**Problem**: All 8 `@font-face` declarations (4 Cairo weights + 4 Inter weights) lacked `font-display`, causing browsers to use `auto` (typically `block`). This causes Flash of Invisible Text (FOIT) where text is hidden until custom fonts load.

**Fix**: Added `font-display: swap` to all 8 declarations. Browsers immediately show text in a fallback font, then swap to the custom font when loaded — eliminating render-blocking.

```css
@font-face {
  font-family: "Cairo";
  src: url("/fonts/cairo/Cairo-Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;  /* P3.2: Added */
}
```

---

### P3.6 — Redis Batch Delete *(Backend)*

**File**: `RedisCacheService.cs`

**Problem**: `RemoveByPrefixAsync` iterated over matching keys and issued individual `KeyDeleteAsync` for each — causing N network round-trips to Redis.

**Fix**: Collect all matching keys into an array and call `db.KeyDeleteAsync(keys)` once. StackExchange.Redis translates this into a single `DEL`/`UNLINK` command — reducing N round-trips to 1.

```diff
-var tasks = new List<Task>();
-foreach (var key in keys)
-{
-    tasks.Add(db.KeyDeleteAsync(key));
-}
-await Task.WhenAll(tasks);
+var keys = server.Keys(pattern: $"{prefix}*").ToArray();
+if (keys.Length > 0)
+{
+    await db.KeyDeleteAsync(keys);
+}
```

---

### P3.7 — SecureTokenService Cache *(Frontend)*

**File**: `secure-token-service.ts`

**Problem**: `getAccessToken()` reads from `localStorage` on every call. This method is invoked on every API request (interceptor), every SignalR connection, and every route guard check — hundreds of calls per page.

**Fix**: Cache the access token in a static class variable. On cold start, read from localStorage and cache. Subsequent calls use the in-memory cache. Cache is invalidated on `setAccessToken`, `setTokens`, and `clearTokens`.

```typescript
// P3.7: Fast path — return cached token
if (this._cacheInitialized && this._cachedAccessToken) {
  if (this.isTokenExpired()) { this.clearTokens(); return null; }
  return this._cachedAccessToken;
}

// Cold start: read from localStorage and cache
const token = localStorage.getItem(this.ACCESS_TOKEN_KEY);
this._cachedAccessToken = token;
```

---

### P3.8 — MemoryCacheService Bounded Keys *(Backend)*

**File**: `MemoryCacheService.cs`

**Problem**: `_keys` ConcurrentDictionary tracks all cached keys (for `RemoveByPrefixAsync`). In long-running processes with high cache churn, this dictionary could grow unbounded, consuming memory even after `IMemoryCache` evicts entries.

**Fix**: Added `MaxTrackedKeys = 10,000` constant. When `_keys.Count` exceeds this limit, `EvictOldestKeys()` removes half of the tracked keys (via `_cache.Remove()` which triggers the `PostEvictionCallback` for cleanup).

```csharp
// P3.8: Evict when exceeding limit
if (_keys.Count > MaxTrackedKeys)
{
    EvictOldestKeys();
}
```

---

## Deferred / Already Handled

### P3.1 — AuthRefreshProvider ⏭️
The component is a thin wrapper (`useAuthRefresh` hook + `<>{children}</>`) but provides a clean, configurable API for refresh intervals. Removing it would spread config logic. **Keep as-is.**

### P3.3 — Skeleton Loading ⏭️
Already covered by **P1.3** `loading.tsx` route-level skeletons with `SkeletonLoader` component.

### P3.4 — Optimistic Updates ⏭️
Optimistic updates (e.g., instant toggle/delete in UI before server confirms) are a **per-module** concern, not core infrastructure. Best implemented at the CRUD ViewModel level per module.

### P3.5 — NavigationProvider Caching ⏭️
The caching logic in `NavigationProvider` resolves menu items from permissions and builds the navigation tree. This caching is **necessary** — not redundant — because it memoizes expensive permission filtering on each render.

---

## Files Modified

| # | File | Change |
|---|------|--------|
| 1 | `fonts.css` | P3.2: `font-display: swap` on all 8 @font-face |
| 2 | `RedisCacheService.cs` | P3.6: Batch `KeyDeleteAsync(keys[])` |
| 3 | `secure-token-service.ts` | P3.7: Cached access token + invalidation |
| 4 | `MemoryCacheService.cs` | P3.8: Bounded keys + EvictOldestKeys |
