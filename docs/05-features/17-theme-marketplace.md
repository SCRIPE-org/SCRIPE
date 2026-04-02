# Theme Marketplace

> **Source**: `LoginThemeSeeder.cs`, `ThemeMarketplaceView.tsx`, `useThemeMarketplace.ts`, `ThemeDetailModal.tsx`
> **Depth**: Full-featured theme marketplace with 40 premium themes, 5 pricing tiers, per-page branding, and marketplace governance.

---

## Architecture Overview

The Theme Marketplace is NEXORA's central hub for distributing, managing, and applying curated login page branding packages. Each theme is a **complete branding package** — not just colors, but a full design system encompassing typography, spacing, backgrounds, accessibility presets, and per-page content for all authentication surfaces.

### Core Design Principles

| Principle | Implementation |
|---|---|
| **Copy-on-Apply** | Theme data is snapshotted into tenant settings — independent from marketplace updates |
| **Edition-Gated** | Themes are tiered by subscription level with server-enforced access control |
| **Complete Packages** | Each theme includes Login + Forgot Password + Reset Password branding |
| **Upsert-Safe Seeding** | System themes seed once (if table is empty) — safe for re-deployment |
| **Zero Trust** | Theme application requires valid tenant context + permission |

---

## Theme Data Model

### Entity: `LoginTheme`

| Field | Type | Description |
|---|---|---|
| `Id` | `Guid` | Primary key |
| `Name` | `string` | Display name (e.g., "Diamond Black") |
| `Slug` | `string` (unique) | URL-safe identifier (e.g., "diamond-black") |
| `Description` | `string` | Short marketplace description |
| `LongDescription` | `string` | Full feature description for detail modal |
| `Category` | `string` | Filter category (corporate, creative, dark, etc.) |
| `AccentColor` | `string` | Primary accent for marketplace card preview |
| `Industry` | `string?` | Target industry (healthcare, finance, education, etc.) |
| `Tags` | `string` (JSON) | Searchable tag array |
| `ThemeDataJson` | `string` (JSON) | Complete branding snapshot (50+ tokens) |
| `ThemeSchemaVersion` | `int` | JSON schema version for migration pipeline |
| `PricingType` | `enum` | Free / EditionGated / StandaloneOnly |
| `MinimumTier` | `int` | Minimum edition tier required (0-3) |
| `StandalonePrice` | `decimal?` | One-time purchase price (if standalone) |
| `IsFree` | `bool` | Available on all editions |
| `IsFeatured` | `bool` | Highlighted in featured carousel |
| `IsNew` | `bool` | Shows "NEW" badge in marketplace |
| `IsSystem` | `bool` | System-seeded (cannot be deleted by admins) |
| `IsActive` | `bool` | Visible in marketplace |
| `LikeCount` | `int` | Favorite count (social proof) |
| `ApplyCount` | `int` | Total applications (analytics) |
| `SortOrder` | `int` | Display order in marketplace |
| `HasDarkMode` | `bool` | Includes independent dark palette |
| `HasAccessibility` | `bool` | Pre-configured accessibility settings |

### Pricing Types

```csharp
public enum ThemePricingType
{
    Free = 0,              // Available to all editions
    EditionGated = 1,      // Requires minimum edition tier
    StandaloneOnly = 2,    // One-time purchase (any edition)
}
```

---

## ThemeDataJson Schema (50+ Tokens)

Each theme's `ThemeDataJson` contains the complete design system:

```json
{
  "_schemaVersion": 1,
  "layout": "split-right",
  "headline": "Welcome Back",
  "subtitle": "Sign in to your workspace",
  "themeMode": "split",
  "customCss": "",

  "background": {
    "type": "solid",
    "color": "#ffffff",
    "gradientFrom": "",
    "gradientTo": "",
    "gradientDirection": "180deg",
    "imageUrl": "",
    "overlayColor": "#000000",
    "overlayOpacity": 0.5
  },

  "darkBackground": {
    "color": "#0f172a",
    "gradientFrom": "",
    "gradientTo": ""
  },

  "colors": {
    "primary": "#3b82f6",
    "secondary": "#1e40af",
    "background": "#ffffff",
    "surface": "#ffffff",
    "text": "#0f172a",
    "textMuted": "#64748b",
    "border": "#e2e8f0",
    "error": "#ef4444",
    "success": "#22c55e"
  },

  "darkColors": {
    "primary": "#60a5fa",
    "secondary": "#3b82f6",
    "background": "#0f172a",
    "surface": "#1e293b",
    "text": "#f1f5f9",
    "textMuted": "#94a3b8",
    "border": "#334155",
    "error": "#f87171",
    "success": "#4ade80"
  },

  "typography": {
    "fontFamily": "Inter",
    "headingFont": "Inter",
    "bodySize": 14,
    "headingSize": 28
  },

  "spacing": {
    "borderRadius": 12,
    "btnRadius": 8,
    "formWidth": 400,
    "cardPadding": 32,
    "elementGap": 16,
    "inputHeight": 44
  },

  "tokens": {
    "color.primary": "#3b82f6",
    "color.secondary": "#1e40af",
    "color.background": "#ffffff",
    "color.surface": "#ffffff",
    "color.text": "#0f172a",
    "color.textMuted": "#64748b",
    "color.border": "#e2e8f0",
    "color.error": "#ef4444",
    "color.success": "#22c55e",
    "dark.color.primary": "#60a5fa",
    "dark.color.background": "#0f172a",
    "font.body": "Inter",
    "font.bodyAr": "IBM Plex Sans Arabic",
    "font.heading": "Inter",
    "radius.card": "12px",
    "radius.button": "8px",
    "spacing.formWidth": "400",
    "bg.image": "",
    "bg.gradient": "",
    "overlay.opacity": "0.5",
    "overlay.color": "#000000"
  },

  "pages": {
    "forgot-password": {
      "layout": "centered",
      "headline": "Forgot Something?",
      "subtitle": "Enter your email for a reset link"
    },
    "reset-password": {
      "layout": "centered",
      "headline": "Start Fresh",
      "subtitle": "Create a new secure password"
    }
  }
}
```

### Per-Page Branding (`pages` Block)

Every theme includes unique headlines and subtitles for all authentication pages:

| Page | Key | Purpose |
|---|---|---|
| Login | Root `headline` / `subtitle` | Main login page branding |
| Forgot Password | `pages.forgot-password` | Password recovery page branding |
| Reset Password | `pages.reset-password` | Password reset page branding |

This ensures that when a tenant applies a theme, they get a complete, cohesive branding experience across all auth surfaces — not just the login page.

---

## 40-Theme Catalog

### Tier Distribution

| Tier | Edition | Count | Price |
|---|---|---|---|
| 🆓 **Free** | All editions | 8 themes | Free |
| ⭐ **Starter** | Tier 1+ | 12 themes | Included |
| 💎 **Professional** | Tier 2+ | 10 themes | Included |
| 🏢 **Enterprise** | Tier 3+ | 5 themes | Included |
| 💰 **Standalone** | Any edition | 5 themes | $29 – $79 |

### Complete Theme Catalog

#### Free Tier (8 Themes)

| # | Name | Category | Layout | Font | Accent |
|---|---|---|---|---|---|
| 1 | NEXORA Default | minimal | split-right | Inter | `#4f46e5` |
| 2 | Clean Slate | minimal | centered | Source Sans Pro | `#6366f1` |
| 3 | Midnight Blue | corporate | split-left | Poppins | `#1e3a5f` |
| 4 | Warm Earth | nature | split-right | Playfair Display | `#92400e` |
| 5 | Fresh Mint | nature | centered | Nunito | `#059669` |
| 6 | Arctic White | minimal | centered | Outfit | `#0ea5e9` |
| 7 | Sapphire Dawn | elegant | split-left | Lato / Libre Baskerville | `#1d4ed8` |
| 8 | Nordic Frost | minimal | centered | Inter | `#64748b` |

#### Starter Tier (12 Themes)

| # | Name | Category | Layout | Font | Accent |
|---|---|---|---|---|---|
| 9 | Ocean Breeze | creative | split-left | Montserrat | `#0891b2` |
| 10 | Sunset Glow | creative | split-right | Raleway | `#ea580c` |
| 11 | Indigo Nights | dark | centered | Space Grotesk | `#6366f1` |
| 12 | Rose Garden | elegant | split-right | Cormorant Garamond | `#e11d48` |
| 13 | Cherry Blossom | elegant | centered | DM Sans | `#ec4899` |
| 14 | Monokai Dark | dark | split-left | JetBrains Mono | `#a6e22e` |
| 15 | Terracotta | nature | split-right | Crimson Pro | `#c2410c` |
| 16 | Lavender Dreams | elegant | centered | Comfortaa | `#7c3aed` |
| 17 | Carbon Fiber | dark | split-left | Barlow Condensed | `#a1a1aa` |
| 18 | Electric Lime | creative | split-right | Rubik | `#65a30d` |
| 19 | Burgundy Wine | luxury | split-right | Source Serif / EB Garamond | `#881337` |
| 20 | Pacific Reef | nature | split-left | Josefin Sans | `#0f766e` |

#### Professional Tier (10 Themes)

| # | Name | Category | Layout | Font | Accent |
|---|---|---|---|---|---|
| 21 | Neon Pulse | creative | overlay | Orbitron | `#f43f5e` |
| 22 | Executive Gold | luxury | split-right | Playfair Display | `#b45309` |
| 23 | Aurora Borealis | creative | centered | Quicksand | `#8b5cf6` |
| 24 | Tokyo Night | dark | split-left | Fira Code | `#7c3aed` |
| 25 | Copper Forge | corporate | split-right | Manrope | `#c2410c` |
| 26 | Cosmic Purple | creative | centered | Urbanist | `#7e22ce` |
| 27 | Sage & Stone | nature | split-right | Newsreader | `#65a30d` |
| 28 | Matrix Code | dark | centered | Fira Code | `#22c55e` |
| 29 | Ivory Tower | corporate | split-left | Source Sans / Spectral | `#1e3a5f` |
| 30 | Coral Sunset | creative | split-right | Varela Round | `#f43f5e` |

#### Enterprise Tier (5 Themes)

| # | Name | Category | Layout | Font | Accent |
|---|---|---|---|---|---|
| 31 | Government Secure | corporate | centered | Work Sans | `#1e3a5f` |
| 32 | Healthcare Plus | corporate | split-right | Nunito Sans | `#0d9488` |
| 33 | Steel Vault | corporate | centered | IBM Plex Sans | `#374151` |
| 34 | Zen Garden | elegant | centered | Noto Sans | `#78716c` |
| 35 | Ember Glow | dark | split-left | Bitter | `#dc2626` |

#### Standalone Purchase (5 Themes)

| # | Name | Category | Layout | Font | Accent | Price |
|---|---|---|---|---|---|---|
| 36 | Diamond Black | luxury | centered | Syne | `#a3a3a3` | $79 |
| 37 | Holographic | creative | centered | Sora | `#ec4899` | $59 |
| 38 | Cloud Nine | creative | centered | Lexend | `#0ea5e9` | $29 |
| 39 | Royal Purple | luxury | split-right | Lato / Cinzel | `#6b21a8` | $49 |
| 40 | Phosphor Green | dark | centered | VT323 | `#4ade80` | $39 |

### Design Diversity Matrix

| Property | Unique Values | Range |
|---|---|---|
| **Font Families** | 30+ (body + heading combinations) | Inter → VT323 |
| **Arabic Fonts** | 8 | IBM Plex Sans Arabic, Cairo, Tajawal, Amiri, etc. |
| **Layouts** | 4 types | split-left, split-right, centered, overlay |
| **Theme Modes** | 2 | unified, split (independent light/dark) |
| **Categories** | 7 | corporate, creative, dark, elegant, luxury, minimal, nature |
| **Border Radius** | 0px – 22px | Sharp → Pill |
| **Form Width** | 360px – 440px | Compact → Wide |
| **Heading Weight** | 400 – 800 | Light → Extra Bold |

---

## Marketplace Frontend Architecture

### Data Flow (Clean Architecture)

```
ThemeMarketplaceView → useThemeMarketplace → ThemeMarketplaceRepository
    → ThemeMarketplaceService → IApiService → HTTP
```

### Categories & Filtering

```typescript
const THEME_CATEGORIES = [
  { value: "", label: "All" },
  { value: "corporate", label: "Corporate" },
  { value: "creative", label: "Creative" },
  { value: "dark", label: "Dark" },
  { value: "elegant", label: "Elegant" },
  { value: "luxury", label: "Luxury" },
  { value: "minimal", label: "Minimal" },
  { value: "nature", label: "Nature" },
];
```

### Marketplace UI Components

| Component | Purpose |
|---|---|
| `ThemeMarketplaceView` | Main marketplace page with tabs (Browse / Favorites / Featured) |
| `ThemeCard` | Grid/list item with accent preview, badges, category, price |
| `ThemeDetailModal` | Full theme details with feature matrix, screenshots, apply button |
| `FeaturedCarousel` | Hero carousel showcasing featured themes |

### User Actions

| Action | Flow | Permission |
|---|---|---|
| **Browse** | Filter by category/search → paginated grid/list | Any admin |
| **Favorite** | Toggle heart → optimistic UI update → persist | Any admin |
| **Preview** | Opens detail modal with full-size preview | Any admin |
| **Apply** | Copy theme JSON → tenant draft settings | `branding.manage` |
| **Apply (System Admin)** | Requires tenant context (drill-down) | `branding.manage` + tenant |

---

## Theme Application Flow

### Apply Process

```mermaid
sequenceDiagram
    participant Admin as Tenant Admin
    participant UI as Marketplace UI
    participant API as Backend API
    participant DB as Database

    Admin->>UI: Click "Apply Theme"
    UI->>API: POST /api/login-themes/{slug}/apply
    API->>API: Validate: edition ≥ minTier
    API->>API: Validate: tenant context exists
    API->>DB: Read ThemeDataJson snapshot
    API->>DB: Merge into DraftBrandingJson
    API-->>UI: 200 OK
    UI->>UI: Toast: "Theme applied to draft"
    Admin->>Admin: Open Customizer Studio to preview
```

### Copy-on-Apply Semantics

When a theme is applied:
1. `ThemeDataJson` is read as a **snapshot** — the tenant gets a copy, not a reference
2. Theme tokens are merged into the tenant's `DraftBrandingJson`
3. Per-page overrides (`pages` block) are merged into `pageOverrides`
4. The tenant can further customize the applied theme in the studio
5. Future marketplace updates to the theme do **not** affect applied tenants

### Frontend Preview Integration

When a theme is previewed in the Customizer Studio:

```typescript
// previewTheme() in useStudioViewModel.ts
// 1. Parse theme JSON
// 2. Map tokens to draft fields
// 3. Import per-page overrides from pages block
// 4. Set isPreviewingTheme = true
// 5. Live preview renders immediately
```

---

## Seeding Strategy

### Seed-Once Pattern

```csharp
public static async Task SeedIfEmptyAsync(
    IdentityDbContext context, ILogger logger, CancellationToken ct)
{
    if (await context.LoginThemes.AnyAsync(ct))
    {
        logger.LogInformation("LoginThemes already seeded — skipping");
        return;
    }
    // Seed all 40 themes...
}
```

**Why seed-once?**
- Each theme has a deterministic `Guid` — avoids duplicates
- Safe for repeated deployments
- Clean state guaranteed after DB wipe
- Themes are `IsSystem = true` — cannot be deleted by tenant admins

### Helper Architecture

```csharp
// Compact record-based config
private record ThemeMeta { Name, Slug, Desc, Category, Accent, Tags, ... }
private record ThemeDesign { Layout, Primary, FontFamily, ForgotPassword, ... }
private record PageOverrideDesign(string Layout, string Headline, string Subtitle);

// Single Build() helper creates full LoginTheme entity
private static LoginTheme Build(ref int order, DateTime now, ThemeMeta m, ThemeDesign d)
{
    return new LoginTheme
    {
        ThemeDataJson = BuildFullThemeJson(d),
        // ... all other fields from ThemeMeta
    };
}
```

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/login-themes` | Paginated theme listing (with filters) |
| `GET` | `/api/login-themes/featured` | Featured themes for carousel |
| `GET` | `/api/login-themes/{slug}` | Theme detail by slug |
| `POST` | `/api/login-themes/{slug}/apply` | Apply theme to tenant draft |
| `POST` | `/api/login-themes/{slug}/favorite` | Toggle favorite |
| `GET` | `/api/login-themes/favorites` | User's favorited themes |

---

## Access Control

| Action | System Admin | Tenant Admin | Regular Admin |
|---|---|---|---|
| Browse marketplace | ✅ | ✅ | ✅ (view only) |
| View theme details | ✅ | ✅ | ✅ |
| Apply theme | ✅ (needs tenant) | ✅ | ❌ |
| Favorite theme | ✅ | ✅ | ✅ |
| Create system theme | ✅ | ❌ | ❌ |

---

## Security Considerations

1. **Edition enforcement is server-side** — frontend badges are UX-only
2. **System admin apply guard** — must drill-down into a tenant before applying
3. **No executable code in themes** — only design tokens and structured JSON
4. **Theme JSON validated against schema on apply** — malformed data rejected
5. **Copy-on-apply isolation** — marketplace updates never affect applied tenants
6. **Rate limiting** — theme apply endpoint rate-limited to prevent abuse

---

## Key Source Files

| File | Purpose |
|---|---|
| `LoginThemeSeeder.cs` | Seeds 40 built-in themes with full design system |
| `LoginTheme.cs` | Domain entity with pricing, categorization, analytics |
| `ThemeMarketplaceView.tsx` | Marketplace UI (grid, list, tabs, filters) |
| `useThemeMarketplace.ts` | Marketplace state management hook |
| `ThemeCard.ts` | Domain entity for marketplace card display |
| `ThemeDetail.ts` | Domain entity for detail modal |
| `ThemeTypes.ts` | Category constants and filter state types |
| `useStudioViewModel.ts` | `previewTheme()` with per-page override import |
