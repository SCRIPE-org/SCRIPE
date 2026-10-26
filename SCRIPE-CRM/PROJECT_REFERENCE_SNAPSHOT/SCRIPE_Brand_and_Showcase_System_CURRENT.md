# SCRIPE Brand, Product UI, Theme, and Showcase System — Current Reference

> **Status:** CURRENT CANONICAL EXPERIENCE REFERENCE  
> **Prepared:** 2026-07-18  
> **Supersedes:** The 2026-07-17 edition of `SCRIPE_Brand_and_Showcase_System_CURRENT.md` where it implied that purple-tinted backgrounds should define the product interface.  
> **Document role:** Govern SCRIPE brand identity, application color systems, design tokens, light/dark themes, product accents, accessibility, Arabic/RTL, product UI character, authentication surfaces, showcases, and visual implementation governance.  
> **Primary logo:** `logo.png`  
> **Core correction:** SCRIPE's logo and brand palette must influence the product, but the application canvas must remain predominantly neutral. Brand identity is expressed through controlled accents, typography, iconography, motion, and selected moments—not by tinting every page, card, sidebar, and background purple.

---

# 0. Executive Decision

SCRIPE uses a **neutral-first, brand-supported, semantic color system**.

```text
Brand identity
≠
Every application surface using brand colors
```

The product must feel unmistakably SCRIPE without becoming visually saturated.

The governing model is:

```text
Neutral application foundation
+ restrained SCRIPE brand accent
+ semantic status colors
+ optional product-context accents
+ independently tuned light and dark themes
```

This means:

- application backgrounds, cards, sidebars, headers, tables, forms, and most containers are neutral;
- violet is the primary SCRIPE action and selection accent;
- blue and cyan support operational and informational meaning;
- magenta is rare and never a default surface color;
- success, warning, danger, and information colors are reserved for meaning;
- light mode is not a lavender-tinted version of the product;
- dark mode is not a purple-painted version of the product;
- login, launch, public marketing, and showcase surfaces may be more expressive than daily operational workspaces;
- every color is applied through semantic tokens rather than scattered hard-coded hex values.

## 0.1 Product UI target

The target character is:

- premium but not theatrical;
- technical but not cyberpunk;
- structured but not sterile;
- brand-recognizable but not brand-saturated;
- dense enough for operators but still calm;
- equally credible in light and dark modes;
- equally deliberate in Arabic RTL and English LTR.

## 0.2 Visual distribution guideline

For normal application pages, use this as a directional—not mathematical—budget:

```text
80–90% neutral surfaces and typography
5–15% brand accent and interaction emphasis
0–5% semantic or contextual color
```

A page may legitimately exceed this only when the content itself is visual, such as a chart, pitch map, calendar category view, or branded authentication/marketing surface.

---

# 1. Brand Idea

SCRIPE represents controlled complexity.

The brand must communicate:

- operational confidence;
- enterprise-grade structure;
- intelligent systems;
- modern sports energy;
- precision;
- trust;
- depth without noise;
- composability;
- human accountability.

SCRIPE must not look like:

- a generic Bootstrap SaaS;
- a football fan app;
- a neon gaming dashboard;
- an AI gimmick;
- a hospital or real-estate template;
- a low-code dashboard catalog;
- a purple monochrome interface;
- a rainbow icon gallery;
- an over-glowed crypto product;
- a black canvas with weak gray text;
- a pale lavender application with insufficient hierarchy.

---

# 2. Naming

## 2.1 Master brand

```text
SCRIPE
SCRIPE Sports Operations OS
```

## 2.2 Product names

```text
SCRIPE Venue
SCRIPE Academy
SCRIPE Football Intelligence
SCRIPE Club
```

## 2.3 Technical names

Use canonical module names:

```text
Identity
Entitlements
Compliance
Communication
Integrations
Media
Organization
Party & Relationship Kernel
CRM
HRMS
CustomFields
WorkManagement
Documents
Workflow
Catalog & Pricing
Finance
Resource Scheduling & Booking
Analytics
Inventory & Equipment
ServiceManagement
Facility Operations
Academy Operations
Sports Core
Football Intelligence
```

Do not create visual product labels such as `SportsCRM`, `AcademyFinance`, or other duplicates of horizontal modules.

---

# 3. Brand Voice

## 3.1 Tone

- direct;
- confident;
- precise;
- calm;
- product-led;
- operational;
- evidence-aware;
- respectful of complexity;
- clear about current versus future capabilities.

## 3.2 Avoid

- “revolutionary” without evidence;
- “AI-powered everything”;
- “world’s first”;
- fake customer quotes;
- fake metrics;
- fake partnerships;
- FIFA-certified language;
- “super app” as empty hype;
- developer notes inside commercial copy;
- design commentary visible to customers;
- labels such as “backend only,” “no logo,” or “placeholder UI.”

## 3.3 Preferred writing

Instead of:

> A revolutionary AI platform transforming every aspect of sport.

Use:

> Run facilities, academies, and football development in one governed operating system.

---

# 4. Experience Layers and Their Color Posture

SCRIPE has several experience layers. They share a brand, but they do not require identical color intensity.

| Experience layer | Visual posture | Brand intensity | Surface rule |
|---|---|---:|---|
| Public website / launch page | Expressive, narrative, premium | High but controlled | Branded gradients and dark hero moments are allowed |
| Product showcase / sales demo | Expressive but factual | Medium–high | Brand-led sections may alternate with neutral content |
| Authentication / onboarding | Memorable and focused | Medium–high | Branded illustration area may coexist with a neutral form surface |
| Daily operations application | Calm, dense, task-focused | Low–medium | Neutral canvas and surfaces; brand reserved for actions and selection |
| Admin and system monitoring | Precise and restrained | Low | Strong neutral hierarchy; status colors only when meaningful |
| Analytics and reporting | Data-first | Low–medium | Neutral chrome; chart palette carries controlled color |
| Football pitch / spatial intelligence | Domain-specific visual context | Medium | Pitch/data context may use additional colors without recoloring the shell |
| Mobile coach workflows | Fast and legible | Low–medium | Neutral UI, large touch states, strong offline/status semantics |

## 4.1 Non-negotiable separation

A marketing showcase is **not** the source of truth for application surface colors.

A branded login page is **not** evidence that every dashboard should use the same purple canvas.

A product accent is **not** a theme background.

---

# 5. Color Architecture

SCRIPE uses three token layers.

```text
Primitive tokens
→ semantic tokens
→ component tokens
```

## 5.1 Primitive tokens

Primitive tokens are raw values such as neutral gray steps, violet steps, blue steps, and status palettes.

They must not be referenced directly by most page or component code.

Examples:

```text
neutral.0
neutral.50
neutral.900
violet.600
blue.500
green.600
```

## 5.2 Semantic tokens

Semantic tokens describe purpose rather than appearance.

Examples:

```text
color.bg.canvas
color.bg.surface
color.text.primary
color.text.secondary
color.border.default
color.action.primary
color.status.success.fg
```

Every semantic token has light and dark values.

## 5.3 Component tokens

Component tokens map semantics to component states.

Examples:

```text
button.primary.bg.rest
button.primary.bg.hover
input.border.focus
nav.item.bg.selected
card.border.default
badge.success.bg
```

## 5.4 Forbidden implementation pattern

Do not scatter color values like this across pages:

```css
background: #121024;
color: #7c5cff;
border-color: rgba(124, 92, 255, 0.35);
```

Use semantic variables or theme APIs instead.

---

# 6. Primitive Palette

The values below are the default reference palette. Implementation may translate them into the project's existing token format, but it must preserve the semantic intent and contrast relationships.

## 6.1 Neutral palette

| Token | Hex | Role |
|---|---:|---|
| Neutral 0 | `#FFFFFF` | Pure white reference |
| Neutral 25 | `#FCFCFD` | Very light elevated surface |
| Neutral 50 | `#F7F8FA` | Light application canvas |
| Neutral 100 | `#F1F3F5` | Light subtle surface |
| Neutral 150 | `#EAEDF1` | Light muted surface |
| Neutral 200 | `#E2E6EB` | Light border |
| Neutral 300 | `#CDD3DB` | Stronger light border / disabled control |
| Neutral 400 | `#9AA3AF` | Placeholder / tertiary text |
| Neutral 500 | `#6F7885` | Secondary text |
| Neutral 600 | `#515966` | Strong secondary text |
| Neutral 700 | `#343A46` | Dark text / dark elevated stroke |
| Neutral 800 | `#222731` | Dark elevated surface |
| Neutral 850 | `#181C24` | Dark surface |
| Neutral 900 | `#11141B` | Dark primary surface |
| Neutral 950 | `#0B0D12` | Dark application canvas |
| Neutral 1000 | `#050609` | Near-black reference; use sparingly |

## 6.2 SCRIPE violet palette

| Token | Hex | Role |
|---|---:|---|
| Violet 50 | `#F2F0FF` | Very subtle selected background in light mode |
| Violet 100 | `#E4E0FF` | Subtle brand background |
| Violet 200 | `#CBC3FF` | Light brand border |
| Violet 300 | `#AA9EFF` | Dark-mode soft brand foreground |
| Violet 400 | `#8B7CFF` | Dark-mode primary brand accent |
| Violet 500 | `#7565F5` | General accent |
| Violet 600 | `#6750E8` | Light-mode primary action |
| Violet 700 | `#5942D4` | Hover / strong brand foreground |
| Violet 800 | `#4732B2` | Pressed state |
| Violet 900 | `#35268A` | Deep brand reference |

## 6.3 Supporting palettes

| Family | Default role | Core reference |
|---|---|---:|
| Blue | information, operational data, links when separated from brand action | `#2563EB` |
| Cyan | live availability, synchronization, connectivity, active operational signal | `#0891B2` |
| Green | success, healthy state, completion | `#18875B` |
| Amber | warning, pending attention, degraded state | `#B56A00` |
| Red | danger, destructive action, critical failure | `#C9364F` |
| Magenta | rare football-intelligence or campaign highlight | `#B84FD8` |

Supporting colors do not automatically become page accents.

---

# 7. Semantic Theme Tokens

## 7.1 Light theme

| Semantic token | Value | Usage |
|---|---:|---|
| `color.bg.canvas` | `#F7F8FA` | Main application background |
| `color.bg.surface` | `#FFFFFF` | Cards, panels, tables |
| `color.bg.surfaceSubtle` | `#F1F3F5` | Secondary regions, grouped controls |
| `color.bg.surfaceMuted` | `#EAEDF1` | Disabled/subdued areas |
| `color.bg.surfaceElevated` | `#FFFFFF` | Popovers, dialogs, menus |
| `color.bg.inverse` | `#11141B` | Inverse banners or tooltips |
| `color.text.primary` | `#111318` | Main text |
| `color.text.secondary` | `#5F6673` | Supporting text |
| `color.text.tertiary` | `#7E8794` | Metadata and low-emphasis labels |
| `color.text.disabled` | `#9AA3AF` | Disabled content |
| `color.text.inverse` | `#F7F8FA` | Text on inverse surfaces |
| `color.border.subtle` | `#EAEDF1` | Soft separators |
| `color.border.default` | `#E2E6EB` | Standard component border |
| `color.border.strong` | `#CDD3DB` | Higher-emphasis divider |
| `color.action.primary` | `#6750E8` | Primary button and strong selected state |
| `color.action.primaryHover` | `#5942D4` | Primary hover |
| `color.action.primaryPressed` | `#4732B2` | Primary pressed |
| `color.action.primarySubtle` | `#F2F0FF` | Selected nav and soft brand context |
| `color.focus.ring` | `#6750E8` | Keyboard focus outline |
| `color.link` | `#2457C5` | Text links where link semantics are needed |
| `color.selection` | `#E9E5FF` | Text/row selection |
| `color.overlay` | `rgba(17,19,24,0.46)` | Modal overlay |

## 7.2 Dark theme

| Semantic token | Value | Usage |
|---|---:|---|
| `color.bg.canvas` | `#0B0D12` | Main application background |
| `color.bg.surface` | `#11141B` | Cards, panels, tables |
| `color.bg.surfaceSubtle` | `#181C24` | Secondary regions, grouped controls |
| `color.bg.surfaceMuted` | `#222731` | Disabled/subdued areas |
| `color.bg.surfaceElevated` | `#1D222C` | Popovers, dialogs, menus |
| `color.bg.inverse` | `#F7F8FA` | Inverse banners or tooltips |
| `color.text.primary` | `#F5F7FA` | Main text |
| `color.text.secondary` | `#A5ADBA` | Supporting text |
| `color.text.tertiary` | `#7F8998` | Metadata and low-emphasis labels |
| `color.text.disabled` | `#626B78` | Disabled content |
| `color.text.inverse` | `#111318` | Text on light inverse surfaces |
| `color.border.subtle` | `#1F242D` | Soft separators |
| `color.border.default` | `#2A303C` | Standard component border |
| `color.border.strong` | `#3A4250` | Higher-emphasis divider |
| `color.action.primary` | `#8B7CFF` | Primary button and selected state |
| `color.action.primaryHover` | `#9C90FF` | Primary hover |
| `color.action.primaryPressed` | `#7565F5` | Primary pressed |
| `color.action.primarySubtle` | `#24203D` | Selected nav and soft brand context |
| `color.focus.ring` | `#9C90FF` | Keyboard focus outline |
| `color.link` | `#7DB0FF` | Text links |
| `color.selection` | `#312B54` | Text/row selection |
| `color.overlay` | `rgba(0,0,0,0.64)` | Modal overlay |

## 7.3 Semantic status tokens

Each status needs foreground, background, border, icon, and strong variants.

| Status | Light foreground | Light soft background | Dark foreground | Dark soft background |
|---|---:|---:|---:|---:|
| Success | `#126A47` | `#E7F7EF` | `#6EE7B7` | `#123428` |
| Warning | `#8A4B00` | `#FFF4D6` | `#F6C453` | `#3A2A10` |
| Danger | `#A8213A` | `#FDECEF` | `#FF8A9B` | `#421923` |
| Information | `#1D4FAE` | `#EBF2FF` | `#8AB8FF` | `#172B4D` |
| Neutral | `#515966` | `#F1F3F5` | `#A5ADBA` | `#222731` |

Status colors must always be reinforced by text, icon, shape, or label.

---

# 8. Brand Accent Rules

## 8.1 Where violet belongs

Use SCRIPE violet for:

- the primary action on a page;
- selected navigation;
- active tabs when a brand treatment is appropriate;
- keyboard focus rings;
- key links or interactive text;
- selected controls;
- occasional progress or onboarding emphasis;
- small brand identifiers;
- one principal chart series when no semantic color is required.

## 8.2 Where violet does not belong by default

Do not use violet as the default for:

- the entire page background;
- every card background;
- every border;
- every heading;
- every icon tile;
- every chart series;
- all navigation chrome;
- every input focus plus every input rest state;
- neutral metadata;
- disabled states;
- success, warning, or danger states.

## 8.3 Blue, cyan, and magenta

- Blue may support informational or operational data.
- Cyan may represent live, available, connected, or synchronized states when those meanings are explicit.
- Magenta is an exceptional highlight, not a routine application accent.
- Product-specific colors never override semantic status meaning.

---

# 9. Product Accent Model

Product accents help orientation without creating separate visual brands.

| Product context | Preferred accent | Allowed secondary | Forbidden behavior |
|---|---|---|---|
| Platform / Admin | SCRIPE violet | restrained blue | Purple-tinted entire shell |
| Venue | blue | cyan for availability/live state | Blue backgrounds on every page |
| Academy | violet | blue | Using many sport colors as decoration |
| Football Intelligence | violet | restrained magenta; pitch green only in pitch/data context | Magenta shell or neon gaming treatment |
| Finance | neutral + information blue | status colors only when meaningful | Green for all money values or red for all negatives without context |
| Communication | neutral + blue | channel-specific icon only when useful | Every channel becoming a full page theme |
| Integrations | neutral + cyan/blue | provider logos where licensed | Neon connectivity decoration |

## 9.1 Product accent scope

Product accents may affect:

- workspace identity marker;
- selected module icon;
- small header detail;
- primary visualization series;
- empty-state illustration detail;
- selected calendar category;
- contextual badge.

They must not recolor the whole global shell.

---

# 10. Surface and Elevation System

## 10.1 Hierarchy must come from structure

Use these tools before adding color:

- spacing;
- typography;
- surface level;
- border strength;
- alignment;
- density;
- elevation;
- grouping;
- content priority.

## 10.2 Surface levels

| Level | Purpose | Light | Dark |
|---|---|---:|---:|
| Canvas | App background | `#F7F8FA` | `#0B0D12` |
| Surface 1 | Standard cards, tables | `#FFFFFF` | `#11141B` |
| Surface 2 | Grouped controls, subpanels | `#F1F3F5` | `#181C24` |
| Surface 3 | Elevated popover/dialog | `#FFFFFF` + shadow | `#1D222C` + border/shadow |
| Muted | Disabled/low priority | `#EAEDF1` | `#222731` |

## 10.3 Dark-mode depth

Dark mode must not rely on purple tint to create depth.

Depth comes from:

- slightly brighter elevated surfaces;
- visible but restrained borders;
- controlled shadows;
- clear foreground contrast;
- spacing and grouping.

## 10.4 Light-mode depth

Light mode must avoid a lavender wash.

Use:

- neutral gray canvas;
- white primary surfaces;
- subtle neutral borders;
- restrained shadows;
- violet only for selection and action.

---

# 11. Typography and Text Color

Use highly legible modern sans-serif typefaces already available in the implementation environment.

Requirements:

- Arabic and Latin harmony;
- strong numerals;
- clear small text;
- tabular figures for finance, schedules, attendance, and metrics where supported;
- no decorative display font for operational screens;
- consistent weights across English and Arabic;
- sentence case for ordinary labels;
- headings must not depend on color for hierarchy.

## 11.1 Text color hierarchy

- Primary text: titles, values, active labels.
- Secondary text: descriptions and supporting context.
- Tertiary text: metadata and timestamps.
- Disabled text: unavailable content only.
- Brand text: interactive or selected meaning, not decoration.
- Status text: only when the text itself communicates that status.

Do not use low-contrast gray text merely to make the interface look “minimal.”

---

# 12. Logo Rules

Use `logo.png` as the primary approved asset.

- preserve proportions;
- maintain clear space;
- ensure adequate contrast;
- do not stretch;
- do not add glow by default;
- do not recolor randomly;
- do not use the experimental `3D-abstract-S-logo.png` as the primary logo;
- keep the wordmark readable at small sizes;
- create approved light/dark logo treatments only when needed;
- do not let the logo dictate the background color of every application page.

The 3D mark may appear in controlled campaign, launch, or authentication artwork when explicitly approved. It is not the standard navigation logo.

---

# 13. Application Shell

## 13.1 Global shell

The shell includes:

- global navigation;
- module navigation;
- top bar;
- breadcrumbs;
- page canvas;
- overlays and dialogs.

It must remain neutral in both themes.

## 13.2 Sidebar

Default behavior:

- neutral background;
- neutral inactive icons and labels;
- selected item uses a subtle brand background plus a visible indicator;
- hover uses a neutral or very soft brand treatment;
- separators are neutral;
- badges use semantic colors only when meaningful;
- logo area may carry slightly stronger brand presence than the navigation body.

Avoid:

- violet glow around every icon;
- purple sidebar plus purple cards plus purple canvas;
- colorful icon tiles for unrelated navigation items;
- relying only on a tiny colored dot for selection.

## 13.3 Top bar

- neutral or transparent over the neutral canvas;
- visible border or surface separation;
- search, language, theme, and account controls use neutral iconography;
- one active state may use brand color;
- avoid many simultaneous pills with colored outlines.

---

# 14. Authentication and Onboarding

Authentication may be more brand-led because it is a focused, low-density moment.

## 14.1 Allowed

- dark branded illustration area;
- controlled violet/blue gradient;
- subtle grid, star, or system motif;
- one primary logo moment;
- one clear primary action;
- restrained glow around artwork;
- neutral form card with clear inputs.

## 14.2 Required corrections to the current direction

- reduce ambient purple haze behind ordinary text;
- avoid multiple competing rings, glows, borders, and gradients;
- keep the form area readable and neutral;
- ensure primary action has sufficient contrast and does not look disabled;
- avoid using compliance labels unless they are true and approved;
- authentication alternatives must not all look equally primary;
- input focus may be violet, but input rest surfaces remain neutral.

## 14.3 Authentication does not define the app theme

The branded login experience may remain visually expressive while post-login workspaces become substantially more neutral.

---

# 15. Dashboard and Overview Pages

## 15.1 Dashboard hierarchy

A dashboard should communicate:

1. page identity and context;
2. critical alerts or exceptions;
3. primary operational metrics;
4. workflows or actions;
5. recent activity and supporting information.

## 15.2 Quick-action cards

Use one of these patterns:

### Pattern A — Neutral cards with neutral icons

Use when all actions have equal priority.

### Pattern B — Neutral cards with one contextual accent

Use when the module identity needs reinforcement.

### Pattern C — One primary highlighted action, remaining neutral

Use when one action is clearly the next best action.

Do not assign a different bright color to every quick-action icon merely for decoration.

## 15.3 Metric cards

- neutral surface;
- value is the strongest element;
- label is secondary;
- trend uses semantic or analytical color only when meaningful;
- icons are optional and should not compete with the value;
- avoid oversized colored icon tiles with no semantic purpose.

## 15.4 Activity feeds

- use neutral rows;
- use small status markers with text labels;
- timestamps are tertiary;
- event type badges use shared categories consistently;
- do not use green dots for every activity regardless of meaning.

---

# 16. Components

## 16.1 Buttons

### Primary

- one primary action per region where possible;
- filled brand background;
- high-contrast label;
- clear hover, pressed, focus, loading, and disabled states.

### Secondary

- neutral surface or transparent;
- neutral border;
- brand may appear on hover or label where appropriate.

### Destructive

- danger styling only for genuinely destructive actions;
- require clear label and confirmation proportional to risk.

### Ghost / tertiary

- neutral by default;
- do not use brand color for every minor action.

## 16.2 Inputs

- neutral rest background;
- neutral border;
- brand focus ring;
- error border/message use danger semantics;
- success state appears only where useful;
- placeholder contrast must remain readable;
- disabled state must look unavailable without disappearing.

## 16.3 Cards

- default card is neutral;
- border or shadow defines separation;
- selected card may use a soft brand background or border;
- status card may use a soft semantic background;
- avoid gradients on routine operational cards.

## 16.4 Tabs

- inactive tabs are neutral;
- active tab uses brand foreground, indicator, or subtle background;
- do not use a filled purple pill for every tab unless density and hierarchy justify it.

## 16.5 Badges

Badge families:

- neutral classification;
- information;
- success;
- warning;
- danger;
- brand/selected.

Each badge must have a defined meaning and consistent mapping.

## 16.6 Tables

- neutral header and rows;
- hover uses subtle neutral surface;
- selection uses soft brand surface plus checkbox/indicator;
- status is shown in badges or text, not row-wide saturated backgrounds;
- zebra striping is optional and must remain subtle;
- numeric alignment and tabular figures are required where relevant.

## 16.7 Modals and drawers

- elevated neutral surface;
- strong title hierarchy;
- clear action order;
- overlay contrast is sufficient;
- no decorative gradients;
- destructive actions remain visually distinct.

## 16.8 Toasts and alerts

- use semantic status tokens;
- include icon and text;
- do not use success green for generic “saved” notifications if a neutral confirmation is enough;
- critical alerts must be persistent enough to be understood.

---

# 17. Icons and Illustrations

## 17.1 Icon color

Default icons are neutral.

Use brand or semantic color only when the icon represents:

- selection;
- action priority;
- status;
- module context;
- meaningful category.

## 17.2 Icon containers

Colored icon containers are allowed when:

- their categories are stable across the product;
- they improve recognition;
- they remain soft and accessible;
- the same meaning uses the same color everywhere.

Do not create a rainbow of arbitrary icon tiles.

## 17.3 Illustration style

- geometric and system-oriented;
- controlled depth;
- restrained gradients;
- no excessive glow;
- not childish;
- not generic stock illustration;
- Arabic and English compositions must remain balanced.

---

# 18. Data Visualization

## 18.1 Core rules

- label units;
- show data freshness;
- distinguish source truth from projection;
- do not use color as the only encoding;
- support RTL chart labels;
- avoid fake charts and meaningless numbers;
- use consistent series ordering;
- provide tooltips or accessible alternatives;
- ensure adjacent series remain distinguishable.

## 18.2 Chart palette

Preferred ordered qualitative sequence:

1. SCRIPE violet;
2. blue;
3. cyan;
4. teal/green;
5. amber;
6. magenta only when a sixth distinction is genuinely needed.

Status colors must not be reused as ordinary series colors when that could create false meaning.

## 18.3 Positive and negative values

Do not assume green always means positive and red always means negative without domain context.

Examples:

- revenue increase may be positive;
- no-show increase is negative;
- cost decrease may be positive;
- attendance decrease is negative.

Use labels, arrows, and context in addition to color.

---

# 19. Calendars, Scheduling, and Timelines

- the shell remains neutral;
- category colors are controlled and documented;
- selected time ranges use a soft brand background;
- conflicts use danger semantics;
- tentative or pending states use warning/neutral semantics;
- availability may use cyan or green only when meaning is explicit;
- recurring series should not be distinguished only by color;
- dense calendar events require readable text contrast in both themes;
- past, current, and future states need more than saturation changes.

---

# 20. Football Pitch and Spatial Interfaces

Pitch-green is contextual, not a global product color.

Allowed:

- pitch canvas;
- player positions;
- zones;
- evidence overlays;
- heatmaps;
- formation lines.

Required:

- labels and shapes remain legible;
- color-blind-safe distinctions;
- selected players and warnings do not conflict with pitch colors;
- surrounding application chrome remains neutral;
- magenta/violet is used sparingly for intelligence emphasis.

---

# 21. Light Mode Standard

Light mode must feel clean, professional, and operational.

## 21.1 Required

- neutral gray canvas;
- white primary surfaces;
- visible but subtle borders;
- dark readable text;
- violet limited to primary actions, selected states, and focus;
- semantic colors in soft containers;
- clear contrast between canvas, surfaces, and elevated overlays.

## 21.2 Forbidden

- lavender canvas across the application;
- purple-tinted white cards everywhere;
- pale borders that disappear;
- excessive pastel icon tiles;
- low-contrast secondary text;
- using shadows as the only boundary between white surfaces.

---

# 22. Dark Mode Standard

Dark mode must feel calm and deep—not purple and luminous.

## 22.1 Required

- neutral charcoal canvas;
- differentiated neutral surfaces;
- high-contrast primary text;
- readable secondary text;
- restrained borders;
- brighter brand accent tuned for dark backgrounds;
- semantic colors adjusted in brightness and saturation;
- elevated surfaces lighter than the base canvas.

## 22.2 Forbidden

- purple tint on every surface;
- pure black everywhere;
- weak gray text;
- glowing borders on routine cards;
- neon icons across navigation;
- direct inversion of light-mode values;
- using opacity alone to create disabled states that become unreadable.

---

# 23. High Contrast and Accessibility

SCRIPE targets WCAG 2.2 AA or the strongest applicable standard supported by the implementation environment.

## 23.1 Contrast targets

- normal text: at least 4.5:1;
- large text: at least 3:1;
- essential component boundaries and focus indicators: at least 3:1 against adjacent colors;
- aim higher for small text, dense tables, and long reading contexts;
- verify light and dark modes independently.

## 23.2 Color independence

Never rely on color alone for:

- error;
- success;
- selected state;
- booking conflict;
- required field;
- trend direction;
- sync state;
- online/offline state;
- attendance state;
- permission restriction.

Use text, icons, patterns, borders, position, or shape as additional signals.

## 23.3 Focus

- every interactive control has a visible keyboard focus state;
- focus is not identical to hover;
- focus ring must not be clipped;
- focus remains visible on brand and semantic backgrounds.

## 23.4 User preferences

Support where feasible:

- system light/dark preference;
- reduced motion;
- increased contrast;
- browser zoom;
- text scaling;
- forced-colors/high-contrast modes.

---

# 24. Arabic and RTL

Arabic and English are equal product experiences.

Requirements:

- use `dir="rtl"` and correct language metadata;
- reverse layout intentionally, not mechanically;
- use logical CSS properties where possible;
- keep IDs, codes, times, currency, and technical tokens readable;
- mirror directional icons when semantic;
- do not mirror pitch orientation blindly;
- Arabic copy must be native, not literal translation;
- maintain approved English product names where brand consistency requires;
- mixed Arabic/English text must not break alignment;
- charts and legends must be checked in RTL;
- focus rings, selected indicators, borders, and icon placement must remain correct;
- color meaning must not depend on left/right placement.

---

# 25. Geometry, Density, and Layout

## 25.1 Geometry

- medium radius, not cartoon bubbles;
- structured grids;
- purposeful separators;
- restrained glass/blur;
- no excessive floating cards;
- controls in the same family use consistent radius;
- icon containers should not be more visually dominant than content.

## 25.2 Density

SCRIPE is an operator product.

Use:

- compact and comfortable density modes only when justified;
- efficient tables and calendars;
- breathable grouping;
- clear touch targets;
- responsive layouts that preserve task order.

Avoid:

- giant marketing spacing inside operational screens;
- excessive empty canvas around small data sets;
- dense controls with insufficient hit areas.

---

# 26. Motion

Motion explains state or hierarchy.

Allowed:

- page or panel transitions;
- booking timeline movement;
- calendar navigation;
- sync progress;
- controlled success confirmation;
- expansion/collapse;
- drag and drop feedback.

Avoid:

- endless decorative spinning;
- pulsing glows;
- moving gradients behind operational content;
- motion on every hover;
- animation that delays task completion.

Support reduced-motion preferences.

---

# 27. Workspace Information Architecture

Pages should be grouped by user job.

## 27.1 Venue Workspace

```text
Overview
Calendar
Availability
Bookings
Series
Agreements
Customers
Check-In
Closures & Incidents
Pricing
Finance
Reports
Configuration
```

## 27.2 Academy Workspace

```text
Overview
Athletes
Guardians & Relationships
Programs
Offerings
Enrollments
Groups
Sessions
Attendance
Fees & Receivables
Staff & Coaches
Reports
Configuration
```

## 27.3 Football Intelligence Workspace

```text
Overview
Pitch & Formation
Evaluation Templates
Observations
Position Trials
Position Decisions
Development Plans
Reports
Coach Sync & Devices
Configuration
```

## 27.4 Platform/Admin

```text
Tenants
Identity & Access
Entitlements
Organization
Communication
Integrations
Media
Compliance
Plugins
Extension Marketplace
System & Monitoring
```

The global shell remains coherent across workspaces. Product accent does not create a separate visual application.

---

# 28. Showcase Architecture

A SCRIPE showcase tells a business story, not a feature dump.

Recommended sequence:

1. Brand and one-sentence promise.
2. Buyer pain.
3. Product family.
4. One end-to-end journey.
5. Product-specific operational screens.
6. Cross-module architecture.
7. Trust: permissions, tenancy, audit, offline, localization.
8. Commercial composition.
9. Roadmap/deferred boundaries.
10. Contact.

## 28.1 Showcase color posture

Showcases may use stronger brand backgrounds and gradients than the application, provided:

- text contrast remains strong;
- gradients do not obscure content;
- product screenshots remain faithful to the neutral application system;
- marketing visuals are not copied directly into every app screen;
- dark and light product screenshots are represented accurately.

---

# 29. Showcase Rules

## 29.1 Must

- distinguish current decision from future possibility;
- use real product names;
- show operator workflows;
- include English, Arabic, and RTL;
- explain Party/Identity and Finance boundaries when relevant;
- show purpose-built calendar, timeline, roster, or pitch experiences;
- use accurate status language;
- use `support@scripe.org`;
- use approved logo;
- label concept screens when they are not implemented;
- preserve the distinction between marketing palette and product UI palette.

## 29.2 Must not

- show “backend only” or “no logo” as customer-facing copy;
- include prompt instructions;
- expose local file paths;
- show fake customer logos;
- claim certifications;
- imply public booking is Release 1 when deferred;
- present football as the entire SCRIPE platform;
- use medical language inside the generic athlete module;
- use the showcase's purple background as the mandatory application shell;
- invent product screenshots that violate the product UI system.

---

# 30. Copy Library

## 30.1 Master

**EN:** The operating system for connected sports businesses.  
**AR:** نظام التشغيل للأعمال الرياضية المترابطة.

## 30.2 Venue

**EN:** Run the venue, not just the calendar.  
**AR:** شغّل المنشأة بالكامل، مش مجرد جدول حجوزات.

## 30.3 Academy

**EN:** One operating system for athletes, programs, coaches, sessions, attendance, and fees.  
**AR:** نظام واحد لتشغيل اللاعبين والبرامج والمدربين والحصص والحضور والرسوم.

## 30.4 Football Intelligence

**EN:** Turn coach observation into structured development evidence.  
**AR:** حوّل ملاحظات المدرب إلى أدلة تطوير منظمة وقابلة للمراجعة.

---

# 31. Implementation Governance

## 31.1 One source of truth

All application colors must flow from the theme system.

The repository should have a discoverable source of truth for:

- primitive colors;
- semantic light tokens;
- semantic dark tokens;
- status tokens;
- component mappings;
- chart palette;
- product accents;
- focus, overlay, and shadow tokens.

## 31.2 No page-specific palettes

A page may define layout and contextual visualization data, but it must not introduce a private color system without a documented reason.

## 31.3 Migration discipline

When refactoring an existing application:

1. audit all hard-coded values;
2. map existing values to semantic roles;
3. define tokens centrally;
4. update shared components;
5. migrate the shell;
6. migrate pages in controlled batches;
7. verify light, dark, English, Arabic, LTR, RTL, and responsive states;
8. remove obsolete variables only after usage reaches zero;
9. run automated and visual checks;
10. document intentional exceptions.

## 31.4 Do not perform blind replacement

A purple value may currently represent:

- a primary action;
- a selected state;
- a chart series;
- a decorative background;
- a focus ring;
- a product accent.

These roles require different replacements. Do not use global search-and-replace without classifying purpose.

---

# 32. Page-by-Page Visual Audit Standard

Every route or major state must be checked against this template.

| Audit area | Questions |
|---|---|
| Canvas | Is the page background neutral and consistent? |
| Surfaces | Are cards, panels, tables, and overlays clearly separated? |
| Brand usage | Is violet limited to meaningful action/selection/emphasis? |
| Semantic color | Do success/warning/danger/info colors communicate actual meaning? |
| Icons | Are icon colors purposeful rather than decorative? |
| Text | Are primary, secondary, tertiary, and disabled levels readable? |
| Borders | Are component boundaries visible without becoming noisy? |
| Focus | Can keyboard users see focus in every theme? |
| States | Are hover, pressed, selected, loading, error, empty, and disabled states complete? |
| Light mode | Is the page neutral rather than lavender? |
| Dark mode | Is the page neutral rather than purple/black? |
| RTL | Does the page work correctly in Arabic RTL? |
| Responsive | Does hierarchy survive smaller widths? |
| Data | Are chart and status colors consistent and accessible? |
| Exceptions | Is any branded or contextual surface intentional and documented? |

---

# 33. Visual Quality Gates

A page is not visually complete until:

- light mode passes;
- dark mode passes;
- English LTR passes;
- Arabic RTL passes;
- keyboard focus passes;
- common responsive widths pass;
- empty, loading, error, disabled, selected, and hover states pass;
- contrast checks pass;
- no accidental hard-coded palette remains;
- screenshots or equivalent evidence are captured;
- no business behavior was changed unintentionally.

---

# 34. Current Direction Assessment

The current visual direction has strong fundamentals:

- recognizable logo;
- coherent violet identity;
- modern geometry;
- useful dark/light theme support;
- generally clear layout;
- promising operational structure.

The required correction is not a redesign from zero.

It is a system-level refinement:

- neutralize the application canvas and surfaces;
- reduce purple tint in dark mode;
- remove lavender wash in light mode;
- reserve brand color for actions and selection;
- remove arbitrary multi-color icon decoration;
- strengthen surface hierarchy and contrast;
- preserve expressive branding in login and marketing moments;
- standardize all colors through semantic tokens.

---

# 35. Anti-Pattern Register

The following are explicitly rejected:

```text
Purple canvas + purple cards + purple sidebar + purple borders
Lavender light mode across all surfaces
One bright color per icon without semantic meaning
Gradient on every card
Glow on routine controls
Pure black backgrounds with weak gray text
Using opacity as the only disabled treatment
Hard-coded page-level hex values
Light mode generated by automatic inversion
Dark mode generated by automatic inversion
Status colors used as decoration
Brand color used for destructive actions
Marketing hero styling copied into operational workspaces
Color-only focus, selection, error, or status
```

---

# 36. Asset Pack

Default canonical assets:

```text
logo.png
SCRIPE_Brand_and_Showcase_System_CURRENT.md
SCRIPE_Design_Tokens_Reference_2026-07-18.json
SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md
SCRIPE_MASTER_Showcase_EN.html
SCRIPE_MASTER_Showcase_AR_RTL.html
```

Interpretation:

- `logo.png` is the primary brand asset.
- This file governs brand and application visual behavior.
- The token reference provides machine-readable guidance.
- The reconciliation file explains updates to older resources.
- The master showcases remain marketing/storytelling references, not application theme definitions.

Optional future assets:

- approved product screenshots;
- Figma variables or equivalent design-token export;
- icon system;
- chart palette examples;
- social and presentation templates;
- visual regression baselines.

Experimental assets remain outside the default authority chain.

---

# 37. Final Rule

SCRIPE should be recognized by the quality and consistency of the whole experience—not by painting every surface with the logo colors.

```text
Neutral foundation creates clarity.
Brand accent creates recognition.
Semantic color creates meaning.
Structure creates hierarchy.
Consistency creates trust.
```
