# Login Customizer Studio

> **Source**: `CustomizerStudioView.tsx`, `useStudioViewModel.ts`, `AccessibilityPanel.tsx`, `LoginPreviewShell.tsx`
> **Depth**: Full visual customization studio with split-pane editor, 22 layout engine, design token pipeline, accessibility suite, draft/publish workflow.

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

### Configuration Panel (8 Tabs)

| Tab | Controls |
|---|---|
| **Layout** | 22 layout templates with visual grid picker |
| **Branding** | Logo, favicon, headline, subtitle, company name, copyright |
| **Appearance** | Light/dark colors (9+9), theme mode (unified/split), backgrounds, overlays |
| **Typography** | Font family (EN/AR), heading font, sizes, weights, line height, letter-spacing |
| **Spacing** | Border radius, form width, card padding, element gap, input height, button size |
| **Blocks** | Slot content editor (6 block types in platform-defined zones) |
| **Advanced** | Custom CSS, safe mode toggle |
| **Accessibility** | 32 controls across 8 categories, 6 one-click profiles, WCAG audit |

### Preview Panel

- Sandboxed `<iframe>` with `sandbox="allow-same-origin"`
- Device toggles: Desktop (1440px), Tablet (768px), Mobile (375px)
- Real-time updates via `postMessage` + CSS variable injection
- No live mutation — all changes operate on draft state

## 22 Login Layouts

### Split Layouts (8)

Split layouts feature a dedicated branding panel alongside the login form.

| # | Slug | Description |
|---|---|---|
| 1 | `split-right` | Form left, branding right |
| 2 | `split-left` | Branding left, form right |
| 3 | `magazine` | Editorial-style split with large typography |
| 4 | `sidebar-compact` | Narrow sidebar with condensed branding |
| 5 | `asymmetric` | 60/40 split with accent divider |
| 6 | `split-diagonal` | Angled diagonal divider between panels |
| 7 | `carousel` | Branding panel with slide-style content |
| 8 | `dual-panel` | Top nav bar + equal two-panel split |

#### Per-Panel Backgrounds (Split Layouts)

Split layouts support **independent background configuration** via `splitBgMode`:

| Mode | Behavior |
|---|---|
| `unified` (default) | Both panels share the same background |
| `independent` | Each panel has its own solid/gradient/image/overlay controls (light + dark) |

### Full-Page Layouts (14)

Full-page layouts provide immersive experiences with full-screen backgrounds and card-based form placement.

| # | Slug | Has Overlay | Description |
|---|---|---|---|
| 9 | `centered` | ❌ | Classic centered card |
| 10 | `branded-full` | ✅ | Full background with branded header |
| 11 | `overlay` | ✅ | Dark overlay on background image |
| 12 | `minimal` | ❌ | Minimal, distraction-free |
| 13 | `floating` | ❌ | Elevated card with grid background |
| 14 | `immersive` | ✅ | Full-bleed background, large hero text |
| 15 | `glass-morphism` | ✅ | Frosted glass effect card |
| 16 | `corner-card` | ✅ | Card positioned in corner with hero text |
| 17 | `stacked` | ❌ | Vertical header + form stack |
| 18 | `gradient-wave` | ❌ | SVG wave divider between header and form |
| 19 | `spotlight` | ❌ | Radial gradient highlight behind card |
| 20 | `vertical-split` | ❌ | Top hero section + bottom form |
| 21 | `fullscreen-form` | ❌ | Borderless full-screen form |
| 22 | `mosaic` | ❌ | Mosaic grid background pattern |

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

## Accessibility Suite

> The accessibility system provides a complete admin-configurable WCAG AA compliance layer for login pages.

### 8 Settings Categories (32 Controls)

| Category | Controls | WCAG |
|----------|----------|------|
| **Focus & Keyboard** | Focus ring (on/off, color, width, style), skip link, highlight focus | 2.4.7, 2.4.1 |
| **Screen Reader** | ARIA landmarks, form labels, error announcements, page title | 1.3.1, 3.3.1 |
| **Contrast & Colors** | High contrast, 5 presets (normal/dark/light/inverted/monochrome), saturation, highlight links | 1.4.3 |
| **Typography** | Min font size, content scaling, line/letter/word spacing, dyslexic font, text align | 1.4.4, 1.4.12 |
| **Cursor & Reading Aids** | Big cursor, reading guide, reading mask | Cognitive |
| **Motion & Animation** | Reduced motion, animation duration, autoplay disabled, pause all | 2.3.1, 2.2.2 |
| **Content & Media** | Hide decorative images, enhanced tooltips | 1.1.1 |
| **Touch & Targets** | Large targets (≥44×44px), forced colors (Windows High Contrast) | 2.5.5 |

### 6 One-Click Profiles

| Profile | Activates |
|---------|----------|
| ♿ Motor Impaired | Large targets, big cursor, thick focus ring, skip link |
| 👁 Vision Impaired | High contrast, big font, 150% scaling, highlight links |
| 🧠 Cognitive/ADHD | Reading guide, no animations, large text, line height |
| 📖 Dyslexia Friendly | OpenDyslexic font, line height 2×, letter spacing 2px, word spacing 4px |
| ⚡ Seizure Safe | No animations, desaturate, no autoplay, pause all |
| 🔊 Screen Reader | ARIA landmarks, form labels, error announce, skip link, page title |

### WCAG Audit (Real-Time)

The `useAccessibilityChecker` hook validates in real-time with a visual score ring:

| Check | Standard | Auto-Fix |
|-------|----------|----------|
| Text on background contrast | 4.5:1 (AA) | ✅ Adjusts foreground color |
| Primary on surface contrast | 3.0:1 (AA large) | ✅ Adjusts primary color |
| Touch target size | ≥ 44px | ✅ Sets to 44px |
| Overlay readability | Opacity ≥ 0.4 | ✅ Enables at 0.5 |
| Reduced motion setting | auto/always vs never | ✅ Sets to auto |

### CSS Injection Pipeline

All 32 accessibility settings are rendered via 23 CSS injection rules in `useLoginBrandingTokens.ts`. Each `a11y.*` token maps to dynamic CSS blocks injected into `<style data-studio-tokens>`. This ensures accessibility works on both the studio preview and the production login page.

### Preview Integration

`LoginPreviewShell.tsx` renders all accessibility features live:
- **Reading guide**: Gradient line following cursor position
- **Reading mask**: Darkens screen except a focus strip around cursor
- **Floating badge**: `♿ N active` indicator showing count of enabled features

---

## Key Source Files

| File | Purpose |
|---|---|
| `CustomizerStudioView.tsx` | Main studio component with split-pane layout |
| `useStudioViewModel.ts` | Draft ↔ JSON serialization, publish, API calls |
| `AccessibilityPanel.tsx` | 8 sections, 32 controls, 6 profiles, WCAG audit UI |
| `useAccessibilityChecker.ts` | Real-time WCAG AA validation with auto-fix |
| `useLoginBrandingTokens.ts` | CSS injection engine (23 a11y rules + branding tokens) |
| `LoginPreviewShell.tsx` | Sandboxed preview with reading guide, mask, badge |
| `StudioDraft.ts` | Domain entity with 130+ fields (32 a11y) |

---

## Related Documentation

| Document | Topic |
|---|---|
| [Theme Marketplace](17-theme-marketplace.md) | 40-theme marketplace with 5 pricing tiers, per-page branding packages |
| [Multi-Page Branding](18-multi-page-branding.md) | Per-page isolation for Login, Forgot Password, Reset Password |
| [Login Page Builder](19-login-page-builder.md) | Drag-and-drop canvas with 3 modes and 14 component types |
| [System-Wide Global Defaults](16-system-wide-global-defaults.md) | Platform-level default branding for new tenants |
