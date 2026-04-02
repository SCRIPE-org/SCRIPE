# M11: Dashboard Builder — Architecture Guide

> **Module**: Dashboard Builder (M11)
> **Status**: Phase 4 Complete (Server-First Admin Preferences)
> **Last Updated**: 2026-04-02

## Overview

The Dashboard Builder transforms NEXORA's settings from **browser-local** (`localStorage`-only) to a **server-first persistence model** using the existing `Admin.AdminSettingsJson` database column. This enables cross-device, cross-session persistence while maintaining instant UI rendering.

---

## 4-Layer Merge Engine

Settings are resolved using a strict precedence chain. Higher layers override lower:

```mermaid
graph LR
    L1["Layer 1: Platform Defaults<br/>(hardcoded in settings-provider.tsx)"] --> MERGE
    L3["Layer 3: Tenant Defaults<br/>(DashboardThemeJson via TenantBrandingProvider)"] --> MERGE
    L4["Layer 4: Admin Overrides<br/>(AdminSettingsJson via useAdminSettingsSync)"] --> MERGE
    MERGE["Final Merged Settings<br/>(applied to document root)"]
```

### Layer Details

| Layer | Source | Persistence | Scope |
|---|---|---|---|
| **1. Platform Defaults** | `defaultSettings` in `settings-provider.tsx` | Hardcoded | All users |
| **3. Tenant Defaults** | `DashboardThemeJson` column on `TenantSettings` | Database (tenant) | All admins in tenant |
| **4. Admin Overrides** | `AdminSettingsJson` column on `Admin` | Database (per-admin) | Individual admin |

### Merge Algorithm

```
finalSettings = { ...platformDefaults, ...tenantDefaults, ...adminOverrides }
```

When `AllowAdminThemeOverride` is `false`, Layer 4 is skipped entirely.
When `AllowedAdminSettingsJson` is set, only whitelisted fields from Layer 4 are merged.

---

## Admin Settings Lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant localStorage
    participant useAdminSettingsSync
    participant Server

    Browser->>localStorage: Check DASHBOARD_SETTINGS cache
    alt Cache exists (returning user)
        Browser->>Browser: Render immediately (FOUC prevention)
    else No cache (first-ever device)
        Browser->>Browser: Show shimmer
    end

    useAdminSettingsSync->>localStorage: Check PENDING_SETTINGS_FLUSH
    alt Pending flush exists
        useAdminSettingsSync->>Server: PUT /tenants/admins/my/settings
        useAdminSettingsSync->>localStorage: Remove PENDING_SETTINGS_FLUSH
    end

    useAdminSettingsSync->>Server: GET /tenants/admins/my/settings
    Server-->>useAdminSettingsSync: AdminSettingsJson

    alt Server differs from cache
        useAdminSettingsSync->>localStorage: Update DASHBOARD_SETTINGS
        useAdminSettingsSync->>Browser: Dispatch 'admin-settings-loaded'
        Browser->>Browser: SettingsProvider re-merges silently
    end
```

### Settings Change Flow

```
User changes setting
  → SettingsProvider.updateSetting() tracks changed field via lastChangedFieldRef
  → useEffect saves to localStorage + dispatches CustomEvent('settings-changed', { changedField })
  → useAdminSettingsSync receives event + adds field to changedFieldsSinceLastSync
  → 2-second debounce timer starts
  → Timer fires → PUT to server
  → On success: clear changedFieldsSinceLastSync
```

---

## Edge Case Protections

### 1. FOUC Prevention (Optimistic Render + Silent Reconcile)

- **Returning user**: `localStorage` has cached settings from previous session → render immediately
- **First-ever device**: `localStorage` is empty → show shimmer until server fetch completes
- **Silent reconcile**: If server data differs from cache, update cache + dispatch event → SettingsProvider re-merges without visual flash

### 2. Tab Close Data Loss (keepalive fetch)

- The 2-second debounce means settings changed in the last 2 seconds before tab close would be lost
- `beforeunload` handler fires `fetch({ keepalive: true })` with `Authorization: Bearer <token>`
- `keepalive: true` allows the request to outlive the page

### 3. 409 Concurrency Conflict (Field-Level Last-Write-Wins)

- When a 409 is returned, the hook re-fetches the server's latest version
- Performs a **field-level merge**: server wins on all fields EXCEPT locally-changed fields (tracked in `changedFieldsSinceLastSync`)
- Merged result is saved immediately to server (no debounce)
- A toast notifies the user which settings were overridden from the other session

### 4. Payload Size Bomb (8KB Client-Side Guard)

- `AdminSettingsJson` column is 10KB max
- Client enforces 8KB soft limit before sending to server
- Dispatches `admin-settings-size-error` event if exceeded

### 5. JWT Expired Before beforeunload (Deferred Flush)

- If JWT is expired when `beforeunload` fires, `fetch` would fail with 401
- Pending payload is stored in `PENDING_SETTINGS_FLUSH` localStorage key
- On next login, the hook checks for this key and flushes before fetching fresh settings
- `PENDING_SETTINGS_FLUSH` is intentionally EXCLUDED from `AUTH_STORAGE_KEYS_TO_CLEAR` (survives logout)

---

## Edition Feature Gating

Settings are gated by edition features defined in `FeatureSeeder.cs`:

| Feature | Controls | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Gradients.Enabled` | Gradient backgrounds | ❌ | ✅ | ✅ |
| `CustomColors.Enabled` | Custom hex colors | ❌ | ❌ | ✅ |
| `ComponentStyles.Enabled` | Button/input/table styles | ❌ | ✅ | ✅ |
| `HoverEffects.Enabled` | Hover effect types | ❌ | ✅ | ✅ |
| `LogoCustomization.Enabled` | Logo type/animation/text | ❌ | ❌ | ✅ |
| `AdminOverride.Enabled` | Admin override control | ❌ | ❌ | ✅ |
| `AdminOverride.PathControl` | Per-setting whitelist | ❌ | ❌ | ✅ |

---

## Security Model

| Threat | Mitigation |
|---|---|
| Cross-admin settings leak | `AUTH_STORAGE_KEYS_TO_CLEAR` wipes all settings on logout |
| Raw `"theme"` key leak | `clearAllLocalStorage()` removes `localStorage.removeItem("theme")` explicitly |
| Oversized payload | 8KB client-side guard + 10KB server-side column limit |
| Admin modifies locked setting | Server validates `AdminSettingsJson` keys against `AllowedAdminSettingsJson` |
| Concurrent 409 conflict | Field-level last-write-wins merge with user notification |
| Tab-close data loss | `fetch({ keepalive: true })` with JWT Authorization header |
| JWT expired at tab close | Deferred flush via `PENDING_SETTINGS_FLUSH` localStorage key |

---

## Key Files

| File | Purpose |
|---|---|
| `src/core/providers/useAdminSettingsSync.ts` | Server sync hook (5 edge case protections) |
| `src/core/providers/settings-provider.tsx` | 4-layer merge engine + changedField tracking |
| `src/core/providers/tenant-branding-provider.tsx` | Layer 3 sync + override control metadata |
| `src/core/config/storage-keys.ts` | Centralized storage key definitions |
| `src/core/config/api-endpoints.ts` | Dashboard builder API endpoint constants |
| `src/core/ui/layout/dashboard-layout.tsx` | FOUC shimmer gate (layout entry point) |
| `src/modules/auth/core/data/repositories/AuthRepository.ts` | Logout cleanup (raw key removal) |
