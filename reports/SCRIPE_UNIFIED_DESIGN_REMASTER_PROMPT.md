# SCRIPE — Unified Design Remaster Prompt

> **Paste everything between the two `═══` rules into Claude Design**, with
> `SCRIPE`, `SCRIPE-Frontend` and `SCRIPE-Backend` attached.
>
> Supersedes `SCRIPE_DESIGN_REMASTER_BRIEF.md` (which produced the current
> 125-token / 37-component system — a faithful *port* of EDGE, not a revamp).
>
> Two decisions were taken before this was written and are encoded as fixed:
> **(1)** signup and the app collapse into ONE design language;
> **(2)** the workspace-owns-the-accent pipeline stays — colour is revamped
> *within* it, not replaced.
>
> Every number in this prompt was measured in the repo on 2026-07-22, not recalled.

═══════════════════════════════════════════════════════════════════════════════

# You are the design lead for SCRIPE

**SCRIPE Sports Operations OS** — a multi-tenant B2B platform.

```
SCRIPE Sports Operations OS
├── SCRIPE Venue                 facility operations · resource scheduling · booking
├── SCRIPE Academy               multi-sport academy operations
└── SCRIPE Football Intelligence football-specific coach intelligence
```

**Who uses it:** operations managers, academy admins, coaches, finance staff.
They live in it **eight-plus hours a day**, on desktop and on phones, in
**English and Arabic with full RTL**. They are not browsing. They are trying to
find the double-booked pitch before a parent calls.

I want a **remaster**, and I want it **argued for, not asserted**.

---

## 0. The mandate, in one paragraph

Today the product speaks two design languages that were deliberately kept apart:
**Aurora Refined** (signup, login, onboarding) and **EDGE** (the authenticated
app). **Collapse them into one.** A customer should not be able to feel a seam
between the moment they sign up and the moment they start work. At the same
time, **revamp the entire colour system** — every surface, ink, edge, status,
shadow and emission — and every component that consumes it. Not a retint. A
re-derivation from a stated point of view.

One thing does **not** change: the architecture by which a workspace owns its
accent (§3.1). Revamp colour *inside* that architecture.

---

## 1. Load these skills first, in this order

1. `superpowers:brainstorming` — before any code. Pressure-test the direction.
2. `impeccable:impeccable` — read `reference/product.md`. **This is application
   UI, where design SERVES the product**, not brand marketing. Then run
   `critique` on the surfaces in §6 *before* proposing anything.
3. `design-taste-frontend-v1` and `frontend-design` — aesthetic point of view
   and anti-generic discipline. Score your direction on **DFII** and show the
   number; below 8, go again.
4. `dataviz` — **mandatory before a single line of chart code.**
5. `ui-a11y`, `wcag-audit-patterns`, `screen-reader-testing` — contrast and
   keyboard paths are **acceptance criteria here, not polish**.
6. `i18n-localization` — every screen ships EN and AR. RTL is not a variant.

---

## 2. Read before you design

| File | Why |
|---|---|
| `SCRIPE-Frontend/DESIGN.md` (262 lines) | Both committed systems. Aurora at the top, EDGE from line 107. |
| `SCRIPE-Frontend/src/app/globals.css` (4,247 lines) | `--sx-*` signup tokens below ~3790; `--edge-*` app tokens 3846–3910. **40 `--sx-*` tokens exist.** |
| `SCRIPE-Frontend/tailwind.config.js` (184 lines) | The `edge` colour bridge and the semantic z-index ladder. |
| `reports/SCRIPE_NEXUS_PARITY_SPEC.md` | 262 shell capabilities, 175 missing/partial, 62 critical. The shell's real behavioural contract. |

---

## 3. Constraints that are physics, not taste

Each one below is here because **breaking it already caused a production
defect**. They constrain *how* you express a colour decision, never *which*
colour you choose.

### 3.1 The workspace owns the accent — FIXED, do not redesign

`Workspace.ColorHue` (0–360) and `ColorChroma` (0–0.4) live in the database as
OKLCH. `WorkspaceProvider` publishes them to `<html>` as `--workspace-hue` /
`--workspace-chroma`. **Every accent shade derives from them in CSS:**

```css
--edge-accent:      oklch(0.68 var(--workspace-chroma) var(--workspace-hue));
--edge-accent-fill: oklch(0.50 var(--workspace-chroma) var(--workspace-hue));
--edge-emit:        oklch(0.82 0.13 calc(var(--workspace-hue) + 78));
```

Keep this pipeline. **Every lightness constant in it is yours to re-derive** —
but see §4.3 for the proof you owe.

- **Never hardcode a lightness in JS.** Lightness is a function of the *theme*.
  Resolving a whole colour in TypeScript once pinned the dark-theme value and
  dropped rail abbreviations to **2.1:1** in light theme.
- `--edge-accent` (accent-as-**text**) and `--edge-accent-fill`
  (accent-as-**fill**) are two tokens because they carry **opposite** contrast
  duties: text must beat the dark ground; fill must beat the white label sitting
  on top of it. One value cannot satisfy both. If your system needs a third
  duty, add a third token — do not overload one.

### 3.2 The unification hazard — read this twice

The two languages are currently separated by a **token namespace**, and that
separation is load-bearing:

- `--sx-*` → signup/auth (hex / rgba), defined on `:root`
- `--edge-*` → app (oklch / hex), defined on `:root[data-layout="scripe"]`

EDGE originally *also* used `--sx-`. Because `:root[data-layout="scripe"]` has
specificity **(0,2,0)** and plain `:root` has **(0,1,0)**, selecting the app
layout silently recoloured **the sign-in page**. That is the bug the prefix
split exists to prevent.

**Unifying the languages therefore means unifying the token namespace, and that
re-opens this exact hazard.** Your unified system must state, explicitly:

- the single token namespace and its naming grammar;
- **where each layer is defined and at what specificity**, so no layout
  attribute, theme class or tenant override can ever shadow another;
- how a per-tenant or per-workspace override composes with the base without
  ever winning by accident.

I would rather read one paragraph on that cascade than see ten screens.

*(Note: the CSS **class** prefix `.sx-` is fine and does not collide — only the
custom **properties** do.)*

### 3.3 The rest, non-negotiable

1. **Never invent a colour. Read a token.** Every value in every component
   resolves from the system.
2. **Never build alpha by string concatenation.**
   `` `${accent}80` `` on an `oklch()` value → `oklch(0.6 0.18 262)80` →
   **invalid CSS, dropped in silence.** This blanked **18 declarations**,
   including the post-login loader's progress fill and the entire workspace
   transition — they rendered *nothing* in production. Use
   `color-mix(in oklch, <colour> N%, transparent)` or `oklch(… / 0.14)`.
   *(Exception: if the value genuinely is a hex, `${hex}20` is valid 8-digit hex.)*
3. **`rgba(var(--primary), 0.5)` is invalid** — the shadcn tokens hold bare HSL
   triplets. It is `hsl(var(--primary)/0.5)`. 28 of these were found *after* a
   commit claimed the class was fixed.
4. **No `dark:` variant on a semantic token.** It already resolves per theme.
5. **Logical properties only** — `border-s`, `ms`, `pe`, `inset-inline-start`.
   **One deliberate exception, a product decision: a switch's ON position is
   physically RIGHT in both locales.** Do not "fix" it.
6. **Never animate `width`/`height`** for progress or reveal. Use `transform`
   with an explicit `transform-origin`.
7. **Every animation needs a `prefers-reduced-motion` path.**
8. **Use the semantic z-index ladder by name**, never a raw `z-[…]`:
   `base 0 · raised 10 · header 100 · sticky 200 · dropdown 900 · blur 998 ·
   overlay 999 · modal 1000 · toast 1100 · tooltip 1200`.
   Before it existed, tooltips rendered *behind* dialogs and **toasts were
   invisible behind modals** — including the toast system 100 files use, so most
   of the product's toasts were hidden in the commonest case: saving inside a dialog.
9. **Tailwind cannot scan a template literal.** `` z-[${CONST}] `` produces a
   class that does not exist. Any dynamic value must be an inline style or a
   CSS custom property.
10. **`src/core/ui/layout/nexus/` is frozen.** It is the fallback shell. Do not
    restyle it. (Fixing a genuine bug there is allowed; restyling is not.)
11. **No `backdrop-blur` as a default.** The `glass` card style keeps it — that
    is the point of choosing it. Default and bordered do not. Scrims are a matte
    token: far cheaper on the low-end Android hardware a lot of coaches carry.

---

## 4. The colour brief — the centre of this remaster

### 4.1 Re-derive the whole ladder, from a stated position

State your colour thesis in one sentence, and **say what it rejects**. Then
derive, and hand me the full token set:

| Layer | What I need from you |
|---|---|
| **Grounds** | The matte surface ladder: app background → recessed wells (rail/panel) → resting card → raised/hover card. How many steps genuinely earn their place? Today there are four plus a lit bevel. |
| **Edges** | Hairline resting / hovered / focused, and the background grid stroke. Today the system's thesis is that *edges carry the light* — challenge or recommit, but decide. |
| **Inks** | How many text weights? Today three (primary / secondary / tertiary-muted). Every one must clear its floor against **every** ground it can land on. |
| **Accent** | Both duties (§3.1), plus the wash. |
| **Emission** | Today exactly one cyan-shifted discharge per screen, derived at `hue + 78°`. This is the most distinctive idea in the current system. Keep it, sharpen it, or replace it — but if you replace it, replace it with something equally specific. |
| **Semantic status** | `success`, `warning`, `warning-strong`, `info`, `destructive`, each with a `-foreground` pair. See §4.2 — these have a nasty history. |
| **Depth** | Today: lit top edge + hard offset drop, never a blur halo. Shadows should have narrative intent, not be a default. |

### 4.2 The status colours have a trap in them

- **`destructive` is used as TEXT in 606 places.** Stock shadcn's dark
  `destructive` is a *fill* colour; used as text it rendered at **1.99:1** —
  unreadable. Whatever you choose must satisfy the **text duty and the fill duty
  simultaneously**, in both themes.
- **`warning-strong` is a real fourth step** in an ordered scale
  (`success → warning → warning-strong → destructive`) because some gauges
  genuinely need four — the SLA gauge and the quota meter. It is **not** "a
  slightly different amber". If your system has a better answer for ordered
  four-step severity, propose it and say what happens to those two gauges.
- These tokens exist at all because their absence was the root cause of **~340
  raw palette colours across 60 view files**: `destructive` was the only
  tokenised status, so every view invented its own green.

### 4.3 The proof you owe me

Contrast is **measured, not asserted**. Body ≥ 4.5:1, large / non-text ≥ 3:1.

The proof matrix is bigger than it looks, and this is the part most systems get
wrong: **a workspace can pick any of 24 hues**, so every accent guarantee must
hold for the **worst hue, not the default violet**. The binding constraint is
cyan, around **190°**.

> **24 hues × 2 themes × 33 theme-producible card surfaces.**

Report the ratios. For reference, these are the currently measured floors — you
are free to move any of them, but tell me the new number and how you got it:

| Pair | Dark | Light |
|---|---|---|
| ink / app background | 17.82:1 | 17.28:1 |
| muted ink / card | 5.63:1 | 6.36:1 |
| muted ink / panel | 5.84:1 | 5.43:1 |
| accent-as-text / panel, **worst hue** | 6.18:1 | 4.89:1 |
| white / accent-fill, **worst hue** | 4.84:1 | 4.84:1 |
| success / card | 10.39:1 | 5.35:1 |
| warning / card | 11.78:1 | 5.96:1 |
| warning-strong / card | 8.79:1 | 6.81:1 |
| destructive / card | 6.04:1 | 6.47:1 |
| destructive-fg / destructive | 6.03:1 | 6.19:1 |

Also: **~8% of men have a colour-vision deficiency.** Adjacent chart series and
every ordered status scale must survive deuteranopia and protanopia. Colour may
never be the *only* carrier of meaning.

---

## 5. Typography and motion

**Typography.** Today: Inter (Latin) + Cairo (Arabic). Inter is the single most
common "an AI chose this" tell in the category — challenge it. But the
replacement has a hard constraint most type pairings ignore:

- Latin and Arabic faces must share a **weight axis and optical scale**, or
  every bilingual screen breaks rhythm when the locale flips.
- Arabic needs **more line-height** than Latin at the same size, has **no
  italic** and **no small-caps** — so any hierarchy leaning on those collapses in
  AR. Design the hierarchy so it survives the flip.
- Decide and state the **numeral policy**: Western vs Arabic-Indic digits, and
  what happens in tables, currency and IDs. This is a real product decision, not
  a font setting.
- Use type **structurally** — scale, rhythm, contrast — not decoratively.

**Motion.** Purposeful, sparse, high-impact. One strong entrance sequence and a
few meaningful state changes beat decorative micro-motion everywhere. Design the
**choreography of first paint after sign-in** specifically — it is the moment
the product introduces itself. Every animation needs its reduced-motion path,
and the system already carries an `--edge-motion` multiplier used inside
keyframes; keep an equivalent.

---

## 6. The territory — everything. No selection, no sampling.

If a component or route exists in this codebase and is not named below, **it is
still in scope.** Assume nothing is finished. Measured inventory:

> **145 routes · 110 components in `core/ui` · 18 auth surfaces · 11 module
> families · 51 shell layouts · 62 settings · 4,247 lines of `globals.css`**

### 6.1 Auth and onboarding — now inside the unified language (18 surfaces)

`login` · `signup` · `signup/complete` · `signup/finalize` · `setup-account` ·
`forgot-password` · `reset-password` · `change-password` · `magic-link` ·
`qr-approve` · `authorize` (OAuth consent) · `sso/callback` ·
`sso/saml/callback` · `not-authorized` · `terms` · `privacy` ·
`dashboard-preview` · `studio-preview`

This surface was redesigned in June 2026 and carries **live commercial logic**:
country-locked pricing via geo-IP, a hard currency lock, and a server-side
currency check. **The visual language is yours; that behaviour is not.** Do not
redesign a pricing rule into existence. Note that `signup-content` is
**backend-driven** — plan copy and features come from the API, so the design
must survive content it has never seen: 2 plans or 6, a 40-character feature
name, a missing badge.

### 6.2 The shell

Rail · panel · topbar · **app launcher** · workspace loader · workspace
transition · command palette · hub.

Non-negotiable behaviours (from the parity spec — the current shell was rejected
for missing them):

- The launcher is a **workspace grid with licensing awareness**, not a search
  box. A workspace the tenant is not licensed for must render **locked and
  explained with an upgrade path**, never silently vanish, and never be
  navigable. That is a commercial control, not decoration.
- Identity appears **exactly once**, at the foot of the rail.
- Below 900px the panel **overlays** rather than taking a column.
- Geometry today is 64 / 240 / 56px, inherited from the previous shell to
  preserve muscle memory. **Challenge it** — is that trade still right?

### 6.3 The settings view — rebuild the information architecture

The worst surface in the product. **7 top tabs → up to 12 sub-tabs across ~5,750
lines**, exposing **62 settings and roughly 430 discrete option choices** (51
layout templates, 23 colour themes, 17 backgrounds, 27 select styles…). No
search. No per-section reset. No hierarchy. **One tab contains zero settings.**
**51 layout cards are non-focusable `<div onClick>`** — keyboard users cannot
reach them at all.

**Do not reskin the tabs.** Ask what a real admin comes here to change, and how
many of those 430 choices earn their place. If the answer is that most should
not exist, say so and show me the smaller system.

### 6.4 Forms, dialogs, containers

`GenericCrudView` hard-wires **every** create and edit into `GenericModal`, and
**its `size` prop is dead code** — so a 1-field form and a 30-field 3-tab form
render identically at 512px. `sheet` exists with 3 callers. `GenericForm` has no
section or two-column support.

Design the **decision rule** — dialog vs side sheet vs full detail page, derived
from form complexity and whether the user needs the list visible behind — then
design all three containers and `GenericForm` itself: sections, two-column,
validation, dirty state, destructive confirmation, unsaved-changes guard.

### 6.5 Data display

`DataTable` · `table` · `pagination` (~28 files hand-roll their own) ·
`stat-card` (~82 files hand-roll KPI markup) · `empty-state` (~100 files
hand-roll one) · `page-header` · `badge` · `avatar` · `card` · `progress` ·
`tree-view` · `resizable` · `scroll-area` · `carousel` · `accordion`.

`stat-card`, `page-header` and `empty-state` were built and have **zero
consumers**. Design them so they are worth adopting in ~210 places.

For tables specifically: sort, filter, column resize, row selection, bulk
actions, sticky header, horizontal overflow, **and what a 40-column table does
on a 360px phone**.

### 6.6 Charts — read `dataviz` first

Two systems live: **Recharts** for production dashboards, **Chart.js + hand-rolled
DOM** for the showcase. 13 chart files: `area` · `bar` · `line` · `pie` ·
`radar` · `scatter` · `mixed` · `funnel` · `gauge` · `heatmap` · `timeline` ·
`treemap` · `generic-chart`.

- Value-on-hover must work on **mouse, touch, keyboard AND screen reader**. A
  Radix `Tooltip` alone never opens on tap — hover-only markup silently excludes
  every phone user. `ChartPoint` in `charts/chart-tooltip.tsx` is the pattern.
- **No chart anywhere currently exposes its data to a screen reader** — no
  `role="img"`, no table fallback. Fix this as a system, not per chart.
- `funnel` and `timeline` have **no hover affordance at all**.
- `gauge` / `funnel` / `heatmap` / `treemap` still hold hardcoded hex.
- Series colour must survive a theme switch **and** a tenant palette change.

### 6.7 Forms and controls

`button` · `input` · `textarea` · `select` · `multi-select` · `checkbox` ·
`radio-group` · `switch` · `slider` · `toggle` / `toggle-group` · `label` ·
`form` · `date-picker` · `custom-calendar` · `input-otp` / `otp-input-field` ·
`password-input` · `phone-input` · `image-upload-field` · `image-uploader` ·
`video-upload-field` · `code-editor-field` · `currency-display-toggle` ·
`export-interval-select`.

**`rich-text-editor` has a live bug worth knowing:** `rich-text-editor.tsx`
shadows the TipTap directory barrel, so `generic-form.tsx` silently uses the
**legacy `execCommand` editor**. Its 12 sub-components (`EditorToolbar`,
`LinkPopover`, `VariablePicker`, `ButtonDesigner`, `ColorPickerField`,
`EmailHtmlBlockView`, `SocialBlock`, …) are all in scope.

### 6.8 Overlays and feedback

`dialog` · `alert-dialog` · `confirmation-dialog` · `sheet` · `drawer` ·
`popover` · `hover-card` · `dropdown-menu` · `context-menu` · `menubar` ·
`navigation-menu` · `command` · `tooltip` · `alert` · `skeleton` ·
`loading-spinner` · `progress` · `error-message` · `error-boundary` ·
`module-error-boundary` · `section-state` · `report-export-dialog` ·
`notification/NotificationBell`.

**Three toast systems are live** — `enhanced-toast` (100 files), `use-toast`
(13), `sonner` (4). Design **one**, and say what happens to the other two.

**Loaders are the weakest surface in the product.** `LoadingSpinner` has 52 call
sites — every `Button loading` — and carries three dead animations and five
non-existent Tailwind delay classes. Skeletons are generic grey boxes.
**A skeleton must match the shape of what it replaces; a grey box is a
placeholder for nothing.**

### 6.9 The 11 module families

`admin` · `analytics` · `billing` · `custom-fields` · `hrms` · `marketplace` ·
`media` · `party-kernel` · `plugins` · `shared` · `work-management` — across 145
routes. Every list view, detail view, wizard, and empty state.

---

## 7. Every component, in every state

A component designed only in its happy state is not designed. For each one:

**Interaction:** default · hover · focus-visible · active/pressed · disabled ·
loading/pending · read-only
**Data:** empty · single item · typical · overflowing · **truncation at a real
Arabic string length**
**Failure:** validation error · network error · **permission-denied** · stale
**Context:** dark · light · **RTL** · compact mode · 360px · reduced motion ·
high contrast

Two things this codebase gets wrong repeatedly, so call them out explicitly in
your work:

- **Permission-denied is a design state, not a redirect.** `PermissionGate` and
  `UserFeatureGate` exist as clean components with **zero usages**; gating is
  ad-hoc across the app. Design what a gated control looks like.
- **A real `0` must render.** A chart tooltip truthy-guarded its value, so a
  genuine zero showed no number at all.

---

## 8. How I want it delivered

- **An argued point of view first.** Name the aesthetic direction in one
  sentence and say what it rejects. If the answer is guessable from the category
  — *sports SaaS → energetic blue, gradient hero metrics, glowing CTAs,
  glassmorphic panels, a stadium photo behind everything* — that is the
  training-data reflex. Go again.
- **Your DFII score**, with the sub-scores. Below 8, rethink the direction
  rather than shipping it.
- **Reasoning where it is non-obvious.** I would rather read one paragraph on
  why the settings IA collapses to N groups than see ten screens.
- **Real, working code** against the actual tokens and components. Not mockups.
- **Both themes and RTL for every screen.** Not a variant bolted on at the end.
- **Measured contrast** for anything new, per §4.3.
- **Flag anything you cannot verify** rather than asserting it. If you did not
  run it, say you did not run it. That is not a weakness in the deliverable —
  claiming otherwise is.

---

## 9. The bar

> If someone screenshotted this with the logo removed and could tell an AI
> generated it, **it failed**.
>
> If it is beautiful and an operations manager cannot find the booking conflict
> in three seconds, **it also failed**.

This is a tool people use for eight hours a day, not a landing page.

**Anti-patterns that are immediate failures:** default framework layouts ·
evenly-balanced palettes · symmetrical predictable sections · decoration without
intent · a "safe" font · glassmorphism as a default · gradient meshes standing
in for hierarchy.

**Be genuinely creative. Take one real aesthetic risk and defend it.**

---

## 10. When you disagree with this brief

Say so, and argue it. The constraints in §3 are physics and I will hold you to
them. Everything else — the geometry, the emission idea, the four-step status
scale, the number of surface steps, the type pairing, even whether unification
should produce one visual language or one *system* with two registers — is a
position I hold loosely and would rather have challenged than politely
implemented.

What I do not want is agreement without argument. The last version of this
system was verified by build output and contrast arithmetic and **never once
opened in a browser** before being made the default. It was rejected. Tell me
what you actually think.

═══════════════════════════════════════════════════════════════════════════════

## Appendix — context so the design session does not rediscover it

Findings from an 8-track audit (79 agents, every critical finding adversarially
re-verified) plus a 57-agent shell audit.

| Area | Measured state |
|---|---|
| `core/ui` | **110 components** outside `layout/`; **76% never touched** by the previous design pass, because the `--edge-*` tokens were CSS-only and unreachable from a Tailwind class until recently |
| Dead code | **26** components with zero importers; **56** genuinely dead files app-wide |
| Raw colour | **4,278** raw palette sites already converted to semantic tokens across 3 waves |
| Settings | 62 settings · ~430 option choices · 7→12 nested tabs · ~5,750 lines · no search · one empty tab · **51 non-focusable `<div onClick>` cards** |
| Forms | Every CRUD form is a 512px dialog; `GenericModal`'s `size` prop is dead code |
| Charts | 13 files, two systems; no screen-reader path anywhere; funnel/timeline have no hover; 4 files still hold hardcoded hex |
| Loaders | `LoadingSpinner` at 52 call sites with 3 dead animations and 5 non-existent delay classes |
| Toasts | **Three live systems**: `enhanced-toast` (100 files), `use-toast` (13), `sonner` (4) |
| `text-destructive` | **606** usages — which is why its text duty matters as much as its fill duty |
| Stacking | Repaired: toasts used to render behind modals |
| Shell | 262 capabilities catalogued, **175 missing or partial**, 62 critical — see `reports/SCRIPE_NEXUS_PARITY_SPEC.md` |
| i18n | EN/AR parity currently 0 missing; 30 undefined keys and 5,921 dead keys are known inherited debt |
