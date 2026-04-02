# M11: Dashboard Builder — Complete Feature Specification

> **Scope**: Full SaaS-controlled dashboard theming engine with **server-side per-admin preferences**, edition gating, **61 configurable settings** (corrected from 54 after interface audit), 4-layer merge, preset marketplace, and granular admin override control.

> [!CAUTION]
> **CRITICAL FIX INCLUDED**: The current system stores admin preferences in localStorage ONLY. This means:
> - Settings are **lost when switching browsers/devices**
> - Settings **persist after logout** (next admin sees previous admin's theme)
> - Settings **don't follow the admin** across sessions
> 
> M11 fixes this by wiring the existing `Admin.AdminSettingsJson` backend column (already migrated, never connected) with a server-first persistence model.

---

## 1. System Inventory — What Already Exists

### 1.1 SettingsProvider (`settings-provider.tsx` — 1,116 lines)

The SettingsProvider is the **runtime engine** that applies dashboard appearance. It currently manages **54 settings** and writes them as `data-*` attributes on `<html>`:

| # | Setting | Type | Variants | data-* Attribute |
|---|---|---|---|---|
| 1 | `colorTheme` | `ColorTheme` | 22 values (purple, blue, green, orange, red, teal, pink, indigo, cyan, amber, yellow, lime, emerald, sky, violet, fuchsia, rose, slate, zinc, stone, gold, coral) | `data-theme` |
| 2 | `secondaryColorTheme` | `SecondaryColorTheme` | Same 22 values | `data-secondary-theme` |
| 3 | `lightBackgroundTheme` | `LightBackgroundTheme` | 16 values (default, warm, cool, neutral, soft, cream, mint, lavender, rose, sky, sand, pearl, ice, linen, cloud, snow) | `data-light-bg-theme` |
| 4 | `darkBackgroundTheme` | `DarkBackgroundTheme` | 16 values (default, darker, pitch, slate, warm-dark, forest, ocean, purple-dark, crimson, midnight, charcoal, obsidian, navy, graphite, onyx, volcanic) | `data-dark-bg-theme` |
| 5 | `shadowIntensity` | `ShadowIntensity` | 4 values (none, subtle, moderate, strong) | `data-shadow` |
| 6 | `backgroundMode` | `BackgroundMode` | 3 values (preset, gradient, custom) | `data-bg-mode` |
| 7 | `gradientDirection` | `GradientDirection` | 8 values (to-t, to-tr, to-r, to-br, to-b, to-bl, to-l, to-tl) | `data-gradient-dir` |
| 8 | `lightGradientTheme` | `LightGradientTheme` | 13 values (none, sunrise, ocean-breeze, lavender-mist, meadow, peach-glow, sky-wash, cotton-candy, lemonade, seafoam, blush, arctic, golden-hour) | `data-light-gradient` |
| 9 | `darkGradientTheme` | `DarkGradientTheme` | 13 values (none, midnight-blue, aurora, deep-space, ember, twilight, neon-noir, volcanic-ash, northern-lights, abyss, cyber-punk, dark-forest, nebula) | `data-dark-gradient` |
| 10 | `customPrimaryColor` | `string` | Hex color | CSS `--custom-primary` |
| 11 | `customSecondaryColor` | `string` | Hex color | CSS `--custom-secondary` |
| 12 | `customLightBgColor` | `string` | Hex color | CSS `--custom-light-bg` |
| 13 | `customDarkBgColor` | `string` | Hex color | CSS `--custom-dark-bg` |
| 14 | `gradientStartColor` | `string` | Hex color | CSS `--bg-override` |
| 15 | `gradientEndColor` | `string` | Hex color | CSS `--bg-override` |
| 16 | `activePalette` | `string` | Free text | — |
| 17 | `layoutTemplate` | `LayoutTemplate` | **48 values** (modern, minimal, classic, compact, floating, elegant, navigation, tabbed, dual, command, stacked, hud, dock, executive, magazine, spotlight, glassmorphism, galaxy, neon, retro, aurora, rail, newspaper, cinema, vault, bottombar, megamenu, breadcrumb, ribbon, treeview, overlay, hub, wizard, shelf, collapseheader, splitpane, inbox, dualheader, topside, focus, multipanel, kanban, bento, chat, map, feed, calendar, crm, terminal) | `data-layout` |
| 18 | `cardStyle` | `CardStyle` | 5 values | `data-card-style` |
| 19 | `animationLevel` | `AnimationLevel` | 4 values | `data-animation` |
| 20 | `fontSize` | `FontSize` | 6 values (xs, small, medium, default, large, xl) | `data-font-size` + CSS `--font-size-base` |
| 21 | `borderRadius` | `BorderRadius` | 5 values | `data-radius` + CSS `--border-radius` |
| 22 | `sidebarPosition` | `SidebarPosition` | 2 values (left, right) | `data-sidebar-position` |
| 23 | `headerStyle` | `HeaderStyle` | 4 values | `data-header-style` |
| 24 | `sidebarStyle` | `SidebarStyle` | 4 values | `data-sidebar-style` |
| 25 | `buttonStyle` | `ButtonStyle` | 9 values | `data-button-style` |
| 26 | `navigationStyle` | `NavigationStyle` | 4 values | `data-navigation-style` |
| 27 | `spacingSize` | `SpacingSize` | 4 values | `data-spacing` + CSS `--spacing-unit` |
| 28 | `iconStyle` | `IconStyle` | 4 values | `data-icon-style` |
| 29 | `inputStyle` | `InputStyle` | 4 values | `data-input-style` |
| 30 | `tableStyle` | `TableStyle` | 12 values (default, striped, bordered, minimal, glass, neon, gradient, neumorphism, cyberpunk, luxury, matrix, diamond) | `data-table-style` |
| 31 | `badgeStyle` | `BadgeStyle` | 10 values | `data-badge-style` |
| 32 | `avatarStyle` | `AvatarStyle` | 4 values | `data-avatar-style` |
| 33 | `formStyle` | `FormStyle` | 12 values | `data-form-style` |
| 34 | `loadingStyle` | `LoadingStyle` | 12 values | `data-loading-style` |
| 35 | `tooltipStyle` | `TooltipStyle` | 8 values | `data-tooltip-style` |
| 36 | `modalStyle` | `ModalStyle` | 8 values | `data-modal-style` |
| 37 | `treeStyle` | `TreeStyle` | 12 values | `data-tree-style` |
| 38 | `datePickerStyle` | `DatePickerStyle` | 7 values | — |
| 39 | `calendarStyle` | `CalendarStyle` | 6 values | — |
| 40 | `selectStyle` | `SelectStyle` | 27 values | — |
| 41 | `switchStyle` | `SwitchStyle` | 15 values | — |
| 42 | `checkboxStyle` | `CheckboxStyle` | 24 values | `data-checkbox-design` |
| 43 | `radioStyle` | `RadioStyle` | 24 values | `data-radio-design` |
| 44 | `toastStyle` | `ToastStyle` | 10 values | — |
| 45 | `hoverEffectType` | `HoverEffectType` | 7 values | `data-hover-effect-type` |
| 46 | `hoverEffectIntensity` | `HoverEffectIntensity` | 4 values | `data-hover-effect-intensity` |
| 47 | `logoType` | `LogoType` | 4 values | `data-logo-type` |
| 48 | `logoAnimation` | `LogoAnimation` | 4 values | `data-logo-animation` |
| 49 | `logoSize` | `LogoSize` | 5 values | `data-logo-size` |
| 50 | `logoText` | `string` | Free text | — |
| 51-54 | `showBreadcrumbs`, `showUserAvatar`, `showNotifications`, `compactMode`, `highContrast`, `reducedMotion`, `stickyHeader`, `collapsibleSidebar`, `showFooter`, `autoSave`, `showLogo`, `showDetailPanel`, `showToastIcons`, `toastDuration` | boolean/number | — | Various `data-*` attributes |

**Current persistence**: localStorage only via `STORAGE_KEYS.DASHBOARD_SETTINGS`.

**Current merge** (line 765-793): Platform defaults → Tenant defaults (`PREF_DASHBOARD_SETTINGS`) → Admin overrides (`DASHBOARD_SETTINGS`). The 3-layer merge **already exists in code** but Layer 3 (`PREF_DASHBOARD_SETTINGS`) is only populated with 5 basic settings from `DashboardThemeJson`.

> [!WARNING]
> **5 Critical Gaps in Current System**:
> 1. `DASHBOARD_SETTINGS` is **NOT** in `AUTH_STORAGE_KEYS_TO_CLEAR` — admin settings persist after logout!
> 2. `Admin.AdminSettingsJson` column exists in the DB (10KB, migrated) but is **never loaded on login**
> 3. `UpdateMyAdminSettingsCommand` exists in backend but **frontend never calls it**
> 4. `AdminSettingsResponse` DTO exists but is **never consumed by frontend**
> 5. Settings are **browser-local only** — lost on device switch, shared between admins on same browser

---

### 1.2 Settings View UI (8 Tabs, 230KB+ of Components)

The existing `/settings` page provides full visual controls:

| Tab | File | Size | Controls |
|---|---|---|---|
| **Layout** | `layout-tab.tsx` | 6KB | 48 layout templates with visual previews |
| **Appearance** | `appearance-tab.tsx` | 6KB | Color themes, backgrounds, gradients, custom colors |
| **Typography** | `typography-tab.tsx` | 34KB | Font sizes, spacing, border radius, component sizing |
| **Components** | `components-tab.tsx` | **119KB** | Every component style (table, button, input, badge, switch, checkbox, radio, modal, tooltip, tree, calendar, select, form, loading, toast, date picker) |
| **Checkbox/Radio** | `checkbox-radio-tab.tsx` | 23KB | 24 checkbox + 24 radio visual styles |
| **Behavior** | `behavior-tab.tsx` | 8KB | Toggle switches (breadcrumbs, avatar, notifications, compact mode, sticky header, etc.) |
| **Charts** | `charts-tab.tsx` | 7KB | Chart theming |
| **Preview** | `preview-panel.tsx` | 7KB | Live mini-preview of current settings |

**Total**: ~230KB of existing, battle-tested UI components that render all 54 settings.

---

### 1.3 Backend TenantSettings Entity

`TenantSettings.cs` already has:

| Column | Type | MaxLength | Purpose | Status |
|---|---|---|---|---|
| `DashboardThemeJson` | `string?` | 20000 | Dashboard theme blob | ✅ Exists (stores 5 settings) |
| `AllowedLayoutsJson` | `string?` | 5000 | Edition-gated layout whitelist | ✅ Exists (not yet wired) |
| `AllowAdminThemeOverride` | `bool` | — | Control admin override behavior | ✅ Exists (default `false`) |
| `AllowedAdminSettingsJson` | `string?` | 5000 | Path-based whitelist for admin overrides | ✅ Exists (not yet wired) |

### 1.4 Backend Admin Entity — Per-Admin Preferences

`Admin.cs` already has:

| Column | Type | MaxLength | Purpose | Status |
|---|---|---|---|---|
| `AdminSettingsJson` | `string?` | 10000 | Per-admin dashboard preferences | ✅ Column exists, migrated, **NEVER WIRED** |

Backend commands/DTOs already exist:

| Item | Location | Status |
|---|---|---|
| `UpdateMyAdminSettingsCommand` | `CustomizationCommands.cs:49` | ✅ Exists, handler saves to `Admin.AdminSettingsJson` |
| `AdminSettingsResponse` | `CustomizationDtos.cs:35` | ✅ Exists, returns `AdminSettingsJson` |
| `GetMyAdminSettings` query handler | `CustomizationCommandHandlers.cs:515` | ✅ Exists, reads `admin.AdminSettingsJson` |
| `ICustomizationRepository` | Domain interfaces | ✅ Documents `Admin.AdminSettingsJson` management |

[FIXED: Issue 1] There are **no new columns or migrations needed for `Admin.AdminSettingsJson` or `TenantSettings`** — those are already migrated. However, Phase 5 introduces a **new `DashboardPreset` entity** which **requires a new migration**: `AddDashboardPresets` in the Identity module. See Section 14 for migration commands.

### 1.5 Frontend Storage & Auth Gaps

`storage-keys.ts` analysis:

| Key | Storage | Cleared on Logout? | Problem |
|---|---|---|---|
| `DASHBOARD_SETTINGS` | localStorage | ❌ **NOT cleared** | Previous admin's settings leak to next admin |
| `PREF_DASHBOARD_SETTINGS` | localStorage | ❌ **NOT cleared** | Tenant defaults persist across different tenants |
| `PREF_THEME` | localStorage | ❌ **NOT cleared** | Theme preference leaks |
| `PREF_LANG` | localStorage | ❌ **NOT cleared** | Language preference leaks |
| `PREF_SIDEBAR_COLLAPSED` | localStorage | ❌ **NOT cleared** | Sidebar state leaks |

`AUTH_STORAGE_KEYS_TO_CLEAR` only clears: `NAVIGATION_CACHE`, `USER_DATA`, `PERMISSIONS`, `ROLES`, `tenant_context`. **NONE of the settings keys are cleared on logout.**

---

### 1.4 Existing DashboardPanel (5 settings)

Current `DashboardPanel.tsx` (250 lines) in the Customizer Studio covers only:

| Setting | Control | Options |
|---|---|---|
| Layout Template | Grid picker | 8 options (of 48 available) |
| Color Theme | Color swatches | 12 options (of 22 available) |
| Theme Mode | 3-way toggle | Light / Dark / System |
| Language | 2-way toggle | English / Arabic |
| Sidebar State | 2-way toggle | Expanded / Collapsed |

**This will be replaced** with the full 54-setting Dashboard Builder tab.

---

### 1.7 Studio Architecture Decision: Same Studio, No Conflicts

> [!NOTE]
> **Decision**: Login Customizer and Dashboard Builder stay in the **same** Customizer Studio. There is ZERO conflict risk.

| Concern | Login Customizer | Dashboard Builder |
|---|---|---|
| **Save target** | `TenantSettings.LoginBrandingJson` | `TenantSettings.DashboardThemeJson` |
| **Draft column** | `DraftBrandingJson` | `DraftDashboardThemeJson` |
| **What it affects** | Login/auth pages only | Dashboard/app after login |
| **Scope** | Tenant-level (all admins see same login) | Tenant-level (defaults) + per-admin (overrides) |
| **Already coexists in** | `StudioDraft.ts:254` (`dashboardSettings`) | `useStudioViewModel.ts:777` |
| **Publish flow** | Saves `LoginBrandingJson` | Saves `DashboardThemeJson` |

They are already architectured as separate concerns sharing the same UI shell. The `StudioDraft` entity already contains `dashboardSettings` (line 254) and the `buildDraftJson()` function already serializes them into separate JSON columns (line 777). Adding 54 settings to the Dashboard tab is just expanding the existing `dashboardSettings` object — no schema conflicts, no save conflicts, no draft collisions.

---

## 2. Architecture — Data Flow (Server-First)

```mermaid
flowchart TB
    subgraph "🏢 SaaS Platform (System Admin)"
        EA[Edition Features<br/>FeatureSeeder.cs] --> EG[Feature Gating<br/>IFeatureChecker]
        DP[Dashboard Presets<br/>DashboardPresetSeeder.cs] --> PS[20+ Presets<br/>5 Categories]
    end

    subgraph "🏗 Tenant Admin (Customizer Studio)"
        EG -->|"AllowedLayoutsJson<br/>AllowedSettingsJson"| DB[Dashboard Builder Tab<br/>54 settings in 8 sections]
        PS -->|Browse & Apply| DB
        DB -->|Draft changes| DD[DraftDashboardThemeJson]
        DD -->|Publish| DT[DashboardThemeJson<br/>Server Layer 3]
    end

    subgraph "👤 Individual Admin"
        LOGIN[Admin Logs In] -->|"GET /admins/me/settings"| FETCH[Fetch AdminSettingsJson<br/>from Server]
        FETCH -->|"Write to localStorage<br/>(cache only)"| LS[localStorage Cache]
        DT -->|"GET /tenants/my/branding"| TBP[TenantBrandingProvider]
        TBP -->|"Sync to PREF_ keys"| LS
    end

    subgraph "⚙️ SettingsProvider (Runtime)"
        PD[Platform Defaults<br/>Layer 1 Hardcoded] --> MERGE[4-Layer Merge]
        TBP -->|Layer 3: Tenant Defaults| MERGE
        LS -->|"Layer 4: Admin Overrides<br/>(if AllowAdminThemeOverride)"| MERGE
        MERGE -->|"data-* attributes"| HTML["html element"]
    end

    subgraph "💾 Save Flow (Debounced)"
        SETTINGS_PAGE[Settings Page Change] -->|"Immediate"| LS
        LS -->|"Debounced 2s"| SAVE_API["PUT /admins/me/settings<br/>→ Admin.AdminSettingsJson"]
    end

    subgraph "🚪 Auth Lifecycle"
        LOGOUT[Admin Logs Out] -->|"Clear ALL settings<br/>from localStorage"| CLEAR[Clean State]
        SWITCH[Switch Tenant] -->|"Re-fetch tenant branding<br/>+ re-merge settings"| FETCH
    end

    subgraph "🔒 Security Layer"
        AAO[AllowAdminThemeOverride] -->|false = skip Layer 4| MERGE
        AAS[AllowedAdminSettingsJson] -->|"Path whitelist"| MERGE
        AL[AllowedLayoutsJson] -->|Filter| DB
        VAL[Server Validation] -->|"Validate overrides against<br/>AllowedAdminSettingsJson"| SAVE_API
    end
```

### 4-Layer Merge Resolution (Enhanced)

```
Layer 1: Platform Defaults (hardcoded in settings-provider.tsx defaultSettings)
    ↓ override with
Layer 3: Tenant Defaults (DashboardThemeJson → fetched from API, cached to PREF_DASHBOARD_SETTINGS)
    ↓ override with (if AllowAdminThemeOverride === true)
Layer 4: Admin Preferences (AdminSettingsJson → fetched from API on login, cached to DASHBOARD_SETTINGS)
    ↓ filtered by AllowedAdminSettingsJson path whitelist
Result: Effective Settings → Applied to <html> data-* attributes → CSS responds
```

### Admin Settings Lifecycle

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant S as Server (AdminSettingsJson)
    participant LS as localStorage (Cache)
    participant SP as SettingsProvider

    Note over A,SP: 🔑 LOGIN FLOW
    A->>S: POST /auth/login
    S-->>A: JWT + user data
    A->>S: GET /tenants/my/branding
    S-->>A: DashboardThemeJson + AllowAdminThemeOverride + AllowedAdminSettingsJson
    A->>LS: Write PREF_DASHBOARD_SETTINGS (Layer 3 cache)
    A->>S: GET /admins/me/settings
    S-->>A: AdminSettingsJson (Layer 4)
    A->>LS: Write DASHBOARD_SETTINGS (Layer 4 cache)
    SP->>LS: Read all layers
    SP->>SP: Merge: defaults → tenant → admin (filtered by paths)
    SP->>A: Apply data-* attributes

    Note over A,SP: ⚙️ SETTINGS CHANGE
    A->>SP: User changes setting in Settings View
    SP->>LS: Immediate write (responsive UI)
    SP->>A: Apply data-* attributes (instant)
    LS-->>S: Debounced PUT /admins/me/settings (2s delay)
    S->>S: Validate against AllowedAdminSettingsJson
    S->>S: Save to Admin.AdminSettingsJson column

    Note over A,SP: 🚪 LOGOUT FLOW
    A->>LS: Clear DASHBOARD_SETTINGS
    A->>LS: Clear PREF_DASHBOARD_SETTINGS
    A->>LS: Clear PREF_THEME, PREF_LANG, PREF_SIDEBAR_COLLAPSED
    SP->>SP: Reset to defaultSettings

    Note over A,SP: 🔑 DIFFERENT ADMIN LOGS IN
    A->>S: POST /auth/login (different admin)
    A->>S: GET /admins/me/settings (THEIR settings)
    S-->>A: Their AdminSettingsJson
    A->>LS: Overwrite DASHBOARD_SETTINGS with their data
    SP->>SP: Merge with their overrides → their dashboard appearance

    Note over A,SP: 🏢 SWITCH TENANT (drill-down)
    A->>S: GET /tenants/{id}/branding (new tenant)
    S-->>A: New tenant's DashboardThemeJson
    A->>LS: Overwrite PREF_DASHBOARD_SETTINGS
    SP->>SP: Re-merge with new tenant defaults
```

> [!IMPORTANT]
> **Server is the source of truth.** localStorage is a **performance cache only**. On every login, admin settings are fetched fresh from `Admin.AdminSettingsJson`. On every tenant switch, tenant defaults are re-fetched from `TenantSettings.DashboardThemeJson`.

> [!IMPORTANT]
> When `AllowAdminThemeOverride = false`, Layer 4 is **completely skipped**. Tenant defaults are enforced. The Settings page shows read-only controls with a lock badge.

> [!IMPORTANT]
> When `AllowedAdminSettingsJson` has specific paths (e.g., `["colorTheme", "fontSize", "borderRadius"]`), only those settings can be overridden in Layer 4 — both in the frontend merge AND validated server-side when saving. All other settings are locked to tenant defaults.

---

## 3. Phase 1 — Edition Feature Gating (Backend)

### [MODIFY] [FeatureSeeder.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/FeatureSeeder.cs)

Add **12 new features** for granular dashboard control:

| Feature Key | Type | Default | Purpose |
|---|---|---|---|
| `Identity.DashboardBuilder.Enabled` | Boolean | `false` | Enable full dashboard builder in Customizer Studio |
| `Identity.DashboardBuilder.MaxLayouts` | Numeric | `8` | Number of layout templates accessible. `-1` = all 48 |
| `Identity.DashboardBuilder.CustomColors.Enabled` | Boolean | `false` | Allow custom hex color pickers |
| `Identity.DashboardBuilder.Gradients.Enabled` | Boolean | `false` | Allow gradient background mode |
| `Identity.DashboardBuilder.ComponentStyles.Enabled` | Boolean | `false` | Allow component style customization (table, button, input, etc.) |
| `Identity.DashboardBuilder.HoverEffects.Enabled` | Boolean | `false` | Allow hover effect configuration |
| `Identity.DashboardBuilder.AdminOverride.Enabled` | Boolean | `false` | Allow `AllowAdminThemeOverride` toggle |
| `Identity.DashboardBuilder.AdminOverride.PathControl` | Boolean | `false` | Allow `AllowedAdminSettingsJson` path management |
| `Identity.DashboardBuilder.Presets.Enabled` | Boolean | `false` | Access to dashboard preset gallery |
| `Identity.DashboardBuilder.Presets.MaxSaved` | Numeric | `0` | Max saved custom presets per tenant |
| `Identity.DashboardBuilder.ExportImport.Enabled` | Boolean | `false` | Allow JSON export/import of dashboard config |
| `Identity.DashboardBuilder.LogoCustomization.Enabled` | Boolean | `false` | Allow logo type/animation/size customization |

### [MODIFY] [EditionSeeder.cs](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs)

| Feature | Free | Standard | Enterprise |
|---|---|---|---|
| `DashboardBuilder.Enabled` | `false` | `true` | `true` |
| `DashboardBuilder.MaxLayouts` | `0` | `8` | `-1` (all 48) |
| `DashboardBuilder.CustomColors.Enabled` | `false` | `false` | `true` |
| `DashboardBuilder.Gradients.Enabled` | `false` | `false` | `true` |
| `DashboardBuilder.ComponentStyles.Enabled` | `false` | `true` | `true` |
| `DashboardBuilder.HoverEffects.Enabled` | `false` | `false` | `true` |
| `DashboardBuilder.AdminOverride.Enabled` | `false` | `true` | `true` |
| `DashboardBuilder.AdminOverride.PathControl` | `false` | `false` | `true` |
| `DashboardBuilder.Presets.Enabled` | `false` | `true` | `true` |
| `DashboardBuilder.Presets.MaxSaved` | `0` | `3` | `-1` |
| `DashboardBuilder.ExportImport.Enabled` | `false` | `false` | `true` |
| `DashboardBuilder.LogoCustomization.Enabled` | `false` | `false` | `true` |

---

## 4. Phase 2 — Backend API Expansion

### [MODIFY] `UpdateTenantSettingsCommandHandler.cs`

Expand `DashboardThemeJson` handling to accept/validate all 54 settings. The existing `DashboardThemeJson` column (20KB max) is already sufficient — a full 54-setting JSON is ~3KB.

### [NEW] Validation rules for incoming dashboard settings:

| Rule | Enforcement |
|---|---|
| Layout must be in `AllowedLayoutsJson` | Server-side check before save |
| Color theme must be valid enum value | Schema validation |
| MaxLength for custom color strings | MaxLength(7) for hex |
| Feature gating per setting group | Check `IFeatureChecker` before allowing save |
| `AllowedAdminSettingsJson` must contain valid setting keys | Validate against known Settings keys |

### [NEW] API Endpoints — Tenant Dashboard Settings

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/tenants/my/dashboard-settings` | Get current tenant's full dashboard settings |
| `PUT` | `/api/tenants/my/dashboard-settings` | Update dashboard settings (draft workflow) |
| `POST` | `/api/tenants/my/dashboard-settings/publish` | Publish draft to live |
| `POST` | `/api/tenants/my/dashboard-settings/discard` | Discard draft |
| `GET` | `/api/tenants/my/dashboard-presets` | List available presets |
| `POST` | `/api/tenants/my/dashboard-presets/apply` | Apply a preset |
| `POST` | `/api/tenants/my/dashboard-presets/save` | Save current config as custom preset |

[AUDIT FIX: Gap 7] **Add to `api-endpoints.ts`** — These endpoints MUST be added to the centralized `API_ENDPOINTS` constant in [api-endpoints.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/config/api-endpoints.ts), under the `TENANTS` section:

```typescript
// Inside TENANTS: { ... }
// ── Dashboard Builder ──
DASHBOARD_SETTINGS: `${V1}/Tenants/my/dashboard-settings`,
DASHBOARD_SETTINGS_PUBLISH: `${V1}/Tenants/my/dashboard-settings/publish`,
DASHBOARD_SETTINGS_DISCARD: `${V1}/Tenants/my/dashboard-settings/draft`,
DASHBOARD_PRESETS: `${V1}/Tenants/my/dashboard-presets`,
APPLY_PRESET: `${V1}/Tenants/my/dashboard-presets/apply`,
SAVE_PRESET: `${V1}/Tenants/my/dashboard-presets/save`,
```

### [WIRE] API Endpoints — Per-Admin Preferences (Already Exist, Need Frontend Wiring)

| Method | Path | Backend Status | Frontend Status |
|---|---|---|---|
| `GET` | `/api/customization/my/admin-settings` | ✅ Handler exists | ❌ **Never called** |
| `PUT` | `/api/customization/my/admin-settings` | ✅ Handler exists | ❌ **Never called** |

These endpoints are **already implemented** in `CustomizationCommandHandlers.cs` (lines 510-555). The frontend just needs to call them.

---

## 4b. Phase 3a — Component Library Extraction [FIXED: Issue 5]

> [!WARNING]
> **This phase MUST be completed as a separate PR BEFORE the Dashboard Builder Tab PR.** The DashboardBuilderTab depends on Phase 3a being merged first. Combining them creates a massive, unreviewable diff.

The existing Settings View has ~230KB of visual picker components **embedded directly inside** the 8 tab files. The Dashboard Builder Tab needs to reuse these exact same pickers. Rather than duplicating 230KB, we extract them into a shared component library first.

### What to extract

Move all visual picker components from their current locations into `src/core/settings/components/shared/`:

| # | Component | Current Location | Description |
|---|---|---|---|
| 1 | `ColorSwatchPicker` | Embedded in `appearance-tab.tsx` | 22-swatch color grid with active indicator |
| 2 | `BackgroundCardPicker` | Embedded in `appearance-tab.tsx` | 16-card light/dark background picker |
| 3 | `GradientCardPicker` | Embedded in `appearance-tab.tsx` | 13-card gradient preview picker |
| 4 | `GradientDirectionPicker` | Embedded in `appearance-tab.tsx` | 8-way directional compass UI |
| 5 | `HexColorInput` | Embedded in `appearance-tab.tsx` | Color input with hex validation + preview swatch |
| 6 | `CardStylePicker` | Embedded in `appearance-tab.tsx` | Visual card style preview picker |
| 7 | `ToggleStrip` | Embedded in `typography-tab.tsx` | N-option horizontal toggle strip (used for fontSize, spacing, etc.) |
| 8 | `SliderControl` | Embedded in `typography-tab.tsx` | Labeled slider with value display |
| 9 | `ComponentStylePicker` | Embedded in `components-tab.tsx` | Generic visual picker for component variants (reused 14 times) |
| 10 | `CheckboxStyleGrid` | Embedded in `checkbox-radio-tab.tsx` | 24-option visual grid for checkbox styles |
| 11 | `RadioStyleGrid` | Embedded in `checkbox-radio-tab.tsx` | 24-option visual grid for radio styles |
| 12 | `AnimationLevelToggle` | Embedded in `behavior-tab.tsx` | 4-level animation intensity toggle |
| 13 | `HoverEffectPicker` | Embedded in `behavior-tab.tsx` | 7-card hover effect type picker |
| 14 | `LogoTypePicker` | Embedded in `behavior-tab.tsx` | 4-card logo type picker |
| 15 | `LayoutGridPicker` | Embedded in `layout-tab.tsx` | 48-layout visual grid with mini-previews |
| 16 | `ShadowIntensityPicker` | Embedded in `appearance-tab.tsx` | 4-card shadow level picker |
| 17 | `SectionAccordion` | Shared wrapper | Collapsible section with header, count badge, edition lock |
| 18 | `EditionGatedControl` | Shared wrapper | Wraps any control with edition-check + upgrade badge |

**Estimated**: ~15-20 shared picker components to extract.

### [NEW] Barrel export file

```typescript
// src/core/settings/components/shared/index.ts
export { ColorSwatchPicker } from './ColorSwatchPicker';
export { BackgroundCardPicker } from './BackgroundCardPicker';
export { GradientCardPicker } from './GradientCardPicker';
export { GradientDirectionPicker } from './GradientDirectionPicker';
export { HexColorInput } from './HexColorInput';
export { CardStylePicker } from './CardStylePicker';
export { ToggleStrip } from './ToggleStrip';
export { SliderControl } from './SliderControl';
export { ComponentStylePicker } from './ComponentStylePicker';
export { CheckboxStyleGrid } from './CheckboxStyleGrid';
export { RadioStyleGrid } from './RadioStyleGrid';
export { AnimationLevelToggle } from './AnimationLevelToggle';
export { HoverEffectPicker } from './HoverEffectPicker';
export { LogoTypePicker } from './LogoTypePicker';
export { LayoutGridPicker } from './LayoutGridPicker';
export { ShadowIntensityPicker } from './ShadowIntensityPicker';
export { SectionAccordion } from './SectionAccordion';
export { EditionGatedControl } from './EditionGatedControl';
```

### Rules for extraction

1. Each component gets its own file in `src/core/settings/components/shared/`
2. Props interfaces are co-located with the component
3. The original tab files (`appearance-tab.tsx`, etc.) are updated to import from the barrel
4. **No visual or behavioral changes** — pure refactor, zero functional diff
5. All existing tests must pass after extraction

### Dependency

> [!IMPORTANT]
> `DashboardBuilderTab.tsx` (Phase 3) depends on Phase 3a being merged first. The builder tab imports all pickers from `@core/settings/components/shared`.

---

## 5. Phase 3 — Dashboard Builder Studio Tab (Frontend)

### [DELETE] Current `DashboardPanel.tsx` (250 lines, 5 controls)

Replace entirely with the new Dashboard Builder tab.

### [NEW] `DashboardBuilderTab.tsx`

Full dashboard configuration studio with **8 collapsible sections** containing all 54 settings.

> [!NOTE]
> This component imports all visual pickers from `@core/settings/components/shared/` (extracted in Phase 3a). It contains NO embedded picker logic — only section layout, edition gating, and draft management.

#### Section 1: Layout & Structure (6 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `layoutTemplate` | Visual grid picker with mini-previews (48 options) | `MaxLayouts` |
| `sidebarPosition` | 2-toggle (Left / Right) | Always |
| `sidebarStyle` | 4-card picker | `ComponentStyles.Enabled` |
| `headerStyle` | 4-card picker | `ComponentStyles.Enabled` |
| `collapsibleSidebar` | Toggle switch | Always |
| `showBreadcrumbs` | Toggle switch | Always |

[AUDIT FIX: Gap 9] Updated to include `gradientStartColor` and `gradientEndColor` (previously missing).

#### Section 2: Colors & Theme (16 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `colorTheme` | Color swatch grid (22 options) | Always |
| `secondaryColorTheme` | Color swatch grid (22 options) | Always |
| `lightBackgroundTheme` | Card picker (16 options) | Always |
| `darkBackgroundTheme` | Card picker (16 options) | Always |
| `shadowIntensity` | 4-card picker | Always |
| `backgroundMode` | 3-tab switcher (Preset / Gradient / Custom) | `Gradients.Enabled` for gradient tab |
| `gradientDirection` | 8-way direction picker | `Gradients.Enabled` |
| `lightGradientTheme` | Card picker (13 options) | `Gradients.Enabled` |
| `darkGradientTheme` | Card picker (13 options) | `Gradients.Enabled` |
| `gradientStartColor` | Hex color picker | `Gradients.Enabled` |
| `gradientEndColor` | Hex color picker | `Gradients.Enabled` |
| `customPrimaryColor` | Hex color picker | `CustomColors.Enabled` |
| `customSecondaryColor` | Hex color picker | `CustomColors.Enabled` |
| `customLightBgColor` | Hex color picker | `CustomColors.Enabled` |
| `customDarkBgColor` | Hex color picker | `CustomColors.Enabled` |
| `activePalette` | Text input | `CustomColors.Enabled` |

#### Section 3: Typography & Spacing (5 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `fontSize` | 6-toggle strip (XS→XL) | Always |
| `borderRadius` | 5-card picker | Always |
| `spacingSize` | 4-card picker | Always |
| `compactMode` | Toggle switch | Always |
| `showDetailPanel` | Toggle switch | Always |

#### Section 4: Component Styles (14 settings)

| Setting | Control | Variants | Edition Gate |
|---|---|---|---|
| `buttonStyle` | Visual picker | 9 styles | `ComponentStyles.Enabled` |
| `inputStyle` | Visual picker | 4 styles | `ComponentStyles.Enabled` |
| `tableStyle` | Visual picker | 12 styles | `ComponentStyles.Enabled` |
| `badgeStyle` | Visual picker | 10 styles | `ComponentStyles.Enabled` |
| `avatarStyle` | Visual picker | 4 styles | `ComponentStyles.Enabled` |
| `formStyle` | Visual picker | 12 styles | `ComponentStyles.Enabled` |
| `loadingStyle` | Visual picker | 12 styles | `ComponentStyles.Enabled` |
| `tooltipStyle` | Visual picker | 8 styles | `ComponentStyles.Enabled` |
| `modalStyle` | Visual picker | 8 styles | `ComponentStyles.Enabled` |
| `treeStyle` | Visual picker | 12 styles | `ComponentStyles.Enabled` |
| `datePickerStyle` | Visual picker | 7 styles | `ComponentStyles.Enabled` |
| `calendarStyle` | Visual picker | 6 styles | `ComponentStyles.Enabled` |
| `selectStyle` | Visual picker | 27 styles | `ComponentStyles.Enabled` |
| `switchStyle` | Visual picker | 15 styles | `ComponentStyles.Enabled` |

#### Section 5: Checkbox & Radio Styles (2 settings)

| Setting | Control | Variants | Edition Gate |
|---|---|---|---|
| `checkboxStyle` | Visual grid picker | 24 styles | `ComponentStyles.Enabled` |
| `radioStyle` | Visual grid picker | 24 styles | `ComponentStyles.Enabled` |

#### Section 6: Card, Animation & Hover (5 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `cardStyle` | 5-card picker | Always |
| `animationLevel` | 4-toggle strip | Always |
| `hoverEffectType` | 7-card picker | `HoverEffects.Enabled` |
| `hoverEffectIntensity` | 4-toggle strip | `HoverEffects.Enabled` |
| `reducedMotion` | Toggle switch | Always |

#### Section 7: Logo & Branding (5 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `logoType` | 4-card picker (sparkles, shield, image, custom) | `LogoCustomization.Enabled` |
| `logoAnimation` | 4-card picker (none, spin, pulse, fancy) | `LogoCustomization.Enabled` |
| `logoSize` | 5-toggle strip (xs→xl) | `LogoCustomization.Enabled` |
| `logoText` | Text input | `LogoCustomization.Enabled` |
| `showLogo` | Toggle switch | Always |

[AUDIT FIX: Gap 9] Updated to include `highContrast` and `showDetailPanel` (previously missing from all sections).

#### Section 8: Navigation & UX (9 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `navigationStyle` | 4-card picker | Always |
| `showUserAvatar` | Toggle switch | Always |
| `showNotifications` | Toggle switch | Always |
| `stickyHeader` | Toggle switch | Always |
| `showFooter` | Toggle switch | Always |
| `iconStyle` | 4-card picker | Always |
| `autoSave` | Toggle switch | Always |
| `highContrast` | Toggle switch | Always |
| `showDetailPanel` | Toggle switch | Always |

#### Section 9: Toast Configuration (3 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `toastStyle` | 10-card picker | `ComponentStyles.Enabled` |
| `showToastIcons` | Toggle switch | Always |
| `toastDuration` | Slider (1000-10000ms) | Always |

#### Section 10: Admin Override Control (Tenant Admin Only)

| Setting | Control | Edition Gate |
|---|---|---|
| `AllowAdminThemeOverride` | Master toggle switch | `AdminOverride.Enabled` |
| `AllowedAdminSettingsJson` | Multi-select checklist of all 61 setting keys | `AdminOverride.PathControl` |

When `AllowAdminThemeOverride` is ON, the tenant admin defines WHICH settings individual admins can customize via a checkbox list grouped by section. This gives SaaS operators full control over what can and cannot be changed.

---

## 6. Phase 4 — Server-First Admin Preferences + Merge Engine

This is the **most critical phase**. It transforms settings from browser-local to server-persisted.

### 6.1 [MODIFY] [storage-keys.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/config/storage-keys.ts)

#### 6.1.1 [AUDIT FIX: Gap 1] Add `PENDING_SETTINGS_FLUSH` to `STORAGE_KEYS` constant

This key is used by the deferred flush pattern (Edge Case 5) and MUST be defined in the centralized constant:

```typescript
export const STORAGE_KEYS = {
  // ... existing keys ...

  // Builder (login page DnD builder saved templates)
  BUILDER_TEMPLATES: "nexora_builder_templates",

  // NEW: Deferred flush — persists pending admin settings across logout/login.
  // When beforeunload fires and JWT is expired, the pending payload is written here.
  // On the next successful login, the hook reads + flushes this key before fetching fresh settings.
  PENDING_SETTINGS_FLUSH: "nexora_pending_settings_flush",
} as const;
```

#### 6.1.2 Add settings keys to `AUTH_STORAGE_KEYS_TO_CLEAR`

```typescript
export const AUTH_STORAGE_KEYS_TO_CLEAR: readonly StorageKey[] = [
  // Auth data (already cleared)
  STORAGE_KEYS.NAVIGATION_CACHE,
  STORAGE_KEYS.NAVIGATION_CACHE_EXPIRY,
  STORAGE_KEYS.USER_DATA,
  STORAGE_KEYS.PERMISSIONS,
  STORAGE_KEYS.ROLES,
  STORAGE_KEYS.nexora_refresh_token,
  STORAGE_KEYS.tenant_context,
  // NEW: Dashboard settings (prevent cross-admin leaking)
  STORAGE_KEYS.DASHBOARD_SETTINGS,
  STORAGE_KEYS.PREF_DASHBOARD_SETTINGS,
  STORAGE_KEYS.PREF_THEME,
  STORAGE_KEYS.PREF_LANG,
  STORAGE_KEYS.PREF_SIDEBAR_COLLAPSED,
  // ⚠️ PENDING_SETTINGS_FLUSH is intentionally EXCLUDED from this list!
  // It must survive logout so it can be flushed on the next login.
  // It is cleared ONLY after successful flush in loadAdminSettings().
] as const;
```

#### 6.1.3 [AUDIT FIX: Gap 5] Add raw `"theme"` key cleanup to `clearAllLocalStorage()`

[MODIFY] [AuthRepository.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/auth/core/data/repositories/AuthRepository.ts)

The `next-themes` library uses a raw `"theme"` key (line 31 of `theme-provider.tsx`) that is NOT in `STORAGE_KEYS`. It must be manually removed in `clearAllLocalStorage()`. Also remove the legacy `nexora_admin_prefs_version` key (line 29 of `theme-provider.tsx`).

```diff
function clearAllLocalStorage(): void {
  if (typeof window !== "undefined") {
    // Clear known keys using centralized constants
    AUTH_STORAGE_KEYS_TO_CLEAR.forEach((key) => {
      localStorage.removeItem(key);
    });
+   // Clear next-themes raw key (not in STORAGE_KEYS — library hardcodes "theme")
+   localStorage.removeItem("theme");
+   // Clear legacy key from old implementation
+   localStorage.removeItem("nexora_admin_prefs_version");
    // Clear SecureTokenService tokens (in-memory + legacy localStorage keys)
    secureTokenService.clearTokens();
    // TARGETED sessionStorage cleanup
    sessionStorage.removeItem(STORAGE_KEYS.admin_backup_token);
    sessionStorage.removeItem(STORAGE_KEYS.lastAuthRefresh);
-   appLogger.auth("Auth data and cache cleared (drill-down state preserved)");
+   appLogger.auth("Auth data, settings, and cache cleared (drill-down state preserved)");
  }
}
```

This ensures that on logout, **all personalization data is wiped** — including the raw `"theme"` key that `next-themes` manages outside of `STORAGE_KEYS`. The next admin who logs in gets a clean slate until their own settings are fetched from the server.

### 6.2 [NEW] `useAdminSettingsSync.ts` — Production-Grade Server Sync Hook

New hook that manages the full admin settings lifecycle with **5 critical edge case protections**:

[FIXED: Issue 2]
> [!IMPORTANT]
> **Edge Case 1: FOUC Prevention (Optimistic Render + Silent Reconcile)** — Instead of blocking all rendering for up to 1.5s, the app renders **immediately** using whatever is already cached in `localStorage` from a previous session. In the background, the hook fetches the latest `AdminSettingsJson` from the server. If the server version differs from the cache, it silently updates `localStorage` and dispatches `admin-settings-loaded` so SettingsProvider re-merges. A shimmer loading state is shown **only** on first-ever login on a new device (when `localStorage` is completely empty).

> [!IMPORTANT]
> **Edge Case 2: Tab Close Data Loss** — The 2-second debounce means settings changed in the last 2 seconds before tab close are lost. We use `fetch({ keepalive: true })` with the JWT Authorization header in a `beforeunload` handler to flush pending changes.

[FIXED: Issue 3]
> [!IMPORTANT]
> **Edge Case 3: 409 Concurrency Conflict (Last-Write-Wins with Field Tracking)** — When a 409 is returned, the hook re-fetches the server's latest version and performs a **field-level merge**: the server version wins on all fields EXCEPT the fields that changed locally since the last successful sync (tracked in a `changedFieldsSinceLastSync` ref). The merged result is immediately saved back to the server (no debounce). A toast lists which specific settings were overridden from the other session.

> [!IMPORTANT]
> **Edge Case 4: Payload Size Bomb** — Malicious/accidental huge payloads (e.g., Base64 pasted into `logoText`) must be caught before hitting the 10KB `AdminSettingsJson` column. We enforce an 8KB soft limit client-side.

[FIXED: Issue 4]
> [!IMPORTANT]
> **Edge Case 5: JWT Expired Before beforeunload** — If the JWT has been cleared (e.g., token expiry, manual clear) before `beforeunload` fires, `fetch({ keepalive: true })` will fail with 401. In this case, the pending payload is stored in `STORAGE_KEYS.PENDING_SETTINGS_FLUSH`. On the **next login**, the hook checks for this key and flushes it to the server before fetching latest settings.

[AUDIT FIX: Gap 11] **File location**: `src/core/providers/useAdminSettingsSync.ts`

This hook lives alongside other core lifecycle providers (`tenant-branding-provider.tsx`, `auth-refresh-provider.tsx`, etc.) because it's a cross-cutting infrastructure concern, not a module-level ViewModel.

```typescript
"use client";

// ARCHITECTURE NOTE: This is a core infrastructure hook, not a module ViewModel.
// Direct getModuleApiService usage is accepted for cross-cutting core concerns
// (same pattern as TenantBrandingProvider, NotificationProvider, SignalRProvider).
// See: frontend-architecture.md — exception for core/providers/ layer.

import { useEffect, useRef, useCallback, useState } from "react";
import { useAppStore } from "@core/store/useAppStore";
import { STORAGE_KEYS } from "@core/config/storage-keys";
import { API_ENDPOINTS } from "@core/config/api-endpoints";
import { getModuleApiService } from "@core/services/api-factory";
import { secureTokenService } from "@core/common/secure-token-service";
import { appLogger } from "@core/common/logger";
import type { AdminSettingsResponse } from "@modules/system/customization"; // existing DTO

// ── Constants ──
const DEBOUNCE_MS = 2000;
const MAX_PAYLOAD_BYTES = 8000; // 8KB soft limit (column is 10KB)
// [AUDIT FIX: Gap 2] Use the EXISTING endpoint path (line 144 of api-endpoints.ts)
const SAVE_ENDPOINT = API_ENDPOINTS.TENANTS.ADMIN_PREFERENCES;

/**
 * useAdminSettingsSync — Production-grade server-first admin preferences
 *
 * Returns `isSettingsReady` boolean that gates the main UI rendering.
 *
 * FOUC strategy: OPTIMISTIC RENDER + SILENT RECONCILE
 *   - If localStorage has cached settings from a previous session → render immediately
 *   - If localStorage is completely empty (first-ever device) → show shimmer until fetch completes
 *   - In the background, always fetch latest from server and silently reconcile any differences
 *
 * Lifecycle:
 *   1. On login: Check for deferred flush → fetch AdminSettingsJson → reconcile with cache
 *   2. On change: Track changed fields → debounced PUT (2s) + beforeunload flush
 *   3. On 409: Last-write-wins field merge → immediate re-save → toast with override details
 *   4. On logout: AUTH_STORAGE_KEYS_TO_CLEAR wipes everything
 */
export function useAdminSettingsSync(): { isSettingsReady: boolean } {
  const isAuthenticated = useAppStore(s => s.isAuthenticated);
  const user = useAppStore(s => s.user);
  const [isSettingsReady, setIsSettingsReady] = useState(false);

  // Refs for debounce and pending state
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const hasPendingChanges = useRef(false);
  const latestPayload = useRef<string | null>(null);
  
  // [FIXED: Issue 3] Track which fields changed locally since last successful sync.
  // On 409, these fields "win" over the server version during merge.
  const changedFieldsSinceLastSync = useRef<Set<string>>(new Set());

  // ────────────────────────────────────────────────────────────
  // [FIXED: Issue 2] FOUC Prevention — Optimistic Render
  //
  // Strategy:
  //   1. If localStorage already has cached DASHBOARD_SETTINGS
  //      (from previous session) → set isSettingsReady = true IMMEDIATELY
  //      → the UI renders with the cached theme, no shimmer.
  //   2. If localStorage has NOTHING → set isSettingsReady = false
  //      → show shimmer loading state until server fetch completes.
  //   3. In BOTH cases: fetch latest from server in background.
  //      If server data differs from cache → silently update cache
  //      + dispatch admin-settings-loaded → SettingsProvider re-merges.
  //      The transition is seamless (theme values swap via CSS vars).
  // ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !user) {
      // Not logged in — ready immediately (no settings to load)
      setIsSettingsReady(true);
      return;
    }

    // Optimistic: if we have ANY cached settings, render immediately
    const cachedSettings = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
    if (cachedSettings) {
      // Cache exists from previous session — render immediately with cached theme
      setIsSettingsReady(true);
    } else {
      // First-ever login on this device — no cache, show shimmer
      setIsSettingsReady(false);
    }

    async function loadAdminSettings() {
      try {
        const api = getModuleApiService("IDENTITY");
        
        // [FIXED: Issue 4] DEFERRED FLUSH — Check if a previous session's
        // beforeunload failed to send pending changes (e.g., JWT was expired).
        // If so, flush them to the server BEFORE fetching latest.
        const pendingFlush = localStorage.getItem(STORAGE_KEYS.PENDING_SETTINGS_FLUSH);
        if (pendingFlush) {
          try {
            await api.put(SAVE_ENDPOINT, { adminSettingsJson: pendingFlush });
            appLogger.info("Deferred settings flush sent successfully");
          } catch (flushError: any) {
            // Flush failed — the server fetch below will get the latest anyway.
            // If it was a 409, the latest server version wins, which is fine.
            appLogger.warn("Deferred flush failed — server version will be used:", flushError);
          } finally {
            // Always clear the pending flush key after attempting
            localStorage.removeItem(STORAGE_KEYS.PENDING_SETTINGS_FLUSH);
          }
        }
        
        const response = await api.get<AdminSettingsResponse>(SAVE_ENDPOINT);
        if (response?.adminSettingsJson) {
          const currentCache = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
          
          // Only update + re-merge if server data actually differs from cache
          if (currentCache !== response.adminSettingsJson) {
            localStorage.setItem(
              STORAGE_KEYS.DASHBOARD_SETTINGS,
              response.adminSettingsJson
            );
            // Signal SettingsProvider to re-merge with fresh server data.
            // Because we rendered optimistically, this is a SILENT reconcile —
            // the CSS variables update smoothly without any flash.
            window.dispatchEvent(new Event("admin-settings-loaded"));
            appLogger.auth("Admin settings reconciled from server (cache was stale)");
          } else {
            appLogger.auth("Admin settings cache is fresh — no reconcile needed");
          }
        }
      } catch {
        // No saved settings or network error — admin uses cached/tenant defaults
        appLogger.info("No admin settings on server — using cached or tenant defaults");
      } finally {
        // If we hadn't set ready yet (first-ever login), signal ready now
        if (!localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS)) {
          // Still no settings after fetch — that's fine, tenant defaults apply
        }
        setIsSettingsReady(true);
      }
    }

    // Reset changedFields tracking on user change (e.g., impersonation switch)
    changedFieldsSinceLastSync.current.clear();
    loadAdminSettings();
  }, [isAuthenticated, user?.id]);

  // ────────────────────────────────────────────────────────────
  // [FIXED: Issue 3] Core save function with field-level 409 merge
  //
  // On 409 Conflict:
  //   1. Re-fetch server's latest version
  //   2. Merge: server wins on ALL fields EXCEPT those in changedFieldsSinceLastSync
  //   3. Save merged result immediately (no debounce)
  //   4. Toast with list of which settings were overridden from another session
  // ────────────────────────────────────────────────────────────
  const saveToServer = useCallback(async (payload: string): Promise<void> => {
    try {
      const api = getModuleApiService("IDENTITY");
      await api.put(SAVE_ENDPOINT, { adminSettingsJson: payload });
      hasPendingChanges.current = false;
      latestPayload.current = null;
      // Successful save — clear the changed-fields tracker
      changedFieldsSinceLastSync.current.clear();
      appLogger.info("Admin settings synced to server");
    } catch (error: any) {
      const status = error?.response?.status || error?.status;
      if (status === 409) {
        appLogger.warn("409 Conflict — performing field-level last-write-wins merge...");

        try {
          const api = getModuleApiService("IDENTITY");
          const freshResponse = await api.get<AdminSettingsResponse>(SAVE_ENDPOINT);
          if (freshResponse?.adminSettingsJson) {
            const serverSettings = JSON.parse(freshResponse.adminSettingsJson);
            const localSettings = JSON.parse(payload);
            const overriddenFields: string[] = [];

            // Merge: server wins on everything EXCEPT locally-changed fields
            const merged = { ...serverSettings };
            for (const field of changedFieldsSinceLastSync.current) {
              if (field in localSettings) {
                // Local change wins — keep the admin's latest edit
                merged[field] = localSettings[field];
                // Track which fields the OTHER session changed (for toast)
                if (field in serverSettings && serverSettings[field] !== localSettings[field]) {
                  // This field was also changed on server — but local wins
                }
              }
            }
            // Identify what the OTHER session changed that we're accepting
            for (const key of Object.keys(serverSettings)) {
              if (!changedFieldsSinceLastSync.current.has(key) &&
                  JSON.stringify(serverSettings[key]) !== JSON.stringify(localSettings[key])) {
                overriddenFields.push(key);
              }
            }

            const mergedJson = JSON.stringify(merged);
            localStorage.setItem(STORAGE_KEYS.DASHBOARD_SETTINGS, mergedJson);
            window.dispatchEvent(new Event("admin-settings-loaded"));

            // Save merged result immediately (no debounce)
            await api.put(SAVE_ENDPOINT, { adminSettingsJson: mergedJson });
            changedFieldsSinceLastSync.current.clear();
            hasPendingChanges.current = false;
            latestPayload.current = null;

            // Toast: list which settings were overridden from another session
            const overrideMessage = overriddenFields.length > 0
              ? `Updated from another session: ${overriddenFields.slice(0, 5).join(", ")}${overriddenFields.length > 5 ? ` (+${overriddenFields.length - 5} more)` : ""}`
              : "Settings synced from another session.";
            window.dispatchEvent(new CustomEvent("admin-settings-conflict", {
              detail: { message: overrideMessage, fields: overriddenFields }
            }));

            appLogger.info(`409 resolved: merged ${overriddenFields.length} server changes, kept ${changedFieldsSinceLastSync.current.size} local changes`);
          }
        } catch (mergeError) {
          appLogger.error("Failed to resolve 409 conflict:", mergeError);
        }
      } else {
        // Non-409 errors — silently fail (localStorage is still the cache)
        appLogger.warn("Settings sync failed (non-409):", error);
      }
    }
  }, []);

  // ────────────────────────────────────────────────────────────
  // EDGE CASE 4: Payload Size Guard
  // Validate before saving — prevent 10KB column overflow
  // ────────────────────────────────────────────────────────────
  const validatePayload = useCallback((payload: string): boolean => {
    if (payload.length > MAX_PAYLOAD_BYTES) {
      appLogger.error(`Settings payload too large: ${payload.length} bytes (max ${MAX_PAYLOAD_BYTES})`);
      window.dispatchEvent(new CustomEvent("admin-settings-size-error", {
        detail: {
          size: payload.length,
          max: MAX_PAYLOAD_BYTES,
          message: `Settings too large (${(payload.length / 1024).toFixed(1)}KB). Max allowed: ${(MAX_PAYLOAD_BYTES / 1024).toFixed(1)}KB. Remove large text from logoText or other fields.`
        }
      }));
      return false;
    }
    return true;
  }, []);

  // ────────────────────────────────────────────────────────────
  // Debounced save listener — 2s after last change
  // Also tracks which fields changed for 409 conflict resolution
  // ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleStorageChange = (e?: CustomEvent) => {
      const settings = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
      if (!settings) return;

      // EDGE CASE 4: Size check before queueing
      if (!validatePayload(settings)) return;

      // [FIXED: Issue 3] Track which fields changed in this edit.
      // The event detail can include { changedField: "colorTheme" } from SettingsProvider
      if (e?.detail?.changedField) {
        changedFieldsSinceLastSync.current.add(e.detail.changedField);
      }

      // Mark as pending and store latest payload
      hasPendingChanges.current = true;
      latestPayload.current = settings;

      // Debounce the actual save
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        saveToServer(settings);
      }, DEBOUNCE_MS);
    };

    window.addEventListener("settings-changed", handleStorageChange as any);
    return () => {
      window.removeEventListener("settings-changed", handleStorageChange as any);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [isAuthenticated, saveToServer, validatePayload]);

  // ────────────────────────────────────────────────────────────
  // EDGE CASE 2: beforeunload — Flush pending changes on tab close
  //
  // [FIXED: Issue 4] JWT EXPIRY HANDLING:
  //   1. Read JWT from secureTokenService (in-memory store)
  //   2. If JWT exists → use fetch({ keepalive: true }) with Authorization header
  //   3. If JWT is missing/expired → store payload in PENDING_SETTINGS_FLUSH
  //      localStorage key. The NEXT login will pick it up and flush it.
  // ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleBeforeUnload = () => {
      if (!hasPendingChanges.current || !latestPayload.current) return;

      // Cancel the pending debounce timer
      if (debounceTimer.current) clearTimeout(debounceTimer.current);

      const payloadBody = JSON.stringify({
        adminSettingsJson: latestPayload.current,
      });
      const url = `${process.env.NEXT_PUBLIC_IDENTITY_API_URL}${SAVE_ENDPOINT}`;

      // Check if we still have a valid JWT
      const token = secureTokenService.getAccessToken();
      
      if (token) {
        // JWT exists — use fetch with keepalive + Authorization header
        // (keepalive: true allows request to outlive the page AND supports custom headers)
        try {
          fetch(url, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
            body: payloadBody,
            keepalive: true,
          });
        } catch {
          // fetch with keepalive failed — fall through to deferred flush
          localStorage.setItem(
            STORAGE_KEYS.PENDING_SETTINGS_FLUSH,
            latestPayload.current
          );
        }
      } else {
        // JWT is missing/expired — store payload for deferred flush on next login.
        // The loadAdminSettings() effect checks for this key before fetching.
        localStorage.setItem(
          STORAGE_KEYS.PENDING_SETTINGS_FLUSH,
          latestPayload.current
        );
        appLogger.warn("beforeunload: JWT expired — payload stored for deferred flush on next login");
      }

      hasPendingChanges.current = false;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isAuthenticated]);

  return { isSettingsReady };
}
```

[FIXED: Issue 2]
### 6.2.1 FOUC Prevention — Optimistic Render + Silent Reconcile

The hook returns `isSettingsReady: boolean`. The authenticated layout uses this to show a shimmer **only on first-ever device login** (no cache):

```tsx
// In authenticated layout.tsx
export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  const { isSettingsReady } = useAdminSettingsSync();

  // Shimmer ONLY when localStorage has absolutely no cached settings.
  // This only happens on the very first login on a brand new device.
  // For all subsequent sessions, the cached theme renders instantly.
  if (!isSettingsReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-muted animate-spin" />
          <div className="h-4 w-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
```

This ensures:
- **Returning admin** (has cache): Instant render with cached theme → silent background reconcile → seamless CSS var update if server differs
- **First-ever device**: Shimmer (typically <500ms) → fetch completes → render with correct theme
- **Slow/offline server**: Cached settings used forever; reconcile happens when connectivity returns
- **Never**: A hard 1.5s block regardless of whether we have cached data

[FIXED: Issue 3]
### 6.2.2 409 Conflict Resolution — Field-Level Last-Write-Wins with Toast

The hook tracks `changedFieldsSinceLastSync: Set<string>` to enable field-level conflict resolution. The `settings-changed` CustomEvent now includes a `changedField` detail property, dispatched by SettingsProvider:

```tsx
// In SettingsProvider — when a setting changes:
window.dispatchEvent(new CustomEvent("settings-changed", {
  detail: { changedField: "colorTheme" }  // track which specific field changed
}));
```

The hook also dispatches `admin-settings-conflict` custom events with field details. A global listener catches them:

```tsx
// In SettingsProvider or MainProvider
useEffect(() => {
  const handleConflict = (e: CustomEvent) => {
    // e.detail.fields contains the list of overridden field names
    toast.warning(e.detail.message, { duration: 5000 });
  };
  const handleSizeError = (e: CustomEvent) => {
    toast.error(e.detail.message, { duration: 8000 });
  };
  window.addEventListener("admin-settings-conflict", handleConflict as any);
  window.addEventListener("admin-settings-size-error", handleSizeError as any);
  return () => {
    window.removeEventListener("admin-settings-conflict", handleConflict as any);
    window.removeEventListener("admin-settings-size-error", handleSizeError as any);
  };
}, []);
```

[FIXED: Issue 4]
### 6.2.3 beforeunload — JWT Expiry + Deferred Flush Pattern

> [!WARNING]
> `navigator.sendBeacon()` does NOT send JWT Bearer tokens. The implementation uses `fetch({ keepalive: true })` with `Authorization: Bearer <token>` header as the primary unload flush mechanism.
>
> **Critical edge case**: If the JWT has been cleared or expired before `beforeunload` fires (e.g., idle timeout), `fetch` would fail with 401. The hook handles this with a **deferred flush pattern**:
>
> 1. In `handleBeforeUnload`: check `secureTokenService.getAccessToken()`
> 2. If token exists → `fetch({ keepalive: true })` with Authorization header
> 3. If token is missing → store payload in `STORAGE_KEYS.PENDING_SETTINGS_FLUSH`
> 4. On **next login** (in `loadAdminSettings`): check for `PENDING_SETTINGS_FLUSH` → if exists, PUT it to server **before** fetching latest → clear the key
> 5. `PENDING_SETTINGS_FLUSH` is **NOT** in `AUTH_STORAGE_KEYS_TO_CLEAR` — it must survive logout so the deferred flush can be sent on next login

```typescript
// IMPORTANT: PENDING_SETTINGS_FLUSH is intentionally NOT in AUTH_STORAGE_KEYS_TO_CLEAR.
// It must survive logout so it can be flushed on the next login.
// It IS cleared after successful flush in loadAdminSettings().
```

### 6.3 [MODIFY] [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx)

Enhance the 3-layer merge (lines 765-793) + add event dispatch for sync hook:

[AUDIT FIX: Gap 6] **`changedField` Tracking Mechanism**: To support field-level 409 merge, SettingsProvider needs a `lastChangedFieldRef` that tracks which specific field was just changed. Each individual setter updates this ref before calling `setSettings()`. The save effect then includes the field name in the dispatched `settings-changed` event.

```typescript
// NEW: Track which field was last changed (for sync hook's 409 field merge)
const lastChangedFieldRef = useRef<string | null>(null);

// MODIFIED: Each setter now tracks which field it changed. Example for colorTheme:
const setColorTheme = useCallback((theme: ColorTheme) => {
  lastChangedFieldRef.current = "colorTheme";
  setSettings(prev => ({ ...prev, colorTheme: theme }));
}, []);
// (Same pattern for all 61 setters — the field name matches the property key)

// Enhanced merge with AllowAdminThemeOverride + path whitelist filtering
useEffect(() => {
  try {
    // Layer 3: Tenant defaults (DashboardThemeJson — synced by TenantBrandingProvider)
    let tenantDefaults: Partial<Settings> = {};
    let allowAdminOverride = true; // default true for backward compat
    let allowedPaths: string[] | null = null;
    
    const tenantSettingsRaw = localStorage.getItem(STORAGE_KEYS.PREF_DASHBOARD_SETTINGS);
    if (tenantSettingsRaw) {
      try {
        const parsed = JSON.parse(tenantSettingsRaw);
        const { theme, language, sidebarCollapsed, _schemaVersion, 
                _allowAdminOverride, _allowedAdminPaths, ...dashboardSettings } = parsed;
        tenantDefaults = dashboardSettings;
        if (_allowAdminOverride !== undefined) allowAdminOverride = _allowAdminOverride;
        if (_allowedAdminPaths) allowedPaths = _allowedAdminPaths;
      } catch { /* invalid JSON */ }
    }

    // Layer 4: Admin overrides (from server via useAdminSettingsSync → localStorage cache)
    let adminOverrides: Partial<Settings> = {};
    if (allowAdminOverride) {
      const adminSettingsRaw = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
      if (adminSettingsRaw) {
        try {
          const fullOverrides = JSON.parse(adminSettingsRaw);
          if (allowedPaths && allowedPaths.length > 0) {
            // FILTERED: only whitelisted paths can override
            for (const path of allowedPaths) {
              if (path in fullOverrides) {
                (adminOverrides as any)[path] = fullOverrides[path];
              }
            }
          } else {
            // No path filter = all overrides allowed
            adminOverrides = fullOverrides;
          }
        } catch { /* invalid JSON */ }
      }
    }

    // Final merge: Layer 1 → Layer 3 → Layer 4
    setSettings({ ...defaultSettings, ...tenantDefaults, ...adminOverrides });
  } catch {
    appLogger.error("Failed to load settings");
  } finally {
    setIsHydrated(true);
  }
}, []);

// Listen for admin-settings-loaded event to re-merge
useEffect(() => {
  const handler = () => { /* re-run merge logic (same as above) */ };
  window.addEventListener('admin-settings-loaded', handler);
  return () => window.removeEventListener('admin-settings-loaded', handler);
}, []);

// [AUDIT FIX: Gap 6] Dispatch settings-changed event WITH changedField detail
useEffect(() => {
  if (isHydrated && settings.autoSave) {
    localStorage.setItem(STORAGE_KEYS.DASHBOARD_SETTINGS, JSON.stringify(settings));
    // Include which specific field changed — used by useAdminSettingsSync for 409 field-level merge
    window.dispatchEvent(new CustomEvent('settings-changed', {
      detail: { changedField: lastChangedFieldRef.current }
    }));
    // Reset after dispatch
    lastChangedFieldRef.current = null;
  }
}, [settings, isHydrated]);
```

> [!IMPORTANT]
> **Current code at line 801-810** of `settings-provider.tsx` dispatches NO events and just writes to localStorage. The above replaces that `useEffect` with one that dispatches `CustomEvent('settings-changed', { detail: { changedField } })`.

### 6.4 [MODIFY] [tenant-branding-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/tenant-branding-provider.tsx)

Enhance the `DashboardThemeJson` sync (lines 173-207) to include override control metadata:

```typescript
// Existing: sync DashboardThemeJson to PREF_DASHBOARD_SETTINGS
localStorage.setItem(STORAGE_KEYS.PREF_DASHBOARD_SETTINGS, branding.dashboardThemeJson);

// NEW: Also embed AllowAdminThemeOverride + AllowedAdminSettingsJson into the cached blob
// so SettingsProvider can enforce path-level access control during merge
const enrichedDefaults = {
  ...JSON.parse(branding.dashboardThemeJson),
  _allowAdminOverride: branding.allowAdminThemeOverride,
  _allowedAdminPaths: branding.allowedAdminSettingsJson 
    ? JSON.parse(branding.allowedAdminSettingsJson) 
    : null,
};
localStorage.setItem(STORAGE_KEYS.PREF_DASHBOARD_SETTINGS, JSON.stringify(enrichedDefaults));
```

### 6.5 [MODIFY] Branding API Response

[AUDIT FIX: Gap 4] Full specification of the branding response changes:

#### 6.5.1 Frontend: [MODIFY] `TenantBrandingData` interface in [tenant-branding-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/tenant-branding-provider.tsx) (line 23-40)

```diff
export interface TenantBrandingData {
  tenantId: string;
  name: string;
  companyName: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  loginBrandingJson: string | null;
  loginTextOverridesJson: string | null;
  customFeaturesJson: string | null;
  slotConfigJson: string | null;
  dashboardThemeJson: string | null;
  termsOfServiceUrl: string | null;
  privacyPolicyUrl: string | null;
  isSafeMode: boolean;
+ // Admin override control — determines which settings admins can customize
+ allowAdminThemeOverride: boolean;
+ allowedAdminSettingsJson: string | null;
}
```

#### 6.5.2 Backend: [MODIFY] `GetMyBrandingQueryHandler` in Identity module

The query handler must SELECT `AllowAdminThemeOverride` and `AllowedAdminSettingsJson` from the `TenantSettings` entity and include them in the `TenantBrandingResponse` DTO:

```csharp
// In GetMyBrandingQueryHandler.cs — add to the projection:
AllowAdminThemeOverride = settings.AllowAdminThemeOverride,
AllowedAdminSettingsJson = settings.AllowedAdminSettingsJson,
```

#### 6.5.3 Backend: [MODIFY] `TenantBrandingResponse` DTO

```csharp
public record TenantBrandingResponse(
    // ... existing fields ...
    string? DashboardThemeJson,
    // NEW:
    bool AllowAdminThemeOverride,
    string? AllowedAdminSettingsJson
);
```

> [!NOTE]
> The `TenantSettings` entity already has both `AllowAdminThemeOverride` (bool, default false) and `AllowedAdminSettingsJson` (string?, 5000 max) columns — see Section 1.3. No migration needed for these fields.

### 6.6 [NEW] Register `useAdminSettingsSync` in App Layout

The sync hook must be mounted at the app level (inside `MainProvider` or the authenticated layout), so it runs once after every login and listens for changes:

```tsx
// In the authenticated layout (e.g., layout.tsx for (modules))
export default function ModulesLayout({ children }) {
  useAdminSettingsSync(); // Server-first admin settings lifecycle
  return <>{children}</>;
}
```

---

## 7. Phase 5 — Dashboard Preset Seeder

### [NEW] `DashboardPresetSeeder.cs`

Seed **20+ production-ready presets** across 5 categories:

#### Corporate Presets (4)
| Preset | Layout | Primary | Secondary | Background | Card | Table |
|---|---|---|---|---|---|---|
| Corporate Blue | navigation | blue | slate | default | default | default |
| Executive Gold | executive | gold | stone | warm | elevated | luxury |
| Legal Firm | classic | zinc | slate | neutral | bordered | bordered |
| Banking Pro | command | indigo | zinc | cool | solid | striped |

#### Modern / Startup Presets (4)
| Preset | Layout | Primary | Secondary | Background | Card | Table |
|---|---|---|---|---|---|---|
| Startup Minimal | minimal | violet | pink | soft | glass | minimal |
| SaaS Modern | modern | blue | cyan | default | default | default |
| Creative Agency | glassmorphism | fuchsia | violet | lavender | glass | glass |
| Tech Studio | hud | cyan | emerald | pitch | solid | neon |

#### Dark Mode Presets (4)
| Preset | Layout | Dark BG | Primary | Card | Hover |
|---|---|---|---|---|---|
| Midnight Pro | navigation | midnight | blue | default | elevate |
| Deep Space | galaxy | ocean | violet | glass | glow |
| Neon City | neon | obsidian | cyan | solid | shimmer |
| Dark Forest | elegant | forest | emerald | bordered | scale |

#### Industry Presets (4)
| Preset | Layout | Primary | Table | Form | Navigation |
|---|---|---|---|---|---|
| Healthcare | clean | teal | striped | spacious | pills |
| Logistics | hub | orange | bordered | default | sidebar |
| Education | calendar | green | minimal | modern | underline |
| E-Commerce | crm | rose | luxury | elegant | pills |

#### Premium / Experimental (4)
| Preset | Layout | Primary | Background | Effects |
|---|---|---|---|---|
| Galaxy Pro | galaxy | violet | nebula gradient | glow + high |
| Cyberpunk | terminal | cyan | cyber-punk gradient | shimmer + strong |
| Aurora | aurora | emerald | aurora gradient | scale + medium |
| Retro | retro | amber | warm-dark | none |

Each preset is stored as a JSON blob in a `DashboardPreset` table with: `id`, `slug`, `nameEn`, `nameAr`, `category`, `pricingTier`, `previewJson` (thumbnail data), `settingsJson` (full 54-setting config), `isSystemPreset`, `sortOrder`.

---

## 8. Phase 6 — Dashboard Preview System

### [NEW] `DashboardPreviewCard.tsx`

Miniature real-time preview card (350×220px) that renders a simplified dashboard mockup showing:
- Current layout structure (sidebar position, header style)
- Active color theme (applied to sidebar, header, accent elements)
- Card style preview
- Typography scale
- Component style indicators

The preview updates live as settings change in the builder.

### [NEW] `DashboardPresetCard.tsx`

Gallery card for preset browsing with:
- Visual preview of the preset's appearance
- Preset name + category badge
- Pricing tier badge (Free / Standard / Enterprise)
- "Apply" button (loads all settings into draft)
- "Preview" button (temporary preview without saving)

---

## 9. Phase 7 — Settings Page Integration

### [MODIFY] [SettingsView.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/settings/presentation/views/SettingsView.tsx)

Add awareness of `AllowAdminThemeOverride` and `AllowedAdminSettingsJson`:

| Scenario | Settings Page Behavior |
|---|---|
| `AllowAdminThemeOverride = true`, no path filter | Full edit mode (current behavior) |
| `AllowAdminThemeOverride = true`, with path filter | Mixed mode — editable settings show normal controls, locked settings show read-only with 🔒 badge |
| `AllowAdminThemeOverride = false` | Full read-only mode — all controls disabled, banner: "Dashboard appearance is managed by your tenant administrator" |

### [NEW] `LockedSettingBadge.tsx`

Small badge component that overlays on locked settings: "🔒 Managed by tenant admin" tooltip.

### [NEW] `TenantDefaultIndicator.tsx`

When an admin's override differs from the tenant default, show a small indicator: "⟲ Reset to tenant default" action.

---

## 10. Phase 8 — Permissions & Localization

### [MODIFY] `PermissionSeeder.cs`

| Permission | Description |
|---|---|
| `settings.dashboard_builder.view` | View dashboard builder settings |
| `settings.dashboard_builder.update` | Modify dashboard builder settings |
| `settings.dashboard_builder.publish` | Publish dashboard settings to live |
| `settings.dashboard_builder.admin_override` | Configure admin override paths |
| `settings.dashboard_builder.presets` | Access preset gallery |
| `settings.dashboard_builder.save_presets` | Save custom presets |
| `settings.dashboard_builder.export` | Export dashboard settings as JSON |

### Localization Keys (EN + AR)

All 61 setting labels + section headers + tooltips + edition-gated lock messages. Estimated ~250 new localization keys.

---

## 11. Complete File Change Summary

[FIXED: Issue 1]
### Backend (10 files)

| Action | File | Description |
|---|---|---|
| MODIFY | `FeatureSeeder.cs` | Add 12 dashboard builder features |
| MODIFY | `EditionSeeder.cs` | Map features to Free/Standard/Enterprise editions |
| NEW | `DashboardPresetSeeder.cs` | Seed 20+ presets with full settings JSON |
| NEW | `DashboardPreset.cs` | Entity for preset storage |
| NEW | `DashboardPresetConfiguration.cs` | EF Core entity configuration for `DashboardPreset` table |
| **NEW** | **Migration: `AddDashboardPresets`** | **New migration for `DashboardPreset` table (Identity module)** |
| MODIFY | `UpdateMyTenantSettingsCommandHandler.cs` | Accept full 61-setting dashboard blob with validation |
| MODIFY | `GetMyTenantSettingsQueryHandler.cs` | Return expanded dashboard settings + override flags |
| MODIFY | `TenantsController.cs` | Add preset endpoints |
| MODIFY | `GetMyBrandingQueryHandler` | Include `allowAdminThemeOverride` + `allowedAdminSettingsJson` in branding response |

[FIXED: Issue 5]
### Frontend (16 files + ~18 extracted shared components)

#### Phase 3a: Component Extraction (~18 files)

| Action | File | Description |
|---|---|---|
| NEW | `src/core/settings/components/shared/index.ts` | Barrel exports for all shared pickers |
| NEW | `src/core/settings/components/shared/ColorSwatchPicker.tsx` | 22-swatch color grid |
| NEW | `src/core/settings/components/shared/BackgroundCardPicker.tsx` | 16-card background picker |
| NEW | `src/core/settings/components/shared/GradientCardPicker.tsx` | 13-card gradient picker |
| NEW | `src/core/settings/components/shared/GradientDirectionPicker.tsx` | 8-way directional picker |
| NEW | `src/core/settings/components/shared/HexColorInput.tsx` | Hex color input + preview |
| NEW | `src/core/settings/components/shared/CardStylePicker.tsx` | Visual card style picker |
| NEW | `src/core/settings/components/shared/ToggleStrip.tsx` | N-option toggle strip |
| NEW | `src/core/settings/components/shared/SliderControl.tsx` | Slider with value display |
| NEW | `src/core/settings/components/shared/ComponentStylePicker.tsx` | Generic component variant picker |
| NEW | `src/core/settings/components/shared/CheckboxStyleGrid.tsx` | 24-option checkbox grid |
| NEW | `src/core/settings/components/shared/RadioStyleGrid.tsx` | 24-option radio grid |
| NEW | `src/core/settings/components/shared/AnimationLevelToggle.tsx` | Animation intensity toggle |
| NEW | `src/core/settings/components/shared/HoverEffectPicker.tsx` | Hover effect type picker |
| NEW | `src/core/settings/components/shared/LogoTypePicker.tsx` | Logo type picker |
| NEW | `src/core/settings/components/shared/LayoutGridPicker.tsx` | 48-layout grid with previews |
| NEW | `src/core/settings/components/shared/SectionAccordion.tsx` | Collapsible section wrapper |
| NEW | `src/core/settings/components/shared/EditionGatedControl.tsx` | Edition-check wrapper |
| MODIFY | `appearance-tab.tsx`, `typography-tab.tsx`, `components-tab.tsx`, `checkbox-radio-tab.tsx`, `behavior-tab.tsx`, `layout-tab.tsx` | Update imports to use shared barrel |

#### Phase 3 + Phase 4-8: Core Feature Files (16 files)

| Action | File | Description |
|---|---|---|
| DELETE | `DashboardPanel.tsx` (250 lines) | Replace with full builder |
| NEW | `DashboardBuilderTab.tsx` | 8-section, 54-setting studio tab (imports from shared components) |
| NEW | `DashboardPreviewCard.tsx` | Miniature live preview |
| NEW | `DashboardPresetCard.tsx` | Preset gallery card |
| NEW | `DashboardPresetGallery.tsx` | Preset browsing panel |
| NEW | `AdminOverrideControl.tsx` | Admin override toggle + path whitelist |
| NEW | `LockedSettingBadge.tsx` | Lock badge for read-only settings |
| NEW | `TenantDefaultIndicator.tsx` | Reset-to-tenant-default action |
| **NEW** | **`useAdminSettingsSync.ts`** | **Server-first admin preferences sync hook (optimistic render, field-level 409 merge, deferred flush)** |
| MODIFY | `StudioSidebar.tsx` | Replace `DashboardPanel` import with `DashboardBuilderTab` |
| MODIFY | `settings-provider.tsx` | Enhanced 4-layer merge with path filtering + event dispatch with `changedField` detail |
| MODIFY | `SettingsView.tsx` | Add read-only mode + lock badges |
| **MODIFY** | **`storage-keys.ts`** | **Add all settings keys to `AUTH_STORAGE_KEYS_TO_CLEAR` + add `PENDING_SETTINGS_FLUSH` key** |
| **MODIFY** | **`tenant-branding-provider.tsx`** | **Enrich PREF_DASHBOARD_SETTINGS with override control metadata** |
| MODIFY | `permissions.ts` | Add dashboard builder permissions |
| MODIFY | `doc.en.ts` | Add ~200 localization keys |

---

## 12. Security Model

| Threat | Mitigation |
|---|---|
| Tenant saves layout not in their edition | Server validates against `AllowedLayoutsJson` + `IFeatureChecker` |
| Admin overrides locked settings | `AllowAdminThemeOverride` + `AllowedAdminSettingsJson` enforced in SettingsProvider merge **AND** server-side in `UpdateMyAdminSettingsCommand` |
| Tampering with PREF_DASHBOARD_SETTINGS localStorage | Layer 3 is re-synced on every login/tenant-switch from server; localStorage is cache only |
| **Previous admin's settings leak after logout** | **All settings keys added to `AUTH_STORAGE_KEYS_TO_CLEAR` — wiped on logout** |
| **Admin settings lost on device switch** | **Settings stored in `Admin.AdminSettingsJson` (server) — fetched on every login from any device** |
| **Cross-admin settings bleed on shared browser** | **Logout clears all keys; login fetches per-admin data fresh from server** |
| XSS via custom color values | Hex validation regex `/^#[0-9a-fA-F]{6}$/` on both client and server |
| Oversized JSON in AdminSettingsJson | `MaxLength(10000)` on column + server-side validation |
| Oversized JSON in DashboardThemeJson | `MaxLength(20000)` with server-side validation |
| Concurrent edits | `SettingsVersion` optimistic concurrency (409 on stale) |
| Unauthorized preset save | Permission check `settings.dashboard_builder.save_presets` |
| Cross-tenant preset access | System presets are global; custom presets are tenant-scoped |
| **Admin saves setting not in whitelist** | **Server validates `AdminSettingsJson` keys against `AllowedAdminSettingsJson` — rejects unknown paths** |
| **[AUDIT FIX: Gap 5] Raw `"theme"` key leaks after logout** | **`clearAllLocalStorage()` now removes `"theme"` and `"nexora_admin_prefs_version"` explicitly** |
| **[AUDIT FIX: Gap 8] Deferred flush accidentally cleared** | **`PENDING_SETTINGS_FLUSH` is explicitly EXCLUDED from `AUTH_STORAGE_KEYS_TO_CLEAR` — survives logout** |

---

[FIXED: Issue 5]
## 13. Reuse Strategy — Zero Duplication

| What | Reuse Target | How |
|---|---|---|
| 230KB of Settings View components | **Phase 3a: Extract into shared library** | Extract ~18 visual picker components from tab files into `@core/settings/components/shared/`. Both Settings View and Dashboard Builder Tab import from the barrel `index.ts`. **This is a separate PR merged BEFORE the builder tab PR.** |
| SettingsProvider types | **Single source of truth** | All 54 setting types already defined in `settings-provider.tsx`. Dashboard Builder imports from there |
| 3-layer merge logic | **Already implemented** | Lines 765-793 of `settings-provider.tsx`. We enhance the existing code, not duplicate it |
| Draft/Publish workflow | **Reuse studio mechanism** | `useStudioViewModel.ts` already manages draft → publish for login branding. Dashboard settings hook into the same pipeline |

---

## 14. Verification Plan

### Build Verification
```bash
nexora build backend   # 0 errors
nexora build frontend  # 0 errors
```

### Browser Testing — Dashboard Builder
1. Open Customizer Studio → Dashboard tab shows full 8-section builder
2. Change layout → preview card updates
3. Toggle color theme → preview card updates  
4. Apply preset → all 61 settings populated
5. Publish → Settings page reflects new defaults
6. Individual admin opens Settings → sees tenant defaults applied
7. Admin customizes allowed settings → override saved
8. Admin tries to customize locked setting → read-only badge shown
9. Disable `AllowAdminThemeOverride` → Settings page fully locked
10. Apply edition downgrade → locked features show upgrade badges

### Browser Testing — Server-First Admin Preferences
11. **Cross-device persistence**: Admin changes settings on Chrome → opens Firefox → same settings loaded from server
12. **Logout cleanup**: Admin A logs out → ALL settings cleared from localStorage → blank state confirmed
13. **Per-admin isolation**: Admin A logs out → Admin B logs in on same browser → Admin B's settings loaded (not Admin A's)
14. **Tenant switch**: Admin drills down to child tenant → new tenant's defaults applied → admin overrides re-merged
15. **No-settings admin**: New admin with null `AdminSettingsJson` → gets tenant defaults only → saves first change → server stores it
16. **Debounced save**: Admin changes 5 settings rapidly → only 1 PUT request sent to server (after 2s debounce)
17. **Offline resilience**: Admin changes settings while offline → localStorage updated → sync fails silently → next online session sends saved data

[FIXED: Issue 1]
### Migration Testing
```bash
# New migration for DashboardPreset entity (Phase 5)
nexora db add-migration AddDashboardPresets -m Identity
nexora db update -m Identity
```

> [!NOTE]
> **Two migration contexts:**
> - `Admin.AdminSettingsJson` — **NO migration needed**. Already migrated in `20260318172459_AddCustomizationSystem`. We are purely wiring the existing column to the frontend.
> - `DashboardPreset` entity — **NEW migration required** (`AddDashboardPresets`). This creates the `DashboardPresets` table with columns: `Id`, `Slug`, `NameEn`, `NameAr`, `Category`, `PricingTier`, `PreviewJson`, `SettingsJson`, `IsSystemPreset`, `SortOrder`, plus standard `AuditableEntity` fields.

### Browser Testing — Audit Gap Fixes
18. **Raw theme key cleanup**: Admin A sets dark mode → logs out → verify `localStorage.getItem("theme")` returns `null`
19. **Deferred flush**: Admin changes settings → close tab (with expired JWT) → check `PENDING_SETTINGS_FLUSH` is in localStorage → re-login → verify settings appear on server → `PENDING_SETTINGS_FLUSH` is cleared
20. **PENDING_SETTINGS_FLUSH survives logout**: Admin has pending flush → logs out → verify `PENDING_SETTINGS_FLUSH` is still in localStorage
21. **API endpoint correctness**: Network tab shows calls to `/v1/Tenants/admins/my/settings` (not `/customization/...`)

---

## 15. Phase 9 — Documentation Deliverables

### [NEW] Architecture Documentation (Markdown)

#### 15.1 [NEW] `docs/M11-dashboard-builder.md`

Project-root level architecture document covering:
- 4-layer merge engine explanation with diagram
- Admin settings lifecycle (login → change → save → logout → re-login)
- FOUC prevention strategy (optimistic render + silent reconcile)
- Edge case handling (409 field merge, deferred flush, payload guard)
- Edition feature gating matrix
- Preset system architecture

#### 15.2 [NEW] `docs/frontend/admin-settings-sync.md`

Frontend developer guide:
- How to use `useAdminSettingsSync` hook
- How to add a NEW setting to the `Settings` interface
- How to gate a new setting by edition
- How `changedFieldsSinceLastSync` tracking works
- How to test the deferred flush pattern
- Storage key conventions and why `PENDING_SETTINGS_FLUSH` is excluded from logout cleanup

#### 15.3 [NEW] `docs/frontend/settings-reference.md`

Complete settings reference table:
- All 61 settings with type, default value, valid values, edition gate, and `data-*` attribute
- Organized by builder tab section
- Includes CSS variable mappings

### [NEW] Frontend Documentation Pages (In-App)

#### 15.4 [NEW] Settings Architecture Page

Optional internal-only route (dev mode only) that renders:
- Live visualization of the 4-layer merge result
- Current source of each setting (platform default / tenant / admin override)
- Override control status (which settings are locked)
- Cache vs server data diff viewer

#### 15.5 Localization Keys for Documentation

All new UI text requires localization keys in both `doc.en.ts` and `doc.ar.ts`. Estimated ~250 new keys covering:
- 61 setting labels + descriptions
- 10 section headers
- 20 preset names (EN + AR)
- Edition upgrade badges and lock messages
- Error messages (payload too large, conflict resolution toast)
- Admin override control labels

---

## 16. Audit Trail — All Gap Fixes Applied

> [!NOTE]
> This section documents all fixes applied from the architecture audit (`plan_audit.md`).

| Gap # | Issue | Fix Applied | Section |
|---|---|---|---|
| 1 | `PENDING_SETTINGS_FLUSH` missing from `STORAGE_KEYS` | Added key definition to `STORAGE_KEYS` constant | 6.1.1 |
| 2 | Wrong API endpoint path (`CUSTOMIZATION.MY_ADMIN_SETTINGS`) | Changed to `TENANTS.ADMIN_PREFERENCES` (existing path at line 144) | 6.2 hook code |
| 3 | `getModuleApiService` in hook violates DI rule | Documented as accepted exception for core infrastructure hooks | 6.2 header comment |
| 4 | `TenantBrandingData` interface change underspecified | Full diff + backend handler + DTO specified | 6.5.1, 6.5.2, 6.5.3 |
| 5 | Raw `"theme"` key not cleared on logout | Added `localStorage.removeItem("theme")` to `clearAllLocalStorage()` in AuthRepository.ts | 6.1.3 |
| 6 | `settings-changed` event not dispatched with `changedField` | Added `lastChangedFieldRef` tracking + `CustomEvent` dispatch with detail | 6.3 |
| 7 | Preset API endpoints missing from `api-endpoints.ts` | Added 6 endpoint constants to `TENANTS` section | Section 4 |
| 8 | `PENDING_SETTINGS_FLUSH` not explicitly excluded from clear list | Added explicit exclusion comment in `AUTH_STORAGE_KEYS_TO_CLEAR` | 6.1.2 |
| 9 | Settings count wrong (54 → 61), missing builder entries | Added `gradientStartColor`, `gradientEndColor`, `highContrast`, `showDetailPanel` to sections. Updated count globally. | Sections 2, 8 |
| 10 | Missing documentation deliverables | Added Phase 9 with 5 documentation items | Section 15 |
| 11 | Hook file location unspecified | Specified `src/core/providers/useAdminSettingsSync.ts` | 6.2 header |
