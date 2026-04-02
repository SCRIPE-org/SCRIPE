# Multi-Page Authentication Branding

> **Source**: `useStudioViewModel.ts`, `LoginPreviewShell.tsx`, `LoginThemeSeeder.cs`
> **Depth**: Per-page branding architecture for Login, Forgot Password, and Reset Password pages with complete isolation.

---

## Architecture Overview

Multi-Page Branding extends the Login Customizer Studio to support **per-page configuration** for all authentication surfaces. Each page (Login, Forgot Password, Reset Password) maintains its own independent state for layout, headlines, subtitles, and builder content — while sharing a common design system (colors, typography, spacing).

### Design Principles

| Principle | Implementation |
|---|---|
| **Complete Isolation** | Each page has its own draft state — changes to one page never affect another |
| **Shared Design System** | Colors, typography, spacing, and accessibility settings are shared across all pages |
| **Per-Page Overrides** | Layout, headline, subtitle, and background can be independently configured per page |
| **Theme Package Support** | Marketplace themes include per-page branding as part of the complete package |
| **Backward Compatible** | Pages without explicit overrides inherit from the login page defaults |

---

## Page Architecture

### Supported Auth Pages

| Page ID | Route | Form Type | Default Layout |
|---|---|---|---|
| `login` | `/login` | Email + Password | `split-right` |
| `forgot-password` | `/forgot-password` | Email only | `centered` |
| `reset-password` | `/reset-password` | New password + Confirm | `centered` |

### State Isolation Model

```mermaid
flowchart TD
    SHARED["Shared Design System
    Colors, Typography, Spacing, A11y"]
    
    LOGIN["Login Page State
    layout, headline, subtitle,
    canvasComponents, background"]
    
    FORGOT["Forgot Password State
    layout, headline, subtitle,
    canvasComponents, background"]
    
    RESET["Reset Password State
    layout, headline, subtitle,
    canvasComponents, background"]

    SHARED --> LOGIN
    SHARED --> FORGOT
    SHARED --> RESET

    style SHARED fill:#3b82f6,color:#fff
    style LOGIN fill:#22c55e,color:#000
    style FORGOT fill:#f59e0b,color:#000
    style RESET fill:#ef4444,color:#fff
```

### What's Shared vs. Page-Specific

| Property | Shared | Per-Page |
|---|---|---|
| Color palette (light + dark) | ✅ | ❌ |
| Typography (fonts, sizes, weights) | ✅ | ❌ |
| Spacing (radius, padding, gaps) | ✅ | ❌ |
| Accessibility settings (32 controls) | ✅ | ❌ |
| Layout template | ❌ | ✅ |
| Headline text | ❌ | ✅ |
| Subtitle text | ❌ | ✅ |
| Background override | ❌ | ✅ (with inherit option) |
| Builder canvas components | ❌ | ✅ |
| Canvas mode (builder/freeform/grid) | ❌ | ✅ |

---

## Studio Integration

### Page Tab Navigation

The Customizer Studio sidebar includes page tabs for switching between auth pages:

```
┌─────────────────────────────────────────────┐
│  📄 Login  │  📄 Forgot Password  │  📄 Reset │
├─────────────────────────────────────────────┤
│  [Layout Panel]                              │
│  [Branding Panel]                            │
│  [Builder Canvas]                            │
│  ...                                        │
└─────────────────────────────────────────────┘
```

### Page Switching Flow

```mermaid
sequenceDiagram
    participant Admin as Admin
    participant Studio as Studio VM
    participant Draft as StudioDraft

    Admin->>Studio: Click "Forgot Password" tab
    Studio->>Draft: Save current page state to pageOverrides[currentPage]
    Studio->>Draft: Load pageOverrides["forgot-password"]
    Studio->>Studio: Update preview to forgot-password form
    Admin->>Studio: Edit headline/layout
    Studio->>Draft: Update pageOverrides["forgot-password"] only
    Note over Draft: Login page state is untouched
```

### Page Override Storage

Per-page state is stored in `StudioDraft.pageOverrides`:

```typescript
interface PageOverrides {
  "forgot-password": {
    layout?: string;
    headline?: string;
    subtitle?: string;
    inheritBackground?: boolean;
    // Builder state (per-page)
    canvasComponents?: CanvasComponent[];
    canvasMode?: "builder" | "freeform" | "grid";
    canvasGridRows?: GridRow[];
    canvasBackground?: CanvasBackground;
  };
  "reset-password": {
    layout?: string;
    headline?: string;
    subtitle?: string;
    inheritBackground?: boolean;
    canvasComponents?: CanvasComponent[];
    canvasMode?: "builder" | "freeform" | "grid";
    canvasGridRows?: GridRow[];
    canvasBackground?: CanvasBackground;
  };
}
```

---

## Theme Marketplace Integration

### Per-Page Data in Theme JSON

Every marketplace theme includes a `pages` block with unique branding for each auth page:

```json
{
  "layout": "split-right",
  "headline": "Welcome Back",
  "subtitle": "Sign in to your workspace",
  "pages": {
    "forgot-password": {
      "layout": "centered",
      "headline": "Lost Your Way?",
      "subtitle": "Enter your email to recover access"
    },
    "reset-password": {
      "layout": "centered",
      "headline": "Start Fresh",
      "subtitle": "Create a new secure password"
    }
  }
}
```

### Theme Apply → Per-Page Merge

When a theme is applied (via marketplace or preview), the `pages` block is merged into `pageOverrides`:

```typescript
// In previewTheme() — useStudioViewModel.ts
pageOverrides: (() => {
  const themePages = parsed.pages;
  if (!themePages) return draft.pageOverrides;
  const merged = { ...draft.pageOverrides };
  for (const [pageId, pageData] of Object.entries(themePages)) {
    merged[pageId] = {
      ...(merged[pageId] || { inheritBackground: true }),
      layout: pageData.layout,
      headline: pageData.headline,
      subtitle: pageData.subtitle,
    };
  }
  return merged;
})()
```

---

## Preview Architecture

### LoginPreviewShell Page Routing

The preview iframe renders different auth forms based on the active page:

| Page | Preview Form | Fields Shown |
|---|---|---|
| `login` | Full login form | Email, Password, Remember Me, Social Login |
| `forgot-password` | Recovery form | Email, Submit, Back to Login |
| `reset-password` | Reset form | New Password, Confirm Password, Submit |

### Token Resolution for Preview

```
1. Read shared tokens (colors, typography, spacing) from draft
2. Read page-specific overrides (layout, headline, subtitle)
3. If page has no override → inherit from login defaults
4. Apply tokens as CSS variables to preview iframe
5. Render appropriate auth form
```

---

## Serialization & Persistence

### Draft Save

When saving a draft, per-page overrides are serialized into the `LoginBrandingJson`:

```json
{
  "_schemaVersion": 1,
  "layout": "split-right",
  "headline": "Welcome Back",
  "pageOverrides": {
    "forgot-password": {
      "layout": "centered",
      "headline": "Need Help?",
      "subtitle": "We'll send a recovery link",
      "inheritBackground": true
    },
    "reset-password": {
      "layout": "centered",
      "headline": "New Beginning",
      "subtitle": "Choose a strong password",
      "inheritBackground": true
    }
  }
}
```

### Production Rendering

On the production login pages (`/login`, `/forgot-password`, `/reset-password`):

1. Server resolves tenant settings (JWT → TenantId → TenantSettings)
2. Parse `LoginBrandingJson` 
3. Apply shared tokens (colors, typography, etc.)
4. Check for page-specific override in `pageOverrides[currentPage]`
5. If override exists → use override layout/headline/subtitle
6. If no override → use root login defaults
7. Render page with resolved settings

---

## Conflict Prevention

### Isolation Guarantees

| Scenario | Handling |
|---|---|
| Edit forgot-password, switch to login | Forgot changes saved to `pageOverrides["forgot-password"]`, login state untouched |
| Edit layout on reset-password | Only `pageOverrides["reset-password"].layout` changes |
| Apply theme with per-page data | Each page's overrides merged independently |
| Preview in layout tab after builder edits | Current page's builder state is scoped — doesn't leak to other pages |
| Clear page overrides | Page falls back to login defaults (inheritBackground: true) |

### Known Boundaries

- **Background inheritance**: By default, forgot-password and reset-password inherit the login page background (`inheritBackground: true`). This can be overridden per-page.
- **Builder content**: Each page has its own canvas components — builder content from one page is never shared with another.
- **Accessibility settings**: Always shared across all pages — there's no per-page accessibility configuration.

---

## Key Source Files

| File | Purpose |
|---|---|
| `useStudioViewModel.ts` | Page switching logic, state isolation, per-page save/load |
| `LoginPreviewShell.tsx` | Page-aware preview rendering with correct form type |
| `LoginThemeSeeder.cs` | Per-page branding in `PageOverrideDesign` record |
| `StudioDraft.ts` | `pageOverrides` field definition |
| `buildDraftJson()` | Serializes per-page overrides into `LoginBrandingJson` |
