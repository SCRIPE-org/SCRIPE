# SCRIPE — New-Chat Handoff: Custom Fields Platform Capability

> Written 2026-08-10. Originally written at the end of the Wave 2 mega-prompt audit session, when
> Custom Fields was still a definitions-only registry with zero value storage. **Updated the same
> day, end of the session that took Custom Fields from that starting point through Phase 1
> (platform core), Phase 2 (id plumbing), and Phase 3 (engine integration + inline add) — all three
> now shipped, reviewed, and build-verified.** Everything in §5 onward reflects the current state,
> not the original starting point. If anything here conflicts with current source, current source
> wins; say so and move on.

---

## 0. Read this first

You are a fresh session with zero memory of prior conversations. Read in this order:

1. `CLAUDE.md` (repo root) — governs authority, P0 rules, commit/security hygiene. Its §0 "Start
   Order" is the actual protocol; follow it, don't just skim it.
2. This file.
3. [`reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md`](SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md) —
   the design of record for the whole Custom Fields platform capability, Phases 1–6. Read this
   before touching Phase 4, 5, or 6 — it has the exit gate, file:line citations, and the D1–D8
   design decisions already made and confirmed with the user. Do not re-litigate a `D`-numbered
   decision without a reason; check here first.
4. [`reports/SCRIPE_Wave2_MegaPrompt_Completeness_Audit_2026-08-10.md`](SCRIPE_Wave2_MegaPrompt_Completeness_Audit_2026-08-10.md) —
   the original Wave 2 horizontal audit this handoff used to summarize. Superseded as the "next
   safe action" pointer (Custom Fields is that now, see §5–§7 below), but still the record of what
   that audit found and fixed.
5. [`guides/workspace_custom_fields_guide.md`](../guides/workspace_custom_fields_guide.md) — **stale
   as of this update.** It documents the pre-Phase-1 definitions-only state. Treat it as historical;
   the design doc (item 3 above) and this file are the current ground truth. Worth a rewrite pass
   once Phase 4 (coverage sweep) lands and the picture stabilizes further — not urgent before then.

No worktree isolation is used in this project — you work directly on the shared checkout. Nothing
across this whole Custom Fields effort has been pushed to a remote; everything is local commits on
`scaling/wave2`.

## 1. Authority stack (pointers only — don't re-read the source docs unless scope is actually in
question)

`CLAUDE.md` → `AGENTS.md` → the master blueprint stack listed in `CLAUDE.md` §0 →
`SCRIPE_AI_CONTEXT_MASTER.md` for phase/wave grounding. Product framing (Sports Operations OS,
not Football-only) and Phase 2 scope (2A–2E, Facility/Booking + Academy + Football Intelligence)
are already resolved per `CLAUDE.md` §5 — do not re-ask these. (Note: that "Phase 2" is the
product-master-plan's 2A–2E numbering, a *different* thing from Custom Fields' own internal
Phase 1–6 numbering used throughout this document. Don't conflate the two when reading `CLAUDE.md`.)

## 2. Global goal / where this sits

Per `CLAUDE.md` §3: Phase 1 gaps closed, product master-plan Phase 2 (2A–2E) in progress. The
original Wave 2 mega-prompt audit (§4 below) was cross-cutting hardening work done before
continuing into Wave 2B; Custom Fields was picked as the worked example of "finish an incomplete
module" and has now had three of its own six internal phases built end to end. **Wave 2B has still
not started.** Custom Fields Phases 4–6 (§8 below) are the natural next step in this specific
thread; whether to do those next or pivot to Wave 2B is a call for whoever picks this up with the
user, not decided here.

## 3. Branch / commit state (verified clean at this update)

| Repo | HEAD | Status |
|---|---|---|
| Superproject (`D:\01_PROJECTS\SCRIPE`) | `0582ab6` | clean |
| `SCRIPE-Backend` | `a534999d` | clean |
| `SCRIPE-Frontend` | `aa41f535` | clean |
| `SCRIPE-Dev-Tools` | `657f20e` | clean |

Branch: `scaling/wave2` everywhere. No pending backend migrations from this session's own work —
Phase 3 was frontend-only, zero backend changes (confirmed as a Phase 3 global constraint and never
violated). Phase 1/2's migrations were generated and applied in prior sessions.

## 4. What the original Wave 2 audit session closed (unchanged from the original handoff — see the
audit report for full detail)

- `AdminsPage` infinite-render crash — fixed (unstable empty-array default).
- Superadmin false "not authorized" on tenant-context workspaces — fixed, 4 handlers, live-verified.
- A **separate** tenant-admin stuck-on-loader bug (looked like an auth bug, wasn't) — fixed, 3
  frontend rendering bugs, live-verified.
- Marketplace + Plugins workspaces were fully dead (commented-out DI) — fixed.
- Media workspace permanently locked (dead `FeatureFlag`) — fixed via regroup into `admin`.
- 4 single-item workspaces regrouped: Analytics/Custom Fields/Media → `admin`; Work Management →
  `hrms`. Live-verified via `/Menus/my/routes`.
- Work Items "Assigned To" — raw-GUID text field replaced with a real admin-search picker.
- Compliance DSR: cross-tenant leak (P0), permanent erasure-stuck-state, and a dead export-download
  URL — all fixed, 3 new EF migrations applied.
- 7 per-workspace guides written (`guides/workspace_*.md`).
- `EditionSeeder` `DbUpdateConcurrencyException` — root-caused and fixed (retry headroom 3→8 +
  backoff). Not independently live-verified under an actual concurrent-boot race — see §9.
- 3 cross-tenant IDOR leaks flagged, found to already be fixed by an earlier, misleadingly-labeled
  commit (`3ca40bec`) — re-verified, not a gap.

## 5. Custom Fields — what's actually built now (Phases 1–3, all shipped)

**Starting point (as of the original audit):** definitions registry only, zero value storage, zero
consumers, defining a field had no effect anywhere.

**Phase 1 — Platform core.** `CustomFieldValue` entity (typed columns: `ValueText`/`ValueNumber`/
`ValueBoolean`/`ValueDate`), polymorphic attachment via `EntityTypeKey` + `OwnerEntityId` (same
pattern `WorkItem` already used — no cross-module FK), 3-provider migrations, `IEntityTypeRegistry`
extended with `PermissionResource`, gate-based query/command handlers, `CustomFieldValuesController`
(GET definitions, GET definitions+values, PUT full-replace), frontend service/repository/hook
groundwork (`useEntityCustomFields`). Full detail:
[`reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md`](SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md) §5.

**Phase 2 — Id plumbing (D3).** 22 controllers across PartyKernel (7), Hrms (7), OrganizationCore
(6), FacilityOperations (2) had a bug: `CreatedAtAction(..., result.Value)` returned the created
record's id as a bare scalar instead of `{ id }`, which can't be safely extended later. Fixed to
`new { id = result.Value }`, one line each, kept `CreatedAtAction`/201 (not switched to `Ok`/200 —
checked, nothing in the frontend reads status code, only body, so this was a real choice made and
documented, not an oversight). 4 other controllers that matched the same grep pattern
(`BookingHoldsController`, `StripeConnectController`, `UserAuthController`,
`OAuthApplicationsController`) were investigated and correctly left alone — each already returns a
different, appropriately-shaped body (a multi-field result object or an auth token), not a bare id.

**Phase 3 — Engine integration + inline add (D8).** The big one. `GenericCrudView` (core, every CRUD
screen in the app renders through it) gained `entityTypeKey?: string` on `CrudConfig`. When set: the
create/edit form gets the entity type's active custom-field definitions appended as extra
`FieldConfig` entries under a "Custom Fields" section, split back out from the entity's own fields on
submit via a namespacing scheme (`encodeCustomFieldName`/`decodeCustomFieldName`), saved via a
separate API call after a successful create/update. A permission-gated "+ Add custom field" trigger
on every integrated form opens a dialog to create a brand-new field definition without leaving the
form, pre-filled with that form's own entity type.

Because `src/core` (frontend) has essentially zero precedent for importing feature-module code into
a universally-shared UI component (some existing exceptions for permissions/auth constants, but
never a hook reaching into a module's data layer the way this needed), `GenericCrudView` does **not**
import the CustomFields module directly. Instead: `src/core/crud/customFieldsExtension.ts` defines a
small typed registry (`CustomFieldsExtensionApi`, `registerCustomFieldsExtension`/
`getCustomFieldsExtension`) and a hook (`useCustomFieldsFormFields`) that always calls the same
primitive React hooks regardless of registration state, delegating only to plain async functions —
never to another hook — so React's Rules of Hooks hold no matter when the extension registers. The
CustomFields module implements the contract and self-registers via a side-effect import
(`bootstrap.ts`) wired into `src/app/layout.tsx`, the app's one composition root.

Party People is the one screen wired live today (`entityTypeKey: "party.person"`, one line in
`PartyPersonListView.tsx`) — the exit-gate screen per the design doc.

**Execution process:** all three phases built via `superpowers:subagent-driven-development` — fresh
implementer subagent per task, independent task review (spec + quality) after each, fix loops where
findings surfaced, a final whole-branch review at the end, one fix wave, one scoped re-review. Phase
3's final whole-branch review (dispatched on the most capable available model, per the skill's own
guidance) caught real, non-obvious cross-task bugs no single task's scoped review could have seen —
worth reading the design doc's git log / this session's own record if you want the specifics, but
the short version: an unguarded array spread that would have crashed 8 real screens not using
`entityTypeKey`, a genuine Next.js Server/Client Component boundary build failure, the inline-add
trigger's own refetch wiping the form it was supposed to help fill in, silent-failure paths in the
core fetch hook, silent data loss on any screen whose create response doesn't return `{ id }`, and a
real 422 when clearing a Number/Text custom field on edit. All six fixed in one wave, independently
re-verified — twice, by different reviewers running the actual `scripe build frontend` production
build, not just `tsc`/`vitest` (which cannot see the Server/Client boundary class of bug at all).

## 6. What was verified, and what wasn't, this round

**Verified, repeatedly, independently:** `scripe build backend` and `scripe build frontend` both
clean throughout — 0 warnings, 0 errors, all 129 frontend routes generated. Every task's unit tests
pass. The final whole-branch review and its fix-wave re-review each independently re-ran the full
production build themselves rather than trusting a prior claim, and both came back clean.

**Not verified this round — explicit user instruction, not an oversight:** the user said, mid-session,
*"leave the test and update db and seed I will manually make it just make the scripe build to test
all works"* — meaning: no `scripe test` execution, no `scripe db update`/`seed`/`reset`, no dev-server
preview, all from this session going forward. That instruction was honored for the entirety of Phase
3. **Nobody has watched a custom field actually render, get filled in, save, and round-trip back in a
real browser this round.** The final review's own recommendation: that should be the first thing
done in whatever session picks up next, specifically exercising: create a Person with a value in a
custom field, edit and change it, edit and clear it (the exact case Phase 3's fix wave repaired),
and use the inline-add dialog mid-form (the exact case that used to wipe the form before the fix).

Earlier in this same session, before the user's build-only instruction landed, an attempt at live
browser verification surfaced a genuinely separate, pre-existing problem — see §9.

## 7. Carry-forward items for Phase 4 (before a second screen adopts `entityTypeKey`)

Two things the final review's re-reviewer flagged as real but not reachable on the one screen
integrated today (Party People, whose `createItem` happens to return `{ id }`):

1. **Error visibility on a second screen.** The missing-`{id}` guard Phase 3 added (throws when
   `entityTypeKey` is set, there are custom values to save, but no id came back) is correctly placed,
   but on a screen built on the standard `useCrudViewModel`, the create modal closes and a success
   toast fires *before* that guard's `saveValues` call even runs — `onCreateSuccess` is wired to the
   mutation's `onSuccess`, which fires the moment `createItem`'s own promise resolves, not whenever
   the caller's `await` chain finishes. So the thrown error would land on an already-closed dialog.
   Root fix touches `useCrudViewModel`/`useGenericMutations` — used by every create/update flow
   app-wide, not just custom-fields ones — which is why this wasn't folded into Phase 3's fix wave.
   Worth fixing before a second `entityTypeKey` screen ships, especially one whose `createItem`
   *doesn't* reliably return `{ id }`.
2. **Untested `defaultValue`-seeding path.** The Phase 3 fix wave removed a remount-on-async-arrival
   behavior in favor of `GenericForm`'s existing seed-only-undefined-fields effect already handling
   it — verified correct by direct code reading, but no test asserts that an *edit* form's custom
   field actually picks up its **stored** value (not just renders) when definitions arrive
   asynchronously. A one-line `defaultValue` on the relevant test fixture would close this.

Also carried forward, lower priority: a cleared custom **Date** field's real behavior is more subtle
than a first read suggests — it *does* clear correctly server-side (full-replace semantics), except
in the one case where the Date field is the *only* custom value on the form, where the save call is
skipped entirely because there's nothing left to send. Investigate if it ever becomes user-visible.

## 8. Custom Fields — what's left (Phases 4–6, not started)

Full detail in the design doc §6. Short version, in sequence:

- **Phase 4 — Coverage sweep.** Set `entityTypeKey` on the 14 screens whose keys already exist
  (7 PartyKernel, 7 Hrms) — genuinely one line each, per Phase 3's whole design intent. Read §7 above
  first; the error-visibility gap is worth closing before or alongside this, not after.
- **Phase 5 — Catalog expansion.** Per-module `IEntityTypeCatalog` + `IEntityExistenceChecker` for
  modules with no entity-type keys today (Venue/Facility, Resource Scheduling & Booking,
  WorkManagement, and — per a user question this session — potentially Identity/`Admin`, though that
  one needs its own design discussion: `Admin` is a security-sensitive auth-credential entity, not a
  business record, and the more natural target for "extra profile fields" is `party.person`, already
  wired, or `hrms.staff-member`, not yet swept in — see design doc D7's exclusion principle before
  assuming Identity is in scope).
- **Phase 6 — Generator/studio auto-wiring (D4).** Default-on in the `scripe-cli` module/feature
  generator with a `--no-custom-fields` opt-out, plus the equivalent toggle in `scripe-studio`'s UI.
  Not started; five layers per the design doc (CLI → backend templates → frontend templates → studio
  engine → studio UI).

Every phase gets its own design discussion before being built — same standing instruction that has
governed this whole effort from the start, re-confirmed multiple times this session. Don't skip
straight to implementation on any of these three without that checkpoint.

## 9. Unrelated things discovered and spun off this session — do not silently pick these up as part
of Custom Fields work; they're separate, already-flagged background tasks

While briefly attempting live DB/browser verification before the user's build-only instruction
landed, three genuinely separate, pre-existing problems surfaced (none caused by Custom Fields work,
none blocking it) and were flagged as background tasks rather than fixed inline:

1. **`scripe db reset --all` is unsafe for this repo's actual DB topology.** Every one of the 17
   backend modules resolves to the *same* physical SQL Server database (`Server=SEIF\SCRIPE;
   Database=SCRIPE_SHARED`) per `.env.development`, but `reset --all` drops+recreates once per
   module in a loop — so with 17 modules sharing one DB, the effective behavior is "drop the shared
   database 17 times," and only the last module (plus whatever the generic per-module seeder loop
   defensively re-migrates afterward) survives intact. Entitlements specifically doesn't self-heal
   because it seeds through a different, earlier startup-orchestrated code path that has no
   defensive re-migrate, unlike the other 16 modules' generic seeder loop.
2. **`DevSeeder` (the class that generates a year of realistic fake tenant/party/staff data, and the
   `sysadmin001@scripe-dev.local` / `P@ssw0rd` login) is dead code.** `scripe db seed --dev` passes
   `--seed-dev` through to the app, but nothing in `Program.cs`/`SeedingExtensions.cs` actually wires
   that flag to `DevSeeder.SeedAsync`. Confirmed via a full-backend grep: zero call sites outside the
   file's own definition and a docs reference. Running `--dev` today produces zero fake data,
   silently.
3. **A feature-gate policy gap:** `Identity.Application.Commands.Tenant.RollbackTenantCreationCommand`
   has no `IRequireFeature` implementation and isn't in `FeatureGatePolicyRegistry`'s exclusion list,
   failing `FeatureGatePolicyTests.AllCommands_MustBeGatedOrExplicitlyExcluded`. Whoever picks this up
   should investigate whether a rollback/compensation command should be excluded (likely — gating a
   cleanup action behind a feature flag risks leaving a partially-created tenant unrecoverable) before
   just adding an exclusion, per that test's own stated intent.

All three were flagged as spawned background-task suggestions in-session (chips the user can start
independently). If picking up fresh work and one of these chips is still pending, it's safe to start
— they're real, scoped, and independent of Custom Fields.

## 10. Actions not to repeat / traps found across this whole effort

- **Don't edit `EditionSeeder.cs` (or any file under active `IHostedService` startup-seeding) while
  `dotnet watch` is running without stopping the watch process first** — this caused a real
  concurrency bug in the original audit session. Stop watch, edit, `scripe build backend`, then
  reseed manually — don't run both.
- **Don't write a second Work Items guide.** Already exists, inside
  `workspace_staff_management_guide.md`.
- **Don't re-run the full workspace/menu/seeder audit from scratch.** Done — read the completeness
  audit report.
- **Don't run `scripe db reset --all` expecting it to work cleanly on a from-scratch database** — see
  §9 item 1. If you need a clean DB, either accept the manual-patch workaround (this session used
  `scripe db update -m <FailedModule>` after the fact) or pick up the spawned task to fix the CLI
  properly first.
- **Don't assume `scripe db seed --dev` populates fake data** — see §9 item 2. It currently does
  nothing.
- **A user-instance and Explore/general-purpose subagents share this checkout with no worktree
  isolation.** Give parallel agents explicit, non-overlapping file ownership, and `git diff`/`git
  status` before committing rather than a broad `git add -A`.
- **Never use `dotnet`/`pnpm` raw commands for build/migrate/test** — use the `scripe` CLI.
- **Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name** —
  hard rule, `CLAUDE.md` §18.
- **When writing an implementation plan, verify relative import paths and unused-import hygiene by
  actually reading the target file's location, not by copy-adapting a sibling file's path.** Phase
  3's own plan had two small self-authored bugs of exactly this kind (a wrong `../../../../di` path
  that should have been one level shallower, and several imports the plan's code blocks specified but
  never actually used) — both caught by review, not by the plan author, and both fixed. Cheap to avoid
  by checking directory depth explicitly when writing a plan, not just when implementing one.
- **A shared-branch, no-worktree-isolation setup means concurrent fix loops on different
  already-completed tasks can interleave commits on the same branch.** This happened once in Phase 3
  (a Task 4 build-check discovery triggered reopening Task 2's already-"complete" ledger entry while
  Task 4's own review was still pending) — handled correctly by scoping each review package to the
  exact commit range that task's own changes span, not assuming `HEAD~1` or a clean linear history.
  Worth remembering if resuming a subagent-driven-development run after a compaction: trust the
  ledger's recorded commit SHAs, not an assumption about ordering.

## 11. Next safe action

Start §8 (Phase 4). First step: read the design doc's Phase 4 section, then open a short discussion
with the user on §7's carry-forward items (specifically the error-visibility gap) before sweeping the
14 screens — fixing that first, or at least deciding it's acceptable to defer, is worth doing before
14 screens depend on the same silent-failure-on-close code path. Don't skip straight to the sweep
without that checkpoint — same standing instruction as every phase before it.

If picking up somewhere other than Phase 4 (e.g. Wave 2B, or one of the §9 background tasks instead),
that's a legitimate call too — just make it explicitly with the user rather than defaulting into
Phase 4 because it's "next" on a list.
