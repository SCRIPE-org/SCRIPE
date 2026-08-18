# CustomFields Wave 3.1 — Tier A Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Ship `LongText`, `MultiSelect`, `DateTime` (with zone id) and `Date` (as a true calendar date), completing Tier A of the value-type catalog.

**Architecture:** Four new columns across both live value tables, one new child table for MultiSelect's many-options, a widened `IValueTypeHandler` column abstraction, and four new handlers. The `EntityFieldValue` unique index is **retained** (R2).

**Tech Stack:** .NET 10 / EF Core / CQRS (`SCRIPE-Backend`), React + TypeScript + Vitest (`SCRIPE-Frontend`).

## Required reading before any task

1. **Rulings R1–R11, binding:** `reports/SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md`. Each task cites the sections it needs. **Read your cited sections in full; do not re-derive them.**
2. User decisions PD-1/PD-2/PD-3 in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.

## Global Constraints

- **Three providers.** PostgreSql primary; SqlServer and Oracle must also work. Only T3 generates a migration.
- **Never reference Claude, Anthropic, or any AI tool** in commits, code, comments or docs. **Never commit secrets.**
- Backend via the `scripe` CLI only. Frontend via `npm run build` / `npm run test`.
- Baselines at plan time: backend `d6ddb7d2` **2490/0**; frontend `3b180f08` **473 passed / 77 files**.
- Repos are submodules — commit inside them, never bump superproject pointers.
- Docker unavailable: `tests/API.IntegrationTests/**` must compile, will not run. Never imply otherwise.
- **Other sessions work in this superproject** and their commits sweep dirty submodule pointers. Check `git log` before and after your commits; report anything you did not author.

## The four scope corrections this plan is built on

The design spec's one-line Wave 3.1 row does not survive contact with the code. Stated up front so no task rediscovers them:

1. **`Date` as a true date is not additive as specified.** `DateOnly` renders `NVARCHAR2(10)` — a string — on Oracle (proven: `ApiKeyDailyStats.cs:13` and its three snapshots). And `DatabaseConventions` runs *after* module configuration, unconditionally overriding `DateTime` column types, so the obvious fix yields three different types across providers while staying green on the PostgreSql-only apply test. R6 resolves it via a new column plus a Core convention change.
2. **`Date` and `DateTime` cannot share `ValueDate`.** One is a calendar date, one a UTC instant, and there is one column.
3. **Wave 2's exit gate is breached in code.** `SelectOptionsOwnership.cs:61-62` is a concrete-class test that rejects every MultiSelect definition at creation; `ValueTypeParsing.ExtractScalar:15-43` returns failure for JSON arrays so MultiSelect payloads 422 before any handler runs.
4. **There is no enum-driven backend completeness gate.** Adding an enum member with no handler, DI line or Descriptor fails **zero** unit tests. T1 fixes this first.

---

## Task list

| # | Deliverable | Repo |
|---|---|---|
| T1 | Enum-driven completeness gate (R10) — **first, before any type** | Backend |
| T2 | Widen `IValueTypeHandler` to a column abstraction (R9) | Backend |
| T3 | Storage: 3 columns × 2 tables, `EntityFieldValueOption`, Core `DateOnly` convention, 3-provider migration (R1, R3, R6, R7, R8) | Backend |
| T4 | Unblock MultiSelect: `SelectOptionsOwnership` capability flag + `ExtractScalar` array support | Backend |
| T5 | `LongTextValueTypeHandler` (R8) | Backend |
| T6 | `DateValueTypeHandler` → true date + re-runnable data-move command (R6) | Backend |
| T7 | `DateTimeValueTypeHandler` + zone validation via `TimeZoneContext` (R7) | Backend |
| T8 | `MultiSelectValueTypeHandler` + shared option-resolution helper + dual-write serialiser (R5, R9) | Backend |
| T9 | Extend reconciliation to cover MultiSelect child rows (R4) | Backend |
| T10 | Frontend catalog + the 7-file type widening | Frontend |
| T11 | MultiSelect control (WAI-ARIA listbox, RTL, a11y) | Frontend |
| T12 | LongText, Date and DateTime+zone controls | Frontend |
| T13 | Testcontainers integration tests | Backend |
| T14 | Ledger, design spec, guide closure | Super |

**T1 → T2 → T3 are strictly ordered.** T4–T9 may follow in any order but each is backend-serialized. T10 must precede T11/T12.

---

## Task 1: Enum-driven backend completeness gate

**Read: pre-plan R10 in full.**

**Files:** `tests/CustomFields.Application.Tests/ValueTypes/ValueTypeHandlerDescriptorTests.cs` (and a new sibling if cleaner).

**Why first.** This wave adds four types at once — exactly when a silent partial registration is most likely. Today `Descriptor_ShouldCoverAllFiveKnownValueTypes_ExactlyOnce` asserts against a hand-maintained literal list at `:29-40`, not against the enum; grep confirms no `Enum.GetValues` anywhere in the module or its tests. The frontend has real throwing gates; the backend has none.

- [ ] **Step 1: Write the gate.** Resolve handlers from the **real DI container**, not a hand list, and assert exactly one handler per `Enum.GetValues<CustomFieldValueType>()` member. Also fold in the three other hand-maintained spots R10 names: `KnownFieldConfigTypes` (`:26-27`), the `HasOptions == (Type == Select)` invariant (`:106-112`), and the `HasPlaceholder` invariant (`:114-122`) — **DateTime with `HasPlaceholder: false` fails the last one outright**, so it must become capability-driven rather than identity-driven.
- [ ] **Step 2: Prove it is not vacuous.** Add a probe enum member with no handler; confirm a specific, actionable failure naming the member; revert. Follow Step 2.5 T8's precedent. Report exactly what you observed. A gate that passes with a member missing is worse than no gate.
- [ ] **Step 3:** `scripe build backend`, `scripe test backend` (baseline 2490/0), commit.

---

## Task 2: Widen `IValueTypeHandler` to a column abstraction

**Read: pre-plan R9 in full.**

`Write(object?, Action<string?>, Action<decimal?>, Action<bool?>, Action<DateTime?>)` and `Project(string?, decimal?, bool?, DateTime?)` are scalar-shaped and cannot carry a date-only, a zone id, or a long-text column. Replace both with one column-set abstraction covering all seven columns: `ValueText`, `ValueNumber`, `ValueBoolean`, `ValueDate`, `ValueDateOnly`, `ValueTimeZoneId`, `ValueLongText`.

**Do not put the option set in the contract** (R9.2). MultiSelect's option writes stay handler-external, through one shared helper built in T8.

This is a pure refactor of all 5 existing handlers plus every call site — the suite must stay at 2490/0 with no behaviour change. Any test that changes meaning is a finding to report, not a test to edit.

---

## Task 3: Storage and the three-provider migration — **HIGHEST RISK**

**Read: pre-plan R1, R3, R6, R7, R8 and §3 (the migration section) in full.**

Delivers, in one migration:
- `ValueDateOnly` (`DateOnly?`), `ValueTimeZoneId` (`string?`, `HasMaxLength(100)`), `ValueLongText` (`string?`, **no** `HasMaxLength`) — on **both** `EntityFieldValue` and `CustomFieldValue`. Both tables, because the read cutover is off in every environment (`CustomFields:Cutover:Enabled` is in zero of 11 appsettings files), so `CustomFieldValue` is the live read source everywhere.
- `EntityFieldValueOption` per R1's exact column table.
- A `DateOnly` branch in `Core.Infrastructure/Database/DatabaseConventions.cs` so Oracle emits a date type rather than `NVARCHAR2(10)`. **This is a Core file outside CustomFields' ownership — check whether any other module already has `DateOnly` properties that this branch would change, and report before committing.**

Non-negotiables:
- **`ValueLongText` must have no `HasMaxLength`** so Oracle renders `CLOB`. `ValueTimeZoneId` must be capped at 100 so Oracle renders `VARCHAR2(100)`, not `CLOB`.
- **Delete behaviours per R1**: `EntityFieldValueId` → `Cascade`, `FieldOptionId` → `NoAction`. Exactly one cascading action, or SQL Server rejects the DDL with error 1785 — this subgraph has already produced that error twice.
- **No FK to `FieldVersion` or `FieldDefinition`** (R3) — a third FK re-creates the cascade convergence.
- **Name every index and FK explicitly** via `HasDatabaseName`/`HasConstraintName` to a deterministic sub-63-character name. PostgreSql's identifier limit already truncates on this table (`20260815235140_...cs:279`), and two truncated names could collide — a PostgreSql-only migration failure.
- Verify all 9 generated files exist before committing; the CLI exits on first provider failure *after* writing earlier ones.
- Prove additivity: grep each migration for `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|DropIndex`; every hit must be inside `Down()`.

---

## Task 4: Unblock MultiSelect at the two places that reject it today

**Read: pre-plan §1.3.**

- `SelectOptionsOwnership.cs:61-62` tests `handler is SelectValueTypeHandler` — a concrete-class test. Replace with a capability flag so any options-owning type qualifies. Without this, **every MultiSelect definition is rejected at creation** by `ValidateOptionsOwnership`.
- `ValueTypeParsing.ExtractScalar:15-43` returns `(null, false)` for `JsonValueKind.Array`. All five handlers delegate to it, so a MultiSelect array payload 422s before any handler's `Validate` runs. Per R9.3, `MultiSelectValueTypeHandler.Parse` must not delegate to it — decide whether to add an array-aware sibling or bypass, and say which.

The existing `CustomFieldOptionsOwnershipDriftTests` pins the current behaviour; extend it rather than weakening it.

---

## Tasks 5–8: the four handlers

Each: failing tests first → implement → both locale files with real Arabic → `scripe test backend` → commit. All plug into T2's column abstraction and T1's gate.

- [ ] **T5 `LongText` (R8)** — writes `ValueLongText`; app-level cap **10,000 characters** enforced in `Validate` before persistence, mirroring `TextValueTypeHandler`'s precedent. `Text` keeps `ValueText` at 4000, unchanged. Note Oracle's `VARCHAR2` is byte-semantic but `CLOB` is not, so the cap behaves differently here than for `Text` — state it in the comment.
- [ ] **T6 `Date` as a true date (R6)** — writes `ValueDateOnly`. `ValueDate` is **retained untouched** as DateTime's column and as the rollback residue; cleaning it belongs to Step 1.5 Part B. Ships with a **separate, re-runnable data-move command** for existing Date rows — re-runnable because it will be run against environments this session cannot reach.
- [ ] **T7 `DateTime` + zone (R7)** — writes `ValueDate` + `ValueTimeZoneId`, per value not per definition. Validate the zone id through the existing `Core.Application.Scheduling.TimeZoneContext.Create`; do not hand-roll a tz list. The `behavior` knob from §4.3 is **not** in scope (R11).
- [ ] **T8 `MultiSelect` (R5, R9)** — child rows on `EntityFieldValue` are the truth; `ValueText` carries a newline-delimited label list on **both** tables as the parity carrier and D12 fallback. **One serialiser called from both write paths** — `scalarsMatch` is raw `==`, so byte-identical output is a hard requirement. Enforce a hard selection ceiling: `ValueText` is 4000 and `FieldOption.LabelEn` is 200, so the worst case is ~19 selections; this is a storage constraint, not a preference. Also build the shared option-resolution helper serving both Select's single id and MultiSelect's child rows.

---

## Task 9: Extend reconciliation for MultiSelect (R4)

**Read R4 in full.** Reconciliation compares parent rows only and knows nothing about child rows, so MultiSelect drift is invisible to the very verdict that authorises Step 1.5 Part B's irreversible migration. Extend it, and add child-row coverage to the blocking conditions.

---

## Tasks 10–12: frontend

**Read pre-plan §5 (UI/UX) in full before starting T11 or T12.**

- [ ] **T10 — type widening.** Seven files plus two locale files per type, not "two components": both union declarations (`CustomFieldValueModel.ts:7` and the deliberate duplicate at `core/crud/customFieldsExtension.tsx:30`), `valueTypeRegistry.ts` catalog + `ALL_VALUE_TYPES`, `renderCustomFieldControl.tsx`, `formatCustomFieldValue.tsx`, and the admin-form guards. Extend the existing throwing completeness gates to cover the four new types and prove non-vacuousness with a probe.
- [ ] **T11 — MultiSelect control.** Follow the WAI-ARIA APG pattern §5 identifies. `GenericSelect`'s trigger is a `div role="combobox"`, so **`<Label htmlFor>` is inert** — use `aria-label`/`aria-labelledby` from the start rather than acquiring the defect Step 2.2 had to fix in four places. Selected options need a visible, removable representation with a keyboard path; RTL must be handled deliberately, not inherited.
- [ ] **T12 — LongText, Date, DateTime+zone controls.** LongText needs a textarea with a visible character counter against the 10,000 cap. DateTime needs a zone affordance — §5 reports whether any tz control exists; if none does, design one rather than exposing a raw IANA string to end users.

---

## Task 13: Integration tests · Task 14: Closure

T13: Testcontainers-Postgres coverage proving the new columns and child table round-trip, the MultiSelect dual-write is byte-identical on both sides, and the four types reject bad input with 422 not 500. Compiles here; will not run.

T14: ledger section, design-spec §8 Wave 3 row, and `guides/workspace_custom_fields_guide.md` (re-read immediately before editing — concurrently edited). Record R2's narrowing of PD-3, R6's Core convention change, and R11's deferred knobs as accepted deviations.

---

## Self-Review

**Spec coverage.** All four types covered: LongText T5/T12, MultiSelect T3/T4/T8/T9/T11, DateTime T7/T12, Date T6/T12. Infrastructure the types require: T1 gate, T2 contract, T3 storage.

**Ordering.** T1 before any type (silent partial registration is the risk this wave most invites). T2 before T3 (the column set defines what the migration must provide). T4 before T8 (MultiSelect is rejected at two points until then). T10 before T11/T12.

**Migration check.** Exactly one task (T3) generates a migration, and it is the only task permitted to touch `Migrations/` or `DatabaseConventions.cs`.
