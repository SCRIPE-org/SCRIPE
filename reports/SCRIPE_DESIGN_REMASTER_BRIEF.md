# SCRIPE — Design Remaster Brief

> Paste the block below to a fresh Claude session with the `SCRIPE-Frontend`
> codebase attached. It is written to be handed over verbatim.

---

## THE PROMPT

You are the design lead for **SCRIPE**, a multi-tenant Sports Operations OS
(facility booking, multi-sport academy operations, football intelligence). The
codebase is attached. I want a **remaster**, not a retouch — and I want it
argued for, not asserted.

### Load these skills first, in this order

1. `superpowers:brainstorming` — before any code, to pressure-test direction.
2. `impeccable:impeccable` — read `reference/product.md` (this is app UI, where
   design SERVES the product, not brand marketing). Then run `critique` on the
   surfaces below before proposing anything.
3. `design-taste-frontend-v1` and `frontend-design` — for the aesthetic
   point of view and the anti-generic discipline.
4. `dataviz` — mandatory before touching a single chart.
5. `ui-a11y` / `wcag-audit-patterns` — contrast and keyboard paths are
   acceptance criteria here, not polish.
6. `i18n-localization` — every screen ships in English and Arabic.

### Read before you design

- `DESIGN.md` — the committed system. Two design languages live here: **Aurora
  Refined** governs signup/auth, **EDGE** governs the authenticated app. Do not
  merge them; do not let one leak into the other.
- `src/app/globals.css` — the `--edge-*` token block at the foot.
- `tailwind.config.js` — the `edge` colour group and the semantic `zIndex`
  ladder. Use the names. A raw `z-[9999]` is a decision made without seeing the
  other layers.

### Non-negotiable constraints

These are not style preferences. Breaking one is a defect.

1. **Never invent a colour.** Read a token. `--edge-accent` (accent-as-text) and
   `--edge-accent-fill` (accent-as-fill) are deliberately two tokens because
   they have opposite contrast duties.
2. **The workspace owns the accent.** Hue and chroma come from the database as
   OKLCH and are published to `<html>`. Lightness is chosen **per theme in CSS**
   — dark 0.68, light 0.46 — and those numbers are the worst case across all 24
   hues, because a workspace can pick any hue. Never hardcode a lightness in JS.
3. **Never build alpha by string concatenation.** `` `${colour}CC` `` is invalid
   CSS for an `oklch()` value and browsers drop the declaration in silence. This
   bug currently makes two production loaders render *nothing*. Use
   `oklch(... / 0.14)` or `color-mix()`.
4. **No `dark:` variant on a semantic token.** It already resolves per theme.
5. **Logical properties only.** `border-s`, `ms`, `pe`, `inset-inline-start`.
   Arabic is a first-class locale, not an afterthought. **Exception, and it is a
   product decision: the ON position of a switch is physically RIGHT in both
   locales.** Do not "fix" it.
6. **Never animate `width`/`height`** for progress or reveal. Use `transform`.
7. **Contrast is measured, not asserted.** Body ≥ 4.5:1, large/non-text ≥ 3:1,
   in **both** themes and against **every** theme surface (there are 33).
8. **Every animation needs a `prefers-reduced-motion` path.**
9. **Nothing under `src/core/ui/layout/nexus/` may change.** It is the frozen
   fallback shell.

### What to remaster — EVERYTHING. No selection, no sampling.

Remake **every component in the library and every page and sub-page**. The list
below is a map of the territory and its known problems, not a scope limit: if a
component exists in this codebase and is not named here, it is still in scope.
Assume nothing is finished.

For every item: interrogate what it is *for*, what state it can be in, and what
the user is trying to do — then design. Include **empty, loading, error,
partial, permission-denied and RTL** states. A component designed only in its
happy state is not designed.

**1. The shell (`src/core/ui/layout/scripe/`)** — rail, panel, topbar, launcher.
Identity appears exactly once, at the foot of the rail. Below 900px the panel
overlays rather than taking a column. Challenge the geometry: it was inherited
from the old shell to preserve muscle memory. Is that still the right trade?

**2. The settings view** — the worst surface in the product, and I want it
rebuilt. It is 7 top tabs → up to 12 sub-tabs over ~5,750 lines exposing **62
settings and roughly 430 discrete option choices** (51 layout templates, 23
colour themes, 17 backgrounds, 27 select styles…). There is no search, no
per-section reset, no hierarchy, one tab contains zero settings, and 51 layout
cards are non-focusable `<div onClick>`. Do not reskin the tabs. **Rethink the
information architecture**: what does a real admin come here to change, and how
many of these 430 choices earn their place?

**3. Forms, dialogs and containers.** Today `GenericCrudView` hard-wires every
create and edit into a 512px dialog — the `size` prop is dead code — so a
1-field form and a 30-field, 3-tab form render identically. Design the
**decision rule** (dialog vs side sheet vs full detail page) from form
complexity, then design all three containers and `GenericForm` itself
(sections, two-column, validation, dirty state, destructive confirmation).

**4. Charts.** Read the `dataviz` skill first. There are two chart systems
(Recharts for production dashboards, Chart.js + hand-rolled DOM for the
showcase). Value-on-hover must work on **mouse, touch, keyboard and screen
reader** — `ChartPoint` in `charts/chart-tooltip.tsx` is the pattern. Series
colour must survive a theme switch and a tenant palette change. Adjacent series
need to be distinguishable, including for the ~8% of men with colour-vision
deficiency.

**5. Loading and motion.** The post-login loader, workspace transition, route
loading, table and list skeletons, button pending states. A skeleton must match
the shape of what it replaces — a grey box is a placeholder for nothing.
Design the *choreography* of first paint after sign-in.

**6. Profile, app launcher, notification panel, command palette** — every page
and sub-page.

**7. The component library end to end.** Button, input, select, multi-select,
table, tabs, badge, tooltip, toast, dropdown, drawer, pagination, progress,
stat card, page header, empty state, date picker, file upload, rich text editor.
The shadcn primitive layer is still stock and has only just been given access to
the design tokens — treat it as unexplored territory.

### How I want it delivered

- **An argued point of view first.** Name the aesthetic direction in a sentence
  and say what it rejects. If the answer is guessable from the category
  ("sports SaaS → energetic blue"), it is the training-data reflex — go again.
- **Show me the reasoning where it is non-obvious.** I would rather read one
  paragraph on why the settings IA collapses to N groups than ten screenshots.
- **Real, working code** against the actual tokens and components. Not mockups.
- **Both themes and RTL for every screen.** Not a variant at the end.
- **Measured contrast** for anything new.
- **Flag anything you cannot verify** rather than asserting it.

### The bar

If someone screenshotted this with the logo removed and could tell an AI
generated it, it failed. Equally: if it is beautiful and an operations manager
cannot find the booking conflict in three seconds, it also failed. This is a
tool people use for eight hours a day, not a landing page.

Be genuinely creative. Take one real aesthetic risk and defend it.

---

## Context worth giving the design session

Findings from an 8-track audit (79 agents), so the session does not rediscover them:

| Area | State |
|---|---|
| `core/ui` | 198 components; **76% never touched** by the design work, because the `--edge-*` tokens were CSS-only and unreachable from a class until now |
| Settings | 62 settings, ~430 option choices, 7→12 nested tabs, no search, one empty tab |
| Forms | Every CRUD form is a 512px dialog; the `size` prop is dead code |
| Charts | Production tooltips fine; heatmap/treemap were mouse-only (now fixed); funnel/timeline have no hover; showcase charts still hardcode hex |
| Loaders | Post-login loader and workspace transition build alpha by string concat → **invalid CSS, renders nothing today** |
| Stacking | Repaired: toasts used to render behind modals |
| Toasts | **Three systems live**: `enhanced-toast` (100 files), `use-toast` (13), `sonner` npm (4) |
