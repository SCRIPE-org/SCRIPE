# CustomFields Wave 1 Step 1.2 (Backfill) — Pre-Plan Analysis

> **Status:** Analysis only. No plan written, no code changed. Produced before Step 1.2 planning
> begins, at the request of the program owner, to surface every decision that must be ruled on first.
>
> **Authority:** subordinate to `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (the design
> of record) and the master blueprint stack. Where this document disagrees with the design spec's
> §4.1/§8 wording, that disagreement is itself a finding, recorded in §1 — not a unilateral override.
>
> **Method:** 7 parallel read-only recon agents over the CustomFields module, Core infrastructure,
> and the wider backend; 2 adversarial critics (completeness + scope adjudication); the four
> highest-impact claims then independently re-verified by the controller against source. Every
> claim below carries a file:line citation. Claims that failed re-verification are recorded as
> failed, not silently dropped.

---

## 0. Headline

**Step 1.2's one-line spec is not executable against the schema that Step 1.1 actually shipped.**

The spec line reads:

> *1.2 | Backfill: parse every `Options` string into `FieldOption` rows; write `ValueOptionId` on
> existing Select values by label match. **Log every unmatched value; drop nothing**.*
> — design spec §8, line 615

Two independent reasons it cannot be executed as written:

1. **`FieldOption` rows cannot exist alone.** `FieldOptions.FieldVersionId` is `nullable: false` with
   an FK to `FieldVersions.Id`; `FieldVersions.FieldDefinitionId` is `nullable: false` with an FK to
   `FieldDefinitions.Id`. So inserting one option row requires first inserting a `FieldDefinition`
   and a `FieldVersion` — neither of which the spec line mentions.
   *Evidence:* `FieldOptionConfiguration.cs:22-26`, `FieldVersionConfiguration.cs:26-30`, and the
   generated migration `Migrations/SqlServer/20260815235119_AddFieldDefinitionVersioningEntities.cs:114,140-145,154,176-181`.

2. **There is no row anywhere to "write `ValueOptionId` on".** `ValueOptionId` exists only as a column
   on the new `EntityFieldValues` table. The live `CustomFieldValue` has exactly four value columns
   (`ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate`) and no `ValueOptionId`. `EntityFieldValues`
   has zero rows in every environment — the Step 1.1 migration contains 7 `CreateTable` calls and
   zero `InsertData`/`UpdateData`/`DeleteData`/`migrationBuilder.Sql` statements, no repository for
   it exists anywhere in the backend, and no Application-layer code references it.
   *Evidence:* `CustomFieldValue.cs:29-32` vs `EntityFieldValue.cs:45-47`; migration
   `SqlServer/20260815235119_...cs:230`; `CustomFieldsDbContext.cs:37` (the DbSet is its only
   non-configuration reference).

Taken literally, therefore, "write `ValueOptionId` on existing Select values" can only mean
**materialize the entire `EntityFieldValue` table from `CustomFieldValue`** — a full four-table
population across a strictly ordered FK chain, not a single-column update.

---

## 1. Root cause: Step 1.1 shipped a different Expand than §4.1 specified

This is the finding that explains the scope mismatch, and it is the one that needs a ruling first.

The design spec describes the target `EntityFieldValue` not as a new table but as an evolution of the
existing one:

| Blueprint entity | Spec's as-built assessment | Spec's prescribed change |
|---|---|---|
| `EntityFieldValue` | "Exists as `CustomFieldValue`" | "Add `ValueGuid`, `ValueOptionId`, `TargetEntityTypeKey`, `ValueJson`" |

*Evidence:* design spec §4 table, line 152.

And §4.1's step 1 prescribes:

> **Expand** — add new tables **and nullable columns** alongside the existing two tables.
> — design spec §4.1, line 160

**What Step 1.1 actually shipped:** 7 brand-new tables, and zero column additions to `CustomField` or
`CustomFieldValue`. Verified: grepping the Step 1.1 migration for `AddColumn`/`AlterColumn`/`AlterTable`
against the two old tables returns nothing; the range was independently confirmed purely additive
during Step 1.1's own review (progress ledger, "Wave 1 Step 1.1", full-range re-verification).

**Consequence.** Under §4.1's intended shape, `ValueOptionId` would have landed on the old
`CustomFieldValue` row, and Step 1.2 really would have been the small in-place column-write the
one-liner describes; the row copy into the new shape would have happened later, under dual-write.
Because only the tables shipped, the meaning of that one sentence has silently mutated from
*"write one column on existing rows"* into *"copy every definition and every value into four new
tables"* — roughly two orders of magnitude more work and risk.

**Note:** the spec already contains a sentence that assumes the mutated reading, written *after* Step
1.1's final review: "By the time Wave 3.1 is reached, Step 1.2 (Backfill) will have populated this
table with production values" (design spec §8, line 623). So the document currently contradicts
itself — line 152/160/161 say one thing, line 623 says another. **Whichever way this is ruled, the
losing lines must be corrected**, or a future reader (or agent) taking either at face value will
build something the next step cannot consume.

**This is not asserted to be a Step 1.1 defect.** Step 1.1 delivered exactly what its own §8 row and
its approved 9-task plan specified, and passed a full review cycle. The divergence is between §4's
table framing and §8's step framing, and it was not caught when Step 1.1 was scoped.

---

## 2. Scope that is *not* optional, whichever way §1 is ruled

### 2.1 It is all five value types, not Select only

Every `EntityFieldValue` row requires a non-null `FieldDefinitionId` **and** `FieldVersionId`
(`EntityFieldValueConfiguration.cs:33-43`; migration `SqlServer/20260815235119_...cs:224-225`). So
every `CustomField` — `Text`, `Number`, `Boolean`, `Date` included — needs a `FieldDefinition` and a
`FieldVersion`, not only the `Select` ones.

Worse, Step 1.4 cuts reads over **per entity type**, not per value type (design spec §8, line 617),
and a single entity type such as `party.person` carries fields of mixed `ValueType` — the read
handler switches over all five members (`GetEntityCustomFieldValuesQueryHandler.cs:117-124`). A
Select-only backfill would make the first cutover return null for every Text/Number/Boolean/Date
field on the flipped entity type. **It is not merely incomplete; it is unusable by the step that
consumes it.**

### 2.2 Confirmed out of scope

Three of the seven new tables can stay empty through 1.2 without violating a single constraint, and
the work package should say so explicitly rather than leave it implied:

- **`FieldGroup`** — `FieldDefinition.FieldGroupId` is nullable with `SetNull`; backfilled
  definitions can legally leave it null (`FieldDefinition.cs:44`; migration `...cs:82,100-105`).
- **`FieldVisibilityRule`** — nothing references it.
- **`ExtensibleEntityType`** — no FK from any other entity points at it; `EntityTypeKey` remains a
  bare unconstrained string, the same convention `CustomField` already uses
  (`EntityFieldValueConfiguration.cs:13`). Its population is already documented as out of scope for
  this wave (`ExtensibleEntityType.cs:9-22`).

### 2.3 Semantics that must be replicated exactly, not re-invented

- **Label matching is trim-then-ordinal (case-sensitive).** The live write path trims the submitted
  value, then tests ordinal membership against `ParseOptions(Options)`, with an explicit comment that
  two options differing only by case "are a legitimate distinct pair — silently folding case here
  would make them collide" (`SaveEntityCustomFieldValuesCommandHandler.cs:206-224`). Any deviation
  makes the backfill's matched/unmatched split disagree with what every save to date has enforced.
- **`ParseOptions` does not deduplicate.** `Split('\n', RemoveEmptyEntries | TrimEntries)` — no
  `Distinct()`, no case normalization, order preserved (`CustomFieldOptionsParser.cs:17-18`). Neither
  create nor update validates per-entry content (`CreateCustomFieldCommandHandler.cs:144-163`;
  `UpdateCustomFieldCommandHandler.cs:84` overwrites `Options` unconditionally with no value
  repository injected at all).
- **Index shapes are 1:1-compatible.** Old `(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)`
  → new `(TenantId, EntityTypeKey, OwnerEntityId, FieldDefinitionId)`
  (`CustomFieldValueConfiguration.cs:30` vs `EntityFieldValueConfiguration.cs:72`); old
  `(TenantId, EntityTypeKey, Key)` → new `(TenantId, EntityTypeKey, StableKey)`
  (`CustomFieldConfiguration.cs:45` vs `FieldDefinitionConfiguration.cs:35`). A 1:1 row copy is
  index-safe **provided** the CustomField→FieldDefinition mapping is injective.

---

## 3. Hazards nobody had costed

### H1 — The audit interceptor makes the obvious implementation unusable at scale

Every new entity derives from `AuditableEntity<Guid>`, which implements `IAuditable`.
`AuditableEntityInterceptor.SavingChangesAsync` enumerates `ChangeTracker.Entries<IAuditable>()`,
JSON-serializes every property of every `Added` entity, and awaits `LogEntityChangeAsync` per entry.
`AuditService.WriteLogAsync` then **opens its own DI scope, resolves Identity's `IAuditDbContext`,
and does `Add` + `await SaveChangesAsync` — one round trip and one transaction per audited row —
then fires a SignalR broadcast** for every non-`Request` event. Failures are swallowed in
`catch { log }`.

*Evidence (controller re-verified):* `Core.Infrastructure/Services/AuditService.cs:187-213`;
`Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:32-44,71,88-93,148`.

**Impact.** Inserting *M* rows costs *M*+1 transactions across two databases, all serialized before
the CustomFields rows are even written, in a separate transaction a backfill rollback cannot undo —
so a rollback leaves *M* orphan `AuditLog` rows asserting creations that never persisted. The audit
dashboard receives *M* SignalR pushes. And because `WriteLogAsync` swallows failures, audit
completeness can never be used as backfill evidence. **Tracked `repository.AddAsync` +
`SaveChangesAsync` is therefore off the table for the high-volume half.**

### H2 — Populating the new tables arms the nightly cleanup job against them

`SoftDeleteCleanupJob<TContext>.BuildFkSafeOrder()` auto-discovers **every** `ISoftDeletable` entity
in the DbContext model, with no opt-in — all 7 new entities qualify. The job runs daily at 3 AM,
30-day retention, 1000/batch, and `CustomFieldsSoftDeleteCleanupJob` adds no overrides.
`DeleteTypedAsync` uses `ExecuteDeleteAsync`, which **bypasses the change tracker**.

*Evidence (controller re-verified):* `Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs:160-186`;
`CustomFields.Infrastructure/BackgroundJobs/CustomFieldsSoftDeleteCleanupJob.cs:20-30`.

**Impact.** `EntityFieldValueConfiguration.cs:45-58` states in its own comment that `ValueOptionId`'s
`ClientSetNull` preserves the null-out intent "for every path this module's own handlers take …
just not for an out-of-band bulk delete bypassing EF's change tracker." **The cleanup job is
precisely that bulk delete.** The first soft-deleted `FieldOption` that still has a live
`EntityFieldValue` pointing at it will throw an FK violation, which the job catches per entity type
and logs as a Warning — then retries identically every night forever. A silent permanent failure
with no alert.

This is **latent, not live**: the tables are empty today, so the job finds nothing. It goes live the
moment Step 1.2 populates them. Separately, `DeleteTypedAsync` filters `IsDeleted && DeletedAt < cutoff`,
so any backfilled row copying `IsDeleted=true` without also copying `DeletedAt` becomes permanently
un-purgeable.

### H3 — No lineage column, and the natural-key substitute has a NULL trap

`FieldDefinition` has no `SourceCustomFieldId`; `EntityFieldValue` has no `SourceCustomFieldValueId`;
`FieldOption` has no source pointer; and Step 1.1 added no "migrated" marker to either source table.
The only join key available is the natural key — whose **leading column is the nullable `TenantId`**.

**Impact.** Global rows (`TenantId IS NULL`) are the failure case: `NULL` is never `= NULL`, so a
natural-key anti-join classifies every global definition as un-migrated on every run and re-inserts
it. The database will not stop it — on SQL Server the unique index is emitted filtered
`WHERE [TenantId] IS NOT NULL` (`Migrations/SqlServer/20260815235119_...cs:306-311`), and on
PostgreSql it is unfiltered but NULLs are distinct (`Migrations/PostgreSql/20260815235140_...:305-309`).

**`FieldDefinition.CorrelationId` must not be repurposed for this.** It is a `MaxLength(100)`
unindexed request-trace field, documented as sourced from `IHttpContextInfo.CorrelationId`
(`FieldDefinition.cs:64-71`, `FieldDefinitionConfiguration.cs:19`). Overloading it as a foreign key
would corrupt the tracing story it exists for.

### H4 — "Log every unmatched value" is undefined against cleared rows

`CustomFieldValue`'s own doc states a cleared field is a row with all four `Value*` columns null and
that rows are **never deleted on clear** (`CustomFieldValue.cs:10-13`); `AssignScalar` implements
exactly that (`SaveEntityCustomFieldValuesCommandHandler.cs:190-198`). So every Select field any user
has ever cleared is a live row with `ValueText IS NULL`. A backfill that logs "every Select value
that did not match an option" emits one line per cleared row, drowning the real orphan signal.

Three populations must be separated before implementation: **cleared** (`ValueText IS NULL` →
expected, not a finding), **empty/whitespace**, and **genuinely orphaned labels**.

Related asymmetry: for `Text`, `row.ValueText = scalar.ToString()` runs with no trim and no blank
check unless `IsRequired`, so `''` and `'   '` are storable Text values; for `Select`, trim-then-ordinal
membership plus `RemoveEmptyEntries` means `''` can never match. **Any blanket "trim, treat blank as
null" rule silently changes Text semantics while being a no-op for Select.**

### H5 — A SQL-side label match would silently invert the ordinal semantics

No `UseCollation`, `HasCollation`, or `COLLATE` appears anywhere in `SCRIPE-Backend/src`, so string
comparison falls to the database's default collation — **case-insensitive on SQL Server**. The write
path is deliberately the opposite (§2.3). Since the only in-repo data-migration precedent is a
raw-SQL migration, "do it in SQL" is the path of least resistance — and it would bind `'medium'` to
the `'Medium'` option on SQL Server while behaving differently on PostgreSql and Oracle. This is a
correctness inversion that differs per provider, not a logging inconvenience.

### H6 — Orphaned owners and deleted tenants get faithfully imported

`OwnerEntityId` carries no FK by deliberate design (`CustomFieldValue.cs:26-27`) and no job keys on
it; `DeleteTenantCommandHandler` contains zero `CustomField` references. So `CustomFieldValue` rows
can point at host records and tenants that no longer exist. A cross-tenant sweep — which the backfill
**must** be, per H7 — copies every one of them into `EntityFieldValue`, permanently importing
known-dead data into the shape the platform is migrating *to*, and inflating every subsequent
reconciliation count.

### H7 — `.IgnoreQueryFilters()` is mandatory, not optional

`BaseDbContext` applies a reflection-based global filter `TenantId == null || TenantId == CurrentTenantId`
to every entity with a `TenantId` property, where `CurrentTenantId` is `_currentUser?.TenantId` —
**null outside an HTTP request**, collapsing the filter to `TenantId == null` and silently returning
only global rows. `SoftDeleteCleanupJob.cs:152-169` documents this exact trap and works around it the
same way. Any backfill read that omits it silently processes only the global rows.

*Evidence:* `Core.Infrastructure/Database/BaseDbContext.cs:262,304-350`;
`CustomFieldsDbContext.cs:40-47`.

### H8 — Ambiguous option labels are irreducible, not an algorithm problem

`'S\nS\nM'` is storable, and `'Medium\nmedium'` is not only storable but explicitly treated as two
legitimately distinct options by the write path. If two identical labels collapse into one
`FieldOption`, **an existing `ValueText` of that label carries no information capable of
disambiguating which source line it came from — that information does not exist and never did.**
This is a data-quality decision (merge, or refuse the field and escalate), not an algorithm choice.
The case-variant pair additionally forbids any case-folding key derivation.

### H9 — Step 1.2 has no exit evidence of its own

The reconciliation check is specified as part of **1.3**, and nothing reads the new tables, so a
backfilled row cannot be round-tripped through application code. Without a comparison oracle,
"verified" degrades to "the job ran without throwing" — which, given this codebase's per-batch
catch-and-continue idiom (`SoftDeleteCleanupJob.cs:117-121`), can be true while most of the work
silently failed. **Row-count parity alone is insufficient:** it would pass even if every single
`ValueOptionId` came out null.

Compounding it: the Wave 1 exit gate requires "rollback verified at each of 1.1–1.4", but with no
lineage column, "undo only what this run wrote" is not expressible, while the migration's `Down()`
drops all 7 tables outright.

### H10 — Nobody has a single production row count

There is a per-tenant quota on **definitions** (`CustomFields.Fields.MaxPerTenant`,
`CreateCustomFieldCommandHandler.cs:81-89`) but it is gated on `maxFields >= 0`, so unset means
unlimited — and there is **no quota of any kind on values**. Value count is definitions × host
records, driven by other modules' growth.

Whether this is a single-transaction job or a checkpointed multi-hour one is decided entirely by
numbers nobody has measured, and it cannot be derived from code. **Four counts are needed per
environment before the shape can be chosen:** total `CustomField` rows by `ValueType`; total
`CustomFieldValue` rows; max/p99 option count per `Options` string; distinct tenant count. Plus the
three-way cleared/whitespace/orphaned split from H4 and the duplicate-label counts from H8.

---

## 4. Claims that failed re-verification

Recorded so they are not resurrected later as fact:

| Claim (from recon) | Verdict | Truth |
|---|---|---|
| `GetActiveByEntityTypeAsync` filters only on `IsActive`, so soft-deleted definitions are still treated as live by the value paths | **FALSE** | It calls the base `AsNoTracking()`, which hard-codes `.Where(e => !e.IsDeleted)` (`Repository.cs:176-179`, controller re-verified). Soft-deleted definitions **are** excluded. |
| `KeyExistsAsync` deliberately does not filter soft-deleted rows | **FALSE AS STATED** | That is what the comment at `CustomFieldRepository.cs:67-73` says, but the code at `:74` calls `AsNoTracking()`, which hard-codes `!IsDeleted`. **The code does the opposite of its own comment.** User-visible behavior is unchanged (the DB unique index still rejects the insert, converted to a clean Conflict at `CreateCustomFieldCommandHandler.cs:128-139`), but any reasoning that leans on "the app layer can see soft-deleted keys" is wrong. |
| The `FieldDefinitions` unique index is filtered `WHERE [TenantId] IS NOT NULL` (stated generally) | **OVERGENERALIZED** | True for SQL Server (`Migrations/SqlServer/...:306-311`); the PostgreSql migration emits the same index with **no filter clause** (`Migrations/PostgreSql/...:305-309`). Effective tolerance is similar because PostgreSql and Oracle treat NULLs as distinct, but the DDL is not identical. Step 1.1's own postmortem says exactly this: do not treat one provider's DDL as evidence for the other two. |
| Repo-wide: the HRMS `identity_user_id` conversion is the only data-transforming migration; `InsertData`/`UpdateData`/`DeleteData` used zero times | **NOT RE-VERIFIED** | Only the CustomFields Step 1.1 migration was confirmed data-free. Plausible but unconfirmed; repo-wide negatives are the easiest recon claim to get wrong. |
| `scripe` CLI: `db compare`/`anonymize`/`import` are stubs; `--seed-module` not honored | **NOT RE-VERIFIED** | Lives in `SCRIPE-Dev-Tools`, outside the inspected submodule. |

---

## 5. Decisions required before a plan can be written

Ordered by how much else depends on them. None can be settled by reading more code.

| # | Decision | Why it cannot be deferred |
|---|---|---|
| **D1** | Ruling on §1: does 1.2 materialize the new-shape value table, or does Expand re-open to add the columns §4.1 originally called for, or does 1.2 narrow to definitions only? | Determines whether the step is a small column-write or a full high-volume table copy. Everything else is downstream. |
| **D2** | Lineage: add `SourceCustomFieldId`/`SourceCustomFieldValueId` columns, reuse the source `Guid` as the new row's `Id`, or accept a one-shot non-idempotent run? | Cheap now (tables empty), effectively impossible later — adding it after the backfill requires the very join key it was meant to provide. |
| **D3** | Do 1.2 and 1.3 ship in the same deploy, or does 1.2 land first with a measured drift window? | If separate, 1.2 must be re-runnable, which hard-requires D2. |
| **D4** | Delivery mechanism, and whether the audit pipeline is suppressed (H1). | Tracked EF writes are ruled out by H1; raw SQL is ruled out for label matching by H5 unless given explicit binary collation per provider. |
| **D5** | How an unmatched Select label is represented: `ValueOptionId` null with the label kept, null with the label logged out-of-band, or a synthesized `Deactivated` `FieldOption` so nothing is null? | Becomes the physical meaning of historical rows; changing it later is a second backfill over the first's output. |
| **D6** | Source-row scope: soft-deleted definitions, `IsActive=false` definitions, orphaned owners, deleted tenants (H6). | The soft-delete half has a hard per-row expiry — the cleanup job destroys those rows 30 days after deletion. |
| **D7** | Lifecycle state of backfilled `FieldDefinition`/`FieldVersion` rows: `Published` (needs synthesized `PublishedAtUtc`/`PublishedBy`) or `Draft` (asserts live production fields are drafts)? | The backfill is the **sole author** of this state — the "exactly one Published" invariant is not DB-enforced and no publish handler exists until 1.6. |
| **D8** | `FieldOption.Key` derivation rule and collision policy, including the irreducible duplicate-label case (H8). | `Key` is documented immutable and is the target of every `ValueOptionId`. Effectively one-way. |
| **D9** | Verification bar (H9) and provider coverage. | Step 1.1's own postmortem records that the error-1785 defects were invisible to PostgreSql-only testing — twice. |
| **D10** | Are the H10 production counts obtainable before planning, and from which environments? | Batching, checkpointing, and whether a maintenance window is needed all rest on numbers nobody has. |

---

## 7. Rulings (controller, 2026-08-16, under explicit "proceed, use your best judgment" direction)

Every decision below was reversible at ruling time (nothing reads or writes the 7 new tables) and
stays reversible through this step's own exit gate. None required guessing at unmeasured production
data (D10 is disclosed, not guessed past). Where a ruling narrows scope relative to the spec's
one-liner, the design spec itself is corrected in the same pass (§8 below), not left silently stale.

**D1 — Scope: narrow, not full materialization.** Step 1.2 populates `FieldDefinition` +
`FieldVersion` + `FieldOption` only, for **all five value types** (per §2.1 — every entity type
carries mixed value types, so definitions can't be Select-only). `EntityFieldValue` (the actual
values) is deferred into Step 1.3, which becomes "backfill values + turn on dual-write" as one
atomic unit. Reasoning: this is the only shape under which H9 (drift window) never opens at all —
there is no interval where the new value table exists but disagrees with live writes, because dual
writes turn on the same moment historical values are copied. It also keeps 1.2 low-volume (bounded
by tenant × entity-type × field count, not by host-record count), which substantially defuses H1
(the audit-interceptor cost) — see D4. It matches the design spec's own stated principle that "each
step ships independently and is reversible" more literally than a combined step would.
Superseded option: shipping 1.2+1.3 together as one deploy (the critic's alternative) — rejected
because it re-couples the data-population step to the live-traffic-integration step, which is the
riskier half.

**D2 — Lineage: reuse the source identity, add zero columns.** `FieldDefinition.Id` = the source
`CustomField.Id`, verbatim. This is a free, perfect idempotency key and reconciliation join with no
NULL-trap (unlike `TenantId`, `Id` is never null) and requires no schema re-open. `FieldVersion`
idempotency is the existence check `(FieldDefinitionId, VersionNumber == 1)` — a re-run is a no-op
once that version exists. `FieldOption` idempotency is the **already-enforced** unique index
`(FieldVersionId, Key)` — a re-run inserts only options not already present under that key. No new
migration, no new column, on any of the three tables.

**D3 — Moot under D1.** Values (the only thing D3 was ever asking about) now ship under 1.3, which by
construction ships as one unit. Nothing to decide separately.

**D4 — Delivery mechanism: a Command through the existing mediator, tracked EF writes, audit trail
accepted.** A new one-shot `IRequestHandler<BackfillFieldDefinitionsCommand, Result>` in
`CustomFields.Application`/`CustomFields.Infrastructure`, following `SoftDeleteCleanupJob`'s shape
(`.IgnoreQueryFilters()`, batched `SaveChangesAsync`, per-definition try/catch that logs and
continues rather than aborting the run). Because D1 narrowed 1.2 to definitions-only, H1's audit-cost
concern is defused by scale, not architecture: at "hundreds to low thousands of field definitions
across all tenants" instead of "every value on every host record," the per-row `AuditService`
transaction and SignalR broadcast are a real but tolerable cost — and for a one-time, human-triggered
operation, the audit trail is a legitimate feature (traceable provenance of a schema-shape backfill),
not a cost to engineer around. **This ruling would change** if D10's real production counts turn out
to show tens of thousands of definitions; re-check before running against a real environment.
Invocation is manual (an authenticated ops-only command), not an automatic background job — this
runs once, not on a schedule.

**D5 — Deferred, not decided.** Unmatched-value representation only applies to values, which are now
1.3's problem. Not resolved here; carried forward explicitly so it isn't silently forgotten.

**D6 — Source-row scope: live rows only.** `!IsDeleted && IsActive` — exactly what
`GetActiveByEntityTypeAsync`/`Repository.AsNoTracking()` already treat as real, so the backfill's
notion of "real" matches the application's. Soft-deleted `CustomField` rows are excluded, which also
defuses H2 for the defs-side: no `FieldDefinition`/`FieldVersion`/`FieldOption` chain is ever created
for something the nightly cleanup job is about to hard-delete anyway. `IsActive=false` (deactivated
but not deleted) definitions **are** included — they're still live, undeleted, reversible-by-flag
rows the application itself does not consider gone.

**D7 — Lifecycle state: `Published`, honestly backdated.** `FieldVersion.Status = Published`,
`FieldVersion.PublishedAtUtc = ` the source `CustomField.CreatedAt`, `PublishedBy = null` (documented
as "pre-dates the lifecycle"), `FieldDefinition.CurrentVersionNumber = 1`. These fields are live in
production today — asserting `Draft` would be a fiction the first 1.4 consumer has to special-case.
`PublishedBy = null` avoids fabricating an actor. Cheap to reverse (a plain `UPDATE`) until something
reads or enforces it, which nothing does before 1.4/1.6.

**D8 — `FieldOption.Key`: positional, not label-derived.** `Key = "opt-{1-based line index}"` per
`FieldVersion`. Deterministic and collision-free by construction — position can never collide, so the
entire label-collision/case-fold hazard (H8) does not apply to the definitions side at all.
`LabelEn`/`LabelAr` still store the raw parsed label verbatim, duplicates included — full fidelity,
nothing normalized away. The *value*-side ambiguity (which duplicate a stored value meant) is real
but is 1.3's problem, explicitly deferred alongside D5.

**D9 — Verification bar: real PostgreSql integration test as the gate; SqlServer/Oracle by structural
review, same disclosed-gap precedent as Step 1.1.** A new xUnit integration test, same shape as the
existing `TenantQueryFilterTests`-style tests, run against a live local Postgres. SqlServer/Oracle
get code review for provider-specific pitfalls (Guid/date handling) but not a live run — Docker is
confirmed absent from this sandbox (Step 1.1 finding, still true), so no test infrastructure in this
repo can stand either up. Disclosed explicitly, not silently assumed equivalent — the same standard
Step 1.1 itself shipped under.

**D10 — Production counts: unmeasurable from this sandbox, disclosed, designed around defensively.**
No production database is reachable here. Ruling: use local dev/seed counts only as a sanity check
(not a sizing input), and default to conservative, cheap-regardless-of-scale choices — batch
`SaveChangesAsync` every 200 definitions, no assumption that a maintenance window is required (D1's
narrowed scope makes that unlikely at any realistic tenant count). **This ruling is explicitly
provisional**: re-run the H10 counts against a real environment before this is executed anywhere
production data lives, exactly as Step 1.1 disclosed the Docker/`TenantQueryFilterTests.cs` gap
rather than papering over it.

## 8. Design spec correction (applied alongside these rulings)

§1 of this document identified that design spec lines 152/160/161 (§4) and 615/617 (§8) describe a
different Expand/Backfill split than what Step 1.1 actually shipped and what these rulings now lock
in for Step 1.2. Those lines are corrected in `SCRIPE_CustomFields_Value_Type_System_Design.md` in
the same pass as this document, per Decisions Locked precedent (corrections are recorded inline with
a "Correction against..." note, not silently overwritten) — see that file's §4.1 and §8 for the
corrected text and the pointer back to this document.

## 9. What is *not* being claimed

- No claim that Step 1.1 is defective. It delivered its approved plan and passed a full review cycle.
  The divergence in §1 is between two sections of the design spec, and predates Step 1.1's execution.
- No claim about production data volumes, orphan rates, or the size of the unmatched-value population
  (H10). These are unmeasured; every sizing statement above is explicitly conditional on them.
- No claim that H2's cleanup-job hazard is currently live. It is latent — the tables are empty.
- No plan, no schema change, no code change has been produced. This document exists so the decisions
  in §5 can be ruled on before any of that begins.
