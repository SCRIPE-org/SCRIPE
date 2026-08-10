# SCRIPE — New-Chat Handoff: Finish Custom Fields (and the rest of the Wave 2 tail)

> Written 2026-08-10, end of the session that ran the full Wave 2 mega-prompt workspace/seeder/
> access audit. Every claim below was independently verified this session (live browser tests,
> direct file reads, `git log`/`git diff`, clean builds) — not carried forward from an older report
> on trust. If anything here conflicts with current source, current source wins; say so and move on.

---

## 0. Read this first

You are a fresh session with zero memory of prior conversations. Read in this order:

1. `CLAUDE.md` (repo root) — governs authority, P0 rules, commit/security hygiene. Its §0 "Start
   Order" is the actual protocol; follow it, don't just skim it.
2. This file.
3. [`reports/SCRIPE_Wave2_MegaPrompt_Completeness_Audit_2026-08-10.md`](SCRIPE_Wave2_MegaPrompt_Completeness_Audit_2026-08-10.md) —
   the full item-by-item audit this handoff summarizes. Read it before assuming anything about
   Wave 2 is unfinished — most of it is done and verified; only a handful of items are real gaps.
4. [`guides/workspace_custom_fields_guide.md`](../guides/workspace_custom_fields_guide.md) — the
   technical ground truth for the mission below. It documents exactly what exists today and cites
   file:line for every claim.

No worktree isolation is used in this project — you'll be working directly on the shared checkout.
Nothing this session touched is pushed to a remote; everything is local commits on `scaling/wave2`.

## 1. Authority stack (pointers only — don't re-read the source docs unless scope is actually in
question)

`CLAUDE.md` → `AGENTS.md` → the master blueprint stack listed in `CLAUDE.md` §0 →
`SCRIPE_AI_CONTEXT_MASTER.md` for phase/wave grounding. Product framing (Sports Operations OS,
not Football-only) and Phase 2 scope (2A–2E, Facility/Booking + Academy + Football Intelligence)
are already resolved per `CLAUDE.md` §5 — do not re-ask these.

## 2. Global goal / where this sits

Per `CLAUDE.md` §3: Phase 1 gaps closed, Phase 2 (2A–2E) in progress. This session ran a large
horizontal audit across workspaces/seeders/access-control (the "Wave 2 mega-prompt") rather than
a specific 2A–2E work package — it was cross-cutting hardening work the user asked for before
continuing into Wave 2B. **Wave 2B has not started yet.** The user's own stated sequencing: finish
the Wave 2 tail (this document's mission) first, *then* go to Wave 2B.

## 3. Branch / commit state (verified clean at handoff time)

| Repo | HEAD | Status |
|---|---|---|
| Superproject (`D:\01_PROJECTS\SCRIPE`) | `c501ae4` | clean |
| `SCRIPE-Backend` | `d34d3b4d` | clean |
| `SCRIPE-Frontend` | `6a1eba2d` | clean |
| `SCRIPE-Dev-Tools` | unchanged this session | — |

Branch: `scaling/wave2` everywhere. No pending migrations (last migration, `AddDsrExportDataJson`,
was generated **and applied** earlier this session — confirmed via `scripe db update -m Compliance`).

## 4. What this session closed (see the audit report for full detail — this is the short version)

- `AdminsPage` infinite-render crash — fixed (unstable empty-array default).
- Superadmin false "not authorized" on tenant-context workspaces — fixed, 4 handlers, live-verified.
- A **separate** tenant-admin stuck-on-loader bug (looked like an auth bug, wasn't) — fixed, 3
  frontend rendering bugs (non-deterministic encrypted id used as a cache key / effect dependency,
  plus an unbounded rAF gate), live-verified.
- Marketplace + Plugins workspaces were fully dead (commented-out DI) — fixed.
- Media workspace permanently locked (dead `FeatureFlag`) — fixed via regroup into `admin`.
- 4 single-item workspaces regrouped: Analytics/Custom Fields/Media → `admin`; Work Management →
  `hrms`. Live-verified via `/Menus/my/routes`.
- Work Items "Assigned To" — raw-GUID text field replaced with a real admin-search picker.
- Compliance DSR: cross-tenant leak (P0), permanent erasure-stuck-state, and a dead export-download
  URL — all fixed, 3 new EF migrations applied.
- 7 per-workspace guides written (`guides/workspace_*.md`) — user-guide + deep technical section
  each. Work Items has no separate guide by design — it's inside `workspace_staff_management_guide.md`
  since the regroup merged it under `hrms`.
- `EditionSeeder` `DbUpdateConcurrencyException` — root-caused (the seeder reseeds on every app
  boot via an `IHostedService`; a `dotnet watch` restart racing a manual CLI reseed is a genuine
  two-writer race) and fixed (retry headroom 3→8 attempts + backoff). **Not independently
  live-verified under an actual concurrent-boot race this session** — the fix is sound and builds
  clean, but if you touch this file again, know that the concurrent-race path itself wasn't
  re-exercised end-to-end. See §7.
- 3 cross-tenant IDOR leaks flagged earlier in the session (`GetUserGroupsQueryHandler`,
  `GetUserGroupsByTenantQueryHandler`, `GetAvailablePermissionsForTenantCreationQueryHandler`)
  turned out to already be fixed by an earlier, misleadingly-labeled commit (`3ca40bec`, message
  says "mojibake cleanup," diff actually adds the real tenant-scoping guards). Re-verified directly
  against current file contents — the guards are live. Not a gap.

## 5. What's still genuinely open (full detail + priority order in the audit report's Plan section)

Recommended before Wave 2B, none of them blocking, none of them P0:

1. Feature-off denial sweep (confirm a tenant without a feature is actually denied, not just that
   superadmin bypass works).
2. `ContextScope` audit across every `IModuleMenuProvider.Workspace` (not just the ones that
   already surfaced as bugs).
3. A standalone seeder inventory table (every `Feature` key × its seeded quota default).
4. Two already-documented Work Items polish items (raw-id display in the Assigned To column;
   picker only searches Admins, not Users).

None of these need discussion-per-step the way Custom Fields does (§6) — they're narrow, well-
scoped verification/fix tasks. Pick them up opportunistically; they don't need their own mega-
planning pass.

## 6. The main event: Custom Fields — make it real

This is what the user explicitly wants this new session to start with, as the worked example of
"finish an incomplete module."

**Current state (verified, cited in the guide):** Custom Fields is a definitions registry only.
`CustomField` has no value-storage counterpart anywhere in the codebase — searched exhaustively,
zero matches for a `CustomFieldValue` type. No other module's frontend reads or renders these
definitions. Defining a field today has zero effect anywhere outside its own admin screen.

**What it would take** (scoping note from the guide, not a design — treat as a starting point to
discuss, not a spec to implement blind):

1. A value-storage table/entity (e.g. `CustomFieldValue`) keyed by tenant + entity-type key + the
   owning record's id + the field-definition's id, holding the actual typed value for one record —
   analogous to how `WorkItem` already attaches to arbitrary records via entity-type key + id
   rather than a foreign key (see `WorkManagement.Domain/Entities/WorkItem.cs` for that exact
   pattern already working in this codebase).
2. A generic field-renderer component that a consuming module's create/edit form (Party People,
   Staff Members, etc.) mounts, passing its own entity-type key and record id — fetches the
   matching field definitions, renders inputs per `ValueType`, reads/writes through the new
   storage layer.

**Explicit standing instruction from the user, carried forward from the original mega-prompt —
do not skip this:** *"we should discuss how each step should work"* — before implementing each
piece (the value-storage schema, the renderer component, each consuming module's integration),
present the approach and get it confirmed rather than building straight through. This mission is
sized for several distinct steps (schema/migration → one backend read/write path → one frontend
renderer → wire it into a first consuming module as a proof of concept → then decide whether/how
to roll it out to the rest) — treat each as its own checkpoint, not one big implementation pass.
Suggested first checkpoint: which consuming module should be the first to actually render/save a
custom field value (Party People and Staff Members are the two most-referenced candidates in the
guide) — that choice affects the renderer's first integration shape, so it's worth confirming
before writing code, not assuming.

## 7. Actions not to repeat / traps already found this session

- **Don't edit `EditionSeeder.cs` (or any file under active `IHostedService` startup-seeding) while
  `dotnet watch` is running without stopping the watch process first**, or expect its own
  auto-restart-triggered reseed to race any manual `scripe db seed` you run — this is exactly what
  caused the concurrency bug this session spent significant effort on. If you need to iterate on a
  startup seeder, stop watch, edit, `scripe build backend`, then reseed manually — don't run both.
- **Don't write a second Work Items guide.** It already exists, inside
  `workspace_staff_management_guide.md`. Check there before concluding something is undocumented.
- **Don't re-run the full workspace/menu/seeder audit from scratch.** It's done — read the
  completeness audit report instead of re-deriving it.
- **Don't treat `task_97780d70` (the IDOR chip) as still open** — it's stale, already fixed, see
  §4 above. If you see it in a task list, it's safe to dismiss if the tooling allows it.
- **A user-instance and Explore/general-purpose subagents share this checkout with no worktree
  isolation.** If you dispatch parallel agents, give each one explicit, non-overlapping file
  ownership (per `CLAUDE.md` §8), and `git diff`/`git status` before committing rather than a
  broad `git add -A`.
- **Never use `dotnet`/`pnpm` raw commands for build/migrate/test** — use the `scripe` CLI
  (`scripe build backend`, `scripe db add-migration`/`update`/`seed`, etc.) per this repo's own
  convention.
- **Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name** —
  hard rule, `CLAUDE.md` §18.

## 8. Next safe action

Start §6. First step: read the Custom Fields guide's "How it actually works" and "What it would
take to make this real" sections in full if you haven't already, then open a short discussion with
the user on the two open design questions before writing any code: (a) exact shape of the value-
storage entity/migration, (b) which module goes first for the renderer integration. Don't skip
straight to schema/migration work without that checkpoint — it's the user's explicit standing
instruction, not a suggestion.
