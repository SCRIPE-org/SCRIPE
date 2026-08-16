# CustomFields Wave 1 Step 1.3 — Dual-Write Operator Runbook

Operator runbook for the live dual-write and its two ops endpoints. This is the first
runbook for this mechanism — read it before running `backfill-values` or acting on a
`reconcile-values` report in production.

## 1. What this covers

Wave 1 Step 1.3 added a live dual-write: every create/save of a custom field value now
also writes an `EntityFieldValue` row (the new shape) alongside the existing
`CustomFieldValue` row (the old shape, still the one reads come from). Alongside the
dual-write, two SuperAdmin-only ops endpoints were added under
`api/v1/custom-fields/ops`:

- `POST /api/v1/custom-fields/ops/backfill-values` — batched, idempotent, one-shot copy
  of historical `CustomFieldValue` rows into `EntityFieldValue`.
- `GET /api/v1/custom-fields/ops/reconcile-values` — read-only parity report comparing
  the two tables.

Both endpoints require `[AdminOnly]` + a SuperAdmin check re-verified inside the
handler, not just the permission attribute. For the full design rationale — why the
dual-write is one `SaveChangesAsync` with no explicit transaction, why the historical
copy is a separate batched mechanism instead of reusing the live path, why
`AuditLog` can't be used as reconciliation evidence, and every other ruling referenced
below — see
`reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md`. This
runbook does not repeat that reasoning, only the operational consequences of it.

## 2. Running the historical backfill

Run `backfill-values` during a low-traffic window.

**Why a low-traffic window, not "any time":** the backfill snapshots the set of
already-migrated `EntityFieldValue` ids once, at the start of its run. If a live save
races the backfill on the same not-yet-migrated row during that run, one of two things
happens, both benign but worth knowing about ahead of time:

- The live save loses the race on `SaveChangesAsync` and gets a `409` /
  `Error.Conflict` back (D17's conflict-handling logic) — the client's write is
  rejected and should retry; nothing is corrupted, but it's a spurious failure for
  that one request.
- The backfill's own batch loses the race instead — that row is recorded in the
  response's `Failures` list (with the source row's id, tenant, entity type, field id,
  and error message), and every *other* row in that same batch still succeeds and is
  counted in `ValuesCreated`. Batch-level, not row-level, isolation — see the handler's
  own doc comment for why (real value volume made per-row DI scopes too costly).

Low traffic minimizes how often either of those two outcomes happens; it does not
eliminate the possibility, and neither outcome should be treated as a bug when it does
happen.

**The backfill is idempotent by design** — re-running it is always safe. Each
`EntityFieldValue.Id` reuses its source `CustomFieldValue.Id` verbatim, and every run
starts by snapshotting which ids already exist on the target side, skipping them
(`ValuesSkippedAlreadyMigrated`). If a run reports any `ValuesFailed`, re-run the
command: rows that failed only because of a transient race or a since-fixed definition
gap (`ValuesSkippedNoDefinitionTwin` — re-run `backfill-definitions` first if that
count is high) will backfill cleanly on the next pass. Keep re-running until
`ValuesFailed` reaches 0 or stops decreasing between runs; a persistent non-decreasing
`ValuesFailed` count across repeated runs is the actual signal worth escalating, not a
single run reporting a handful of failures.

## 3. Confirming with reconciliation

After a backfill run (or periodically as a health check), call `reconcile-values` and
check `RowCountParity` in the response. `FilteredSourceValueCount` and
`TargetValueCount` should match when parity is `true`; when it's `false`, the same
response's `LabelRoundTripMismatchSourceIds` and `ValueOptionIdNonNullRate` fields give
more detail, but `RowCountParity` is the one hard pass/fail signal — everything else in
the report is measured and trended, not gated.

**Known limitation — read before re-running anything because of a `false` parity
result:** if a `CustomField` has been permanently deleted (past the soft-delete
retention window) since its values were migrated, `RowCountParity` will show `false`
even though nothing is actually broken. Deleting a `CustomField` does not yet
cascade-clean its `EntityFieldValue` twin — this is a known, already-tracked gap, not a
new incident, and not something `backfill-values` can fix (it's a deletion-cleanup gap,
not a missing-row gap). See the ledger/pre-plan analysis for the full write-up before
treating a `RowCountParity: false` result as "the dual-write is broken."

## 4. Rollback

If the dual-write needs to be rolled back, the **only** safe data operation is:

```sql
DELETE FROM entity_field_values;
```

This is safe and lossless at any point before Step 1.4 (the cutover where
`EntityFieldValue` becomes the read source) because nothing reads `entity_field_values`
today — it is purely additive. Re-verify that "nothing reads it yet" is still true at
the time of rollback, in case a later step already changed that.

**Never** delete `field_versions` or `field_definitions` as part of rolling this back.
Both tables are shared with Step 1.2's backfill, and both have real DB-level
`ON DELETE CASCADE` foreign keys into `entity_field_values` / `field_options` — deleting
either would silently cascade-destroy data with no error and no row-count attribution,
and would also break Step 1.2, which those tables belong to independently of this step.

Rolling back the dual-write **code** itself (reverting the deploy, with no data
operation at all) is always safe on its own — the `entity_field_values` table is simply
left stale until the next deploy, since nothing reads it yet.
