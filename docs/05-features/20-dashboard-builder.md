# Dashboard Builder (M11)

> Server-first admin preferences with a 4-layer merge engine, 61 customizable settings, cross-device sync, and edition-based feature gating.

## Overview

The Dashboard Builder transforms NEXORA's dashboard settings from browser-local (`localStorage`-only) to a **server-first persistence model** using the existing `Admin.AdminSettingsJson` database column. This enables cross-device, cross-session persistence while maintaining instant UI rendering via optimistic local caching.

---

## 4-Layer Merge Engine

Settings are resolved using a strict precedence chain:

| Layer | Source | Persistence | Scope |
|---|---|---|---|
| 1. Platform Defaults | `defaultSettings` in `settings-provider.tsx` | Hardcoded | All users |
| 3. Tenant Defaults | `DashboardThemeJson` on `TenantSettings` | Database (tenant) | All admins in tenant |
| 4. Admin Overrides | `AdminSettingsJson` on `Admin` entity | Database (per-admin) | Individual admin |

**Merge Algorithm:**
```
finalSettings = { ...platformDefaults, ...tenantDefaults, ...adminOverrides }
```

- When `AllowAdminThemeOverride` is `false`, Layer 4 is skipped entirely.
- When `AllowedAdminSettingsJson` is set, only whitelisted fields from Layer 4 are merged.

---

## Settings Categories (61 Settings)

| Category | Settings | Examples |
|---|---|---|
| Layout & Structure | 4 | Layout template, sidebar default state, content width |
| Color & Theme | 5 | Color theme, theme mode, accent color |
| Appearance | 5 | Glassmorphism, animations, gradients |
| Logo & Branding | 7 | Logo type, text, animation, gradient colors |
| Button Style | 5 | Border radius, padding, shadow, hover lift |
| Input Style | 4 | Border radius, focus ring, background |
| Table Style | 5 | Row density, border style, header background |
| Component Effects | 5 | Hover effect, transition speed, transform scale |
| Miscellaneous | 21+ | Card shadows, misc spacing, custom overrides |

---

## Admin Settings Lifecycle

### Sync Flow
1. **Page Load**: Check `DASHBOARD_SETTINGS` in `localStorage` for cached settings
2. **Returning user**: Render immediately from cache (FOUC prevention)
3. **First-ever device**: Show shimmer until server fetch completes
4. **Background fetch**: `GET /tenants/admins/my/settings` retrieves server state
5. **Silent reconcile**: If server differs from cache, update cache + dispatch event

### Settings Change Flow
```
User changes setting
  → SettingsProvider.updateSetting() tracks changed field
  → localStorage saved + 'settings-changed' event dispatched
  → useAdminSettingsSync receives event
  → 2-second debounce timer starts
  → Timer fires → PUT to server
  → On success: clear changed fields tracker
```

---

## Edge Case Protections

### 1. FOUC Prevention
Optimistic render from `localStorage` cache + silent server reconciliation.

### 2. Tab Close Data Loss
`beforeunload` fires `fetch({ keepalive: true })` to flush pending changes.

### 3. 409 Concurrency Conflict
Field-level last-write-wins merge: server wins on all fields except locally-changed ones.

### 4. Payload Size Bomb
8KB client-side guard (column max 10KB) prevents oversized payloads.

### 5. JWT Expired at Tab Close
Pending payload stored in `PENDING_SETTINGS_FLUSH` localStorage key. Flushed on next login.
This key is intentionally **excluded** from `AUTH_STORAGE_KEYS_TO_CLEAR` (survives logout).

---

## Override Control

Tenant admins control which settings individual admins can customize:

- **`AllowAdminThemeOverride`**: Global toggle (true/false)
- **`AllowedAdminSettingsJson`**: JSON array of whitelisted setting paths

Both fields are exposed via `PublicTenantBrandingDto` and enforced by the frontend merge engine.

---

## Server-Side Validation

`DashboardThemeJsonValidator` performs:
- **Key whitelist**: Only the 61 valid setting keys are accepted
- **Hex color format**: `#RRGGBB` or `#RRGGBBAA` only
- **String length limits**: Max 200 characters per string value
- **Numeric ranges**: Values constrained to valid ranges (e.g., 0-100 for opacity)

Applied in both `UpdateMyTenantSettingsCommandHandler` and `UpdateTenantSettingsCommandHandler`.

---

## Edition Feature Gating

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
| Cross-admin settings leak | `AUTH_STORAGE_KEYS_TO_CLEAR` wipes settings on logout |
| Raw `"theme"` key leak | `clearAllLocalStorage()` removes explicitly |
| Oversized payload | 8KB client + 10KB server limits |
| Admin modifies locked setting | Server validates keys against `AllowedAdminSettingsJson` |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | `fetch({ keepalive: true })` with JWT Authorization |
| JWT expired at tab close | Deferred flush via `PENDING_SETTINGS_FLUSH` |

---

## Key Files

| File | Purpose |
|---|---|
| `src/core/providers/useAdminSettingsSync.ts` | Server sync hook (5 edge case protections) |
| `src/core/providers/settings-provider.tsx` | 4-layer merge engine + changedField tracking |
| `src/core/providers/tenant-branding-provider.tsx` | Layer 3 sync + override control metadata |
| `src/core/settings/merge-engine.ts` | Core merge logic |
| `src/core/settings/types.ts` | 61 settings type definitions |
| `src/core/config/storage-keys.ts` | Centralized storage key definitions |
| `Identity.Application/Validation/DashboardThemeJsonValidator.cs` | Server-side validation |
| `Identity.Application/DTOs/Tenant/PublicTenantBrandingDto.cs` | Override control metadata DTO |

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/tenants/admins/my/settings` | Fetch current admin's dashboard settings |
| `PUT` | `/api/tenants/admins/my/settings` | Save admin's dashboard settings |
| `PUT` | `/api/tenants/{id}/settings` | Update tenant dashboard defaults (admin) |
| `GET` | `/api/tenants/my/branding` | Get branding + override control metadata |

> **See also:** [M11-dashboard-builder.md](../M11-dashboard-builder.md) for the detailed architecture guide.
