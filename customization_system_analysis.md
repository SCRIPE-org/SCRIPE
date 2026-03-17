# NEXORA Customization System — v3 Architecture Proposal

> Production-grade architecture for enterprise multi-tenant branding and theming.
> All architectural decisions finalized. No contradictions. Ready for engineering review.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Glossary](#2-glossary)
3. [Two Core Systems](#3-two-core-systems)
4. [Storage Model](#4-storage-model)
5. [Database Schema](#5-database-schema)
6. [4-Layer Settings Merge Engine](#6-merge-engine)
7. [JSON Schema Versioning](#7-json-versioning)
8. [Access Control](#8-access-control)
9. [Caching & Invalidation](#9-caching)
10. [SSR & First-Paint Strategy](#10-ssr)
11. [Login Customizer Studio](#11-studio)
12. [Draft / Publish / Rollback](#12-draft-publish)
13. [Audit Logging & Version History](#13-audit)
14. [Layout Catalog & Edition Gating](#14-layout-catalog)
15. [Theme Marketplace Governance](#15-themes)
16. [Security](#16-security)
17. [Accessibility](#17-accessibility)
18. [Design Tokens](#18-tokens)
19. [Component Theming Boundaries](#19-component-theming)
20. [Asset Governance](#20-assets)
21. [Operational Safety & Recovery](#21-ops-safety)
22. [Edge Cases](#22-edge-cases)
23. [Migration Strategy](#23-migration)
24. [Testing Strategy](#24-testing)
25. [Competitive Comparison](#25-competitive)

---

## 1. Executive Summary

### Recommendation: Build (staged rollout with feature flag)

This system gives NEXORA a competitive differentiator: **50+ dashboard layouts + component-level theming + login customizer studio + edition-gated catalog**, backed by a 4-layer server-side settings merge.

### Risk Assessment

| Area | Risk | Rationale |
|---|---|---|
| Database schema | 🟢 Low | All nullable additive columns |
| Auth page rendering | 🟠 Medium-High | Login pages are the critical path. Broken rendering locks out all tenant admins |
| Dashboard layout shell | 🟠 Medium | Layout changes affect every dashboard page |
| Settings merge logic | 🟠 Medium | 4-layer merge with path-based whitelist is non-trivial business logic |
| Cache invalidation | 🟠 Medium | Stale settings after admin publishes produce visible inconsistencies |
| Custom content injection | 🟠 Medium | Even with content blocks (not raw HTML), injected content on auth pages is a surface area |
| Permissions enforcement | 🟠 Medium | Write path must enforce per-field, per-role restrictions on every mutation |
| SSR / hydration | 🟡 Medium-Low | Theme affects first paint; mismatch causes flash-of-wrong-theme |

> [!WARNING]
> **Overall: Medium risk.** The database migration is safe, but runtime behavior across auth pages, layout shell, caching, and permissions requires careful integration testing and a feature-flag-controlled rollout.

---

## 2. Glossary

Precise terminology used throughout this document:

| Term | Definition |
|---|---|
| **System Admin** | An [Admin](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-123) record with `IsSuperAdmin = true` and `TenantId = null`. Has platform-wide access |
| **Tenant Admin** | An [Admin](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-123) record with a `TenantId` and the `branding.manage` permission. Can customize their tenant |
| **Regular Admin** | An [Admin](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-123) record with a `TenantId` but without `branding.manage`. Can set personal dashboard preferences from allowed options |
| **End-User** | A [User](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/User.cs#8-76) record. Client-side consumer (mobile app, website). Does NOT access the NEXORA dashboard |
| **Admin preferences** | Per-admin dashboard settings (layout, color theme, dark mode). Stored on `Admin.AdminSettingsJson` |
| **Tenant defaults** | The tenant-wide dashboard configuration set by the tenant admin. Stored in `TenantSettings.DashboardThemeJson` |
| **Platform defaults** | System-wide defaults set by the system admin. Stored in `SystemSettings.DefaultThemeJson` |

---

## 3. Two Core Systems

| System | Scope | Managed By |
|---|---|---|
| **A: Login Customizer** | All auth pages: login, registration, 2FA, password reset, error | System admin; Tenant admin (with `branding.manage`) |
| **B: Dashboard Theme Engine** | Layouts, component styles, colors, fonts, spacing, animations | System admin → Tenant admin → Regular admin (picks from allowed) |

**End-Users ([User](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/User.cs#8-76) entity) are not involved in either system.** They see the tenant's login page but never access the dashboard.

---

## 4. Storage Model

### Final Decision: Hybrid (Columns + Versioned JSON)

The system uses both first-class DB columns and versioned JSON blobs. The distinction is intentional:

| Storage Type | What Goes Here | Why |
|---|---|---|
| **First-class columns** | Fields that are queried, filtered, or indexed: `LogoUrl`, [PrimaryColor](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#1007-1008), `CompanyName`, `FaviconUrl`, [SecondaryColor](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#72-73), `LoginHeadline`, `LoginSubtitle`, `TermsOfServiceUrl`, `PrivacyPolicyUrl`, `IsSafeMode`, `SettingsVersion` | Query performance. Can appear in listings, filters, and public branding DTOs without deserializing JSON |
| **Versioned JSON blobs** | Complex, nested, rapidly-evolving configuration: `DashboardThemeJson`, `DraftBrandingJson`, `LoginTextOverridesJson`, `AllowedLayoutsJson`, `AllowedAdminSettingsJson`, `CustomFeaturesJson`, `LoginBrandingJson` | Flexibility. Schema evolves without migrations. Contains `_schemaVersion` for forward-compatible migration |
| **Design tokens** | Derived at runtime from the merged settings JSON | Not stored directly. The merge engine produces final settings → [SettingsProvider](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#755-1076) maps them to CSS custom properties at render time |
| **Snapshots** | `SettingsAuditLog.PreviousValueJson`, `LoginTheme.ThemeDataJson` | Point-in-time captures. Used for rollback and theme application. Never mutated after creation |

### AdminSettingsJson: Direct Field on Admin Entity

**Final decision: `AdminSettingsJson` is a column directly on the [Admin](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Domain/Entities/Admin.cs#9-123) entity.** No separate table.

**Rationale:** Admin preferences are always loaded together with the admin record during authentication (token generation). A separate table would require an extra JOIN on every login. The JSON blob is lightweight (< 2KB typical) and does not warrant its own entity.

```csharp
// On Admin.cs
[MaxLength(10000)]
public string? AdminSettingsJson { get; set; }
```

### Login Branding: Consolidated JSON Blob

**Final decision:** The 18 login-specific branding fields (background type/value, layout, card style, button style, fonts, animation, etc.) are stored in a single `LoginBrandingJson` column on [TenantSettings](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/tenants/src/domain/entities/TenantSettings.ts#77-83), not as 18 separate columns.

**Rationale:** These fields are always read and written together (in the Customizer Studio), never queried individually, and their schema will evolve. A single versioned JSON blob with `_schemaVersion` is the correct choice.

**Fields that remain first-class columns** (queried/filtered/public):
`LogoUrl`, `FaviconUrl`, [PrimaryColor](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#1007-1008), [SecondaryColor](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#72-73), `CompanyName`, `LoginHeadline`, `LoginSubtitle`, `TermsOfServiceUrl`, `PrivacyPolicyUrl`, `IsSafeMode`, `SettingsVersion`, `AllowAdminThemeOverride`.

---

## 5. Database Schema

```mermaid
erDiagram
    SYSTEM_SETTINGS {
        guid Id PK
        string DefaultThemeJson "Platform defaults (versioned)"
        string LayoutCatalogJson "Edition-to-layout mapping"
        datetime UpdatedAt
        string UpdatedBy
    }

    TENANT ||--|| TENANT_SETTINGS : has
    TENANT_SETTINGS {
        guid Id PK
        guid TenantId FK
        string LogoUrl "Column: queried in public DTO"
        string FaviconUrl "Column"
        string PrimaryColor "Column"
        string SecondaryColor "Column"
        string CompanyName "Column"
        string LoginHeadline "Column"
        string LoginSubtitle "Column"
        string TermsOfServiceUrl "Column"
        string PrivacyPolicyUrl "Column"
        string LoginBrandingJson "JSON: 18 login customization fields"
        string DashboardThemeJson "JSON: tenant dashboard defaults"
        string AllowedLayoutsJson "JSON: array of allowed layout slugs"
        bool AllowAdminThemeOverride "Can admins personalize dashboard?"
        string AllowedAdminSettingsJson "JSON: path-based whitelist"
        string DraftBrandingJson "JSON: unpublished login changes"
        string LoginTextOverridesJson "JSON: per-lang text overrides"
        string CustomFeaturesJson "JSON: feature cards array"
        int SettingsVersion "Incremented on publish"
        bool IsSafeMode "Emergency fallback active"
    }

    ADMIN {
        string AdminSettingsJson "JSON: per-admin dashboard prefs"
    }

    LOGIN_THEME {
        guid Id PK
        string Name
        string Slug UK
        string Description
        string Category
        string PreviewImageUrl
        string ThumbnailImageUrl
        string ThemeDataJson "Snapshot: full settings"
        int ThemeSchemaVersion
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
        string PreviousValueJson "Full snapshot"
        string NewValueJson "Full snapshot"
        int VersionNumber
        datetime ChangedAt
    }
```

---

## 6. 4-Layer Settings Merge Engine

### Priority (lowest → highest)

```
Layer 1: Platform Defaults (hardcoded constants)
Layer 2: System Admin Defaults (SystemSettings.DefaultThemeJson)
Layer 3: Tenant Defaults (TenantSettings.DashboardThemeJson)
Layer 4: Admin Preferences (Admin.AdminSettingsJson) — path-whitelisted only
```

### Merge Rules by Data Type

| Type | Rule |
|---|---|
| Scalar (string, int, bool) | Higher layer replaces lower |
| Object (nested group) | Deep merge: individual keys merged recursively |
| Array | Full replace (higher layer's array replaces lower layer's entirely) |
| Null / missing key | Skipped — lower layer's value preserved |

### Path-Based Whitelist for Admin Overrides (Layer 4)

Admin preferences are validated against a **path-based whitelist**, not top-level key matching. The whitelist is defined in `TenantSettings.AllowedAdminSettingsJson`:

```json
{
  "_schemaVersion": 1,
  "allowedPaths": [
    "appearance.colorTheme",
    "appearance.theme",
    "layout.template",
    "preferences.compactMode",
    "preferences.reducedMotion",
    "preferences.fontSize",
    "preferences.language"
  ]
}
```

**Merge enforcement (server-side):**

```
function applyAdminOverrides(mergedResult, adminPrefs, whitelist):
    for each path in adminPrefs.allPaths():
        if path in ALWAYS_ALLOWED:
            mergedResult.setPath(path, adminPrefs.getPath(path))
        else if allowAdminThemeOverride AND path in whitelist.allowedPaths:
            mergedResult.setPath(path, adminPrefs.getPath(path))
        // else: silently ignored
```

### Always-Allowed Paths (bypass `AllowAdminThemeOverride`)

These paths represent accessibility and basic preference settings. Admins can always change them, even when `AllowAdminThemeOverride = false`:

- `appearance.theme` (dark / light / system)
- `preferences.language`
- `preferences.compactMode`
- `preferences.reducedMotion`
- `preferences.fontSize`

### Immutable Paths (never overridable by Layer 4)

These paths are structurally sensitive or security-relevant. Admin preferences for these paths are always rejected:

- `customContent.*` — content blocks on auth pages
- `allowedLayoutsJson` — structural restriction, tenant-admin-only
- `showPoweredBy` — contractual (enterprise-only feature)

---

## 7. JSON Schema Versioning

### Every JSON Blob Includes `_schemaVersion`

```json
{
  "_schemaVersion": 2,
  "appearance": {
    "colorTheme": "indigo",
    "theme": "dark"
  }
}
```

### Migration Pipeline

```mermaid
flowchart LR
    READ["Read JSON from DB"] --> CHECK{"_schemaVersion<br/>== CURRENT?"}
    CHECK -->|"Yes"| USE["Deserialize"]
    CHECK -->|"No or missing"| MIGRATE["Run migration chain"]
    MIGRATE --> WRITE["Write migrated JSON back"]
    WRITE --> USE
```

### Handling Invalid / Unknown Values

| Condition | Behavior |
|---|---|
| Missing `_schemaVersion` | Treated as v0, full migration applied |
| Unknown keys | Stripped on write, ignored on read |
| Invalid enum value | Replaced with default, warning logged |
| Corrupt JSON (parse failure) | Falls back to platform defaults, error logged, admin notified |

### Versioned Fields

| Blob | Location | Current Version |
|---|---|---|
| `DashboardThemeJson` | TenantSettings | Tracked by `_schemaVersion` inside JSON |
| `LoginBrandingJson` | TenantSettings | Tracked by `_schemaVersion` inside JSON |
| `AdminSettingsJson` | Admin entity | Tracked by `_schemaVersion` inside JSON |
| `DefaultThemeJson` | SystemSettings | Tracked by `_schemaVersion` inside JSON |
| `ThemeDataJson` | LoginTheme | Tracked by `ThemeSchemaVersion` column |
| Audit snapshots | SettingsAuditLog | Versioned at time of capture; migrated on rollback |

---

## 8. Access Control

| Action | System Admin | Tenant Admin (with perm) | Regular Admin |
|---|---|---|---|
| Set platform defaults | ✅ | ❌ | ❌ |
| Manage layout catalog | ✅ | ❌ | ❌ |
| Create theme templates | ✅ | ❌ | ❌ |
| Open Login Customizer Studio | ✅ | ✅ | ❌ |
| Set tenant dashboard defaults | ✅ | ✅ | ❌ |
| Define allowed admin settings | ✅ | ✅ | ❌ |
| Pick layout for self | ✅ | ✅ | ✅ (from allowed) |
| Toggle dark/light/system | ✅ | ✅ | ✅ (always) |
| Activate safe mode | ✅ | ❌ | ❌ |
| View audit history | ✅ | ✅ | ❌ |
| Rollback to previous version | ✅ | ✅ | ❌ |

> [!IMPORTANT]
> **All access control is enforced server-side.** The frontend hides unauthorized UI, but the backend validates permissions on every write operation. Admin preferences are validated against the path-based whitelist during the merge, not trusted at face value.

---

## 9. Caching & Invalidation

### Two Separate Strategies

Login/auth pages and the dashboard have fundamentally different trust requirements:

#### 9A. Login / Auth Page Strategy: Server-Authoritative

Login pages are the critical path. A stale or tampered cache must never control what admins see on the auth surface.

| Principle | Implementation |
|---|---|
| Source of truth | Backend-resolved tenant settings, fetched per page load via SSR or API |
| Client cache role | None for login pages. Settings are server-resolved |
| Stale tolerance | Zero. Login pages always render from server-provided data |
| Safe mode | If `IsSafeMode = true`, all tenant branding bypassed; platform defaults rendered |

#### 9B. Dashboard Strategy: Stale-While-Revalidate with ETag

Dashboard settings are less security-sensitive. Stale data means a briefly wrong color or layout — inconvenient but not dangerous.

```mermaid
sequenceDiagram
    participant Browser
    participant LS as localStorage
    participant API

    Browser->>LS: Read cached merged settings + ETag
    alt Cache exists
        Browser->>Browser: Apply cached settings immediately
        Browser->>API: GET /merged-settings If-None-Match: "etag"
        alt Unchanged
            API-->>Browser: 304 Not Modified
        else Changed
            API-->>Browser: 200 + new ETag + new JSON
            Browser->>LS: Update cache
            Browser->>Browser: Apply new settings (seamless)
        end
    else No cache
        Browser->>API: GET /merged-settings
        API-->>Browser: 200 + ETag + JSON
        Browser->>LS: Store
    end
```

### ETag Composition

The ETag is a hash of the **per-admin merged output**, computed server-side:

```
ETag = SHA256(
    SystemSettings.DefaultThemeJson.hash
  + TenantSettings.DashboardThemeJson.hash
  + TenantSettings.SettingsVersion
  + Admin.AdminSettingsJson.hash
  + TenantSettings.AllowedLayoutsJson.hash
)
```

This means:
- ETag is **per-admin** (different admins have different merged results)
- Changes to any layer invalidate the ETag
- Edition changes (which affect `AllowedLayoutsJson`) are captured

### Invalidation Triggers

| Event | Effect |
|---|---|
| Tenant admin publishes new settings | `SettingsVersion++`. All admins in tenant get ETag mismatch on next check |
| Admin changes own preferences | Only that admin's ETag changes |
| System admin changes platform defaults | All admins across all tenants get ETag mismatch |
| Edition upgrade/downgrade | `AllowedLayoutsJson` updated → ETag changes for tenant |
| Admin clears browser data | Cache miss, full fetch on next load |
| Multiple tabs | Each tab independently checks ETag. `StorageEvent` listener syncs localStorage updates across tabs |

---

## 10. SSR & First-Paint Strategy

### The Problem

NEXORA uses Next.js. If theme settings are loaded only client-side, there is a flash of default theme (FODT) before the tenant/admin theme applies. Server vs client mismatch causes React hydration warnings.

### Solution: Rendering-Hint Cookie + Server Injection

On successful login, the backend sets a **lightweight, non-sensitive rendering-hint cookie**:

```
Set-Cookie: nexora-theme-hint=dark;primary=#4f46e5;font=Inter; Path=/; SameSite=Lax; Secure
```

**Critical constraints:**
- The cookie is a **rendering hint only**, not a trusted configuration source
- The server **never reads the cookie for access control or business logic**
- If the cookie is missing, tampered, or invalid, the server falls back to platform defaults
- Authoritative settings always come from the validated backend configuration
- The cookie contains only cosmetic, non-sensitive values (color scheme, primary color, font name)

**SSR injection:**
```html
<head>
  <style id="critical-theme-hint">
    :root {
      --tenant-primary: #4f46e5;
      color-scheme: dark;
      font-family: 'Inter', sans-serif;
    }
  </style>
</head>
```

**For login/auth pages:** No cookie needed. Settings are server-resolved from the tenant domain and injected directly into the SSR response.

---

## 11. Login Customizer Studio

### Layout

```
┌───────────────────────────────────────────────────────────────┐
│ ← Back    Login Page Customizer     💾 Save Draft  [Publish] │
├────────────────────┬──────────────────────────────────────────┤
│ Panel Tabs:        │                                          │
│ [🎨][📐][🖼][📝][⚙]│   ┌────────────────────────────┐        │
│                    │   │  PREVIEW (sandboxed)        │        │
│ Active panel       │   │  Read-only render of draft  │        │
│ scrolls here       │   │  No live mutation           │        │
│                    │   └────────────────────────────┘        │
│                    │   [💻 Desktop] [Tablet] [📱 Mobile]     │
│                    │                                          │
│                    │   ⚠ Contrast warning (if applicable)    │
│                    │   ♿ Accessibility: pass / warn / fail   │
└────────────────────┴──────────────────────────────────────────┘
```

### Preview Isolation

- Preview renders inside a **sandboxed `<iframe>`** with `sandbox="allow-same-origin"` (no scripts, no navigation)
- Draft state is passed into the iframe via `postMessage` — the iframe renders a read-only version of the login page with draft settings applied
- **No implicit publish:** Every edit updates the in-memory draft only. Nothing is saved until the admin clicks "Save Draft," and nothing goes live until "Publish"
- The live login page is completely unaffected by studio activity until an explicit publish action

### 5 Login Layouts

| Layout | Description | Best For |
|---|---|---|
| **Split** | 50/50 branding panel + form | Enterprise, corporate |
| **Centered** | Logo above centered form card | Minimal, modern |
| **Fullscreen** | Background fills viewport, form overlaid | Visual brands |
| **Overlay** | Glass card on background | Creative, luxury |
| **Minimal** | Clean form, no branding panel | Developer tools, B2B |

### Panel Tabs

| Tab | Controls |
|---|---|
| 🎨 Branding | Logo ([ImageUploadField](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/ui/image-upload-field.tsx#56-331)), favicon, company name, primary/secondary color pickers, palette suggestions |
| 📐 Layout | Layout picker (visual grid), card style, card radius, button style, SSO button layout |
| 🖼 Background | Type selector (solid/gradient/image/pattern), image upload, gradient builder, overlay opacity, animation style |
| 📝 Content | Headline, subtitle, feature cards (CRUD list), footer text, powered-by toggle, ToS/privacy URLs, text overrides (per-language) |
| ⚙ Advanced | Body font, headline font (Google Fonts), custom content blocks, accessibility checker readout |

---

## 12. Draft / Publish / Rollback

### Lifecycle

```mermaid
flowchart LR
    EDIT["Edit in Studio"] --> SAVE["Save Draft<br/>(DraftBrandingJson)"]
    SAVE --> PREVIEW["Preview in sandbox"]
    PREVIEW -->|"Approve"| PUBLISH["Publish"]
    PREVIEW -->|"Iterate"| EDIT
    SAVE --> DISCARD["Discard Draft<br/>(delete DraftBrandingJson)"]

    PUBLISH --> AUDIT["SettingsAuditLog entry<br/>VersionNumber++"]
    PUBLISH --> LIVE["Live login page updated"]
```

### On Publish

1. Validate `DraftBrandingJson` against schema
2. Snapshot current live settings → `SettingsAuditLog.PreviousValueJson`
3. Copy `DraftBrandingJson` → live `LoginBrandingJson` + column fields
4. Set `DraftBrandingJson = null`
5. Increment `SettingsVersion`
6. Create audit log entry (type: `publish`)

### Concurrency Model: Optimistic Concurrency via `SettingsVersion`

**Final decision: Optimistic concurrency with version check.** No last-write-wins.

| Step | Behavior |
|---|---|
| Admin loads Studio | Receives current `SettingsVersion` (e.g., 7) |
| Admin saves draft | Draft saved (no version conflict possible — drafts are per-tenant, not versioned) |
| Admin publishes | Request includes `expectedVersion: 7`. Server checks current version |
| If current version = 7 | Publish succeeds. Version becomes 8 |
| If current version ≠ 7 | Server returns `409 Conflict`. Admin must reload, review changes, and re-attempt |

This prevents silent overwrite when two tenant admins publish concurrently.

---

## 13. Audit Logging & Version History

### Why

Login page customization changes what admins and end-users see on the auth surface. A bad publish can make the login page unusable or misleading. The system must track who changed what, when, and support rollback.

### Audit Log Entry

```json
{
  "id": "uuid",
  "tenantId": "uuid",
  "changedByAdminId": "uuid",
  "changeType": "publish",
  "previousValueJson": "{...full snapshot...}",
  "newValueJson": "{...full snapshot...}",
  "versionNumber": 7,
  "changedAt": "2026-03-18T12:00:00Z"
}
```

### Rollback

1. Admin selects a version from the audit history
2. `POST /tenants/my/settings/rollback/{versionNumber}`
3. Server fetches `PreviousValueJson` from that version
4. Validates snapshot against current schema (migrates if needed)
5. Applies as new live settings
6. Increments `SettingsVersion`
7. Creates a new audit log entry (type: `rollback`)

---

## 14. Layout Catalog & Edition Gating

Layouts are built by the NEXORA development team in code. They are NOT uploaded by tenants.

| Edition | Count | Example Layouts |
|---|---|---|
| Free | 5 | `navigation`, `modern`, `minimal`, `classic`, `compact` |
| Starter | 12 | + `floating`, `elegant`, `tabbed`, `stacked`, `dual`, `dock`, `executive` |
| Professional | 30 | + `glassmorphism`, `galaxy`, `neon`, `vault`, `hub`, `kanban`, `bento`, etc. |
| Enterprise | 50+ | + `terminal`, `chat`, `map`, `feed`, `crm`, `calendar`, all industry-specific |

The mapping is stored in `SystemSettings.LayoutCatalogJson` and managed by system admins. Tenants see only layouts available for their edition.

**Downgrade handling:** If a tenant's current layout becomes restricted after an edition downgrade, the system falls back to the tenant's first allowed layout (or `navigation` if none match).

---

## 15. Theme Marketplace Governance

| Concern | Policy |
|---|---|
| **Who creates themes** | System admins only. No third-party uploads |
| **Storage model** | `ThemeDataJson` is a snapshot (copy-on-apply), not a reference. Themes are independent of source settings |
| **Versioning** | `ThemeSchemaVersion` column on `LoginTheme`. Compared against current system schema version |
| **Applying old themes** | If `ThemeSchemaVersion < currentVersion`, the JSON is run through the migration pipeline on apply |
| **Deprecation** | Mark `IsActive = false`. Tenants already using the theme keep their applied settings (which are independent copies). Theme is hidden from the gallery for new applications |
| **Incompatible themes** | If a deprecated theme's schema is too old to migrate (e.g., major breaking change), the gallery shows "Theme no longer compatible — please select a new theme." Existing tenants' applied settings are not affected (they are independent snapshots) |

---

## 16. Security

### Custom Content: Content Blocks (Not Raw HTML)

**Final v1 decision: No arbitrary Custom HTML in v1.** The `LoginBrandingJson` schema includes a `contentBlocks` array instead.

Available block types:
- [text](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#506-578) — paragraph of plain text (sanitized, no HTML)
- `image` — image from trusted CDN with alt text
- `featureList` — icon + title + description (structured JSON)
- `testimonial` — quote + author (structured JSON)
- `ctaButton` — label + URL (validated)
- `divider` — horizontal rule

**Raw Custom HTML** is reserved for v1.1+ as an Enterprise-tier feature with:
- Mandatory server-side HtmlSanitizer before storage
- Admin acknowledgment ("I understand custom HTML may affect login page stability")
- Content Security Policy enforcement
- The `CustomHtml` and `CustomCss` fields exist in the schema as nullable, but are **disabled by feature flag** in v1 and return `403` if submitted without the Enterprise edition + feature flag

### Threat Mitigations

| Threat | Mitigation |
|---|---|
| XSS via content blocks | Blocks are structured JSON, not HTML. Rendered by controlled React components |
| CSS injection (v1.1) | Scoped to `.tenant-custom-scope`. Core auth elements use scoped styles. `@import` and external `url()` blocked |
| Phishing via misleading content | Content blocks render in designated zones (below form, sidebar). Cannot replace core form elements or branding |
| External asset loading | CSP restricts `img-src`, `font-src`, `style-src` to trusted origins. No arbitrary external resource loading |
| SVG XSS | Uploaded SVGs sanitized server-side: `<script>`, `onload`, `onclick`, and data URIs stripped |
| Oversized payloads | Limits: JSON blobs 20KB, images 5MB, video 20MB |
| Privilege escalation | Backend enforces permissions on every write. Frontend hides UI but is not the enforcement layer |

### Emergency Controls

- **Safe Mode:** System admin sets `IsSafeMode = true` → all tenant branding bypassed, platform defaults rendered
- **Rollback:** Tenant admin or system admin restores previous version from audit log
- **System admin override:** System admin can directly edit any tenant's settings

---

## 17. Accessibility

### Requirements

| Area | Requirement |
|---|---|
| Color contrast | WCAG AA minimum (4.5:1 body, 3:1 large text). Enforced via studio warnings |
| Focus states | All interactive elements maintain visible focus indicators regardless of custom theme |
| Keyboard navigation | Login page fully keyboard-navigable in all 5 layouts |
| Reduced motion | `prefers-reduced-motion` disables all custom animations |
| Text readability | Background overlay enforced minimum opacity (0.4) when text overlays images |
| Touch targets | Minimum 44×44px for buttons and inputs, regardless of custom styling |
| RTL support | All layouts tested in RTL. Content blocks receive `.rtl` container class |
| Mobile responsiveness | All 5 login layouts responsive. Studio preview includes mobile viewport |

### Studio Accessibility Checker

The Customizer Studio includes an automated accessibility panel with pass / warn / fail indicators:

| Check | Level |
|---|---|
| Primary color contrast ratio on background | Pass (≥ 4.5:1) / Warn (3:1–4.5:1) / Fail (< 3:1) |
| Text on background image without overlay | Warn |
| Animation enabled (users with `prefers-reduced-motion` will not see it) | Info |
| Button text potentially clipped (high radius + small font) | Warn |
| Missing alt text on content block images | Warn |

---

## 18. Design Tokens

### Token Hierarchy

```mermaid
flowchart TD
    RAW["Stored Values<br/>(from merged settings JSON)"] --> SEMANTIC["Semantic Tokens<br/>color.primary, radius.md, font.body"]
    SEMANTIC --> COMPONENT["Component Tokens<br/>btn.bg, card.radius, input.border"]
    COMPONENT --> CSS["CSS Custom Properties<br/>--btn-bg, --card-border-radius"]
```

### Mapping

| Setting Path | Semantic Token | CSS Variable |
|---|---|---|
| `appearance.colorTheme: "indigo"` | `color.primary` | `--color-primary: #4f46e5` |
| `appearance.borderRadius: 12` | `radius.md` | `--radius-md: 12px` |
| `appearance.fontFamily: "Inter"` | `font.body` | `--font-body: 'Inter', sans-serif` |
| `layout.buttonStyle: "pill"` | `button.variant` | `--btn-border-radius: 999px` |

Tokens are derived at runtime by the [SettingsProvider](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#755-1076) from the merged JSON. They are not stored separately. This keeps the DB schema clean while providing consistent, validated styling.

---

## 19. Component Theming: Realistic Boundaries

### Curated Presets vs Mix-and-Match

Not all component style combinations are visually compatible. The system uses two modes:

| Mode | Behavior |
|---|---|
| **Preset mode** (default) | Admin selects a complete theme preset (e.g., "Corporate", "Creative"). All component styles, colors, and spacing are set as a guaranteed-compatible package |
| **Mix-and-match mode** (advanced) | Admin customizes individual component styles freely. Studio shows compatibility warnings for clashing combinations |

### Compatibility Warnings

| Combination | Warning |
|---|---|
| `cardStyle: glass` + light background | "Glass effect has low visibility on light backgrounds" |
| `buttonStyle: neon` + light mode | "Neon glow is not visible in light mode" |
| `tableStyle: matrix` + `buttonStyle: elegant` | "These styles may not look harmonious together" |

Warnings are advisory, not blocking. The system does not prevent saving — it informs the admin.

---

## 20. Asset Governance

| Asset | Max Size | Formats | Processing |
|---|---|---|---|
| Logo | 2 MB | PNG, JPG, SVG, WebP | Resize to max 400×200, compress |
| Favicon | 512 KB | ICO, PNG, SVG | Generate multi-size ICO if needed |
| Background image | 5 MB | JPG, PNG, WebP | Resize to max 2560px wide, compress, generate blur placeholder |
| Background video | 20 MB | MP4, WebM | Require poster image fallback |
| Theme thumbnail | 500 KB | WebP, PNG | Auto-generated from studio preview |
| SVG (any) | 100 KB | SVG | Sanitize: strip `<script>`, event handlers, data URIs |

**Trusted source policy:** Assets are uploaded to NEXORA's storage and served from a known CDN domain. External URLs for logos/backgrounds are allowed but validated against a blocklist and proxied through the CDN where possible.

---

## 21. Operational Safety & Recovery

| Scenario | Recovery |
|---|---|
| Tenant publishes broken login branding | System admin activates Safe Mode → platform defaults used. Tenant admin fixes in Studio (draft mode) |
| Tenant admin locked out by own changes | System admin can reset settings or rollback via admin panel |
| Corrupted JSON in DB | Schema validator catches on read → falls back to platform defaults, error logged |
| CDN outage (images fail) | CSS `background-color` fallback. Logo: company name text fallback |
| All settings lost | Audit log contains full snapshots → reconstruct from any point-in-time |
| Multiple admins editing simultaneously | Optimistic concurrency: stale publish rejected with 409 Conflict |

---

## 22. Edge Cases

| # | Case | Handling |
|---|---|---|
| 1 | Missing `_schemaVersion` in JSON | Treated as v0, migration pipeline runs |
| 2 | Theme schema older than current | Migrated on apply via standard pipeline |
| 3 | Deleted background image | `<img onerror>` fallback to `background-color` |
| 4 | Deleted Google Font | `font-display: swap` + system `sans-serif` fallback |
| 5 | Two admins publish concurrently | Optimistic concurrency: second publish gets `409 Conflict` |
| 6 | Edition downgrade removes active layout | Server validates on merge — falls back to `navigation` |
| 7 | Admin pref references layout no longer in allowed list | Server-side whitelist validation resets to tenant default |
| 8 | `AllowAdminThemeOverride` toggled false | Admin panel shows "Managed by your organization" badge. Existing prefs preserved in DB but not applied |
| 9 | Corrupted `DraftBrandingJson` | Parse error caught → draft treated as empty, admin notified |
| 10 | Old localStorage has no `_schemaVersion` | Frontend detects, triggers full API refetch |
| 11 | Safe mode activated | All tenant branding bypassed. Login page renders platform defaults |
| 12 | RTL + content blocks | Content blocks receive `.rtl` container class |
| 13 | Rollback to version with old schema | Snapshot migrated through pipeline before applying |
| 14 | Partial tenant migration (new frontend, old settings) | Feature flag gates new rendering. Old settings path untouched unless flag is on |
| 15 | Admin preference for a non-existent color theme | Validated on merge — falls back to tenant default color theme |

---

## 23. Migration Strategy

### Backward-Compatible Migration Target

| Aspect | Assessment |
|---|---|
| DB schema | Safe: all new columns nullable, new tables additive |
| Existing tenants | Unaffected: null fields → platform defaults. No behavior change |
| Existing `primaryColor` / `logoUrl` | Continue working. These remain first-class columns |
| Login page rendering | Requires feature flag. When flag is off, existing rendering path used. When on, new layout engine activates |
| [settings-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx) | Requires rewrite. During transition, if backend returns no merged settings, provider falls back to existing localStorage-only behavior |
| Old localStorage data (no `_schemaVersion`) | Frontend treats as stale → refetches from API on next load |

> [!NOTE]
> **The DB migration introduces no breaking changes. The runtime migration requires integration testing.** A feature flag (`ENABLE_CUSTOMIZATION_V2`) is recommended to gate the new [SettingsProvider](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/settings-provider.tsx#755-1076) behavior and login rendering engine, enabling phased rollout.

---

## 24. Testing Strategy

| Category | Tests | Priority |
|---|---|---|
| **Merge engine** | 4-layer merge, deep merge, path whitelist enforcement, immutable paths, null handling, always-allowed paths, schema migration during merge | 🔴 Critical |
| **Permission enforcement** | System admin CAN set defaults; tenant admin CAN customize; regular admin CANNOT access studio; regular admin CAN pick from allowed paths | 🔴 Critical |
| **Content block safety** | Structured blocks render correctly; no HTML injection possible via block fields | 🔴 Critical |
| **Multi-tenant isolation** | Tenant A's settings never leak to Tenant B's merge result or cache | 🔴 Critical |
| **Schema migration** | v0→v1→v2 chain works; unknown keys stripped; deprecated fields normalized | 🟠 High |
| **Cache invalidation** | ETag changes on publish; 304 returned when unchanged; StorageEvent syncs tabs | 🟠 High |
| **Optimistic concurrency** | Concurrent publish → 409 Conflict returned to stale writer | 🟠 High |
| **Rollback** | Restore from audit snapshot; version increments; old schema migrated | 🟠 High |
| **Login rendering** | All 5 layouts render; safe mode fallback works; feature flag gates new engine | 🟠 High |
| **Edition gating** | Free tenant sees 5 layouts; downgraded tenant fallback works | 🟡 Medium |
| **Accessibility** | WCAG AA contrast on default themes; keyboard nav; reduced motion; RTL | 🟡 Medium |

---

## 25. Competitive Comparison

| Feature | Auth0 | Okta | Shopify | Azure B2C | Clerk | WorkOS | **NEXORA** |
|---|---|---|---|---|---|---|---|
| Logo / Colors | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Custom CSS | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | v1.1 (Enterprise) |
| Live preview studio | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Login layouts | ❌ | ❌ | ❌ | ❌ | ❌ | Split only | **5 layouts** |
| Dashboard theme control | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **50+ layouts** |
| Component styling | ❌ | ❌ | ❌ | ❌ | CSS vars | ❌ | **27 components** |
| Per-admin DB prefs | ❌ | ❌ | N/A | ❌ | ❌ | ❌ | **✅** |
| Draft / Publish | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | **✅** |
| Audit + Rollback | ❌ | ❌ | Partial | ❌ | ❌ | ❌ | **✅** |
| Accessibility checker | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Edition-gated catalog | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | **✅** |
| Emergency safe mode | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |
| Content blocks | Partials | ❌ | Sections | ❌ | ❌ | ❌ | **✅** |
