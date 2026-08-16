# SCRIPE CustomFields Wave 1 Step 1.4 — Cutover Reads Per Entity Type Behind a Flag — Pre-Plan Analysis

**Status:** Ruling document. Governs the Step 1.4 implementation plan the same way
`SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md` governed Step 1.3.

**Predecessor state (verified in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`):** Steps 1.1
(expand), 1.2 (definition backfill), 1.3 (historical value backfill + live dual-write) are
complete and verified. As of Step 1.3, every live create/save of a custom field or its values
writes to BOTH the old shape (`CustomField`/`CustomFieldValue`) and the new blueprint shape
(`FieldDefinition`/`FieldVersion`/`FieldOption`/`EntityFieldValue`), in one `SaveChangesAsync`
call. **All reads still come from the old shape exclusively.** Step 1.4 is the first point any
read is served from the new shape, live, gated by a flag so it can roll out per entity type
rather than flipping globally.

Research for this document was gathered via two independent subagent investigations (roadmap/
scope research, and CustomFields-read-path/flag-mechanism research) on 2026-08-16, each with
file:line citations verified directly against `SCRIPE-Backend/src`. Findings are folded into the
rulings below; raw agent transcripts are not preserved as separate artifacts (per this project's
own precedent — the ruling document, not the research transcript, is the durable record).

---

## 1. Scope Decision (the first and most consequential ruling)

**D18 — Step 1.4 cuts over VALUE reads only, not definition-admin reads.**

Two independent read surfaces exist today:
- **Value reads** (`CustomFieldValuesController` → `GetEntityCustomFieldValuesQueryHandler` /
  `GetBulkEntityCustomFieldValuesQueryHandler`) — read `CustomFieldValue` scalars for a given
  owner record, per entity type.
- **Definition-admin reads** (`CustomFieldsController` → `GetCustomFieldByIdQueryHandler` /
  `GetCustomFieldsQueryHandler`) — read `CustomField` rows (label, placeholder, options, sort
  order, active flag) for the admin UI that manages field definitions.

Definition-admin reads cannot safely cut over yet: `UpdateCustomFieldCommandHandler.cs:38-91`
edits `LabelEn/LabelAr/PlaceholderEn/PlaceholderAr/IsRequired/Options/SortOrder/IsActive` on
`CustomField`, and **none of these propagate to `FieldDefinition`/`FieldVersion`** — confirmed by
direct read, the handler has no `IFieldDefinitionRepository`/`IFieldVersionRepository`/
`IFieldOptionRepository` dependency at all. `FieldDefinition` has no `IsActive` concept (only
`Status: Draft/Published/Deprecated/Archived`), and `FieldDefinitionBundleBuilder.Build()` stamps
`Status = Published` once at creation with nothing ever transitioning it afterward. A field
deactivated via Update has no representation of that fact anywhere in the new schema — reading
definitions from the new shape today would silently un-deactivate every edited field. This is a
separate, real gap; closing it is out of scope for Step 1.4 and not currently scheduled (tracked
below as a new deferred item, not invented by this document — it follows directly from D14's
already-known "Options edits don't sync" finding, generalized to the rest of the row).

Value reads are safe to cut over because of **D19** below.

**D19 — the value SCALAR is safe to cut over without resolving through `FieldOption`, because of
Step 1.3's own D12 ruling.** D12 (Step 1.3) requires every dual-write to set `EntityFieldValue
.ValueText` to the same value as `CustomFieldValue.ValueText` for every value type, INCLUDING
Select (where `ValueText` holds the raw label, independent of whether `ValueOptionId` resolved).
This means `EntityFieldValue.ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate` already mirror
`CustomFieldValue`'s columns byte-for-byte for every value written since Step 1.3 shipped — a
value-scalar read cutover can source directly from `EntityFieldValue` without ever touching
`FieldOption`, and is therefore immune to D14's "Options edit doesn't sync to `FieldOption`" gap.

**What does NOT cut over in Step 1.4, and must keep reading the old shape:** the Select field's
**options list** (the array of legal choices shown in a dropdown) continues to source from
`CustomField.Options` (parsed via `CustomFieldOptionsParser`), not `FieldOption`, because
`FieldOption` rows go stale the instant a field's Options string is edited post-creation (D14) and
nothing re-syncs them. Mixing "value scalar from new shape, options list from old shape" in the
same response is intentional and safe — see Task decomposition sketch, §5.

---

## 2. Hard Constraints (continuing C1–C6 from Step 1.3)

**C7 — `IEntityFieldValueRepository` has no bulk multi-owner read method today.**
`Domain/Interfaces/IEntityFieldValueRepository.cs:11-37` and its implementation
`EntityFieldValueRepository.cs:13-32` only expose a single-owner `GetByOwnerAsync`.
`ICustomFieldValueRepository` (the old-shape sibling) has both `GetByOwnerAsync` and
`GetByOwnersAsync` (bulk). **The bulk cutover (`GetBulkEntityCustomFieldValuesQueryHandler`)
cannot ship until a `GetByOwnersAsync`-equivalent bulk method is added to
`IEntityFieldValueRepository`.** This is a new task, not an oversight to route around — same
pattern as Step 1.3 itself needing to add bulk methods to `IFieldVersionRepository`/
`IFieldOptionRepository` before it could ship.

**C8 — `IFeatureChecker` has no entity-type axis; per-entity-type gating is achieved by
convention (composed flag names), not by the interface's own shape.**
`Core/Core.Application/Abstractions/IFeatureChecker.cs:13-41` is keyed strictly by
`(tenantId, featureName)`. A per-entity-type cutover flag must be a distinct `featureName` string
per entity type (e.g. `CustomFields.Cutover.{entityTypeKey}`), not a parameter the interface
natively supports.

**C9 — every flag name must be registered in code (via `IModuleFeatureProvider`) before it can be
enabled for any tenant; this requires a deploy.** `FeatureSeeder.SeedAsync` only seeds names
declared in code (`CustomFieldsFeatureProvider.cs` today declares exactly 3 features, none
entity-type-scoped); an unregistered name resolves to `null` → `IsEnabledAsync` returns `false`
(safe default — stays on old shape). **Do not attempt to register 55 per-entity-type flags in one
shot.** See D21 for the rollout-order ruling this drives.

**C10 — `IRequireFeature`/`FeatureCheckBehavior` is the wrong mechanism for this flag; it is a
hard all-or-nothing deny gate, not a data-source switch.** `FeatureCheckBehavior.cs:84-108`
returns `Error.Forbidden` and blocks the whole request when a feature is off — appropriate for
"is CustomFields enabled for this tenant at all," wrong for "which storage should serve this
read." The cutover flag must be checked via a direct `_featureChecker.IsEnabledAsync(...)` call
inside the query handler, branching to old-shape or new-shape read logic — the same in-handler
pattern `CreateCustomFieldCommandHandler.cs:94` already uses for its quota check. The existing
`"CustomFields.Enabled"` `IRequireFeature` gate on both query handlers is unrelated and stays
exactly as-is (it still governs whether CustomFields is available at all).

**C11 — flag propagation after a flip is NOT instantaneous fleet-wide.** `FeatureCache.cs:20-102`
wraps a plain in-process `Microsoft.Extensions.Caching.Memory.IMemoryCache` — no distributed
backing (no Redis) anywhere in this codebase for this cache. `SetFeatureOverrideCommandHandler`
calls `_featureCache.InvalidateTenant(tenantId)` on the instance that handled the toggle request,
but other instances in a scaled-out deployment keep serving their own cached value until natural
expiry (10 min sliding / **30 min absolute**, `FeatureCache.cs:42-43`). **A cutover rollback (flip
the flag back to old-shape) can take up to ~30 minutes to reach every instance.** This must be
stated explicitly in the Step 1.4 rollback runbook — "flip the flag" is not an instant kill switch
the way code-level `git revert` is.

**C12 — no existing shadow-read/diff infrastructure exists to validate a read cutover.**
`ReconcileEntityFieldValuesQueryHandler` (Step 1.3) only validates row-count parity and, for
Select fields specifically, label round-trip — it never compares Text/Number/Boolean/Date scalar
values for equality, and never touches the actual response DTOs
(`EntityCustomFieldValueResponse`/bulk equivalent) a read cutover would change. **A new,
purpose-built shadow-read-and-diff check is required for Step 1.4's own verification** — it
cannot reuse Step 1.3's reconciliation query as-is. See D23.

**C13 — whether the historical backfill (`backfill-values`) has ever actually been run against
real data is UNDETERMINED, not merely unmeasured.** No evidence found (in the ledger, the runbook,
or any workspace artifact) that Task 6's backfill command has executed against any real
environment since it shipped in Step 1.3. `EntityFieldValue` must be assumed populated ONLY by
live dual-write traffic since Step 1.3's deploy date, for any tenant/entity-type/field created or
edited before that date. **Cutting a read over for a field whose value predates Step 1.3, without
first confirming the backfill has run for that scope, will silently return "no value" for a field
that has a real value in the old shape** — a correctness regression, not a missing-data edge case.
This drives D22's mandatory pre-flight check.

---

## 3. Design Rulings (continuing D11–D17 from Step 1.3; D18–D19 already stated above)

**D20 — the delete/purge propagation gap (already flagged in the Step 1.3 ledger as a Step 1.4
blocker) must be resolved as a PREREQUISITE task within this step's own scope, not deferred
further.** `DeleteCustomFieldCommandHandler.cs:36-67` soft-deletes `CustomField` only;
`FieldDefinition` has no FK back to `CustomField`, so the twin (and its `FieldVersion`/
`EntityFieldValue`/`FieldOption` rows) is never soft-deleted and the 90-day cleanup job never
purges it. For Step 1.3 (write-only, nothing reads the new shape) this was a reconciliation-report
cosmetic issue. **For Step 1.4 it becomes a real data-exposure risk**: a value for a field the
tenant deleted (and which the old shape has already purged past the retention window) would still
be readable from the new shape if the cutover flag is on for that entity type. Fix direction:
extend `DeleteCustomFieldCommandHandler` to soft-delete the `FieldDefinition` twin at the same
time as the `CustomField` (letting the existing `FieldVersion → EntityFieldValue` cascade handle
the rest once the cleanup job purges it) — this is the real fix, not a read-side workaround.

**D21 — Step 1.4's flag rollout starts with a small, explicit, named set of entity types (a
canary), not all 55 registered types at once.** Driven directly by C9 (each new flag name is a
deploy) and C13 (per-scope backfill-completeness is unconfirmed) — a big-bang all-55-types flag
registration would deploy 55 untested cutover paths simultaneously with no way to stage
confidence. The Step 1.4 plan must name its canary entity type(s) explicitly (a low-traffic,
low-consequence entity type is the right first candidate — this is a plan-authoring decision, not
resolved by this document) and document the process for registering additional entity types'
flags in later, smaller batches after the canary proves out.

**D22 — before any per-entity-type flag can be safely turned on, a pre-flight check must confirm
that entity type's rows are actually backfilled (or backfill-eligible with zero drift) in the new
shape.** Directly required by C13. The pre-flight can reuse Step 1.3's
`ReconcileEntityFieldValuesQueryHandler`'s existing `RowCountParity`/`FilteredSourceValueCount`
output (already scoped correctly per Step 1.3's own D15 filtering) as a necessary-but-not
sufficient gate — necessary because a parity failure means real drift for at least some rows in
that entity type; not sufficient because C12 already established that row-count parity alone does
not prove scalar-value correctness. Both this pre-flight AND D23's new shadow-read-diff check are
needed before flipping a flag for a given entity type, not either alone.

**D23 — Step 1.4 needs a new shadow-read-and-diff validation mechanism distinct from Step 1.3's
reconciliation query.** Per C12, must construct the OLD-shape response and the NEW-shape response
for the same `(entityTypeKey, ownerId)` sample and diff them field-by-field — covering scalar
equality for all 5 value types (not just Select), and covering whatever the cutover's Options-list
source ends up being (old shape, per D18/D19). Must be scoped per-entity-type and either sampled
or paginated from the start — do not inherit the "materialize entire tables" shape the final
whole-branch review already flagged as a capacity risk on Step 1.3's reconciliation query.

**D24 — the value-source branch happens inside the query handler, per-request, not as a one-time
startup decision.** Because the flag is DB-backed and can (subject to C11's ≤30-minute cache
caveat) change without a deploy, `GetEntityCustomFieldValuesQueryHandler`/
`GetBulkEntityCustomFieldValuesQueryHandler` must call `IFeatureChecker.IsEnabledAsync(tenantId,
$"CustomFields.Cutover.{entityTypeKey}")` fresh on every request (not cache the decision
per-process beyond what `FeatureCache` itself already does) and branch to either the existing
old-shape read path or a new new-shape read path accordingly. Both code paths must produce an
identical `EntityCustomFieldValueResponse`/bulk-equivalent shape — the whole point of this cutover
is that nothing visible to the frontend changes.

---

## 4. What Step 1.4 does NOT need to solve (explicitly out of scope, so the plan doesn't scope-creep)

- Definition-admin reads (D18) — deferred, tracked as a new gap, not this step's problem.
- The percentage/canary rollout scaffolding partially present in Entitlements
  (`RolloutStrategy.Staged`/`CanaryPercentage`) — confirmed non-functional (no code reads
  `CanaryPercentage`, no code advances a `Rolling` version), and it is Edition-versioning
  infrastructure, not a general-purpose feature-flag canary mechanism. Do not attempt to reuse or
  wire it up; D21's "named entity-type canary" is a simpler, sufficient substitute that fits this
  step's actual need.
- Dropping old-shape columns/tables — that is Step 1.5's job (Contract phase), not 1.4's. Step 1.4
  must leave the old shape fully intact and fully correct throughout, since the flag can be
  flipped back at any point per-entity-type.
- New user-visible behavior or UI changes — per the roadmap research, Wave 1 (all of it, including
  1.4) is deliberately invisible to the frontend; Wave 2/3 are where visible change begins. Step
  1.4's success criterion is "identical responses, different storage," not new capability.

---

## 5. Task Decomposition Sketch (for the implementation plan — not itself the plan)

This is a sketch to seed `writing-plans`, not a committed task list. Rough shape, subject to
revision when the actual plan is authored:

1. Prerequisite: extend `DeleteCustomFieldCommandHandler` to soft-delete the `FieldDefinition`
   twin (D20) — closes the delete/purge gap before any read can trust the new shape.
2. Add `IEntityFieldValueRepository.GetByOwnersAsync` bulk method (C7) — unblocks the bulk-read
   cutover.
3. Register the canary entity type's cutover feature flag(s) (`CustomFieldsFeatureProvider`, D21,
   C9) — code + deploy, but only for the named canary type(s), not all 55.
4. Implement the branch in `GetEntityCustomFieldValuesQueryHandler` (D24, D18/D19) — single-owner
   value-scalar cutover, options list stays old-shape.
5. Implement the branch in `GetBulkEntityCustomFieldValuesQueryHandler` (same ruling, bulk
   variant, depends on Task 2).
6. Build the pre-flight check (D22) — likely a new ops endpoint or an extension of the existing
   reconcile-values report, scoped per-entity-type, gating whether a flag is safe to flip.
7. Build the shadow-read-and-diff validation mechanism (D23, C12) — new, not a reuse of Step 1.3's
   reconciliation query.
8. Tests: unit coverage for the branch logic in both query handlers (old-shape path unchanged,
   new-shape path produces identical DTOs, flag-off default-safe behavior), plus real-Postgres
   integration coverage for the bulk repository method.
9. Operator runbook update: extend (or supersede) `guides/customfields-wave1-step1.3-dual-write-
   runbook.md` with the flag-flip procedure, the ≤30-minute propagation caveat (C11), and the
   pre-flight-before-flip requirement (D22) — the existing runbook explicitly anticipates needing
   this once Step 1.4 ships.
10. Ledger/design-spec closure (doc-only), matching every prior step's own final task.

The actual plan (via `writing-plans`) will right-size these into concrete tasks with exact
file:line targets, test code, and commit boundaries — this sketch exists only so the plan-writing
pass starts from a scoped, already-vetted shape rather than from the one-line design-doc
description.

---

## 6. Open items this document does NOT resolve (deliberately, for the plan-writing pass or the
human to decide)

- **Which entity type is the actual canary** (D21 names the *pattern*, not the *type*) — a
  product/risk judgment call, not something derivable from source alone.
- **Real production/staging row counts** (D10, carried unresolved since Step 1.2) and **whether
  `backfill-values` has ever actually run** (C13) — both require operational access this sandbox
  does not have. The plan must not assume either is resolved; D22's pre-flight check is the
  runtime safeguard for exactly this uncertainty.
