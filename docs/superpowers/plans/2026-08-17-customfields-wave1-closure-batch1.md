# CustomFields Wave 1 Closure — Batch 1 (Items 1-7) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Land the seven zero-to-low-risk Wave 1 closure items (A1, A4, A2, A3, A7, A6, A5) from `reports/SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md`, closing every part of Wave 1 that is closable without production access.

**Architecture:** Seven independent slices. Two are documentation-only, one is a frontend literal swap, one is a frontend accessibility fix, and three are backend code with tests. No task depends on another task's output. **No task in this plan generates or modifies an EF migration** — the entire batch is schema-neutral.

**Tech Stack:** .NET 10 / EF Core / CQRS (backend, `SCRIPE-Backend`), React + TypeScript + Vitest + Testing Library (frontend, `SCRIPE-Frontend`), markdown reports (superproject `SCRIPE`).

## Global Constraints

- **Three providers.** PostgreSql is primary; SqlServer and Oracle must also work. No task here touches schema, but any behavioral claim must hold on all three or say explicitly which providers it holds on.
- **No migrations.** If a task appears to need a schema change, it is out of scope — stop and report BLOCKED rather than generating one.
- **Never reference Claude, Anthropic, or any AI tool** in commit messages, code, comments, or documentation. No `Co-Authored-By` AI footers.
- **Never commit secrets**, API keys, tokens, or credentials.
- **Backend build/test via the `scripe` CLI only** — `scripe build backend`, `scripe test backend`. Never raw `dotnet build` / `dotnet test`.
- **Frontend build/test:** `npm run build` and `npm run test` from the `SCRIPE-Frontend` root.
- Repos are git submodules. Each task's real commit lands inside the submodule. Do **not** make superproject pointer-bump commits — the controller handles those.
- Docker is not available. Tests under `tests/API.IntegrationTests/` and any Testcontainers suite must still **compile**, but will not be run. Never mark a task done on the basis of an integration suite you did not run — say so explicitly.
- Existing behavior is pinned by tests. If a change makes an existing test fail, that is a finding to report, not a test to edit — unless the task text explicitly says the test encodes the old behavior being replaced.

---

## Rulings this plan locks (author decisions, cited by the tasks below)

**R1 — transition-guard skipping.** `FieldDefinitionStatus.cs:8-14` is authoritative over `FieldVersionStatus.cs:17`'s looser "no-skipping-back" phrasing. **Skipping states forward is allowed** (`Draft → Archived` is valid).

**R2 — transition-guard self-transition.** `Published → Published` and every other same-state pair is **allowed**, as an idempotent no-op. Rationale: the eventual publish handler runs in a command path where `EnableRetryOnFailure = true` is this codebase's default (documented as constraint C1 in `reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md`), so a retried publish must not fail. The rule is therefore `to >= from` by ordinal, not `to > from`.

**R3 — readiness verdict is not a bare bool.** An unscoped report (both `EntityTypeKey` and `TenantId` null) and an empty scope (`UnfilteredSourceValueCount == 0`) must each yield a distinct non-green verdict, never `Clean`. A green bool on an unscoped or empty report is the single most dangerous output this feature could produce, because it would be read as permission to drop columns.

**R4 — A5 scope is honest about Oracle.** The 4000 guard is a **character-count** check. It is exact on PostgreSql (character semantics) and SqlServer (UTF-16 code units == .NET `string.Length`). It is **not** exact on Oracle, where `VARCHAR2(4000)` defaults to BYTE semantics and no `NLS_LENGTH_SEMANTICS=CHAR` is set anywhere in this codebase — so multi-byte text (Arabic is a first-class locale here) can still trip ORA-12899 below 4000 characters. Making Oracle exact requires a column-type change, which is a migration, which is out of scope for this batch. The code comment must state this.

---

## File Structure

| File | Responsibility | Task |
|---|---|---|
| `SCRIPE/reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md` | New. Records the Oracle `HasFilter` DDL finding. | 1 |
| `SCRIPE-Backend/src/Modules/Entitlements/.../EntitlementsDbContext.cs` | Modify comment at ~`:113-119`. | 1 |
| `SCRIPE-Backend/src/Modules/Entitlements/.../EditionPromotionConfiguration.cs` | Modify comment at ~`:51`. | 1 |
| `SCRIPE-Frontend/.../customFieldsCrudIntegration.test.tsx` | Replace the `"Email"` probe literal. | 2 |
| `SCRIPE-Frontend/.../formatCustomFieldValue.test.tsx` | Third prose mention of the same probe. | 2 |
| `SCRIPE-Backend/.../CustomFields.Domain/Enums/FieldStatusTransitions.cs` | New. The pure transition guard. | 3 |
| `SCRIPE-Backend/tests/CustomFields.Application.Tests/Domain/FieldStatusTransitionsTests.cs` | New. Exhaustive matrix. | 3 |
| `SCRIPE-Backend/.../Queries/ReconcileEntityFieldValuesQuery.cs` | Add verdict enum + record members. | 4 |
| `SCRIPE-Backend/.../Queries/ReconcileEntityFieldValuesQueryHandler.cs` | Compute the verdict. | 4 |
| `SCRIPE/guides/customfields-wave1-step1.3-dual-write-runbook.md` | Point §5.3 at the computed verdict. | 4 |
| `SCRIPE/reports/SCRIPE_CustomFields_D11_ConcurrencyStamp_Decision_Record.md` | New. Records why the stamp is not rotated. | 5 |
| 3 frontend files, 4 `GenericSelect` sites | Accessible names. | 6 |
| `SCRIPE-Backend/.../ValueTypes/TextValueTypeHandler.cs` | 4000-char guard + `ILocalizer`. | 7 |

---

## Task 1: Record the Oracle `HasFilter` finding and correct two wrong comments

**Repo:** `SCRIPE` (superproject, for the report) and `SCRIPE-Backend` (for the comments). Two commits, one per repo.

**Files:**
- Create: `SCRIPE/reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs` (comment near line 113-119)
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/EditionPromotionConfiguration.cs` (comment near line 51)

**Interfaces:** Produces nothing consumed by later tasks.

**Background — the established fact.** Oracle's EF Core provider **accepts** `HasFilter(...)` into the model (it round-trips into the model snapshot) and then **silently drops it** when generating DDL. It neither emits a `WHERE` clause nor raises an error. This was established empirically by generating the Oracle DDL offline with no database engine reachable.

- [ ] **Step 1: Reproduce the finding yourself. Do not take it on trust.**

From `SCRIPE-Backend`, generate the Oracle script offline:

```bash
dotnet ef migrations script --idempotent --context OracleCustomFieldsDbContext --project src/Modules/CustomFields/CustomFields.Infrastructure --startup-project src/Host/API --no-build -o /tmp/oracle-cf.sql
```

If that fails because no `appsettings.json` exists, copy `appsettings.example.json` to `appsettings.json` in `src/Host/API` first (it is git-ignored; do not commit it).

Confirm all three of these, and record the actual line numbers you observe:
1. The generated script contains `CREATE UNIQUE INDEX` for `FIELD_DEFINITIONS` with **no** `WHERE` clause.
2. The generated script contains `CREATE UNIQUE INDEX` for `ENTITY_FIELD_VALUES` with **no** `WHERE` clause.
3. The Oracle migration source **does** carry the filter: grep `filter:` in `src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/Oracle/20260815235130_AddFieldDefinitionVersioningEntities.cs` and confirm you find `"\"TENANT_ID\" IS NOT NULL"`.

If any of the three does not reproduce, **stop and report BLOCKED** with what you actually observed. Do not write the report from the premise.

- [ ] **Step 2: Read the two comments before changing them**

Read `EntitlementsDbContext.cs:100-130` and `EditionPromotionConfiguration.cs:40-60`. Quote both current comments verbatim in your report file. They currently make two *different* claims about Oracle and filtered indexes, and at most one can be right.

- [ ] **Step 3: Write the finding report**

Create `SCRIPE/reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md` containing:
- The reproduction command and its exact output evidence (the `CREATE UNIQUE INDEX` lines, with line numbers).
- The verbatim before-text of both comments.
- The corrected statement: *Oracle EF Core accepts `HasFilter` into the model and silently drops it from generated DDL — it neither emits it nor errors.*
- The as-built consequence: on Oracle these unique indexes are **unfiltered** over a nullable `TENANT_ID`.
- **An explicitly open question, marked as needing an Oracle engine and NOT answered here:** whether Oracle's composite-unique NULL semantics actually reject two global rows sharing `(NULL, key, key)`. State plainly that this is unresolved and must not be guessed.

- [ ] **Step 4: Correct both comments**

Replace each comment's Oracle claim with the corrected statement from Step 3. Keep each comment's surrounding non-Oracle content intact. Add a pointer to the report file by path.

- [ ] **Step 5: Verify the backend still builds**

```bash
scripe build backend
```
Expected: 0 errors. (Comment-only change; a failure means you edited more than a comment.)

- [ ] **Step 6: Commit (two commits, one per repo)**

In `SCRIPE-Backend`:
```bash
git add src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/EditionPromotionConfiguration.cs
git commit -m "docs: correct two wrong comments about Oracle filtered-index support"
```

In `SCRIPE`:
```bash
git add reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md
git commit -m "docs: record that Oracle EF Core silently drops HasFilter from generated DDL"
```

---

## Task 2: Replace the hardcoded `"Email"` unmapped-type probe

**Repo:** `SCRIPE-Frontend`

**Files:**
- Modify: `src/core/crud/__tests__/customFieldsCrudIntegration.test.tsx` (the probe is around line 97; the surrounding fixture keys are around `:89`, `:90`, `:91` — locate them, do not trust the numbers)
- Modify: the `formatCustomFieldValue.test.tsx` suite (a third, prose-only mention around `:87`)

**Interfaces:** Produces nothing consumed by later tasks.

**Why.** The test uses the literal `"Email"` as its "this value type is not in the catalog" probe. That works today because the backend enum and the frontend union both have exactly 5 members and `Email` is in neither. Wave 3.2 ships `Email` as a real sixth type. On that day this test keeps passing while silently testing the opposite of what it was written to test — a mapped type instead of an unmapped one.

- [ ] **Step 1: Locate every occurrence**

```bash
grep -rn '"Email"' src/core/crud/__tests__/ src/modules/custom-fields/ --include=*.tsx --include=*.ts
```

Also grep for `Email` in `formatCustomFieldValue.test.tsx` to find the prose mention. Record every hit you find; there should be at least the integration-test fixture and the prose comment.

- [ ] **Step 2: Confirm the test currently exercises the fallback**

Read the assertion that consumes the probe. Confirm it asserts the `?? "text"` fallback path (an unmapped type degrades to a text control), not anything `Email`-specific. If the assertion is actually `Email`-specific, **stop and report** — the swap would change what the test means.

- [ ] **Step 3: Swap the literal**

Replace `"Email"` with `"__NeverAValueType__"` at every fixture site. Update the prose comment to name the new sentinel and state *why* it is a sentinel: it can never collide with a real `CustomFieldValueType` member, whereas `Email` is scheduled to become one in Wave 3.2.

- [ ] **Step 4: Run the affected suites**

```bash
npm run test -- customFieldsCrudIntegration formatCustomFieldValue
```
Expected: PASS, with the same number of assertions as before. A changed assertion count means you altered behavior, not just a literal.

- [ ] **Step 5: Full suite + build**

```bash
npm run test
npm run build
```
Expected: all green, 0 build errors.

- [ ] **Step 6: Commit**

```bash
git commit -am "test: use a permanent sentinel for the unmapped-value-type probe

Email is scheduled to become a real value type in Wave 3.2, at which point
this probe would have silently started testing a mapped type instead of an
unmapped one."
```

---

## Task 3: Pure domain transition guard for the two lifecycle status enums

**Repo:** `SCRIPE-Backend`

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldStatusTransitions.cs`
- Create: `tests/CustomFields.Application.Tests/Domain/FieldStatusTransitionsTests.cs`

**Interfaces:**
- Consumes: `FieldDefinitionStatus` and `FieldVersionStatus` from `CustomFields.Domain.Enums`.
- Produces: `public static class FieldStatusTransitions` with exactly two public methods:
  - `public static bool CanTransition(FieldDefinitionStatus from, FieldDefinitionStatus to)`
  - `public static bool CanTransition(FieldVersionStatus from, FieldVersionStatus to)`

**Why this ships with no consumer.** It is the prerequisite the eventual publish/deprecate/archive handler will call. Building it now means that handler inherits a tested rule instead of inventing one. Do not add a consumer in this task.

**The rule** (from `FieldDefinitionStatus.cs:8-14`, and rulings R1/R2 above): forward-only and monotonic by ordinal. Skipping forward is allowed. Same-state is allowed as an idempotent no-op. Backward is never allowed. Both enums are `Draft = 0, Published = 1, Deprecated = 2, Archived = 3`, so the rule is exactly `to >= from`.

- [ ] **Step 1: Write the failing tests**

Create `tests/CustomFields.Application.Tests/Domain/FieldStatusTransitionsTests.cs`. Match the file's sibling test conventions (xUnit, `FluentAssertions` or plain `Assert` — read a neighbouring test file and follow whichever it uses).

The suite must cover the **full 16-cell matrix for each enum**, not a sample:

```csharp
public class FieldStatusTransitionsTests
{
    // Every (from, to) pair for FieldDefinitionStatus: 4 x 4 = 16 cells.
    [Theory]
    [InlineData(FieldDefinitionStatus.Draft, FieldDefinitionStatus.Draft, true)]
    [InlineData(FieldDefinitionStatus.Draft, FieldDefinitionStatus.Published, true)]
    [InlineData(FieldDefinitionStatus.Draft, FieldDefinitionStatus.Deprecated, true)]
    [InlineData(FieldDefinitionStatus.Draft, FieldDefinitionStatus.Archived, true)]
    [InlineData(FieldDefinitionStatus.Published, FieldDefinitionStatus.Draft, false)]
    [InlineData(FieldDefinitionStatus.Published, FieldDefinitionStatus.Published, true)]
    [InlineData(FieldDefinitionStatus.Published, FieldDefinitionStatus.Deprecated, true)]
    [InlineData(FieldDefinitionStatus.Published, FieldDefinitionStatus.Archived, true)]
    [InlineData(FieldDefinitionStatus.Deprecated, FieldDefinitionStatus.Draft, false)]
    [InlineData(FieldDefinitionStatus.Deprecated, FieldDefinitionStatus.Published, false)]
    [InlineData(FieldDefinitionStatus.Deprecated, FieldDefinitionStatus.Deprecated, true)]
    [InlineData(FieldDefinitionStatus.Deprecated, FieldDefinitionStatus.Archived, true)]
    [InlineData(FieldDefinitionStatus.Archived, FieldDefinitionStatus.Draft, false)]
    [InlineData(FieldDefinitionStatus.Archived, FieldDefinitionStatus.Published, false)]
    [InlineData(FieldDefinitionStatus.Archived, FieldDefinitionStatus.Deprecated, false)]
    [InlineData(FieldDefinitionStatus.Archived, FieldDefinitionStatus.Archived, true)]
    public void DefinitionTransition_MatchesTheForwardOnlyRule(
        FieldDefinitionStatus from, FieldDefinitionStatus to, bool expected)
        => Assert.Equal(expected, FieldStatusTransitions.CanTransition(from, to));

    // Repeat the identical 16-cell matrix for FieldVersionStatus. Write it out in
    // full -- do NOT loop over Enum.GetValues and re-derive `to >= from`, because a
    // test that recomputes the implementation's own formula passes even when the
    // formula is wrong. The point of the matrix is that each expected value is
    // stated independently by a human-readable literal.
}
```

Add one further test asserting the enums have not silently gained a member, so the matrix cannot go stale:

```csharp
[Fact]
public void BothEnums_StillHaveExactlyFourMembers_SoTheMatrixIsExhaustive()
{
    Assert.Equal(4, Enum.GetValues<FieldDefinitionStatus>().Length);
    Assert.Equal(4, Enum.GetValues<FieldVersionStatus>().Length);
}
```

- [ ] **Step 2: Run the tests to verify they fail**

```bash
scripe test backend
```
Expected: FAIL — `FieldStatusTransitions` does not exist, so this is a compile error in the test project. That is the correct first failure.

- [ ] **Step 3: Write the implementation**

Create `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldStatusTransitions.cs`:

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// The forward-only lifecycle transition rule shared by FieldDefinitionStatus and
/// FieldVersionStatus, specified in prose on FieldDefinitionStatus and previously
/// enforced by nothing.
///
/// Both enums are ordered Draft(0) -> Published(1) -> Deprecated(2) -> Archived(3),
/// so the rule reduces to `to >= from`:
///
/// - Forward is allowed, including skipping (Draft -> Archived is valid: an
///   unpublished draft can be retired without ever being published).
/// - Same-state is allowed, as an idempotent no-op. This is deliberate: the
///   publish/deprecate/archive handler that will call this runs in a command path
///   where EnableRetryOnFailure is this codebase's default, so a retried
///   transition must not fail. See constraint C1 in
///   reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md.
/// - Backward is never allowed.
///
/// FieldDefinitionStatus's doc comment is authoritative where FieldVersionStatus's
/// looser "no-skipping-back" phrasing reads ambiguously against it.
///
/// This guard intentionally has no caller yet. It is the prerequisite for the
/// lifecycle handler (design spec Wave 1 step 1.6), built ahead of it so that
/// handler inherits a tested rule rather than inventing one.
/// </summary>
public static class FieldStatusTransitions
{
    public static bool CanTransition(FieldDefinitionStatus from, FieldDefinitionStatus to)
        => to >= from;

    public static bool CanTransition(FieldVersionStatus from, FieldVersionStatus to)
        => to >= from;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

```bash
scripe test backend
```
Expected: PASS, including all 33 new cases (16 + 16 + 1).

- [ ] **Step 5: Mutation-test the matrix**

Temporarily change `to >= from` to `to > from` in **one** overload. Re-run. Confirm exactly the 4 same-state cases for that enum fail, and that they fail with a readable message. Then restore. Report the observed failure count in your report file. If the count is not 4, the matrix is not exhaustive — fix it before proceeding.

- [ ] **Step 6: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Enums/FieldStatusTransitions.cs tests/CustomFields.Application.Tests/Domain/FieldStatusTransitionsTests.cs
git commit -m "feat: add the forward-only field lifecycle transition guard

Specified in prose on FieldDefinitionStatus since Wave 1 Step 1.1 and enforced
by nothing until now. Ships without a caller by design -- it is the
prerequisite for the lifecycle handler, not its dependent."
```

---

## Task 4: Computed drop-readiness verdict on `ReconciliationReport`

**Repo:** `SCRIPE-Backend`, plus one runbook edit in `SCRIPE`.

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQuery.cs` (the `ReconciliationReport` record, currently ending at the `JoinKeyMismatchSourceIds` member)
- Modify: `src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs` (the single `new ReconciliationReport(...)` construction site near line 257-271)
- Modify: `tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs`
- Modify: `SCRIPE/guides/customfields-wave1-step1.3-dual-write-runbook.md` §5.3 (around lines 184-193)

**Interfaces:**
- Produces: `DropReadinessVerdict` enum and two new `ReconciliationReport` members, `Verdict` and `BlockingReasons`.

**Why.** The runbook currently makes an operator eyeball four separate conditions by hand and combine them mentally. No code evaluates that conjunction. This is the interpretation layer that turns a blocked measurement into a one-call answer the moment someone has production access.

**The four conditions**, verbatim from the runbook: `RowCountParity == true`, `ScalarMismatches == 0`, `SourceValuesExcludedNoDefinitionTwin == 0`, `JoinKeyMismatches == 0`.

**Ruling R3 applies and is the whole point of this task.** A green verdict will be read as permission to drop columns. It must be impossible to get one by accident:
- An **unscoped** report (`EntityTypeKey` null **and** `TenantId` null) must never be `Clean`. The thing being gated is per-tenant-per-entity-type; a global aggregate proves nothing about any one of them.
- An **empty** scope (`UnfilteredSourceValueCount == 0`) satisfies all four conditions trivially and must never be `Clean`.

- [ ] **Step 1: Write the failing tests**

Add to `tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs`. This suite is pure NSubstitute with no database — read the existing fixtures and reuse their setup helpers rather than building new ones.

Five cases, each named for the behavior it pins:

```csharp
// 1. All four conditions met, real rows, scoped to one entity type AND one tenant.
[Fact] public async Task Verdict_IsClean_WhenAllConditionsMetOnAScopedNonEmptyReport()

// 2. Same as (1) but ScalarMismatches > 0.
//    Expect Blocked, and BlockingReasons to name the scalar-mismatch condition.
[Fact] public async Task Verdict_IsBlocked_AndNamesTheFailingCondition_WhenScalarMismatchesExist()

// 3. Same as (1) but the query carries neither EntityTypeKey nor TenantId.
//    Expect NotAssessable -- NOT Clean.
[Fact] public async Task Verdict_IsNotAssessable_OnAnUnscopedReport_EvenWhenEveryConditionPasses()

// 4. Scoped, but the scope contains zero source rows.
//    Expect NotAssessable -- NOT Clean.
[Fact] public async Task Verdict_IsNotAssessable_OnAnEmptyScope_EvenThoughAllConditionsTriviallyHold()

// 5. Multiple conditions failing at once.
//    Expect BlockingReasons to contain one entry per failing condition, not just the first.
[Fact] public async Task BlockingReasons_ListsEveryFailingCondition_NotOnlyTheFirst()
```

Cases 3 and 4 are the load-bearing ones. Write them first.

- [ ] **Step 2: Run to verify they fail**

```bash
scripe test backend
```
Expected: FAIL — `Verdict` does not exist (compile error in the test project).

- [ ] **Step 3: Add the enum and the record members**

In `ReconcileEntityFieldValuesQuery.cs`, above the `ReconciliationReport` record:

```csharp
/// <summary>
/// Whether the scope this report covers is safe to advance toward dropping the
/// legacy columns. Deliberately three-valued: a two-valued bool would report
/// green on an unscoped or empty report, and a green verdict is read as
/// permission to run an irreversible destructive migration.
/// </summary>
public enum DropReadinessVerdict
{
    /// <summary>The report's scope is too broad or too empty for the verdict to mean anything. Never treat as green.</summary>
    NotAssessable = 0,

    /// <summary>At least one drop-readiness condition failed. See BlockingReasons.</summary>
    Blocked = 1,

    /// <summary>Every condition passed, on a scope that is both narrowed and non-empty.</summary>
    Clean = 2,
}
```

Append two members to the `ReconciliationReport` record (append only — do not reorder existing members, they are positional):

```csharp
    DropReadinessVerdict Verdict,
    IReadOnlyList<string> BlockingReasons);
```

Document on the record that `Clean` is a statement about **this scope only** and never about the system as a whole.

- [ ] **Step 4: Compute the verdict in the handler**

At the construction site, before the `return new ReconciliationReport(...)`:

```csharp
// R3: a green verdict is read as permission to run an irreversible migration, so
// it must be impossible to obtain one by accident. Two ways a naive all-four-pass
// check reports a false green, both closed here:
//   - an unscoped report aggregates every entity type and every tenant, and proves
//     nothing about the per-tenant-per-entity-type unit the cutover flag actually
//     gates;
//   - an empty scope satisfies all four conditions vacuously.
var isScoped = request.EntityTypeKey is not null && request.TenantId is not null;
var isEmpty = unfilteredSourceValueCount == 0;

var blockingReasons = new List<string>();
if (filteredSource.Count != targetValues.Count)
    blockingReasons.Add($"Row-count parity failed: {filteredSource.Count} source vs {targetValues.Count} target.");
if (scalarMismatches.Count > 0)
    blockingReasons.Add($"{scalarMismatches.Count} scalar value mismatch(es).");
if (sourceValuesExcludedNoDefinitionTwin > 0)
    blockingReasons.Add($"{sourceValuesExcludedNoDefinitionTwin} source value(s) have no definition twin.");
if (joinKeyMismatches.Count > 0)
    blockingReasons.Add($"{joinKeyMismatches.Count} join-key mismatch(es).");

var verdict =
    !isScoped ? DropReadinessVerdict.NotAssessable
    : isEmpty ? DropReadinessVerdict.NotAssessable
    : blockingReasons.Count > 0 ? DropReadinessVerdict.Blocked
    : DropReadinessVerdict.Clean;

if (!isScoped)
    blockingReasons.Add("Report is not scoped to a single entity type and tenant; verdict is not assessable.");
if (isEmpty)
    blockingReasons.Add("Scope contains no source values; verdict is not assessable.");
```

Then pass `Verdict: verdict, BlockingReasons: blockingReasons` to the constructor.

These reason strings are operator-facing diagnostics in an already-`PlatformOnly` ops endpoint, not end-user copy — do **not** route them through `ILocalizer`. Confirm that matches how the surrounding ops handlers report detail; if the neighbouring ops handlers **do** localize their detail strings, follow them instead and say so in your report.

- [ ] **Step 5: Run the tests**

```bash
scripe test backend
```
Expected: PASS, all 5 new cases plus every pre-existing case in the suite.

- [ ] **Step 6: Mutation-test the two guards**

Independently, one at a time:
1. Remove the `!isScoped` arm. Confirm case 3 fails. Restore.
2. Remove the `isEmpty` arm. Confirm case 4 fails. Restore.

If either mutation leaves the suite green, that guard is untested — fix the test before proceeding. Report both observed failures in your report file.

- [ ] **Step 7: Update the runbook**

In `SCRIPE/guides/customfields-wave1-step1.3-dual-write-runbook.md` §5.3, replace the manual four-condition checklist with a pointer to the computed `Verdict` field, and state explicitly:
- `Clean` means *this scope only* — it is not a system-wide green light.
- An unscoped or empty call returns `NotAssessable`, and that is not a failure of the tool.

Keep the four conditions listed underneath as documentation of what the verdict computes, so an operator can still see the reasoning.

- [ ] **Step 8: Commit (two commits, one per repo)**

In `SCRIPE-Backend`:
```bash
git add src/Modules/CustomFields/CustomFields.Application/Queries/ tests/CustomFields.Application.Tests/Queries/
git commit -m "feat: compute a drop-readiness verdict on the reconciliation report

Three-valued by design. An unscoped or empty report returns NotAssessable
rather than green, because a green verdict is read as permission to run an
irreversible destructive migration."
```

In `SCRIPE`:
```bash
git add guides/customfields-wave1-step1.3-dual-write-runbook.md
git commit -m "docs: point the reconciliation runbook at the computed readiness verdict"
```

---

## Task 5: D11 decision record — why the concurrency stamp is not rotated

**Repo:** `SCRIPE` (superproject, documentation only)

**Files:**
- Create: `reports/SCRIPE_CustomFields_D11_ConcurrencyStamp_Decision_Record.md`

**Interfaces:** Produces nothing consumed by later tasks.

**Why.** Seven CustomFields entities are configured `.IsConcurrencyToken()` and none of them rotates the stamp on update, which makes the token inert. That looks exactly like a bug, and the obvious "fix" would cause a production incident. This record exists so the next reader does not fix it.

- [ ] **Step 1: Verify every claim before writing it**

Confirm each of the following against real source and record the file:line you used:
1. Seven entities carry `.IsConcurrencyToken()`. Grep `IsConcurrencyToken` under `src/Modules/CustomFields/`.
2. No CustomFields code assigns `ConcurrencyStamp` anywhere except an object initializer at insert. Grep `ConcurrencyStamp` under `src/Modules/CustomFields/` and classify each hit.
3. Nothing in CustomFields catches `DbUpdateConcurrencyException`. Grep repo-wide and confirm CustomFields is absent from the results.
4. `CustomField` — the legacy definition entity that `UpdateCustomFieldCommandHandler` actually edits — has **no** `ConcurrencyStamp` property at all. Read `CustomFields.Domain/Entities/CustomField.cs`.
5. The house pattern elsewhere *does* rotate: confirm `Marketplace/.../PayoutSettlementExecutor.cs` and `Entitlements/.../WebhookOrchestrator.cs` assign `ConcurrencyStamp = Guid.NewGuid()` on mutation, not only at insert.
6. Reads in `UpdateCustomFieldCommandHandler`'s path are `AsNoTracking` / detached.

If any claim does not hold, **report it and stop** — the record must not assert something false.

- [ ] **Step 2: Write the record**

The document must state:
- **The observation:** the token is inert. Because the stamp never changes, EF's `UPDATE ... WHERE ConcurrencyStamp = @original` always matches, so `DbUpdateConcurrencyException` can never fire, on any of the three providers.
- **That this is deliberate**, quoting ruling D11 from `reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md:125-136` and the code comment at `SaveEntityCustomFieldValuesCommandHandler.cs:290`.
- **Correction to D11's own framing:** D11 described this as scoped to `EntityFieldValue`. It is in fact universal across all seven entities, with zero rotation sites anywhere in the module.
- **Three independent reasons rotating it now would be wrong**, each with its evidence:
  1. It targets the wrong row. `CustomField` — what two concurrent admins actually contend over — has no stamp at all, and definition reads still come off it. Arming the twin's token protects nothing that is at risk.
  2. Reads are `AsNoTracking` detached. Rotating the stamp *before* `Update()` puts the **new** value into the WHERE clause, so the update matches zero rows and throws unconditionally on **every** save, not just contended ones.
  3. Both halves share one `SaveChangesAsync`. A twin-row conflict would roll back the legacy write that would otherwise have succeeded, converting working admin edits into HTTP 500s.
- **When it should be revisited:** after the definition-side read cutover, i.e. as part of or after Step 1.5 Part B — not before.
- A pointer to `reports/SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md` §3.

- [ ] **Step 3: Commit**

```bash
git add reports/SCRIPE_CustomFields_D11_ConcurrencyStamp_Decision_Record.md
git commit -m "docs: record why the CustomFields concurrency stamp is deliberately not rotated"
```

---

## Task 6: Accessible names for the four lying `<Label htmlFor>` selects

**Repo:** `SCRIPE-Frontend`

**Files:** four `GenericSelect` usages across three files. `FeatureDefinitionFormFields.tsx` (around line 88) is one of them and is the worst case — its `<Label htmlFor="fd-value-type">` points at an `id` that does not exist on the select at all. Locate the rest in Step 1.

**Interfaces:** Consumes the already-shipped `aria-label` / `aria-labelledby` props on `GenericSelect` (`src/core/crud/components/generic-select.tsx`, around lines 98-100). No component changes needed — the mechanism shipped in Wave 2 Step 2.2.

**Scope discipline — read this before starting.** There are roughly **40** files containing `<GenericSelect` and only about **5** usages passing an accessible name. The whole surface has this defect. This task fixes **only** the four that sit next to a `<Label htmlFor>` that computes no accessible name — those are worse than an unlabelled select, because they look correct in review. **Do not** expand to the other ~35. The wider backlog is tracked separately.

- [ ] **Step 1: Identify exactly the four sites**

```bash
grep -rn "<GenericSelect" src/ --include=*.tsx -l
```

For each file, check whether a nearby `<Label htmlFor="X">` names an `id` that the rendered select actually carries, and whether the `GenericSelect` passes `aria-label` or `aria-labelledby`. The four target sites are those where a `<Label htmlFor>` exists **and** no accessible name is computed.

Write the four `file:line` locations into your report file before changing anything. If you find more or fewer than four, report the real number and list them — do not force the count to four.

- [ ] **Step 2: Write the failing tests**

For each of the four sites, add a test asserting the control is reachable by its visible label text. Use the pattern already established in this repo by Wave 2 Step 2.2's a11y tests — find them first:

```bash
grep -rn "unable to find an accessible name\|toHaveAccessibleName\|getByRole(\"combobox\", { name" src/ --include=*.test.tsx
```

Follow whichever assertion style those existing tests use. Each new test should locate the select via `getByRole("combobox", { name: /<visible label text>/i })`.

- [ ] **Step 3: Run to verify they fail**

```bash
npm run test -- <the affected test files>
```
Expected: FAIL, with the "unable to find an accessible name" style error. If any passes before the fix, that site did **not** have the defect — remove it from the list and say so.

- [ ] **Step 4: Add the accessible names**

At each of the four sites, pass an accessible name to `GenericSelect`. Prefer `aria-labelledby` pointing at the existing `<Label>`'s `id` where the label already has one — that keeps a single source of truth for the text and stays translated. Where the label has no `id`, either add one and use `aria-labelledby`, or pass `aria-label` with the same translated string the label renders. Never hardcode English.

For `FeatureDefinitionFormFields.tsx`, also fix the broken `htmlFor` — either give the select the matching `id` or drop the dangling `htmlFor`. Do not leave a `htmlFor` pointing at nothing.

- [ ] **Step 5: Run the tests**

```bash
npm run test
npm run build
```
Expected: all green, 0 build errors.

- [ ] **Step 6: Commit**

```bash
git commit -am "fix: give four selects real accessible names

Each sat next to a Label htmlFor that computed no accessible name -- worse
than an unlabelled control, because it reads as correct in review. The wider
GenericSelect labelling backlog is tracked separately and deliberately out of
scope here."
```

---

## Task 7: 4000-character guard in `TextValueTypeHandler.Validate`

**Repo:** `SCRIPE-Backend`

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Application/ValueTypes/TextValueTypeHandler.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Application/DependencyInjection.cs` (remove the now-stale comment saying Text needs no localizer — it is around line 33)
- Modify: locale files — add the new error key to both `en.json` and `ar.json` (find them the same way the existing `customFields.values.numberExpected` key is registered)
- Modify: **~20 `new TextValueTypeHandler()` call sites across ~18 files**, six of them under `tests/API.IntegrationTests/CustomFields/`
- Modify: `tests/CustomFields.Application.Tests/` — the Text handler's own test file

**Interfaces:**
- `TextValueTypeHandler` gains a constructor: `public TextValueTypeHandler(ILocalizer localizer)`. Mirror `NumberValueTypeHandler`'s exact shape (`private readonly ILocalizer _l;` / `public NumberValueTypeHandler(ILocalizer localizer) => _l = localizer;`).

**Why.** `TextValueTypeHandler.Validate` is literally `=> scalar?.ToString();` — a pure no-op that **is** reached for over-length input. The 4000 bound is shipped on all three providers. Today an over-length value is caught only by the database at `SaveChangesAsync`, and the calling handler's sole catch filters on `UNIQUE`/`duplicate`, so a length error escapes as an **HTTP 500** instead of a clean 400.

**Ruling R4 governs the scope claim.** This is a character-count guard. Exact on PostgreSql and SqlServer. **Not** exact on Oracle, where `VARCHAR2(4000)` defaults to BYTE semantics and nothing in this codebase sets `NLS_LENGTH_SEMANTICS=CHAR` — so multi-byte text can still trip ORA-12899 below 4000 characters. Making Oracle exact needs a column-type change, which is a migration, which is out of scope for this batch.

**DI is safe.** All five handlers are registered `AddScoped` (`DependencyInjection.cs:42-46`) and `ILocalizer` is scoped, so this introduces no captive dependency. Verify this yourself before relying on it.

- [ ] **Step 1: Write the failing tests**

In the Text handler's existing test file (find it under `tests/CustomFields.Application.Tests/`), add:

```csharp
// Exactly at the bound: must pass. Off-by-one here is the whole risk.
[Fact] public void Validate_Accepts_AStringOfExactly4000Characters()

// One over: must return a validation Error, not throw, not pass through.
[Fact] public void Validate_Rejects_AStringOf4001Characters()

// The rejection must be a clean validation error carrying the field key,
// matching how NumberValueTypeHandler reports its own failures.
[Fact] public void Validate_Rejection_CarriesTheFieldKey_AndTheInvalidFormatErrorCode()
```

Follow the existing suite's `ILocalizer` substitute setup — the Number/Date/Select handler tests already stub it, so copy their fixture rather than inventing one.

- [ ] **Step 2: Run to verify they fail**

```bash
scripe test backend
```
Expected: FAIL — the 4001 case currently passes the value straight through.

- [ ] **Step 3: Add the localizer and the guard**

```csharp
    private readonly ILocalizer _l;

    public TextValueTypeHandler(ILocalizer localizer) => _l = localizer;
```

Replace the `Validate` body:

```csharp
    /// <summary>
    /// The shipped column is 4000 on all three providers (character varying(4000) /
    /// nvarchar(4000) / VARCHAR2(4000)). Without this check an over-length value
    /// reaches the database and surfaces as an HTTP 500, because the calling
    /// handler's only catch filters on UNIQUE/duplicate.
    ///
    /// Provider caveat: this is a CHARACTER count. It is exact on PostgreSql
    /// (character semantics) and SqlServer (UTF-16 code units == string.Length).
    /// It is NOT exact on Oracle, where VARCHAR2(4000) defaults to BYTE semantics
    /// and no NLS_LENGTH_SEMANTICS=CHAR is set anywhere in this codebase -- so
    /// multi-byte text (Arabic is a first-class locale here) can still trip
    /// ORA-12899 below 4000 characters. Closing that needs a column-type change,
    /// i.e. a migration across all three providers, tracked separately.
    /// </summary>
    public Result<object?> Validate(object? scalar, CustomField definition)
    {
        var text = scalar?.ToString();

        if (text is not null && text.Length > MaxTextLength)
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.values.textTooLong",
                    new { key = definition.Key, max = MaxTextLength }]);
        }

        return text;
    }

    private const int MaxTextLength = 4000;
```

Check `ErrorCodes` for an existing length/too-long code before reusing `InvalidFormat`; if a more specific one exists, use it and note the choice.

- [ ] **Step 4: Add the locale keys**

Add `customFields.values.textTooLong` to both `en.json` and `ar.json`, with real English and real Arabic copy and the `{key}` / `{max}` interpolation convention the neighbouring `customFields.values.*` keys use. Do not leave the Arabic as English.

- [ ] **Step 5: Fix every call site**

```bash
grep -rn "new TextValueTypeHandler()" src/ tests/ --include=*.cs
```

Update each to pass a localizer. In tests, pass whatever substitute the sibling handler tests already use. Expect roughly 20 sites across ~18 files. Integration-test sites under `tests/API.IntegrationTests/CustomFields/` must **compile** even though they cannot be run here.

- [ ] **Step 6: Remove the stale DI comment**

`DependencyInjection.cs` around line 33 states Text does not need a localizer. That is now false. Update or delete it.

- [ ] **Step 7: Build and test**

```bash
scripe build backend
scripe test backend
```
Expected: 0 build errors (this is the step that catches a missed call site), all suites green.

State explicitly in your report that the `API.IntegrationTests` suites compiled but were **not executed** — no Docker here.

- [ ] **Step 8: Mutation-test the bound**

Change `> MaxTextLength` to `>= MaxTextLength`. Confirm the exactly-4000 test fails. Restore. Report the result.

- [ ] **Step 9: Commit**

```bash
git add src/Modules/CustomFields/ tests/
git commit -m "fix: reject over-length Text custom field values with a 400 instead of a 500

Validate was a no-op, so an over-length value reached the database and
surfaced as a 500 -- the calling handler's only catch filters on
UNIQUE/duplicate. Character-count guard: exact on PostgreSql and SqlServer,
not exact on Oracle's BYTE semantics, documented at the call site."
```

---

## Self-Review

**Spec coverage.** Seven items from the ruling's execution order, one task each: A1→T1, A4→T2, A2→T3, A3→T4, A7→T5, A6→T6, A5→T7. No item split across tasks, no task covering two items.

**Placeholder scan.** Tasks 3, 4 and 7 carry the literal code to write. Tasks 1, 2, 5 and 6 carry exact grep recipes and exact acceptance criteria instead of code, because their targets must be located in source first and inventing line-accurate content for them would be guessing.

**Type consistency.** `FieldStatusTransitions.CanTransition` is the same name for both overloads (T3). `DropReadinessVerdict` and the two new `ReconciliationReport` members are named identically in T4's record, handler and tests. `TextValueTypeHandler`'s constructor matches `NumberValueTypeHandler`'s verbatim shape (T7).

**Migration check.** No task creates, edits, or generates a migration. Confirmed against every file in the File Structure table.
