# 📖 NEXORA Customization System — v2 Production-Grade Analysis

> Architecture proposal + implementation reference.
> Upgraded with production-grade merge engine, security hardening, audit logging, accessibility, design tokens, caching strategy, and honest risk assessment.

---

## 1. Executive Summary

### Recommendation: Build This (with staged rollout)

This feature gives NEXORA a competitive moat that no current platform matches: **50+ dashboard layouts + component-level theming + login customizer studio + edition-gated catalog**, all backed by a 4-layer server-side settings merge engine.

However, the implementation touches sensitive areas. A staged rollout with thorough testing is essential.

### Honest Risk Assessment

| Area | Risk Level | Why |
|---|---|---|
| Database schema | 🟢 Low | All fields nullable, additive migration |
| Auth page rendering | 🟠 Medium-High | Login pages are critical path — broken login = locked out users |
| Dashboard layout system | 🟠 Medium | Layout shell changes affect every page |
| Settings merge precedence | 🟠 Medium | 4-layer merge with permission enforcement is complex logic |
| Caching / invalidation | 🟠 Medium | Stale settings after admin publishes = visible bugs |
| Custom CSS/HTML injection | 🔴 High | Even sanitized HTML on auth pages is a security surface |
| Permissions enforcement | 🟠 Medium | Write path must enforce who can change what at every level |
| SSR / hydration | 🟠 Medium | Theme affects first paint — mismatch = flash of wrong theme |

> [!WARNING]
> **Overall risk: Medium.** The DB changes are safe, but the runtime behavior across auth pages, layout shell, caching, and permissions requires careful engineering and thorough testing. This is NOT a "just add fields" project.

---

## 2. Two Core Systems

| System | Controls | Who |
|---|---|---|
| **A: Login Customizer** | All auth pages (login, register, 2FA, reset, error) | System admin + Tenant admin (with `branding.manage` permission) |
| **B: Dashboard Theme Engine** | Layouts, components, colors, fonts, spacing, animations — everything in [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx) | System admin → Tenant admin → Regular admin (picks from allowed) |

### Critical Entity Correction: Admin vs User

| Entity | Table | Who | Dashboard Access? |
|---|---|---|---|
| **[Admin](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-123)** | [Admins](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Tenancy/TenantsController.cs#476-495) | Platform operators: system admins, tenant admins, regular admins | ✅ Yes — they use the NEXORA dashboard |
| **[User](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/User.cs#8-76)** | `Users` | End-users / client-side: mobile app users, website visitors, API consumers | ❌ No — managed BY admins, don't log into dashboard |

> [!IMPORTANT]
> **Per-person dashboard preferences go on `Admin.AdminSettingsJson`, NOT on [User](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/User.cs#8-76).** Users (client-side) see the tenant's login page but never access the dashboard. The [User](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/User.cs#8-76) entity is unchanged.

---

## 3. System Architecture

```mermaid
flowchart TD
    subgraph Backend["Backend (Source of Truth)"]
        SYS["SystemSettings"]
        TS["TenantSettings"]
        ADMIN["Admin.AdminSettingsJson"]
        THEME["LoginTheme"]
        AUDIT["SettingsAuditLog"]
        SAN["HtmlSanitizer"]
    end

    subgraph API["API"]
        MERGED["GET /tenants/my/merged-settings<br/>Returns: 4-layer merged + ETag"]
        PUT_TS["PUT /tenants/settings"]
        PUT_ADMIN["PUT /admins/my/settings"]
    end

    SYS & TS & ADMIN --> MERGED
    MERGED -->|"ETag + JSON"| FE
    PUT_TS --> SAN --> TS
    PUT_TS --> AUDIT

    subgraph FE["Frontend"]
        TBP["TenantBrandingProvider<br/>(fetches on login)"]
        SP["SettingsProvider<br/>(applies merge result)"]
        LS["localStorage<br/>(read cache + ETag)"]
    end

    TBP --> SP --> LS
```

---

## 4. 4-Layer Settings Merge Engine (Production-Grade)

### Priority (lowest → highest)

```
Layer 1: Platform Defaults (hardcoded) — fallback for everything
Layer 2: System Admin Defaults (SystemSettings.DefaultThemeJson)
Layer 3: Tenant Defaults (TenantSettings.DashboardThemeJson)
Layer 4: Admin Preferences (Admin.AdminSettingsJson) — only whitelisted keys
```

### Deep Merge Rules

Settings JSON is **two levels deep** (groups → values). The merge must be schema-aware:

```csharp
// Server-side merge (C#)
MergedSettings Merge(
    Settings platformDefaults,
    string? systemDefaultsJson,
    string? tenantDefaultsJson,
    string? adminPrefsJson,
    bool allowAdminOverride,
    string[]? allowedAdminSettings)
{
    var result = platformDefaults.DeepClone();

    // Layer 2: System admin defaults
    if (systemDefaultsJson != null)
        DeepMerge(result, Parse(systemDefaultsJson));

    // Layer 3: Tenant defaults
    if (tenantDefaultsJson != null)
        DeepMerge(result, Parse(tenantDefaultsJson));

    // Layer 4: Admin preferences (whitelisted only)
    if (allowAdminOverride && adminPrefsJson != null)
    {
        var prefs = Parse(adminPrefsJson);
        foreach (var key in prefs.Keys)
        {
            if (IsAlwaysAllowed(key) || allowedAdminSettings?.Contains(key) == true)
                result[key] = prefs[key];
        }
    }

    return result;
}
```

### Merge Behavior by Type

| Data Type | Merge Rule | Example |
|---|---|---|
| Scalar (string, int, bool) | Higher layer replaces lower | `colorTheme: "blue"` → `"indigo"` |
| Object (nested settings group) | Deep merge — merge keys individually | `{ card: { style: "glass" } }` merges into `{ card: { style: "default", radius: 8 } }` → `{ card: { style: "glass", radius: 8 } }` |
| Array (e.g. feature cards) | Full replace (not element merge) | Tenant's feature cards completely replace system defaults |
| Null / missing key | Skip — does not override lower layer | `fontFamily: null` = "use whatever the lower layer says" |

### Always-Allowed Settings (bypass `AllowUserThemeOverride`)

These are accessibility/preference settings that admins can ALWAYS change:
- `theme` (dark/light/system)
- `language`
- `compactMode`
- `reducedMotion`
- `fontSize`

### Immutable Sections

These keys can NEVER be overridden by Layer 4 (admin prefs):
- `customCss`, `customHtml` — security-sensitive
- `allowedLayoutsJson` — structural, admin-only
- `showPoweredBy` — contractual (enterprise-only)

---

## 5. JSON Schema Versioning

### The Problem

The system stores 5+ JSON blobs. Over time, the schema will evolve: fields renamed, new fields added, old fields deprecated. Without versioning, deserialization fails silently or produces wrong behavior.

### Strategy

Every JSON blob includes a `_schemaVersion` field:

```json
{
  "_schemaVersion": 2,
  "colorTheme": "indigo",
  "layoutTemplate": "modern"
}
```

### Version Migration Pipeline

```mermaid
flowchart LR
    READ["Read JSON from DB"] --> CHECK{"_schemaVersion<br/>== CURRENT?"}
    CHECK -->|"Yes"| USE["Use as-is"]
    CHECK -->|"No / Missing"| MIGRATE["Run migration chain:<br/>v1→v2→v3→...→current"]
    MIGRATE --> SAVE["Save migrated JSON<br/>back to DB"]
    SAVE --> USE
```

### Migration Example

```csharp
// v1 → v2: "primaryColor" renamed to "colorTheme"
if (version < 2)
{
    if (json.ContainsKey("primaryColor"))
    {
        json["colorTheme"] = json["primaryColor"];
        json.Remove("primaryColor");
    }
    json["_schemaVersion"] = 2;
}
```

### DTO Validation

- Server validates JSON against expected schema on every write
- Unknown keys are stripped and logged (not silently accepted)
- Invalid enum values fall back to defaults with a warning in response

### Versioned Entities

| Entity | Version Fields |
|---|---|
| TenantSettings JSON blobs | `_schemaVersion` inside JSON |
| LoginTheme | `ThemeVersion` column |
| SystemSettings | `_schemaVersion` inside JSON |
| SettingsAuditLog | `VersionNumber` column |

---

## 6. Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    SYSTEM_SETTINGS {
        guid Id PK
        string DefaultThemeJson "Platform defaults"
        string LayoutCatalogJson "Edition to layout mapping"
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
        string BackgroundType
        string BackgroundValue
        double BackgroundOverlayOpacity
        string LoginLayout
        string LoginCardStyle
        int LoginCardRadius
        string LoginButtonStyle
        string FontFamily
        string HeadlineFontFamily
        string CustomCss
        string CustomHtml
        bool ShowFeatureCards
        string CustomFeaturesJson
        string FooterText
        bool ShowPoweredBy
        string SocialButtonLayout
        string LoginBackgroundImageUrl
        string LoginAnimationStyle
        string DashboardThemeJson
        string AllowedLayoutsJson
        bool AllowUserThemeOverride
        string AllowedAdminSettingsJson
        string TermsOfServiceUrl
        string PrivacyPolicyUrl
        string DraftBrandingJson
        bool IsDraftPublished
        string LoginTextOverridesJson
        int SettingsVersion "Incremented on publish"
    }

    ADMIN ||--o| ADMIN_SETTINGS : "has preferences"
    ADMIN_SETTINGS {
        string AdminSettingsJson "On Admin entity"
    }

    LOGIN_THEME {
        guid Id PK
        string Name
        string Slug UK
        string Description
        string Category
        string PreviewImageUrl
        string ThumbnailImageUrl
        string ThemeDataJson
        int ThemeVersion
        bool IsFree
        string RequiredEdition
        int DisplayOrder
        bool IsActive
        bool IsSystem
        int UsageCount
        datetime CreatedAt
    }

    SETTINGS_AUDIT_LOG {
        guid Id PK
        guid TenantId FK
        guid ChangedByAdminId FK
        string ChangeType "update/publish/discard/rollback/reset"
        string PreviousValueJson
        string NewValueJson
        int VersionNumber
        datetime ChangedAt
    }

    TENANT_SETTINGS ||--o{ SETTINGS_AUDIT_LOG : "tracks changes"
```

---

## 7. Access Control

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
|---|---|---|---|
| Set platform defaults | ✅ | ❌ | ❌ |
| Manage layout catalog | ✅ | ❌ | ❌ |
| Create theme templates | ✅ | ❌ | ❌ |
| Open Login Customizer | ✅ | ✅ | ❌ |
| Set tenant dashboard theme | ✅ | ✅ | ❌ |
| Write custom CSS/HTML | ✅ | ✅ | ❌ |
| Pick layout for self | ✅ | ✅ | ✅ (from allowed) |
| Toggle dark/light mode | ✅ | ✅ | ✅ (always) |
| Emergency reset | ✅ | ❌ | ❌ |

---

## 8. Login Customizer Studio UI

### Layout

```
┌───────────────────────────────────────────────────────────────┐
│ ← Back    Login Page Customizer     💾 Save Draft  [Publish] │
├────────────────────┬──────────────────────────────────────────┤
│ Panel Tabs:        │                                          │
│ [🎨][📐][🖼][📝][⚙]│      ┌───────────────────────┐          │
│                    │      │   LIVE PREVIEW         │          │
│ Active panel       │      │   (updates on change)  │          │
│ controls scroll    │      │                       │          │
│ here               │      └───────────────────────┘          │
│                    │      [💻 Desktop] [Tablet] [📱 Mobile]   │
│                    │                                          │
│                    │   ⚠ Low contrast warning                │
│                    │   ♿ Accessibility score: 87/100         │
└────────────────────┴──────────────────────────────────────────┘
```

### 5 Login Layouts

| Layout | Description | Best For |
|---|---|---|
| **Split** | 50/50 branding + form | Enterprise, corporate |
| **Centered** | Logo above, form centered | Minimal, modern |
| **Fullscreen** | BG image fills screen, form overlaid | Visual brands |
| **Overlay** | Glass card on background | Creative, luxury |
| **Minimal** | No branding panel, clean form | Developer tools |

---

## 9. Layout Catalog & Edition Gating

Layouts are built by the NEXORA dev team in code. NOT uploaded by tenants.

| Edition | Layouts | Count |
|---|---|---|
| Free | navigation, modern, minimal, classic, compact | 5 |
| Starter | + floating, elegant, tabbed, stacked, dual, dock, executive | 12 |
| Professional | + glassmorphism, galaxy, neon, cinema, vault, hub, kanban, bento, etc. | 30 |
| Enterprise | ALL including terminal, chat, map, feed, crm, calendar | 50+ |

---

## 10. Draft / Publish Workflow

```mermaid
flowchart LR
    EDIT["Edit in Studio"] --> DRAFT["Save Draft<br/>(DraftBrandingJson)"]
    DRAFT --> PREVIEW["Preview"]
    PREVIEW -->|"OK"| PUBLISH["Publish<br/>SettingsVersion++<br/>Audit log entry"]
    PREVIEW -->|"Not OK"| EDIT
    DRAFT --> DISCARD["Discard Draft"]
```

On **Publish**: `DraftBrandingJson` → copied to live fields. `SettingsVersion` incremented. `SettingsAuditLog` entry created with `PreviousValueJson` snapshot.

---

## 11. Audit Logging, Version History & Rollback

### Why This Is Critical

Login page customization changes what users see on the auth page. A bad publish can:
- Make the login page unusable (broken CSS)
- Display misleading content (phishing risk)
- Lock out all tenant users (broken layout)

**We MUST know who changed what, when, and be able to rollback.**

### Audit Log Entry

```json
{
  "id": "uuid",
  "tenantId": "uuid",
  "changedByAdminId": "uuid",
  "changeType": "publish",
  "previousValueJson": "{...full settings snapshot...}",
  "newValueJson": "{...new settings snapshot...}",
  "versionNumber": 7,
  "changedAt": "2026-03-18T12:00:00Z"
}
```

### Rollback Flow

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant DB

    Admin->>API: POST /tenants/settings/rollback/{versionNumber}
    API->>DB: Fetch SettingsAuditLog WHERE versionNumber = target
    DB-->>API: PreviousValueJson
    API->>DB: Restore settings from snapshot
    API->>DB: Create new audit log entry (type: rollback)
    API-->>Admin: 200 OK — rolled back to version N
```

---

## 12. Caching & Invalidation Strategy

### ETag-Based Cache

```mermaid
sequenceDiagram
    participant Browser
    participant Cache as localStorage
    participant API

    Browser->>Cache: Read cached settings + ETag
    alt Cache exists
        Browser->>API: GET /merged-settings<br/>If-None-Match: "etag-v7"
        alt Settings unchanged
            API-->>Browser: 304 Not Modified
            Note over Browser: Use cached (zero transfer)
        else Settings changed
            API-->>Browser: 200 + new ETag + new JSON
            Browser->>Cache: Update cache + ETag
        end
    else No cache
        Browser->>API: GET /merged-settings
        API-->>Browser: 200 + ETag + JSON
        Browser->>Cache: Store cache + ETag
    end
```

### Cache Invalidation Scenarios

| Event | What Happens |
|---|---|
| Tenant admin publishes new settings | `SettingsVersion++`. Next API call from any admin returns new data via ETag mismatch |
| Admin changes own preferences | Only their cache invalidated (version stays same, ETag changes for their user) |
| Edition upgrade/downgrade | `AllowedLayoutsJson` updated by system. Admin's cached layouts may include restricted ones — validated on next fetch |
| Admin clears browser | Next load fetches from API (cache miss) |
| Multiple tabs open | Each tab checks ETag independently. Tab that detects change updates localStorage, others pick up on next check |

### Stale-While-Revalidate

Frontend loads from cached settings **immediately** (no blocking API call) and revalidates in the background. If settings changed, UI updates seamlessly on next navigation.

---

## 13. SSR / First-Paint / Hydration Strategy

### The Problem

NEXORA uses Next.js. If theme settings are loaded client-side only, users see a "flash of default theme" before their actual theme loads. Server vs client theme mismatch causes React hydration errors.

### Solution

```mermaid
flowchart TD
    REQUEST["Page request"] --> SSR{"SSR or CSR?"}
    SSR -->|"SSR (login pages)"| COOKIE["Read theme cookie<br/>(set on last login)"]
    COOKIE --> INJECT["Inject critical CSS vars<br/>into SSR HTML &lt;head&gt;"]
    INJECT --> RENDER["Render with correct theme"]

    SSR -->|"CSR (dashboard)"| CACHE["Read localStorage cache"]
    CACHE --> APPLY["Apply theme immediately"]
    APPLY --> REVALIDATE["Background: fetch API<br/>check ETag"]
```

### Critical CSS Variables on First Paint

On login, a lightweight cookie stores essential theme values:
```
nexora-theme=dark;primary=#4f46e5;font=Inter
```

The server reads this cookie and injects into `<head>`:
```html
<style id="critical-theme">
  :root {
    --tenant-primary: #4f46e5;
    color-scheme: dark;
    font-family: 'Inter', sans-serif;
  }
</style>
```

This prevents flash-of-wrong-theme on SSR pages.

---

## 14. Security (Hardened)

### Risk Matrix

| Threat | Severity | Mitigation |
|---|---|---|
| XSS via Custom HTML | 🔴 Critical | Server-side HtmlSanitizer. Strip `<script>`, `<iframe>`, event handlers |
| Phishing via misleading login content | 🔴 Critical | Content review: custom HTML limited to predefined zones (below form, sidebar). Cannot replace core form elements |
| CSS injection breaking UX | 🟠 High | Scope all custom CSS to `.tenant-custom-scope`. Core form elements use `!important` fallbacks |
| External asset loading | 🟠 High | CSP header restricts `img-src`, `font-src` to trusted domains only |
| SVG XSS | 🟠 High | SVGs uploaded as images are sanitized (strip `<script>`, `onload`, etc.) |
| Oversized payloads | 🟡 Medium | Max: CSS 10KB, HTML 10KB, JSON 20KB, images 5MB |
| Data exfiltration via CSS | 🟡 Medium | Block `url()` to external domains in custom CSS |

### Emergency Safe Mode

If a tenant publishes broken settings:

```mermaid
flowchart LR
    BROKEN["Tenant login broken"] --> DETECT["System admin detects<br/>(or admin reports)"]
    DETECT --> SAFE["System admin activates<br/>Safe Mode for tenant"]
    SAFE --> RESET["Tenant settings temporarily<br/>fall back to platform defaults"]
    RESET --> FIX["Tenant admin fixes<br/>in Studio (draft mode)"]
    FIX --> PUBLISH["Republish"]
```

Safe Mode = `TenantSettings.IsSafeMode = true` → all custom branding ignored, platform defaults used.

### Recommendation on Custom HTML

> [!CAUTION]
> **For v1.0, replace arbitrary Custom HTML with predefined content blocks.** Offer 5-6 block types (text paragraph, image, feature list, testimonial, CTA button). This gives flexibility without the XSS surface area. Full Custom HTML can be released in v1.1 as an Enterprise-tier feature with mandatory review workflow.

---

## 15. Accessibility (First-Class Concern)

### Requirements

| Area | Requirement |
|---|---|
| **Color contrast** | All text must meet WCAG AA (4.5:1 for body, 3:1 for large text). Studio includes live contrast checker |
| **Focus states** | All interactive elements must have visible focus indicators, even with custom themes |
| **Keyboard navigation** | Login page fully navigable via keyboard regardless of layout/theme |
| **Reduced motion** | `prefers-reduced-motion` disables all animations (particles, gradient-flow, etc.) |
| **Text over images** | Background overlay opacity enforced minimum (0.4) when text is present over images |
| **Button/input sizing** | Minimum touch target 44x44px enforced regardless of custom styles |
| **RTL support** | All layouts tested in RTL. Custom CSS gets `.rtl` container class |
| **Mobile** | All 5 login layouts responsive. Preview in studio includes mobile view |

### Studio Accessibility Checker

The Customizer Studio includes a live accessibility panel:

| Check | Warning |
|---|---|
| Primary color on white bg < 4.5:1 | ⚠ "Primary color may be hard to read on light backgrounds" |
| Text over image without overlay | ⚠ "Add background overlay for readable text" |
| Animation style ≠ none | ℹ "Users with reduced-motion preference will not see animations" |
| Button radius > 24px + small font | ⚠ "Button text may be clipped" |

---

## 16. Design Tokens Architecture

### Why Tokens

Instead of scattered raw settings (`buttonStyle: "rounded"`, `cardStyle: "glass"`, etc.), the system should use a **semantic token layer** for consistency and validation.

### Token Hierarchy

```mermaid
flowchart TD
    RAW["Raw Values<br/>#4f46e5, 8px, Inter"] --> SEMANTIC["Semantic Tokens<br/>--color-primary, --radius-md, --font-body"]
    SEMANTIC --> COMPONENT["Component Tokens<br/>--btn-bg, --card-radius, --input-border"]
    COMPONENT --> CSS["CSS Variables<br/>(applied to DOM)"]
```

### How Tokens Map to Settings

| Setting Field | Semantic Token | CSS Variable |
|---|---|---|
| `primaryColor: "#4f46e5"` | `color.primary` | `--color-primary` |
| `loginCardRadius: 12` | `radius.card` | `--card-border-radius` |
| `fontFamily: "Inter"` | `font.body` | `--font-body` |
| `loginButtonStyle: "pill"` | `button.variant` | `--btn-border-radius: 999px` |

### Benefits

- **Consistency**: changing one token updates all components that reference it
- **Validation**: tokens have defined ranges — reject invalid values
- **Merge safety**: merging at token level is predictable
- **Theme compatibility**: prebuilt themes define token sets, not raw CSS

---

## 17. Component Theming: Realistic Boundaries

### Safe vs Unsafe Combinations

Not all component style combinations are visually compatible:

| Combination | Safe? | Issue |
|---|---|---|
| `cardStyle: glass` + `darkBg: default` | ✅ | Glass needs dark bg to show blur |
| `cardStyle: glass` + `lightBg: snow` | ⚠ | Glass barely visible on light |
| `buttonStyle: neon` + `lightMode` | ⚠ | Neon glows invisible on light |
| `tableStyle: matrix` + `buttonStyle: elegant` | ❌ | Jarring style clash |

### Approach: Curated Compatibility

Rather than allowing all 50+ styles in every combination:

1. **Prebuilt theme packs** = guaranteed-compatible combinations
2. **"Mix & match" mode** = power users can customize freely, with warnings
3. **Compatibility rules** stored in `LayoutCatalogJson` — studio shows warnings for clashing combinations

---

## 18. Edge Cases (Production-Grade)

| # | Case | Handling |
|---|---|---|
| 1 | Schema mismatch after deployment | JSON migration pipeline auto-upgrades on read |
| 2 | Theme version incompatibility | Theme's `ThemeVersion` < current → show "Update available" |
| 3 | Invalid asset references (deleted image) | `<img onerror>` fallback to solid color bg |
| 4 | Deleted Google Font | `font-display: swap` + `sans-serif` fallback |
| 5 | Multiple admins editing simultaneously | Last-write-wins with optimistic concurrency (`SettingsVersion` check) |
| 6 | Publish race condition | `SettingsVersion` acts as optimistic lock — 409 Conflict if version mismatch |
| 7 | Downgrade: tenant loses access to layout | Validate on login. If current layout restricted, fall back to `navigation` |
| 8 | Admin pref for layout no longer allowed | Validated server-side on merge — silently reset to tenant default |
| 9 | Corrupted draft JSON | Catch parse error → draft discarded, admin notified |
| 10 | `AllowUserThemeOverride` toggled false | Admin panel shows "Managed by your organization" badge |
| 11 | Old localStorage shape after upgrade | Frontend detects `_schemaVersion` mismatch → refetch from API |
| 12 | RTL + custom CSS | Custom CSS gets `.rtl .tenant-custom-scope` container |
| 13 | Safe mode activated | All tenant branding bypassed, platform defaults used |

---

## 19. Asset Governance

| Asset Type | Max Size | Formats | Storage |
|---|---|---|---|
| Logo | 2 MB | PNG, JPG, SVG, WebP | CDN / static file storage |
| Favicon | 512 KB | ICO, PNG, SVG | CDN |
| Background image | 5 MB | JPG, PNG, WebP | CDN with lazy loading |
| Background video | 20 MB | MP4, WebM | CDN with poster fallback |
| Theme thumbnail | 500 KB | WebP, PNG | CDN |
| SVG uploads | 100 KB | SVG (sanitized) | CDN after sanitization |

### Processing Pipeline

```mermaid
flowchart LR
    UPLOAD["Admin uploads image"] --> VALIDATE["Validate: size, format, dimensions"]
    VALIDATE -->|"OK"| OPTIMIZE["Optimize: resize, compress, WebP"]
    VALIDATE -->|"SVG"| SANITIZE_SVG["Sanitize: strip scripts, events"]
    OPTIMIZE --> CDN["Store on CDN"]
    SANITIZE_SVG --> CDN
    VALIDATE -->|"Rejected"| ERROR["400: File too large / format not supported"]
```

---

## 20. Testing Strategy

| Category | Tests | Priority |
|---|---|---|
| **Merge engine** | Unit tests for all 4 layers, deep merge, whitelist enforcement, immutable keys, null handling, schema migration | 🔴 Critical |
| **Permission enforcement** | System admin CAN set defaults, tenant admin CAN customize, regular admin CANNOT access studio, regular admin CAN pick from allowed | 🔴 Critical |
| **Sanitization** | XSS payloads in Custom HTML stripped, `<script>` removed, event handlers removed, external URLs blocked in CSS | 🔴 Critical |
| **Schema migration** | v1→v2 migration works, unknown keys stripped, deprecated fields normalized | 🟠 High |
| **Cache invalidation** | ETag changes on publish, 304 returned when unchanged, stale cache refreshed | 🟠 High |
| **Rollback** | Rollback restores previous version, audit log created, version number correct | 🟠 High |
| **Login page rendering** | All 5 layouts render correctly, custom CSS applied, Google Fonts loaded, backgrounds display | 🟠 High |
| **Edition gating** | Free tenant sees 5 layouts only, downgraded tenant's locked layout falls back | 🟡 Medium |
| **Multi-tenant isolation** | Tenant A's settings never leak to Tenant B | 🔴 Critical |
| **Accessibility** | WCAG AA contrast, keyboard nav, focus states, reduced motion, RTL | 🟡 Medium |
| **Concurrent edits** | Optimistic concurrency rejects stale writes with 409 | 🟡 Medium |

---

## 21. Operational Safety & Recovery

| Scenario | Recovery |
|---|---|
| Tenant publishes broken login | System admin activates **Safe Mode** → platform defaults used |
| Tenant admin locked out by own changes | System admin can reset tenant settings to platform defaults |
| Rollback needed | Admin selects version from audit log → one-click restore |
| Corrupted JSON in DB | Schema validator catches on read → falls back to defaults + logs error |
| CDN outage (images fail) | CSS fallbacks: `background-color` instead of image. Logo: text fallback |
| All settings lost | Audit log contains full snapshots → can reconstruct from any point |

---

## 22. Migration Strategy (Honest Assessment)

### What IS backward-compatible

- All new DB columns are nullable with defaults → existing tenants unaffected
- No existing API contracts broken — only new fields added
- LoginTheme and SystemSettings are new tables — no migration conflicts

### What NEEDS careful handling

| Risk | Mitigation |
|---|---|
| Old localStorage data has no `_schemaVersion` | Frontend treats missing version as v0, triggers API refetch |
| [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx) currently reads ONLY from localStorage | Must be fully rewritten to accept merged server data. Falls back gracefully during transition |
| Login page currently has ONE layout (split) | Layout switch must default to `split` when `loginLayout` is null |
| Existing tenants with `primaryColor` set | Continue working — field is already in DB. New fields extend, not replace |

> [!NOTE]
> **The DB migration is safe. The runtime migration requires integration testing** across: settings provider merge, login page layouts, and cache behavior. A feature flag is recommended for phased rollout.

---

## 23. Theme Marketplace Governance

| Concern | Strategy |
|---|---|
| Theme compatibility | Themes store `ThemeVersion`. When system schema upgrades, themes with old versions show "Update needed" |
| Review workflow | System admin creates theme → marks active. No third-party uploads. Internal review only |
| Deprecation | Theme marked `IsActive = false`. Tenants using deprecated theme keep it, but it's hidden from gallery |
| Preview generation | On theme creation, studio renders preview images (desktop + mobile) automatically |
| Asset strategy | Theme thumbnails are snapshots (stored), not references. Theme doesn't break if studio changes |
| Long-term schema compat | `ThemeDataJson` includes `_schemaVersion`. Migrated on apply if outdated |

---

## 24. Competitive Comparison

| Feature | Auth0 | Okta | Shopify | Azure B2C | Clerk | WorkOS | **NEXORA** |
|---|---|---|---|---|---|---|---|
| Logo/Colors | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Custom CSS | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Live preview studio | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Login layouts | ❌ | ❌ | ❌ | ❌ | ❌ | Split only | **5 layouts** |
| Dashboard theme | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **50+ layouts** |
| Component styling | ❌ | ❌ | ❌ | ❌ | CSS vars | ❌ | **27 components** |
| Per-admin DB settings | ❌ | ❌ | N/A | ❌ | ❌ | ❌ | **✅** |
| Draft/Publish | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | **✅** |
| Audit + Rollback | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | **✅** |
| Accessibility checker | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Edition-gated catalog | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | **✅** |
| Emergency safe mode | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
