# 📖 NEXORA Ultimate Customization System — Complete Analysis & Reference

> The definitive reference for the enterprise customization system.
> Covers: architecture, data flow, UI specs, marketplace, security, pricing, edge cases, and competitive analysis.

---

## Table of Contents

1. [Executive Summary & Recommendation](#1-executive-summary)
2. [Two Core Systems](#2-two-core-systems)
3. [Full System Architecture](#3-full-system-architecture)
4. [4-Layer Settings Merge Engine](#4-settings-merge-engine)
5. [Database Schema](#5-database-schema)
6. [Access Control Model](#6-access-control-model)
7. [System A: Login Customizer Studio](#7-login-customizer-studio)
8. [System B: Dashboard Theme Engine](#8-dashboard-theme-engine)
9. [Layout Catalog & Edition Gating](#9-layout-catalog)
10. [Theme Marketplace](#10-theme-marketplace)
11. [Draft / Publish Workflow](#11-draft-publish)
12. [Full Customization Scope](#12-customization-scope)
13. [Security Analysis](#13-security)
14. [Performance & Caching](#14-performance)
15. [Edge Cases](#15-edge-cases)
16. [Migration Strategy](#16-migration)
17. [Competitive Comparison](#17-competitive)

---

## 1. Executive Summary

### Is This Feature Worth It?

| Factor | Rating | Justification |
|---|---|---|
| Market demand | ⭐⭐⭐⭐⭐ | Every enterprise SaaS needs white-labeling |
| Competitive moat | ⭐⭐⭐⭐⭐ | No platform has 50+ layouts + component-level theming + login studio |
| Upsell potential | ⭐⭐⭐⭐⭐ | Edition-gated layouts = upgrade incentive |
| User retention | ⭐⭐⭐⭐⭐ | Deeply customized platforms are harder to leave |
| Technical risk | ⭐⭐ Low | All additive changes, zero breaking changes |

> [!TIP]
> **Strong YES.** This is the kind of feature that makes NEXORA a **platform**, not just an app. It creates a competitive moat and opens upgrade revenue through edition-gated features.

---

## 2. Two Core Systems

```mermaid
flowchart LR
    subgraph A["System A: Login Customizer Studio"]
        A1["Login Page"]
        A2["Registration Page"]
        A3["Password Reset"]
        A4["2FA Page"]
        A5["Error Pages"]
    end

    subgraph B["System B: Dashboard Theme Engine"]
        B1["50+ Layout Templates"]
        B2["27 Component Styles"]
        B3["22 Color Themes"]
        B4["Backgrounds & Gradients"]
        B5["Animations & Effects"]
    end

    ADMIN["System Admin"] --> A
    ADMIN --> B
    TENANT["Tenant Admin<br/>(with permission)"] --> A
    TENANT --> B
    USER["Regular User"] -->|"Pick from allowed"| B
```

| System | Controls | Studio? | Who? |
|---|---|---|---|
| **A: Login Customizer** | All auth pages (login, register, 2FA, reset, error) | Visual split-pane studio with live preview | System admin, Tenant admin (with `branding.manage`) |
| **B: Dashboard Theme** | Layouts, components, colors, fonts, spacing, animations | Settings page (no studio needed, existing settings UI) | System admin sets platform defaults. Tenant admin sets tenant defaults. Users pick from allowed. |

---

## 3. Full System Architecture

### Data Flow

```mermaid
flowchart TD
    subgraph Backend["⚙️ Backend (Source of Truth)"]
        SYS_SETTINGS["SystemSettings Table<br/>(platform defaults)"]
        TENANT_SETTINGS["TenantSettings Table<br/>(per-tenant)"]
        USER_ENTITY["User.UserSettingsJson<br/>(per-user)"]
        THEME_CATALOG["LoginTheme Table<br/>(theme marketplace)"]
        SANITIZER["HtmlSanitizer"]
    end

    subgraph API["🔌 API Layer"]
        GET_MERGED["GET /tenants/my/settings<br/>Returns: merged settings"]
        PUT_SETTINGS["PUT /tenants/settings<br/>Saves: tenant settings"]
        PUT_USER["PUT /users/my/settings<br/>Saves: user preferences"]
        GET_THEMES["GET /login-themes<br/>Returns: available themes"]
    end

    subgraph Frontend["🖥️ Frontend"]
        TBP["TenantBrandingProvider"]
        SP["SettingsProvider<br/>(4-layer merge)"]
        LS["localStorage<br/>(read cache only)"]
        STUDIO["Login Customizer Studio"]
        LP["Login Page Rendering"]
        DASH["Dashboard Layout"]
    end

    SYS_SETTINGS --> GET_MERGED
    TENANT_SETTINGS --> GET_MERGED
    USER_ENTITY --> GET_MERGED
    GET_MERGED --> TBP
    TBP --> SP
    SP --> LS
    SP --> DASH
    TBP --> LP
    STUDIO -->|"PUT"| PUT_SETTINGS
    PUT_SETTINGS --> SANITIZER --> TENANT_SETTINGS
    DASH -->|"User changes preference"| PUT_USER --> USER_ENTITY
```

### Request Optimization

```mermaid
sequenceDiagram
    participant Browser
    participant Cache as localStorage Cache
    participant API as Backend API
    participant DB as Database

    Browser->>Cache: Check cached settings
    alt Cache exists & not expired (TTL: 5 min)
        Cache-->>Browser: Return cached settings
        Note over Browser: Instant load, no API call
    else Cache miss or expired
        Browser->>API: GET /tenants/my/merged-settings
        API->>DB: Fetch SystemSettings + TenantSettings + UserSettings
        DB-->>API: Raw data
        API->>API: Merge 4 layers server-side
        API-->>Browser: Merged final settings JSON
        Browser->>Cache: Write to localStorage
        Note over Browser: Next load is instant
    end
```

> [!IMPORTANT]
> **The merge happens SERVER-SIDE.** The frontend receives ONE final merged JSON — no computation on the client. This is critical for performance and security (tenant can't see system-level settings they shouldn't).

---

## 4. 4-Layer Settings Merge Engine

### Merge Priority (lowest → highest)

```mermaid
flowchart BT
    L1["Layer 1: Platform Defaults<br/>(hardcoded in code)<br/>Lowest priority"] --> L2
    L2["Layer 2: System Admin Defaults<br/>(SystemSettings table)<br/>Set by system admin"] --> L3
    L3["Layer 3: Tenant Defaults<br/>(TenantSettings.DashboardThemeJson)<br/>Set by tenant admin"] --> L4
    L4["Layer 4: User Preferences<br/>(User.UserSettingsJson)<br/>Set by user — ONLY if allowed"]

    style L4 fill:#22c55e,color:#fff
    style L3 fill:#3b82f6,color:#fff
    style L2 fill:#8b5cf6,color:#fff
    style L1 fill:#6b7280,color:#fff
```

### Merge Algorithm (executed server-side)

```
function mergeSettings(systemDefaults, tenantDefaults, userPreferences, allowUserOverride, allowedUserSettings):
    # Start with platform hardcoded defaults
    result = PLATFORM_DEFAULTS

    # Layer 2: System admin defaults override platform
    if systemDefaults:
        result = { ...result, ...systemDefaults }

    # Layer 3: Tenant defaults override system
    if tenantDefaults:
        result = { ...result, ...tenantDefaults }

    # Layer 4: User preferences override tenant (only if allowed)
    if allowUserOverride AND userPreferences:
        for each key in userPreferences:
            if key in allowedUserSettings:  # Only whitelisted settings
                result[key] = userPreferences[key]

    return result
```

### What Each Layer Can Set

| Setting | Platform Default | System Admin | Tenant Admin | User |
|---|---|---|---|---|
| Color theme | `blue` | ✅ | ✅ | ✅ (if allowed) |
| Layout template | `navigation` | ✅ | ✅ | ✅ (from allowed list) |
| Dark/Light mode | `system` | ✅ | ✅ | ✅ **always** |
| Component styles | `default` | ✅ | ✅ | ❌ |
| Custom CSS | empty | ❌ | ✅ (login only) | ❌ |
| Animation level | `moderate` | ✅ | ✅ | ✅ (if allowed) |
| Compact mode | `false` | ✅ | ✅ | ✅ **always** |
| Language | browser default | ✅ | ✅ | ✅ **always** |

**"Always" settings** = users can ALWAYS change these regardless of `AllowUserThemeOverride`. They are basic accessibility/preference settings.

---

## 5. Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    SYSTEM_SETTINGS {
        guid Id PK
        string DefaultThemeJson "Platform-wide default settings"
        string LayoutCatalogJson "Which layouts are free vs edition-gated"
        datetime UpdatedAt
        string UpdatedBy
    }

    TENANT ||--|| TENANT_SETTINGS : has
    TENANT_SETTINGS {
        guid Id PK
        guid TenantId FK
        string LogoUrl
        string FaviconUrl
        string PrimaryColor
        string SecondaryColor
        string CompanyName
        string LoginHeadline
        string LoginSubtitle
        string BackgroundType "solid/gradient/image/pattern/video"
        string BackgroundValue "CSS gradient or URL"
        double BackgroundOverlayOpacity "0.0-1.0"
        string LoginLayout "split/centered/fullscreen/overlay/minimal"
        string LoginCardStyle "glass/solid/minimal/bordered/floating"
        int LoginCardRadius "0-32"
        string LoginButtonStyle "rounded/square/pill/gradient"
        string FontFamily "Google Font name"
        string HeadlineFontFamily "Headline font"
        string CustomCss "Max 10KB"
        string CustomHtml "Max 10KB, sanitized"
        bool ShowFeatureCards
        string CustomFeaturesJson "JSON array"
        string FooterText
        bool ShowPoweredBy
        string SocialButtonLayout "horizontal/vertical/icon-only"
        string LoginBackgroundImageUrl
        string LoginAnimationStyle "none/subtle/particles/gradient-flow"
        string DashboardThemeJson "Tenant default dashboard settings"
        string AllowedLayoutsJson "Which layouts tenant can use"
        bool AllowUserThemeOverride "Can users personalize?"
        string AllowedUserSettingsJson "Whitelist of settings users can change"
        string TermsOfServiceUrl
        string PrivacyPolicyUrl
        string DraftBrandingJson "Draft login settings"
        bool IsDraftPublished
        string LoginTextOverridesJson "Per-language text overrides"
    }

    USER ||--o| USER_SETTINGS_FIELD : has
    USER_SETTINGS_FIELD {
        string UserSettingsJson "Per-user dashboard preferences"
    }

    LOGIN_THEME {
        guid Id PK
        string Name
        string Slug UK
        string Description
        string Category "Corporate/Creative/Minimal/Bold"
        string PreviewImageUrl
        string ThumbnailImageUrl
        string ThemeDataJson "Full settings snapshot"
        bool IsFree
        string RequiredEdition "Free/Starter/Professional/Enterprise"
        int DisplayOrder
        bool IsActive
        bool IsSystem "Created by NEXORA team"
        int UsageCount "How many tenants use this"
        datetime CreatedAt
    }

    TENANT_SETTINGS ||--o| LOGIN_THEME : "applied from"
    SYSTEM_SETTINGS ||--o| LOGIN_THEME : "manages"
```

### New Fields Summary

**TenantSettings — 30 new fields:**

| Group | Fields | Count |
|---|---|---|
| Login background | BackgroundType, BackgroundValue, BackgroundOverlayOpacity, LoginBackgroundImageUrl | 4 |
| Login layout & card | LoginLayout, LoginCardStyle, LoginCardRadius, LoginButtonStyle | 4 |
| Typography | FontFamily, HeadlineFontFamily | 2 |
| Custom code | CustomCss, CustomHtml | 2 |
| Content | ShowFeatureCards, CustomFeaturesJson, FooterText, ShowPoweredBy, SocialButtonLayout, LoginAnimationStyle | 6 |
| Dashboard theme | DashboardThemeJson, AllowedLayoutsJson, AllowUserThemeOverride, AllowedUserSettingsJson | 4 |
| Compliance | TermsOfServiceUrl, PrivacyPolicyUrl | 2 |
| Draft/Publish | DraftBrandingJson, IsDraftPublished | 2 |
| Text customization | LoginTextOverridesJson | 1 |
| Email branding (v1.1) | CustomSenderEmail, CustomSenderName, MaintenancePageHtml | 3 |
| **Total** | | **30** |

**User entity — 1 new field:**

| Field | Type | Purpose |
|---|---|---|
| `UserSettingsJson` | string(10000) | Per-user dashboard preferences (layout, color theme, dark mode, etc.) |

**New entity — LoginTheme:** 12 fields (see ERD above)

**New entity — SystemSettings:** 4 fields (see ERD above)

---

## 6. Access Control Model

```mermaid
flowchart TD
    subgraph SA["System Admin<br/>(isSystemAdmin=true + permission)"]
        SA1["Set platform-wide defaults"]
        SA2["Manage Layout Catalog<br/>(mark free/paid/edition)"]
        SA3["Create/manage login themes"]
        SA4["Platform Appearance page"]
        SA5["Override any tenant"]
    end

    subgraph TA["Tenant Admin<br/>(has branding.manage permission)"]
        TA1["Login Customizer Studio"]
        TA2["Set tenant dashboard theme"]
        TA3["Pick layouts from allowed list"]
        TA4["Set which layouts users can pick"]
        TA5["Draft/Publish login changes"]
    end

    subgraph U["Regular User"]
        U1["Pick layout from tenant-allowed ✅"]
        U2["Toggle dark/light mode ✅"]
        U3["Toggle compact mode ✅"]
        U4["Change language ✅"]
        U5["Pick color theme ✅"]
        U6["CANNOT change component styles ❌"]
        U7["CANNOT write CSS/HTML ❌"]
    end
```

### Permission Matrix

| Action | System Admin | Tenant Admin (with perm) | Regular Admin | Regular User |
|---|---|---|---|---|
| Set platform defaults | ✅ | ❌ | ❌ | ❌ |
| Create theme templates | ✅ | ❌ | ❌ | ❌ |
| Manage layout catalog | ✅ | ❌ | ❌ | ❌ |
| Open Login Customizer Studio | ✅ | ✅ | ❌ | ❌ |
| Set tenant dashboard theme | ✅ | ✅ | ❌ | ❌ |
| Set allowed layouts for users | ✅ | ✅ | ❌ | ❌ |
| Pick layout for self | ✅ | ✅ | ✅ (from allowed) | ✅ (from allowed) |
| Toggle dark/light mode | ✅ | ✅ | ✅ | ✅ |
| Write custom CSS | ✅ | ✅ | ❌ | ❌ |
| Write custom HTML | ✅ | ✅ | ❌ | ❌ |

---

## 7. Login Customizer Studio — Complete UI Spec

### Studio Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  ← Back to Settings    Login Page Customizer    💾 Save Draft  │
│                                          [Publish] [Discard]    │
├──────────────────────┬──────────────────────────────────────────┤
│                      │                                          │
│  PANEL TABS:         │                                          │
│  ┌──┬──┬──┬──┬──┐    │                                          │
│  │🎨│📐│🖼│📝│⚙│    │                                          │
│  └──┴──┴──┴──┴──┘    │                                          │
│                      │         ┌─────────────────────┐          │
│  Panel content       │         │                     │          │
│  scrolls here        │         │   LIVE PREVIEW       │          │
│                      │         │   (iframe or         │          │
│  Each tab shows      │         │    direct render)    │          │
│  different controls  │         │                     │          │
│                      │         │   Updates in         │          │
│                      │         │   real-time as       │          │
│                      │         │   admin changes      │          │
│                      │         │   settings           │          │
│                      │         │                     │          │
│                      │         └─────────────────────┘          │
│                      │                                          │
│                      │     [💻 Desktop] [📱 Tablet] [📱 Mobile] │
│                      │                                          │
└──────────────────────┴──────────────────────────────────────────┘
```

### Panel Tabs & Controls

````carousel
**🎨 Branding Tab**
| Control | Component | Behavior |
|---|---|---|
| Logo | `ImageUploadField` | Drag-drop + URL, 2MB max |
| Favicon | `ImageUploadField` | .ico/.png/.svg |
| Company Name | `Input` | Updates preview in real-time |
| Primary Color | Color picker + hex | Updates buttons, links |
| Secondary Color | Color picker + hex | Updates gradients, accents |
| Palette Suggestions | Clickable swatches | 5 auto-generated palettes |
<!-- slide -->
**📐 Layout Tab**
| Control | Component | Behavior |
|---|---|---|
| Layout picker | Visual grid with thumbnails | 5 options: split/centered/fullscreen/overlay/minimal |
| Card style | Dropdown with preview | glass/solid/minimal/bordered/floating |
| Card radius | Range slider 0-32px | Updates border-radius |
| Button style | Dropdown with preview | rounded/square/pill/gradient |
| SSO layout | Radio group | horizontal/vertical/icon-only |
<!-- slide -->
**🖼 Background Tab**
| Control | Component | Behavior |
|---|---|---|
| Type selector | Radio with icons | Solid/Gradient/Image/Pattern/Video |
| Solid color | Color picker | Single bg color |
| Gradient builder | 2 pickers + direction | Custom gradient |
| Image upload | `ImageUploadField` | Background hero image |
| Pattern selector | Grid of SVG patterns | Geometric patterns |
| Overlay opacity | Range slider 0-100% | Darkens bg for readability |
| Animation style | Select | none/subtle/particles/gradient-flow |
<!-- slide -->
**📝 Content Tab**
| Control | Component | Behavior |
|---|---|---|
| Headline | `Input` | Big hero text |
| Subtitle | `Textarea` | Description text |
| Show Features | `Switch` | Toggle feature cards |
| Feature cards | CRUD list | Each: icon + title + description |
| Footer text | `Input` | Custom footer |
| Show Powered By | `Switch` | "Powered by NEXORA" toggle |
| Terms URL | `Input` | Terms of Service link |
| Privacy URL | `Input` | Privacy Policy link |
<!-- slide -->
**⚙ Advanced Tab**
| Control | Component | Behavior |
|---|---|---|
| Body font | Font dropdown with preview | Google Fonts |
| Headline font | Font dropdown with preview | Google Fonts |
| Custom CSS | Code editor | Max 10KB, syntax validation |
| Custom HTML | Code editor | Max 10KB, sanitized server-side |
| Text overrides | Key-value editor | Override login page strings per language |
````

### The 5 Login Layouts

````carousel
**Split (Default)**
```
┌──────────────┬──────────────┐
│  BRANDING    │    FORM      │
│  Logo        │  Username    │
│  Headline    │  Password    │
│  Features    │  [Login]     │
│  Footer      │  SSO buttons │
└──────────────┴──────────────┘
```
Best for: Enterprise, corporate
<!-- slide -->
**Centered**
```
┌────────────────────────────┐
│         [LOGO]             │
│       Company Name         │
│     ┌──────────────┐       │
│     │  Username    │       │
│     │  Password    │       │
│     │  [Login]     │       │
│     │  SSO buttons │       │
│     └──────────────┘       │
│     © 2026 Company         │
└────────────────────────────┘
```
Best for: Minimal, modern
<!-- slide -->
**Fullscreen**
```
┌────────────────────────────┐
│ ████ FULL BG IMAGE ████████│
│ ████ ┌──────────────┐ ████│
│ ████ │  [LOGO]      │ ████│
│ ████ │  Username    │ ████│
│ ████ │  Password    │ ████│
│ ████ │  [Login]     │ ████│
│ ████ └──────────────┘ ████│
└────────────────────────────┘
```
Best for: Visual brands
<!-- slide -->
**Overlay**
```
┌────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│ ▓▓ ╔═══glass════════╗ ▓▓▓▓│
│ ▓▓ ║  [LOGO]        ║ ▓▓▓▓│
│ ▓▓ ║  Username      ║ ▓▓▓▓│
│ ▓▓ ║  Password      ║ ▓▓▓▓│
│ ▓▓ ║  [Login]       ║ ▓▓▓▓│
│ ▓▓ ╚════════════════╝ ▓▓▓▓│
└────────────────────────────┘
```
Best for: Creative, luxury
<!-- slide -->
**Minimal**
```
┌────────────────────────────┐
│                            │
│        [LOGO]              │
│     Username: [_______]    │
│     Password: [_______]    │
│        [Login]             │
│  ── or continue with ──    │
│   [Google] [Microsoft]     │
│                            │
└────────────────────────────┘
```
Best for: Developer tools, B2B
````

---

## 8. Dashboard Theme Engine

### How It Works

The existing [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx) already controls 50+ layouts and 27 component styles. The change is WHERE the settings come from:

| Before (❌) | After (✅) |
|---|---|
| All from localStorage | Merged from DB (4 layers) → cached in localStorage |
| Per-browser, per-device | Per-user, cross-device |
| Admin has zero control | Admin sets defaults + restrictions |
| All layouts available to all | Edition-gated layout catalog |

### What Users Can Pick (from `AllowedUserSettingsJson` whitelist)

**Always allowed (accessibility):**
- Dark / Light / System mode
- Language
- Compact mode

**Allowed if tenant permits:**
- Layout template (from `AllowedLayoutsJson`)
- Color theme
- Font size
- Animation level
- Sidebar position

**Never allowed for regular users:**
- Component styles (cards, buttons, inputs, etc.)
- Custom CSS/HTML
- Background themes
- Gradient settings

---

## 9. Layout Catalog & Edition Gating

### How Layouts Work

```mermaid
flowchart TD
    DEV["NEXORA Dev Team<br/>Builds layouts in code"] --> CODE["50+ Layout Components<br/>(already exist in codebase)"]
    CODE --> CATALOG["Layout Catalog<br/>(SystemSettings.LayoutCatalogJson)"]

    SA["System Admin"] -->|"Marks free/paid"| CATALOG

    CATALOG --> FREE["Free Tier<br/>5 layouts"]
    CATALOG --> STARTER["Starter Tier<br/>12 layouts"]
    CATALOG --> PRO["Professional Tier<br/>30 layouts"]
    CATALOG --> ENT["Enterprise Tier<br/>ALL 50+ layouts"]

    TENANT["Tenant (Professional Plan)"] -->|"Sees 30 layouts"| PICK["Picks + sets defaults"]
    PICK -->|"Allows 10 for users"| USERS["Users pick from 10"]
```

### Edition → Layout Mapping

| Edition | # Layouts | Example Layouts |
|---|---|---|
| **Free** | 5 | `navigation`, `modern`, `minimal`, `classic`, `compact` |
| **Starter** | 12 | + `floating`, `elegant`, `tabbed`, `stacked`, `dual`, `dock`, `executive` |
| **Professional** | 30 | + `glassmorphism`, `galaxy`, `neon`, `cinema`, `vault`, `hub`, `wizard`, `kanban`, `bento`, etc. |
| **Enterprise** | ALL 50+ | + `terminal`, `chat`, `map`, `feed`, `crm`, `calendar`, all industry-specific |

### Layout Catalog JSON Structure

```json
{
  "layouts": [
    { "slug": "navigation", "name": "Navigation", "edition": "Free", "category": "Standard" },
    { "slug": "modern",     "name": "Modern",     "edition": "Free", "category": "Standard" },
    { "slug": "glassmorphism", "name": "Glassmorphism", "edition": "Professional", "category": "Premium" },
    { "slug": "kanban",     "name": "Kanban",     "edition": "Professional", "category": "Industry" },
    { "slug": "terminal",   "name": "Terminal",   "edition": "Enterprise", "category": "Industry" }
  ]
}
```

> [!NOTE]
> Layouts are **NOT uploaded by tenants**. They are built by the NEXORA dev team and shipped in code updates. The system admin controls which edition unlocks which layout. This is simpler, safer, and more maintainable than user-uploaded themes.

---

## 10. Theme Marketplace

### Theme Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft: System admin creates
    Draft --> Active: Published
    Active --> Archived: Deactivated
    Archived --> Active: Reactivated

    state Active {
        [*] --> Free
        [*] --> EditionGated
    }
```

### How Tenants Use Themes

```mermaid
sequenceDiagram
    participant TA as Tenant Admin
    participant Studio as Customizer Studio
    participant API as Backend API
    participant DB as Database

    TA->>Studio: Opens Presets/Themes panel
    Studio->>API: GET /login-themes?edition=Professional
    API->>DB: SELECT WHERE IsActive AND edition <= tenant.edition
    DB-->>API: Available themes
    API-->>Studio: Theme gallery

    TA->>Studio: Clicks "Preview" on a theme
    Studio->>Studio: Load theme data into preview (no save)

    TA->>Studio: Clicks "Apply Theme"
    Studio->>Studio: Populate all settings from theme.themeDataJson
    Note over Studio: Admin can still tweak individual settings

    TA->>Studio: Clicks "Save Draft"
    Studio->>API: PUT /tenants/my/settings/draft
    API->>DB: Save to DraftBrandingJson

    TA->>Studio: Clicks "Publish"
    Studio->>API: POST /tenants/my/settings/publish
    API->>DB: Copy draft → live settings
```

---

## 11. Draft / Publish Workflow

### Flow

```mermaid
flowchart LR
    EDIT["Admin edits in Studio"] --> DRAFT["Saved as Draft<br/>(DraftBrandingJson)"]
    DRAFT --> PREVIEW["Preview in Studio<br/>(live iframe)"]
    PREVIEW -->|"Happy"| PUBLISH["Publish<br/>(copy draft → live)"]
    PREVIEW -->|"Not happy"| EDIT
    DRAFT -->|"Abandon"| DISCARD["Discard Draft<br/>(delete DraftBrandingJson)"]
```

**Why this matters:**
- Prevents half-done or broken login pages from going live
- Admin can preview on all devices before publishing
- Aligns with Shopify's proven workflow

---

## 12. Full Customization Scope

### Everything That Can Be Customized

| Category | Elements | System | Who Manages |
|---|---|---|---|
| **Auth: Login** | Layout, background, card, button, fonts, CSS, HTML, features, footer, SSO, animation, text overrides | A | Tenant admin |
| **Auth: Register** | Same branding as login (shared settings) | A | Tenant admin |
| **Auth: 2FA** | Logo, colors, text | A | Tenant admin |
| **Auth: Password Reset** | Logo, colors, text | A | Tenant admin |
| **Auth: Error Pages** | Logo, colors, custom message | A | Tenant admin (v1.1) |
| **Dashboard: Layouts** | 50+ templates, edition-gated | B | System admin (catalog), Tenant admin (defaults), User (pick) |
| **Dashboard: Components** | Buttons, cards, inputs, selects, switches, tables, badges, modals, tooltips, trees, forms, toasts, loading, date pickers, calendars, checkboxes, radios | B | Tenant admin |
| **Dashboard: Colors** | 22 themes + custom hex, light/dark backgrounds, gradients | B | Tenant admin, User (if allowed) |
| **Dashboard: Typography** | Google Fonts for body + headlines | B | Tenant admin |
| **Dashboard: Animations** | Level, hover effects, speed | B | Tenant admin |
| **Dashboard: Spacing** | Border radius, spacing size, compact mode | B | Tenant admin, User (compact) |
| **Branding: Logo** | Logo image, type, animation, size | Both | Tenant admin |
| **Branding: Favicon** | Favicon image | Both | Tenant admin |
| **Email Templates** | Header logo, colors, footer, sender info | — | Tenant admin (v1.1) |
| **Loading Screens** | Style (spinner/dots/bars/pulse/wave/orbit/ripple/...) | B | Tenant admin |
| **Compliance** | Terms of Service URL, Privacy Policy URL | A | Tenant admin |
| **White-label** | "Powered by NEXORA" toggle | A | Tenant admin (Enterprise) |

---

## 13. Security Analysis

### Threats & Mitigations

| Threat | Mitigation |
|---|---|
| XSS via Custom HTML | Server-side HtmlSanitizer: strip `<script>`, `<iframe>`, event handlers, `javascript:` URIs |
| CSS injection | Block `javascript:`, `@import`, external `url()` in CustomCss |
| Data exfiltration via CSS | Block external URLs |
| DoS via large payloads | Max 10KB for CustomCss, CustomHtml. Max 20KB for JSON blobs |
| Privilege escalation | Backend validates permissions on every PUT. Frontend hides UI but backend enforces |
| Theme data manipulation | ThemeDataJson is read-only for tenants. Only system admins create themes |

### Sanitization Pipeline

```mermaid
flowchart LR
    INPUT["Raw HTML"] --> SANITIZE["HtmlSanitizer<br/>(server-side)"]
    SANITIZE --> ALLOWED["Allow: div, p, h1-h6, span, img, a, ul, ol, li"]
    SANITIZE --> STRIPPED["Strip: script, iframe, onclick, onload, javascript:, data:"]
    ALLOWED --> DB["Store sanitized in DB"]
```

---

## 14. Performance & Caching

| Concern | Strategy |
|---|---|
| Settings API call | ONE merged endpoint. Cached in localStorage (TTL: 5 min). Max 1 API call per session |
| Google Fonts | `<link rel="preconnect">` + `font-display: swap` + generic fallback |
| Background images | CDN-served, lazy load with blur placeholder |
| Custom CSS | Max 10KB, scoped to `.custom-css-scope` |
| Theme gallery images | Thumbnails: 400x300 WebP, lazy loaded |
| Live preview | Same-origin `postMessage`, no full reload |
| Studio bundle | Lazy-loaded (not in main bundle), code-split |

---

## 15. Edge Cases

| # | Case | Handling |
|---|---|---|
| 1 | No tenant settings record | All null → platform defaults |
| 2 | Invalid DashboardThemeJson | Catch parse → fall back to platform defaults |
| 3 | Unknown keys in JSON | Ignored (spread picks known keys only) |
| 4 | User picks restricted layout | Validated against `AllowedLayoutsJson`, reset if not allowed |
| 5 | Custom CSS breaks layout | Form has `!important` fallbacks, CSS scoped |
| 6 | Google Font doesn't exist | `font-display: swap` + `sans-serif` fallback |
| 7 | Background image fails | CSS fallback to `background-color` |
| 8 | `allowUserThemeOverride` → false | User panel shows "Managed by admin" badge, localStorage ignored |
| 9 | Tenant downgrades edition | Restricted layouts show lock icon + upgrade CTA |
| 10 | RTL language + custom CSS | RTL-aware container class `.rtl .custom-css-scope` |
| 11 | Draft exists but not published | Login page shows live settings, studio shows draft |
| 12 | System admin changes theme template | Themes are snapshots — applied data copied, not referenced |
| 13 | User clears browser cache | Next load fetches from DB, rebuilds localStorage cache |

---

## 16. Migration Strategy

```mermaid
flowchart TD
    MIGRATE["EF Migration"] --> ADD["Add 30 nullable columns<br/>+ 1 User column<br/>+ 2 new tables"]
    ADD --> EXISTING["Existing tenants:<br/>All new fields = NULL<br/>= platform defaults"]
    EXISTING --> ZERO["ZERO impact on<br/>existing behavior"]
    ADD --> LS["Existing localStorage users:<br/>Still works as before<br/>Until backend sync kicks in"]
```

> [!IMPORTANT]
> **Zero breaking changes.** All nullable with sensible defaults. Existing tenants see NO difference until explicitly configured.

---

## 17. Competitive Comparison

| Feature | Auth0 | Okta | Shopify | Azure B2C | Clerk | WorkOS | **NEXORA** |
|---|---|---|---|---|---|---|---|
| Logo/Colors | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Custom CSS | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Custom HTML | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Live preview studio | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Login layout templates | ❌ | ❌ | ❌ | ❌ | ❌ | Split only | **5 layouts** |
| Custom fonts | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ✅ |
| Theme marketplace | ❌ | ❌ | ✅ | ❌ | 6 prebuilt | ❌ | **✅** |
| Dashboard theme control | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **✅ (50+ layouts)** |
| Component-level styling | ❌ | ❌ | ❌ | ❌ | CSS vars | ❌ | **✅ (27 components)** |
| Per-user DB settings | ❌ | ❌ | N/A | ❌ | ❌ | ❌ | **✅** |
| Edition-gated features | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | **✅** |
| Draft/Publish | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | **✅** |
| Text overrides per lang | ✅ | ❌ | ✅ | ❌ | ✅ | ✅ | **✅** |
| Background image/video | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | **✅** |
| ToS/Privacy links | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | **✅** |

> [!CAUTION]
> **NEXORA is the ONLY platform that offers dashboard layout control + component-level styling + login customizer studio + edition-gated layout catalog.** No competitor has this combination.
