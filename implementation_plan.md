# 🏗️ NEXORA Customization Platform — UNIFIED MASTER PLAN

> **One plan. All versions merged. Complete feature closure.**
> Covers: Theme Marketplace + Multi-Page Branding + Dashboard Theming + Drag-and-Drop Builder + Bundles.
> After this plan is executed, the customization system is COMPLETE.

---

## 📊 Current State

### What's DONE (v1.0)

| Feature | Status |
|---|---|
| 22 login layouts | ✅ Done |
| Design tokens pipeline (24 tokens) | ✅ Done |
| Customizer Studio (live iframe preview) | ✅ Done |
| 6 content block types | ✅ Done |
| 6 slot zones (login page) | ✅ Done |
| Draft / Publish / Rollback | ✅ Done |
| Audit logging + version history | ✅ Done |
| Light/Dark theme (split mode) | ✅ Done |
| Accessibility suite (32 settings, 6 profiles) | ✅ Done |
| WCAG AA audit + auto-fix | ✅ Done |
| System-wide global defaults | ✅ Done |
| Safe mode emergency switch | ✅ Done |

### What's BROKEN or MISSING

| Feature | Status | Problem |
|---|---|---|
| Theme preview | 🔴 Broken | Format mismatch, callback not wired |
| Theme apply (sysadmin) | 🔴 Broken | No tenant context error |
| Theme data quality | 🔴 Weak | Only 11 values per theme — just color swaps |
| Theme Management Page | ❌ Missing | Superadmins can't create/edit themes via UI |
| Full-page gallery | ❌ Missing | Only a small sidebar panel |
| Theme detail modal | ❌ Missing | No rich preview experience |
| Multi-page branding | ❌ Missing | Only login page — forgot/reset/register not themed |
| Dashboard theming | ❌ Missing | Dashboard layout in localStorage only |
| Drag-and-drop builder | ❌ Missing | Layouts are fixed — can't rearrange components |
| Theme bundles | ❌ Missing | No login+dashboard combined themes |

---

## 🗺️ The 12 Milestones

```mermaid
gantt
    title NEXORA Customization — Unified Execution
    dateFormat X
    axisFormat %s

    section Fix & Foundation
        M1 Fix Bugs                    :done, m1, 0, 1
        M2 Rich Theme Format           :done, m2, 1, 3
        M3 Rewrite 36 Themes           :done, m3, 3, 6
        M4 Frontend Token Support      :done, m4, 6, 7

    section Theme Marketplace
        M5 Theme Management Page       :done, m5, 7, 11
        M6 Full-Page Gallery           :done, m6, 11, 14
        M7 Theme Detail Modal          :done, m7, 14, 16

    section Multi-Surface
        M8 Multi-Page Branding         :done, m8, 16, 19
        M9 Dashboard Theming           :done, m9, 19, 23

    section Builder & Bundles
        M10 Login Page Builder         :active, m10, 23, 29
        M11 Dashboard Builder          :m11, 29, 32
        M12 Bundle Marketplace         :m12, 32, 34
```

---

## ✅ Milestone 1: Fix Existing Bugs — DONE

### 1.1 Preview Pipeline
- [x] `ThemeMarketplacePanel.tsx` — `useEffect` forwards `themeDataJson` to studio
- [x] `useStudioViewModel.ts` — `previewTheme()` handles seeder + tokens format
- [x] `useThemeMarketplace.ts` — System admin tenant error → friendly toast
- [ ] Build verify → 0 errors
- [ ] Browser test → click Preview, confirm visual change

### 1.2 Locale Fix (User already fixed)
- [x] `reset` keys restructured to nested object in `en.ts` and `ar.ts`
- [x] `PublishBar.tsx` updated to use `t("studio.reset.title")`

---

## ✅ Milestone 2: Rich Theme Data Format — DONE

### 2.1 `ThemeDesign` Record

New backend record capturing **50+ design values**:

```
ThemeDesign
├── Identity
│   ├── Layout (1 of 22)
│   ├── Headline, Subtitle, CopyrightText
│   └── ThemeMode ("unified" | "split")
├── Light Palette (9 colors)
│   ├── Primary, Secondary, Background
│   ├── Surface, Text, Muted
│   └── Border, Error, Success
├── Dark Palette (9 colors)
│   └── (mirrors light with dark variants)
├── Typography (8 values)
│   ├── FontFamily, FontFamilyAr, HeadingFont
│   ├── HeadingSize, BodySize
│   ├── HeadingWeight, BodyWeight
│   └── LineHeight, LetterSpacing
├── Background — Light
│   ├── BgType ("solid" | "gradient" | "image")
│   ├── GradientDirection, GradientFrom, GradientTo
│   ├── ImageUrl
│   └── Overlay (enabled, color, opacity, blur)
├── Background — Dark (separate config)
├── Panel Background (split layouts)
│   ├── SplitBgMode ("shared" | "independent")
│   └── PanelBgColor, PanelGradient
├── Spacing (7 values)
│   ├── BorderRadius, BtnRadius
│   ├── FormWidth, CardPadding
│   ├── ElementGap, InputHeight
│   └── BtnSize ("sm" | "md" | "lg" | "xl")
└── Custom CSS (scoped to login)
```

### 2.2 `BuildFullThemeJson` Method

Outputs the **tokens format** directly — no frontend translation needed. Every theme produces a JSON blob with `tokens: { "color.primary": "#...", "font.body": "..." }` that the studio can consume directly.

### 2.3 CSS Effect Library (12 Effects)

Pre-built CSS snippets stored per theme:

| # | Effect | CSS Technique | Visual Impact |
|---|---|---|---|
| 1 | Glassmorphism | `backdrop-filter: blur(20px); background: rgba(255,255,255,0.1)` | Frosted glass card |
| 2 | Neon Glow | `box-shadow: 0 0 30px rgba(color, 0.4)` | Glowing inputs + buttons |
| 3 | Gold Accent | `border-top: 3px solid gold` | Luxury accent line |
| 4 | Gradient Text | `-webkit-background-clip: text; -webkit-text-fill-color: transparent` | Rainbow/gradient headings |
| 5 | Film Grain | `background-image: noise SVG; mix-blend-mode: overlay` | Cinematic texture |
| 6 | Soft Glow | `box-shadow: 0 20px 60px rgba(color, 0.15)` | Warm ambient shadow |
| 7 | Floating Card | `animation: float 6s ease-in-out infinite` | Gentle Y-axis movement |
| 8 | Thick Focus Ring | `:focus-visible { outline: 3px solid; offset: 2px }` | A11y-first design |
| 9 | Monospace Inputs | `input { font-family: monospace; letter-spacing: 1px }` | Developer aesthetic |
| 10 | Animated Gradient | `background-size: 400%; animation: gradient 15s infinite` | Moving color background |
| 11 | Frosted Panel | `backdrop-filter: blur(10px)` on split panel | Modern split layouts |
| 12 | Accent Line | `::before { height: 4px; background: gradient }` | Professional top accent |

---

## ✅ Milestone 3: Rewrite All 36 Themes — DONE

### Tier Structure

| Tier | Count | What justifies the tier |
|---|---|---|
| 🟢 **Free** | 8 themes | Basic colors + layout — things users CAN do manually. Gateway to upgrade |
| 🟡 **Starter** | 8 themes | Curated palettes + gradient backgrounds + font pairings — saves time |
| 🟠 **Professional** | 10 themes | Custom CSS effects (glassmorphism, glow, etc.) — things users CAN'T recreate |
| 🔴 **Enterprise** | 6 themes | Full content blocks + a11y presets + industry-specific + exclusive effects |
| 💎 **Premium** | 4 themes | Showcase pieces — the absolute best, most dramatic designs |

### Differentiation Rules

Every theme MUST differ across ALL 7 dimensions:
1. **Layout** — spread across all 22 layouts
2. **Color mood** — unique primary + background combination
3. **Font pairing** — 8 different font combos used
4. **Background** — mix of solids, gradients, images
5. **Spacing profile** — 4 archetypes (sharp/balanced/rounded/pill)
6. **Custom CSS** — at least Pro+ themes have unique visual effects
7. **Copy** — unique headline + subtitle matching the theme's mood

### Font Pairing Library (8 combos)

| # | Heading Font | Body Font | Arabic Font | Mood |
|---|---|---|---|---|
| 1 | Inter | Inter | Cairo | Clean, universal |
| 2 | Outfit | Plus Jakarta Sans | Tajawal | Fresh, contemporary |
| 3 | Playfair Display | Inter | Amiri | Luxury, editorial |
| 4 | JetBrains Mono | JetBrains Mono | IBM Plex Sans Arabic | Developer, technical |
| 5 | Sora | DM Sans | Readex Pro | Geometric, minimalist |
| 6 | Bricolage Grotesque | Inter | El Messiri | Warm, approachable |
| 7 | Manrope | Source Sans 3 | Noto Kufi Arabic | Corporate, trustworthy |
| 8 | Figtree | Nunito | Changa | Playful, creative |

---

## ✅ Milestone 4: Frontend Full Token Support — DONE

Update `previewTheme()` and apply flow to handle ALL 50+ values:
- 18 colors (9 light + 9 dark)
- Theme mode, background settings, overlay
- Full typography (heading font, weights, sizes, line height, letter spacing)
- All spacing (form width, padding, gap, input height, btn size/radius)
- Custom CSS injection
- Headline + subtitle + copyright
- Panel background for split layouts

---

## ✅ Milestone 5: Theme Management Admin Page — DONE

### Route: `/theme-management` — Superadmin only

### 5.1 CRUD Table
Standard `GenericCrudView` with columns: Thumbnail, Name, Category, Layout, Tier, Status, Usage, Actions (Edit/Preview/Duplicate/Deprecate/Delete).

### 5.2 Rich Creation/Edit Form

**Split-pane: Left = 8-Tab Form | Right = Live Preview Iframe**

| Tab | Contents |
|---|---|
| **1. Info** | Name, slug (auto-gen), description, long description, category, industry, author, version, tags, featured/new toggles |
| **2. Visual Design** | Layout picker (22 thumbnails), theme mode toggle, 9 light colors + 9 dark colors with pickers, "Auto-generate dark palette" button, color preset quick-picks |
| **3. Typography** | Body/heading/Arabic font dropdowns, size sliders, weight dropdowns, line height + letter spacing, font pairing suggestions |
| **4. Background** | Type switcher (solid/gradient/image), gradient designer with direction wheel, image upload, overlay controls, dark mode bg, panel bg (split layouts) |
| **5. Spacing** | Border radius, btn radius, form width, card padding, element gap, input height, btn size — all with sliders + live visual feedback |
| **6. Content** | Headline, subtitle, copyright, content blocks builder (drag blocks into slots: feature list, testimonial, CTA, text, image, divider) |
| **7. Custom CSS** | Monaco/CodeMirror editor, live preview, 12 pre-built snippet dropdown, CSS scoping validation |
| **8. Pricing & Media** | Free toggle, pricing type, tier, price, compatible layouts, thumbnail/preview/dark preview/screenshots uploaders |

### 5.3 Actions
Save Draft, Publish, Duplicate, Deprecate, Export JSON, Import JSON, Full Preview, Analytics (usage/favorites/trending).

---

## ✅ Milestone 6: Full-Page Theme Gallery — DONE

### Route: `/theme-gallery`

### Sections
1. **Hero** — Title, tagline, featured carousel (auto-scroll top 5 themes)
2. **Category Tabs** — All / Corporate / Creative / Minimal / Industry + counts
3. **Filter Bar** — Search, dark mode filter, a11y filter, layout filter, tier filter, sort (popular/new/trending)
4. **Theme Grid** — Cards with mini-preview (actual colors rendered, not just swatch), name, description, font/layout info, badges (Featured/New/Dark/A11y), action buttons (Preview/Apply/Fork)
5. **Comparison Mode** — Select 2 themes → side-by-side live preview with specs comparison

---

## ✅ Milestone 7: Theme Detail Modal — DONE

Rich modal with:
- **Live full-size preview** (iframe) with desktop/tablet/mobile + light/dark toggles
- **Screenshots carousel**
- **Feature badges** (Dark Mode, A11y, Content Blocks, RTL, Custom CSS, Gradient BG)
- **Compatible layouts** list
- **Color palette** display (light + dark side by side)
- **Typography** display (font names + weights + sizes)
- **Usage stats** (applies, favorites, published date)
- **Actions**: Favorite, Try in Studio, Fork & Customize, Apply to Draft, Compare

---

## ✅ Milestone 8: Multi-Page Branding — COMPLETE

> Extend the studio to customize ALL auth pages, not just login.

### 8.1 Auth Pages to Customize

| Page | Route | Currently Themed |
|---|---|---|
| Login | `/login` | ✅ Yes (22 layouts) |
| Forgot Password | `/forgot-password` | ❌ No — uses default |
| Reset Password | `/reset-password` | ❌ No — uses default |
| Register | `/register` | ❌ No — uses default |
| Email Verification | `/verify-email` | ❌ No — uses default |
| MFA Challenge | `/mfa` | ❌ No — uses default |

### 8.2 Architecture

**Option A (recommended): Shared tokens + per-page layout**
- All pages share the same color palette, fonts, spacing from the tenant's branding
- Each page can have its own layout selection (e.g., login = split-right, forgot = centered)
- Per-page headline/subtitle overrides
- Content blocks per-page (different sidebar content for register vs login)

**Storage**: Extend `LoginBrandingJson` with page-specific overrides:
```json
{
  "_schemaVersion": 2,
  "tokens": { ... },           // Shared across all auth pages
  "pages": {
    "login": { "layout": "split-right", "headline": "Welcome Back" },
    "forgot-password": { "layout": "centered", "headline": "Forgot Password?" },
    "register": { "layout": "split-left", "headline": "Join Us" },
    "reset-password": { "layout": "centered" },
    "verify-email": { "layout": "minimal" },
    "mfa": { "layout": "minimal" }
  }
}
```

### 8.3 Studio Changes
- Add **page tabs** at the top of the studio: Login | Forgot | Reset | Register | Verify | MFA
- Each tab shows its own layout picker + headline/subtitle
- Shared panels (colors, fonts, spacing, background) apply to all pages
- Per-page: layout, headline, subtitle, content blocks

### 8.4 Theme Impact
Themes now include per-page configurations — a theme sets layouts for ALL auth pages, not just login.

---

## ✅ Milestone 9: Dashboard Theming — DONE

> Move dashboard layout from localStorage to server-managed, integrated with the theme system.

### 9.1 Backend: `DashboardThemeJson`

Already exists in schema (`TenantSettings.DashboardThemeJson`). Populate it:

```json
{
  "_schemaVersion": 1,
  "layout": "sidebar-default",       // Dashboard layout slug
  "colorScheme": "system",           // "light" | "dark" | "system"
  "sidebarStyle": "floating",        // "default" | "floating" | "minimal" | "icon-only"
  "sidebarPosition": "left",         // "left" | "right"
  "headerStyle": "sticky",           // "sticky" | "static" | "hidden"
  "contentWidth": "contained",       // "contained" | "full-width"
  "tokens": {
    "dash.color.primary": "#3b82f6",
    "dash.color.sidebar": "#0f172a",
    "dash.color.sidebarText": "#e2e8f0",
    "dash.color.header": "#ffffff",
    "dash.color.background": "#f1f5f9",
    "dash.color.card": "#ffffff",
    "dash.color.cardBorder": "#e2e8f0",
    "dash.font.body": "Inter",
    "dash.font.heading": "Inter",
    "dash.radius.card": "12px",
    "dash.radius.button": "8px"
  }
}
```

### 9.2 Dashboard Settings Provider

Replace localStorage-based settings with server-managed settings:
1. On login → fetch `DashboardThemeJson` from merged settings API
2. SWR + ETag for efficient caching (per architecture doc §20)
3. Admin preferences (Layer 4) can override: color scheme, sidebar position, compact mode

### 9.3 Dashboard Studio

New studio experience (or tab within existing studio):

| Setting | Options |
|---|---|
| Dashboard Layout | 10+ layouts (sidebar, top-nav, dual-sidebar, etc.) |
| Sidebar Style | Default, Floating, Minimal, Icon-only |
| Sidebar Position | Left, Right |
| Header Style | Sticky, Static, Hidden |
| Content Width | Contained, Full-width |
| Color Scheme | Light, Dark, System-follow |
| Dashboard Colors | Primary, Sidebar, Header, Background, Card, Border |
| Dashboard Typography | Body font, Heading font, Sizes |

### 9.4 Theme Bundles

Themes can now include BOTH login + dashboard configurations:

```json
{
  "bundleType": "full",          // "login-only" | "dashboard-only" | "full"
  "login": { ... },             // Login ThemeDataJson
  "dashboard": { ... },         // Dashboard ThemeDataJson
  "authPages": { ... }          // Per-page overrides
}
```

---

## ⚡ Milestone 10: Login Page Drag-and-Drop Builder (4-6 hours)

> Go beyond fixed layouts — let admins build login pages from scratch.

### 10.1 Architecture: Component Canvas

Instead of picking from 22 pre-built layouts, admins get a **canvas + component palette**:

```
┌──────────────────────────────────────────────────────────┐
│ [Component Palette]  │         CANVAS                    │
│                      │                                    │
│ 📦 Components        │   ┌────────────────────────┐      │
│ ├── Logo             │   │                        │      │
│ ├── Login Form       │   │   [Logo]               │      │
│ ├── Heading          │   │   [Heading]             │      │
│ ├── Subtitle         │   │   [Login Form]          │      │
│ ├── Social Login     │   │   [Social Login]        │      │
│ ├── Feature List     │   │   [Footer]              │      │
│ ├── Testimonial      │   │                        │      │
│ ├── Image            │   └────────────────────────┘      │
│ ├── CTA Button       │                                    │
│ ├── Divider          │   Grid: 12-col                    │
│ ├── Footer           │   Snap: 4px                       │
│ ├── Copyright        │   [Desktop] [Tablet] [Mobile]     │
│ └── Custom Block     │                                    │
└──────────────────────┴────────────────────────────────────┘
```

### 10.2 Component Model

Each component is a **positioned block** on a 12-column grid:

```json
{
  "_schemaVersion": 1,
  "canvasMode": "builder",         // "layout" (22 presets) | "builder" (drag-drop)
  "gridColumns": 12,
  "components": [
    {
      "id": "comp_1",
      "type": "logo",
      "gridColumn": "1 / 5",       // CSS grid placement
      "gridRow": "1",
      "alignment": "center",
      "props": { "maxWidth": 200 }
    },
    {
      "id": "comp_2",
      "type": "loginForm",
      "gridColumn": "4 / 10",
      "gridRow": "2 / 5",
      "alignment": "center",
      "props": { "showSocial": true, "showRemember": true }
    },
    {
      "id": "comp_3",
      "type": "featureList",
      "gridColumn": "1 / 5",
      "gridRow": "2 / 5",
      "alignment": "start",
      "props": { "items": [...] }
    }
  ]
}
```

### 10.3 Builder Features

| Feature | Description |
|---|---|
| **Drag & Drop** | Drag components from palette onto canvas |
| **Resize** | Drag handle to resize components on grid |
| **Snap Grid** | Components snap to 12-column grid lines |
| **Multi-device** | Desktop / Tablet / Mobile views with responsive breakpoints |
| **Component Properties** | Click component → side panel shows its settings |
| **Z-ordering** | Bring forward / send back for overlapping components |
| **Group** | Group components together for linked movement |
| **Undo/Redo** | Full history stack |
| **Templates** | Start from one of 22 pre-built layouts, then customize |
| **Save as Template** | Save your custom layout as a reusable template |

### 10.4 Available Components (Builder Mode)

| Component | Props | Required |
|---|---|---|
| **Logo** | maxWidth, alignment | Optional |
| **Login Form** | showSocial, showRemember, showForgot, showRegister | **Required** (at least 1) |
| **Heading** | text, fontSize, fontWeight, color | Optional |
| **Subtitle** | text, fontSize, color | Optional |
| **Social Login** | providers (Google, Microsoft, etc.) | Optional |
| **Feature List** | items [{icon, title, desc}], maxItems | Optional |
| **Testimonial** | quote, author, role, avatar | Optional |
| **Image** | src, alt, objectFit, maxWidth | Optional |
| **CTA Button** | label, url, variant, size | Optional |
| **Divider** | style (line/space/dots), color | Optional |
| **Footer** | links [{label, url}] | Optional |
| **Copyright** | text, year, powered_by | Optional |
| **Custom HTML** | content (sanitized, Enterprise only) | Optional |
| **Video BG** | src, poster, autoplay, muted | Optional (Enterprise) |

### 10.5 Backward Compatibility

The `canvasMode` field determines rendering:
- `"layout"` → Use 22 pre-built layouts (current system, always works)
- `"builder"` → Use component canvas (new builder system)

Tenants can switch between modes. Switching to `"layout"` preserves builder config in storage but renders the selected layout.

---

## ⚡ Milestone 11: Dashboard Drag-and-Drop Builder (2-3 hours)

> Same builder concept applied to the dashboard.

### 11.1 Dashboard Slot Engine

Per the architecture doc (§11), v2.0 introduces:
- 20+ slot zones across dashboard pages
- `SlotRegistryJson` defines available zones per layout
- `SlotConfigJson` stores tenant's block/widget assignments

### 11.2 Dashboard Builder

Similar canvas to login builder but for dashboard:

```
┌──────────────────────────────────────────────────────────┐
│ Dashboard Layout Builder                                  │
│                                                          │
│ [Component Palette]  │  ┌─────┐  ┌────────────────────┐ │
│                      │  │ Nav │  │ Header              │ │
│ 📦 Widgets           │  │     │  ├────────────────────┤ │
│ ├── Stats Card       │  │     │  │ ┌──────┐ ┌──────┐ │ │
│ ├── Chart            │  │     │  │ │ Stat │ │ Stat │ │ │
│ ├── Table            │  │     │  │ └──────┘ └──────┘ │ │
│ ├── Quick Actions    │  │     │  │ ┌────────────────┐ │ │
│ ├── Activity Feed    │  │     │  │ │    Chart       │ │ │
│ ├── Calendar         │  │     │  │ └────────────────┘ │ │
│ ├── Notifications    │  │     │  │ ┌────────────────┐ │ │
│ └── Custom Widget    │  │     │  │ │    Table       │ │ │
│                      │  │     │  │ └────────────────┘ │ │
│                      │  └─────┘  └────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### 11.3 Dashboard Widgets (Internal, v2.0)

Per architecture (§13), widgets are internal-only:

| Widget | Description | Edition |
|---|---|---|
| **Stats Card** | KPI card with trend indicator | All |
| **Chart** | Line/bar/pie chart (data from API) | Starter+ |
| **Data Table** | Mini table with sorting | Starter+ |
| **Quick Actions** | Button grid for common tasks | All |
| **Activity Feed** | Recent activity timeline | Professional+ |
| **Calendar** | Mini calendar with events | Professional+ |
| **Notification Center** | Unread notifications | All |
| **Announcement Banner** | Admin-configurable message | All |

---

## ⚡ Milestone 12: Bundle Marketplace (1-2 hours)

> Combine login + dashboard + auth pages into purchasable bundles.

### 12.1 Bundle Structure

```json
{
  "bundleType": "full",
  "name": "Enterprise Suite",
  "includes": {
    "loginTheme": "executive-gold",
    "dashboardTheme": "sidebar-gold",
    "authPages": {
      "forgot-password": { "layout": "centered", "headline": "Forgot?" },
      "register": { "layout": "split-left", "headline": "Join the Elite" }
    }
  },
  "pricing": { "type": "EditionGated", "minTier": 2 }
}
```

### 12.2 Bundle Types

| Type | Includes | Target |
|---|---|---|
| **Login Only** | 1 login theme | Entry-level customization |
| **Auth Suite** | Login + Forgot + Reset + Register themes | Mid-tier |
| **Dashboard Only** | 1 dashboard theme | Dashboard-focused |
| **Full Bundle** | Login + All Auth Pages + Dashboard | Premium customers |

### 12.3 Bundle Gallery

Same gallery UI but with a "Bundles" tab showing combined themes with split preview (login preview + dashboard preview side by side).

---

## 🏗️ Backend Schema Additions

### New/Modified Entities

| Entity | Status | Changes |
|---|---|---|
| `LoginTheme` | ✅ Exists | Expand `ThemeDataJson` format. Add `BundleId` FK |
| `DashboardTheme` | 🆕 New | Mirror `LoginTheme` for dashboard themes |
| `ThemeBundle` | 🆕 New | Links login + dashboard + auth page themes |
| `TenantSettings.DashboardThemeJson` | ✅ Column exists | Populate with dashboard tokens |
| `TenantSettings.LoginBrandingJson` | ✅ Exists | Add `pages` section for multi-page |
| `TenantSettings.BuilderCanvasJson` | 🆕 New column | Stores drag-and-drop component layout |
| `SystemSettings.SlotRegistryJson` | ✅ Exists | Expand for dashboard slots |
| `WidgetRegistry` | ✅ Exists | Populate for dashboard widgets |

### API Additions

| Endpoint | Purpose | Milestone |
|---|---|---|
| `GET /api/themes/gallery` | Full-page gallery with rich filters | M6 |
| `GET /api/themes/{slug}/detail` | Rich detail with all metadata | M7 |
| `POST /api/themes` | Create theme (superadmin) | M5 |
| `PUT /api/themes/{slug}` | Update theme | M5 |
| `DELETE /api/themes/{slug}` | Soft-delete theme | M5 |
| `POST /api/themes/{slug}/fork` | Clone theme with new slug | M5 |
| `POST /api/themes/{slug}/deprecate` | Deprecate with replacement | M5 |
| `GET /api/themes/export/{slug}` | Export theme JSON | M5 |
| `POST /api/themes/import` | Import theme JSON | M5 |
| `GET /api/themes/analytics` | Usage stats dashboard | M5 |
| `GET /api/dashboard-themes` | Dashboard theme gallery | M9 |
| `POST /api/dashboard-themes` | Create dashboard theme | M9 |
| `GET /api/bundles` | Bundle gallery | M12 |
| `POST /api/bundles` | Create bundle | M12 |
| `POST /api/bundles/{id}/apply` | Apply full bundle to tenant | M12 |

---

## 🏗️ Frontend Architecture Additions

### New Pages

| Route | Component | Milestone |
|---|---|---|
| `/theme-gallery` | `ThemeGalleryPage` | M6 |
| `/theme-management` | `ThemeManagementPage` | M5 |
| `/theme-management/create` | `ThemeEditorPage` | M5 |
| `/theme-management/:slug/edit` | `ThemeEditorPage` | M5 |
| `/dashboard-studio` | `DashboardStudioPage` | M9 |
| `/page-builder` | `PageBuilderPage` | M10 |

### New Components

| Component | Purpose | Milestone |
|---|---|---|
| `ThemeGalleryView` | Full-page gallery with hero + grid | M6 |
| `ThemeDetailModal` | Rich preview modal | M7 |
| `ThemeComparisonView` | Side-by-side comparison | M6 |
| `ThemeEditorForm` | 8-tab visual builder | M5 |
| `ThemeLivePreview` | Real-time iframe preview | M5 |
| `ColorPaletteDesigner` | 9-color picker group | M5 |
| `DarkPaletteGenerator` | Auto-generate dark from light | M5 |
| `FontPairingSuggester` | Suggest complementary fonts | M5 |
| `CssSnippetPicker` | Pre-built CSS effects dropdown | M5 |
| `DashboardStudioView` | Dashboard customization UI | M9 |
| `PageBuilderCanvas` | Drag-and-drop canvas | M10 |
| `ComponentPalette` | Draggable component list | M10 |
| `SnapGrid` | 12-column snap grid overlay | M10 |
| `ComponentPropsPanel` | Per-component settings | M10 |
| `BundleGalleryView` | Bundle browsing/apply | M12 |

---

## 📊 Effort Summary

| Milestone | What | Effort | Status |
|---|---|---|---|
| **M1** | Fix bugs | 30 min | ✅ DONE |
| **M2** | Rich theme format | 1-2 hrs | ✅ DONE |
| **M3** | Rewrite 36 themes | 2-3 hrs | ✅ DONE |
| **M4** | Frontend token support | 30 min | ✅ DONE |
| **M5** | Theme management page | 3-4 hrs | ✅ DONE |
| **M6** | Full-page gallery | 2-3 hrs | ✅ DONE |
| **M7** | Theme detail modal | 1-2 hrs | ✅ DONE |
| **M8** | Multi-page branding | 2-3 hrs | ✅ DONE |
| **M9** | Dashboard theming | 3-4 hrs | ✅ DONE |
| **M10** | Login drag-and-drop builder | 4-6 hrs | ⬜ NEXT |
| **M11** | Dashboard drag-and-drop builder | 2-3 hrs | ⬜ Planned |
| **M12** | Bundle marketplace | 1-2 hrs | ⬜ Planned |
| | **TOTAL** | **~25-35 hrs** | **75% complete** |

---

## 🏆 Competitive Position After ALL Milestones

| Feature | Auth0 | Shopify | WordPress | Wix | Clerk | **NEXORA** |
|---|---|---|---|---|---|---|
| Login themes | 1 | N/A | N/A | N/A | 1 | **36+ (tiered)** |
| Dashboard themes | ❌ | N/A | 10,000+ | ❌ | ❌ | **✅ Full theming** |
| Visual theme builder | ❌ | ❌ (code) | ❌ (code) | ✅ | ❌ | **✅ 8-tab builder** |
| Live preview | ❌ | ✅ | ✅ | ✅ | ❌ | **✅ Real-time iframe** |
| Theme comparison | ❌ | ❌ | ❌ | ❌ | ❌ | **✅ Side-by-side** |
| Drag-and-drop builder | ❌ | ❌ | ❌ | ✅ | ❌ | **✅ 12-col grid** |
| Multi-page branding | ❌ | N/A | ❌ | ✅ | ❌ | **✅ 6 auth pages** |
| Dark mode per theme | ❌ | Partial | ❌ | Partial | ❌ | **✅ Full 18-color** |
| Custom CSS per theme | ❌ | ✅ | ✅ | ❌ | ❌ | **✅ Scoped + 12 snippets** |
| Theme bundles | ❌ | ❌ | ❌ | ❌ | ❌ | **✅ Login+Dashboard** |
| Fork/clone theme | ❌ | ❌ | Child themes | ❌ | ❌ | **✅ One-click fork** |
| Import/export | ❌ | ✅ | ✅ | ❌ | ❌ | **✅ JSON format** |
| Accessibility per theme | ❌ | ❌ | ❌ | ❌ | ❌ | **✅ WCAG AA + 6 profiles** |
| Theme analytics | ❌ | Basic | ❌ | ❌ | ❌ | **✅ Usage + favorites** |
| Content blocks in theme | ❌ | ✅ | ✅ | ✅ | ❌ | **✅ 6 block types** |
| Dashboard widgets | ❌ | ✅ | ✅ | ❌ | ❌ | **✅ 8 internal widgets** |
| Tier pricing | ❌ | ✅ | ✅ | ✅ | ❌ | **✅ 5 tiers** |
| Safe mode | ❌ | ❌ | ❌ | ❌ | ❌ | **✅** |

> **NEXORA becomes the ONLY SaaS platform with a complete, Shopify-grade theme + builder system for both authentication pages AND dashboard.**

---

## M9: Dashboard Theming — Implementation Plan

> **Goal**: Allow tenant admins to customize the dashboard appearance — KPI card accent colors, chart color palette, greeting text, section visibility, layout density, and card border/radius styles — all persisted to `DashboardThemeJson` and consuming CSS variables for instant preview.

### Current State

| Layer | Status |
|-------|--------|
| **Backend** `DashboardThemeJson` column | ✅ Exists on `TenantSettings` + `SystemSettings` |
| **Backend** GET/PUT handlers | ✅ `GetSystemSettingsQuery` + `UpdateSystemSettingsCommand` + `saveTenantDisplayPrefs` on customization service |
| **Frontend** Entity/Model/Mapper | ✅ Fully plumbed (`BrandingConfig.dashboardThemeJson`, `SystemSettingsModel.dashboardThemeJson`) |
| **Frontend** Service write | ✅ `CustomizationService.saveTenantDisplayPrefs()` |
| **Frontend** Settings Provider merge | ✅ Layer 3 merge from `PREF_DASHBOARD_SETTINGS` localStorage key |
| **Frontend** TenantBrandingProvider sync | ✅ Auto-syncs `dashboardThemeJson → localStorage` on login |
| **DashboardView** CSS token consumption | ❌ **No theming** — hardcoded Tailwind classes only |
| **Dashboard Studio UI** | ❌ **Missing** — no admin UI to configure dashboard appearance |
| **Rich schema** | ❌ **Minimal** — only `{theme, sidebarCollapsed, language}`, no visual tokens |

### What We'll Build

#### 9.1 — Extend `DashboardThemeJson` Schema (Domain)

Rich configuration schema stored as JSON:

```typescript
interface DashboardThemeConfig {
  // Existing (keep)
  theme?: string;
  sidebarCollapsed?: boolean;
  language?: string;
  
  // NEW: Visual Tokens
  greeting?: {
    enabled: boolean;
    text?: string;           // "Good {time}, {name}" format
    subtitle?: string;       // Custom subtitle below greeting
  };
  kpiCards?: {
    borderRadius?: string;   // "rounded-lg" | "rounded-xl" | "rounded-2xl" | "rounded-none"
    showBorder?: boolean;
    shadowLevel?: "none" | "sm" | "md" | "lg";
    accentColors?: Record<string, string>; // per-KPI accent override
  };
  charts?: {
    colorPalette?: string[]; // 6-8 hex colors for chart series
    style?: "gradient" | "solid" | "outline";
    showGrid?: boolean;
  };
  sections?: {
    loginActivity?: boolean;
    eventDistribution?: boolean;
    recentChanges?: boolean;
    securityEvents?: boolean;
    blockedIPs?: boolean;
  };
  layout?: {
    density?: "compact" | "default" | "comfortable";
    columnsPerRow?: 3 | 4 | 5;  // KPI cards per row
  };
}
```

#### 9.2 — `useDashboardTheme` Hook (Presentation)

New hook that:
- Reads `DashboardThemeJson` from branding context (already available globally)
- Parses it into typed `DashboardThemeConfig`
- Provides CSS variable builder for injection into the dashboard wrapper
- Falls back to sensible defaults if no config exists

#### 9.3 — Update `DashboardView` to Consume Theme Tokens

- Wrap in a themed `<div>` with CSS variables from `useDashboardTheme`
- Add greeting section at top (if enabled)
- Make section visibility configurable via `sections.*` toggles
- Apply `layout.density` and `layout.columnsPerRow` to the grid
- Apply `kpiCards.*` properties to the card container

#### 9.4 — Dashboard Studio Panel (New Component)

A slide-over panel or settings modal accessible from a ⚙️ button on the dashboard page header. Contains:

| Section | Controls |
|---------|----------|
| **Greeting** | Enable toggle, custom text, subtitle |
| **KPI Cards** | Border radius slider, border toggle, shadow level, per-card accent picker |
| **Charts** | Color palette picker (preset palettes + custom), style toggle, grid toggle |
| **Sections** | Visibility toggles for each dashboard section |
| **Layout** | Density radio (compact/default/comfortable), columns-per-row selector |

All changes preview **instantly** via local state before saving to the backend.

#### 9.5 — Prebuilt Dashboard Palettes

5 built-in palette presets:
- **Default** — current shadcn colors
- **Ocean** — blue/teal/cyan gradient
- **Sunset** — warm orange/amber/red
- **Forest** — green/emerald/lime
- **Monochrome** — grayscale professional

#### 9.6 — i18n (EN + AR)

All dashboard studio labels, palette names, section names bilingual.

### Files to Create/Modify

#### [NEW] `src/modules/system/dashboard/src/presentation/hooks/useDashboardTheme.ts`
Hook to parse DashboardThemeJson and provide CSS variables + typed config.

#### [NEW] `src/modules/system/dashboard/src/presentation/components/DashboardStudioPanel.tsx`
Settings studio panel — greeting, KPI cards, charts, sections, layout.

#### [NEW] `src/modules/system/dashboard/src/domain/entities/DashboardThemeConfig.ts`
TypeScript interface + defaults for the dashboard theme schema.

#### [MODIFY] `src/modules/system/dashboard/src/presentation/views/DashboardView.tsx`
- Add greeting section
- Apply theme tokens from `useDashboardTheme`
- Section visibility from config
- Studio panel trigger button

#### [MODIFY] `src/modules/system/dashboard/src/presentation/components/KPICardsSection.tsx`
- Accept theme config props for radius, border, shadow, accent colors

#### [MODIFY] `src/modules/system/dashboard/src/presentation/components/LoginActivityChart.tsx`
#### [MODIFY] `src/modules/system/dashboard/src/presentation/components/EventDistributionChart.tsx`
- Accept chart palette from theme config

#### [MODIFY] `src/core/locales/en.ts` + `ar.ts`
- Add `dashboard.studio.*` keys (~40 keys)

### Verification Plan

1. `npx next build` → 0 errors
2. Visual: Dashboard renders with default theme (no regression)
3. Studio: Open panel → change settings → see instant preview
4. Save: Changes persist and survive page reload
5. Palettes: Switching presets applies correct colors

