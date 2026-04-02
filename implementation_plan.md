# M11: Dashboard Builder — Complete Feature Specification

> **Scope**: Full SaaS-controlled dashboard theming engine with **server-side per-admin preferences**, edition gating, 54+ configurable settings, 4-layer merge, preset marketplace, and granular admin override control.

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

There are **NO new columns or migrations needed**. Everything is already migrated — we just need to **wire the frontend to the existing backend**.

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

### [WIRE] API Endpoints — Per-Admin Preferences (Already Exist, Need Frontend Wiring)

| Method | Path | Backend Status | Frontend Status |
|---|---|---|---|
| `GET` | `/api/customization/my/admin-settings` | ✅ Handler exists | ❌ **Never called** |
| `PUT` | `/api/customization/my/admin-settings` | ✅ Handler exists | ❌ **Never called** |

These endpoints are **already implemented** in `CustomizationCommandHandlers.cs` (lines 510-555). The frontend just needs to call them.

---

## 5. Phase 3 — Dashboard Builder Studio Tab (Frontend)

### [DELETE] Current `DashboardPanel.tsx` (250 lines, 5 controls)

Replace entirely with the new Dashboard Builder tab.

### [NEW] `DashboardBuilderTab.tsx`

Full dashboard configuration studio with **8 collapsible sections** containing all 54 settings:

#### Section 1: Layout & Structure (6 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `layoutTemplate` | Visual grid picker with mini-previews (48 options) | `MaxLayouts` |
| `sidebarPosition` | 2-toggle (Left / Right) | Always |
| `sidebarStyle` | 4-card picker | `ComponentStyles.Enabled` |
| `headerStyle` | 4-card picker | `ComponentStyles.Enabled` |
| `collapsibleSidebar` | Toggle switch | Always |
| `showBreadcrumbs` | Toggle switch | Always |

#### Section 2: Colors & Theme (14 settings)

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

#### Section 8: Navigation & UX (7 settings)

| Setting | Control | Edition Gate |
|---|---|---|
| `navigationStyle` | 4-card picker | Always |
| `showUserAvatar` | Toggle switch | Always |
| `showNotifications` | Toggle switch | Always |
| `stickyHeader` | Toggle switch | Always |
| `showFooter` | Toggle switch | Always |
| `iconStyle` | 4-card picker | Always |
| `autoSave` | Toggle switch | Always |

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
| `AllowedAdminSettingsJson` | Multi-select checklist of all 54 setting keys | `AdminOverride.PathControl` |

When `AllowAdminThemeOverride` is ON, the tenant admin defines WHICH settings individual admins can customize via a checkbox list grouped by section. This gives SaaS operators full control over what can and cannot be changed.

---

## 6. Phase 4 — Server-First Admin Preferences + Merge Engine

This is the **most critical phase**. It transforms settings from browser-local to server-persisted.

### 6.1 [MODIFY] [storage-keys.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/config/storage-keys.ts)

Add ALL settings keys to `AUTH_STORAGE_KEYS_TO_CLEAR`:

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
] as const;

// ALSO: next-themes uses a raw "theme" key (not in STORAGE_KEYS).
// Must be manually cleared in clearAllLocalStorage():
localStorage.removeItem("theme");
```

This ensures that on logout, **all personalization data is wiped**. The next admin who logs in gets a clean slate until their own settings are fetched from the server.

### 6.2 [NEW] `useAdminSettingsSync.ts` — Server Sync Hook

New hook that manages the full admin settings lifecycle:

```typescript
/**
 * useAdminSettingsSync — Server-first admin preferences management
 * 
 * On mount (after login):
 *   1. Fetch AdminSettingsJson from GET /admins/me/settings
 *   2. Write to DASHBOARD_SETTINGS localStorage (cache)
 *   3. SettingsProvider reads from cache during merge
 *
 * On settings change (from Settings page):
 *   1. SettingsProvider writes to localStorage (immediate, for responsive UI)
 *   2. This hook debounces and PUTs to server after 2 seconds of inactivity
 *   3. Server validates against AllowedAdminSettingsJson whitelist
 *
 * On logout:
 *   1. AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings keys
 *   2. Next admin login fetches THEIR settings fresh
 */
export function useAdminSettingsSync() {
  const isAuthenticated = useAppStore(s => s.isAuthenticated);
  const user = useAppStore(s => s.user);
  
  // Fetch admin settings from server on login
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    
    async function loadAdminSettings() {
      try {
        const api = getModuleApiService("IDENTITY");
        const response = await api.get<AdminSettingsResponse>(
          API_ENDPOINTS.CUSTOMIZATION.MY_ADMIN_SETTINGS
        );
        if (response?.adminSettingsJson) {
          // Write server data to localStorage cache
          localStorage.setItem(
            STORAGE_KEYS.DASHBOARD_SETTINGS, 
            response.adminSettingsJson
          );
          // Trigger SettingsProvider re-merge via storage event
          window.dispatchEvent(new Event('admin-settings-loaded'));
        }
      } catch {
        // No saved settings — admin uses tenant defaults
      }
    }
    
    loadAdminSettings();
  }, [isAuthenticated, user?.id]);

  // Debounced save to server when localStorage changes
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const debounceTimer = { current: null as NodeJS.Timeout | null };
    
    const handleStorageChange = () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(async () => {
        const settings = localStorage.getItem(STORAGE_KEYS.DASHBOARD_SETTINGS);
        if (settings) {
          try {
            const api = getModuleApiService("IDENTITY");
            await api.put(API_ENDPOINTS.CUSTOMIZATION.MY_ADMIN_SETTINGS, {
              adminSettingsJson: settings,
            });
          } catch {
            // Silently fail — localStorage is still the cache
          }
        }
      }, 2000); // 2-second debounce
    };
    
    // Listen for settings changes from SettingsProvider
    window.addEventListener('settings-changed', handleStorageChange);
    return () => {
      window.removeEventListener('settings-changed', handleStorageChange);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [isAuthenticated]);
}
```

### 6.3 [MODIFY] [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx)

Enhance the 3-layer merge (lines 765-793) + add event dispatch for sync hook:

```typescript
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
  const handler = () => { /* re-run merge logic */ };
  window.addEventListener('admin-settings-loaded', handler);
  return () => window.removeEventListener('admin-settings-loaded', handler);
}, []);

// Dispatch settings-changed event when settings change (for sync hook)
useEffect(() => {
  if (isHydrated && settings.autoSave) {
    localStorage.setItem(STORAGE_KEYS.DASHBOARD_SETTINGS, JSON.stringify(settings));
    window.dispatchEvent(new Event('settings-changed'));
  }
}, [settings, isHydrated]);
```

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

Add `allowAdminThemeOverride` and `allowedAdminSettingsJson` fields to the branding response, so the frontend knows the override rules at login time:

```typescript
export interface TenantBrandingData {
  // ... existing fields ...
  dashboardThemeJson: string | null;
  // NEW:
  allowAdminThemeOverride: boolean;
  allowedAdminSettingsJson: string | null;
}
```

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

All 54 setting labels + section headers + tooltips + edition-gated lock messages. Estimated ~200 new localization keys.

---

## 11. Complete File Change Summary

### Backend (8 files)

| Action | File | Description |
|---|---|---|
| MODIFY | `FeatureSeeder.cs` | Add 12 dashboard builder features |
| MODIFY | `EditionSeeder.cs` | Map features to Free/Standard/Enterprise editions |
| NEW | `DashboardPresetSeeder.cs` | Seed 20+ presets with full settings JSON |
| NEW | `DashboardPreset.cs` | Entity for preset storage |
| MODIFY | `UpdateMyTenantSettingsCommandHandler.cs` | Accept full 54-setting dashboard blob with validation |
| MODIFY | `GetMyTenantSettingsQueryHandler.cs` | Return expanded dashboard settings + override flags |
| MODIFY | `TenantsController.cs` | Add preset endpoints |
| MODIFY | `GetMyBrandingQueryHandler` | Include `allowAdminThemeOverride` + `allowedAdminSettingsJson` in branding response |

### Frontend (16 files)

| Action | File | Description |
|---|---|---|
| DELETE | `DashboardPanel.tsx` (250 lines) | Replace with full builder |
| NEW | `DashboardBuilderTab.tsx` | 8-section, 54-setting studio tab |
| NEW | `DashboardPreviewCard.tsx` | Miniature live preview |
| NEW | `DashboardPresetCard.tsx` | Preset gallery card |
| NEW | `DashboardPresetGallery.tsx` | Preset browsing panel |
| NEW | `AdminOverrideControl.tsx` | Admin override toggle + path whitelist |
| NEW | `LockedSettingBadge.tsx` | Lock badge for read-only settings |
| NEW | `TenantDefaultIndicator.tsx` | Reset-to-tenant-default action |
| **NEW** | **`useAdminSettingsSync.ts`** | **Server-first admin preferences sync hook (fetch on login, debounced save, clear on logout)** |
| MODIFY | `StudioSidebar.tsx` | Replace `DashboardPanel` import with `DashboardBuilderTab` |
| MODIFY | `settings-provider.tsx` | Enhanced 4-layer merge with path filtering + event dispatch for sync |
| MODIFY | `SettingsView.tsx` | Add read-only mode + lock badges |
| **MODIFY** | **`storage-keys.ts`** | **Add all settings keys to `AUTH_STORAGE_KEYS_TO_CLEAR`** |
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

---

## 13. Reuse Strategy — Zero Duplication

| What | Reuse Target | How |
|---|---|---|
| 230KB of Settings View components | **Extract as shared components** | Move visual pickers from `components-tab.tsx` into shared `@core/settings/components/` directory. Both Settings View and Dashboard Builder Tab import from the same source |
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
4. Apply preset → all 54 settings populated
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

### Migration Testing
```bash
nexora db add-migration AddDashboardPresets -m Identity
nexora db update -m Identity
```

> [!NOTE]
> No migration needed for `Admin.AdminSettingsJson` — it was already migrated in `20260318172459_AddCustomizationSystem`. We are purely wiring the existing column to the frontend.
