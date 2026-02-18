# Phase 11 — P5: Architecture

> **Status**: ✅ Complete (6/6 implemented)  
> **Date**: 2026-02-18  
> **Build**: Backend ✅ 0 errors · Frontend ✅ 0 lint errors  

## Summary Table

| Item | Status | Layer | Description |
|------|--------|-------|-------------|
| P5.1 | ✅ Implemented | Frontend | PWA: Service Worker + offline page |
| P5.2 | ✅ Implemented | Full-stack | httpOnly cookies for refresh tokens |
| P5.3 | ✅ Implemented | CLI | Backend templates overhauled |
| P5.4 | ✅ Implemented | CLI | Frontend templates overhauled |
| P5.5 | ✅ Implemented | Frontend | Next.js middleware.ts server-side route guard |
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

## P5.2 — httpOnly Cookies for Refresh Tokens

### Architecture

```mermaid
graph LR
    subgraph "Before P5.2"
        A1[Login] -->|refreshToken in body| A2[Frontend JS]
        A2 -->|localStorage.setItem| A3[localStorage]
        A3 -->|localStorage.getItem| A4[Refresh/Logout calls]
    end

    subgraph "After P5.2"
        B1[Login] -->|Set-Cookie httpOnly| B2[Browser Cookie Store]
        B2 -->|Auto-sent via withCredentials| B3[Refresh/Logout calls]
        B4[Frontend JS] -.->|❌ No access| B2
    end
```

### Backend: CookieAuthMiddleware

**File**: `NEXORA-Backend/src/Host/API/Middleware/CookieAuthMiddleware.cs`

Transparent middleware that wraps existing auth endpoints **without modifying their internal logic**:

| Phase | Behavior |
|-------|----------|
| **Login/Refresh Response** | Extracts `refreshToken` from JSON body → sets as httpOnly cookie → strips from response |
| **Refresh/Logout Request** | Reads `refreshToken` from cookie → injects into request body |
| **Logout Response** | Clears the httpOnly cookie |

#### Cookie Configuration

| Environment | HttpOnly | Secure | SameSite | Path | MaxAge |
|-------------|----------|--------|----------|------|--------|
| Development | ✅ | ❌ | Lax | `/api/v1/auth` | 7 days |
| Production  | ✅ | ✅ | Strict | `/api/v1/auth` | 7 days |

#### Intercepted Endpoints

**Response interception** (set cookie, strip refreshToken from body):
- `POST /api/v1/auth/admin/login`
- `POST /api/v1/auth/admin/refresh`
- `POST /api/v1/auth/admin/2fa/verify`
- `POST /api/v1/auth/user/login`
- `POST /api/v1/auth/user/external-login`
- `POST /api/v1/auth/user/refresh`
- `POST /api/v1/auth/user/2fa/verify`

**Request interception** (read cookie, inject into body):
- `POST /api/v1/auth/admin/refresh`
- `POST /api/v1/auth/admin/logout`
- `POST /api/v1/auth/admin/sessions/revoke-all`
- `POST /api/v1/auth/user/refresh`
- `POST /api/v1/auth/user/logout`

**Registered** in `Program.cs` before `UseAuthentication()`:
```csharp
app.UseCookieAuth();           // P5.2
app.UseAuthentication();
app.UseAuthorization();
```

### Frontend: Complete Removal of Old Flow

All localStorage-based refresh token storage has been **completely removed**:

| File | Changes |
|------|---------|
| `secure-token-service.ts` | `setRefreshToken()` → no-op; `getRefreshToken()` → returns null; `setTokens()` skips refreshToken; `clearTokens()` only cleans up legacy key |
| `AuthRepository.ts` | `login()`/`verify2FA()` no longer store refreshToken; `logout()` sends empty body; `refreshToken()` takes no parameter; `getRefreshToken()` returns null |
| `AuthService.ts` | `logout()` no longer takes refreshToken param; `refreshToken()` sends empty body `{}` |
| `IAuthRepository.ts` | `refreshToken()` takes no parameter; `getRefreshToken()` marked deprecated |
| `di.ts` | Refresh handler simplified — no longer reads from localStorage |
| `AuthModel.ts` | `LoginResponseJson.refreshToken` optional; `LoginResponseModel.isSuccessful` only checks accessToken |
| `Auth.ts` | `LoginResponseData.refreshToken` optional; `LoginResponse.isSuccessful` only checks accessToken |
| `storage-keys.ts` | `REFRESH_TOKEN` key marked deprecated |
| `api.service.ts` | `withCredentials: true` already configured (sends cookies automatically) |

### Security Benefits

| Aspect | Before | After |
|--------|--------|-------|
| Refresh token storage | localStorage (XSS vulnerable) | httpOnly cookie (JS inaccessible) |
| Token theft via XSS | ✅ Possible | ❌ Impossible |
| Cookie path | N/A | `/api/v1/auth` only (minimal exposure) |
| SameSite protection | None | Strict (prod) / Lax (dev) |
| Secure flag | N/A | Enabled in production |

---

## P5.3 — CLI Backend Template Overhaul

### Templates Fixed (4)

| Template | Issues Fixed |
|----------|-------------|
| `EntityController.cs.hbs` | Escalating indentation → 4-space; Added `[Authorize]`; Added `CancellationToken ct`; Added `MaxPageSize=100` cap; Forwarding `ct` to MediatR |
| `FeatureController.cs.hbs` | Same fixes as EntityController |
| `InfrastructureDI.cs.hbs` | Escalating indentation → 4-space; Added P5.3 comment |
| `EntityQueries.cs.hbs` | Escalating indentation → 4-space |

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

## P5.5 — Next.js Server-Side Route Guard

**File**: `NEXORA-Frontend/src/middleware.ts`

Runs on Edge Runtime **before** any page renders, preventing unauthenticated access at the server level:

| Path Type | Behavior |
|-----------|----------|
| Public (`/login`, `/register`, etc.) | Always allowed |
| Protected (`/admin/*`, `/profile`, `/settings`, `/`) | Requires `nexora_refresh_token` cookie |
| Static assets (`_next`, `favicon.ico`, etc.) | Skipped via matcher |
| No cookie found | Redirect to `/login?redirect=/original-path` |

### Route Protection Flow

```mermaid
flowchart TD
    R[Request] --> M{Matcher}
    M -->|Static asset| PASS[Skip]
    M -->|Matched| PUB{Public path?}
    PUB -->|Yes| PASS
    PUB -->|No| PROT{Protected path?}
    PROT -->|No| PASS
    PROT -->|Yes| COOKIE{Has cookie?}
    COOKIE -->|Yes| PASS
    COOKIE -->|No| REDIR[Redirect to /login]
```

---

## P5.6 — Middleware Pipeline Order

Already correct — verified during P2.10. No changes needed.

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
| 12 | [NEW] `CookieAuthMiddleware.cs` | P5.2: httpOnly cookie middleware |
| 13 | `Program.cs` | P5.2: Register CookieAuth middleware |
| 14 | `secure-token-service.ts` | P5.2: Remove localStorage refresh token |
| 15 | `AuthRepository.ts` | P5.2: Remove old refresh token flow |
| 16 | `AuthService.ts` | P5.2: Remove refresh token params |
| 17 | `IAuthRepository.ts` | P5.2: Update interface |
| 18 | `di.ts` | P5.2: Simplify refresh handler |
| 19 | `AuthModel.ts` | P5.2: Make refreshToken optional |
| 20 | `Auth.ts` | P5.2: Update domain entities |
| 21 | `storage-keys.ts` | P5.2: Deprecate REFRESH_TOKEN key |
| 22 | [NEW] `middleware.ts` | P5.5: Server-side route guard |
