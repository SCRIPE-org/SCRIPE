# NEXORA Customization Platform — v4.1 Final Architecture

> Locked architecture proposal. All decisions finalized. Engineering-review-ready.
> Resolves all v4 ambiguities. No open questions remain.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Locked Architecture Decisions](#2-locked-decisions)
3. [Glossary & Terminology Boundaries](#3-glossary)
4. [The 5 Customization Layers](#4-five-layers)
5. [Capability Tiers](#5-capability-tiers)
6. [Composition Chain](#6-composition-chain)
7. [Storage Model](#7-storage-model)
8. [Database Schema](#8-schema)
9. [4-Layer Settings Merge Engine](#9-merge-engine)
10. [Design Tokens Architecture](#10-tokens)
11. [Slot-Based Composition (v1 vs v2 Scope)](#11-slots)
12. [Content Blocks](#12-blocks)
13. [Widget & Extension Architecture](#13-extensions)
14. [Extension Governance & Lifecycle](#14-governance)
15. [Compatibility & Validation Engine](#15-validation)
16. [Unified Runtime Fallback Policy](#16-fallback)
17. [JSON Schema Versioning](#17-versioning)
18. [Access Control](#18-access-control)
19. [Security Model](#19-security)
20. [Caching & Invalidation](#20-caching)
21. [SSR & First-Paint Strategy](#21-ssr)
22. [Login Customizer Studio](#22-studio)
23. [Draft / Publish / Rollback](#23-draft)
24. [Audit Logging & Version History](#24-audit)
25. [Layout Catalog & Edition Gating](#25-layouts)
26. [Theme Marketplace Governance](#26-themes)
27. [Accessibility](#27-accessibility)
28. [Asset Governance](#28-assets)
29. [Operational Safety](#29-ops)
30. [Edge Cases](#30-edge-cases)
31. [Internal SDK & Developer Model](#31-sdk)
32. [Testing Strategy](#32-testing)
33. [Migration Strategy](#33-migration)
34. [Phased Roadmap](#34-roadmap)
35. [Competitive Comparison](#35-competitive)
36. [System-Wide (Global) Customization Layer](#36-system-wide)
37. [Light/Dark Theme Architecture](#37-themes)
38. [Expanded Layout Catalog](#38-layouts)
39. [Implementation Status Tracker](#39-status)

---

## 1. Executive Summary

NEXORA's customization system is a **platform**, not a feature. It provides 5 layers of customization — branding, theming, layout composition, content blocks, and extensions — controlled through configuration-first design, structured extensibility, and strict zero-trust security boundaries.

### Risk Assessment

| Area | Risk | Rationale |
|---|---|---|
| DB schema | 🟢 Low | Nullable additive columns, no breaking changes |
| Auth page rendering | 🟠 Medium-High | Login = critical authentication path |
| Layout shell | 🟠 Medium | Affects every dashboard page surface |
| Merge engine | 🟠 Medium | 4-layer with path whitelist, must be deterministic |
| Caching | 🟠 Medium | Stale settings = visible bugs, ETag must be precise |
| Extension system (v2+) | 🟠 Medium | New runtime surface, sandboxed, internal-only initially |
| Security | 🟢 Low | Zero-trust, server-enforced, no raw code in v1 |

> [!WARNING]
> **Overall: Medium risk.** All runtime changes are feature-flagged with staged rollout. DB changes are safe additive. Security is zero-trust by design.

---

## 2. Locked Architecture Decisions

> [!CAUTION]
> **These decisions are FINAL. Do not reopen without a formal architecture review.**

| # | Decision | Rationale |
|---|---|---|
| 1 | **Hybrid storage** (columns + versioned JSON) | Queryable fields = columns. Evolving config = JSON blobs |
| 2 | **`AdminSettingsJson` lives on `Admin` entity** | No extra JOIN, loaded with admin during auth |
| 3 | **`LoginBrandingJson` is one consolidated blob** | 18 fields always read/written together, schema evolves |
| 4 | **No raw HTML/CSS/JS in v1** | Content blocks + design tokens replace the need |
| 5 | **Login pages are server-authoritative** | No client cache trust for authentication pages |
| 6 | **Dashboard uses SWR + ETag** | Fast from localStorage, validated in background |
| 7 | **Optimistic concurrency only** (no last-write-wins) | `expectedVersion` on publish, 409 on conflict |
| 8 | **Slots are platform-defined only** | Tenants configure content within slots, never create slots |
| 9 | **v1 slots are limited to login page zones** | Dashboard-wide slot composition arrives in v2 |
| 10 | **Early widgets are internal/system-only** | No third-party code execution. Partner model = v2.1+ |
| 11 | **Rendering-hint cookie = cosmetic only** | Non-sensitive values, fallback to platform defaults |
| 12 | **Sandboxed iframe for studio preview** | `sandbox="allow-same-origin"`, draft via `postMessage` |
| 13 | **All JSON blobs require `_schemaVersion`** | Migration pipeline runs on read |
| 14 | **Feature flag `ENABLE_CUSTOMIZATION_V2`** | Gates all new rendering at runtime |

---

## 3. Glossary & Terminology Boundaries

> [!IMPORTANT]
> **These terms have precise, non-overlapping definitions. Use them exactly as defined.**

| Term | Definition | Lifecycle | Availability |
|---|---|---|---|
| **Block** | Structured content unit (JSON data → React component). Rendered in slots. No executable logic. No side effects. | Stateless. Created/edited by tenant admin | v1.0 |
| **Widget** | Registered UI component with a manifest declaring capabilities, allowed slots, and version. Rendered by the platform runtime. Has limited reactive state | Registered → Reviewed → Active → Deprecated | v2.0 |
| **Extension** | A lifecycle-managed package: widget + configuration + capabilities + governance metadata. The deployment and management unit | Extensions contain widgets. Managed through registry | v2.0 |
| **Slot** | Named injection zone in a page layout. Declared by layout definitions. Platform-defined only | Immutable per layout version. Cannot be created by tenants | v1.0 (login), v2.0 (dashboard) |
| **Token** | Semantic design value mapped to CSS custom property. The core theming primitive | Derived from merged settings at runtime | v1.0 |
| **Preset** | Complete set of tokens + layout + blocks = a guaranteed-compatible theme snapshot | Copy-on-apply. Immutable after creation | v1.0 |

> [!NOTE]
> **The term "plugin" is NOT used in this architecture.** All extensibility is modeled as widgets contained within extensions. This avoids confusion with arbitrary plugin/runtime models.

---

## 4. The 5 Customization Layers

```mermaid
flowchart TB
    L1["Layer 1: Branding<br/>Logo, favicon, colors, company name"]
    L2["Layer 2: Theming<br/>Design tokens, color schemes, typography"]
    L3["Layer 3: Layout & Composition<br/>Page layouts, slot configuration"]
    L4["Layer 4: Content Blocks<br/>Structured content in platform-defined slots"]
    L5["Layer 5: Extensions & Widgets<br/>Registered components in allowed zones"]

    L1 --> L2 --> L3 --> L4 --> L5

    style L1 fill:#22c55e,color:#000
    style L2 fill:#3b82f6,color:#fff
    style L3 fill:#8b5cf6,color:#fff
    style L4 fill:#f59e0b,color:#000
    style L5 fill:#ef4444,color:#fff
```

| Layer | Version | Safety | Mechanism |
|---|---|---|---|
| 1. Branding | v1.0 | 🟢 Very safe | Typed DB columns |
| 2. Theming | v1.0 | 🟢 Safe | Design tokens + presets |
| 3. Layout | v1.0 login / v2.0 dashboard | 🟢 Safe | Platform-defined slots |
| 4. Content Blocks | v1.0 | 🟡 Safe (structured) | JSON block definitions |
| 5. Extensions | v2.0 (internal-only) | 🟠 Controlled | Manifests + registry |

### Configuration-First Principle

> The safest and most scalable flexibility comes from structured configuration, not arbitrary code. Tokens, presets, slots, and blocks can express the vast majority of customization needs without exposing security surfaces. Raw code (T4) is an escape hatch, not the primary customization path.

---

## 5. Capability Tiers

| Tier | Who | What They Can Do | Version |
|---|---|---|---|
| **T1: Safe Configuration** | All admins | Dark/light, language, compact mode, fontSize, reducedMotion | v1.0 |
| **T2: Structured Customization** | Tenant admins (with perm) | Logo, colors, fonts, layout, content blocks, theme preset | v1.0 |
| **T3: Advanced Customization** | Tenant admins (Enterprise) | Token overrides, widget enablement, slot content config | v2.0 |
| **T4: Reviewed Customization** | Enterprise + explicit review | Scoped CSS, partner widgets. Feature-flagged, audited, CSP-enforced | v2.1+ |

> [!IMPORTANT]
> **T4 is NOT part of v1 or v2.0.** Raw HTML/CSS/JS is only available in T4 — Enterprise-tier, explicitly feature-flagged, admin-acknowledged, heavily sandboxed.

---

## 6. Composition Chain

> This diagram shows how all concepts relate. Each level builds on the one above it.

```mermaid
flowchart TD
    PRESET["Preset<br/>(tokens + layout + default blocks)"]
    LAYOUT["Layout<br/>(defines page structure + declares slots)"]
    SLOT["Slot Registry<br/>(available zones per layout, max items, accepted types)"]
    SLOTCFG["Slot Config<br/>(tenant's block/widget assignments per slot)"]
    BLOCK["Content Blocks<br/>(structured JSON rendered by platform)"]
    WIDGET["Widgets v2<br/>(registered components with manifests)"]
    TENANT["Tenant Enablement<br/>(edition-gated, permission-checked)"]
    RENDER["Rendered Page"]

    PRESET --> LAYOUT
    LAYOUT --> SLOT
    SLOT --> SLOTCFG
    SLOTCFG --> BLOCK
    SLOTCFG --> WIDGET
    TENANT --> SLOTCFG
    BLOCK --> RENDER
    WIDGET --> RENDER
```

| Layer | Controls | Owned By |
|---|---|---|
| **Preset** | Tokens (colors, typography, spacing, radius) | System admin / theme marketplace |
| **Layout** | Page structure + which slots exist | NEXORA engineering (platform-defined) |
| **Slot registry** | What each slot accepts (block/widget), max items | Layout definition (immutable) |
| **Slot config** | What's actually placed in each slot | Tenant admin (within rules) |
| **Block** | Content data (text, image, features, etc.) | Tenant admin (structured JSON) |
| **Widget** | Registered UI component with manifest | System admin (v2, internal-only) |
| **Tenant enablement** | What layouts/widgets a tenant may use | Edition + feature flags |

---

## 7. Storage Model

### Final Decision: Hybrid (Columns + Versioned JSON)

| Storage Type | What | Why |
|---|---|---|
| **DB columns** | Queried/indexed/public: `LogoUrl`, `PrimaryColor`, `CompanyName`, `FaviconUrl`, `SecondaryColor`, `LoginHeadline`, `LoginSubtitle`, `TermsOfServiceUrl`, `PrivacyPolicyUrl`, `IsSafeMode`, `SettingsVersion`, `AllowAdminThemeOverride` | Fast queries, public DTOs |
| **Versioned JSON** | Complex evolving config: `LoginBrandingJson`, `DashboardThemeJson`, `AllowedLayoutsJson`, `AllowedAdminSettingsJson`, `DraftBrandingJson`, `LoginTextOverridesJson`, `CustomFeaturesJson`, `SlotConfigJson` | Schema evolves without migrations |
| **Snapshots** | `SettingsAuditLog.PreviousValueJson`, `LoginTheme.ThemeDataJson` | Point-in-time, never mutated |
| **Widget manifests** | `WidgetRegistry.ManifestJson` (v2+) | Extension contracts |

### Where Tenant Widget Enablement Lives

> [!IMPORTANT]
> **Decision: Widget assignments live INSIDE `SlotConfigJson`, not in a separate table.**

Rationale:
- Widget placement is inseparable from slot assignment — a widget IS assigned to a slot
- Avoids a second JSON blob/table that must be kept in sync with SlotConfigJson
- Slot validation already checks `accepts: ["block", "widget"]` — widget entries are validated the same way
- SlotConfigJson is already versioned, audited, and draft-publishable

```json
{
  "_schemaVersion": 1,
  "slots": {
    "login.sidebar.top": [
      { "type": "block", "blockType": "featureList", "data": { "items": [] } },
      { "type": "widget", "widgetSlug": "announcement-banner", "config": { "message": "Welcome!" } }
    ]
  }
}
```

The `type` discriminator (`"block"` vs `"widget"`) determines rendering path. Widget entries reference the registry slug and carry inline config (validated against the widget's `configSchema`).

---

## 8. Database Schema

```mermaid
erDiagram
    SYSTEM_SETTINGS {
        guid Id PK
        string DefaultThemeJson
        string LayoutCatalogJson
        string SlotRegistryJson "Platform-defined slots per layout"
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
        string TermsOfServiceUrl
        string PrivacyPolicyUrl
        string LoginBrandingJson "18 login fields, consolidated"
        string DashboardThemeJson "Tenant dashboard defaults"
        string AllowedLayoutsJson "Allowed layout slugs"
        bool AllowAdminThemeOverride
        string AllowedAdminSettingsJson "Path whitelist"
        string DraftBrandingJson "Unpublished draft"
        string LoginTextOverridesJson "Per-lang strings"
        string CustomFeaturesJson "Feature cards"
        string SlotConfigJson "Block+widget assignments per slot"
        int SettingsVersion "Optimistic concurrency"
        bool IsSafeMode "Emergency fallback"
    }

    ADMIN {
        string AdminSettingsJson "Per-admin preferences"
    }

    LOGIN_THEME {
        guid Id PK
        string Name
        string Slug UK
        string ThemeDataJson "Snapshot, copy-on-apply"
        int ThemeSchemaVersion
        bool IsFree
        string RequiredEdition
        bool IsActive
    }

    SETTINGS_AUDIT_LOG {
        guid Id PK
        guid TenantId FK
        guid ChangedByAdminId FK
        string ChangeType
        string PreviousValueJson
        string NewValueJson
        int VersionNumber
        datetime ChangedAt
    }

    WIDGET_REGISTRY {
        guid Id PK
        string Slug UK
        string Name
        string ManifestJson "Capabilities, slots, version"
        string RequiredEdition
        bool IsActive
        bool IsSystem "True = internal, system-controlled"
        int Version
        datetime RegisteredAt
        string RegisteredBy
    }
```

---

## 9. 4-Layer Settings Merge Engine

### Priority (lowest → highest)

```
Layer 1: Platform Defaults (hardcoded in code)
Layer 2: System Admin Defaults (SystemSettings.DefaultThemeJson)
Layer 3: Tenant Defaults (TenantSettings.DashboardThemeJson)
Layer 4: Admin Preferences (Admin.AdminSettingsJson) — path-whitelisted
```

### Merge Rules

| Type | Rule |
|---|---|
| Scalar | Higher layer replaces lower |
| Object | Deep merge (recursive key-by-key) |
| Array | Full replace (not element merge) |
| Null / missing | Skipped — lower layer preserved |

### Path-Based Whitelist (Layer 4)

Admin overrides validated against `TenantSettings.AllowedAdminSettingsJson`:

```json
{
  "_schemaVersion": 1,
  "allowedPaths": [
    "appearance.colorTheme",
    "appearance.theme",
    "layout.template",
    "preferences.compactMode",
    "preferences.reducedMotion"
  ]
}
```

**Always-allowed paths** (bypass `AllowAdminThemeOverride` flag):
`appearance.theme`, `preferences.language`, `preferences.compactMode`, `preferences.reducedMotion`, `preferences.fontSize`

**Immutable paths** (never overridable by Layer 4):
`customContent.*`, `allowedLayoutsJson`, `showPoweredBy`, `slotConfig.*`

### Zero-Trust Merge

Every merge operation runs server-side. The client **never** merges layers locally. The merge engine:
1. Loads all 4 layers from their sources
2. Applies deep merge with precedence rules
3. Strips any admin override paths not in the whitelist
4. Validates result against JSON schema
5. Returns merged output + ETag

---

## 10. Design Tokens Architecture

### Token Pipeline

```mermaid
flowchart LR
    STORED["Stored Settings<br/>(merged JSON)"] --> SEMANTIC["Semantic Tokens<br/>color.primary, radius.md"]
    SEMANTIC --> COMPONENT["Component Tokens<br/>btn.bg, card.radius"]
    COMPONENT --> CSS["CSS Variables<br/>--btn-bg, --card-radius"]
    CSS --> DOM["Applied to DOM"]
```

### Token Categories

| Category | Examples | Controlled By |
|---|---|---|
| **Color** | `color.primary`, `color.surface`, `color.accent`, `color.error` | Branding + theme preset |
| **Typography** | `font.body`, `font.heading`, `font.mono`, `font.size.*` | Theme preset |
| **Spacing** | `space.xs` through `space.3xl` | Theme preset |
| **Radius** | `radius.sm`, `radius.md`, `radius.full` | Theme preset |
| **Elevation** | `shadow.sm`, `shadow.md`, `shadow.lg` | Theme preset |
| **Component** | `btn.bg`, `card.border`, `input.bg`, `nav.width` | Layout + theme |

### Token Validation Rules

| Rule | Enforcement |
|---|---|
| Color values must be valid hex/hsl/rgb | Schema validation on write |
| Spacing must be positive numbers | Schema validation |
| Radius cannot exceed layout constraints | Compatibility check |
| Font family must be from approved list or Google Fonts | Whitelist validation |
| Component tokens inherit from semantic tokens | Merge engine enforces |

---

## 11. Slot-Based Composition

### v1 vs v2 Scope — Explicit Boundary

> [!IMPORTANT]
> **v1 and v2 have fundamentally different slot scopes.**

| | v1.0 | v2.0 |
|---|---|---|
| **Scope** | Login page zones only | All pages (login + dashboard + custom) |
| **Slots available** | 6 platform-defined login slots | 20+ slots across all layouts |
| **Content** | Blocks only | Blocks + widgets |
| **Who defines slots** | NEXORA engineering (hardcoded in layout components) | NEXORA engineering (via `SlotRegistryJson`) |
| **Configuration** | `SlotConfigJson` on `TenantSettings` | Same, expanded schema |
| **Slot creation by tenants** | ❌ Never | ❌ Never |

### v1 Login Slots (Platform-Defined)

```
┌──────────────────────────────────────────┐
│ Split Layout                              │
│                                          │
│ ┌─────────────┐  ┌─────────────────────┐ │
│ │ sidebar.top │  │                     │ │
│ │             │  │    form.above       │ │
│ │ sidebar.    │  │  ┌───────────────┐  │ │
│ │ content     │  │  │  LOGIN FORM   │  │ │
│ │             │  │  └───────────────┘  │ │
│ │ sidebar.    │  │    form.below       │ │
│ │ bottom      │  │                     │ │
│ └─────────────┘  └─────────────────────┘ │
│              footer                       │
└──────────────────────────────────────────┘
```

| Slot ID | Accepts | Max Items | Available In |
|---|---|---|---|
| `login.sidebar.top` | block | 2 | Split layout only |
| `login.sidebar.content` | block | 5 | Split layout only |
| `login.sidebar.bottom` | block | 2 | Split layout only |
| `login.form.above` | block | 1 | All layouts |
| `login.form.below` | block | 2 | All layouts |
| `login.footer` | block | 1 | All layouts |

### Slot Ownership Rules

1. **Slots are platform-defined only.** New slots are introduced exclusively by layout definitions shipped by NEXORA engineering
2. **Tenants configure content within slots** — they choose what blocks/widgets go in, not where slots exist
3. **Each layout declares its own slots.** Switching layouts may change available slots. Content from slots that don't exist in the new layout is preserved in storage but not rendered
4. **Slot registry is immutable per layout version.** Changing slot structure requires a new layout version

---

## 12. Content Blocks

### Block Types (v1)

| Type | Fields | Renders As | Risk |
|---|---|---|---|
| `text` | `content` (plain text, max 500 chars) | `<p>` | 🟢 None |
| `image` | `src`, `alt`, `maxWidth` | `<img>` (from trusted CDN only) | 🟢 None (CSP) |
| `featureList` | `items[{icon, title, description}]` max 6 | Styled list | 🟢 None |
| `testimonial` | `quote`, `author`, `role`, `avatar` | Quote card | 🟢 None |
| `ctaButton` | `label`, `url`, `variant` | `<a>` styled as button | 🟡 URL validated |
| `divider` | `style` (line/space/dots) | `<hr>` variant | 🟢 None |

### CTA Button URL Validation

- Must match `https://` or relative path starting with `/`
- No `javascript:`, `data:`, `blob:`, `vbscript:` protocols
- No `onclick`, `onerror`, or other event handler attributes
- Server-side validated on save, client-side validated in studio

### Why Blocks ≠ Widgets

| | Block | Widget |
|---|---|---|
| Data model | JSON content → stateless React component | Manifest + reactive component |
| Logic | Zero. Pure data rendering | Limited (from data bridge) |
| Dependencies | None | Platform SDK |
| Side effects | None | Restricted (declared capabilities) |
| Available | v1.0 | v2.0 |
| Created by | Tenant admin (UI) | NEXORA engineering (code) |

---

## 13. Widget & Extension Architecture (v2.0)

### Initial Trust Model

> [!CAUTION]
> **v2.0 widgets are INTERNAL/SYSTEM-ONLY.** No third-party executable code.

| Phase | Widget Source | Trust Level |
|---|---|---|
| **v2.0** | Internal NEXORA engineering only | System-trusted. `IsSystem = true` |
| **v2.1+** | Internal + reviewed partner widgets | Partner-reviewed. Manual audit required |
| **v3.0+ (future)** | Broader ecosystem (if ever) | Sandboxed + reviewed + CSP-enforced |

### Widget Manifest

```json
{
  "slug": "announcement-banner",
  "name": "Announcement Banner",
  "version": "1.0.0",
  "minPlatformVersion": "2.0.0",
  "allowedSlots": ["dashboard.home.banner", "login.sidebar.top"],
  "capabilities": ["read:tenant-branding", "read:current-admin"],
  "configSchema": {
    "type": "object",
    "properties": {
      "message": { "type": "string", "maxLength": 200 },
      "variant": { "enum": ["info", "warning", "success"] }
    }
  },
  "requiredEdition": "professional",
  "isSystem": true
}
```

### Runtime Isolation Model

> [!IMPORTANT]
> **Runtime isolation is architecture-enforced, not browser-sandbox-enforced (in v2.0).**

Since v2.0 widgets are internal/system-only code compiled into the platform bundle:

| Boundary | Enforcement |
|---|---|
| **Data access** | Widgets receive only their declared `capabilities` via a data bridge. No direct API calls, no access to auth tokens, no access to other tenants' data |
| **DOM scope** | Widgets render inside a scoped React container with CSS isolation (CSS Modules or shadow-like scope). Widget styles cannot leak to parent |
| **Error containment** | Every widget renders inside a React Error Boundary. Widget crash → placeholder, not app crash |
| **No direct browser globals** | Widgets must consume the platform SDK. Direct `window.*`, `document.*`, `fetch()` access is **unsupported by architecture** and flagged in code review. Linting rules enforce this |
| **No external fetching** | Widgets cannot make HTTP requests. All data flows through the declared data bridge |

For v2.1+ partner/external widgets, **stronger isolation** will be required:
- `<iframe>` sandbox with `postMessage` bridge
- CSP per-widget
- Resource quotas (memory, DOM nodes)

---

## 14. Extension Governance & Lifecycle

```mermaid
flowchart TD
    DEV["Development<br/>(internal SDK)"] --> REGISTER["Register in<br/>Widget Registry"]
    REGISTER --> REVIEW["Review<br/>(system admin)"]
    REVIEW --> ACTIVE["Active<br/>(available to tenants)"]
    ACTIVE --> ENABLED["Enabled by Tenant<br/>(edition-gated)"]
    ENABLED --> DEPRECATED["Deprecated<br/>(hidden, existing preserved)"]
    DEPRECATED --> RETIRED["Retired<br/>(placeholder rendered)"]
```

| Stage | Rules |
|---|---|
| **Registration** | System admin registers widget with manifest. `IsSystem = true` for v2.0 |
| **Review** | Capabilities validated, slot compatibility verified, code review completed |
| **Activation** | `IsActive = true` — appears in widget catalog for eligible tenants |
| **Tenant enablement** | Tenant admin enables widget (if edition ≥ `requiredEdition`). Config placed in `SlotConfigJson` |
| **Deprecation** | `IsActive = false` — hidden from catalog. Existing slot assignments preserved and continue to render |
| **Version upgrade** | New version registered. Existing assignments auto-upgrade if `configSchema` is backward-compatible |
| **Retirement** | Widget code removed. Existing slot assignments render "Widget unavailable" placeholder |

---

## 15. Compatibility & Validation Engine

### What Gets Validated

| Subject | Validation | Severity | When |
|---|---|---|---|
| Block in slot | Slot `accepts` array includes `"block"` | 🔴 Blocking | On save |
| Widget in slot | Widget `allowedSlots` includes target slot | 🔴 Blocking | On save |
| Slot item count | Count ≤ slot `maxItems` | 🔴 Blocking | On save |
| Widget edition | Tenant edition ≥ `requiredEdition` | 🔴 Blocking | On save + runtime |
| Widget version | `minPlatformVersion` ≤ current platform | 🔴 Blocking | On activation |
| Theme + layout tokens | All required tokens present | 🔴 Blocking | On publish |
| Token contrast ratio | Primary on background ≥ 4.5:1 (WCAG AA) | ⚠️ Warning | In studio |
| Text over image | Overlay recommended if opacity < 0.4 | ⚠️ Warning | In studio |
| Deprecated widget | Newer version available | ℹ️ Advisory | In studio |
| Schema version outdated | Migration available | ℹ️ Advisory | On read |
| Animation + reduced-motion | Will be hidden for users with preference | ℹ️ Advisory | In studio |

---

## 16. Unified Runtime Fallback Policy

> [!IMPORTANT]
> **Every renderable element has a defined fallback. No customization failure should crash the page.**

| Failure | Runtime Fallback | User Experience |
|---|---|---|
| **Invalid/missing layout** | Fall back to `navigation` (default) | Page renders normally with default layout |
| **Invalid token value** | Fall back to platform default token | Component renders with default styling |
| **Invalid/corrupt JSON blob** | Fall back to platform defaults for entire blob. Error logged | Page renders normally. Admin notified |
| **Invalid block type** | Skip block. Render nothing in that position | Other blocks render normally |
| **Block with invalid data** | Skip block. Log validation error | Slot continues with remaining blocks |
| **Widget runtime error** | React Error Boundary catches → render placeholder: "Widget unavailable" | Rest of page unaffected |
| **Widget missing from registry** | Render placeholder: "Widget no longer available" | Slot continues with remaining items |
| **Invalid slot assignment** | Ignore assignment. Do not render | No visible effect |
| **Deleted asset (logo/bg)** | CSS fallback (solid color for bg, hidden for logo) | Graceful degradation |
| **Google Font CDN failure** | `font-display: swap` → system sans-serif | Text remains readable |
| **Safe mode ON** | Bypass ALL tenant branding → platform defaults | Guaranteed working login |
| **`_schemaVersion` mismatch** | Migration pipeline runs. If migration fails → platform defaults | Automatic recovery |

### Implementation Rule

Every `<SlotRenderer>`, `<BlockRenderer>`, and `<WidgetRenderer>` component wraps content in:
1. Try/catch boundary
2. React Error Boundary
3. Schema validation check
4. Fallback render function

---

## 17. JSON Schema Versioning

Every JSON blob includes `_schemaVersion`. Migration pipeline runs on read:

```
Read → Check version → If outdated: migrate v0→v1→v2→...→current → Write back
```

| Condition | Behavior |
|---|---|
| Missing `_schemaVersion` | Treated as v0, full migration runs |
| Unknown keys | Stripped on write, logged as warning |
| Invalid enum value | Replaced with default, warning logged |
| Corrupt JSON | Falls back to platform defaults, error logged, admin notified |

---

## 18. Access Control

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
|---|---|---|---|
| Set platform defaults | ✅ | ❌ | ❌ |
| Manage layout/widget catalog | ✅ | ❌ | ❌ |
| Register/activate widgets | ✅ | ❌ | ❌ |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Set tenant dashboard theme | ✅ | ✅ | ❌ |
| Configure slot content | ✅ | ✅ | ❌ |
| Enable widgets for tenant | ✅ | ✅ (edition check) | ❌ |
| Pick layout for self | ✅ | ✅ | ✅ (from allowed) |
| Toggle dark/light | ✅ | ✅ | ✅ (always) |
| Activate safe mode | ✅ | ❌ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |

---

## 19. Security Model

### Threat Model

| # | Threat | Attack Vector | Mitigation | Severity |
|---|---|---|---|---|
| 1 | **XSS via content** | Injecting script in text blocks | Blocks are structured JSON → controlled React components. No `dangerouslySetInnerHTML`. All text is escaped | 🔴 Critical → Eliminated |
| 2 | **XSS via SVG** | SVG with `<script>` or `onload` | Server-side SVG sanitization: strip all `<script>`, event handlers, `<foreignObject>`, `<use>` with external refs | 🔴 Critical → Eliminated |
| 3 | **CSS injection** | Custom CSS (T4) overriding platform UI | T4 only (v2.1+). Scoped to `.tenant-custom-scope`. Cannot target `.nexora-core-*`, `#auth-*`, `[data-platform]` selectors. CSP blocks `@import` | 🟠 High → Mitigated |
| 4 | **URL injection** | `javascript:` protocol in CTA button | Server-side URL validation: whitelist `https://` and relative `/` only. Block `javascript:`, `data:`, `blob:`, `vbscript:` | 🔴 Critical → Eliminated |
| 5 | **External asset loading** | Loading scripts from untrusted CDN | CSP `img-src`, `font-src` restricted to trusted origins. No `script-src 'unsafe-inline'` | 🟠 High → Eliminated |
| 6 | **Tenant data leak** | Widget accessing another tenant's data | Zero-trust merge: server loads only requesting tenant's data. Widget data bridge scoped to tenant. No cross-tenant queries | 🔴 Critical → Eliminated |
| 7 | **Privilege escalation** | Admin editing settings beyond their role | Server-side permission enforcement on EVERY write. Path whitelist validated server-side. Client validation is cosmetic | 🔴 Critical → Eliminated |
| 8 | **Stale cache poisoning** | Old localStorage overriding server | localStorage = ETag cache only. Server-merged output is authority. ETag mismatch → full refetch | 🟡 Medium → Mitigated |
| 9 | **Widget crash cascade** | Widget error crashing host page | React Error Boundary per widget. Widget crash → placeholder. App continues | 🟡 Medium → Mitigated |
| 10 | **Brute-force settings API** | Rapid publish/rollback spam | Rate limiting: max 10 publishes/hour per tenant. Audit log captures all attempts | 🟡 Medium → Mitigated |
| 11 | **Draft tampering** | Modifying draft via direct API | Draft writes require `branding.manage` permission. Draft JSON validated against schema on every save | 🟡 Medium → Eliminated |
| 12 | **Replay attack on publish** | Replaying an old publish request | `expectedVersion` mismatch → 409. Each publish increments `SettingsVersion`. Old version = rejected | 🟡 Medium → Eliminated |

### Content Security Policy

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' fonts.googleapis.com;
img-src 'self' data: blob: {TRUSTED_CDN};
font-src 'self' fonts.gstatic.com;
connect-src 'self' {API_ORIGIN};
frame-src 'self';
object-src 'none';
base-uri 'self';
```

### Security Invariants

1. **No `dangerouslySetInnerHTML` in any block renderer.** All content rendered through React's safe text interpolation
2. **No `eval()`, `new Function()`, or dynamic script creation** anywhere in customization code
3. **All JSON blobs validated against schema on write.** Invalid data rejected, never stored
4. **All image uploads sanitized server-side.** SVGs stripped of scripts, EXIF data removed from JPGs
5. **All settings reads are tenant-scoped.** The merge engine loads data filtered by `TenantId` — impossible to access another tenant's settings
6. **Rate limiting on all mutation endpoints.** Publish, rollback, draft save, theme apply
7. **Audit log is append-only.** Cannot be modified or deleted by any admin

---

## 20. Caching & Invalidation

### Login (Server-Authoritative)

Login pages always render from server-resolved tenant settings. No client cache trust. `IsSafeMode = true` → platform defaults immediately.

### Dashboard (Stale-While-Revalidate + ETag)

Load from localStorage immediately. Revalidate via `GET /merged-settings` with `If-None-Match`. ETag = hash of per-admin merged output.

| Event | Effect |
|---|---|
| Admin publishes branding | `SettingsVersion++`, all tenant admins get ETag mismatch |
| Admin changes own prefs | Only their ETag changes |
| Edition change | `AllowedLayoutsJson` updated → ETag changes |

---

## 21. SSR & First-Paint Strategy

Rendering-hint cookie (non-sensitive cosmetic values only: `theme`, `colorScheme`, `compactMode`, `direction`) set on login. Server injects critical CSS vars into `<head>` for first paint. Cookie is a hint, not trusted config — server always falls back to validated backend settings if cookie is missing, invalid, or expired.

---

## 22. Login Customizer Studio

Split-pane layout: left = panels, right = sandboxed `<iframe>` preview (`sandbox="allow-same-origin"`). No live mutation — all changes are draft. Preview updates via `postMessage`. Device toggles (desktop/tablet/mobile). Accessibility tab with real-time WCAG AA audit (score ring, pass/warn/fail, auto-fix).

**22 Login Layouts**: Split-right, Split-left, Centered, Branded-full, Overlay, Minimal, Magazine, Sidebar-compact, Floating, Immersive, Glass-morphism, Corner-card, Vertical-split, Split-diagonal, Carousel, Stacked, Gradient-wave, Spotlight, Dual-panel, Fullscreen-form, Mosaic, Asymmetric.

---

## 23. Draft / Publish / Rollback

**Optimistic concurrency via `SettingsVersion`.** Publish sends `expectedVersion`. Server rejects with `409 Conflict` if stale.

On publish: snapshot current → audit log → apply draft → increment version → clear draft.

---

## 24. Audit Logging & Version History

`SettingsAuditLog` tracks every settings mutation: who, when, what changed, full before/after snapshots. Rollback restores from any snapshot. If snapshot's `_schemaVersion` < current, migration pipeline runs before applying. **Audit log is append-only** — cannot be modified or deleted.

---

## 25. Layout Catalog & Edition Gating

| Edition | Login Layouts | Dashboard Layouts |
|---|---|---|
| Free | 3 (Centered, Split, Minimal) | 5 |
| Starter | 5 (all login) | 12 |
| Professional | 5 | 30 |
| Enterprise | 5 | 50+ + custom slot config |

---

## 26. Theme Marketplace Governance

Themes created by system admins only. `ThemeDataJson` is a snapshot (copy-on-apply, not a live reference). Deprecated themes hidden from gallery, existing tenant applications preserved. Schema-versioned with migration on apply.

---

## 27. Accessibility

> [!NOTE]
> **Fully implemented.** The accessibility system goes far beyond basic WCAG compliance — it provides a complete admin-configurable accessibility suite rivaling UserWay, accessiBe, and EqualWeb.

### Architecture Overview

Accessibility is managed through **32 design tokens** (`a11y.*`) stored in `LoginBrandingJson`, edited in the Customizer Studio's ♿ Accessibility tab, and rendered via CSS injection in `useLoginBrandingTokens.ts`.

```mermaid
flowchart LR
    PANEL["AccessibilityPanel\n(32 controls)"]
    DRAFT["StudioDraft\n(32 a11y fields)"]
    TOKENS["a11y.* tokens\n(serialized to JSON)"]
    CSS["useLoginBrandingTokens\n(23 CSS injection rules)"]
    PREVIEW["LoginPreviewShell\n(live preview + badge)"]
    LOGIN["Login Page\n(/login)"]

    PANEL --> DRAFT --> TOKENS --> CSS
    CSS --> PREVIEW
    CSS --> LOGIN
```

### 8 Settings Categories (32 Controls)

| # | Category | Controls | WCAG |
|---|----------|----------|------|
| 1 | **Focus & Keyboard** | Focus ring (on/off, color, width 1-5px, style solid/dashed/double), skip-to-content link, highlight focus/hover | 2.4.7, 2.4.13, 2.4.1 |
| 2 | **Screen Reader** | ARIA landmarks, form labels visible, error announcements, custom page title | 1.3.1, 3.3.1, 2.4.2 |
| 3 | **Contrast & Colors** | High contrast mode, contrast preset (normal/dark/light/inverted/monochrome), saturation 0-200%, highlight links | 1.4.3, 1.4.1 |
| 4 | **Typography** | Min font size 12-24px, content scaling 100-200%, line height 1-3×, letter spacing 0-5px, word spacing 0-10px, dyslexia-friendly font (OpenDyslexic), text alignment override | 1.4.4, 1.4.12 |
| 5 | **Cursor & Reading Aids** | Big cursor (default/large/xlarge), reading guide (horizontal line follows mouse), reading mask (dims screen except focus strip) | Cognitive |
| 6 | **Motion & Animation** | Reduced motion (auto/always/never), animation duration 0-1000ms, autoplay disabled, pause all animations | 2.3.1, 2.2.2 |
| 7 | **Content & Media** | Hide decorative images, enhanced tooltips | 1.1.1, 3.3.2 |
| 8 | **Touch & Targets** | Large click targets (≥44×44px), forced colors support (Windows High Contrast) | 2.5.5, 1.4.3 |

### 6 One-Click Accessibility Profiles

Pre-configured bundles — one click applies multiple settings simultaneously:

| Profile | What It Activates |
|---------|-------------------|
| **♿ Motor Impaired** | Large targets, big cursor, focus ring (thick), skip link |
| **👁 Vision Impaired** | High contrast, big font (20px), content scaling 150%, highlight links |
| **🧠 Cognitive/ADHD** | Reading guide, no animations, large text, increased line height |
| **📖 Dyslexia Friendly** | OpenDyslexic font, line height 2×, letter spacing 2px, word spacing 4px, reading guide |
| **⚡ Seizure Safe** | No animations, desaturate 100%, no autoplay, pause animations |
| **🔊 Screen Reader** | ARIA landmarks, form labels, error announcements, skip link, page title |

### WCAG Audit System

The `useAccessibilityChecker` hook provides real-time WCAG AA validation with a visual score ring:

| Check Category | What It Validates | Auto-Fix |
|----------------|-------------------|----------|
| **Contrast** | Text on background (4.5:1), primary on surface (3.0:1), error on surface, dark mode variants | ✅ Adjusts foreground color |
| **Touch Targets** | Input height ≥ 44px | ✅ Sets to 44px |
| **Overlay Readability** | Overlay opacity ≥ 0.4 when text over image | ✅ Enables overlay at 0.5 |
| **Motion** | Reduced motion setting (auto/always vs never) | ✅ Sets to auto |

### CSS Injection Pipeline (23 Rules)

All accessibility features are implemented via dynamic CSS injection in `useLoginBrandingTokens.ts`:

| # | Feature | CSS Technique |
|---|---------|---------------|
| 1 | Focus Ring | `:focus-visible` outline with configurable color/width/style |
| 2 | Skip Link | Positioned off-screen, slides in on `:focus` |
| 3 | High Contrast | Override `--login-text`, `--login-border` to B&W, bold text, thick borders |
| 4 | Min Font Size | `font-size: max(Npx, 1rem)` on all elements |
| 5 | Reduced Motion | `animation-duration: 0.001ms` + `transition-duration: 0.001ms` (forced or `@media`) |
| 6 | Forced Colors | `@media (forced-colors: active)` with system color keywords |
| 7-11 | Contrast Presets | Dark/light/inverted (`filter: invert(1)`)/monochrome (`filter: grayscale(1)`) palettes |
| 12 | Saturation | `filter: saturate(N%)` |
| 13 | Highlight Links | `text-decoration: underline` + `outline: 2px solid currentColor` |
| 14 | Highlight Focus/Hover | `outline: 2px dashed` on hover, `background-color` on focus-within |
| 15 | Content Scaling | `transform: scale(N%)` on form wrapper |
| 16-18 | Text Spacing | `line-height`, `letter-spacing`, `word-spacing` overrides |
| 19 | Dyslexic Font | `@font-face` OpenDyslexic from CDN + `font-family` override |
| 20 | Text Alignment | `text-align` override on text elements |
| 21 | Big Cursor | Inline SVG data URI cursor at 2× or 3× scale |
| 22 | Reading Guide/Mask | Fixed-position divs tracked via `mousemove` event |
| 23 | Pause/Hide/Tooltips/Targets | `animation-play-state: paused`, `background-image: none`, `::after` tooltips, `min-height: 44px` |

### Preview Integration

`LoginPreviewShell.tsx` renders all a11y features in the live preview:
- **Reading guide**: Horizontal gradient line following cursor (`mousemove` → `ref.style.top`)
- **Reading mask**: Two fixed divs (top/bottom) that darken everything except a focus strip
- **Floating badge**: DOM-injected `♿ N active` indicator showing count of enabled features
- All 22 layouts wrapped via `wrapWithA11y()` pattern

---

## 28. Asset Governance

| Asset | Max Size | Formats | Sanitization |
|---|---|---|---|
| Logo | 2 MB | PNG, JPG, SVG, WebP | SVG: strip scripts/events. JPG: strip EXIF |
| Favicon | 512 KB | ICO, PNG, SVG | SVG: strip scripts/events |
| Background | 5 MB | JPG, PNG, WebP | Strip EXIF. Validate dimensions |
| Video | 20 MB | MP4, WebM | Requires poster image. No autoplay audio |
| SVG assets | 100 KB | SVG only | Strict: no script, no foreignObject, no external refs |

---

## 29. Operational Safety

- Draft → Preview → Publish workflow
- Version history + rollback (any snapshot)
- Safe mode (bypass all branding)
- Optimistic concurrency (409 on stale)
- Feature flags for phased rollout (`ENABLE_CUSTOMIZATION_V2`)
- Error boundaries for every renderable (blocks, widgets)
- Graceful degradation (CDN outage → CSS fallback, deleted asset → hidden)
- Rate limiting on all mutation endpoints

---

## 30. Edge Cases

| # | Case | Handling |
|---|---|---|
| 1 | Missing `_schemaVersion` | Treated as v0, migration runs |
| 2 | Concurrent publish | 409 Conflict (optimistic concurrency) |
| 3 | Downgrade removes layout | Falls back to `navigation` (default) |
| 4 | Deleted asset | CSS/img fallback (solid color / hidden) |
| 5 | Corrupt draft JSON | Discard draft, notify admin, log error |
| 6 | Widget crash | Error boundary → placeholder. App continues |
| 7 | Block in unavailable slot | Validation rejects on save. If already stored: skip render |
| 8 | Old localStorage | `_schemaVersion` mismatch → API refetch |
| 9 | Safe mode ON | All branding bypassed, platform defaults |
| 10 | Rollback to old schema | Snapshot migrated through pipeline before applying |
| 11 | Widget version incompatible | "Update available" badge. Old version continues if compatible |
| 12 | Admin pref for restricted path | Silently ignored in merge, never applied |
| 13 | Layout switch drops slots | Content preserved in storage, not rendered in new layout |
| 14 | Widget retired | "Widget no longer available" placeholder |
| 15 | Rate limit exceeded | 429 response, operation rejected |

---

## 31. Internal SDK & Developer Model

| Package | Purpose | Version |
|---|---|---|
| `@nexora/layout-sdk` | Create new layouts: slot declaration, manifest schema, token consumption | v2.0 |
| `@nexora/widget-sdk` | Create new widgets: manifest builder, data bridge types, slot constraints | v2.0 |
| `@nexora/block-sdk` | Create new block types: schema, renderer contract, validation | v1.1 |
| `@nexora/token-sdk` | Create new token packs / presets: token schema, compatibility | v1.0 |
| `@nexora/theme-sdk` | Create new login themes: manifest, preview generator, migration | v1.1 |

### Developer Workflow

```
1. Define manifest (slots, capabilities, version, configSchema)
2. Build component using SDK types (TypeScript-enforced contracts)
3. Write unit tests with SDK test utilities
4. Register in Widget Registry (system admin)
5. Code review + security review
6. Activate for tenants (edition-gated)
```

---

## 32. Testing Strategy

| Category | Priority | Type |
|---|---|---|
| Merge engine (4-layer, whitelist, immutable, deep merge) | 🔴 Critical | Unit |
| Permission enforcement (per-field, per-role, per-path) | 🔴 Critical | Integration |
| Multi-tenant data isolation | 🔴 Critical | Integration |
| Slot validation (block/widget compat, maxItems) | 🟠 High | Unit |
| Schema migration (v0→current chain) | 🟠 High | Unit |
| Cache invalidation (ETag, SWR, multi-tab) | 🟠 High | Integration |
| Rollback + schema migration | 🟠 High | Integration |
| Login rendering (5 layouts, safe mode, fallback) | 🟠 High | Browser |
| Block renderer (all 6 types, edge cases) | 🟡 Medium | Unit |
| Accessibility (contrast, keyboard, RTL) | 🟡 Medium | Browser |
| Widget error boundaries | 🟡 Medium | Unit |
| Rate limiting | 🟡 Medium | Integration |
| URL validation (CTA buttons) | 🟠 High | Unit |
| SVG sanitization | 🔴 Critical | Unit |

---

## 33. Migration Strategy

| Aspect | Assessment |
|---|---|
| DB schema | 🟢 Safe: all nullable additive |
| Runtime behavior | 🟡 Feature-flagged: `ENABLE_CUSTOMIZATION_V2` |
| Old localStorage | Frontend detects `_schemaVersion` mismatch → refetch |
| settings-provider | Rewritten, falls back to existing during transition |
| Login rendering | Feature flag gates new layout engine |
| Widget registry | v2.0 only. No migration — new table |

---

## 34. Unified Roadmap (All Versions Merged)

> [!IMPORTANT]
> **All versions (v1.0 fixes, v1.1, v2.0, v2.5) are merged into one unified execution plan.**
> No more phased versioning — everything is built as one continuous effort across 12 milestones.

```mermaid
gantt
    title NEXORA Customization — Unified Execution
    dateFormat X
    axisFormat %s

    section Fix & Foundation
        M1 Fix Bugs                    :done, m1, 0, 1
        M2 Rich Theme Format           :m2, 1, 3
        M3 Rewrite 36 Themes           :m3, 3, 6
        M4 Frontend Token Support      :m4, 6, 7

    section Theme Marketplace
        M5 Theme Management Page       :m5, 7, 11
        M6 Full-Page Gallery           :m6, 11, 14
        M7 Theme Detail Modal          :m7, 14, 16

    section Multi-Surface
        M8 Multi-Page Branding         :m8, 16, 19
        M9 Dashboard Theming           :m9, 19, 23

    section Builder & Bundles
        M10 Login Page Builder         :m10, 23, 29
        M11 Dashboard Builder          :m11, 29, 32
        M12 Bundle Marketplace         :m12, 32, 34
```

| Milestone | Scope | Key Deliverables |
|---|---|---|
| **M1** | Fix existing bugs | Preview pipeline, format mismatch, system admin apply error |
| **M2** | Rich theme data format | 50+ token `ThemeDesign` record, `BuildFullThemeJson`, 12 CSS effect library |
| **M3** | Rewrite 36 themes | 5-tier pricing (Free/Starter/Pro/Enterprise/Premium), 8 font pairings, 4 spacing profiles, each theme dramatically unique |
| **M4** | Frontend token support | `previewTheme()` handles all 50+ fields, apply flow updated |
| **M5** | Theme Management Page | `/theme-management` CRUD, 8-tab visual builder with live preview, clone/import/export/deprecate, analytics |
| **M6** | Full-Page Gallery | `/theme-gallery` with hero, category tabs, search/filters, comparison mode, theme grid with mini-previews |
| **M7** | Theme Detail Modal | Full-size live preview, screenshots carousel, feature matrix, compatibility badges, fork/try/apply actions |
| **M8** | Multi-Page Branding | 6 auth pages (login/forgot/reset/register/verify/MFA), shared tokens + per-page layout/content, studio page tabs |
| **M9** | Dashboard Theming | `DashboardThemeJson` populated, dashboard studio, sidebar/header/content customization, SWR+ETag caching |
| **M10** | Login Drag-and-Drop Builder | Component canvas, 12-col grid, component palette (14 types), snap/resize/z-order, `canvasMode: "builder"` |
| **M11** | Dashboard Drag-and-Drop Builder | Dashboard slot engine (20+ zones), 8 internal widgets, widget manifest system, drag-and-drop dashboard composition |
| **M12** | Bundle Marketplace | Login+Dashboard+AuthPages bundles, bundle gallery, bundle apply, 4 bundle types |

### Previously Planned Versions (Now Superseded)

| Old Version | Old Scope | Now Covered By |
|---|---|---|
| v1.0 | Safe structured customization | ✅ Done + M1-M4 fixes |
| v1.1 | Theme marketplace + multi-page | M2-M8 |
| v2.0 | Extension ecosystem | M9-M11 |
| v2.5 | Drag-and-drop builder | M10-M11 |
| v2.1+ | Partner extensibility | Future (not in this plan) |

---

## 35. Competitive Comparison

| Feature | Auth0 | Shopify | Clerk | **NEXORA** |
|---|---|---|---|---|
| Branding | ✅ | ✅ | ✅ | ✅ |
| Design token system | ❌ | ❌ | CSS vars | **Full 4-stage pipeline** |
| Login layouts | ❌ | N/A | ❌ | **14 layouts** |
| Dashboard customization | ❌ | N/A | ❌ | **50+ layouts** |
| Slot-based composition | ❌ | ✅ (sections) | ❌ | **✅ v1 login / v2 all** |
| Content blocks | Partials | Sections | ❌ | **6 block types** |
| Widget system | ❌ | ✅ (apps) | ❌ | **v2 (internal-first)** |
| Live preview studio | ❌ | ✅ | ❌ | **✅ Sandboxed** |
| Draft/publish | ❌ | ✅ | ❌ | **✅** |
| Audit + rollback | ❌ | Partial | ❌ | **✅ Full snapshots** |
| Accessibility checker | ❌ | ❌ | ❌ | **✅ WCAG AA** |
| Safe mode | ❌ | ❌ | ❌ | **✅** |
| Capability tiers | ❌ | ❌ | ❌ | **4 tiers** |
| Security model | Basic | Basic | Basic | **Zero-trust, 12-threat** |
| Light/dark theme | Partial | ✅ | Partial | **✅ Unified + Split mode** |
| System-wide defaults | Basic | ✅ | ❌ | **Planned (§36)** |

---

## 36. System-Wide (Global) Customization Layer

> [!IMPORTANT]
> **This is a NEW architectural decision emerging from implementation audit.** The current architecture only supports tenant-scoped branding. A system-wide (global default) layer is needed.

### Why It's Needed

| Scenario | Without Global | With Global |
|---|---|---|
| New tenant onboards | Generic hardcoded template | Platform-branded experience |
| Tenant hasn't customized | Hardcoded code defaults | Admin-editable global defaults |
| Platform rebrand | Requires code deploy | Admin UI → instant change |
| White-label regions | Impossible | Different global per region |

### Architecture

```mermaid
flowchart TD
    L0["Layer 0: Platform Hardcoded\n(code defaults, never shown in production)"]
    L0G["Layer 0.5: System Global\n(SuperAdmin UI, stored in SystemSettings)"]
    L1["Layer 1: Tenant Settings\n(LoginBrandingJson)"]
    L2["Layer 2: Draft Preview\n(DraftBrandingJson)"]

    L0 --> L0G --> L1 --> L2

    style L0 fill:#64748b,color:#fff
    style L0G fill:#f59e0b,color:#000
    style L1 fill:#3b82f6,color:#fff
    style L2 fill:#8b5cf6,color:#fff
```

### Backend Changes Required

| Change | Impact | Effort |
|---|---|---|
| Add `GlobalBrandingJson` column to `SystemSettings` | 🟢 Additive | Small |
| New endpoint: `PUT /api/v1/System/display-prefs` (superadmin only) | 🟢 New route | Medium |
| Modify `MY_BRANDING` fallback: tenant → global → hardcoded | 🟡 Logic change | Medium |
| Publish/draft/rollback for global settings | 🟡 Reuse existing | Medium |

### Frontend Changes Required

| Change | Effort |
|---|---|
| Detect superadmin context → use global endpoint | Small |
| Reuse same Customizer Studio UI | Zero (same component) |
| Label change: "System Defaults" instead of tenant name | Small |

### Access Control Update

| Action | System Admin | Tenant Admin |
|---|---|---|
| Edit global branding defaults | ✅ | ❌ |
| Edit tenant-specific branding | ✅ (via drilldown) | ✅ |
| View global defaults they inherit | ❌ | ✅ (read-only) |

---

## 37. Light/Dark Theme Architecture

> [!NOTE]
> **Implemented in this session.** The design tokens system now supports dual-color palettes.

### Theme Modes

| Mode | Behavior | Token Emission |
|---|---|---|
| **Unified** | Same color palette for light and dark themes | Only `color.*` tokens emitted |
| **Split** | Separate light and dark palettes | `color.*` + `dark.color.*` tokens emitted |

### Token Pipeline for Dark Theme

```mermaid
flowchart LR
    DRAFT["StudioDraft\n(themeMode + colors)"]
    BUILD["buildDraftJson()\nemits tokens"]
    INJECT["useLoginBrandingTokens()\ninjects CSS vars"]
    LIGHT[":root\n--login-primary: #3b82f6"]
    DARK[".dark class\n--login-primary: #8b5cf6\n(via style tag)"]

    DRAFT --> BUILD --> INJECT
    INJECT --> LIGHT
    INJECT --> DARK
```

### Implementation Details

| Component | What it does |
|---|---|
| `StudioDraft.themeMode` | `"unified"` or `"split"` — controls whether dark palette is shown |
| `StudioDraft.darkPrimaryColor`, etc. | 9 dark color fields mirroring the light palette |
| `buildDraftJson()` | Emits `dark.color.*` tokens ONLY when `themeMode === "split"` |
| `useLoginBrandingTokens()` | Injects dark tokens as a `<style>` tag targeting `.dark` class |
| `StylePanel` | Theme mode toggle (Unified / Light&Dark) + dark palette section |

### CSS Variable Injection

```css
/* Light (always on :root via inline styles) */
:root {
  --login-primary: #3b82f6;
  --login-bg: #ffffff;
}

/* Dark (injected via <style data-studio-dark-theme>) */
.dark {
  --login-primary: #8b5cf6;
  --login-bg: #0f172a;
}
```

---

## 38. Expanded Layout Catalog

> [!NOTE]
> **Updated from "5 layouts" to "14 layouts"** implemented in this session.

### Full Layout Matrix

| # | Layout Slug | Type | Has Overlay | Has `splitWrapperStyle` |
|---|---|---|---|---|
| 1 | `split-right` | Split | ❌ | ✅ |
| 2 | `split-left` | Split | ❌ | ✅ |
| 3 | `centered` | Full-page | ❌ | ❌ |
| 4 | `branded-full` | Full-page | ✅ | ❌ |
| 5 | `overlay` | Full-page | ✅ | ❌ |
| 6 | `simple` | Full-page | ❌ | ❌ |
| 7 | `magazine` | Split | ❌ | ✅ |
| 8 | `compact-sidebar` | Split | ❌ | ✅ |
| 9 | `floating-card` | Full-page | ❌ | ❌ |
| 10 | `immersive` | Full-page | ✅ | ❌ |
| 11 | `glass-morphism` | Full-page | ✅ | ❌ |
| 12 | `corner-card` | Full-page | ✅ | ❌ |
| 13 | `vertical-split` | Split | ❌ | ✅ |
| 14 | `diagonal-split` | Split | ❌ | ✅ |

### Background Handling Per Layout Type

| Layout Type | Background Image | Overlay | `splitWrapperStyle` |
|---|---|---|---|
| **Full-page** (centered, branded-full, overlay, etc.) | On wrapper div via `wrapperStyle` | ✅ where applicable | ❌ |
| **Split** (split-right, split-left, magazine, etc.) | On branding panel only (via `LoginBranding`) | ❌ | ✅ (blocks image on wrapper) |

### Token → CSS Variable → Layout Pipeline

| Token Key | CSS Variable | Consumed By | Default |
|---|---|---|---|
| `color.primary` | `--login-primary` | All layouts | `hsl(var(--primary))` |
| `color.background` | `--login-bg` | Wrapper background | `hsl(var(--background))` |
| `color.surface` | `--login-surface` | Card/form backgrounds | `hsl(var(--card))` |
| `overlay.opacity` | `--login-overlay-opacity` | 5 overlay layouts | `0.5` |
| `overlay.color` | `--login-overlay-color` | 5 overlay layouts | `#000000` |
| `overlay.blur` | `--login-overlay-blur` | 5 overlay layouts | `0px` |
| `spacing.formWidth` | `--login-form-width` | Card max-width | `420px` |
| `spacing.cardPadding` | `--login-card-padding` | Card padding | `32px` |
| `radius.card` | `--login-radius-card` | Card border-radius | `16px` |
| `bg.gradient` | `--login-bg-gradient` | Gradient backgrounds | none |
| `bg.image` | `--login-bg-image` | Background images | none |

---

## 39. Implementation Status Tracker

> Last updated: 2026-03-29

### v1.0 Login Customization (COMPLETE)

| Feature | Architecture (§) | Backend | Frontend | Status |
|---|---|---|---|---|
| Token pipeline (24 tokens) | §10 | ✅ | ✅ | **Done** |
| 22 login layouts | §25, §38 | N/A | ✅ | **Done** |
| Slot-based composition | §11 | ✅ | ✅ | **Done** |
| Content blocks (6 types) | §12 | ✅ | ✅ | **Done** |
| Draft / publish / rollback | §23 | ✅ | ✅ | **Done** |
| Customizer Studio (live preview) | §22 | N/A | ✅ | **Done** |
| Audit logging | §24 | ✅ | ✅ | **Done** |
| Safe mode | §29 | ✅ | ✅ | **Done** |
| Light/dark theme (split mode) | §37 | N/A | ✅ | **Done** |
| Overlay/blur controls | §38 | N/A | ✅ | **Done** |
| Save Draft button | N/A | ✅ | ✅ | **Done** |
| Superadmin tenant guard | §18 | N/A | ✅ | **Done** |
| Technical docs page | N/A | N/A | ✅ | **Done** |
| Commercial docs page | N/A | N/A | ✅ | **Done** |
| Localization (7 langs, tech + comm) | N/A | N/A | ✅ | **Done** |
| Standalone markdown guide | N/A | N/A | ✅ | **Done** |
| System-wide global defaults | §36 | ✅ | ✅ | **Done** |
| Per-panel backgrounds (split) | §38 | N/A | ✅ | **Done** |
| **Accessibility suite (32 settings)** | §27 | N/A | ✅ | **Done** |
| **WCAG audit + auto-fix** | §27 | N/A | ✅ | **Done** |
| **6 one-click a11y profiles** | §27 | N/A | ✅ | **Done** |

### Unified Milestones (M1–M12)

| Milestone | Description | Backend | Frontend | Status |
|---|---|---|---|---|
| **M1** Fix Bugs | Preview pipeline, format mismatch, sysadmin apply | ✅ | ✅ | **Done** |
| **M2** Rich Theme Format | 50+ token ThemeDesign record, BuildFullThemeJson | ✅ | N/A | **Done** |
| **M3** Rewrite 40 Themes | 5-tier, 30+ fonts, per-page branding, 40 unique themes | ✅ | N/A | **Done** |
| **M4** Frontend Tokens | previewTheme() handles all 50+ fields + per-page import | N/A | ✅ | **Done** |
| **M5** Theme Management Page | /settings/themes CRUD, ThemeManagementView (12KB) | ✅ API | ✅ | **Done** |
| **M6** Full-Page Gallery | /settings/themes/gallery hero, filters, grid/list (26KB) | ✅ API | ✅ | **Done** |
| **M7** Theme Detail Modal | ThemeDetailModal (28KB), preview, feature matrix, apply | ✅ API | ✅ | **Done** |
| **M8** Multi-Page Branding | 3 auth pages (login/forgot/reset), per-page overrides, page tabs | ✅ | ✅ | **Done** |
| **M9** Dashboard Theming | DashboardPanel (10.5KB), 8 layouts, 12 colors, theme mode | N/A | ✅ | **Done** |
| **M10** Login Page Builder | Drag-and-drop canvas, 12-col grid, component palette (14 types) | N/A | ✅ | **Done** |
| **M11** Dashboard Builder | Widget manifest, slots, builder canvas, widget library | ❌ | ❌ | **Not Implemented** |
| **M12** Bundle Marketplace | BundleGalleryTab, BundleCard, BundleDetailModal, SaveBundle | N/A | ✅ | **Done** |

