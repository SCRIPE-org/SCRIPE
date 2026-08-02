# THE SCRIPE FRONTEND DESIGN BAR

**Status:** Contract. Binding on every builder in the next phase.
**Scope:** `src/**` except `src/modules/shared/auth/**` and `src/app/(auth)/**` (frozen by product owner order — do not read, do not touch, do not cite).
**Source of truth for tokens:** `d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/app/globals.css` L4153–4268 (definitions) and `d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/tailwind.config.js` L104–255 (bridge).
**Source of truth for composition:** `src/core/ui/*` primitives. If a primitive exists, you compose it. You do not re-cut it.

> **Correction to prior briefs — read this first.** Several token names in circulation **do not exist** and will silently resolve to a fallback or to nothing:
> `--nx-accent-text` ✗ (the real name is `--nx-accent`), `--nx-surface-raised` ✗ (`--nx-raised`), `--nx-surface-overlay` ✗ (`--nx-popover`), `--nx-r-sm/md/lg` ✗ (`--nx-radius-sm/-control/-md/-lg`), `--nx-chart-*` ✗ (charts are the **global** `--chart-1..8`, not nx).
> Only the names in §1 exist. Do not invent a token. If you need a value that has no token, you are drawing something the system has not decided yet — stop and escalate, do not write a literal.

---

## 0. The ten laws (the pass/fail gate)

A file ships only if **all ten** hold. Each is testable; each has a grep in §3.

1. **Zero hardcoded colour.** No `#hex`, no `rgb()`/`rgba()`/`hsl()` literal, no Tailwind palette family (`gray/slate/zinc/neutral/stone/red/blue/green/emerald/amber/purple/indigo/…`). Colour comes from the `nx` bridge or the semantic globals (`success` / `warning` / `warning-strong` / `info` / `destructive`) **only**.
2. **Zero ad-hoc geometry or depth.** No `rounded-[10px]`, no `shadow-lg/md/xl/sm/2xl`, no invented `box-shadow`. Radius comes from the `rounded-nx-*` ladder; depth from `shadow-nx-*`.
3. **Motion is state, never decoration.** Token durations only (140/200/300ms), token easings, and **no idle or infinite animation** — no `animate-pulse` on non-loading content, no perpetual `bounce`/`ping`/`spin` outside a real in-flight loader.
4. **Spacing on the scale.** Tailwind's step scale (`gap-2`, `p-4`, `mt-1.5`) or the settings-driven `--spacing-unit`. No `p-[13px]`, no `gap-[7px]`.
5. **Compose, don't hand-roll.** No hand-built `<table>` markup, no hand-built dialog, no raw `<input>`, no bespoke skeleton, no bespoke empty/error block. §4 names the component for every case.
6. **RTL-safe by construction.** Logical properties only (`ms-/me-/ps-/pe-/start-/end-/text-start/text-end/border-s/border-e/rounded-s-/rounded-e-`). No `left-/right-/ml-/mr-/pl-/pr-/text-left/text-right`. No directional glyph that fails to mirror in Arabic.
7. **Accessible.** Real `<button>`/`<a>`; `focus-visible:shadow-nx-focus` on every interactive element; accessible name on every icon-only control; `aria-hidden` on decorative glyphs; dialogs trap focus (Radix does this — use Radix).
8. **Every user-visible string through `t()`.** EN + AR both ship. No English literal in JSX, no English literal in a prop that renders (`title`, `description`, `placeholder`, `aria-label`, `confirmText`, …).
9. **Loading, empty and error all exist and are designed.** Not a bare spinner, not a blank div, not an unhandled `undefined`.
10. **Contrast holds in both themes.** Body ≥ 4.5:1, large text ≥ 3:1, measured against the *actual* surface. The token ladder already guarantees this (§1.9) — you break it only by leaving the ladder.

---

## 1. The tokens — exact names, read out of `globals.css`

### 1.1 Surfaces (dark = default at `:root`, light overridden at `:root:not(.dark)`)

| Token | Dark (`globals.css` L4157-4160) | Light (L4232-4235) | Means |
|---|---|---|---|
| `--nx-ground` | `#0b0b0e` | `#f7f7fa` | The page. The floor everything sits on. |
| `--nx-surface` | `#131316` | `#ffffff` | A card, a panel, a sticky table header. One step up. |
| `--nx-raised` | `#1a1a1e` | `#f0f0f4` | Raised surfaces **and** hover/disabled fills. |
| `--nx-raised-2` | `#202024` | `#e8e8ed` | The extra step above raised (placeholders, active pills, hover-of-raised). |
| `--nx-popover` | `= --nx-raised` (L4202) | `= --nx-surface` (L4263) | Every floating surface: dialog, sheet, dropdown, popover. |

Note the deliberate asymmetry: in light theme `--nx-raised` is *darker* than surface (it is the hover tint), which is why popover cannot reuse it and gets its own alias.

### 1.2 Ink

| Token | Dark (L4163-4165) | Light (L4237-4239) | Means |
|---|---|---|---|
| `--nx-ink` | `#eeeef2` | `#161619` | Body copy, headings, the value in a stat, the sorted column label. |
| `--nx-ink-2` | `#adadb5` | `#4a4a51` | Descriptions, table head labels, secondary lines. |
| `--nx-ink-3` | `#8d8d95` | `#62626a` | Placeholders, hints, disabled ink, chart tick labels, captions. |

Three steps. There is no fourth. Do not invent `text-nx-ink-4` or reach for `opacity-60` to fake one.

### 1.3 Hairlines

| Token | Dark (L4168-4169) | Light (L4241-4242) |
|---|---|---|
| `--nx-line` | `rgba(240,240,246,0.09)` | `rgba(18,18,24,0.11)` |
| `--nx-line-hi` | `rgba(240,240,246,0.16)` | `rgba(18,18,24,0.20)` |

`--nx-line` is the resting edge. `--nx-line-hi` is the hover/emphasis edge. Card hover *brightens the hairline* — it does not lift the slab (`card.tsx` L103-105).

### 1.4 Accent (workspace-owned)

| Token | Dark (L4173-4176) | Light (L4247-4248) | Duty |
|---|---|---|---|
| `--nx-accent` | `oklch(0.68 var(--workspace-chroma,0.18) var(--workspace-hue,262))` | `oklch(0.46 …)` | Accent **as text / edge / icon**. |
| `--nx-accent-fill` | `oklch(0.50 …)` | inherits dark | Accent **as a filled surface** (primary button). |
| `--nx-on-fill` | `#ffffff` | inherits dark | The only ink allowed on `accent-fill`. |
| `--nx-accent-wash` | `… / 0.13` | `… / 0.10` | Selected row, icon tile, chip fill. |
| `--nx-secondary` | `oklch(0.68 0.13 192)` | `oklch(0.46 0.13 192)` | The logo's cyan. **"live / now" only.** Never decoration. |

The hue and chroma are written to `<html>` by `workspace-provider.tsx` and are `@property`-registered (`globals.css` L41-51) so they interpolate over `--nx-t-panel`. Never hardcode violet.

### 1.5 Signature glow

`--nx-glow` — dark `0 0 18px -2px color-mix(in oklch, var(--nx-accent) 50%, transparent)` (L4182); light 32% (L4254).
**At most ONE element per screen wears this.** It is the signature, not the wallpaper.

### 1.6 Motion (L4185-4189)

| Token | Value |
|---|---|
| `--nx-t-micro` | `140ms` |
| `--nx-t-standard` | `200ms` |
| `--nx-t-panel` | `300ms` |
| `--nx-ease-enter` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--nx-ease-exit` | `cubic-bezier(0.3, 0, 0.8, 0.15)` |

### 1.7 Radius ladder (L4196-4199)

| Token | px | Used for |
|---|---|---|
| `--nx-radius-sm` | 6 | chips, badges, inner blocks, file buttons |
| `--nx-radius-control` | 8 | inputs, buttons, selects, pill-track |
| `--nx-radius-md` | 10 | popovers, dropdown panels, icon tiles, alerts |
| `--nx-radius-lg` | 14 | cards, dialogs, sheets |

Plus `rounded-full` and `rounded-none` for the shape variants the settings system exposes. **Nothing else.**

### 1.8 Depth, scrim, hover, focus (L4203-4218)

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--nx-shadow-sm` | `0 1px 2px rgb(0 0 0 / .35)` | `…/.08` | the faintest lift (icon tile in crud header) |
| `--nx-shadow-popover` | two-layer `-8px/-2px` | softer | dropdowns, popovers, `elevated` card |
| `--nx-shadow-modal` | `0 24px 64px -16px…` | softer | dialogs, sheets |
| `--nx-shadow-bar-top` | upward-facing | softer | sticky bottom action bars / comparison trays |
| `--nx-scrim` | `= --scrim` (`oklch(0.13 0.01 285 / .62)` L4059) | `oklch(0.21 0.02 285 / .42)` | the ONE overlay scrim |
| `--nx-hover` | `color-mix(in srgb, var(--nx-ink) 5%, transparent)` | same formula | the ONE hover tint (flips itself) |
| `--nx-focus` | `inset 0 0 0 1px var(--nx-accent), 0 0 0 3px var(--nx-accent-wash)` | same | the ONE focus ring |

### 1.9 Status — aliases, never re-derived (L4223-4226 → globals L4018-4042)

`--nx-danger` = `hsl(var(--destructive))` · `--nx-warning` = `hsl(var(--warning))` · `--nx-info` = `hsl(var(--info))` · `--nx-success` = `hsl(var(--success))`.

The **measured** global triplets (all ≥4.5:1 on their own theme's card surface):

| Token | Dark | Light |
|---|---|---|
| `--success` / `--success-foreground` | `160 64% 52%` / near-black | `152 78% 27%` (5.40:1) / white |
| `--warning` / `-foreground` | `43 96% 56%` / near-black | `39 100% 27%` (5.93:1) / white |
| `--warning-strong` / `-foreground` | `27 96% 61%` / near-black | `17 88% 34%` (6.6:1) / white |
| `--info` / `-foreground` | `213 94% 68%` / near-black | `226 75% 48%` / white |
| `--destructive` / `-foreground` | `0 84% 65%` / near-black | `0 72% 42%` (6.47:1) / near-white |

`--warning-strong` exists because some ramps genuinely need ok → warn → high → critical. Use it as the fourth step, never as a second amber.

### 1.10 Charts — global, categorical, fixed slot order (L148-155)

`--chart-1` blue · `--chart-2` green · `--chart-3` orange · `--chart-4` violet · `--chart-5` red · `--chart-6` deep green · `--chart-7` magenta · `--chart-8` yellow.

**The slot order is the CVD-safety mechanism** (validated: adjacent-pair CVD ΔE ≥ 7.2). Colour follows the **entity**, never its rank in the current dataset. Slots 2, 7, 8 sit below 3:1 on white — a chart using them must carry direct labels or a table view.

### 1.11 Contrast floors — do not re-derive, these are the measured numbers (L4118-4147)

Dark: `ink` min 14.03:1 · `ink-2` min 7.28:1 · `ink-3` min 4.93:1 · accent-as-text worst hue 5.14:1.
Light: `ink` min 14.79:1 · `ink-2` min 7.20:1 · `ink-3` min 4.95:1 · accent-as-text worst hue 4.68:1.
Fill + `--nx-on-fill`: worst hue 4.84:1.

**27/27 checks pass.** Every one of those numbers is a promise you keep by *staying on the ladder*. `text-nx-ink-3` on `bg-nx-raised-2` is legal and measured. `text-nx-ink-3` at `opacity-70` is not measured and is therefore a defect.

### 1.12 Token families that are NOT yours

* `--sx-*` (globals L177-215) — the sign-in / signup vault surface. **Frozen.** A past prefix collision silently recoloured the sign-in page.
* `--edge-*` — retired with the scripe shell (Wave I1). `tailwind.config.js` L77-92 still maps an `edge` colour family onto now-undefined vars; every entry has a shadcn fallback and **zero `*-edge-*` utilities are used in `src/`**. Do not revive it.
* `--brand-purple/-violet/-indigo/-blue/-cyan/-gradient` (L167-175) — brand-mark constants for the marketing/auth surfaces. Not for product chrome.
* `--ws-accent*`, `--ws-rail-*` (L95-100) — the nexus rail's own derived set. Shell-internal.

---

## 2. The Tailwind bridge — the exact class names you type

Generated from `tailwind.config.js`. If a class is not on this page, it is not in the system.

### 2.1 Colour (`colors.nx`, config L104-130)

Each key below is usable as `bg-nx-…`, `text-nx-…`, `border-nx-…`, `fill-nx-…`, `stroke-nx-…`, `ring-nx-…`, `divide-nx-…`, `from-nx-…`, `shadow-…` where meaningful.

```
bg-nx-ground        text-nx-ink          border-nx-line
bg-nx-surface       text-nx-ink-2        border-nx-line-hi
bg-nx-raised        text-nx-ink-3        border-nx-accent
bg-nx-raised-2      text-nx-accent       border-nx-accent-fill
bg-nx-popover       text-nx-on-fill      border-nx-danger
bg-nx-hover         text-nx-secondary    border-nx-warning
bg-nx-accent-wash   text-nx-danger       border-nx-info
bg-nx-accent-fill   text-nx-warning      border-nx-success
bg-scrim            text-nx-info
                    text-nx-success
```

Full nx key list: `ground · surface · raised · raised-2 · line · line-hi · ink · ink-2 · ink-3 · accent · accent-fill · accent-wash · on-fill · secondary · popover · hover · scrim · danger · warning · info · success`.

**Alpha rule.** `--nx-*` tokens hold **complete** colour values (`#hex`/`rgba()`/`oklch()`), so Tailwind slash-alpha (`bg-nx-accent/30`) is silently dropped. For a tint of an nx colour use `color-mix`, exactly as `badge.tsx` L39 does:

```tsx
"border-[color:color-mix(in_srgb,var(--nx-accent)_30%,transparent)] bg-nx-accent-wash text-nx-accent"
```

The **semantic** tokens are HSL triplets, so slash-alpha works there and is the preferred form:

```tsx
// stat-card.tsx L34-38 — the measured tone triple
success: "border-success/30 bg-success/10 text-success",
warning: "border-warning/30 bg-warning/10 text-warning",
danger:  "border-destructive/30 bg-destructive/10 text-destructive",
info:    "border-info/30 bg-info/10 text-info",
neutral: "border-nx-line bg-nx-raised text-nx-ink-2",
```

Semantic class families available: `bg-/text-/border-` × `success`, `warning`, `warning-strong`, `info`, `destructive`, each with a `-foreground` pair.

### 2.2 Radius (config L191-200)

```
rounded-nx-sm       (6px)
rounded-nx-control  (8px)
rounded-nx-md       (10px)
rounded-nx-lg       (14px)
rounded-full  rounded-none
```
Logical corner forms work and must be used on edge-attached panels: `rounded-s-nx-lg`, `rounded-e-nx-lg`, `rounded-t-nx-sm`. See `dialog.tsx` L122 (`rounded-s-nx-lg` on the drawer variant) and `section-state.tsx` L128 (`rounded-t-nx-sm` on a placeholder column).

### 2.3 Depth (config L181-190)

```
shadow-nx-sm  shadow-nx-popover  shadow-nx-modal  shadow-nx-bar-top
shadow-nx-focus      ← focus ring, ALWAYS via focus-visible:
shadow-nx-glow       ← max ONE per screen
```

### 2.4 Motion (config L166-180)

```
duration-nx-micro  duration-nx-standard  duration-nx-panel
ease-nx-enter      ease-nx-exit
motion-reduce:transition-none    ← mandatory partner of every transition
motion-safe:                     ← gate for anything that moves position/scale
```

Keyframe animations that exist (config L201-229) — **this is the entire legal set**:
`animate-accordion-down`, `animate-accordion-up`, `animate-caret-blink`, `animate-nx-dot`, plus `tailwindcss-animate`'s `animate-in` / `animate-out` with `fade-in-0`, `fade-out-0`, `zoom-in-95`, `zoom-out-95`, `slide-in-from-*`, `slide-out-to-*`.

### 2.5 Z ladder (config L241-255) — never a raw `z-[…]`

```
z-base(0) z-raised(10) z-header(100) z-sticky(200) z-dropdown(900)
z-popover(950) z-blur(998) z-overlay(999) z-modal(1000) z-toast(1100) z-tooltip(1200)
```
The comment in the config states why: hand-picked numbers put a tooltip *behind* the dialog it lived in, and hid every toast fired from inside a modal.

### 2.6 Spacing

Tailwind's own step scale is the default. The settings-driven rhythm is `--spacing-unit`, written by `src/core/settings/dom-applicator.ts` L135 from `SPACING_MAP` (L64-69): `compact 0.5rem · default 1rem · comfortable 1.5rem · spacious 2rem`.

Page-level rhythm, the shipped form (`generic-crud-view.tsx` L713):
```tsx
<div className="flex flex-col" style={{ gap: "calc(var(--spacing-unit) * 1.5)" }}>
```
Component padding that must follow the setting reads `useSettings().spacingSize` and switches over literal classes (`card.tsx` L119-130: `p-4 / p-6 / p-8 / p-10`). Never interpolate a Tailwind class name — Tailwind only emits classes it can see as literal text (`page-header.tsx` L30-41 documents this).

### 2.7 Typography ladder (as shipped)

| Role | Class | Ink | Reference |
|---|---|---|---|
| Page title (h1) | `text-xl font-bold leading-tight tracking-tight text-balance` | `text-nx-ink` | `page-header.tsx` L94 |
| Card title (h3) | `text-lg font-semibold leading-none tracking-tight text-balance` (steps with fontSize setting) | inherits ink | `card.tsx` L143-174 |
| Dialog title | `text-lg font-semibold leading-tight tracking-tight` | `text-nx-ink` | `dialog.tsx` L249 |
| Body / description | `text-sm leading-relaxed text-pretty` | `text-nx-ink-2` | `card.tsx` L197 |
| Hint | `text-xs leading-relaxed` | `text-nx-ink-3` | `form.tsx` L136 |
| Error message | `text-xs font-medium leading-relaxed` | `text-nx-danger` | `form.tsx` L161 |
| Table head | `text-[13px] font-medium text-start` | `text-nx-ink-2` | `table.tsx` L173 |
| Meta label | `text-[11px] font-semibold uppercase tracking-wider` | `text-nx-ink-3` | `page-header.tsx` L124 |
| KPI figure | `text-3xl font-semibold leading-none tracking-tight tabular-nums` | `text-nx-ink` | `stat-card.tsx` L145 |

**A card title is never louder than the page's h1.** That inversion was a real shipped defect (`card.tsx` L147-150). Every number gets `tabular-nums`.

---

## 3. Forbidden patterns — with the exact grep and the exact fix

Run these from `d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src`. Counts are today's baseline, `*.tsx`, auth excluded.

### 3.1 Colour literals

| Grep | Today | Fix |
|---|---|---|
| `text-gray-` `bg-gray-` `border-gray-` | 3 / 4 files | `text-nx-ink-2` / `bg-nx-raised` / `border-nx-line` |
| `slate-` `zinc-` `neutral-` `stone-` | 2 files | same three |
| `text-blue-` `bg-blue-` | 1 / 2 files | `text-info` / `bg-info/10`, or `text-nx-accent` if it is *the* accent |
| `text-green-` `text-emerald-` `bg-green-` | 1 file | `text-success` / `bg-success/10` |
| `text-red-` `text-rose-` | 0 | `text-destructive` |
| `text-amber-` `text-yellow-` `text-orange-` | 1 file | `text-warning`, or `text-warning-strong` for the 4th ramp step |
| `text-purple-` `text-indigo-` `text-violet-` | 1 file | `text-nx-accent` — **never** a fixed violet; accent is workspace-owned |
| `-E "#[0-9a-fA-F]{6}"` | **80 files** | a token. If none fits, escalate. |
| `rgb(` `rgba(` `hsl(` `hsla(` in `.tsx` | — | `var(--nx-…)` or `hsl(var(--success))`; alpha via `color-mix` for nx, `/30` for semantic |
| `text-muted-foreground` `bg-muted` `border-border` `bg-background` `bg-card` | many | legacy shadcn layer — migrate to `text-nx-ink-2` / `bg-nx-raised` / `border-nx-line` / `bg-nx-ground` / `bg-nx-surface`. Live examples to fix: `BlockedIPsTable.tsx` L80, `LoginActivityChart.tsx` L76 & L103. |
| `gradient-primary` | `generic-crud-view.tsx` L791 | a `<Button>` with no className — the primary variant *is* the primary treatment |

### 3.2 Geometry & depth

| Grep | Today | Fix |
|---|---|---|
| `rounded-[` | 34 hits | nearest `rounded-nx-*` rung |
| `shadow-sm` `shadow-md` `shadow-lg` `shadow-xl` `shadow-2xl` | 165 hits | `shadow-nx-sm` / `-popover` / `-modal`; **or delete it** — a card does not float (`card.tsx` L11-13) |
| `shadow-[` | — | only three legal forms exist, all *inset*, all quoted in §5.4 |
| `drop-shadow` | — | delete |
| `backdrop-blur` | **56 files** | delete. The scrim pushes the page back by *taking light away* (`dialog.tsx` L88-92). The one sanctioned glass surface is the opt-in `cardStyle="glass"` (`card.tsx` L59-69). |
| `z-[` | 21 hits | the semantic ladder (§2.5) |

### 3.3 Motion

| Grep | Today | Fix |
|---|---|---|
| `animate-pulse` | **41 files** outside `skeleton.tsx` | Legal in **exactly one file**: `src/core/ui/skeleton.tsx` L50, and only as `motion-safe:animate-pulse`. Everywhere else → `<Skeleton shape="…"/>`, or a static `bg-nx-raised-2` block (`section-state.tsx` L58: `const BLOCK = "rounded-nx-md bg-nx-raised-2"`). A placeholder is the absence of data; **absence does not breathe.** |
| `animate-spin` | **101 files** outside `loading-spinner.tsx` | `<LoadingSpinner/>` or `<Button loading>`. A refresh glyph that spins before a retry is requested is banned by name (`error-message.tsx` L81-83). |
| `animate-bounce` `animate-ping` | 1 / 3 hits | delete |
| `transition-all` | — | scope it: `transition-[color,background-color,border-color,box-shadow]` (`button.tsx` L34, `card.tsx` L33-34) |
| `duration-[` `duration-300` `duration-500` `duration-700` `duration-1000` | 15+ hits | `duration-nx-micro/standard/panel` |
| `ease-in-out` `ease-linear` | — | `ease-nx-enter` (in) / `ease-nx-exit` (out) |
| a `transition-` with no `motion-reduce:` | — | append `motion-reduce:transition-none` |
| `animate-` with no `motion-safe:`/`motion-reduce:` | — | gate it (config L225-226 states this as a rule) |
| `hover:scale-` `hover:-translate-y-` `hover:shadow-` | — | hover = colour + hairline. Nothing lifts. |

### 3.4 Direction

| Grep | Today | Fix |
|---|---|---|
| `ml-` `mr-` | 92 / 123 hits | `ms-` / `me-` |
| `pl-` `pr-` | 48 / 29 hits | `ps-` / `pe-` |
| `text-left` `text-right` | 33 / 67 hits | `text-start` / `text-end` |
| `left-` `right-` (positioning) | — | `start-` / `end-` |
| `border-l` `border-r` | — | `border-s` / `border-e` |
| `space-x-` | — | `gap-` (works both axes, no `-reverse` bookkeeping — `dialog.tsx` L235) |
| `rounded-l-` `rounded-r-` | — | `rounded-s-` / `rounded-e-` |
| `<ChevronRight/>` as "next"/"forward" | — | resolve against `direction` from `useI18n()`, as `dialog.tsx` L128-130 does |

### 3.5 Composition & correctness

| Grep | Fix |
|---|---|
| `<table` / `<thead` / `<tbody` / `<th ` / `<td ` in a module file | `Table/TableHeader/TableBody/TableRow/TableHead/TableCell` from `@core/ui/table` |
| `<input` / `<textarea` / `<select` raw | `Input` / `Textarea` / `Select` from `@core/ui/*` |
| `<div role="dialog"` / hand-built overlay | `Dialog` / `AlertDialog` / `Sheet` / `DetailSheet` |
| `onClick` on a `<div>` or `<span>` without `role`+`tabIndex`+`onKeyDown` | a real `<button>`. If it must be a div, copy `stat-card.tsx` L192-201 exactly. |
| `<Icon/>` with no `aria-hidden` and no adjacent text | `aria-hidden="true"`, or an `aria-label` if it carries meaning |
| `focus:` without `focus-visible:` | `focus-visible:outline-none focus-visible:shadow-nx-focus` |
| `title="…"` used as the only tooltip | `Tooltip` + a real accessible name |
| An English string literal in JSX or a rendering prop | `t("namespace.key")` |
| `console.log` | `appLogger` (`@core/common/logger`) |

---

## 4. Canonical composition recipes

Ten surface kinds. Each names the exact components, the exact structure, and a real shipped file. **Deviating from these is the thing that made the app look incoherent. Do not improvise a variant.**

### 4.1 List view (a resource with CRUD)

**Compose:** `PageHeader` → `GenericCrudView` (which internally owns `GenericTable` + `GenericModal` + `GenericForm` + `ConfirmationDialog` + `LoadingSpinner` + `ErrorMessage` + `EmptyState`).

`src/core/crud/components/generic-crud-view.tsx` is the engine. Its state branches are the pattern (L703-708):

```tsx
if (viewModel.loading && viewModel.items.length === 0) {
  return <LoadingSpinner showText={false} />;
}
if (viewModel.error && viewModel.items.length === 0) {
  return <ErrorMessage message={viewModel.error} onRetry={viewModel.refresh} />;
}
```
and its empty branch routes through the shared anatomy (L810-813):
```tsx
emptyMessage={<EmptyState bare icon={Inbox} title={t("common.noData")} />}
```

**Three defects in that file you must NOT copy forward, and must fix when you touch it:**
* L714-724 hand-rolls a page header (`h1 text-2xl` + its own icon tile) instead of using `PageHeader`. `text-2xl` here is *louder than the system's h1*.
* L791 `className="gradient-primary"` on the Add button — a raw gradient class on the primary CTA.
* L848 / L871 `description={\`Add a new ${title.toLowerCase()} below.\`}` — hardcoded English in a bilingual app.

**`src/core/ui/page-header.tsx` currently has ZERO consumers.** Both grep hits (`TenantSettingsView.tsx` L95, `FeatureDefinitionPageHeader.tsx`) are module-local re-implementations of the same idea — that is the incoherence, in one grep. Adopting `PageHeader` is part of this phase's work:

```tsx
<PageHeader
  icon={Users}
  title={t("staff.list.title")}
  description={t("staff.list.description")}
  badges={<Badge variant="info">{t("common.beta")}</Badge>}
  meta={[{ label: t("staff.meta.total"), value: total }]}
  actions={<Button onClick={onCreate}>{t("common.add")}</Button>}
/>
```
It owns: the 48px accent icon tile (the page's single chromatic anchor, L83-89), the h1, the description at `max-w-[80ch]`, `ms-auto` actions, the ruled meta strip, and the tab slot.

### 4.2 Bespoke list / table inside a panel

**Compose:** `Card` → `CardHeader`(`CardTitle` + `CardDescription`) → `CardContent` → `SectionState` → `Table…`.

Shipped example: `src/modules/analytics/monitoring/security/src/presentation/components/BlockedIPsTable.tsx` L39-97.

```tsx
<Card className={cardClasses}>
  <CardHeader className="pb-2">
    <div className="flex items-center gap-2">
      <Shield className="h-4 w-4 text-warning" aria-hidden="true" />
      <CardTitle className="text-base">{t("security.blockedIPs.title")}</CardTitle>
    </div>
    <CardDescription>{t("security.blockedIPs.description")}</CardDescription>
  </CardHeader>
  <CardContent>
    <SectionState
      isLoading={isLoading} error={error} onRetry={onRetry}
      isEmpty={data.length === 0}
      emptyMessage={t("dashboard.blockedIPs.noBlocked")}
      height={200} skeletonType="rows" skeletonRows={5}
    >
      <Table>
        <TableHeader><TableRow>
          <TableHead>{t("dashboard.blockedIPs.ipAddress")}</TableHead>
          <TableHead variant="numeric">{t("dashboard.blockedIPs.attempts")}</TableHead>
        </TableRow></TableHeader>
        <TableBody>{data.map((ip) => (
          <TableRow key={ip.ipAddress}>
            <TableCell className="font-mono text-sm">{ip.ipAddress}</TableCell>
            <TableCell variant="numeric"><Badge variant="destructive">{ip.failedCount}</Badge></TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>
    </SectionState>
  </CardContent>
</Card>
```
One fix to apply when you touch that file: L80 `text-muted-foreground` → `text-nx-ink-2`; and prefer `variant="numeric"` over `className="text-center"` for count columns (it gives `text-end tabular-nums`, `table.tsx` L179/L234).

### 4.3 Detail view — row detail from a high-traffic list

**THE RULE** (`detail-sheet.tsx` L6-13): when a user opens one row out of many — a lead, a booking, an invoice — the detail renders in a `DetailSheet`. **Not a modal** (a modal steals the list, and triaging is a list-detail-list-detail loop). **Not a full page** (navigation throws away scroll, filters and selection).

**Compose:** `DetailSheet` → `DetailSheetHeader` → `Tabs`+`DetailSheetTabBar` → `DetailSheetBody` → `DetailSheetFooter`.

Reference implementation: `src/modules/billing/entitlements/leads/src/presentation/components/LeadDetailDrawer.tsx` (named as such at `detail-sheet.tsx` L37 and in the file's own doc block L110-121).

```tsx
<DetailSheet open={open} onOpenChange={onClose}
             title={lead.name} description={t("leads.detail.description")}
             width="lg" /* side="end" is the default and is RTL-correct */>
  <DetailSheetHeader>{/* name, status badge, meta */}</DetailSheetHeader>
  <Tabs value={activeTab} onValueChange={setActiveTab}>
    <DetailSheetTabBar>
      <TabsTrigger value="info">{t("leads.tabs.info")}</TabsTrigger>
    </DetailSheetTabBar>
    <DetailSheetBody>
      <TabsContent value="info"><DrawerTabInfo …/></TabsContent>
    </DetailSheetBody>
  </Tabs>
  <DetailSheetFooter>{/* tertiary uses me-auto; primary last */}</DetailSheetFooter>
</DetailSheet>
```
Widths are presets only (`sm/md/lg/xl` → `sm:max-w-md/xl/2xl/3xl`, L56-61). A bare `max-w-[700px]` **loses to the Sheet primitive's own `sm:max-w-sm` cap** and silently does nothing — that is why the presets are `sm:`-prefixed.

### 4.4 Detail view — a record that owns a page

**Compose:** `PageHeader` (with `meta` + `tabs`) → `Tabs` → sections, each section a `Card` + `SectionState`.

`PageHeader.meta` is the ruled figure strip (`page-header.tsx` L109-134); `PageHeader.tabs` takes a `<TabsList>` and already gives the first/last tab focus-ring room (L136-138).

### 4.5 Create / edit form

**Compose (declarative):** `GenericModal` → `GenericForm` with a `FieldConfig[]`. This is what `GenericCrudView` uses (L844-880).
**Compose (bespoke):** `Form` (react-hook-form provider) → `FormField` → `FormItem` → `FormLabel` → `FormControl` → the primitive → `FormDescription` → `FormMessage`.

`src/core/ui/form.tsx` is the anatomy:

```tsx
<FormField control={form.control} name="email" render={({ field }) => (
  <FormItem>                               {/* space-y-1.5 — L80 */}
    <FormLabel>{t("staff.form.email")}</FormLabel>   {/* goes text-nx-danger on error — L98 */}
    <FormControl>                          {/* sets id + aria-describedby + aria-invalid — L113-119 */}
      <Input type="email" placeholder={t("staff.form.emailPlaceholder")} {...field} />
    </FormControl>
    <FormDescription>{t("staff.form.emailHint")}</FormDescription>
    <FormMessage />                        {/* renders null when clean — L150-152 */}
  </FormItem>
)} />
```

`FormControl` sets `aria-invalid`, which is what drives the **entire** error skin on `Input`/`Textarea`/`Select` (`input.tsx` L40-43). You never hand-colour an invalid field. Every field state is already designed (`input.tsx` L9-19): rest = sunken `--nx-ground` behind a hairline; hover = hairline steps up; focus = accent border + `--nx-focus`; invalid = the same edge re-hued to `--nx-danger`; disabled = a flat `--nx-raised` slab with `--nx-ink-3` ink — **dedicated tokens, never opacity math**.

Form footer: same order law as every overlay — cancel/secondary first in DOM, primary last, `overlayFooterClasses` (`dialog.tsx` L79-80).

### 4.6 Dialog

**Compose:** `Dialog` → `DialogContent` → `DialogHeader`(`DialogTitle` + `DialogDescription`) → body → `DialogFooter`.
**Destructive/confirming:** `ConfirmationDialog` (`src/core/ui/confirmation-dialog.tsx`) — never a hand-built one.

`dialog.tsx` exports the shared overlay language so Dialog/AlertDialog/Sheet cannot drift again (L18-28) — compose these, never retype them:

```
overlayScrimSurfaceClasses  "fixed inset-0 z-overlay bg-scrim"
overlayScrimClasses         + 200ms fade in / micro fade out
modalSurfaceClasses         "gap-4 border-nx-line bg-nx-popover p-6 text-nx-ink shadow-nx-modal"
modalMotionClasses          enter 200ms/ease-enter, exit micro/ease-exit, fade+zoom only
overlayCloseButtonClasses   "absolute end-4 top-4 … h-8 w-8 … focus-visible:shadow-nx-focus"
overlayHeaderClasses        "flex flex-col gap-1.5 pe-8 text-start"
overlayFooterClasses        "flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end"
```

The footer order law (L71-78): **DOM order = cancel/secondary first, primary last.** At ≥sm the primary lands on the inline-end edge (RTL free); below sm the column reverses so the primary stacks on top where the thumb is.

The close control is a real 32px button with `type="button"` and a translated `sr-only` name (L219-222):
```tsx
<DialogPrimitive.Close type="button" className={overlayCloseButtonClasses}>
  <X className="h-4 w-4" aria-hidden="true" />
  <span className="sr-only">{t("common.close")}</span>
</DialogPrimitive.Close>
```
A dialog whose confirmed action is in flight stops being dismissable (`confirmation-dialog.tsx` L112-118) — Escape must not orphan a half-finished delete.

`variant="drawer"` exists on `DialogContent` (L109) for edge-pinned panels. Never smuggle positioning in through `className`.

### 4.7 Empty state

**Compose:** `EmptyState` from `@core/ui/empty-state`. Never a `<p>No data</p>`.

```tsx
<EmptyState
  icon={Inbox}
  title={t("staff.empty.title")}
  description={t("staff.empty.description")}
  action={<Button onClick={onCreate}>{t("staff.empty.cta")}</Button>}
  size="md"   // sm = in-panel, md = page section, lg = full page
  bare        // when already inside a Card — drops the dashed container
/>
```
The action slot is **part of the contract, not an afterthought** (L5-8): an empty state that only says "no data" wastes the one moment the user is most willing to act. Omit `action` only when the user genuinely cannot act. The component's only decoration is a dashed `border-nx-line` on `bg-nx-hover` (L92).

### 4.8 Loading state

Three sanctioned shapes. Pick by what is arriving:

1. **A whole page / a blocking wait** → `<LoadingSpinner/>` (`loading-spinner.tsx`). It carries `role="status" aria-busy aria-label={t("common.loading")}` (L152-155). `size="inline"` rides `currentColor` for in-button use; `<Button loading>` does this for you (`button.tsx` L195-201).
2. **A known layout that is about to fill** → `<Skeleton shape="…"/>`. Shapes: `block · text · title · circle · control · chip` (`skeleton.tsx` L17-30). `shape="text" lines={3}` ends the last line short at `w-3/5` like a real paragraph.
3. **A dashboard section** → `<SectionState isLoading …>` with `skeletonType="chart" | "rows" | "cards"`.

The law, stated twice in the source (`section-state.tsx` L18-21, `stat-card.tsx` L84-87): **placeholders do not pulse.** They are static `bg-nx-raised-2` fill steps carrying the *hairline structure of the thing they stand in for*, so the layout does not jump when data lands. The chart placeholder draws a framed plot with a ruled baseline and seven fixed-height columns (L63, L118-131) — fixed, not random, so it does not reshuffle on re-render.

A skeleton is decorative by default and self-hides (`skeleton.tsx` L44-48): `aria-hidden` unless the caller gave it `role`/`aria-label`/`aria-labelledby`.

### 4.9 Error state

**Compose:** `ErrorMessage` (`@core/ui/error-message`) — glyph tile, message, retry. Same skeleton as `EmptyState`, tinted with the measured destructive token.

```tsx
<ErrorMessage size="sm" message={t("common.error")} onRetry={refetch} />
```
`role="alert"` (L47); the tile is `border-destructive/30 bg-destructive/10 text-destructive` (L57); the retry glyph is **explicitly static** (L81-83) — the ring only turns once a retry is in flight, and that spinner is `Button`'s own loading state.

For a whole-module crash: `ModuleErrorBoundary` / `ErrorBoundary` (`@core/ui/module-error-boundary`, `@core/ui/error-boundary`).
For an inline severity banner: `Alert` with `variant="destructive" | "warning" | "success" | "info"` (`alert.tsx` L41-50). Note the rule at L23-26: **severity never floods the body text with its own colour** — red copy on a red wash is the least readable thing an error can do. Ink stays neutral; severity speaks through glyph + hairline + wash.

### 4.10 Card

**Compose:** `Card` → `CardHeader`(`CardTitle`, `CardDescription`) → `CardContent` → `CardFooter`.

A card is **structure, not furniture** (`card.tsx` L7-9): a hairline edge on a surface step, and nothing else at rest. Default skin (L100-106):
```tsx
cn(CARD_BASE, CARD_MOTION, "border border-nx-line bg-nx-surface", "hover:border-nx-line-hi")
```
Hover **brightens the hairline**. Only `cardStyle="elevated"` — a user setting whose entire point is that it floats — is allowed a resting shadow (L89-98). Padding follows `spacingSize` automatically; do not pass your own `p-*` unless you have a stated reason.

### 4.11 KPI / stat

**Compose:** `StatCard`. Never draw a number by hand — this pattern was re-implemented at least ten times with incompatible prop shapes (`stat-card.tsx` L5-9).

```tsx
<StatCard
  label={t("dashboard.kpi.totalUsers")}
  value={Number(v).toLocaleString()}
  icon={Users}
  tone="success"                 // neutral | success | warning | danger | info
  trend={{ value: -4, label: t("dashboard.kpi.vsLastWeek") }}
  invertTrend                    // for churn/errors/cost, where a fall is good
  tooltip={conversionTip}
  isLoading={isLoading}
/>
```
The figure is the hero at `text-3xl`; the tone tile is demoted to the inline end; the delta is a **bordered chip with an explicit sign** so direction survives colour-blindness and a greyscale print (L14-18, L155-164).

Grid recipe (`KPICardsSection.tsx` L128, L132-140):
```tsx
const gridClass = "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
// loading: same grid, same count, <StatCard isLoading …/> — the grid never resettles
```

### 4.12 Table

Primitives: `Table · TableHeader(sticky?) · TableBody · TableFooter · TableRow · TableHead · TableCell · TableCaption` (`src/core/ui/table.tsx`).

Everything you would otherwise hand-roll is already a prop:
* `<TableHeader sticky>` — pins inside the Table's own `overflow-auto`, opaque `bg-nx-surface`, hairline as an inset shadow (L54-61).
* `<TableRow selected clickable disabled striped>` — selection is `bg-nx-accent-wash` plus a 2px inset accent bar on the **inline-start** edge, written as an `ltr:`/`rtl:` pair so it stays on the leading edge (L115).
* `<TableHead sortable sortDirection="asc" variant="numeric">` — emits `aria-sort`, one chevron flipped by transform, and the unsorted affordance hidden at rest and faded in on `group-hover`/`group-focus-visible` (L156-207).
* `<TableCell variant="numeric">` — `text-end tabular-nums`.
* Density rides `settings.spacingSize` automatically (L22-26).

Skins are settings-driven via `[data-table-style]` (`globals.css` L4270-4340): `default · zebra · bordered · minimal`. **Do not hand-stripe rows.** "compact" is not a skin — density is the spacing axis.

### 4.13 Chart

**Recharts through `@core/ui/chart` is PRIMARY for all new chart work.** `@core/ui/charts/generic-chart.tsx` (Chart.js) is **LEGACY: kept working, not extended** (`chart.tsx` L6-10, `charts/generic-chart.tsx` L3-8).

**Compose:** `Card` → `CardHeader` → `CardContent` → `SectionState` → `ChartContainer` → Recharts nodes → `ChartTooltip`/`ChartTooltipContent`.

Shipped example: `src/modules/analytics/monitoring/dashboard/src/presentation/components/LoginActivityChart.tsx` L72-126.

Colour comes from slots, never hex:
```tsx
import { chartColor, chartPalette, CHART_TOKEN_PALETTE } from "@core/ui/chart";
const chartConfig: ChartConfig = {
  successCount: { label: t("dashboard.loginActivity.successful"), color: chartColor(2) },
  failedCount:  { label: t("dashboard.loginActivity.failed"),     color: chartColor(5) },
};
```
Then reference `var(--color-successCount)` in `stroke`/`fill` — `ChartContainer` emits those per-series vars.

**The chrome law** (`chart.tsx` L17-19): *axes, grids, cursors and legends are hairlines and quiet ink; the SERIES is the only loud thing on the canvas. Nothing on a chart moves at rest.* `ChartContainer` already applies the whole `CHART_CHROME` block (L100-142) — axes → `stroke-nx-line`, ticks → `fill-nx-ink-3 tabular-nums`, grids → `stroke-nx-line`, pie gaps → `stroke-nx-surface`, keyboard focus → `shadow-nx-focus`. **Never re-style Recharts by selecting on a literal** (`[stroke='#ccc']`) — that was the old bug; target the structural class names.

Two fixes to apply in `LoginActivityChart.tsx` when you touch it: L76 `text-muted-foreground` → `text-nx-ink-2`; L103 `className="stroke-muted"` → delete (the container already strokes the grid with `--nx-line`).

Canvas/Chart.js call sites cannot read `var()` — they must resolve tokens at call time via `readToken` (HSL triplets) or `readShellToken` (complete `--nx-*` values). Wrapping an `--nx-*` value in `hsl()` produces an invalid colour and Chart.js silently falls back to its own `#666` (`charts/generic-chart.tsx` L47-55).

---

## 5. Motion policy

### 5.1 The scale — three durations, two curves, nothing else

| Step | Token / class | Use |
|---|---|---|
| micro 140ms | `duration-nx-micro` | hover, press, focus, colour/edge changes, sort chevron, tab underline, row hover |
| standard 200ms | `duration-nx-standard` | overlay **enter**, scrim fade, badge status flip, page-content fade-in |
| panel 300ms | `duration-nx-panel` | large panel/rail geometry, workspace accent sweep |

Enter uses `ease-nx-enter`. Exit uses `ease-nx-exit` **at ~2/3 of the enter duration** — i.e. an overlay enters at `duration-nx-standard ease-nx-enter` and leaves at `data-[state=closed]:duration-nx-micro data-[state=closed]:ease-nx-exit` (`dialog.tsx` L51-52).

### 5.2 What is allowed to animate

* **Colour, background-colour, border-colour, box-shadow** — the default. Always as a scoped property list, never `transition-all`.
* **Opacity** — crossfades; the one movement reduced motion keeps.
* **Overlay enter/exit** — fade + `zoom-in-95/zoom-out-95` from the trigger origin. **Nothing slides in from an edge** except a genuine edge-attached panel (Sheet/drawer), whose slide direction resolves against the live writing direction (`dialog.tsx` L128-130).
* **Rotation** — only inside a real loader.
* **Height** — only the accordion tokens.

### 5.3 What must NEVER animate

* Anything **idle**. No `animate-pulse` outside `skeleton.tsx`; no perpetual spin/bounce/ping; no shimmer sweep; no gradient travelling across a box; no breathing placeholder.
* **A button, card or badge lifting.** No `hover:scale-*`, no `hover:-translate-y-*`, no hover drop-shadow. A button does not float (`button.tsx` L23-26). A badge is a **reading, not a control** — it never hovers, never lifts, never casts a shadow (`badge.tsx` L6-7).
* **Layout properties** — `transition-all` at 300ms on a card animated layout during resize and reflow for no visual gain (`card.tsx` L35-36).
* **The primary button's fill on hover.** `--nx-accent-fill` is pinned at the lightness that holds 4.84:1 against `--nx-on-fill`; brightening it trades contrast for feedback (`button.tsx` L51-55). Hover closes an accent *edge* instead.
* **A retry/refresh glyph before a retry is in flight** (`error-message.tsx` L81-83).

### 5.4 Press — the three legal inset shadows

Press is the lit edge closing around the control plus a 1px scrim depression — the one transform-free way to feel a click.

```tsx
// generic (button.tsx L36)
"active:shadow-[inset_0_0_0_1px_var(--nx-accent),inset_0_1px_2px_0_var(--nx-scrim)]"
// destructive presses in its own hue (button.tsx L62)
"active:shadow-[inset_0_0_0_1px_hsl(var(--destructive-foreground)/0.45),inset_0_1px_2px_0_var(--nx-scrim)]"
// activatable card (stat-card.tsx L206)
"active:shadow-[inset_0_0_0_1px_var(--nx-accent)]"
```

### 5.5 Reduced motion — two gates, both mandatory

1. OS: `prefers-reduced-motion`.
2. In-app: `data-reduced-motion="true"` on `<html>` and `data-animation="none|minimal|moderate|high"` (`globals.css` L1564-1579).

Every transition ships `motion-reduce:transition-none`. Every *movement* (position/scale/slide) is gated behind `motion-safe:`; crossfades stay. Reduced motion strips movement — it does not remove the state change (`globals.css` L4148-4151).

Where a settings-driven `hover:` rule out-specifies a plain `motion-reduce:` utility, use the scoped important guard, and only there (`card.tsx` L36-42):
```tsx
const REDUCED_MOTION_GUARD = "motion-reduce:!transform-none motion-reduce:!transition-none";
```

### 5.6 The glow budget

`shadow-nx-glow` / `--nx-glow`: **one element per screen, maximum.** It marks the single active thing. Ambient page washes exist in exactly one place — the hub launcher (`nexus-layout.tsx` L143-172) — at sub-glow strength, and they are not a pattern to copy.

---

## 6. Localization — how `t()` works here

### 6.1 The hook

```tsx
import { useI18n } from "@core/providers/i18n-provider";

const { t, language, direction, setLanguage } = useI18n();
```
`t(key: string, params?: Record<string, string|number>): string` — `src/core/providers/i18n-provider.tsx` L110-142.

* Keys are dot paths into the merged dictionary: `t("common.loading")`, `t("dashboard.kpi.totalUsers")`.
* Interpolation supports **both** `{{param}}` and `{param}` (L127-132): `t("staff.deleteWarning", { name: staff.name })`.
* A missing key returns the bare key and `console.warn`s **once** in dev (L47-54). In production it returns the key and never throws.
* `useI18n()` outside the provider (SSR/prerender) returns an identity `t` (L200-215), so a component must never crash on it.

### 6.2 Every string. No exceptions.

Localize: visible copy, `title`, `description`, `placeholder`, `aria-label`, `sr-only` text, `confirmText`/`cancelText`, empty-state titles, error messages, toast bodies, tooltip text, table column labels, badge labels, chart series labels.

The shipped proof that `sr-only` counts (`dialog.tsx` L216-218): the close button's label *"was a hardcoded English string that screen readers announced untranslated in the Arabic build."*

Live examples to copy:
```tsx
aria-label={t("common.loading")}                       // section-state.tsx L83
emptyMessage ?? t("common.noData")                     // section-state.tsx L152
<ErrorMessage message={t("common.error")} …/>          // section-state.tsx L139
{t("common.retry")}                                    // error-message.tsx L84
label={t(kpi.labelKey)}                                // KPICardsSection.tsx L161
```

Core keys that already exist and must be reused rather than re-invented (`src/core/locales/en.ts`): `common.loading` L328 · `common.noData` L330 · `common.error` L331 · `common.retry` L333 · `common.close` L297 · `common.cancel` L317 · `common.save` L305 · `common.saveChanges` L310 · `common.status` · `common.add` · `common.edit` · `common.view` · `common.delete` · `common.confirm` · `common.refresh` · `common.clearSelection` · `common.confirmDelete` · `common.deleteWarning`.

### 6.3 Adding keys

Module locales live at `<module>/locales/index.ts` exporting `{ en, ar }`, and are **eagerly** merged at import time by `src/core/locales/module-registry.ts` (zero flash on first render). To add a module: add the import + spread line there. **Both languages, same commit.** A key that exists in `en` and not in `ar` is a shipped defect in a bilingual product.

`deepMerge` is used so modules sharing a top-level namespace never clobber each other's keys (`i18n-provider.tsx` L91-98).

### 6.4 Numbers, dates, currency

Numbers: `Number(v).toLocaleString()` (`KPICardsSection.tsx` L166) and `tabular-nums` on the element.
Dates: `formatDateUtc` / `formatDateTimeUtc` from `@core/common/utils`. Never `new Date().toString()` in JSX.
Currency: `useConvertedAmount().formatDisplay(amount, "USD")`.

---

## 7. RTL — the requirement and the exact class names

Arabic is a first-class build. `direction` flips `<html dir>` and swaps the font class (`i18n-provider.tsx` L145-159). RTL correctness is achieved **by construction**, not by a mirrored stylesheet.

### 7.1 The substitution table — memorize it

| Never | Always |
|---|---|
| `ml-4` / `mr-4` | `ms-4` / `me-4` |
| `pl-4` / `pr-4` | `ps-4` / `pe-4` |
| `left-4` / `right-4` | `start-4` / `end-4` |
| `text-left` / `text-right` | `text-start` / `text-end` |
| `border-l` / `border-r` | `border-s` / `border-e` |
| `rounded-l-*` / `rounded-r-*` | `rounded-s-*` / `rounded-e-*` |
| `space-x-2` | `gap-2` |
| `-ml-px` | `-ms-px` |
| `justify-start/end` on a physical assumption | `justify-start/end` is already logical — keep it, and let `ms-auto` do the pushing (`page-header.tsx` L106) |
| `translate-x-*` for a slide | a logical `slide-in-from-*` resolved against `direction` |

Shipped proof this matters (`alert.tsx` L10-16): Alert used `left-4`/`pl-7`, so *every alert in the product put its glyph on the wrong side in Arabic and overlapped its own text*. It is now `[&>svg]:start-4` + `[&>svg~*]:ps-7`.

### 7.2 Where a logical property does not exist

Three cases, and only three:

**(a) Physical animation keyframes.** `tailwindcss-animate`'s slides are physical, so resolve against the live direction (`dialog.tsx` L115-131):
```tsx
const { t, direction } = useI18n();
const isRtl = (dir || direction) === "rtl";
isRtl
  ? "motion-safe:data-[state=open]:slide-in-from-left motion-safe:data-[state=closed]:slide-out-to-left"
  : "motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=closed]:slide-out-to-right"
```

**(b) `box-shadow` offsets.** Use the `ltr:` / `rtl:` variant pair (`table.tsx` L115):
```tsx
"ltr:[&[data-state=selected]>td:first-child]:shadow-[inset_2px_0_0_var(--nx-accent)]
 rtl:[&[data-state=selected]>td:first-child]:shadow-[inset_-2px_0_0_var(--nx-accent)]"
```

**(c) A component that must know the direction.** Read it from the hook and set `dir` on the element (`table.tsx` L33-36):
```tsx
const { direction } = useI18n();
<div className="relative w-full overflow-auto" dir={dir ?? direction}>
```

### 7.3 Directional icons

A chevron/arrow that means **next / back / forward / expand-inline** must mirror. Either resolve the component against `direction`, or rotate it with an `rtl:` variant. A chevron that means **up/down** (sort, disclosure) does not mirror — `table.tsx` L190-196 rotates it by state, not by direction, and that is correct.

Icon-only controls always carry a name: `aria-label` or an `sr-only` span, and the glyph itself gets `aria-hidden="true"`.

### 7.4 Component APIs are already logical — use them

* `DetailSheet side="start" | "end"` (default `"end"`). Physical sides are deliberately not exposed (`detail-sheet.tsx` L78-82).
* `SheetContent side` accepts `"start" | "end"` and resolves them (`sheet.tsx` L66, L89-98).
* `overlayCloseButtonClasses` uses `end-4`.
* `DetailSheetHeader` uses `ps-6 pe-12`.

---

## 8. The review checklist (paste this into every PR)

```
[ ] grep -E "#[0-9a-fA-F]{6}|rgba?\(|hsla?\(" on changed .tsx        → 0
[ ] grep -E "(text|bg|border|from|to)-(gray|slate|zinc|neutral|stone|red|orange|amber|
    yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]"  → 0
[ ] grep -E "text-muted-foreground|bg-muted|bg-card|bg-background|border-border"      → 0
[ ] grep -E "rounded-\[|shadow-(sm|md|lg|xl|2xl)\b|drop-shadow|backdrop-blur|z-\["    → 0
[ ] grep -E "animate-(pulse|bounce|ping|spin)"                        → 0 (Skeleton/LoadingSpinner only)
[ ] grep -E "transition-all|duration-\[|duration-(300|500|700|1000)|ease-(in|out|linear|in-out)" → 0
[ ] every transition- has motion-reduce:transition-none; every animate- has a motion-safe/reduce gate
[ ] grep -E "\b(ml|mr|pl|pr)-|text-(left|right)|\b(left|right)-[0-9]|space-x-|border-(l|r)\b" → 0
[ ] no raw <table>/<input>/<textarea>/<select>/hand-built dialog/hand-built skeleton
[ ] every interactive element: real button/link + focus-visible:shadow-nx-focus + accessible name
[ ] every decorative icon: aria-hidden="true"
[ ] loading + empty + error branches all present and composed from the primitives
[ ] every user-visible string via t(); EN and AR both added in the same commit
[ ] screenshot in dark AND light, EN AND AR
```

---

## 9. Precedence

1. **This document** for the nexus/product surface.
2. `src/core/ui/*` source comments — they carry the *why* and were written against real defects; where a comment contradicts this document, the comment is evidence and this document is corrected, not ignored.
3. `globals.css` L4065-4152 (the nx block header) — the token law and the measured contrast table. **Never re-derive those numbers.**
4. Root `DESIGN.md` ("Aurora Refined") is scoped to **signup/onboarding** and the `--sx-*` vault surface, which are frozen. Its bans (no purple glow on CTAs, no gradient text on headings, no glassmorphism as default, semantic z-scale, 150-250ms ease-out, reduced-motion fallback on every animation) are consistent with this document and remain in force. Its **palette** (`BRAND_TOKENS`, `#A855F7`, `#7C3AED`) is **not** the product palette — the product accent is workspace-owned `--nx-accent`.

Ten builders following this document produce one app. Ten builders improvising produce what the product owner just described.