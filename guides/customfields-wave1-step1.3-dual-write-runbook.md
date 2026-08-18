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
check `RowSetParity` in the response (renamed from `RowCountParity` — it is a full
id-SET equality check between the filtered source rows and the target rows, not a
comparison of totals). `FilteredSourceValueCount` and `TargetValueCount` matching is a
*consequence* of a true `RowSetParity`, not by itself sufficient to conclude it — equal
totals with a symmetric miss (some source rows produced no target row, an equal number
of unrelated target rows matching no source row) correctly reports `false`. When it's
`false`, the same response's `LabelRoundTripMismatchSourceIds` and
`ValueOptionIdNonNullRate` fields give more detail, but `RowSetParity` is the one hard
pass/fail signal in this section's basic check — everything else here is measured and
trended, not gated. (This section covers reconciliation as a general post-backfill
health check. Before flipping a read-cutover flag specifically, use §5.3's fuller
checklist instead — it gates further fields this general check doesn't cover, including
`LabelRoundTripMismatches` as of this runbook's own R3 update; `ValueOptionIdNonNullRate`
stays a measured baseline everywhere, deliberately never gated, per ruling D15.)

**Known limitation — read before re-running anything because of a `false` parity
result:** if a `CustomField` has been permanently deleted (past the soft-delete
retention window) since its values were migrated, `RowSetParity` will show `false`
even though nothing is actually broken. Deleting a `CustomField` does not yet
cascade-clean its `EntityFieldValue` twin — this is a known, already-tracked gap, not a
new incident, and not something `backfill-values` can fix (it's a deletion-cleanup gap,
not a missing-row gap). See the ledger/pre-plan analysis for the full write-up before
treating a `RowSetParity: false` result as "the dual-write is broken."

**As of Wave 3.1, the scalar comparison behind `ScalarMismatches` covers all seven
value columns, not four.** Wave 3.1 added three columns to both dual-write tables —
`ValueDateOnly` (backing `Date`, now a true calendar date rather than a UTC
timestamp), `ValueTimeZoneId` (backing `DateTime`, paired with `ValueDate`), and
`ValueLongText` (backing `LongText`) — alongside the original four (`ValueText`,
`ValueNumber`, `ValueBoolean`, `ValueDate`). `ReconcileEntityFieldValuesQueryHandler`'s
`scalarsMatch` now compares all seven, per row, between `CustomFieldValue` and
`EntityFieldValue`. Before this wave, drift in any of the three new columns was
invisible to reconciliation — a `Clean` verdict could have hidden real drift in a
`Date`/`DateTime`/`LongText` field. **One expected, self-clearing case for `Date`
fields specifically:** Wave 3.1 shipped a one-shot, re-runnable data-move command that
migrates existing `Date` values from `ValueDate` into `ValueDateOnly`; it processes
`CustomFieldValue` and `EntityFieldValue` as two independent passes within one run. A
report pulled while that command is mid-run (or after a partial/failed run) can
legitimately show a transient `ScalarMismatches` count for `Date` fields — this is not
a new incident and clears once that run completes or is re-run. It is distinct from
the ordinary null/null "not yet migrated" case, which already reads as a match with no
special-casing.

**Wave 3.1 also added MultiSelect, which introduces two entirely new blocking
categories this report did not previously have anything to say about** — see §5.3
below for the full detail (`MultiSelectChildLabelMismatches` and
`MultiSelectChildTenantMismatches`). Neither is visible from this section's basic
`RowSetParity` check alone; both require reading the fuller `Verdict`/`BlockingReasons`
shape §5.3 describes.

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

## 5. Step 1.4 — Flipping the read-cutover flag

Wave 1 Step 1.4 is the cutover: `GetEntityCustomFieldValuesQueryHandler` and
`GetBulkEntityCustomFieldValuesQueryHandler` can now branch, per tenant per entity
type, to read `EntityFieldValue` (the new shape) instead of `CustomFieldValue` (the
old shape). Definitions still always come from `CustomField` — only the *value*
source branches. Nothing about this section changes anything in §1–4 above: the
dual-write keeps writing both shapes regardless of which one is being read.

For the full design rationale behind everything in this section — why a
per-entity-type flag instead of one global switch, why row-count parity alone
isn't sufficient before flipping a flag, why flag propagation isn't instant — see
`reports/SCRIPE_CustomFields_Wave1_Step1.4_ReadCutover_Pre_Plan_Analysis.md`
(rulings C8–C13, D20–D24). This runbook only repeats the operational consequences.

### 5.1 Two independent gates — both must be on

Cutting a tenant's entity-type reads over is gated by **two separate switches**,
checked in this order in the handler, and **both must be `true`** for the new shape
to actually be read:

1. **`CustomFields:Cutover:Enabled`** — an environment-wide, config-bound boolean
   (`CustomFieldsCutoverOptions.Enabled`, bound from that configuration key in
   `CustomFields.Infrastructure`'s `DependencyInjection.cs`). Defaults to `false`.
   This is a **deploy-time** switch: it's read via `IOptions<CustomFieldsCutoverOptions>`,
   which is resolved once per process, so changing this configuration value only
   takes effect on that instance's next restart/redeploy — it is *not* a live DB
   toggle and does not respond to config-reload alone unless the process also
   restarts.
2. **The per-tenant, per-entity-type flag** — `CustomFields.Cutover.{entityTypeKey}`
   (see `CustomFieldsCutoverFlags.FlagNameFor`), resolved through the normal
   `IFeatureChecker`/Entitlements tenant-feature mechanism. This one **is** a live
   DB toggle — no deploy needed to flip it for a given tenant (see §5.3).

**Why both exist, not just the per-tenant flag:** two of this codebase's three
`IFeatureChecker` implementations (`NoOpFeatureChecker`, `HttpFeatureChecker`) fail
**open** — they return `true` when Entitlements is unreachable or not deployed. If
the per-tenant flag were the only gate, an Entitlements outage would silently cut
over every entity type for every tenant with zero operator action. Gate 1 is
checked first specifically because it's synchronous and its only safe default is
`false`, independent of whatever `IFeatureChecker` would otherwise say. See
`CustomFieldsCutoverOptions`'s own doc comment for the full explanation.

**Operational reading of this:** flipping the per-tenant flag in §5.3 does nothing
by itself in any environment where an operator/deployer has not first turned on
`CustomFields:Cutover:Enabled` for that environment. Confirm gate 1 is already on
for the target environment before spending time on gate 2 — if reads aren't cutting
over and gate 2 looks correctly set, check gate 1 first.

### 5.2 Registering a new entity type's flag (code + deploy, one at a time)

Before any tenant can be cut over for a given entity type, that entity type's flag
name must be registered in `CustomFieldsFeatureProvider.GetFeatures()` — an
unregistered flag name resolves to `IsEnabledAsync == false` (the safe default;
`FeatureSeeder` only seeds names declared in code) **only when Entitlements is
deployed and reachable**. Under `NoOpFeatureChecker`/`HttpFeatureChecker` (§5.1's
own fail-open discussion), an unregistered name can resolve to `true` instead — so
this was never an unconditional guarantee on its own. As of the Step 1.4
final-review fix round, a code-level entity-type allow-list
(`IsEntityTypeRegisteredForCutover`, checked against every `IModuleFeatureProvider`
before the async `IFeatureChecker` call) now provides this guarantee
unconditionally, independent of Entitlements' health.

**Register entity types one at a time, never all of them in one shot** (D21). Each
new registration is its own code change and deploy; a single big-bang registration
of every entity type would ship every cutover path simultaneously with no way to
stage confidence in any one of them. Add one `FeatureDefinition` per entity type,
named via `CustomFieldsCutoverFlags.FlagNameFor(entityTypeKey)`, following the
existing `CustomFields.Cutover.communication.message-template` entry in that file as
the pattern to copy.

### 5.3 Pre-flight check — before flipping any entity type's flag for any tenant

Call `GET api/v1/custom-fields/ops/reconcile-values?entityTypeKey={key}&tenantId={tenantId}`
(the same endpoint from §3, now scoped to one entity type **and one tenant** — Tasks 6
and its own final-review fix round) and read the response's **`Verdict`** field. This
is the computed interpretation of the five conditions below — an operator no longer
eyeballs and combines them by hand:

- **`Verdict: "Clean"`** — every condition below passed, **for this scope only**. This
  proves the source and target row SETS matched exactly (not just in count) and every
  matched row agreed on scalars, labels, AND join keys (checked, not assumed — label
  round-trip became a gated condition as of this runbook's own R3 update, alongside the
  scalar and join-key checks that were already gated), for this one `entityTypeKey`/
  `tenantId` pair, at the moment of this call. It is **not** a system-wide green light
  for any other entity type or tenant, and it is **not by itself blanket authorization**
  to flip the flag — treat it as one satisfied pre-flight condition, not a replacement
  for the rest of this runbook's judgment (re-check close to the actual flip; confirm no
  write is mid-flight for this scope before you commit to the drop).
- **`Verdict: "Blocked"`** — at least one condition below failed. `BlockingReasons`
  lists every failing condition (not just the first one hit) in plain text. Do not
  proceed; see the remediation guidance below.
- **`Verdict: "NotAssessable"`** — the call wasn't scoped narrowly enough, or found
  nothing to reconcile, for one of three reasons:
  - the call omitted `entityTypeKey` or `tenantId` (an unscoped, all-tenants-and-all-
    entity-types aggregate proves nothing about any one tenant's readiness);
  - the scope contains zero source rows (an empty scope satisfies every condition below
    vacuously and would otherwise look identical to a genuinely clean one); or
  - `tenantId` doesn't match a single row in this scope even though other
    (global/inherited) rows do — a mistyped or nonexistent tenant id whose only "hits"
    are global rows would otherwise look non-empty and clean without proving anything
    about that tenant specifically.

  **This is not a failure of the tool** — re-issue the call with both `entityTypeKey`
  and `tenantId` set, against a scope that actually has data for that exact tenant,
  before drawing any conclusion. Never treat `NotAssessable` as safe to proceed on.

`Verdict` is computed from seven conditions (five through Step 2.5, plus two new
MultiSelect child-row conditions added in Wave 3.1) — listed here so an operator can
still see the reasoning, and so `BlockingReasons` (when `Blocked`) reads against
something concrete:

- `RowSetParity: true` (renamed from `RowCountParity`) — this is a full id-SET equality
  check between the filtered source rows and the target rows, not merely equal counts.
  Equal counts with disjoint ids (some source rows produced no target row, an equal
  number of unrelated target rows matching no source row) correctly reports `false`.
- `ScalarMismatches: 0` — as of Wave 3.1, compares all seven `Value*` scalar columns
  per row, not four (see §3's Wave 3.1 note above).
- `SourceValuesExcludedNoDefinitionTwin: 0`
- `JoinKeyMismatches: 0`
- `LabelRoundTripMismatches: 0` — gated as of this runbook's own R3 update (it used to
  be measured-only, alongside `ValueOptionIdNonNullRate`). **Known benign false-positive
  source:** reordering a Select field's option list can relabel a `FieldOption` row in
  place and register here with nothing actually broken — see §6's "second design point"
  write-up before assuming real drift from a non-zero count alone.
  `ValueOptionIdNonNullRate` is the one figure in this report that stays a measured
  baseline everywhere and is deliberately never gated — ruling D15, a non-zero and
  growing null rate is architecturally expected under D14 (Options edits are not tracked
  into `FieldOption` in this step). Do not "fix" that into a gate. **As of Wave 3.1,
  `MultiSelect` also carries `HasOptions: true` but never populates `ValueOptionId`, so
  every MultiSelect row with a non-blank value pulls this rate down further — expected,
  not a new incident, and still never gated.**
- `MultiSelectChildLabelMismatches: 0` — **new in Wave 3.1.** For each `MultiSelect`
  target row, its child `EntityFieldValueOption` rows (ordered by the *selection* order
  they were written in, not `FieldOption`'s own admin-authored order) are resolved to
  labels and compared, as an ordered sequence, against the labels parsed back out of the
  source row's `ValueText`. A missing child row, an extra one, or the same set of labels
  in a different order all register here — a set comparison would miss a pure reorder,
  which is exactly why this is sequence-based, not set-based.
- `MultiSelectChildTenantMismatches: 0` — **new in Wave 3.1.** Any `EntityFieldValueOption`
  child row whose `TenantId` differs from its parent `EntityFieldValue.TenantId`. This is
  a silent cross-tenant visibility bug if it ever fires for real (the app's own tenant
  filter finds its scope by reflecting on a property literally named `TenantId`, so a
  drifted child row is either invisible while its parent is visible, or the reverse).

**Always pass `tenantId`, not just `entityTypeKey`.** The flag you're about to flip is
per-tenant. Omitting either one now returns `Verdict: "NotAssessable"` rather than a
result you might mistake for real — the unscoped report is a global, all-tenants
statement, and a green result there never proved *this* tenant was clean (nor did a red
one necessarily implicate it). Scope the pre-flight to the exact tenant you're about to
flip.

**All seven, not just the original two.** `RowSetParity`/`ScalarMismatches` alone can
still show green for an entity type that is NOT safe to cut over:

- `SourceValuesExcludedNoDefinitionTwin` (non-zero) means some of this entity type's
  fields have no Published `FieldDefinition`/`FieldVersion` twin yet — those fields are
  silently excluded from `FilteredSourceValueCount`/`RowSetParity`'s comparison, but
  the live cutover read sources its definitions list from `CustomField` unconditionally,
  so a value for one of these excluded fields reads back as `null` under cutover even
  though the pre-flight check itself showed `RowSetParity: true`. Non-zero here means
  re-run the DEFINITION backfill (`backfill-definitions`, Wave 1 Step 1.2) for this
  scope before proceeding — this is a different backfill than §2's value backfill.
- `JoinKeyMismatches` (non-zero, with `JoinKeyMismatchSourceIds` listing the offending
  source rows) means a paired old-shape/new-shape row has a matching scalar value but a
  DRIFTED join key (`FieldDefinitionId`, `OwnerEntityId`, `EntityTypeKey`, or
  `TenantId`) — the live cutover read joins/filters on exactly these keys, so a drifted
  key means the row is either invisible to the cutover read (wrong tenant/entity-type)
  or matched to the wrong definition, even though its scalar payload alone looked fine.
- `LabelRoundTripMismatches` (non-zero, with `LabelRoundTripMismatchSourceIds` listing
  the offending source rows) means the resolved `FieldOption` label a Select value reads
  back as no longer matches the original source text, ordinal-compared. Step 1.5 Part B's
  whole purpose is dropping `CustomField.Options` — this is the evidence those options'
  text actually survived the move to `FieldOption`. **Check the reorder caveat above
  first** before treating a non-zero count here as real drift.
- `MultiSelectChildLabelMismatches` (non-zero, **new in Wave 3.1**) means a `MultiSelect`
  value's child `EntityFieldValueOption` rows have drifted from what its own `ValueText`
  says was selected — a lost selection, an extra one, or the same selections written back
  in the wrong order. Only reachable for `MultiSelect` fields; zero for every other type
  by construction. Re-run the value backfill for this scope if this is non-zero and the
  drift isn't explained by a known, deliberate data change.
- `MultiSelectChildTenantMismatches` (non-zero, **new in Wave 3.1**) means at least one
  `MultiSelect` value's child row carries a different `TenantId` than its own parent row —
  treat this the same way as any other tenant-isolation finding: as a real bug to
  investigate before cutover, not something to backfill past. It should not occur through
  any normal save path; if it does, stop and investigate the write path rather than
  re-running a backfill over it.

If `Verdict` is `Blocked` (or `NotAssessable` — see above), do not proceed. A `Blocked`
verdict driven by a non-zero `ScalarMismatches`/`SourceValuesExcludedNoDefinitionTwin`/
`JoinKeyMismatches` usually means the historical backfill (`backfill-values`, §2, or
`backfill-definitions` for the twin-count case above) hasn't been run for that scope, or
hasn't finished — re-run it and re-check before touching any flag. A `Blocked` verdict
driven by a non-zero `LabelRoundTripMismatches` instead may be the benign reorder case
above — check that first, then treat a genuine mismatch the same way (re-run the
relevant backfill and re-check) if it isn't.

**Diagnostic-precision note:** `JoinKeyMismatches` is computed by pairing rows scoped by
the SAME `entityTypeKey`/`tenantId` filter as the rest of the report — a target row
whose own `EntityTypeKey` or `TenantId` has drifted away from what you requested is
excluded from the pairing entirely (never examined), not counted as a join-key
mismatch. Drift like that still shows up as `RowSetParity: false`, just without the
precise `JoinKeyMismatchSourceIds` detail — if parity fails but `JoinKeyMismatches`
stays `0`, also run the reconcile call unscoped (no `entityTypeKey`/`tenantId`) to get
the full picture before concluding the drift is a straightforward missing-row case.

### 5.4 Flipping an already-registered flag live (per tenant)

Once an entity type's flag is registered (§5.2) and its pre-flight check is clean
(§5.3), flip it for one tenant at a time via the existing Entitlements
tenant-feature-override mechanism — no deploy required for this step:

`PUT api/v1/tenants/{tenantId}/features/{featureId}` with body
`{ "value": "true", "reason": "..." }`, handled by
`SetFeatureOverrideCommandHandler`. Both `{tenantId}` and `{featureId}` are the
platform's encrypted ids (use `GET api/v1/features?search=CustomFields.Cutover.` to
find the feature id for a given entity type's flag).

**The ≤30-minute fleet-wide propagation caveat:** `SetFeatureOverrideCommandHandler`
calls `_featureCache.InvalidateTenant(tenantId)` on the instance that handled the
toggle request, but `FeatureCache` wraps a plain in-process
`Microsoft.Extensions.Caching.Memory.IMemoryCache` — there is no distributed (e.g.
Redis) backing for it anywhere in this codebase. Other instances in a scaled-out
deployment keep serving their own already-cached value for that tenant until it
naturally expires (10 minutes sliding / **30 minutes absolute**,
`FeatureCache.cs:42-43`). A flag flip — in either direction — can take up to
~30 minutes to reach every instance. Do not expect (or escalate on) an instantly
fleet-wide-consistent result immediately after flipping the DB flag.

### 5.5 Rollback

Both rollback levers are always safe: the dual-write keeps writing both shapes
regardless of which one is being read, so no data operation is required at any
point in this section — only a flag flip.

- **Per tenant, per entity type:** flip that tenant's `CustomFields.Cutover.{key}`
  flag back to `false` the same way it was set in §5.4. Same ≤30-minute propagation
  caveat applies in reverse — do not expect every instance to stop reading the new
  shape for that tenant instantly.
- **Environment-wide emergency stop:** set `CustomFields:Cutover:Enabled = false`
  in that environment's configuration and restart/redeploy. This is the actual
  "kill everything now" lever — once it takes effect, it unconditionally stops the
  cutover for **every** tenant and **every** entity type in that environment on the
  next request, regardless of any individual tenant/entity-type flags still left
  `true` in the DB (gate 1 is checked first and short-circuits gate 2 entirely, per
  §5.1). Reserve this for an environment-wide incident — it is coarser than the
  per-tenant lever and affects tenants that were never a problem.

## 6. Wave 1 Step 1.5 Part A — Definition edits now dual-write too

Everything above covers **values** (`CustomFieldValue`/`EntityFieldValue`). Step 1.5
Part A extends the same dual-write discipline to **definitions**
(`CustomField`/`FieldDefinition`): editing a field's label, placeholder, sort order,
required flag, active flag, or Select options now mirrors into the
`FieldDefinition`/`FieldVersion`/`FieldOption` twin in the same `SaveChangesAsync`
call as the existing `CustomFieldsController` `PUT` (`UpdateCustomFieldCommandHandler`).
No new endpoint, no new flag — this is purely a write-path change, invisible to every
existing API caller. Reads still come entirely from the old shape; no definition
read cutover exists yet (deliberately out of scope — see the design ruling doc for
why: `FieldDefinition` has no representation of an edit until this step shipped,
so nothing could have safely read it before now).

**Unlike Steps 1.3/1.4, this dual-write has no flag and no kill switch.** It runs
unconditionally on every `CustomField` edit that has a twin — which, by this point
in the wave, is most active fields. If it ever needs to be disabled, the only lever
is reverting the deploy; there is no config toggle or per-tenant override the way
§5's read-cutover flag has. This code went through 2 real fix rounds during its own
review before landing correct (see below) and this range's new real-Postgres
integration coverage for it has never actually executed against a real database in
any session so far (Docker absent) — run it for real the first Docker-capable
session, treating that as a pre-deploy check for this specific handler, not only a
pre-Part-B one.

**One design point worth knowing if you ever touch this code**: editing a Select
field's options never deletes a `FieldOption` row. An option removed from the list
gets `Status = Deactivated`, not soft-deleted — if the same option text is added
back later, it reactivates in place (same `Id`) rather than minting a new row. This
was a genuine bug fixed across two review rounds during this step (an earlier
delete-then-reinsert approach threw a database error on every edit of a Select
field with options) — if you ever see `FieldOption.DeleteRange` reappear anywhere
in this module, that is very likely a regression of the exact bug this runbook is
warning about, not a legitimate cleanup path.

**A second design point, found during this step's own final review, not yet fully
closed**: the reconcile matches options by *position* (`opt-1`, `opt-2`, ...), not
by label. Reordering a Select field's option list (not growing or shrinking it —
just reordering the same labels) relabels each existing `FieldOption` row IN PLACE
rather than moving it — so any already-stored value's `ValueOptionId` (a real FK)
can end up pointing at a row that now holds a *different* label than the value was
originally saved against. The value itself is never wrong (the legacy shape and
`EntityFieldValue.ValueText` both still hold the correct text), but the
`reconcile-values` report's `LabelRoundTripMismatches` count can go non-zero purely
because of a reorder, with nothing actually broken. If you see a non-zero
`LabelRoundTripMismatches` count that doesn't correspond to any known data issue,
check whether the field's Select options were reordered recently before assuming
drift. Resolving this properly (so a reorder doesn't touch `ValueOptionId` at all)
is tracked as a prerequisite for Part B, not yet scheduled — see
`reports/SCRIPE_CustomFields_Wave1_Step1.5_Contract_Pre_Plan_Analysis.md`.

### 6.1 Two new one-shot ops commands (drop-readiness infrastructure)

Neither of these needs to be run under normal operation. Both exist to bring
existing `FieldDefinition` twins in a real environment up to date with a source of
drift this step's own dual-write doesn't retroactively fix — they matter before
Step 1.5's eventual Part B (the actual column-drop migration, not yet planned) can
safely proceed, per `reports/SCRIPE_CustomFields_Wave1_Step1.5_Contract_Pre_Plan_Analysis.md`.

- `POST /api/v1/custom-fields/ops/sweep-orphaned-twins` — soft-deletes any
  `FieldDefinition` twin whose source `CustomField` was deleted **before** Wave 1
  Step 1.4 shipped the delete-twin propagation fix (commit `d314cd3a`). Those
  twins have no other path to ever getting cleaned up — the retention-window
  purge job only acts on rows already marked deleted. Safe to run repeatedly;
  idempotent.
- `POST /api/v1/custom-fields/ops/repair-twins` — re-syncs every **existing**,
  non-deleted `FieldDefinition` twin's Label/Placeholder/SortOrder/IsRequired/
  IsActive/Options against its current live `CustomField`, for any twin created
  or last touched before this step's dual-write existed. Batched (500 rows per
  DB transaction, matching the same pattern as `backfill-values`), safe to
  re-run. Each batch's `SaveChangesAsync` failures are reported per-row without
  aborting the run — but the read-and-reconcile step that builds each batch runs
  outside that guard, so an unexpected exception there (not seen in practice;
  the schema makes the known failure modes structurally unreachable) would abort
  the whole request. Re-running is always safe either way.

**Run order and timing.** `repair-twins` reads every live twin once up front and
writes it back in batches later — if a `CustomField` is deleted or edited by an
admin during that window, the batch write can revert the twin to its earlier
state, including un-deleting it if the source was deleted mid-run. Two mitigations,
both free:
- Run `repair-twins` during a maintenance window or low-traffic period, same as
  any other batched backfill in this module.
- Run `sweep-orphaned-twins` **after** `repair-twins` in the same operator
  session, not before — this makes the rare resurrection case self-correcting:
  any twin `repair-twins` accidentally un-deleted (because its source was
  deleted mid-run) is exactly the population `sweep-orphaned-twins` cleans up
  next.

Both are `SuperAdmin`-only, `PlatformOnly` permissions, same authorization model
as every other ops endpoint in this file.
