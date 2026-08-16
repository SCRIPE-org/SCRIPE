# SCRIPE CustomFields Wave 1 Step 1.5 — Contract (Drop Options & Legacy Columns) — Pre-Plan Analysis

**Status:** Ruling document. Reaches a different kind of conclusion than every prior Wave 1
pre-plan analysis: **Step 1.5, as literally specified in the design doc's one-line
description, is not a plannable unit of work today.** It is the terminal migration of an
entirely unplanned prerequisite chain, several links of which require operational access
(real-environment row counts, a real soak/monitoring period, real Docker-backed test
execution) that this sandbox does not have. This document splits Step 1.5 into two parts
and scopes only Part A for immediate execution.

**Predecessor state:** Wave 1 Steps 1.1–1.4 are complete and verified (see
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`). Step 1.4 shipped a flag-gated read cutover
for VALUE SCALARS ONLY, for exactly one canary entity type
(`communication.message-template`), with definitions (labels, placeholders, options list,
sort order, active flag) deliberately left reading from `CustomField` unconditionally
(ruling D18) — because no mechanism exists to keep `FieldDefinition`/`FieldVersion`/
`FieldOption` in sync with edits to `CustomField` after creation.

Research for this document was gathered via a Workflow (three independent research agents
plus a synthesis pass, all on opus) on 2026-08-16, each with file:line citations verified
directly against `SCRIPE-Backend/src`. Raw research transcripts are not preserved as
separate artifacts — the ruling below is the durable record, per this project's own
established precedent.

---

## 1. Why Step 1.5 as named cannot be planned as a single step

**`CustomField.Options` is not a legacy shadow of a migrated concept — it is the sole live
store for Select options, and the only legality gate on Select input.**
`SaveEntityCustomFieldValuesCommandHandler.cs:378` parses `CustomField.Options` to build
the `allowed` set that every submitted Select value is checked against, in EVERY save,
regardless of whether the cutover flag is on or off. Dropping the column today:

1. **Every Select value write fails immediately.** `ParseOptions(null)` returns an empty
   array → every submitted Select value is rejected → a hard validation error on all
   Select saves, all tenants, unconditionally.
2. **Every Select dropdown renders empty**, on all three response surfaces that build an
   options list (`GetEntityCustomFieldValuesQueryHandler`, `GetBulkEntityCustomFieldValuesQueryHandler`,
   the definition-admin `GetCustomFieldByIdQueryHandler` edit-form response) — all three
   parse `CustomField.Options` and none of them read `FieldOption`, by design (D18's own
   comment: *"FieldOption rows go stale on any post-creation Options edit... never a safe
   source for this list"*).
3. **Every newly created Select field gets zero `FieldOption` rows** —
   `FieldDefinitionBundleBuilder.cs:86` is the SOLE producer of `FieldOption` rows in the
   entire codebase, and it parses `CustomField.Options` too.

This is true **regardless of the Step 1.4 cutover flag's state**, because the flag only
ever branched the value SCALAR's source table (D18/D19) — the options LIST was
deliberately never given a cutover path at all.

**The "you can regenerate `FieldOption` later" escape hatch from Step 1.3's own ruling
does not exist in code — this corrects a real inaccuracy carried since Step 1.3.**
Step 1.3's pre-plan analysis (D14) stated `FieldOption` "can be regenerated from
[`CustomField.Options`] at any point... if this gap needs closing later." Verified false:
`BackfillFieldDefinitionsCommandHandler.cs:118-122` skips any source row whose
`FieldDefinition.Id` already exists — and `FieldOption` rows are only ever created inside
the code path that skip bypasses. Re-running the backfill against an already-migrated
tenant regenerates nothing. There is no button to press; a real re-sync mechanism would be
new work, not a re-run of something that already exists. `FieldOption.Key` is also
positional (`opt-1`, `opt-2`, ...) derived from string position, with no stable identity a
future re-sync could match against even if one were built.

**Only 1 of 55 registered entity types has a live cutover flag.** Dropping the legacy
VALUE columns (`CustomFieldValue`'s scalar columns, which — unlike `Options` — DO have a
kept-in-sync twin via the Step 1.3 dual-write) while 54 entity types have no possible code
path to the new shape is an immediate, total outage for those 54 types.

**This would be the first intentional destructive schema change in this program's entire
history.** A full scan of all 241 generated EF Core migrations across all 18 modules and
all 3 providers found exactly one `DropColumn` in any `Up()` — and it is an Oracle
type-conversion column-rebuild (add new-typed column, copy data, drop old, rename new to
old — data preserved throughout), not a retirement of a data-bearing column. Every other
`DropColumn`/`DropTable` in the entire migration history appears only in EF's
auto-generated `Down()` (the inverse of a create), never in a forward path. There is no
existing pattern to follow, and the design doc's own wave exit gate explicitly excludes
Step 1.5 from "rollback verified at each of 1.1–1.4" — it is the one step in the wave
that removes the ability to roll back.

**"Clean retention window" is undefined for what Step 1.5 actually needs.** A concrete,
enforced retention concept exists in this codebase (`SoftDeleteCleanupOptions
.RetentionDays`, 90 days in every real deployed environment's config, monthly cron — not
the misleading "30-day daily" the code comments still claim) — but that governs when a
*soft-deleted row* gets hard-purged, a different quantity from what Step 1.5 needs (a
*soak/observation period* during which reconciliation must show zero drift before a drop
is safe). No file anywhere defines the soak length, the sampling cadence, or the pass
threshold for "clean." Reconciliation itself is a manual, on-demand, permission-gated
endpoint — there is no scheduled job that would produce a trend an operator could point to.

**New finding — a real bug not previously known, discovered by this research:**
`FieldDefinitionBundleBuilder.Build()` never copies `source.IsActive` at all — the
`FieldDefinition` twin is left at its base-class default (`true`) and `Status` is
hard-stamped `Published` unconditionally. A `CustomField` deactivated via
`UpdateCustomFieldCommandHandler` therefore has a twin that reads as active and published
forever, with zero representation of the deactivation. This is worse than "absent" — it is
silently wrong, and it compounds if any read ever cuts over on top of it.

**New finding — an orphaned-twin gap that no amount of waiting will close:**
Step 1.4's `d314cd3a` fix made `DeleteCustomFieldCommandHandler` soft-delete the
`FieldDefinition` twin going forward — but any `CustomField` deleted **before** that
commit landed has an unmarked twin that the reflection-based soft-delete cleanup job will
never discover, no matter how long the retention window runs. A one-off sweep is required
before "clean" reconciliation is even reachable, independent of any soak period.

---

## 2. Required order (from the research synthesis, verified against source)

1. Measure real production/staging row counts (D10) — resolves whether the Step 1.2/1.3
   backfills ever actually ran in each environment (still genuinely unconfirmed).
2. One-off orphan sweep for `FieldDefinition` twins whose source `CustomField` was deleted
   before `d314cd3a`.
3. **Definition-side dual-write**: `UpdateCustomFieldCommandHandler` must propagate
   label/placeholder/sort-order/required-flag edits to `FieldDefinition`/`FieldVersion`,
   AND re-sync `FieldOption` on every Options edit — plus a repair pass for already-stale
   option sets created before this ships.
4. **Give `FieldDefinition` its own real `IsActive` column**, kept in sync by the same
   dual-write (D27, corrected below — NOT a mapping onto `Status`, which stays untouched
   and remains Step 1.6's own deferred, separate lifecycle-transition work).
5. **Definition read cutover** — a full repeat of Step 1.4's own work, applied to
   definitions instead of values, behind its own flag.
6. **Flag rollout to the remaining 54 entity types**, batched per D21, each needing its own
   soak window — this is real elapsed-time operational work, not something one session can
   complete.
7. **Define "clean" quantitatively** and build the scheduled reconciliation job that
   produces the evidence trail — none exists today.
8. **Actually execute** the 6 Postgres integration tests from Step 1.4 (never run in any
   session so far) — this becomes load-bearing once a drop is on the table.
9. Only then: the drop migration itself — `CustomFieldValue`'s scalar columns first (they
   have a real, synced twin), `CustomField.Options` last (it has no synced twin until
   step 3 above ships).

---

## 3. Splitting Step 1.5 into an executable Part A and a gated Part B

**Part A — Definition-side dual-write, lifecycle status resolution, and drop-readiness
infrastructure.** This is CODE work: items 2, 3, 4, and the code half of item 7
(building the mechanism, not running it on a schedule for months). It is additive and
reversible in exactly the same sense every prior Wave 1 step has been — nothing is
dropped, nothing is destructive, a flag or a fresh deploy always reverts it. This is safe
to plan and execute now, with the same rigor as Steps 1.1–1.4, and is genuinely part of
"finishing Wave 1" — it's real, necessary, previously-unplanned work that the design doc's
one-line Step 1.5 description silently assumed was already done.

**Part B — The actual contract migration.** Items 1, 5, 6, 8 (the real execution, not the
code), and 9. This requires: real production/staging database access (item 1), an actual
multi-week-or-longer soak period across 54 entity types with real traffic (item 6), and a
Docker-capable environment to finally execute the Step 1.4 integration tests for real
(item 8) — none of which exist in this sandbox. **The actual `DROP COLUMN` migration
(item 9) will not be executed autonomously under any circumstance, regardless of how this
session's broader task loop is instructed to continue** — per this project's own
CLAUDE.md P0 rule on migration data loss and the general system-level requirement to
confirm irreversible actions explicitly. When every prerequisite in Part B's own list is
genuinely satisfied, the drop migration itself is presented to a human for explicit
confirmation before being written or applied, not before.

This document's own scope, and this plan's own scope, is **Part A only.**

---

## 4. Design rulings for Part A

**D25 — `UpdateCustomFieldCommandHandler` becomes a dual-write handler, mirroring
`CreateCustomFieldCommandHandler`'s and `SaveEntityCustomFieldValuesCommandHandler`'s
established pattern (one `SaveChangesAsync`, C1 still binding — no explicit transaction).**
Every field the handler already updates (`LabelEn/Ar`, `PlaceholderEn/Ar`, `IsRequired`,
`SortOrder`, `Options`) gets mirrored to the `FieldDefinition`/`FieldVersion`/`FieldOption`
twin in the same save. This closes the gap D14 first flagged and this document's research
confirmed has no other closing mechanism.

**D26 (corrected during Task 3's own review — original reasoning below was backwards) —
Options re-sync is a positional in-place reconcile, NOT a full delete-and-reinsert.** The
original ruling proposed replacing the entire `FieldOption` set on every edit, reasoning
that `FieldOption.Key` (positional, `opt-N`) has "no stable identity to diff against."
That was backwards: being purely positional makes `Key` a perfectly stable, deterministic
diff handle within one version — the opposite of what was claimed. Worse, a literal
delete-then-reinsert cannot even execute against the real schema: `FieldOption` is
`ISoftDeletable`, so `IRepository.DeleteRange` never physically removes a row —
`BaseDbContext.HandleAuditableEntities()` converts every `Deleted` entry to `Modified` +
`IsDeleted = true` before `SaveChangesAsync` runs. The unique index on
`(FieldVersionId, Key)` has no `HasFilter` on any of the 3 providers, so a just
soft-deleted `(versionId, "opt-1")` row still occupies that key, and inserting a fresh
`(versionId, "opt-1")` for the edited field throws a unique-constraint `DbUpdateException`
— on every edit of every Select field that has a twin, unconditionally, even a label-only
edit that never touched the options. Corrected mechanism: match existing `FieldOption`
rows to the desired set by `Key` (`StringComparer.Ordinal`), update matched rows in place
(preserving their `Id` — see next paragraph), add only rows for keys beyond the existing
count, soft-delete only the surplus tail when the new count is smaller (safe here, since
those keys are never re-inserted in the same operation). Still one `SaveChangesAsync`
(C1 unaffected).

This correction also closes a second problem the original approach would have caused:
`EntityFieldValue.ValueOptionId` is a real FK to `FieldOption.Id`
(`SaveEntityCustomFieldValuesCommandHandler.cs:290-293` populates it during the Step 1.3
dual-write). Minting brand-new `Guid`s for every option on every edit — even a no-op edit
that never touches Options — would have orphaned every stored Select value's
`ValueOptionId` on every single edit, degrading exactly the data D22's reconciliation
pre-flight check exists to validate. Preserving matched rows' `Id` under the in-place
reconcile means an edit that doesn't change the actual option labels never touches
`ValueOptionId` at all.

**D26, refined again — surplus rows (present in the old set, absent from the new one)
must be marked `FieldOptionStatus.Deactivated`, never soft-deleted via
`IRepository.DeleteRange`.** The in-place reconcile above fixes the single-operation case
but reintroduces the SAME unique-index conflict across TWO separate edits: `DeleteRange`
only sets `Entity.IsDeleted = true` (never a physical delete, per `BaseDbContext
.HandleAuditableEntities()`); `GetByVersionIdsAsync` filters `!IsDeleted`, so a
soft-deleted row becomes invisible to the NEXT edit's "existing options" load; if that next
edit re-introduces the same `Key` (e.g. an admin shrinks 3→1 then grows back to 3), the
reconcile treats it as brand-new, mints a fresh row for the same `(FieldVersionId, Key)`,
and the still-physically-present, still-unfiltered-indexed old row causes the exact
`DbUpdateException` this whole correction chain exists to eliminate — this time reachable
across ordinary two-edit admin usage, not a single edit. **Fix: surplus rows get
`Status = FieldOptionStatus.Deactivated` (a plain field update via `_fieldOptions.Update`,
same call already used for matched rows) instead of `DeleteRange`.** This is not a
workaround — it is what `FieldOptionStatus`'s own doc comment already specifies as the
INTENDED design: *"Deactivated = invisible to new records, preserved and still rendered on
existing ones, reactivatable... Deleted = the option row itself is soft-deleted... after an
explicit remap-or-blank choice on every value currently referencing it -- that remap
workflow is later-wave admin-surface work, not built in this wave."* A genuine
`IsDeleted`/`DeleteRange` path for `FieldOption` is therefore not this wave's problem to
solve at all — `Deactivated` was always the correct state for "no longer offered but a
stored value might still reference it," and using it here has the added benefit of making
the row visible (and re-activatable via the ordinary match-and-update branch) on any future
edit that reintroduces the same key, closing the two-edit reproduction entirely rather than
narrowing its blast radius.

**D27 — `IsActive` does NOT map to `FieldDefinition.Status`. It gets its own genuine twin
column instead.** Provisionally this document proposed mapping `IsActive == false` to
`Status = Archived` — verified WRONG before being committed to the plan, and corrected
here rather than left as a landmine. `FieldDefinitionStatus`'s own doc comment is explicit:
*"Transitions are forward-only and monotonic... no backward transition is ever valid."*
But `UpdateCustomFieldCommandHandler.cs:86` is a plain, unconditional
`entity.IsActive = request.IsActive;` — a tenant can freely reactivate a deactivated field
by flipping it back to `true`, with no restriction anywhere in the handler. `IsActive` is
bidirectional; `Status` is monotonic by design. Forcing the former onto the latter breaks
the moment any field is ever reactivated (an `Archived → Published` transition the enum's
own contract forbids). **Fix: add a genuine `bool IsActive` property directly to
`FieldDefinition`** (mirroring `CustomField.IsActive`, which itself is inherited from
`Entity<Guid>` and defaults to `true`), freely toggled in lockstep on every dual-write —
completely orthogonal to `Status`, which Part A does not touch at all. `Status`'s actual
Draft/Published/Deprecated/Archived transition enforcement remains exactly what the design
doc already called it: deferred, unscheduled lifecycle work (Step 1.6, still not this
step's problem) — Part A only fixes the newly-found bug that `Status` gets hard-stamped
`Published` and never revisited, by leaving it alone post-creation rather than by
overloading it with a second, incompatible meaning. This must be threaded through:
(a) a new migration adding `FieldDefinition.IsActive`, (b) `FieldDefinitionBundleBuilder
.Build()`'s create-time stamp (currently doesn't set it at all — the newly-found bug,
now fixed by simply copying `source.IsActive`), (c) `UpdateCustomFieldCommandHandler`'s
new dual-write path (D25), and (d) a one-off repair task for every `FieldDefinition` twin
already created before this ships, to backfill the new column from its `CustomField`'s
current `IsActive` value.

**D28 — the orphan sweep (twins of pre-`d314cd3a` deletes) is a one-shot operator command,
same shape as Step 1.2's `backfill-definitions` and Step 1.3's `backfill-values`** — finds
every `CustomField` with `IsDeleted = true` whose `FieldDefinition` twin (same reused Id)
has `IsDeleted = false`, and soft-deletes the twin. SuperAdmin-gated, `PlatformOnly: true`
from the start, per this program's own established convention for every prior ops
endpoint in this module.

**D29 — Part A does NOT include the definition read cutover itself (required-order item 5)
or the flag rollout to the remaining 54 entity types (item 6).** Those require Part A's
dual-write to have been live and correct for a real observation period first — building
the cutover mechanism before the dual-write it depends on has been proven correct would
repeat exactly the mistake this whole document exists to flag. Part A's own exit criterion
is: dual-write is live, tested, and mutation-verified, matching the rigor every prior Wave
1 step has held to — not "reads have cut over."

---

## 5. What this document does NOT resolve (for the plan-writing pass or a human)

- Whether the frontend (a separate repository, not audited here) tolerates any change to
  the `Options` response shape — out of scope for Part A, which changes nothing about any
  response shape, only what feeds the ALREADY-existing `FieldOption`/`FieldDefinition`
  twin tables that nothing outside this backend module reads yet.
- Real production/staging row counts (D10) and real backfill-execution confirmation
  (required-order item 1) — both remain genuinely unmeasured, as they have since Step 1.2,
  and Part A's own scope does not depend on either being resolved (it's additive dual-write
  code, not a read cutover or a drop).

## 6. Post-implementation addendum — a real gap found by Part A's own final whole-branch
review, not resolved by this document

D26's final, corrected form (positional in-place reconcile, surplus marked `Deactivated`)
is implemented correctly and independently re-verified twice — see the ledger's Task 3
entry. But the final whole-branch review found a consequence of the *positional* matching
strategy this document's D26 correction did not anticipate: because matching is by `Key`
(derived from string POSITION in the Options value, not by label), reordering a Select
field's options — moving the same labels to different positions, with no growth or
shrink — relabels existing `FieldOption` rows IN PLACE rather than tracking the label to
a new position. Any `EntityFieldValue.ValueOptionId` already pointing at a reordered row
now resolves to a different label than the value was originally saved against. The value
itself is never wrong (both the legacy shape and `EntityFieldValue.ValueText` retain the
correct text unconditionally, per D12/D19), but `reconcile-values`'s `LabelRoundTripMismatches`
count — the evidence Part B's "clean retention window" gate is meant to be built on — can
go non-zero purely from a reorder, with nothing actually broken.

This is not a defect in Part A's own shipped scope (D26's actual claim — "an edit that
doesn't change option LABELS never touches `ValueOptionId`" — remains true; the gap is
specifically reordering, which does change which label a given `Key`/`Id` carries). It is
recorded here, added to Part B's prerequisite list (§2, item 9 is now understood to also
require `ValueOptionId` re-resolution for any historically-reordered option, not just the
drop migration itself), and documented operationally in
`guides/customfields-wave1-step1.3-dual-write-runbook.md` §6, so a future reconciliation
run that shows non-zero `LabelRoundTripMismatches` isn't misread as active data corruption
without first checking whether the field's options were simply reordered.
