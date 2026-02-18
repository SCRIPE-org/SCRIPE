# Phase 11 — P5: Architecture

> **Status**: ✅ Complete (6/6 assessed — 3 implemented, 3 deferred)  
> **Date**: 2026-02-18  
> **Build**: Backend ✅ 0 errors  

## Summary Table

| Item | Status | Layer | Description |
|------|--------|-------|-------------|
| P5.1 | ✅ Implemented | Frontend | PWA: Service Worker + offline page |
| P5.2 | ⏭️ Deferred | Full-stack | httpOnly cookies — major auth refactor |
| P5.3 | ✅ Implemented | CLI | Backend templates overhauled |
| P5.4 | ✅ Implemented | CLI | Frontend templates overhauled |
| P5.5 | ⏭️ Deferred | Frontend | Next.js middleware — defer with P5.2 |
| P5.6 | ✅ Already done | Backend | Middleware order verified in P2.10 |

---

## P5.1 — PWA Service Worker + Offline

### New Files

| File | Purpose |
|------|---------|
| `public/sw.js` | Service Worker with 3-tier caching |
| `public/offline.html` | NEXORA-branded offline fallback page |

### Service Worker Caching Strategy

| Request Type | Strategy | Rationale |
|-------------|----------|-----------|
| Fonts (`/fonts/`) | Cache-first | Immutable, never change |
| API (`/api/`) | Network-first | Needs freshness, cached fallback |
| Static assets (JS/CSS/images) | Stale-while-revalidate | Show cached, update in background |
| Navigation (HTML pages) | Network → `offline.html` | Falls back to offline page |

### Offline Page Features

- Dark gradient theme (`#09090b` zinc-950)
- Bilingual EN/AR text
- Animated WiFi-off icon with pulse rings
- Auto-retry every 30 seconds
- `prefers-reduced-motion` respected — disables animations
- HEAD request connectivity check

### Registration

Added inline `<script>` in `layout.tsx` that registers `sw.js` only over HTTPS to avoid dev interference.

---

## P5.3 — CLI Backend Template Overhaul

### Templates Fixed (4)

| Template | Issues Fixed |
|----------|-------------|
| `EntityController.cs.hbs` | Escalating indentation → 4-space; Added `[Authorize]`; Added `CancellationToken ct`; Added `MaxPageSize=100` cap; Forwarding `ct` to MediatR |
| `FeatureController.cs.hbs` | Same fixes as EntityController |
| `InfrastructureDI.cs.hbs` | Escalating indentation → 4-space; Added P5.3 comment |
| `EntityQueries.cs.hbs` | Escalating indentation → 4-space |

### Key Changes

```diff
 // Before: Missing [Authorize] and CancellationToken
-public class {{entity.namePlural}}Controller : ControllerBase
+[Authorize]
+public class {{entity.namePlural}}Controller : ControllerBase

 // Before: No pageSize cap
-public async Task<IActionResult> GetAll([FromQuery] int pageSize = 20)
+public async Task<IActionResult> GetAll(
+    [FromQuery] int pageSize = 20,
+    CancellationToken ct = default)
+{
+    pageSize = Math.Min(pageSize, 100);
```

---

## P5.4 — CLI Frontend Template Overhaul

### Templates Fixed (4)

| Template | Issues Fixed |
|----------|-------------|
| `page.tsx.hbs` | Added `next/dynamic` for lazy loading; "Verified" → "NEXORA" |
| `useEntityViewModel.ts.hbs` | Added `staleTime: 120_000`; Removed `{} as any` casts |
| `EntityListView.tsx.hbs` | Fixed indentation; Wrapped with `React.memo` |
| `FeatureListView.tsx.hbs` | Fixed indentation; Wrapped with `React.memo` |

---

## Deferred

| Item | Reason |
|------|--------|
| P5.2 httpOnly cookies | Major auth architecture change: new backend endpoints, frontend token handling refactor, cookie-based auth flow. Should be a dedicated phase. |
| P5.5 Next.js middleware.ts | Server-side route protection depends on P5.2 cookie auth. Both should be implemented together. |

---

## Files Modified/Created

| # | File | Change |
|---|------|--------|
| 1 | [NEW] `public/sw.js` | P5.1: Service Worker |
| 2 | [NEW] `public/offline.html` | P5.1: Offline fallback page |
| 3 | `layout.tsx` | P5.1: SW registration script |
| 4 | `EntityController.cs.hbs` | P5.3: Full rewrite |
| 5 | `FeatureController.cs.hbs` | P5.3: Full rewrite |
| 6 | `InfrastructureDI.cs.hbs` | P5.3: Fixed indentation |
| 7 | `EntityQueries.cs.hbs` | P5.3: Fixed indentation |
| 8 | `page.tsx.hbs` | P5.4: next/dynamic |
| 9 | `useEntityViewModel.ts.hbs` | P5.4: staleTime, no `as any` |
| 10 | `EntityListView.tsx.hbs` | P5.4: React.memo, indent fix |
| 11 | `FeatureListView.tsx.hbs` | P5.4: React.memo, indent fix |
