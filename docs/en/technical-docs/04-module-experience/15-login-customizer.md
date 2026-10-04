# Login Customizer Studio

Visual login page customization with 22 layouts, design tokens, overlay/blur controls, light/dark themes, WCAG AA accessibility suite, and a sandboxed live preview — all with zero code.

SCRIPE's Login Customizer Studio is a powerful visual editor that allows tenant administrators to fully customize the login page experience without writing any code. The studio provides a split-pane interface with configuration panels on the left and a sandboxed iframe preview on the right, enabling real-time visual feedback as changes are made. The studio includes 8 configuration tabs: Appearance, Colors, Typography, Background, Overlay, Branding Panel, Accessibility, and Advanced. All modifications are draft-based, requiring explicit publish before going live.

## Studio Overview

The Customizer Studio uses a split-pane architecture: the left panel contains 8 tabbed configuration sections (Appearance, Colors, Typography, Background, Overlay, Branding Panel, Accessibility, Advanced) while the right panel provides a sandboxed iframe that renders the login page with live CSS variable injection via postMessage. Device toggles allow previewing across desktop, tablet, and mobile breakpoints.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> All studio changes operate in draft mode. The live login page is never affected until you explicitly click Publish. You can safely experiment with any combination of settings.

## 22 Login Layouts

SCRIPE ships with 22 production-ready login layouts organized into four tiers: T1 Split layouts (6) feature a dedicated branding panel alongside the login form, T2 Full-page layouts (8) use the entire viewport for immersive login experiences, T3 Centered layouts (4) use compact, card-based designs, and T4 Special layouts (4) provide cinematic and artistic treatments. Each layout supports independent background, overlay, and accessibility controls.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> Split layouts render the LoginBranding component with independent overlay/blur controls on the branding panel. Full-page layouts apply background and overlay to the entire wrapper. Centered and Special layouts each have their own rendering strategies. Switching layouts preserves all configuration — only the rendering structure changes.

## Design Tokens Pipeline

The customization system is built on a comprehensive design token pipeline. Tenant settings stored as JSON are transformed into semantic design tokens, which are then emitted as CSS custom properties and injected into the live DOM. This architecture ensures consistent, type-safe styling across all 22 layouts, including 23+ accessibility-specific CSS rules.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## Background & Overlay Controls

Background and overlay controls adapt based on the selected layout type. Full-page layouts apply backgrounds and overlays to the wrapper container, while Split layouts scope backgrounds to the branding panel with independent form-section overlays. Overlay controls include color, opacity (0–100%), and blur (0–20px).

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> For split layouts, the overlay is scoped to the form section and branding panel independently. CSS variables with a value of 0 (e.g., opacity) are correctly emitted — the system uses != null checks rather than truthiness checks to prevent dropping valid zero values.

## Light/Dark Theme Architecture

The Login Customizer supports independent light and dark mode configurations. When dark mode is enabled, a separate set of CSS variables is emitted for the dark panel (--login-dark-*), controlling form background, text color, input styling, and overlay. The dark mode toggle in the Appearance panel allows complete control over the dark theme without affecting the light configuration.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Branding Panel

The Branding Panel (visible in split layouts) provides dedicated controls for the branding side of the login page. It supports custom logo, company name, headline text, subtitle, and independent background/overlay controls. The branding panel overlay uses its own set of CSS variables (--login-panel-overlay-*) for granular control separate from the form section.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Draft / Publish / Rollback

The studio implements a safe Draft → Preview → Publish workflow using optimistic concurrency control. All changes are saved as drafts (DraftBrandingJson) until the admin explicitly publishes. Publishing increments the SettingsVersion counter — concurrent publishes from other admins are rejected with a 409 Conflict. Any previously published version can be rolled back from the audit log snapshots.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> Optimistic concurrency prevents data loss from concurrent editing. If another admin publishes while you're editing, your publish will be rejected (409), and you'll need to refresh and merge your changes.

## Safe Mode

Safe Mode is an emergency fallback that bypasses all tenant branding and restores platform defaults for the login page. When IsSafeMode is set to true on TenantSettings, the login page renders with the default SCRIPE theme regardless of any customization. This ensures a guaranteed working login experience even if branding configuration becomes corrupted.

## Access Control

Login customization follows SCRIPE's role-based access control model. Opening the Customizer Studio requires the branding.manage permission. System Admins and Tenant Admins with the appropriate permission can edit and publish. Regular admins can only toggle personal preferences like dark/light mode. Safe mode activation is restricted to System Admins only.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Module Architecture

The Login Customizer follows SCRIPE's standard modular clean architecture with domain, data, and presentation layers. The presentation layer contains the StylePanel component (configuration UI), LoginPreviewShell (iframe management), the AccessibilityPanel (WCAG settings and profiles), and the useLoginBrandingTokens hook (token-to-CSS pipeline). Components are extracted to module-level to prevent React re-render focus loss issues.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> The BgControls and PresetDots components are intentionally defined at module level (not inline) to prevent React from unmounting/remounting input fields during re-renders, which would cause focus loss on every keystroke.

## Logo Resolution & Asset Storage Paths

Uploaded logos and background brand assets are stored in tenant-scoped storage paths, versioned to bust browser CDN caches on publish.

## Sandboxed CSS Custom Property Injection

The live preview frame receives real-time CSS variable updates via postMessage without page reload, ensuring a 60fps responsive editing experience.

---

## See Also

- [Multi-Tenancy](../../technical-docs/03-module-identity)
- [Authentication](../../technical-docs/03-module-identity)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Multi-Page Branding](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)

