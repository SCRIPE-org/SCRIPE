# SCRIPE — Agent Handoff (current)

> Last updated: 2026-08-19 · Branch `scaling/wave2` on all three repos
>
> **This supersedes the 2026-08-11 handoff entirely.** That handoff described the Custom Fields
> 6-phase *capability* initiative (platform core → id-plumbing → engine integration → coverage
> sweep → catalog expansion → generator auto-wiring) as closed, which it is. What it does not
> know about is the **Custom Fields value-type wave programme** that started afterwards and is
> the active mission. Its "no single detailed handoff doc is current" pointer is obsolete: the
> governing documents are named below.

---

## 1. Authority stack for this mission

1. `AGENTS.md` — repository governance.
2. `CLAUDE.md` — model adapter.
3. `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` — **the design spec.** §8 is the
   wave table; §9 is the open-questions list; §4.3 is the value-type catalog.
4. `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` — **the status source of truth.** One section per
   closed work package, with real commit SHAs and real test counts.
5. The per-wave pre-plan ruling documents in `reports/` (see §5 below). Each is a numbered-ruling
   document with the same standing; later waves cite earlier rulings by number.

`CLAUDE.md` §3 is explicit that current phase status lives in the ledger, not in `CLAUDE.md`.
That applies here too: **read the ledger before assuming where this programme is.**

## 2. Global goal

Finish the CustomFields wave programme end to end, then plan — but do not implement — the next
major step. The user decided on **2026-08-18** (recorded in the ledger under "Product decisions —
user, 2026-08-18"):

- **PD-1** — execute **all six waves**, no pivot.
- **PD-2** — `Percent` stores **0–100**. A user typing `25` stores `25`.
- **PD-3** — `MultiSelect` uses a **child option table**.

## 3. Repository state

| Repo | Branch | HEAD | Verified state |
|---|---|---|---|
| Superproject `D:\01_PROJECTS\SCRIPE` | `scaling/wave2` | see `git log` | Reports + ledger + submodule pointers |
| `SCRIPE-Backend` | `scaling/wave2` | `8ac8f921` | **2928 passed / 0 failed** |
| `SCRIPE-Frontend` | `scaling/wave2` | `048f00b8` | **844 passed / 107 files** |

Nothing is pushed. There is one pre-existing untracked empty file named `return` in the backend
repo root — it predates this programme, is not part of any change, and should be left alone.

**Always verify submodule pointers before bumping them:** compare `git ls-tree HEAD <submodule>`
in the superproject against the child repo's real HEAD. Concurrent sessions have swept dirty
submodule pointers into unrelated commits in this repo before.

## 4. Where the programme actually is

| Wave | State |
|---|---|
| 0 — Stabilization | Complete |
| 1 — Domain rewrite | Complete **less Step 1.5 Part B** |
| 2 — Value-type handler contract | Complete (2.1, 2.2, 2.3a, 2.4-fallback, 2.5) |
| 3.1 — Tier A | Complete — `LongText`, `Date`-as-true-date, `DateTime`+zone, `MultiSelect` |
| 3.2 — Tier B batch 1 | Complete — `Email`, `Url`, `Phone`, `Percent`, `Rating` |
| 3.3 — Tier B batch 2 | Complete — `Currency`, `Duration`, `Time`, `Color` |
| **3.4 — Tier B batch 3** | **BLOCKED** — two missing security components |
| **3.5 — Platform option sets** | **BLOCKED** — a data model that was never designed |
| **4 — Entity reference** | **BLOCKED** — a missing security abstraction, plus a handler contract that cannot express the write path |
| 5 — Admin surfaces | **In progress.** 5.6, 5.4, 5.2 and 5.5 shipped (5.2 with a backend *and* a frontend fix round); **5.3 blocked on a user decision** (see §12); 5.1 blocked on P-4 |
| 6 — Projections, migration, export | Pre-plan ruling written (superproject `dcc3790`) — partial proceed |

**17 value types shipped, up from 5.** Every migration additive across PostgreSql (primary),
SqlServer and Oracle.

### Step 1.5 Part B — the one hard stop

Part B is the `DROP COLUMN` contract migration. It is **gated on operations, not on code**: real
production row counts, a full flag rollout across all 55 entity types with a real soak period, a
defined "clean" reconciliation criterion, and Docker-capable execution of the never-run
integration suites. **It must never be executed autonomously.**

## 5. The ruling documents

| Document | What it settles |
|---|---|
| `SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md` | A1–A17, adversarially verified |
| `SCRIPE_CustomFields_Wave2_Step2.5_Plan_Ready_Fact_Sheet.md` | Validator kinds, R1–R13 |
| `SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` | R1–R11 |
| `SCRIPE_CustomFields_Wave3.2_TierB1_Pre_Plan_Analysis.md` | R1–R7 |
| `SCRIPE_CustomFields_Wave3.3_TierB2_Pre_Plan_Analysis.md` | R1–R6 |
| `SCRIPE_CustomFields_Wave3.4_TierB3_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave3.5_OptionSets_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave4_EntityReference_Pre_Plan_Analysis.md` | **BLOCKED** ruling |
| `SCRIPE_CustomFields_Wave4_Q1_HRMS_Admin_StaffMember_Finding.md` | Closes design-spec §9 Q1 |
| `SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` | **P-1 … P-8** |
| `SCRIPE_CustomFields_Wave5_AdminSurfaces_Pre_Plan_Analysis.md` | Wave 5 PROCEEDS, partially |
| `SCRIPE_CustomFields_Wave6_Projections_Migration_Export_Pre_Plan_Analysis.md` | Wave 6 partial proceed, gate rewrite, one finding against closed work |

## 6. The prerequisite backlog — P-1 through P-8

Eight components, each blocking at least one wave and belonging to no wave. Full detail in
`SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md`.

P-1 per-record read authorization · P-2 media retrieval authorized per owning record ·
P-3 a server-side HTML sanitizer · P-4 a shared option-set entity · P-5 `Ownership` scoping ·
P-6 authoritative reference data · P-7 an authorization test harness · P-8 delete-event
propagation.

**Recommendation of record: hold these as a separate, explicitly-scoped programme with its own
review.** They are product-wide architecture and testing decisions that CustomFields merely
surfaced first. Attempting them inside a value-type wave would mean changing shared security
boundaries from a feature session — `CLAUDE.md` §10 forbids exactly that.

**P-7 deserves separate emphasis.** The API integration tests never exercise the ASP.NET
authorization pipeline; they construct controllers directly with a `TestCurrentUser` whose
`HasPermission` returns `true` unconditionally. **No existing integration test in any module can
prove any authorization behaviour.** That is true today, programme-independent.

## 7. Next safe action

1. **Get the row 5.3 framing decision from the user** (§12). Until it is answered, 5.3 cannot be
   planned: one answer makes it buildable, the other makes it blocked on P-1 + P-7. Do not infer it.
2. Then either build 5.3 (if presentation) or close Wave 5 at four of six rows with 5.3 recorded as
   blocked (if security). 5.1 stays deferred behind P-4 either way.
3. Execute whatever the Wave 6 pre-plan ruling (superproject `dcc3790`) rules buildable.
4. Then stop and plan the next major step without implementing it, per `CLAUDE.md` §19.

## 8. Working rules that have been earned the hard way

Each of these came from a real failure in this programme. They are not style preferences.

- **Mutation testing is the only proof a guard is real.** Six vacuous guards have been found this
  way — a green exit gate with missing branches, a dropped interface member, two false-green
  verdict paths, an assertion that silently became `X == X` when two signals were collapsed
  into one, and (row 5.2) a sentinel asserted against a fixture the test file wrote itself, over a
  builder that only passes its caller's array through. That fourth one was found only by reading
  across two tasks; neither agent erred alone. The sixth named in its own title the behaviour it
  failed to guard, and the hook that actually owned that behaviour had no test file at all — so
  **check that the module owning a property is the module being asserted against.**
- **Repo serialization: anything that builds or tests needs its repo to itself.** File-level
  ownership is not enough. Two agents may work concurrently only in *different* repos.
- **Never use migration file-count parity as a check.** SqlServer legitimately lacks
  `SnakeCaseNamingConventionCatchup` in 14 of 14 modules. Verify all 9 artifacts per migration
  (6 files + 3 snapshots) and grep additively: every hit for
  `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|DropIndex` must be inside `Down()`.
- **`scripe test backend` is whole-solution (~90s), has no filter flag, and must not be piped** if
  you intend to read the exit code — without `pipefail` the pipeline reports the pipe's status.
  Use the `scripe` CLI for all backend build/migration/test work, never raw `dotnet`.
- **`<Label htmlFor>` is inert** against this codebase's `div role="combobox"` trigger. Assert
  accessible names with `getByRole(..., { name })`, never `getByLabelText`.
- **Oracle landmines:** it silently drops `HasFilter` from generated DDL; it has zero native
  `DateOnly` support; `VARCHAR2` is BYTE-semantic with no `NLS_LENGTH_SEMANTICS=CHAR` anywhere,
  while `CLOB` is character-measured; `TimeOnly` renders as `NVARCHAR2(48)`.
- **Hardcoded frontend gate counts to bump on any catalog change:**
  `formatCustomFieldValue.test.tsx:574` → `toHaveLength(17)`;
  `validatorKindRegistry.test.ts:47-48` → `toHaveLength(13)` twice;
  `valueTypeRegistry.test.ts:26-28`, `:57-179` → a full byte-for-byte `toEqual` snapshot of all 17.
- **`guides/workspace_custom_fields_guide.md` is edited by multiple concurrent sessions on the
  same day.** Re-read it immediately before editing.
- Never dispatch an agent with `isolation: "worktree"` on this project.
- Never start a dev server or browser preview to verify; code-read and tests only.
- **A missing agent completion record is not a missing commit.** Row 5.5's agent was reported
  `stopped` with an empty output file after the previous session's process exited; the work was
  committed and the tree was clean. Check `git log` in the child repo before re-doing anything.
- **`TimezonePicker.test.tsx` times out under a heavily parallel full-suite run** (3 cases, 15s
  timeout) and passes on an immediate re-run of the same tree. Re-run before treating it as a
  regression.
- **The frontend has one pre-existing `tsc --noEmit` error** in
  `src/core/crud/customFieldsExtension.fetchCount.test.tsx` (a `vi.fn()` typing). `npx tsc --noEmit`
  is therefore never expected to be clean; count the errors and check none are yours.

## 9. Security rules — non-negotiable

- **Never reference Claude, Anthropic, or any AI tool** in commit messages, code, comments, or
  docs. No `Co-Authored-By` AI footers. Commits are team work.
- **Never commit API keys, secrets, tokens, or hardcoded credentials.** Env vars / secrets vault
  only. Assume the code could be public or audited.
- **P0 stop rule** (`CLAUDE.md` §10): cross-tenant access, auth or permission bypass, raw secret
  storage, secret logging, booking double allocation, financial corruption, migration data loss,
  youth-data exposure, protected media bypass, revoked device syncing. Fix or contain before
  dependent work. Never "continue and fix later."

## 10. Open items owned elsewhere

Six latent defects were surfaced during this programme's research and deliberately **not** adopted:
`OperatingPolicy.OpensAt/ClosesAt` as lexical `NVARCHAR2(48)` on Oracle (FacilityOperations);
`ApiKeyDailyStats` model/schema divergence after Wave 3.1's Core `DateOnly` branch (Integrations);
an unverified Oracle filtered-index assertion (Analytics); `ValueOptionId`'s `ClientSetNull` never
firing for a soft-deleted option (CustomFields, latent); `VALIDATION_MAX_LENGTH` unmapped in the
frontend error handler (Frontend); `<Label htmlFor>` inert for roughly 34 `GenericSelect` sites
outside CustomFields (Frontend).

Also open: `task_a8c1d1a9` — the Postgres integration suites that have never been executed, because
this environment has no Docker. They compile clean and are excluded from `scripe test backend` by
design; the run's per-project totals confirm their absence from the count.

## 11. Design-spec questions still open

§9 Q2 (reordering at scale — no move-to-position input, no alphabetical-sort toggle, no virtualised
list anywhere in the app), Q4 (inline-create rollback), Q5 (`identity.theme` /
`marketplace.applisting` have no `TenantId`; reference types must not target them until resolved),
and Q6 (option-set versioning against standards drift). Q1 and Q3 are closed.

## 12. The one decision blocking row 5.3

**Is field visibility a security control or a presentation control?**

Research: `scratchpad/w5/5.3-visibility-rules-research.md`. The design spec does not say, and the
ambiguity is load-bearing:

- **Presentation** (the control does not render; the value still travels the wire) → 5.3 is
  **buildable**: a CRUD layer for the inert `FieldVisibilityRule`, a closed condition model, a
  client-side evaluator, one suppression point in the renderer. No P-item binds. Comes with a
  standing obligation never to describe the feature as security, in the UI, the operator guide or
  the API contract.
- **Security** (the value must not reach a failing caller) → 5.3 is **BLOCKED on P-1 and P-7**:
  per-record, per-caller authorization on every value read path (three today, five after Wave 6),
  which is the shape P-1 already rules blocks Wave 4; and under P-7 no integration test in any
  module can prove any authorization behaviour, so the control could not be shown to work. It would
  also stand up a second, competing field-level-security mechanism beside the one that already
  ships.

Evidence tilts to presentation on five independent grounds (§6's fourteen security gates omit it;
S-12 assigns value-hiding to `FieldDefinition.Sensitivity` instead; a wired FLS mechanism already
occupies that slot; the nearest in-repo analogue is explicitly client-side; the frontend's existing
`isVisible` already means "not rendered, still sent").

The counter-signal is real and must be answered whichever way this lands: `FieldVisibilityRuleType`
already ships `Permission` and `Role` members, in the database, whose names invite the security
reading. Under the presentation answer they are a naming hazard — either documented in the admin UI
as presentation-only convenience ("don't show a control to users who couldn't act on it anyway") or
dropped from buildable scope until this is revisited.

**Do not infer this and proceed.** It is a product decision with a security boundary attached —
exactly the case `CLAUDE.md` §5 reserves for asking.
