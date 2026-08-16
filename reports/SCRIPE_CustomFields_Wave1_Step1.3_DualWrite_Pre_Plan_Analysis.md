# CustomFields Wave 1 Step 1.3 (Dual-Write + Value Backfill) — Pre-Plan Analysis

> **Status:** Analysis complete, rulings made. No plan written yet in this document — the
> implementation plan follows in `docs/superpowers/plans/`.
>
> **Stakes:** this is the first step in the whole Wave 1 sequence that modifies **live write paths**
> every tenant's CustomFields save/update requests go through today. Steps 1.1 and 1.2 were inert —
> nothing read or wrote the new tables outside an operator-triggered one-shot command. Step 1.3 is
> not: from the moment it ships, `SaveEntityCustomFieldValuesCommandHandler` and
> `CreateCustomFieldCommandHandler` write to the new schema on every real request.
>
> **Method:** 5 parallel read-only recon agents over the exact live write paths, the Select-value
> resolution problem, hazards at real value volume (vs. Step 1.2's definitions-only volume),
> reconciliation design, and orphan/scope rules; 1 adversarial critic (opus) that verified claims
> against source and found landmines none of the 5 readers surfaced. The two highest-impact critic
> claims were independently re-verified by the controller against real config/source before ruling
> on anything. Every claim below carries a file:line citation.

---

## 0. Headline

The design spec's Step 1.3 line reads:

> *3. **Dual-write** — writes go to both shapes; reads still come from the old shape. Add a
> reconciliation check.*

This is achievable, but three things are true that the one-liner doesn't surface:

1. **It cannot be "just" `SaveEntityCustomFieldValuesCommandHandler`.** `EntityFieldValue.FieldDefinitionId`/`FieldVersionId` are non-nullable required FKs. A brand-new `CustomField` created *after* Step 1.2's backfill has no `FieldDefinition` twin — so `CreateCustomFieldCommandHandler` is in scope too, or every dual-write for a post-backfill field throws an FK violation. This is a hard blocker, not a nicety.
2. **The most natural-looking defensive move — wrap both writes in an explicit transaction — is the one thing that breaks it.** `EnableRetryOnFailure = true` is the real, confirmed default (`Core.Infrastructure/Database/DatabaseOptions.cs:51`), and `UnitOfWork.BeginTransactionAsync` calls `Database.BeginTransactionAsync` directly with no execution strategy (`UnitOfWork.cs:28-31`). Against real Postgres/SqlServer this throws `InvalidOperationException: The configured execution strategy ... does not support user-initiated transactions`. The correct mechanism needs *no* explicit transaction at all — one `SaveChangesAsync` on one `DbContext` is already atomic.
3. **A naive "ValueOptionId-only" implementation of the D5 ruling silently loses data on every Select field whose options are edited after backfill.** `FieldOption` rows are a one-time positional snapshot from Step 1.2; nothing keeps them in sync with later edits to `CustomField.Options`. An unmatched label under a `ValueOptionId`-only policy becomes `ValueText = NULL, ValueOptionId = NULL` — byte-identical to a legitimately cleared field. This is real, ongoing, silent data loss in the new shape from day one, not a historical edge case.

None of this changes the plan's shape entirely, but it changes what's *inside* Step 1.3 materially — this step is genuinely closer in size to Step 1.2 than the one-liner suggests.

---

## 1. Confirmed hard constraints (not decisions — verified facts that bound every choice below)

### C1 — No explicit transaction, ever, for the dual-write

`EnableRetryOnFailure = true` (`Core.Infrastructure/Database/DatabaseOptions.cs:51`), applied via
`sqlOptions.EnableRetryOnFailure(...)`/`npgsqlOptions.EnableRetryOnFailure(...)`
(`DatabaseExtensions.cs:411-413,468-470`). `UnitOfWork.BeginTransactionAsync` calls
`_context.Database.BeginTransactionAsync(ct)` with **no** execution strategy
(`UnitOfWork.cs:28-31`) — only `ExecuteInTransactionAsync` goes through `CreateExecutionStrategy()`
(`UnitOfWork.cs:81-101,103-124`). Under a retrying strategy, EF Core throws on a bare
`BeginTransactionAsync`. This will not fail against SQLite/in-memory test providers (no retry
strategy configured) — it fails only against the real Postgres/SqlServer config used in this
project, i.e. in an integration test at best, production at worst.

**The dual-write must be exactly one `SaveChangesAsync` call on the handler's existing
`ICustomFieldsUnitOfWork`, touching both `CustomFieldValue` and `EntityFieldValue` DbSets on the
same tracked `DbContext`.** No `BeginTransactionAsync`/`CommitTransactionAsync` anywhere in this
step's code.

### C2 — AuditLog is not admissible evidence for the reconciliation check

`AuditableEntityInterceptor.SavingChangesAsync` awaits the audit write *before*
`base.SavingChangesAsync` (`Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:38-43`).
`AuditService.WriteLogAsync` opens its own DI scope, writes to a **separate** `IAuditDbContext`
(the Identity database), and swallows all failures in `catch (Exception ex)` — "Never let audit
logging crash the application" (`AuditService.cs:187-224`). A committed `AuditLog` row does not
guarantee the primary write committed (if the primary `SaveChanges` later fails/rolls back after the
audit write already succeeded in its own transaction), and a retried `SaveChanges` (which
`EnableRetryOnFailure` will do up to 3 times) can produce duplicate audit rows for one logical write.
**The reconciliation check must query `EntityFieldValues`/`FieldOptions` directly — never `AuditLog`
as a proxy for "did this write happen."**

### C3 — The tenant-scoped/global tie-break must be one shared helper, not two hand-written dictionaries

The existing tenant filter is `TenantId == null || TenantId == CurrentTenantId`
(`BaseDbContext.cs:324-327`), so a query can legitimately return both a global and a tenant-scoped
row for the same field. The existing handler already defends against this:

```csharp
var existingByFieldId = (await _values.GetByOwnerAsync(request.EntityTypeKey, ownerId, ct))
    .GroupBy(v => v.CustomFieldId)
    .ToDictionary(g => g.Key, g => g.OrderByDescending(v => v.TenantId.HasValue).First());
```
— `SaveEntityCustomFieldValuesCommandHandler.cs:103-113`, with an 11-line comment explaining exactly
why a bare `.ToDictionary(v => v.CustomFieldId)` throws `ArgumentException` the moment both rows
exist. A second, parallel lookup for `EntityFieldValue` written independently is very likely to
either (a) reproduce the bug the comment warns against (bare `ToDictionary` → unhandled exception →
500 on the exact global-definition scenario this module supports on purpose), or (b) use a
*different* tie-break than the first lookup, silently making the two tables disagree about which
row holds the value. **Extract the grouping/tie-break into one shared helper used by both lookups.**

### C4 — Do not copy Step 1.2's per-row DI-scope idiom into the live dual-write path

Step 1.2's `BackfillFieldDefinitionsCommandHandler` deliberately opens a fresh
`IServiceScopeFactory.CreateScope()` per source row — correct there, because it isolates failures
across a one-shot, low-volume, operator-triggered batch. **That idiom is wrong for the live
dual-write.** A fresh scope means a fresh `DbContext` means a *separate* transaction — which would
destroy the single-`SaveChangesAsync` atomicity that is Step 1.3's entire safety story (C1). The
live dual-write must use the SAME `DbContext`/`ICustomFieldsUnitOfWork` instance already injected
into the handler for the existing `CustomFieldValue` write.

### C5 — Real background-job cadence: monthly, 90-day retention, not nightly/30-day

`CustomFieldsSoftDeleteCleanupJob`'s class doc comment describes the *base class's default*
("3:00 AM daily, 30-day retention") — the *effective* configuration, which wins via
`public override string CronExpression => Options.CronExpression` (`SoftDeleteCleanupJob.cs:70`),
is bound from `BackgroundJobs:SoftDeleteCleanup` in `src/Host/API/appsettings.json:150-155`:
`"CronExpression": "0 3 1 * *"` (03:00 on the 1st of each month), `"RetentionDays": 90` — confirmed
directly by the controller. Any orphan-window or "runs nightly forever" framing in this step's
planning must use the real monthly/90-day figures.

### C6 — Rollback: bounded to `entity_field_values` only, never `field_versions`/`field_definitions`

`entity_field_values → field_versions` and `field_options → field_versions` are real DB-level
`ON DELETE CASCADE` FKs (`EntityFieldValueConfiguration.cs:39-43`, `FieldOptionConfiguration.cs:22-26`).
A rollback script that deletes `FieldVersion` or `FieldDefinition` rows silently cascades into
`EntityFieldValue`/`FieldOption` with no error and no row-count attribution. Because reads still
come from `CustomFieldValue` until Step 1.4 and the dual-write is purely additive, no committed
write exists *only* in `EntityFieldValue` — a bounded `DELETE FROM entity_field_values` is a safe,
lossless rollback at any point before Step 1.4 cutover, provided nothing else reads that table (must
be re-verified true at ship time). **Any rollback runbook must delete `entity_field_values` rows
only — never touch `field_versions`/`field_definitions`.**

---

## 2. Rulings

**D11 — `EntityFieldValue.ConcurrencyStamp` is NOT regenerated on dual-write update.**
The token stays inert during Step 1.3, exactly as it is today (confirmed: nothing anywhere
regenerates it on update; `BaseDbContext.HandleAuditableEntities` only touches audit/soft-delete
fields — `BaseDbContext.cs:393-431`). Regenerating it would give two concurrent saves of the same
owner record a real `DbUpdateConcurrencyException` on the loser — which, because both writes share
one `SaveChangesAsync` (C1), would ALSO roll back the `CustomFieldValue` half that would have
succeeded before this step, turning a currently-successful save into a 500 for every tenant with
concurrent editors. Step 1.3's contract is "the new table never drifts from the old one" —
introducing a concurrency semantic the old table doesn't have is itself drift. Concurrency control
belongs at Step 1.4 cutover, when `EntityFieldValue` actually becomes the source of truth. Add a
code comment at the assignment site stating this is deliberate, naming Step 1.4/1.6 as where it gets
armed, so a future reader doesn't "fix" it into an incident.

**D12 — For Select values, the dual-write writes BOTH `ValueText` and `ValueOptionId`.**
`ValueText` = the trimmed submitted label, always. `ValueOptionId` = the matching `FieldOption.Id`
when one exists (ordinal, case-sensitive match against that field's current `FieldOption` set — same
comparer the live write path already uses), `null` when it doesn't. This **overrides**
`EntityFieldValue`'s own doc comment ("Populated for a Select value instead of ValueText, per design
spec §1 decision D5" — `EntityFieldValue.cs:45`) and the "exactly one Value* column per row"
framing — a deliberate, disclosed deviation, scoped to the dual-write period only. Reasoning: the
unmatched-label case is confirmed **recurring, not historical** — `AssignScalar` re-parses the LIVE
`CustomField.Options` on every request (`SaveEntityCustomFieldValuesCommandHandler.cs:215-217`)
while `FieldOption` rows were minted once at Step 1.2's backfill with positional keys and nothing
keeps them in sync (D14 below). Under a `ValueOptionId`-only policy, every tenant who adds a Select
option after backfill starts silently losing those new values in the new shape from the moment this
ships — the exact opposite of "no interval where the new table is stale." The asymmetry that decides
this: choosing to write both now and narrowing later (once FieldOption sync exists) is trivial and
lossless; choosing `ValueOptionId`-only and discovering the loss later is not recoverable from
`EntityFieldValue` alone.

**D13 — `CreateCustomFieldCommandHandler` is in scope. It creates `FieldDefinition`+`FieldVersion`
(+`FieldOption` for Select) inline, in the same request, reusing the source `Guid` verbatim exactly
as Step 1.2's backfill does.** This is a hard blocker, not a nicety: without a twin,
`EntityFieldValue.FieldDefinitionId`/`FieldVersionId` (non-nullable FKs) make the dual-write either
throw on every field created after this step ships, or require silently skipping such fields — which
is precisely the drift Step 1.3 exists to prevent. The per-row creation logic already proven correct
in `BackfillFieldDefinitionsCommandHandler.BackfillOneDefinitionAsync` (Step 1.2, reviewed clean)
must be extracted into one shared service both the backfill handler and the create handler call —
not duplicated. Ship as its own independently revertible commit/task, landing *before* the
dual-write task, so it can be reverted in isolation if needed (reverting it later leaves
already-minted `FieldDefinition`/`FieldVersion` rows in place — harmless, just breaks the clean "all
definitions came from the one-shot backfill" invariant the backfill's own idempotency check assumed,
non-fatal).

**D14 — `UpdateCustomFieldCommandHandler`'s `Options` edits stay out of scope for Step 1.3.**
Editing a field's Options string does **not** touch `FieldOption` rows in this step — an accepted,
documented gap, safe only *because* D12 is chosen alongside it (no value is lost, just an expected,
growing `ValueOptionId` null rate for edited fields — see D15). Rejected alternative: mutating
`FieldOption` rows in place to track edits — this would violate `FieldVersion`'s documented immutable-
snapshot intent (`FieldVersion.cs:8-17`) and retroactively reinterpret already-captured historical
values, the specific harm `FieldVersion` exists to prevent. The architecturally correct fix (new
`FieldVersion` + `FieldOption` set per edit, bump `FieldDefinition.CurrentVersionNumber`) is real
future work, explicitly deferred by `FieldDefinitionStatus`'s own doc comment to "a later wave" — not
appropriate to build inside the step that already carries the highest live-traffic risk in the
sequence. `CustomField.Options` remains the live truth; `FieldOption` can be regenerated from it at
any point before Step 1.4 cutover if this gap needs closing later.

**D15 — Reconciliation check: row-count parity is a hard gate; `ValueOptionId` non-null rate is
measured and reported with a recorded baseline, not a fixed threshold.** Row-count parity must be
exact **against the filtered source set** (`CustomFieldValue` rows whose `CustomFieldId` resolves to
an existing `FieldDefinition` — not the raw table count, which will show a permanent expected
mismatch for values whose parent `CustomField` was soft-deleted-not-yet-purged and therefore was
never backfilled by Step 1.2, per D14 of the Step 1.2 analysis). The non-null rate **cannot** be a
100%-or-fail gate: under D12+D14, a non-zero, slowly growing null rate is architecturally expected
(any tenant who edits a Select field's options after backfill) — a fixed threshold would false-alarm
on the very first such edit and pressure someone into loosening the gate under time pressure, which
is how gates lose credibility. Record the measured rate at run time as the baseline for future
comparison instead. **The label round-trip leg must compare in C# with `StringComparer.Ordinal`, not
SQL string equality** — no `UseCollation`/`HasCollation` exists anywhere in the backend, so a
SQL-level comparison falls back to the database's default collation (case-insensitive on SQL
Server), silently accepting case-only mismatches the live write path's deliberate ordinal comparison
would reject (same collation trap already documented in the Step 1.2 analysis, H5).

**D16 — The historical value copy and the live dual-write ship as two different mechanisms in one
deploy, not one.** Live dual-write: tracked EF, one more entity added to the `SaveChangesAsync` that
already happens per request — correct and cheap (C1, C4). Historical one-shot copy: a *separate*
delivery path sized for real value volume (`definitions × host records`, confirmed **no quota exists
anywhere** on `CustomFieldValue` row count — `CustomFieldsFeatureProvider` caps only definition count
per tenant, `CreateCustomFieldCommandHandler.cs:79-90`, bypassed entirely when the limit is negative)
— this could be 2-3 orders of magnitude larger than Step 1.2's definitions-only workload, and
`AuditableEntityInterceptor`'s per-entity cross-database audit write (already identified as H1 in
Step 1.2's analysis) does not get cheaper by batching `SaveChanges` differently — it scales with
tracked-entity *count* regardless. **The design spec's "shipped as one atomic unit" language governs
ORDERING (no drift window between historical copy and dual-write going live), not mechanism** — both
can still land in the same deploy while using different delivery paths sized to their actual, very
different volume profiles. Do not copy Step 1.2's per-row-scope idiom into the historical copy either
without re-costing it against real value volume — batch it appropriately, sized in the plan against
whatever real counts D10 (still unmeasured, carried forward from Step 1.2) eventually surfaces.

**D17 — Fix the pre-existing unhandled 500 on concurrent-insert races, bundled into this step since
dual-write directly doubles its surface (a second unique index that can fire the same way —
`EntityFieldValueConfiguration.cs:72`).** There is currently no `try/catch` around
`SaveEntityCustomFieldValuesCommandHandler.cs:178`'s `SaveChangesAsync` — two concurrent first-time
saves both `INSERT`, the loser violates the unique index
(`CustomFieldValueConfiguration.cs:30-31`), and `GlobalExceptionMiddleware` maps the resulting
`DbUpdateException` to an opaque HTTP 500 with no error code (`GlobalExceptionMiddleware.cs:76-82`
has no arm for it). Fix: catch `DbUpdateException`, sniff for UNIQUE/duplicate/unique-constraint —
the exact pattern `CreateCustomFieldCommandHandler.cs:124-139` already uses — and return
`Error.Conflict`, **with whole-request-fails semantics** (the existing full-replace save is already
all-or-nothing by design — one loop, one `SaveChangesAsync` — so failing the whole request on a
genuine concurrent-edit collision is semantically honest: the client's view was stale and should
re-fetch). This matters specifically for Step 1.3's own post-deploy monitoring: without a distinct
error code, "two users saved the same record at once" (pre-existing, benign) is indistinguishable
from "the dual-write is broken" (the actual signal worth watching for), burning an on-call cycle on
the wrong problem.

---

## 3. New repository work required (not previously anticipated)

`IFieldVersionRepository`/`IFieldOptionRepository` are currently empty marker interfaces, each with a
doc comment explicitly justifying zero extra members — both assumptions break under Step 1.3:

- `IFieldVersionRepository` needs a bulk lookup: "get the current `FieldVersion` for this set of
  `FieldDefinitionId`s" — loaded **once per save request** (all definitions' versions in one round
  trip), not per-definition inside the existing per-field loop (which would turn one save request
  into N extra round trips).
- `IFieldOptionRepository` needs a bulk lookup: "get `FieldOption`s for this set of
  `FieldVersionId`s" — same one-round-trip-per-request shape. `FieldOption`'s only index is
  `(FieldVersionId, Key)` — `LabelEn` is unindexed (`FieldOptionConfiguration.cs`), so label matching
  must happen in-process against a bulk-loaded set, not as a per-label query.

Both interfaces' doc comments must be updated in the same pass — they currently assert the opposite
of what Step 1.3 needs, and a future reader trusting them would reach for the wrong pattern (N+1
per-field DB round trips inside the hot save-request loop).

---

## 4. What is *not* being claimed

- No claim that Step 1.2 is defective. Its own scope (definitions only, inert, one-shot) was correct
  for what it was; the hazards re-surfaced here (H1/H2/H9/H10) were explicitly flagged in that
  document as deferred-to-1.3, not missed.
- No claim about real production `CustomFieldValue` row counts, distinct tenant counts, or p99 Select
  option counts per field (D10, carried forward unresolved — this sandbox has no production database
  access). The historical-copy delivery mechanism in D16 is sized defensively, not against a measured
  number.
- No claim that `BackgroundJobs:Jobs` registry omission for `custom-fields-soft-delete-cleanup`
  (present for every sibling module, absent for CustomFields — `appsettings.json:160-281`) is
  understood. Whether this means "enabled at its own cron" or "not scheduled" was not resolved by the
  recon and does not block Step 1.3's own scope, but is worth a follow-up look before Step 1.3 makes
  any assumption about whether the cleanup job actually runs against this module at all.
- No code has been written. This document and its rulings gate the implementation plan that follows.
