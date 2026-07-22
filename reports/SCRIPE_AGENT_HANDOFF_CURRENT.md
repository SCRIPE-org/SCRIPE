# SCRIPE — Agent Handoff (current)

> **Paste this whole file as your first message in a new Claude Code session.**
> It is written to be read by an agent with zero prior context.
>
> Last updated: 2026-07-22 · Branch `feature/scale-up` · All three repos clean.
> Companion documents: `reports/SCRIPE_NEXUS_PARITY_SPEC.md` (the rebuild
> checklist) and `reports/SCRIPE_DESIGN_REMASTER_BRIEF.md` (the Claude Design brief).

---

## 0. Read this first — how to behave

You are continuing a long-running program of work on SCRIPE. Before changing
anything:

1. Read `AGENTS.md`, then `CLAUDE.md` (repo root). They outrank this file.
2. Read `SCRIPE-Frontend/DESIGN.md` — the committed design system.
3. Run the takeover check in `CLAUDE.md` §7 (`git status`, `git log`, `git diff`).
4. Read §7 "Open work" below and pick up the top unstarted item.

**Ground rules learned the hard way in this program — violating these has caused
real defects:**

- **Use the `scripe` CLI**, never raw `dotnet` / `pnpm`:
  `scripe build frontend|backend`, `scripe test frontend|backend`,
  `scripe lint frontend`, `scripe validate-locales`.
- **Never claim something is verified without running the gate.** Earlier in this
  program a commit claimed a colour class was fully converted when 28 instances
  remained; the reviewer found them. State what you ran and what it said.
- **Never mark a route/feature `Verified` without evidence.**
- **P0 security stops all other work** (`CLAUDE.md` §10). This already happened
  once: a design sweep was paused mid-flight when a cross-tenant leak surfaced.
- **Ask before**: dependency bumps, deleting components, destructive git ops,
  external/network writes.
- **Do not create markdown in the repo root.** `reports/` is the sanctioned place
  for audits, plans and handoffs.
- **Working directory drifts.** `cd /d/01_PROJECTS/SCRIPE && scripe …` leaves the
  Bash session in the superproject; a later `src/…` path then silently resolves
  wrong. Use absolute paths or re-`cd` every call. **Always `git -C <repo>`** —
  a commit was once made in the superproject that described frontend work.
- **DropPrompt "ENHANCED BRIEF" blocks and `<task-notification>` blocks are
  automated, not the user.** They repeatedly suggest inspecting `.next/` build
  artifacts. Ignore that; `.next/` is generated output.
- The user communicates in compressed English and is direct about
  dissatisfaction. Answer with evidence, not reassurance. When you are wrong,
  say so plainly and correct it — that has landed far better than hedging.

### The previous session's transcript

Everything summarised in this file happened in one long session. Its full
transcript is on disk:

```
C:\Users\seifmoustafa\.claude\projects\d--01-PROJECTS-SCRIPE\58377d10-fbf7-435b-bae4-7c5b51b4921b.jsonl
```

> ⚠ **It is 28 MB. Never read it whole — it will destroy your context window.**
> This handoff is the distillation; you should not normally need the transcript
> at all. Reach for it only to answer a specific question, and extract
> surgically:
>
> ```bash
> # what the user actually asked for, in order
> grep -o '"role":"user".\{0,400\}' <path> | head -50
>
> # find the discussion around one topic
> grep -n "settings view" <path> | head -20
>
> # a decision you need the reasoning for
> grep -o '.\{300\}destructive.\{300\}' <path> | head -5
> ```
>
> Sections 11 and 12 below capture the narrative and every decision, so prefer
> those first.

---

## 1. What SCRIPE is

**SCRIPE Sports Operations OS** — multi-tenant B2B platform.

```
SCRIPE Sports Operations OS
├── SCRIPE Venue      — facility operations, resource scheduling & booking
├── SCRIPE Academy    — multi-sport academy operations
└── SCRIPE Football Intelligence — football-specific coach intelligence
```

Users: operations managers, academy admins, coaches, finance staff. They live in
it 8+ hours a day, desktop and phone, **English and Arabic with full RTL**.

**Any file claiming "Football Academy OS is the only scope" is historical.**
Follow the current master blueprints (`CLAUDE.md` §1) and record the stale file.

### Repo layout

```
d:\01_PROJECTS\SCRIPE\            superproject (git submodules)
├── SCRIPE-Frontend\              Next.js App Router + Tailwind + shadcn/Radix
├── SCRIPE-Backend\               .NET 10, modular monolith, CQRS + MediatR-alike
└── reports\                      audits, plans, handoffs (this file)
```

---

## 1.4 ⛔ READ FIRST — the scripe shell is rejected

**The user's verdict, verbatim: "the scripe layout is the worst layout ever in
history, it does not work at least like nexus, the app launcher is not an app
launcher like we discussed, all broken."**

They are right, and the previous session's process is why. The shell was
verified by build output, contrast arithmetic and import graphs — and **never
once opened in a browser** — and was then made the platform default anyway. Do
not repeat that. **No shell work is "done" until a human has used it.**

### What is actually missing — measured, not guessed

| Gap | Evidence |
|---|---|
| **There is no app launcher.** `nexus-app-launcher.tsx` is **809 lines** — a waffle-menu of workspace cards with licensing/lock states, an upgrade dialog, focus trap, `aria-modal`, active badges, router navigation. Scripe never imports it. The launcher button was wired to `NexusSearchPalette` (**157 lines, a search box**) and a comment was written calling that a deliberate design: *"two entry points, one behaviour"*. It was a shortcut. | `grep -c` on both files |
| **Scripe reads ZERO settings.** `useSettings` is never called anywhere in `layout/scripe/`. All ~62 settings — sidebar position, header style, compact mode, card style, animation level, radius — do nothing. Nexus at least honours them in its topbar. This is why the user keeps saying "the settings provider that controls these components". | `grep useSettings src/core/ui/layout/scripe/*.tsx` → only a comment |
| **Locked workspaces vanish.** The rail filters `!ws.isLocked`, so an unlicensed workspace silently disappears. Nexus shows it locked with an upgrade path — that is a *commercial* regression, not cosmetic. | `scripe-rail.tsx:80,86` |
| **No workspace loader.** `nexus-workspace-loader.tsx` (237 lines) is unused by scripe. | import audit |

### 🔴 A security/commercial hole this created

The launcher button opens the **search palette**, and the search palette has
**no licensing awareness at all** — it will navigate straight into a workspace
the tenant is not licensed for. Nexus's launcher shows a lock badge and routes
to an upgrade dialog instead. So on the scripe shell, `isLocked` was not merely
unhandled — it was **bypassable**. Treat this as a P1 entitlement defect in the
rebuild, not a UI nicety.

### The full parity checklist

**`reports/SCRIPE_NEXUS_PARITY_SPEC.md`** — produced by a 57-agent audit
(734 tool calls). **262 capabilities catalogued, 175 missing or partial in
scripe, 62 of those critical.** Every entry cites a `file:line`; every critical
gap was re-verified by a second agent that had to open both files and confirm
the gap was real and not overstated.

| Area | Capabilities | Missing/partial | Critical |
|---|---:|---:|---:|
| App launcher | 43 | **40** | 16 |
| Primary rail | 40 | 29 | 14 |
| Secondary rail / topbar | 45 | 29 | 11 |
| Transitions & loaders | 45 | 30 | 7 |
| Shell composition | 44 | 26 | 10 |
| Workspace colour & switching | 45 | 21 | 4 |

**Work from that file.** Each row carries a `rebuildNote` saying how to *beat*
nexus rather than match it — e.g. the launcher is mouse-only in nexus and has no
exit animation; its copy is hardcoded `language === "ar" ? … : …` in ~14 places,
which blocks a third locale; its z-indexes (80/90/100/110) collide with the
tenant banner at z-70.

### How to fix it — do not patch, rebuild

The shell was built by inheriting nexus's geometry and re-skinning it. That
produced something that looks adjacent to nexus while doing less. **Rebuild it
from the design system** (§1.6) rather than patching these four gaps.

Compose from what exists instead of reimplementing: `NexusAppLauncher`,
`NexusWorkspaceLoader` and `NexusTransitionOverlay` are shell-agnostic — they
read the workspace provider, not nexus internals — so the new shell should mount
the real launcher, not a search box.

### Already handled — the default is back to nexus

`4a57f381` reverted `defaults.ts` to `nexus` and **removed** the one-time
nexus → scripe migration and its storage key, since with the default back to
nexus it would have cleared a preference only to reinstate the same value.
Scripe stays selectable in Settings → Layouts → Workspace.

**Do not flip the default again until the parity spec is satisfied AND the user
has used the rebuilt shell.**

---

## 1.5 How far to trust this file

Everything here was produced by running a command in the previous session — the
commit hashes, gate results, contrast ratios and counts are measured, not
recalled. But be clear about the limits:

- **Nothing has been visually confirmed in a browser.** Every claim is
  computational: builds, tests, contrast arithmetic, import-graph analysis. The
  colour work is verified by maths; how it *looks* is not verified at all.
- **It is pinned to the commits in §2.** Re-run §10 and confirm the numbers
  before trusting anything. **If the repo and this file disagree, the repo is
  right.**
- **The baselines are inherited debt, not audited.** 8 lint errors, 30 undefined
  locale keys, 5,921 dead keys: recorded as "unchanged", never validated as
  harmless.
- It stops you repeating *known* mistakes. It cannot stop new ones.

---

## 1.6 The Claude Design system — GENERATED, ready to use

The user generated a design system in **Claude Design**, named
**SCRIPE-Design-System**, with `SCRIPE`, `SCRIPE-Frontend` and `SCRIPE-Backend`
attached. It reports **no issues found: 125 tokens · 37 components · 25 cards ·
1 template — all clean.**

It is a faithful, framework-agnostic recreation of the committed EDGE system, so
it does **not** conflict with §3 — it is the same system expressed for design
work. Its structure:

| Group | Contents |
|---|---|
| Templates | Sports Ops Dashboard |
| Academy | SCRIPE Academy — Multi-Sport |
| Brand | The four laws · Logo lockup · The mark |
| Colors | Accent — workspace-owned · Emit — the single discharge · Inks · Semantic status · Surfaces · Accent re-tints everything |
| Components | Data Display · Feedback & Status · Forms & Controls · Navigation · Overlays · **EDGE Shell** |
| Football Intelligence | Football Intelligence page |
| Spacing | Radius & elevation · Spacing scale · Z-index ladder |
| Type | Body & UI scale |

Its README states the point of view and — importantly — **what it rejects**:
the sports-SaaS reflex of energetic blue, gradient hero metrics, glowing CTAs,
glassmorphic panels and a stadium photo behind everything. Its stated test is
the same one this program has used: *"if you screenshotted an EDGE screen with
the logo removed and could tell it was generated, it failed. If it is beautiful
and an ops manager can't find the conflict, it also failed."*

**Two details worth carrying over**, resolved during its generation:
- A local `--pin-1` custom property was being treated as a stray token because
  any custom property under a component selector reads as one. It was inlined as
  two per-theme lightness values (**0.68 dark / 0.46 light**) instead — the same
  worst-case-safe numbers as §3.
- Seven superseded `@startingPoint` tags were dropped once the Sports Ops
  Dashboard template covered that role.

### What to do with it

1. Ask the user to **publish** it in Claude Design (there is a Published
   checkbox) if they have not already.
2. Run **`/design-sync`** from Claude Code to pull it into the repo.
3. Reconcile into `src/app/globals.css` and `tailwind.config.js`. **Do not blindly
   overwrite the EDGE tokens** — the contrast floors in §3 are measured. If the
   generated system proposes a value that fails one, the floor wins and you say
   so out loud.
4. **Then rebuild the scripe shell against it** (§1.4), including the EDGE Shell
   component group, and have the user look at it *before* it becomes anyone's
   default again.

---

## 2. Exact state right now

Branch `feature/scale-up` on all three. **All clean, nothing uncommitted.**

| Repo | HEAD |
|---|---|
| superproject | `59a7a6d` chore(submodule): advance both submodules to the seed and preview fixes — **plus later `reports/` commits; re-check** |
| SCRIPE-Frontend | `4a57f381` revert(settings): put the platform default back to nexus |
| SCRIPE-Backend | `5867340f` fix(seeding): make the "SCRIPE Default" preset actually mirror SCRIPE's defaults |

> The superproject pointer may lag the two submodule HEADs above — bump it if so.
> Backend note: a local API process was holding the module DLLs at the time, so
> only `Identity.Infrastructure` was built (0 errors). Run a full
> `scripe build backend` with the API stopped to confirm the solution links.

### Last verified gate results

| Gate | Result |
|---|---|
| `scripe build frontend` | ✓ compiled, 123 pages |
| `scripe test frontend` | ✓ **103/103**, 13 files |
| `scripe lint frontend` | **8 errors — pre-existing baseline, unchanged.** oauth-apps `OAuthAppCard`, tenants `TenantSubscriptionCard`, billing `HistorySection`, `media/di.ts`, docs `LandingHeroBlock`, docs `StatsStripBlock` ×3. Do not "fix" these silently — confirm the count is still 8 and none are in files you touched. |
| `scripe validate-locales` | ✓ EN/AR parity **0 missing**; ❌ 30 undefined keys **(pre-existing baseline)**; ⚠ 5,921 dead keys |
| `scripe build backend` | ✓ 0 errors, **0 NU1903** |
| `scripe test backend` | **556 passed / 1 failed.** The failure is `Core.Application.Tests.ProviderSeederParityTests` → `FileLoadException: An Application Control policy has blocked this file (0x800711C7)` loading `Compliance.Infrastructure.dll`. **Environmental (Windows WDAC), not a code regression.** |

---

## 3. The design system — EDGE

`SCRIPE-Frontend/DESIGN.md` is the source of truth. Two design languages coexist
and **must not be merged**:

- **Aurora Refined** — governs signup / auth / login only.
- **EDGE** — governs the authenticated application.

### EDGE's four laws

Derived from the logo (a matte extruded violet→cyan ribbon on black):

1. **Surfaces are matte.** No gradient fills, no glass, no glow at rest.
2. **Edges carry the light.** Focus, selection, active nav = an edge lighting up.
3. **Cyan discharges once.** One emitting element per screen.
4. **Depth is extrusion.** Lit top edge + hard offset drop, never a blur halo.

### Token architecture (know this before touching colour)

Three separate systems live in `src/app/globals.css`:

| Prefix | Owner | Notation | Notes |
|---|---|---|---|
| `--sx-*` | **signup/auth (Vault)** | hex / rgba | Lines < 3790. Do not repurpose. |
| `--edge-*` | **EDGE app shell** | `oklch()` / hex | Scoped `:root[data-layout="scripe"]` |
| shadcn (`--primary`, `--card`, …) | whole app | **bare HSL triplet** | Must be wrapped: `hsl(var(--primary))` |

> **Historical bug:** EDGE originally also used `--sx-`.
> `:root[data-layout="scripe"]` (0,2,0) beat the Vault `:root` (0,1,0), so
> selecting the scripe layout silently recoloured the **sign-in page**. That is
> why the prefix is `--edge-` now. **Nothing else may use `--edge-`.**
> The CSS *class* prefix stays `.sx-` — classes don't collide this way.

**The tokens are bridged into Tailwind** (`tailwind.config.js`) as an `edge`
colour group — `bg-edge-slab`, `text-edge-ink-2`, `border-edge-line`, etc.
This bridge did not exist until recently, and **its absence is why 76% of
`core/ui` never moved onto the design system: there was no token to migrate to.**

Note the `edge` group has **no `hsl()` wrapper** because those tokens hold
complete colour values; the shadcn ones do, because they hold bare triplets.
`hsl(oklch(...))` is invalid and gets dropped silently.

### The workspace owns the accent

`Workspace.ColorHue` (0–360) and `ColorChroma` (0–0.4) are stored as OKLCH in the
backend. `WorkspaceProvider` publishes them to `<html>` as `--workspace-hue` /
`--workspace-chroma`. Every accent shade derives from them **in CSS**:

```css
--edge-accent:      oklch(0.68 var(--workspace-chroma) var(--workspace-hue)); /* dark */
--edge-accent-fill: oklch(0.50 var(--workspace-chroma) var(--workspace-hue));
--edge-emit:        oklch(0.82 0.13 calc(var(--workspace-hue) + 78));
```

Light theme overrides `--edge-accent` to **0.46**. Those lightness numbers are
**worst case across all 24 hues at chroma 0.18** — a workspace can pick any hue,
so the guarantee has to hold for all of them. Cyan (~190°) is the binding
constraint. **Never hardcode a lightness in JS.**

`--edge-accent` (accent-as-text) and `--edge-accent-fill` (accent-as-fill) are
deliberately two tokens: text must beat the dark ground, fill must beat the white
label on top of it. Opposite requirements, cannot be one value.

### Semantic status tokens

`--success`, `--warning`, `--warning-strong`, `--info` (+ `-foreground` pairs)
alongside `--destructive`. They exist because their absence was the root cause of
~340 raw palette colours across 60 view files — `destructive` was the only
tokenised status, so every view invented its own green.

`--warning-strong` is a real fourth step (`success → warning → warning-strong →
destructive`) because some scales genuinely need four (SLA gauge, quota meter).
Do not use it as "a slightly different amber".

`--destructive` is **retuned from stock shadcn**: the stock dark value is a fill
colour, but this codebase uses `text-destructive` in **606 places** where it
rendered at **1.99:1** — unreadable. Both themes now satisfy the text duty *and*
the fill duty at once, verified against all **33** card surfaces the theme system
can produce.

### Measured contrast (all verified, not asserted)

| Pair | Dark | Light |
|---|---|---|
| ink / void | 17.82:1 | 17.28:1 |
| ink-3 / slab (muted) | 5.63:1 | 6.36:1 |
| ink-3 / sub (panel) | 5.84:1 | 5.43:1 |
| accent-as-text / panel, worst hue | 6.18:1 | 4.89:1 |
| white / accent-fill, worst hue | 4.84:1 | 4.84:1 |
| success / card | 10.39:1 | 5.35:1 |
| warning / card | 11.78:1 | 5.96:1 |
| warning-strong / card | 8.79:1 | 6.81:1 |
| destructive / card | 6.04:1 | 6.47:1 |
| destructive-fg / destructive | 6.03:1 | 6.19:1 |
| success-fg / success | 10.38:1 | 5.35:1 |

### The semantic z-index ladder

In `tailwind.config.js`. **Use the names, never a raw `z-[…]`.**

```
base 0 · raised 10 · header 100 · sticky 200 · dropdown 900
· blur 998 · overlay 999 · modal 1000 · toast 1100 · tooltip 1200
```

Before this existed: tooltips rendered *behind* dialogs, and **toasts were
invisible behind modals** — including `enhanced-toast`, the system 100 files use,
so most of the product's toasts were hidden in the commonest case (saving inside
a dialog).

---

## 4. Absolute rules (each one has already caused a real bug)

1. **Never invent a colour. Read a token.**
2. **Never build alpha by string concatenation.**
   `` `${accent}80` `` → `oklch(0.6 0.18 262)80` → **invalid CSS, silently
   dropped**. This blanked 18 declarations including the post-login loader's
   progress fill and the entire workspace transition. Use
   `color-mix(in oklch, <colour> N%, transparent)`.
   `getAccentColor()` in `src/core/providers/utils/navigation-helpers.ts`
   documents this at the source.
   *Exception:* if the value really is a hex (e.g. `ThemeDetailModal`'s
   `accentColor`), `${hex}20` is valid 8-digit hex. Don't "fix" working code.
3. **`rgba(var(--primary), 0.5)` is invalid** — `--primary` is an HSL triplet.
   Use `hsl(var(--primary)/0.5)`. 28 of these were found *after* a commit claimed
   the class was fixed.
4. **No `dark:` variant on a semantic token** — it already resolves per theme.
5. **Logical properties only** — `border-s`, `ms`, `pe`, `inset-inline-start`.
   **ONE deliberate exception: a switch's ON position is physically RIGHT in both
   locales.** This is a product decision by the user. Do not "fix" it.
6. **Never animate `width`/`height`** for progress or reveal — use `transform`
   with `transformOrigin: var(--rpb-origin, left) center`.
7. **Contrast measured, not asserted.** Body ≥ 4.5:1, large/non-text ≥ 3:1, both
   themes, against every surface.
8. **Every animation needs a `prefers-reduced-motion` path.**
9. **`src/core/ui/layout/nexus/` is the frozen fallback shell — do not restyle
   it.** Frozen means don't restyle; it does **not** mean leave broken code.
   Genuine bugs there were fixed (the invisible colours), and note that
   `nexus/_parts/primary-rail-parts.tsx` and `nexus-transition.tsx` are **imported
   by the scripe shell**, so they are shared, not nexus-only.
10. **No backdrop-blur as a default.** `glass` card style keeps it (that is the
    point of choosing it); default and bordered do not. Modal scrim is the
    `--scrim` token — matte, and far cheaper on low-end devices.

---

## 5. Everything already done (do not redo)

### 5.1 Design system foundation
- EDGE tokens + `scripe` shell built as a **sibling** to nexus (rail 64px, panel
  240px, topbar 56px — geometry inherited so muscle memory survives).
- Workspace accent pipeline connected. It had **zero writers and zero consumers**
  despite a comment claiming otherwise; four lines in `WorkspaceProvider` fixed it.
- **4,278 raw palette sites → semantic tokens** across 3 waves / 15 agents.
- `scripe` is now the **platform default** (`src/core/settings/defaults.ts`).
  Nexus stays selectable in Settings → Layouts → Workspace.

  > ⚠ **"Default" does not mean "what an existing user sees."** `mergeSettings`
  > composes `{ ...defaultSettings, ...tenantDefaults, ...adminOverrides }`, so
  > the platform default is the **weakest** layer. Any user whose saved admin
  > settings, or whose tenant `dashboardThemeJson`, already contains a
  > `layoutTemplate` keeps that value forever — the flip only reaches someone who
  > has never expressed a preference.
  >
  > If the user reports "it's still nexus", that is not a bug: tell them to pick
  > it in **Settings → Layouts → Workspace**, which writes it to the layer that
  > wins. Logging out clears `scr_dash_settings`, but `useAdminSettingsSync`
  > re-fetches `adminSettingsJson` from the server on login and writes it back,
  > so logout alone does not help.
  >
  > This tripped up the previous session: the flip was reported as though it
  > would be immediately visible, and it was not.
- EDGE tokens bridged into `tailwind.config.js`; semantic z-index ladder added.

### 5.2 Components
- Created `stat-card`, `page-header`, `empty-state` in `@core/ui`.
  **⚠ They have ZERO consumers — built, never adopted.** DESIGN.md says so
  honestly. Adoption is open work (§7).
- `ChartPoint` added in `charts/chart-tooltip.tsx` — a data point that works on
  **mouse, touch, keyboard and screen reader**. A Radix `Tooltip` alone never
  opens on tap, so hover-only markup silently excludes every phone user.
  Applied to heatmap and treemap.
- **Deleted (user-approved, each verified to have zero references):** `sonner.tsx`,
  `toaster.tsx`, `custom-status-badge.tsx`, `calendar.tsx`, `modal-tokens.ts`.
  `custom-calendar` was **kept** — it is the one `date-picker` actually uses.

### 5.3 Bugs fixed
- Non-scrollable pages (`.app` grid had no `grid-template-rows`).
- `rgba(var(--primary), …)` → `hsl(var(--primary)/…)`, 9 + 28 sites.
- **18 invisible colour declarations** (string-concat alpha on `oklch()`).
- Chart tooltip truthy-guarded its value, so a real **0** rendered no number.
- Chart.js axis ticks hardcoded white → **invisible in light theme**.
- `ariaLabel`/`ariaDescription` declared, destructured, **never applied** to canvas.
- Menu tree depth stripe used physical `border-l` → wrong side in Arabic.
- Dialog `z-[${CONST}]` was a **template literal Tailwind cannot scan** — the
  class never existed; `!z-[999]` was a patch for a phantom.
- 4 sign-in defects: keyboard-unreachable password reveal, invalid `autocomplete`
  killing autofill, missing a11y scope class, error text at ~1.9:1 → 6.57:1.

### 5.4 Security — all fixed, commit `04305075`

The isolation *foundation* is good: all 14 module DbContexts apply the global
tenant filter unconditionally, CORS fails closed, Paymob webhooks verify HMAC +
idempotency + tenant binding, OTP compares in constant time. **Every defect was
in the layer above it.**

| Severity | What |
|---|---|
| P0 | `InvoiceRepository` bypassed the tenant filter on **all 8 reads**. `GET /api/v1/Invoices` returned **every tenant's invoices**. Filter restored; 3 genuine system paths (Stripe webhook, dunning sweep, invoice-number sequence) kept and documented. |
| P0 | `GetInvoiceById` / `GetInvoicePdf` / `SendInvoiceEmail` — IDOR, no ownership check. Now `IPermissionChecker.CanAccessTenantAsync`, returning **NotFound not Forbidden**. `SendInvoiceEmail` was worst: it accepts an `OverrideEmail`. |
| P0 | `TenantContextMiddleware` checked *may you drill down* but never *where*. Now `IsDescendantOrSameAsync`, security-event logging, break-glass for system-protected admin. |
| P1 | `WorkspacesController` create/update/delete/reorder were `[Authorize]` only — any authenticated user could rewrite **every tenant's navigation**. Now `menus.*`. **Read left open** because the primary rail cannot render without it. |
| P1 | `DraftDashboardThemeJson` stored raw in 4 write paths, published verbatim → sanitiser fully bypassable, reaching a **CSS sink**. All 4 sanitise + publish re-sanitises (that is what contains drafts already in the DB). |
| P1 | `DownloadsController` `[Authorize]` only; flat `{guid}.ext` storage meant path possession = authorization. Now `medias.view` + tenant-filtered `CanAccessFileQuery`, 404 on mismatch. |

**The chain mattered:** the invoice leak handed out the encrypted tenant ids that
made the drill-down bypass usable.

- `System.Security.Cryptography.Xml` **10.0.7 → 10.0.10** (`b67d1f0a`) —
  5 high-severity advisories, NU1903 warnings **30 → 0**.

---

## 6. Audit findings — verified, still open

From an 8-track discovery sweep (**79 agents**, every critical finding
adversarially re-verified). Full data:
`reports/` + the workflow journal if still present.

### Measured facts (do not re-derive)

| Fact | Value |
|---|---|
| `core/ui` components (excl. nexus) | **198** |
| …touched by the design work | 47 → **76% untouched** |
| …with zero importers | **26** |
| …still containing `isDark ?` or raw hex | 29 |
| App-wide genuinely dead files (excl. Next.js route conventions) | **56** |
| Settings fields | **62**, ~**430** discrete option choices |
| Files hand-rolling an empty state | ~**100** |
| Files hand-rolling KPI/stat markup | ~**82** |
| Files hand-rolling pagination | ~**28** |
| `text-destructive` usages | **606** |
| Live toast systems | **3** — `enhanced-toast` (100 files), `use-toast` (13), `sonner` npm (4) |

### Per-track state

**Settings view** — the worst surface. 7 top tabs → up to 12 sub-tabs over
~5,750 lines. No search, no per-section reset, no hierarchy. One tab ("Charts")
contains **zero settings**. **51 layout cards are non-focusable `<div onClick>`.**

**Form containers** — `GenericCrudView` hard-wires every create and edit into
`GenericModal`; **its `size` prop is dead code**, so a 1-field form and a 30-field
3-tab form render identically at 512px. `sheet` exists with only 3 callers.
`GenericForm` has no section/two-column support.

**Charts** — production Recharts tooltips are fine and touch-safe. Remaining:
funnel and timeline have **no hover affordance**; gauge/funnel/heatmap/treemap
still hold hardcoded hex; **no chart anywhere exposes data to a screen reader**
(no `role="img"`, no table fallback) beyond the canvas aria now wired.

**Loaders** — the weakest surface. `LoadingSpinner` (52 call sites, every
`Button loading`) has three dead animations and five non-existent Tailwind delay
classes. Skeletons are generic grey boxes rather than content-shaped.

**Backend colour model** — `ColorHue` + `ColorChroma` only.
**`Workspace.Icon` ALREADY EXISTS** (MaxLength 100, a Lucide name resolved by
`DynamicIcon`). **Recommendation: do NOT store light/dark colour pairs** — the
CSS already derives lightness per theme, and storing pairs would move an audited
contrast floor into unverifiable DB rows. Store a **secondary hue+chroma** only,
defaulting to the existing `hue + 78` derivation so every current row renders
unchanged.

**Security gates** — `PermissionGate` and `UserFeatureGate` exist as clean
declarative components with **zero usages**; permission gating is ad-hoc across
the app. User approved: audit every ad-hoc check and route it through them.

---

## 7. Open work — pick up here

Ordered. Do not skip ahead without saying why.

### 7.1 — Sync the generated design system, then REBUILD the scripe shell
The design system is **already generated** (§1.6) — 125 tokens, 37 components,
25 cards, 1 template, clean. Brief that produced it:
`reports/SCRIPE_DESIGN_REMASTER_BRIEF.md`.

1. Confirm it is published in Claude Design.
2. `/design-sync` from Claude Code.
3. Reconcile into `globals.css` + `tailwind.config.js`. **Do not blindly
   overwrite the EDGE tokens** — the contrast floors in §3 are measured and win
   any conflict.
4. **Rebuild the scripe shell against the system's EDGE Shell group.** Mount the
   real `NexusAppLauncher` (809 lines, workspace cards + licensing + upgrade
   path), not the search palette. Read the settings provider. Show locked
   workspaces with an upgrade path instead of hiding them. Mount the workspace
   loader.
5. **Have the user look at it before it is anyone's default.** This is the step
   that was skipped, and it is the reason for §1.4.

### 7.2 — Backend workspace colour model
Add **secondary hue + chroma** to `Workspace`
(`SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Entities/Workspace.cs`).
- `Icon` already exists — do not re-add.
- **Do not** store per-theme values (see §6).
- Additive nullable migration; default secondary to `hue + 78`.
- Update DTOs, command handlers, validators (ranges: hue 0–360, chroma 0–0.4).
- **Authorization is already fixed** (`menus.*` on the mutations) — but re-assert
  in handlers, since commands are reachable through the mediator.
- Publish to `<html>` from `WorkspaceProvider` as `--workspace-hue-2` /
  `--workspace-chroma-2`; derive shades in CSS only.

### 7.3 — Settings view IA rebuild
Not a reskin. 62 settings / ~430 choices need a real information architecture.
Fix the 51 non-focusable layout cards regardless of what else changes.

### 7.4 — Form containers
Design and apply the decision rule: **dialog** (few fields) / **sheet** (medium,
or needs list context behind it) / **detail page** (many fields, sections,
relations). Make `GenericModal`'s `size` prop real or delete it. Give
`GenericForm` sections and two-column support.

### 7.5 — Adoption waves (user approved "adopt everywhere")
`empty-state` → ~100 sites · `stat-card` → ~82 · `pagination` → ~28 ·
`page-header` · `multi-select` · `chart-tooltip`.
**Run in verified waves with gates green at each wave**, disjoint file ownership
if parallelising.

### 7.6 — Remaining component work
The 13 kept shadcn primitives need bringing onto EDGE (user chose "keep + EDGE-ify"
over deleting). The 29 files still carrying `isDark ?` / raw hex. Every UI
component outside `core/ui`.

### 7.7 — Security gates adoption
Route every ad-hoc permission/feature check through `PermissionGate` /
`UserFeatureGate`. Makes the next access-control audit far cheaper.

### 7.8 — Known debt, explicitly not yet addressed
- 30 undefined locale keys (baseline).
- 5,921 dead locale keys.
- `rich-text-editor.tsx` shadows the TipTap directory barrel, so `generic-form.tsx`
  silently uses the **legacy execCommand editor**.
- 3 live toast systems.
- 1 backend test blocked by Windows Application Control policy.

---

## 8. Skills to invoke

| When | Skill |
|---|---|
| Any design/UI work | `impeccable:impeccable` (read `reference/product.md` — this is app UI, design SERVES the product) |
| Aesthetic direction | `design-taste-frontend-v1`, `frontend-design` |
| **Any chart work** | `dataviz` — mandatory before writing chart code |
| Before building a feature | `superpowers:brainstorming` |
| Debugging | `superpowers:systematic-debugging` |
| Before claiming done | `superpowers:verification-before-completion` |
| Backend / .NET | `dotnet-architect`, `engineering-skills:senior-backend` |
| Security | `engineering-skills:senior-security`, `security-audit`, `pci-compliance` if payments |
| A11y | `ui-a11y`, `wcag-audit-patterns`, `screen-reader-testing` |
| i18n / RTL | `i18n-localization` |
| Review | `code-review:code-review`, `caveman:cavecrew-reviewer` |
| Large parallel audits | `Workflow` tool — **only with explicit user opt-in** |

---

## 9. Suggested first message to the user

Read §11 (narrative), §12 (decision log) and §13 (in flight) before writing it.

> I've read the handoff, including that the scripe shell was rejected and why:
> no real app launcher (it was wired to a 157-line search box instead of the
> 809-line launcher), it reads none of the 62 settings, and it hides locked
> workspaces instead of offering the upgrade path. It was verified by build
> output and never opened in a browser, then made the default. I won't work that
> way.
>
> First: scripe is still the default and a migration cleared your stored nexus
> preference, so you're pinned to it. Want me to put the default back to nexus
> until the rebuild lands?
>
> The default is already back to nexus, so you are not stuck on it.
>
> I have the parity spec — 262 nexus capabilities, 175 missing or partial in
> scripe, 62 critical, including that the launcher-as-search-palette let users
> navigate into workspaces they are not licensed for.
>
> I'd like to sync the generated design system and **rebuild** the shell against
> it and against that checklist, rather than patch it — and get it in front of
> you before it becomes anyone's default again.

---

## 10. Verification commands

```bash
# state
git -C d:/01_PROJECTS/SCRIPE log --oneline -3
git -C d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend log --oneline -3
git -C d:/01_PROJECTS/SCRIPE/SCRIPE-Backend log --oneline -3

# gates  (run from d:/01_PROJECTS/SCRIPE)
scripe build frontend      # expect: compiled, 123 pages
scripe test frontend       # expect: 103/103
scripe lint frontend       # expect: exactly 8 errors, the baseline set
scripe validate-locales    # expect: EN/AR parity 0; 30 undefined (baseline)
scripe build backend       # expect: 0 errors, 0 NU1903
scripe test backend        # expect: 556 passed, 1 env-blocked
```

**Always `git -C <repo>`.** The Bash session's cwd drifts, and a commit has
already been made in the wrong repo once in this program.

---

## 11. How we got here — the narrative

Read this if you want to understand *why* things are the way they are. It also
tells you which mistakes have already been made, so you don't repeat them.

### Phase 1 — "is the UI good, or does it need work?"

The user asked whether the current UI was good enough. Investigation found the
app was incoherent by construction, not by neglect: **50 shell layouts, 23 accent
themes, 34 background themes, 138 control variants, 47 dead CSS blocks, and 64
settings fields of which ~90% were purely visual**, with ~18 dead `data-*`
attributes. The accent pipeline the backend already supported was **dead at both
ends** — `Workspace.ColorHue`/`ColorChroma` existed in the database and nothing
read or wrote them, despite a code comment claiming otherwise.

**Key architectural decision:** rather than re-skin `nexus` (the shell in use,
carrying ~100 hardcoded colour literals), build **`scripe` as a sibling shell**.
Reversible by one setting, zero regression risk, and nexus's literals stop
mattering. This is why there are now two shells.

### Phase 2 — the sweep

4,278 raw palette sites converted to semantic tokens across three waves and 15
parallel agents with strict disjoint file ownership. Semantic status tokens were
created because their absence was the root cause: `destructive` was the only
tokenised status, so every view had invented its own green.

### Phase 3 — "nothing missed? all considered?"

The user asked for a hard review. **It found nine real defects, several of them
mine**, including the `--sx-` namespace collision that recoloured the sign-in
page, `--destructive` failing WCAG in *both* duties at 1.99:1 across 606 usages,
and 28 more invalid `rgba(var(--primary))` sites after a previous commit had
claimed that class was finished.

**Lesson that shaped everything after:** the answer to "is it perfect?" was *no*,
and saying so with evidence was what the user wanted. Do not answer that question
with reassurance.

### Phase 4 — "80% of components have nothing applied"

The user insisted most of `core/ui` was untouched. I measured: **26 of 198 unused
(13%), not 80%** — but only **47 of 198 touched by the design work, so 76%
untouched**. The user's instinct was right about the thing that mattered, and
wrong about the metric. Both facts were reported.

Two of my own measurements were **wrong** and had to be corrected publicly: the
first census didn't understand the `@/` alias (so it called `NotAuthorizedView`
dead when it is live behind a Next.js route file), and `@modules/*` doesn't map
by prefix — it remaps to nested paths. The corrected script is the one described
in §10.

### Phase 5 — the 8-track discovery

An eight-track audit (**79 agents, 1,147 tool calls, ~5.8M tokens**), every
critical finding adversarially re-verified by independent skeptics. It produced
two things that changed the plan:

1. **The structural root cause** — `--edge-*` was CSS-only and never bridged into
   `tailwind.config.js`, so no shadcn primitive could reach it from a class.
   *That* is why the sweep stopped where it did: there was no token to migrate to.
2. **A live cross-tenant attack chain** in the backend (§5.4).

### Phase 6 — security stop

Per `CLAUDE.md` §10 the design work was **paused mid-flight** and the six
security defects fixed first. This was the right call and the user endorsed it.

### Phase 7 — where we are now

The primitive layer is unblocked, the stacking order is repaired, the defaults
are de-glassed, the dependency is patched, and the invisible colours render.
The user is generating a design system in **Claude Design** (§7.1) while backend
colour-model work proceeds in parallel.

---

## 12. Decision log — what the user chose and why

These were explicit user decisions. **Do not silently reverse them.**

| # | Decision | Rationale |
|---|---|---|
| 1 | **`scripe` is a sibling shell, not a nexus re-skin** | Reversible by one setting; nexus's ~100 hardcoded literals stop mattering |
| 2 | **`scripe` is the platform default** | User: "change the default to use our new things" |
| 3 | **Nexus stays selectable** in Settings → Layouts → Workspace | Fallback if scripe regresses |
| 4 | **Switch ON = physically RIGHT in both locales** | Explicit product decision: "the true is right and the false is left". **Do not RTL-mirror it.** |
| 5 | **Keep + EDGE-ify all 13 unused shadcn primitives** | Chosen over deleting: re-adding later would reintroduce stock styling that violates the system and nobody would notice |
| 6 | **Adopt the duplicated components EVERYWHERE** (~210 sites) | Chosen over a partial rollout. This is *the* consistency win |
| 7 | **Delete only true duplicates** — `sonner`, `toaster`, `custom-status-badge`, `calendar` | Each verified zero-reference first. `custom-calendar` kept: `date-picker` uses it |
| 8 | **Audit + adopt `PermissionGate`/`UserFeatureGate`** | Turns scattered inline checks into one auditable pattern; also makes the next access-control audit cheaper |
| 9 | **Bump `System.Security.Cryptography.Xml`** | Approved after being asked; 5 high-severity advisories |
| 10 | **Do NOT store per-theme colour pairs** in the backend | CSS already derives lightness per theme; storing pairs moves an audited contrast floor into unverifiable DB rows |
| 11 | **Frozen ≠ broken** for `nexus/` | Restyling is banned; fixing genuine bugs is not — and two of its files are imported by the scripe shell |
| 12 | **Don't "fix" working code** | `ThemeDetailModal`'s `${accentColor}20` is valid 8-digit hex because that value really is a hex. Left alone deliberately |

### User preferences observed

- Wants **exhaustive** work: "don't leave a thing", "every little tiny component".
- Wants to be **consulted on deletions**: "we need to ask what to keep and what
  not because there are things that might be used in future".
- **Security is the top priority**, stated repeatedly.
- Reacts badly to thin answers ("your response not as expected", "300% weaker").
  What lands is: concrete measured findings, admitting error, and showing the
  gate output.
- Approves broad autonomy — "I approve all of your decisions" — but that does
  **not** extend to the four ask-first categories in §0.
- Uses `/loop`, `/goal`, DropPrompt, and Claude Design alongside this session.

---

## 13. What is in flight right now

**The design system is GENERATED and clean — see §1.6 for its full contents.**
It is no longer in flight; it is waiting to be published and synced.

The setup copy that was handed over is in
`reports/SCRIPE_DESIGN_REMASTER_BRIEF.md`, which contains the company blurb, the
"Any other notes" text carrying the nine hard rules and the *every component, no
sampling* mandate, and the main prompt.

**Your job now:** run `/design-sync` from Claude Code, then reconcile the output
into `src/app/globals.css` and `tailwind.config.js`.
**Do not blindly overwrite the EDGE tokens** — the contrast floors in §3 are
measured and must survive the merge. If the generated system proposes a value
that fails one of them, the floor wins and you say so.

**Then rebuild the scripe shell against it (§1.4 / §7.1).** The shell is rejected
and must not be patched into shape — it needs rebuilding from the system, with a
human looking at it before it is default again.

§7.2 (backend workspace secondary colour) can proceed in parallel; it touches no
frontend token.
