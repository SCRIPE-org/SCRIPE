# Phase 4: Ultimate Studio Pro — The Greatest Auth Customizer Ever Built

> **Vision**: Combine the best of Auth0's Universal Login, Clerk's Appearance API, Webflow's Template Marketplace, and Figma's Design System — into a single, unified studio that no enterprise platform has ever achieved.

---

## 🔍 Deep Research Findings

### What Actually Exists in Our Codebase

| Resource | Status | Path |
|---|---|---|
| **Auth pages (routes)** | ✅ login, forgot-password, reset-password, sso, authorize | `src/app/(auth)/` |
| **Auth pages (MISSING)** | ❌ register, verify-email, mfa — **DO NOT EXIST** | No routes, no views |
| **ImageUploadField** | ✅ Complete with backend upload, drag-drop, URL tab, preview | `@core/ui/image-upload-field.tsx` |
| **Upload API endpoint** | ✅ `API_ENDPOINTS.UPLOADS.IMAGE` → `POST /api/v1/uploads/image` | `api-endpoints.ts:406` |
| **LoginPreviewShell** | ✅ 900 lines, all 22 layouts + canvas builder | `LoginPreviewShell.tsx` |
| **DemoBundles** | ❌ Outputs `--login-*` CSS vars, mismatch with `StudioDraftProps` | `DemoBundles.ts` |
| **Studio locale keys** | ❌ ZERO `studio.*` keys in EN or AR locale files | `en.ts`, `ar.ts` |
| **Dashboard panel** | ❌ Uses local `useState`, never persisted to draft | `StudioSidebar.tsx:77` |
| **Save Template** | ❌ Dialog exists but submit handler doesn't call storage service | `BuilderPanel.tsx` |
| **Auth page tabs** | ❌ iframe src is always `/studio-preview`, never changes | `StudioPreview.tsx:70` |

### Competitive Advantage Analysis

| Feature | Auth0 | Clerk | Okta | Webflow | **NEXORA Studio Pro** |
|---|---|---|---|---|---|
| Visual theme editor | ✅ Limited | ✅ Variables | ✅ Basic | N/A | ✅ **Full visual studio** |
| Drag-and-drop builder | ❌ | ❌ | ❌ | ✅ | ✅ **Free-form default + grid fallback** |
| Template marketplace | ❌ | ✅ Themes only | ❌ | ✅ Full | ✅ **Complete experiences** |
| Per-page customization | ❌ | ❌ | ❌ | N/A | ✅ **Per auth-page overrides** |
| 22+ layout variants | ❌ | ❌ | ❌ | ✅ Sections | ✅ **22 built-in + builder** |
| WYSIWYG preview | ✅ Basic | ❌ | ❌ | ✅ | ✅ **Live iframe preview** |
| Accessibility controls | ❌ | ❌ | ❌ | ❌ | ✅ **30+ a11y settings** |
| Content blocks/slots | ❌ | ❌ | ❌ | ✅ | ✅ **6 slots + 21 block types** |
| Image upload integration | ✅ Logo only | ✅ Logo only | ✅ Logo | ✅ Full | ✅ **Full (existing backend)** |
| Export/import templates | ❌ | ❌ | ❌ | ✅ | ✅ **JSON export/import** |
| Dark/light mode preview | ✅ | ✅ | ❌ | ❌ | ✅ **Split mode palette** |
| Bi-directional (RTL/LTR) | ❌ | ❌ | ❌ | ❌ | ✅ **Full Arabic support** |

---

## Architecture Decisions (LOCKED IN)

> [!NOTE]
> These decisions are finalized based on user review. No further discussion needed.

### ✅ Decision 1: Remove Phantom Auth Pages
`StudioDraft.ts` defines 6 auth pages but only 3 have actual route implementations:
- ✅ `login` — Real page, real route
- ✅ `forgot-password` — Real page, real route  
- ✅ `reset-password` — Real page, real route
- ❌ `register` — **REMOVE** (no route, no view exists)
- ❌ `verify-email` — **REMOVE** (no route, no view exists)
- ❌ `mfa` — **REMOVE** (no route, no view exists)

The `AUTH_PAGES` constant and `AuthPageId` type will be trimmed to only the 3 real pages. The type union stays extensible for future additions.

### ✅ Decision 2: Free-Form Canvas as Default
The builder canvas will default to **free-form (absolute positioning)** mode. Grid mode remains available as a fallback toggle for users who want aligned placement. New components dropped onto the canvas will use `x`/`y` pixel coordinates, not grid cells. This makes NEXORA the most powerful auth page builder in the world — no competitor offers free-form absolute positioning for auth pages.

---

## 10 Work Packages

### WP-1: Experience Gallery (Complete Marketplace Rewrite) 🔴 P0

> The current marketplace outputs `--login-*` CSS variables that our token system doesn't read. The concept itself is wrong — it's a basic color picker pretending to be a marketplace.

#### Root Cause (Confirmed in Code)

[DemoBundles.ts L40-72](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/data/demo/DemoBundles.ts#L40-L72): `makeLoginTheme()` outputs:
```json
{
  "tokens": {
    "--login-bg": "#f8fafc",        // ← CSS var format
    "--login-primary": "#2563eb",   // ← CSS var format
  }
}
```

But `useStudioViewModel.ts`'s `previewTheme()` reads `StudioDraftProps` format and `buildDraftJson()` outputs:
```json
{
  "primaryColor": "#2563eb",   // ← StudioDraftProps field names
  "bgColor": "#f8fafc",
}
```

**The two formats are completely incompatible.** Themes apply but nothing visually changes because the preview doesn't recognize the token keys.

#### The Fix: Complete Data Format Rewrite

##### [REWRITE] [DemoBundles.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/data/demo/DemoBundles.ts)

Each experience bundle will now contain a **`Partial<StudioDraftProps>`** — the exact same format the draft state uses. When a theme is applied, it's a simple `batchUpdateDraft(theme.draftSnapshot)`. Zero format conversion needed.

Each of the 12+ bundles will include:
- **Complete color palette** (light + dark, 9 colors each = 18 color values)
- **Typography** (heading font, body font, heading size/weight, body size/weight, line height)
- **Layout** selection (one of the 22 layouts)
- **Spacing** (border radius, form width, card padding, element gap, input height, button radius)
- **Background** configuration (solid/gradient type, gradient direction, colors)
- **Headline and subtitle** content
- **Content blocks** for sidebar slots (feature lists, testimonials)
- **Per-page overrides** (forgot-password uses centered, reset-password uses minimal, etc.)

Experience categories (10 bundles minimum):
1. **Corporate Elite** — Split-right, blue palette, Inter font, clean enterprise
2. **Dark Luxe** — Overlay layout, dark theme, purple accents, premium feel
3. **Healthcare Plus** — Centered, teal palette, calming, HIPAA-grade trust
4. **FinTech Secure** — Split-left, navy/gold, monospace heading, bank-grade
5. **Creative Studio** — Glass-morphism, vibrant gradient, playful fonts
6. **Government Portal** — Dual-panel, formal, high-contrast, accessibility-first
7. **Startup Launch** — Gradient-wave, bold colors, modern fonts, energetic
8. **Education Hub** — Stacked layout, warm greens, friendly, student-focused
9. **Minimal Zen** — Minimal layout, monochrome, zero distractions
10. **Night Owl** — Immersive, full dark mode, dev-friendly, code aesthetic
11. **Sunset Warm** — Magazine layout, warm amber/orange, welcoming
12. **Arctic Frost** — Floating card, icy blues, crisp whites, Nordic aesthetics

##### [REWRITE] [ThemeMarketplacePanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/ThemeMarketplacePanel.tsx)

Complete UI overhaul with:

1. **Featured Hero Section** — 2-3 featured experiences with large color swatch previews
2. **Category Filter Pills** — Horizontal scroll: All, Enterprise, Healthcare, FinTech, Creative, Government, Startup, Education, Minimal, Dark
3. **Experience Grid** — Each card shows:
   - Color palette swatch (5 key colors as dots)
   - Layout icon + name
   - Bundle type badge (login-only / full-bundle)
   - Font preview text
   - "Preview" button (temporarily applies to iframe)
   - "Apply" button (commits to draft)
4. **Detail Modal** — When clicking a card:
   - Full color palette visualization
   - Typography sample
   - What's included checklist (✓ Colors, ✓ Fonts, ✓ Layout, ✓ Content, etc.)
   - **Selective apply**: "Apply Everything" / "Colors Only" / "Layout Only" / "Typography Only" / "Content Only"
5. **Currently applied indicator** — Shows which experience is active

The panel will receive `batchUpdateDraft` from the sidebar so it can directly apply `Partial<StudioDraftProps>`.

##### [MODIFY] [StudioSidebar.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/StudioSidebar.tsx)

Pass `batchUpdateDraft` to `ThemeMarketplacePanel` so it can directly set draft state.

##### [MODIFY] [useThemeMarketplace.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/hooks/useThemeMarketplace.ts)

- Add `selectiveApply` method: accepts layer filter (colors, fonts, layout, content, spacing)
- Preview mode: temporarily applies tokens without committing (undo on exit)

---

### WP-2: Image Upload Integration 🔴 P0

> We already have `ImageUploadField` at `@core/ui/image-upload-field.tsx` with full upload → backend → URL flow. We just need to use it instead of raw `<Input>` elements!

#### What Changes

##### [MODIFY] [BrandingPanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/BrandingPanel.tsx)
- Replace `<Input value={draft.logoUrl}>` with `<ImageUploadField value={draft.logoUrl} onChange={(url) => updateDraft('logoUrl', url)} label="Logo" />`
- Replace `<Input value={draft.faviconUrl}>` with `<ImageUploadField value={draft.faviconUrl} onChange={(url) => updateDraft('faviconUrl', url)} label="Favicon" />`

##### [MODIFY] [BuilderPropsPanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/BuilderPropsPanel.tsx)
- For `logo` and `image` component types: replace URL `<Input>` with `<ImageUploadField>`
- For `videoBg`: add `<ImageUploadField>` for poster image URL

##### [MODIFY] [StylePanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/StylePanel.tsx)
- For background image URL fields (`bgImageUrl`, `darkBgImageUrl`, `panelBgImageUrl`, `darkPanelBgImageUrl`): replace raw `<Input>` with `<ImageUploadField>`

This is a **quick win** — the component already handles everything (upload, preview, drag-drop, URL paste, validation, error display). We just import and use it.

---

### WP-3: Free-Form WYSIWYG Canvas 🔴 P0 (DEFAULT MODE)

> Transform the builder from rigid grid-swap to a true free-form canvas. **Free-form is the DEFAULT mode** — the most powerful builder in the enterprise SaaS world.

#### What Changes

##### [MODIFY] [CanvasComponent.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/domain/entities/CanvasComponent.ts)
Add position model alongside existing grid:
```typescript
positionMode: 'grid' | 'absolute';  // Default: 'absolute' (free-form)
x: number;        // Pixel X position (absolute mode)
y: number;        // Pixel Y position (absolute mode)  
width: number;    // Pixel width
height: number;   // Pixel height
locked: boolean;  // Prevent drag/resize
zIndex: number;   // Layer order
```
- **Default `positionMode` = `'absolute'`** (free-form is default)
- Add `minWidth`, `minHeight` per component type in the catalog
- Keep grid fields for backward compatibility (grid mode available via toggle)

##### [MODIFY] [BuilderCanvas.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/BuilderCanvas.tsx)
- **Default: free-form mode** — components are `position: absolute` in a `position: relative` container
- Grid mode toggle available as fallback
- Snap grid overlay (8px grid lines, toggleable, on by default)
- Overlap detection: red glow border + warning icon when two bounding boxes intersect
- Zoom controls: 50% / 75% / 100% / 125% / 150%
- Canvas auto-height expansion when components are placed near bottom edge
- Alignment guides: dotted lines appear when component edges align with other components

##### [MODIFY] [DraggableCanvasItem.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/DraggableCanvasItem.tsx)
- In absolute mode: 8 resize handles (4 corners + 4 edges)
- Renders WYSIWYG preview inside (via CanvasComponentPreview from WP-10)
- Show lock icon when locked
- Selection: blue dotted border + resize handles appear

##### [MODIFY] [useBuilderStore.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/viewmodels/useBuilderStore.ts)
- `positionMode` state — **initialized to `'absolute'` (free-form default)**
- `resizeComponent(id, width, height)` action
- `lockComponent(id)` / `unlockComponent(id)` toggles
- `getOverlaps()`: returns overlapping component ID pairs
- `moveComponent` accepts x/y (default) or grid coords in grid mode
- `bringForward(id)` / `sendBack(id)` for z-index management

##### [MODIFY] [useBuilderDnd.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/hooks/useBuilderDnd.ts)
- On palette → canvas drop: use drop coordinates in absolute mode
- Snap to 8px grid when enabled

---

### WP-4: Complete Localization 🔴 P0

> **ZERO** `studio.*` keys exist. Every label shows raw keys.

##### [MODIFY] EN locale file (~120+ keys)
##### [MODIFY] AR locale file (~120+ keys)

| Category | Count | Examples |
|---|---|---|
| `studio.tab.*` | 11 | layout, builder, branding, appearance, typography, spacing, blocks, dashboard, advanced, accessibility, themes |
| `studio.page.*` | 3 | login, forgotPassword, resetPassword (phantom pages removed) |
| `studio.layout.*` | 44 | 22 layout names + 22 descriptions |
| `studio.builder.comp.*` | 28 | 14 component names + 14 descriptions |
| `studio.builder.group.*` | 4 | Core, Content, Media, Structure |
| `studio.builder.*` | 10 | palette, canvas, save, load, gridMode, freeMode |
| `studio.block.*` | 21 | All block type labels |
| `studio.slot.*` | 12 | Slot labels + descriptions |
| `studio.preset.*` | 6 | Color preset names |
| `studio.marketplace.*` | 15 | Browse, featured, apply, preview, category, applyFull, colorsOnly, etc. |
| `studio.dashboard.*` | 8 | Layout, color, theme, language, sidebar |
| `studio.bundles.*` | 10 | Bundle type labels, layer labels |
| `studio.actions.*` | 8 | publish, saveDraft, discard, reset, undo, redo |
| `studio.a11y.*` | 10 | Accessibility section headers |
| `studio.props.*` | 8 | Position, size, lock, reset, zIndex |

---

### WP-5: Auth Page Tab ↔ Preview Sync 🔴 P0

#### Root Cause
1. `StudioDraft.ts:AUTH_PAGES` lists 6 pages but only 3 exist as routes
2. `StudioPreview.tsx:70` always loads `/studio-preview` — never changes URL
3. `LoginPreviewShell.tsx:139` reads `activeAuthPage` from postMessage but there's only ONE form (the login form) — no forgot-password or reset-password form variants

#### What Changes

##### [MODIFY] [StudioDraft.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/domain/entities/StudioDraft.ts)
- **Remove** register, verify-email, mfa from `AUTH_PAGES` array entirely
- Trim `AuthPageId` type to: `"login" | "forgot-password" | "reset-password"`
- Keep the type union extensible for future pages

##### [MODIFY] [StudioPreview.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/StudioPreview.tsx)
- Accept `activeAuthPage` prop
- Append `?page=<pageId>` to iframe src when page changes
- When `activeAuthPage` changes, update iframe URL to trigger preview refresh

##### [MODIFY] [LoginPreviewShell.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/LoginPreviewShell.tsx)
- Read `page` query param from URL
- Render different mock form based on active page:
  - `login`: Username + Password + Login button + SSO (current)
  - `forgot-password`: Email input + "Send Reset Link" button + "Back to Login" link
  - `reset-password`: New Password + Confirm Password + "Reset Password" button
- Each form uses the same CSS token system, so all style customizations apply

##### [MODIFY] [CustomizerStudioView.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/views/CustomizerStudioView.tsx)
- Pass `activeAuthPage` to `StudioPreview`

---

### WP-6: Template System Overhaul 🟠 P1

> Templates should be **complete state snapshots** — not just builder components.

##### [MODIFY] [SavedTemplate.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/domain/entities/SavedTemplate.ts)
Expand to capture complete studio state:
```typescript
export interface SavedTemplate {
  id: string;
  name: string;
  description: string;
  // Builder canvas
  components: CanvasComponent[];
  gridRows: number;
  background: CanvasBackground;
  // Design tokens snapshot
  designSnapshot: Partial<StudioDraftProps>;
  // Content blocks
  slotConfig?: SlotConfig;
  // Page overrides
  pageOverrides?: AuthPageOverrides;
  // Metadata
  createdAt: string;
  thumbnailColors: string[];  // Top 5 colors for mini preview
}
```

##### [MODIFY] [TemplateStorageService.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/data/services/TemplateStorageService.ts)
- `save(template)`: capture full draft + builder state
- `load(id)`: restore via `batchUpdateDraft(template.designSnapshot)` + load builder components
- `exportJson(id)`: download template as `.nexora-template.json` file
- `importJson(file)`: import from JSON file, add to localStorage
- `delete(id)`: remove from localStorage

##### [MODIFY] [BuilderPanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/BuilderPanel.tsx)
- "Save Template" → name/description dialog → `TemplateStorageService.add()` → success toast
- "Load Template" → dropdown with saved templates + color preview → confirmation dialog → apply
- "Export" → download JSON file
- "Import" → file picker → validate → add to list
- Validate template name (non-empty, max 50 chars) before saving

---

### WP-7: Block Rendering in Preview 🟡 P2

#### Root Cause
Blocks are added to `slotConfig` correctly. `slotConfigJson` IS sent via postMessage. `LoginPreviewShell.tsx` already renders `<SlotRenderer>` in all layouts. The issue is that `SlotRenderer` re-renders when the prop changes — we need to verify this works correctly.

##### [VERIFY] [LoginPreviewShell.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/LoginPreviewShell.tsx)
- Confirm `slotConfig` from `useLoginBrandingTokens` updates when `slotConfigJson` changes
- Confirm `SlotRenderer` receives updated `slotConfig` prop
- If the issue is that `useLoginBrandingTokens` doesn't parse `slotConfigJson` correctly, fix the parsing

##### [VERIFY/MODIFY] SlotRenderer component
- Ensure it re-renders when `slotConfig` changes (not memoized incorrectly)
- Ensure all 21 block types have renderers

---

### WP-8: Dashboard Panel → Draft State 🟡 P2

#### Root Cause
[StudioSidebar.tsx L77](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/StudioSidebar.tsx#L77):
```typescript
const [dashboardSettings, setDashboardSettings] = useState<DashboardThemeSettings>(DEFAULT_DASHBOARD_SETTINGS);
```
This is a **local useState** — completely disconnected from draft persistence!

##### [MODIFY] [StudioDraft.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/domain/entities/StudioDraft.ts)
- Add `dashboardSettings: DashboardThemeSettings` to `StudioDraftProps`
- Add sensible defaults in `DEFAULT_DRAFT`

##### [MODIFY] [StudioSidebar.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/StudioSidebar.tsx)
- Remove local `dashboardSettings` state (L77-80)
- Wire `DashboardPanel` to `draft.dashboardSettings` via `updateDraft('dashboardSettings', ...)`

##### [MODIFY] [useStudioViewModel.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/viewmodels/useStudioViewModel.ts)
- Include `dashboardSettings` in `buildDraftJson()` output

---

### WP-9: Builder Props Panel Controls 🟡 P2

##### [MODIFY] [BuilderPropsPanel.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/BuilderPropsPanel.tsx)

Enhanced controls for ALL component types:
- **Position section**: X, Y inputs (default, since free-form is default) or Grid Column / Grid Row in grid mode
- **Size section**: Width, Height inputs with min/max constraints
- **Lock toggle**: Prevent drag/resize
- **Z-Index**: Bring Forward / Send Back buttons
- **Reset**: "Reset to default size" button

For image components (`logo`, `image`, `videoBg`):
- Replace all raw `<Input>` URLs with `<ImageUploadField>` (from `@core/ui/image-upload-field`)
- Object fit dropdown: Cover, Contain, Fill, None
- Alt text input

For text components (`heading`, `subtitle`):
- Font size slider
- Font weight dropdown  
- Color picker
- Text alignment

---

### WP-10: WYSIWYG Component Previews 🟡 P2

##### [NEW] [CanvasComponentPreview.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/modules/system/customization/src/presentation/components/builder/CanvasComponentPreview.tsx)

Switch-case renderer for each component type:

| Component | Renders |
|---|---|
| `logo` | `<img src={draft.logoUrl}>` or styled placeholder |
| `loginForm` | Mini form wireframe (2 inputs + button) with draft colors |
| `heading` | `<h2>` with configured text, font, size, weight |
| `subtitle` | `<p>` with configured text |
| `socialLogin` | Row of social provider button shells |
| `featureList` | Vertical list with icons + titles |
| `testimonial` | Quote card with avatar + text |
| `image` | `<img>` or dashed "Click to add" placeholder |
| `ctaButton` | Styled `<button>` with draft.primaryColor |
| `divider` | `<hr>` styled per props |
| `footer` | Footer links row |
| `copyright` | Copyright text |
| `customHtml` | Code icon + "Custom HTML" label |
| `videoBg` | Play icon overlay |

Each renderer reads from both `component.props` and `draft` state for colors/fonts, ensuring consistency.

---

## Execution Order

```mermaid
graph TD
    A[WP-4: Localization<br/>120+ keys EN+AR] --> E[WP-1: Experience Gallery<br/>Marketplace rewrite]
    B[WP-5: Auth Page Sync<br/>Fix 3 real pages] --> E
    C[WP-2: Image Upload<br/>Use ImageUploadField] --> E
    D[WP-8: Dashboard Wire<br/>Fix useState leak] --> E
    E --> F[WP-3: Free-form Canvas<br/>Absolute positioning]
    E --> G[WP-6: Template System<br/>Complete snapshots]
    F --> H[WP-10: WYSIWYG Previews<br/>Component renderers]
    F --> I[WP-9: Props Panel<br/>Position/size/lock]
    G --> J[WP-7: Block Rendering<br/>Verify slot pipeline]
```

| Phase | Packages | Est. Size |
|---|---|---|
| **4a** (Quick Fixes) | WP-4 (Locale), WP-5 (Auth Sync + remove phantoms), WP-2 (Images), WP-8 (Dashboard) | Medium |
| **4b** (Core Rewrite) | WP-1 (Experience Gallery) | Large |
| **4c** (Builder — Free-form Default) | WP-3 (Free-form canvas, default mode), WP-9 (Props), WP-10 (WYSIWYG) | XL |
| **4d** (Polish) | WP-6 (Templates), WP-7 (Blocks) | Medium |
| **4e** (E2E Testing) | Mandatory 38-scenario browser testing, fix any failures | Medium |

---

## Mandatory E2E Browser Testing Phase

> [!CAUTION]
> After ALL work packages are complete, I will run comprehensive browser testing via browser subagent covering every scenario below. Any issues found will be fixed immediately.

### Test Matrix

| # | Test Scenario | Steps | Expected |
|---|---|---|---|
| 1 | **Tab navigation** | Click each of the 11 sidebar tabs | Panel content changes, labels show translated text |
| 2 | **Auth page tabs** | Switch Login → Forgot Password → Reset Password | Preview iframe changes form type |
| 3 | **Layout selection** | Select each of the 22 layouts | Preview updates to show selected layout |
| 4 | **Branding - Logo upload** | Upload an image via ImageUploadField | Logo appears in branding preview |
| 5 | **Branding - Favicon upload** | Upload favicon | Favicon field shows preview |
| 6 | **Experience Gallery - Browse** | Open Themes tab, browse gallery | See experience cards with color swatches |
| 7 | **Experience Gallery - Apply** | Click "Apply" on an experience | Preview iframe updates colors, fonts, layout |
| 8 | **Experience Gallery - Selective** | Apply "Colors Only" | Only colors change, layout stays |
| 9 | **Color changes** | Change primary color in Appearance tab | Preview updates primary color live |
| 10 | **Typography changes** | Change font family and size | Preview updates typography live |
| 11 | **Spacing changes** | Change border radius, form width | Preview updates spacing live |
| 12 | **Background - Solid** | Set solid background color | Preview background changes |
| 13 | **Background - Gradient** | Set gradient background | Preview shows gradient |
| 14 | **Background - Image** | Upload background image | Preview shows background image |
| 15 | **Builder - Palette drag** | Drag a component from palette to canvas | Component appears on canvas |
| 16 | **Builder - Reorder** | Drag component to new position | Component moves |
| 17 | **Builder - Delete** | Click delete on a canvas component | Component removed |
| 18 | **Builder - Props** | Select component, edit properties | Properties update |
| 19 | **Builder - WYSIWYG** | Add logo, heading, form components | Canvas shows visual previews |
| 20 | **Builder - Free-form (default)** | Drop component onto canvas | Component placed at exact pixel coordinates (free-form is default) |
| 21 | **Builder - Resize** | Drag resize handle on a component | Component changes size |
| 22 | **Builder - Overlap** | Overlap two components | Red warning indicator appears |
| 22b | **Builder - Grid fallback** | Toggle to grid mode | Components snap to grid cells |
| 23 | **Template - Save** | Click "Save Template", enter name | Toast confirms save, template in list |
| 24 | **Template - Load** | Select a saved template | All state restored |
| 25 | **Template - Export** | Click export | JSON file downloads |
| 26 | **Blocks - Add** | Add a text block to a slot | Block appears in slot list |
| 27 | **Blocks - Preview** | Add block, check preview | Block renders in preview iframe |
| 28 | **Dashboard panel** | Change dashboard settings | Settings persist in draft state |
| 29 | **Accessibility** | Toggle a11y settings | Preview reflects changes |
| 30 | **Advanced - Custom CSS** | Add custom CSS rule | Preview applies CSS |
| 31 | **Device preview** | Switch Desktop → Tablet → Mobile | iframe resizes correctly |
| 32 | **Dark/Light theme** | Toggle theme in preview | Preview switches theme |
| 33 | **RTL/LTR** | Switch language to Arabic | Preview switches to RTL |
| 34 | **Publish** | Click Publish button | API call succeeds (or shows error gracefully) |
| 35 | **Save Draft** | Click Save Draft | Auto-save toast confirms |
| 36 | **Discard** | Click Discard | Confirmation dialog → draft resets |
| 37 | **Locale - English** | Check all panels in English | No raw keys visible |
| 38 | **Locale - Arabic** | Switch to Arabic, check all panels | No raw keys, all RTL correct |

Any test failures will result in immediate hotfixes before considering Phase 4 complete.

---

## ✅ All Decisions Finalized

All open questions have been answered by the user:
- **Auth pages**: ✅ Remove register/verify-email/mfa entirely (no Coming Soon badges)
- **Builder default**: ✅ Free-form mode is the default (the most powerful in the world)

**This plan is ready for execution upon user approval.**

---

## Verification Plan

### After Each WP
- `pnpm run build` (or `npx next build`) must pass with 0 errors
- Visual screenshot via browser subagent

### After All WPs Complete
- Execute full 38-test matrix above via browser subagent
- Fix any failures immediately
- Final screenshot documentation of every panel/tab
