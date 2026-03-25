# Login Customizer Studio

> **Source**: `LoginCustomizerStudio.tsx`, `useLoginBranding.ts`, `loginBrandingApi.ts`, `LoginPreviewRenderer.tsx`
> **Depth**: Full visual customization studio with split-pane editor, 14 layout engine, design token pipeline, draft/publish workflow.

---

## Architecture Overview

The Login Customizer Studio is a **zero-code visual editor** that enables tenant administrators to design branded login experiences through an intuitive split-pane interface. It operates entirely through design tokens and CSS variable injection — no custom code execution, no raw HTML/CSS input.

### Core Design Principles

| Principle | Implementation |
|---|---|
| **Zero-code** | All customization via structured configuration, never raw code |
| **Safe-by-default** | Draft → Preview → Publish workflow; no live mutation |
| **Tenant-isolated** | Settings cryptographically bound to tenant JWT |
| **Theme-aware** | Independent light/dark mode token sets |
| **Server-authoritative** | Login pages always render from server-resolved settings |

---

## Studio Interface

Split-pane layout with a **configuration panel** (left) and a **sandboxed preview** (right).

### Configuration Panel (5 Tabs)

| Tab | Controls |
|---|---|
| **Appearance** | Layout selection (14 layouts), theme presets, logo/favicon upload |
| **Colors** | Primary, secondary, accent, surface, text colors with live color pickers |
| **Typography** | Font family (Google Fonts), heading/body size, weight, letter-spacing |
| **Background** | Solid color, gradient builder, image upload, video background |
| **Overlay** | Opacity, color, blur (backdrop-filter), blend mode |

### Preview Panel

- Sandboxed `<iframe>` with `sandbox="allow-same-origin"`
- Device toggles: Desktop (1440px), Tablet (768px), Mobile (375px)
- Real-time updates via `postMessage` + CSS variable injection
- No live mutation — all changes operate on draft state

---

## 14 Login Layouts

### Split Layouts (6)

Split layouts feature a dedicated branding panel alongside the login form. Background images apply to the branding panel only.

| # | Slug | Description |
|---|---|---|
| 1 | `split-right` | Form left, branding right |
| 2 | `split-left` | Branding left, form right |
| 3 | `magazine` | Editorial-style split with large typography |
| 4 | `compact-sidebar` | Narrow sidebar with condensed branding |
| 5 | `vertical-split` | Top/bottom vertical split |
| 6 | `diagonal-split` | Angled diagonal divider between panels |

#### Per-Panel Backgrounds (Split Layouts)

Split layouts support **independent background configuration** for the branding panel and the form panel. When `splitBgMode` is set to `"independent"`, each panel gets its own background controls:

| Panel | Token Prefix | Supports |
|---|---|---|
| **Branding Panel** | `bg.*` | Solid, gradient, image, overlay |
| **Form Panel** | `panel.*` | Solid, gradient, image, overlay |

Both panels have fully independent **light and dark** mode configurations:

| Token | CSS Variable | Purpose |
|---|---|---|
| `panel.color.background` | `--login-panel-bg` | Form panel background color |
| `panel.bg.image` | `--login-panel-bg-image` | Form panel background image |
| `panel.bg.gradient` | `--login-panel-bg-gradient` | Form panel gradient |
| `panel.overlay.opacity` | `--login-panel-overlay-opacity` | Form panel overlay |
| `dark.panel.color.background` | `--login-dark-panel-bg` | Dark mode form panel background |
| `dark.panel.bg.image` | `--login-dark-panel-bg-image` | Dark mode form panel image |

**Modes:**
- `unified` (default) — Both panels share the same background
- `independent` — Each panel has its own background controls in the Studio

### Full-Page Layouts (8)

Full-page layouts provide immersive experiences with full-screen backgrounds and card-based form placement.

| # | Slug | Has Overlay | Description |
|---|---|---|---|
| 7 | `centered` | ❌ | Classic centered card |
| 8 | `branded-full` | ✅ | Full background with branded header |
| 9 | `overlay` | ✅ | Dark overlay on background image |
| 10 | `simple` | ❌ | Minimal, distraction-free |
| 11 | `floating-card` | ❌ | Elevated card with shadow |
| 12 | `immersive` | ✅ | Full-bleed background, glass card |
| 13 | `glass-morphism` | ✅ | Frosted glass effect card |
| 14 | `corner-card` | ✅ | Card positioned in corner |

---

## Design Token Pipeline

```mermaid
flowchart LR
    ADMIN["Studio Config\n(JSON)"] --> TOKENS["Semantic Tokens\ncolor.primary, radius.md"]
    TOKENS --> CSS["CSS Variables\n--login-primary, --login-bg"]
    CSS --> IFRAME["Preview iframe\nvia postMessage"]
    CSS --> PROD["Production Login\nvia server render"]
```

### Key Token → CSS Variable Mappings

| Token | CSS Variable | Default |
|---|---|---|
| `color.primary` | `--login-primary` | `hsl(var(--primary))` |
| `color.background` | `--login-bg` | `hsl(var(--background))` |
| `color.surface` | `--login-surface` | `hsl(var(--card))` |
| `overlay.opacity` | `--login-overlay-opacity` | `0.5` |
| `overlay.color` | `--login-overlay-color` | `#000000` |
| `overlay.blur` | `--login-overlay-blur` | `0px` |
| `radius.card` | `--login-radius-card` | `16px` |
| `bg.gradient` | `--login-bg-gradient` | none |
| `bg.image` | `--login-bg-image` | none |

---

## Light/Dark Theme Architecture

The studio supports independent configuration for light and dark modes. Each mode maintains its own token set:

| Aspect | Light Mode | Dark Mode |
|---|---|---|
| Color scheme | Independent palette | Independent palette |
| Form background | Configurable | Configurable |
| Text colors | Configurable | Configurable |
| Overlay effects | Independent | Independent |
| CSS output | Separate variable set | Separate variable set |

Theme switching emits the appropriate CSS variable set, ensuring zero visual compromise in either mode.

---

## Draft / Publish / Rollback Workflow

```mermaid
sequenceDiagram
    participant Admin as Tenant Admin
    participant Studio as Customizer Studio
    participant API as Backend API
    participant DB as Database

    Admin->>Studio: Edit branding settings
    Studio->>Studio: Update draft (local state)
    Studio->>API: POST /save-draft
    API->>DB: Store DraftBrandingJson
    Admin->>Studio: Click "Publish"
    Studio->>API: POST /publish (expectedVersion)
    API->>DB: Snapshot current → AuditLog
    API->>DB: Apply draft → Live settings
    API->>DB: SettingsVersion++
    API-->>Studio: 200 OK (or 409 Conflict)
```

### Safety Mechanisms

| Mechanism | Purpose |
|---|---|
| **Optimistic concurrency** | `expectedVersion` prevents stale overwrites (409 Conflict) |
| **Immutable snapshots** | Every publish creates an audit log entry with before/after JSON |
| **Rollback** | Restore any previous snapshot; migration pipeline runs if schema version differs |
| **Safe Mode** | One-click emergency bypass → platform defaults immediately |

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/tenant-settings/login-branding` | Get current live branding |
| `GET` | `/api/tenant-settings/login-branding/draft` | Get draft branding |
| `POST` | `/api/tenant-settings/login-branding/save-draft` | Save draft |
| `POST` | `/api/tenant-settings/login-branding/publish` | Publish draft to live |
| `POST` | `/api/tenant-settings/login-branding/rollback` | Rollback to snapshot |
| `POST` | `/api/tenant-settings/login-branding/safe-mode` | Toggle safe mode |

---

## Access Control

| Action | System Admin | Tenant Admin (with perm) | Regular Admin |
|---|---|---|---|
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Save draft | ✅ | ✅ | ❌ |
| Publish | ✅ | ✅ | ❌ |
| Rollback | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |

Required permission: `branding.manage`

---

## Security Model

1. **No raw HTML/CSS/JS** — All customization through structured tokens
2. **CSP enforced** — `img-src` restricted to trusted CDN, no `unsafe-inline` scripts
3. **SVG sanitization** — Server-side stripping of scripts, event handlers, `<foreignObject>`
4. **URL validation** — CTA buttons allow only `https://` and relative `/` paths
5. **Tenant isolation** — Settings bound to tenant JWT; cross-tenant access impossible
6. **Rate limiting** — Max 10 publishes/hour per tenant
7. **Audit trail** — Append-only log of all mutations

---

## Asset Governance

| Asset | Max Size | Formats | Sanitization |
|---|---|---|---|
| Logo | 2 MB | PNG, JPG, SVG, WebP | SVG: strip scripts. JPG: strip EXIF |
| Favicon | 512 KB | ICO, PNG, SVG | SVG: strip scripts |
| Background | 5 MB | JPG, PNG, WebP | Strip EXIF, validate dimensions |

---

## Key Source Files

| File | Purpose |
|---|---|
| `LoginCustomizerStudio.tsx` | Main studio component with split-pane layout |
| `useLoginBranding.ts` | React hook for branding state management |
| `loginBrandingApi.ts` | API client for draft/publish/rollback |
| `LoginPreviewRenderer.tsx` | Sandboxed iframe preview with postMessage bridge |
| `loginLayouts.ts` | Layout definitions and metadata for all 14 layouts |
| `tokenToCssVar.ts` | Design token → CSS variable transformation |
