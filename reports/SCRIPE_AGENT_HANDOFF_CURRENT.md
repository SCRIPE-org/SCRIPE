# SCRIPE — Agent Handoff (current)

> Last updated: 2026-07-26 · Branch `feature/scale-up`
> **This supersedes the 2026-07-23 handoff entirely.** Sections 0–2 and 4–5 below describe the
> now-completed nexus enhance-in-place program (Fable 5 agent, waves 1/A–E) and are retained as
> historical record. That program's baseline in section 1 is stale — see the box immediately below
> for the real current HEAD. The app-wide design-bar sweep (task #25, waves 16a–22, plus the
> ColorTheme-override fix) ran after this document was last current; see
> `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` and `reports/SCRIPE_FRONTEND_APP_WIDE_SWEEP_WAVES.md`
> for that program's ledger.

## Current baseline (2026-07-26 — supersedes section 1's table)

| Repo | HEAD | Meaning |
|---|---|---|
| Superproject | `7aec337` | branch `feature/scale-up`; pointer for frontend `feac90b5` |
| Frontend | `feac90b5` | last committed frontend work: ColorTheme-override fix (task #35 remediation), closing app-wide design-bar sweep waves 16a–22 |
| Backend | not re-verified this session — no backend commits are recorded between the section-1 baseline and now |

**Uncommitted frontend work present as of this check** (`git status --short` in `SCRIPE-Frontend`):
modified `globals.css`, `utils.ts`, `ar.ts`/`en.ts` locales, `WorkspaceGroupMapper.ts`,
`workspace-provider.tsx`, settings (`merge-engine.ts`, `appearance-group.tsx`, `settings-map.ts`,
`types.ts`), deleted `core/ui/layout/nexus/_parts/nexus-theme-utils.ts`, `topbar-parts.tsx`,
branding/customization-studio files, analytics/entitlements files, a rename in
`commission-ledger`, plus new untracked test directories (`core/hooks/__tests__`,
`core/settings/__tests__`, `core/ui/__tests__`). This is in-progress work from an active session —
**do not discard it**; whoever picks this up next should read `git diff` directly rather than
trusting this document for it, since it postdates this handoff's last edit.

**Gates baseline below (section 1's original table) is unverified as of 2026-07-26** — it was
recorded during the nexus program and has not been re-run since. Treat all pass/fail counts in
this document as **unverified, needs fresh gate run**, not as current fact.

## 0. Direction of record (user-decided, do not re-litigate)

**Enhance the NEXUS layout in place — every component, every page — onto the new `--nx-` brand
system.** The user likes nexus's structure (~50%) and wants its craft raised to excellent.
No replacement shells. No abstract mock artifacts (three were rejected; mocks read as final
product to this user). Show results in the running app (`localhost:3000`, dev server hot-reloads).
Standing authorization: **"directly apply everything"** — build, verify gates, commit when green,
keep going. Ask-first still applies to: dependency add/remove, deleting components with importers,
destructive git, external writes. **Never touch signin/signup/auth.** scripe CLI only.

**The brand truth is the real logo** (`SCRIPE-Frontend/public/app-logo.png` = `tools/scripe-studio/ui/public/app-logo.png`):
glossy 3D "S", near-black ground, luminous violet→cyan edge light. Interface expression:
violet-cast near-black surfaces, hairline edges, light collects on the ACTIVE thing (lit-edge),
workspace-owned accent (violet 262 default, cyan 192 secondary), 120–200ms motion.
See memory: `feedback-nexus-enhance-in-place`.

## 1. State (historical — as of 2026-07-23, superseded by the box at the top of this file)

| Repo | HEAD | Meaning |
|---|---|---|
| Frontend | `35cb3f0a` | Wave A committed (22 primitives + global nx tokens). Before it: `7683425c` Wave 1 (nexus shell), `05da561c` colour-defaults revert |
| Backend | `ecc50605` | "SCRIPE Default" preset re-mirrors nexus defaults. No other backend work this program |
| Superproject | `fd4c9b9` | pointers current; 3 obsolete remaster-prompt .md files untracked in reports/ (historical, harmless) |

Scripe-era rebuild preserved in FE stash `scripe-edge-shell-rebuild` (do not drop without asking).

**Gates baseline (unchanged throughout):** build 123 pages · tests 103/103 · lint EXACTLY 8 errors
(oauth-apps OAuthAppCard, tenants TenantSubscriptionCard, billing HistorySection, media/di.ts,
docs LandingHeroBlock, docs StatsStripBlock ×2, docs CommercialHeader) · locales EN/AR parity 0,
30 undefined (all billing/entitlements/editions), 5,921 dead.

## 2. The `--nx-` token system (committed)

Defined in `globals.css` (~line 4283 block with computed-contrast header — 24/24 WCAG checks,
worst-hue accent verified; DO NOT re-derive). **Global scope**: `:root` dark defaults,
`:root:not(.dark)` light (re-scoped in Wave A from nexus-only because core/ui renders under all
layouts). 43 tokens: grounds/surfaces (#0C0B12/#15131D/#1B1926/#221F30 dark; #F7F6FB/#FFF/#F1EFF8
light), inks, hairlines, accent text/fill/wash from `--workspace-hue/chroma` (262/0.18 fallback),
secondary 192, radius ladder, popover/modal shadows, scrim, chart-1..8, motion tokens
(t-micro/t-standard/t-panel + enter/exit easings), one `--nx-glow` (ONE glow per screen, law).
Tailwind bridge: `nx` colour group + rounded-nx-* + duration-nx-* + ease-nx-* + z-dropdown/z-popover
added to the semantic ladder. Status colours: READ the existing global --success/--warning/
--warning-strong/--info/--destructive — never redefined, never tenant-themeable.

## 3. Wave ledger — PROGRAM COMPLETE (all committed)

Cumulative delta `7683425c^..c4ff4f09`: **240 files, +7,326 / −18,220 (net −10,894 lines)**.
Every wave's four gates were independently re-run by the main loop before commit.

| Wave | Scope | Commit |
|---|---|---|
| 1 | nexus shell (13 files): brand `--nx-` tokens, launcher scale-from-trigger, loader off JS colour strings, a11y | `7683425c` |
| A | 22 interactive primitives; variant zoos collapsed (24 checkbox/13 switch/7 tooltip → survivors); popover+modal z semantics; RTL logical props; nx tokens re-scoped global | `35cb3f0a` |
| B | one toast system (2 dead systems deleted); nexus-loader (9/12 spinner variants were broken); nexus-table; modal layer; charts −4,200 lines onto chart-1..8; multi-select rebuilt on Popover+Command | `f22c923a` |
| C | 9 dead settings culled with migrations; nexus HONOURS its settings (breadcrumbs/notifications/sticky/footer/collapsible); tree-view 12→2, date-picker gains minDate/maxDate | `1c629c89` |
| D | GenericModal size revived (19 sites), no more global-DOM mutation; GenericForm sections/two-col; GenericTable on nexus primitives; DetailSheet pattern; TipTap unshadowed | `1cf1aee1` |
| E part 1 | shared /overview + /hub (dead home/hub twin deleted, verified safe), analytics, marketplace, plugins, [data-table-style] CSS | `36081c65` |
| E part 2 | billing + admin page sweep (StatCard/EmptyState/pagination/DetailSheet adoption); generated-module gate proven | `c4ff4f09` |

### Wave E incident (2026-07-24) — resolved
First Wave-E runs (`wf_feaacfa0-aa8`, `wf_99a76b3e-f42`) were killed by the Fable-5 session limit;
E1/E4/E5 completed, E2(billing)/E3(admin)/gates died mid-edit. One completed agent (E1) triggered a
**security flag** for deleting git-tracked `home/hub/` files without a named delete instruction.
**Investigated and cleared**: `home/hub/` was the dead twin — the live route resolves through
`@modules/home` → `home/presentation/` (survives), the deleted `presentation/` files had zero
external importers, and the `hub/src/data` + `hub/src/domain` layers `di.ts`/`useHubActivity` consume
were preserved. Half-written billing+admin reverted to HEAD; E1/E4/E5 committed as part 1; billing+
admin re-ran clean on Opus 4.8 as part 2. Insurance stashes `wave-E-partial` and
`scripe-edge-shell-rebuild` still present, not dropped.

### Open follow-ups (need user approval)
1. **Delete the 49 unused non-nexus layouts + the layout picker** — user decided "one shell: nexus" in
   the brainstorm; execute as its own wave (big deletion; re-confirm scope at execution).
2. Parked cleanups: `useNexusPalette` shim (0 consumers), loader "Launching" label EN-only,
   out-of-scope hand-rolled patterns in charts/kanban/dialogs (RevenueTab, LeadsKanbanView,
   AssignLeadDialog, theme builder) noted by the E2/E3 audit.

Closed since this list was written (verified 2026-07-26, removed from the list above):
sonner npm package removal (no longer in package.json, no code importers — confirmed closed) and
the inert `data-checkbox-design`/`data-radio-design` dom-applicator writes (confirmed removed,
zero matches repo-wide).

**Full worklist** (waves A–E, slots, briefs, verify-greps, dead-settings list):
`C:\Users\SEIFMO~1\AppData\Local\Temp\claude\D--01-PROJECTS-SCRIPE\5cea7d43-1aac-4874-b76e-88a4ab0821e2\tasks\wtz8hp3d3.output`
(temp file — if gone, the discovery workflow was `wf_98fb97a1-9da`; journal has per-track results).

## 4. Operating protocol (learned, binding)

1. Builders NEVER run `scripe build` — one gates agent per wave owns it (.next lock).
2. The main loop independently re-runs all four gates before every commit — agent claims are not evidence.
3. Confinement check before commit: `git status --short` must match the wave's ownership list exactly.
4. Deletions only with grep-verified zero importers; components on the adoption list get rebuilt, not deleted.
5. No new locale keys until a dedicated locale wave (baseline 30 undefined must not move).
6. Settings type fields never removed mid-wave; legacy stored values fall back gracefully; migrations are Wave C.
7. Commit format: wave-scoped message + gates evidence + Co-Authored-By Claude Fable 5.
8. User checks the running app — after each commit, tell them to refresh localhost:3000.

## 5. Known post-wave cleanups (parked)

- `useNexusPalette` shim now zero consumers (Wave 1) — delete in a cleanup pass.
- ~~dom-applicator inert `data-checkbox-design`/`data-radio-design` attrs~~ — **closed**: verified
  2026-07-26, no references to either attribute remain anywhere in the frontend tree.
- ~~sonner dependency removal from package.json~~ — **closed**: verified 2026-07-26, `sonner` is not
  present in `package.json`.
- 49 non-nexus layouts + layout picker: user decided "one shell: nexus, delete the rest" in the
  brainstorm — execute as its own wave AFTER the component system stabilises (big deletion; re-confirm scope at execution).
- Loader "Launching" label English-only; inline bilingual ternaries in nexus shell → t() keys (locale wave).
- 3 obsolete remaster-prompt files in reports/ — delete on user word.
