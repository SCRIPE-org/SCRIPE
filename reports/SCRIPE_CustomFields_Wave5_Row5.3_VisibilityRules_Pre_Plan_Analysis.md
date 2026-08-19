# SCRIPE CustomFields — Wave 5 Row 5.3 (Visibility Rules) Pre-Plan Analysis

**Date:** 2026-08-19
**Authority:** `AGENTS.md`, `CLAUDE.md`, the current SCRIPE master blueprint stack.
**Predecessors:** `SCRIPE_CustomFields_Wave5_AdminSurfaces_Pre_Plan_Analysis.md` (row scoping, R1),
`SCRIPE_CustomFields_FLS_Tier1_Pre_Plan_Analysis.md` (Tier 1, shipped),
`SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` (P-1, P-7).
**Status:** Pre-plan. No code written against this yet.

---

## 0. What the user decided, and what follows from it

Row 5.3 was previously parked behind an unspecified rule DSL. Two product decisions now fix its
shape. Both were asked as plain either/or questions with the trade-offs stated, and both were
answered with the recommended option.

| Id | Decision | Consequence |
|---|---|---|
| **PD-7** | A field hidden by a rule keeps its stored value. A save never clears it. | Rules can never destroy data. Wiping, if ever wanted, becomes an explicit per-rule option later — the reverse is impossible. |
| **PD-8** | A rule's condition may reference **only other custom fields on the same record**. | Ships in this wave, touches no other module, and P-1 never engages. Built-in properties are deferred, named, and the payload is versioned so they can be added without rewriting existing rules. |

Carried forward from the Tier 1 decisions, unchanged: **a required field cannot be hidden**, and
**per-caller hiding is field-level security, not a visibility rule.**

---

## 1. The P-1 correction, stated precisely

The Tier 1 pre-plan (`:30-34`) records that the row 5.3 research costed real hiding as **BLOCKED on
P-1**, and that the costing "is right for *rule-driven, record-dependent* hiding". That inherited
claim is **imprecise, and row 5.3 is not blocked by it.**

The costing's stated reason is *"P-1 is expensive because the answer varies per record."* But
per-record-ness is not what makes P-1 expensive. P-1 (`Programme_State:49-63`) requires **inventing
cross-module per-record read authorization in six modules that have none**, "stricter than anything
this product enforces on any read path today". Its cost is the missing capability, not the shape of
the answer.

A `Context` rule under PD-8 asks a different question: *given this record's own custom-field values,
is this field visible?* That is not an authorization decision, involves no other module, and reads
nothing the handler has not already loaded. **P-1 does not bind.**

What P-1 *would* bind on is an operand reaching outside the record — a different record, or a
built-in property requiring a new per-entity-type property reader across ~14 modules. PD-8 excludes
both. **Operand scope is therefore the load-bearing constraint of this wave, and it is what keeps
P-1 out.** If a later wave widens operands, this analysis must be redone.

P-7 (no integration test can prove authorization here) binds exactly as it did for Tier 1: every
guard lands in a handler, never in middleware.

---

## 2. Numbered rulings

### R1 — Only `Context` rules are built; `Permission` and `Role` are refused at creation

`FieldVisibilityRuleType` (`FieldVisibilityRuleType.cs`) has three members: `Permission = 0`,
`Role = 1`, `Context = 2`. The first two are **caller-driven** — precisely the question Tier 1's
field-level security already answers, on every surface, with mutation-tested guards.

Implementing them here would stand up a second, competing mechanism for one question, with two
places to misconfigure and no defined precedence between them. They are therefore **refused at rule
creation** with an error naming field-level security as the correct tool.

The enum members stay. Removing them would need a migration for zero benefit, and refusing at the
command boundary is self-documenting and reversible. `Context` is the only member this wave
implements.

### R2 — Rules hang off `FieldVersion`, and that is reachable from the live definition table

This was checked first because a wrong answer here invalidates the whole design.

- `FieldVisibilityRule.FieldVersionId` FKs to `FieldVersion` (`FieldVisibilityRule.cs:25-26`,
  `FieldVisibilityRuleConfiguration.cs:20-25`).
- `FieldVersion` is a child of `FieldDefinition`, **not** of `CustomField` (`FieldVersion.cs:25-26`).
- `CustomField` is still the **live** definition table (`CustomField.cs:7-15`, and
  `FieldDefinition.cs:11-16`: "created alongside the existing CustomField table").

The bridge is verified in `FieldDefinitionBundleBuilder.Build`: **`FieldDefinition.Id = source.Id`**
— the FieldDefinition reuses the CustomField's Guid verbatim, by rulings D2/D13 ("reuse the source
Guid verbatim — zero new columns, free idempotency key"). `FieldVersion.Id`, by contrast, is a fresh
`Guid.NewGuid()`.

**So a `CustomField` reaches its rules as `FieldVisibilityRule → FieldVersion.FieldDefinitionId ==
CustomField.Id`.** One joined query, keyed on ids the callers already hold. No new column, no
migration, and the read handlers never need to load `FieldVersion` at all.

Two supporting facts, both verified:

- The version is **stable for a field's lifetime**. `UpdateCustomFieldCommandHandler:235` selects
  `v.Status == FieldVersionStatus.Published` and mutates in place; it does not mint a version 2. So a
  rule attached today survives ordinary edits.
- `FieldVisibilityRuleConfiguration.cs:28` already indexes **`(FieldVersionId, Priority)`** — the
  exact lookup this wave performs. The schema was built for this.

### R2a — A field with no `FieldVersion` twin cannot have rules, and rule creation must say so

The twin gap is worse than "tolerated", and this was checked because R2 depends on it.

Only two paths ever create `FieldVersion` rows: `CreateCustomFieldCommandHandler` (unconditional for
every new field, same `SaveChangesAsync` as the CustomField) and the manual super-admin
`BackfillFieldDefinitionsCommand`. **Nothing self-heals a missing twin** — `UpdateCustomFieldCommandHandler`
never creates one, and `RepairFieldDefinitionTwinsCommandHandler` explicitly does *not*, counting them
as `skippedNoTwin` (`:265-274`). So any field created before Wave 1 Step 1.3 shipped has a twin only
if an operator ran the backfill in that environment — a data question code cannot answer.

Every existing consumer treats a missing version as *skip*. Inheriting that silently here would mean a
rule row that exists but never fires: **a visibility rule that appears configured and enforces
nothing.** For a feature whose whole purpose is hiding, silent non-enforcement is the worst failure
mode available.

**Therefore rule creation is refused for a field with no Published `FieldVersion`**, with an error
naming the backfill command as the remedy. Loud and actionable, rather than a rule that quietly does
nothing. Minting a twin on demand inside the rule command was rejected: it buries a schema-repair side
effect in an unrelated write.

### R2b — Rules outlive their field, and must be filtered on read

Deleting a `CustomField` soft-deletes the CustomField and its `FieldDefinition` twin, but **not** the
`FieldVersion` rows. The FK cascade is `FieldVersion → FieldVisibilityRule`, so the rules stay live and
reachable after the field they describe is gone.

Two consequences, both handled rather than assumed:

1. Every rule query filters `IsDeleted` explicitly **and** joins through to a non-deleted
   `FieldDefinition`, so an orphaned rule cannot hide anything. (Explicit because this codebase has no
   global soft-delete query filter — Oracle limitation.)
2. A rule whose **operand** field was deleted evaluates as *operand absent*, which under R3's
   stored-value fallback is a null — never as a match. Documented on the evaluator, because the
   alternative (treating a missing operand as a match) would make deleting a field silently hide a
   different one.

**Correction to an earlier reading: the orphan window is bounded, not permanent.** `SoftDeleteCleanupJob`
hard-deletes soft-deleted rows past a retention cutoff (`:166-169`, `RetentionDays = 30` default), and
that hard delete *does* cascade `FieldDefinition → FieldVersion → FieldVisibilityRule`. So rules survive
a field's deletion for roughly the retention window and then vanish with the version. **No orphan sweep
is needed** — filtering through live definitions during the window is sufficient, which is what point 1
above does.

### R2c — Rule reads must be tenant-scoped; do NOT copy the module's version-read pattern

This is the single most dangerous thing to copy in this area, and it would have looked correct.

`FieldVersionRepository:20` uses `AsNoTrackingIgnoreFilters()`, which per `Repository.cs:186-189` is
`IgnoreQueryFilters().Where(e => !e.IsDeleted).AsNoTracking()` — it filters `IsDeleted` and **discards
the tenant filter**. That is defensible for version reads, whose callers already know which tenant's
definition ids they hold. It is **not** defensible for rules.

`FieldVisibilityRule.TenantId` is nullable and denormalized (`:21-22`), and a global `CustomField`
(`TenantId == null`) has a global `FieldDefinition`/`FieldVersion`. So a rule authored by tenant A
against a *global* field's version, loaded by a repository that copied the module's only precedent for
version-keyed reads, **would be applied to tenant B** — a cross-tenant enforcement leak, in a feature
whose entire job is deciding what is shown.

**Therefore the rule repository does not use `AsNoTrackingIgnoreFilters`.** It scopes explicitly to
`TenantId == null || TenantId == <current tenant>`, the same shape `BaseDbContext`'s own tenant filter
applies and the same admission rule `existingByFieldId`'s tie-break assumes (`:202-204`). This gets a
named test with a foreign-tenant rule, because the failure is invisible in any single-tenant test.

### R2d — "Which version's rules apply" is answered as CURRENTLY PUBLISHED, deliberately

There are two established and *contradictory* readings in this module, and picking silently would be a
bug the first time a second version exists:

- The save handler resolves *currently Published, highest `VersionNumber`* (`:183-187`).
- `ReconcileEntityFieldValuesQueryHandler`'s class doc states the opposite for interpreting a stored
  value: use the `FieldVersionId` stamped on the row, "not whichever version currently happens to be
  Published."

**Rules follow the save handler: currently Published.** Rules are *configuration*, not historical data.
An administrator who edits a rule expects it to govern now — pinning rule evaluation to whichever
version a value happened to be written under would mean editing a rule has no effect on existing
records, which is the opposite of what a visibility rule is for. The stamped-version reading is correct
for its own purpose (interpreting what a stored value *meant*) and wrong for this one.

Recorded because the two diverge the instant a second version exists, and the schema is built for that
(`FieldVersionConfiguration.cs:33` is unique on `(FieldDefinitionId, VersionNumber)`).

### R3 — Evaluate against the POST-MERGE value set, in a pre-pass

A rule for field B reads field A. On save, the same request may change A. Which state decides B's
visibility is the hardest correctness question in the wave, and getting it wrong loses data.

Worked, in both directions:

- **Stored A = `Active` (B hidden). Request sets A = `Terminated` *and* B = `resigned`.** Evaluating
  against **stored** values hides B, discards the submitted `resigned`, and the user's own edit
  vanishes. Evaluating **post-merge** accepts it. Post-merge is correct.
- **Stored A = `Terminated`, B = `resigned` (B visible). Request sets A = `Active`, omits B.**
  Post-merge hides B, so B is preserved — PD-7 satisfied.
- **Stored A = `Terminated`, B = `resigned`. Request sets A = `Terminated`, omits B.** B stays
  visible, so ordinary full-replace applies and B clears. Correct: the user saw an empty field and
  saved it.

Post-merge is right in every case. Because B's rule may reference a field the loop has not reached
yet, visibility must be resolved **before** the per-definition loop — a pre-pass building
`postMergeScalarByKey`, then a `hiddenKeys` set the loop consumes.

The pre-pass has everything it needs. `IValueTypeHandler.Read` projects a stored row to a scalar
(`IValueTypeHandler.cs:72-78`), `handler.Parse` unwraps an incoming one (`:31-38`), and
`existingByFieldId` is already loaded at `SaveEntityCustomFieldValuesCommandHandler.cs:202`. A
two-pass shape is already the established idiom here (the Tier 1 comment at `:148` cites "the reorder
handler's two-pass shape"). **Preservation therefore needs no new read at all** — `continue` leaves the
already-loaded tracked row untouched.

Inline evaluation is not merely riskier, it is provably wrong: definitions iterate in
`OrderBy(SortOrder).ThenBy(Key)` (`CustomFieldRepository.cs:92-97`), so for a rule whose operand field
sorts *earlier* than its target, the operand's row has already been mutated by the time the target is
reached. The result would depend on admin-chosen sort order.

**Hard requirement on the merge.** The post-merge value for a key is *the request value if the key is
**present**, else the **stored** value* — never "else empty". If an operand field is itself restricted
from this caller, the read path omits it (`GetEntityCustomFieldValuesQueryHandler.cs:143-153`), so the
client necessarily never submits it, and an explicit submission is rejected outright (`:149-163`).
Treating that absence as empty/false would flip visibility for exactly the callers Tier 1 restricted,
making a presentation outcome depend on the caller — the confusion R1 exists to prevent.

**The pre-pass reads pre-save values from `CustomFieldValue`**, the same source the write path treats
as truth (`:202-204`), *not* from `EntityFieldValue`. The read path switches to `EntityFieldValue`
behind the cutover flag while the save path never does, so sourcing the pre-pass from the read shape
could evaluate against state the save is not about to write.

### R3a — MANDATORY: a rule's operand field may not itself be a rule target

Post-merge evaluation (R3) is **not sufficient on its own**, and acyclicity does not rescue it. This was
found by adversarially attacking R3 and it would otherwise have shipped as a silent discard path.

**The counterexample is a two-edge chain, and the rule graph is a DAG.** Fields `Z` (Text), `A`
(Boolean), `B` (Text). Rule 1: *`A` visible iff `Z` == "yes"*. Rule 2: *`B` visible iff `A` == true*.
Stored: `Z="no"`, `A=true`, `B="old"`. Request: `{ Z:"no", A:false, B:"new" }`.

1. `A`'s rule reads merged `Z="no"` → `A` hidden → `A` skipped → **committed `A` stays `true`**.
2. `B`'s rule reads merged `A=false` → `B` hidden → `B` skipped → committed `B` stays `"old"`.
3. Handler returns 200.

The committed record is `Z="no"`, `A=true` — under which rule 2 says **`B` is visible**. So the save
silently discarded a submitted value for a field that is visible in the record actually stored, and it
decided that against a state (`A=false`) that never existed and never will. No cycle, no error, no log.

The root cause is general: *whenever a rule's operand is itself a rule target, a skipped operand's
merged value diverges from its committed value.* Post-merge is a fixpoint problem. Option A (evaluate
against pre-save values) has the exact mirror defect, since operands that *are* written make the
committed operand differ from the pre-save one used to decide. **The invariant "the committed record
satisfies its own visibility rules" is unreachable in a single pass under either option.**

**The fix is a configuration-time constraint, not an evaluation change: an operand field may not be the
target of any rule.** Then every operand is always visible, therefore always written, therefore
merged == committed, and R3's single pass is provably correct. Refused on both rule create/update
(operand must not be a target) and, in the mirror direction, when adding a rule to a field that is
already someone's operand.

The alternative — iterate to a fixpoint with a cycle guard — was rejected: it makes an ordinary save's
outcome depend on convergence behaviour nobody can predict from the admin UI, and it can oscillate. The
cost of the constraint is that rules cannot chain (no "show C when B, show B when A"). That is a real
limitation, stated in §4, and it is worth paying for a save path that cannot silently drop data.

**Acyclicity (R8) remains, but is now the weaker of the two guards** and is kept only because a
self-referential or cyclic rule is independently incomprehensible.

### R4 — A hidden field leaves the full-replace set entirely — absent, explicit null, or explicit value

Preserving only on **absence** is not enough, and this is the trap that would have shipped.

`splitCustomFieldValues` (`SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx:636`)
sends `customFieldValues[decoded] = value === "" ? null : value` — an **explicit null** for any
rendered-but-empty field. In the handler, `hasIncomingValue` is `request.Values.TryGetValue(...)`
(`:278`), so an explicit null **is** an incoming value and falls through to clear the stored row.

So any client that renders a hidden field — including one written before this wave, or one that
ignores the hidden flag — would send `null` and destroy the preserved value. That is PD-7 violated by
the default client.

**Therefore a key in `hiddenKeys` is skipped unconditionally**, exactly as Tier 1 skips a restricted
key (`:256-259`). Same mechanism, same place, one shared "leave this alone" set.

### R5 — Restricted rejects an explicit write; hidden ignores one. The divergence is deliberate

Tier 1 **rejects** an explicit write to a restricted key and fails the whole request (`:149-163`),
having explicitly weighed and dismissed silent stripping as "the worst of the three options, because
nothing surfaces the divergence".

This wave **ignores** an explicit write to a hidden key instead. The reason the same argument lands
differently: field-level security is a security boundary, and a security boundary must fail loudly.
A visibility rule is **presentation** — a rule that can fail an otherwise-valid save turns a display
preference into an outage, and the offending client is usually just submitting its whole form model.
The write is ignored and logged at debug, so the divergence is recoverable from logs without
breaking the save.

This asymmetry is a ruling, not an oversight, and it gets a named test.

### R6 — A required field may not be a rule target, guarded in both directions

Tier 1's ruling R6 refuses required-and-restricted at **configuration** time, on both mutation paths,
because a save-time refusal makes the record permanently unsavable
(`SaveEntityCustomFieldValuesCommandHandler.cs:245-252`). The identical argument applies here: a
required field that a rule hides is a field the save demands and the client cannot supply.

Both directions, mirroring slice 4 exactly:

1. Creating or updating a rule whose target field `IsRequired` is refused.
2. `UpdateCustomFieldCommandHandler` refuses making a field required while it is a rule target.

Consequence: the preserve skip (R4) sits **after** the required check, not before it. Tier 1 placed
its skip *before* that check deliberately, because a restricted required field is reachable in
principle. Here the combination is unreachable by construction, so leaving the check in front means a
configuration bug surfaces loudly instead of being silently preserved. **This is the one place row
5.3 deliberately inverts Tier 1's ordering, and it needs its own regression test naming why.**

### R7 — A rule may not read a field that field-level security restricts

If B's rule reads A and the caller cannot read A, evaluation still works — the server has A — but the
caller learns something about A's value by observing whether B appears. A weak inference channel, but
it is a new one, and it sits on a boundary Tier 1 just finished hardening.

**This ruling is load-bearing, not hygiene.** Without it there is no correct set to evaluate over, and
the reason is structural: `CustomFieldValueRepository.GetByOwnerAsync` filters only on
`(EntityTypeKey, OwnerEntityId)` with no definition-id predicate, so the read handler holds values for
**restricted** definitions in memory too. Evaluating over that unfiltered set opens the inference
channel; evaluating over Tier 1's *filtered* set instead makes a rule's outcome differ per caller,
turning presentation into an access-control-dependent behaviour. Both branches are wrong, so the
configuration-time refusal is what makes the feature coherent at all.

Closed at **configuration** time, not evaluation time: creating a rule whose operand field is
restricted for any role or group is refused. This reuses `IFieldRestrictionQuery` — the
Core.Application.Abstractions seam Tier 1 slice 4 already built for exactly this
"does anything restrict this field" question. No new capability.

Evaluation-time hiding was rejected as the alternative: it would make a *presentation* outcome depend
on the caller, which is the very confusion R1 exists to prevent.

### R8 — No self-reference, no cycles

A rule whose operand is its own target is refused. So is a cycle (A hides B, B hides A).

Post-merge single-pass evaluation (R3) does not loop on a cycle — each rule is evaluated once — so a
cycle is a comprehensibility problem rather than a hang. It is still refused, at creation, because a
configuration whose outcome depends on evaluation order is one nobody can reason about. Detection is a
walk over the target/operand graph for the entity type.

### R9 — `Priority` and multi-rule combination must be defined; today they are not

`FieldVisibilityRule.Priority`'s own doc comment says combination semantics are "not yet defined
(Wave 5)". This wave defines them, and the definition is part of the deliverable rather than an
implementation detail:

- Multiple rules on one field combine as **hide-wins**: the field is hidden if **any** rule evaluates
  to hidden. Fail-toward-hiding is the conservative direction for a presentation rule and needs no
  tie-break.
- `Priority` therefore does **not** select a winner. It orders evaluation for **determinism and
  diagnostics** only — which rule is reported as the cause — and that is documented on the property so
  the next reader does not infer precedence that is not there.

An alternative (highest-priority rule wins outright) was rejected: it makes adding a rule able to
*reveal* a field, which is a surprising direction for a hiding feature.

### R10 — Read shape: the form gets the RULES, the table gets a per-record hidden set

`EntityCustomFieldValueResponse` is a positional record ending in `object? Value`, with no visibility
member (`EntityCustomFieldValueResponse.cs:12-24`). The bulk response is
`(IReadOnlyList<CustomFieldColumnResponse> Columns, IReadOnlyDictionary<string, IReadOnlyDictionary<string, object?>> ValuesByOwnerId)`
(`BulkEntityCustomFieldValuesResponse.cs:10-18`). Neither can express per-record hiding today, and the
two shapes need **different** answers.

**The form shape must ship the rules themselves, not just an evaluated flag.** This is forced, not
preferred: `GET /custom-fields/values/{entityTypeKey}` with no owner is the create-form shape, and it
skips the value load entirely (`GetEntityCustomFieldValuesQueryHandler.cs:106-130, :162-163`), so every
sibling value is null. An evaluated-flag-only design would mark every conditional field hidden on the
create form and leave it hidden forever — the server cannot re-evaluate as the user types. So the
response carries each field's applicable rules (target key, operand key, operator, comparand) and the
client re-evaluates live while editing. The server still nulls on read and preserves on save; the
client-side evaluation is rendering, never the control — the same relationship Tier 1's column
filtering has to its server-side filter.

**The table shape gets a parallel per-record channel:** `HiddenKeysByOwnerId`, additive, leaving
`Columns` and `ValuesByOwnerId` untouched. Three reasons this shape and not the alternatives: a column
exists once per result set while visibility varies per row, so hiding cannot be a column operation;
expressing hidden as a *missing key* in `ValuesByOwnerId` overloads an absence that already means two
other things; and the handler currently guarantees
`Columns.Count == ValuesByOwnerId[x].Count` (both derive from the same filtered `definitions` list),
which a missing-key design would break.

**Rules are not surfaced through `GetCustomFieldByIdQuery`** — that query *is* `ICacheable`
(`CustomFields:{Id}`, 10 minutes), so rule metadata delivered there would be up to ten minutes stale.
Neither values read path is cached (neither query implements `ICacheable`), so the rule load adds no
cache-coherence problem of its own.

**On the create form, an unmet condition means hidden.** The condition is genuinely unmet on an empty
record. The client reveals the field as soon as the operand is filled, which is exactly why the rules
have to travel with the response.

### R11 — There is exactly one ordinary write path, so preservation has no bypass

Audited, because any writer that full-replaces without the skip would silently destroy preserved
values. Every file touching `CustomFieldValue` outside entities/configurations/migrations:
`SaveEntityCustomFieldValuesCommandHandler` is the only ordinary write path. The others —
`BackfillEntityFieldValuesCommandHandler`, `MoveDateValuesToDateOnlyCommandHandler`,
`ReconcileEntityFieldValuesQueryHandler`, reached via `CustomFieldsOpsController` — are admin
migration/reconciliation operations that do not full-replace by omission.

**No bypass exists today.** Recorded so that a future bulk-import or projection writer is understood
to inherit this obligation.

### R12 — CRUD layer copies row 5.2's **corrected** FieldGroup pattern, and its six fixes

`FieldVisibilityRule` is an inert stub: `DbSet<FieldVisibilityRule>` (`CustomFieldsDbContext.cs:36`)
and its EF configuration exist, nothing reads or writes it. Its first command/query/controller layer is
this wave's work, copying FieldGroup's shape from **after** `8ac8f921`, never from `300b049b` — the fix
commit corrected six defects, and copying the feature commit would reintroduce all six at once:

1. Dead cache prefix — commands declare only `["CustomFields:"]`; the `"FieldGroups:"` prefix matched
   nothing and was removed.
2. No explicit `CreatedAt` — `BaseDbContext.HandleAuditableEntities` overwrites it on `Added`.
3. List endpoint needs `[FromQuery][Required]` **and** an `_entityTypes.IsRegistered` check in the
   handler; without both, a bogus key silently returned an empty 200.
4. Any reorder-shaped endpoint uses one bulk `FindAsync` + dictionary, with an item cap enforced in
   *both* the DTO and the handler, duplicate-id rejection, and a single-entity-type check — not a
   per-item `GetByIdAsync` loop.
5. A twin-dependent write resolves the twin **before** any mutation and returns `Error.Conflict` rather
   than silently dropping the field and returning 204.
6. **The entity's own stale doc comment gets rewritten.** `FieldGroup.cs:6-20` claimed no read/write
   path after the wave gave it one. `FieldVisibilityRule.cs:7-18` carries the identical stale claim
   today, and this wave is what falsifies it.

**Corrected premise: this module uses no FluentValidation.** Zero `AbstractValidator` files exist under
`src/Modules/CustomFields` (60 exist elsewhere in the repo). Validation is DataAnnotations on the
request DTOs plus explicit in-handler checks. Row 5.3 follows that, and the caps it needs therefore live
in two places by hand.

**One uncorrected defect not to copy:** handlers call `_l.Entity("fieldGroup")`, which resolves to
`entities.fieldGroup` — a key that exists in neither locale file, so it renders as a raw key to the
user. Row 5.3 adds `entities.fieldVisibilityRule` properly, and fixes `entities.fieldGroup` in passing
since it is a one-line user-visible bug in the pattern being copied.

**Shape decisions, taken to match the module rather than invent:** a new permission resource
`custom-field-visibility-rules` with per-action codes, mirroring FieldGroup's choice; and a **sibling
flat controller** at `custom-fields/visibility-rules` taking the field id as a parameter, not a nested
`custom-fields/{id}/visibility-rules`. Nesting reads more naturally for a child entity, but the flat
shape is the module's only precedent and avoids reopening the reorder/`{id}` route-precedence problem
row 5.2 already had to solve.

**No migration.** The table and its FK landed in Wave 1.1 and are present in all three provider
snapshots (Oracle, PostgreSql, SqlServer). This wave adds no column — which is itself a reason R2's
"resolve through `FieldDefinitionId`" design is preferable to adding a `CustomFieldId` column.

Two inherited constraints, both non-optional: there is **no global soft-delete query filter** (Oracle
limitation, stated at `BaseDbContext.cs:115`), so `IsDeleted` is filtered explicitly everywhere; and
`OnDelete(DeleteBehavior.Cascade)` on the `FieldVersion` FK is a **DB-level action that does not fire
for a soft-delete UPDATE** — which is precisely why R2b filters rules through their parent rather than
trusting the cascade.

**Expect integration-test churn.** Adding a constructor parameter to the save handler forces an edit in
every `tests/API.IntegrationTests/CustomFields/*` call site, exactly as row 5.2's `IFieldGroupRepository`
parameter did across nine files. That churn is mechanical and is not new coverage.

### R13 — Global and tenant rules UNION; there is no per-tenant override

`FieldVisibilityRule.TenantId` is nullable (`:22`), exactly like `CustomFieldValue.TenantId` — and
that nullability forces an explicit global-vs-tenant tie-break elsewhere in the save handler
(`:202-204`), so it cannot be left undecided here.

Rules **union** under R9's hide-wins: a field is hidden if any applicable rule hides it, whether the
rule is global or tenant-scoped. No tie-break, no precedence.

The consequence is named rather than hidden: **a tenant cannot disable a global rule.** That is
deliberate for this wave — a per-tenant override needs a suppression concept the schema does not have,
and inventing one to serve a presentation feature is out of proportion. If it is wanted later it is a
new column and a new ruling, not a reinterpretation of this one.

### R14 — Hidden-by-rule needs its own diagnostic, not Tier 1's

R4 reuses Tier 1's `continue` mechanism, and that is correct for behaviour and wrong for
observability: the two skips mean different things. A restricted skip means *this caller may not see
this field*; a hidden skip means *this field does not apply to this record right now*. Collapsing them
would make the one operational question anybody asks — "why was my value not saved?" — unanswerable
from logs.

So the sets are computed separately, the log messages are distinct, and the merged test at the skip
site names which set matched. **The two sets are specifically NOT merged at the explicit-write
rejection** (`:149-163`): merging there would turn a legitimate save into a 403 for any client that
submits a hidden field, which is exactly the failure R5 exists to avoid.

### R15 — `IsActive` matters more than `IsDeleted`, and it is the case that was missed

`GetActiveByEntityTypeAsync` filters on `e.IsActive` (`CustomFieldRepository.cs:88-97`), and
`UpdateCustomFieldCommandHandler:212` flips that flag (mirrored to the twin at `:226`). So deactivating
a field removes it from `definitions` on **both** the read and write paths.

Deactivation is a one-flag, reversible, everyday admin action — far more likely than deletion, and it
was the gap in the original analysis. Its consequences:

- **Operand deactivated** → the operand has no resolvable value → every dependent field hides. An
  administrator toggling one unrelated-looking flag would silently hide other fields.
- **Target deactivated** → never iterated → harmless.

**So deactivating a field that is a rule operand is refused**, same configuration-time shape as R3a and
R6, with an error naming the dependent fields. The guard belongs at `UpdateCustomFieldCommandHandler:212`
where `IsActive` is set. Refusing is better than tolerating: the tolerant behaviour is invisible until a
user reports a missing field, and the operator has no way to connect it to a checkbox they toggled.

### R16 — Key comparison is pinned to `OrdinalIgnoreCase`, because the codebase is inconsistent

Three different comparisons for the same key exist today: `definitionsByKey` is
`StringComparer.Ordinal` (`SaveEntityCustomFieldValuesCommandHandler.cs:114`), Tier 1's restriction sets
are `OrdinalIgnoreCase` (`CustomFieldRestrictionResolver.cs:18-20, :98`), and uniqueness is a DB
`e.Key == key` comparison (`CustomFieldRepository.cs:80-85`) whose case sensitivity is
**provider-collation-dependent** (SQL Server case-insensitive, PostgreSQL case-sensitive).

A rule's stored operand key would otherwise inherit whichever comparison the evaluator happened to use.
**Pinned to `OrdinalIgnoreCase`** — matching Tier 1, so that a field's restriction status and its rule
operand resolve the same way, which R7 depends on. Stated on the evaluator and asserted, not left to the
dictionary a caller happens to pass.

### R17 — Rules per field are capped, in the DTO and the handler

There is no quota mechanism anywhere in this module (row 5.2 deferred one for field groups for the same
reason), so an uncapped rules-per-field is unbounded work on the hottest read path — up to
`MaxOwnerIds` (100) owners × definitions × rules per bulk request.

Capped at a small number per field, enforced **in both** the request DTO and the handler, exactly as row
5.2's fix round did for reorder items — because this module has no FluentValidation layer to catch it in
one place.

### R18 — Do not inherit R6's fail-open escape hatch

R6's two existing halves fail **open** when `_entityTypes.Get(key)?.PermissionResource` resolves to null
(`CreateCustomFieldCommandHandler.cs:178-182`, `UpdateCustomFieldCommandHandler.cs:180-183`), with the
stated reason that the guard "must never itself become a reason a legitimate create cannot proceed".

That is right for R6, whose guard depends on a cross-module lookup that can legitimately be unresolvable.
It is **wrong for R3a, R8 and R15**, which are purely in-module invariants over rows in the same
DbContext — nothing about them can fail to resolve, so an escape hatch there only creates a path where
the invariant silently does not hold. Copied structure, not copied fail-open.

---

## 3. Slice order

Ordering is a correctness constraint again, for the same reason it was in Tier 1: the write-side
preserve must exist before anything can hide a field on read, or the first ordinary save destroys the
value being hidden.

| # | Slice | Repo | Why here |
|---|---|---|---|
| 1 | Rule payload contract + evaluator (pure, no I/O) | Backend | A pure function is the only part that can be exhaustively tested; everything else consumes it. |
| 2 | Rule repository + bulk lookup by definition ids (R2's join) | Backend | Needed by both 3 and 4. |
| 3 | **Write-side preserve** (R3 pre-pass, R4 skip, R5 ignore-and-log) | Backend | **Before slice 4.** Same ordering hazard as Tier 1 slices 2/3. |
| 4 | Read-side nulling + hidden flag, single and bulk (R10) | Backend | Safe only once 3 has landed. |
| 5 | Rule CRUD + configuration guards (R1, R6, R7, R8) | Backend | The guards need the evaluator's operand parsing from slice 1. |
| 6 | `UpdateCustomFieldCommandHandler` reverse guard (R6 direction 2) | Backend | Small, but it closes the pair. |
| 7 | Admin UI for rules + client-side honouring of the hidden flag | Frontend | Last; the server is the control either way. |

---

## 4. What this wave deliberately does not do

- **No built-in-property operands** (PD-8). The most-wanted rule ("show Termination Reason when Status
  = Terminated") is only expressible if `Status` is itself a custom field. Naming this plainly because
  it is the first thing an operator will try. The payload is versioned so it can be added.
- **No cross-record or cross-module operands.** That is P-1, and it stays out of scope.
- **No `Permission`/`Role` rule types** (R1). Field-level security owns that question.
- **No wiping of hidden values** (PD-7). Can be added later as an explicit opt-in; the reverse cannot.
- **No chained rules** (R3a). A rule's operand cannot itself be a rule target, so "show C when B, show
  B when A" is not expressible. This is the price of a save path that cannot silently discard data, and
  it is the constraint most likely to be questioned — the reasoning is the worked counterexample in R3a,
  not a preference.
- **No rule on a deactivated or twin-less field** (R15, R2a), refused rather than silently inert.
- **Client-side hiding is not the control.** The server nulls the value. The flag is a rendering hint,
  exactly as Tier 1's column filtering is defence in depth rather than the boundary.
- **`Columns` in the bulk read is not rule-filtered** (R10) — visibility is per record, columns are
  per result set.

---

## 5. Open, and not to be assumed

1. **Whether `Priority`'s diagnostic-only role survives review.** R9 defines hide-wins; if a reviewer
   wants precedence semantics, R9 is the ruling to revisit, not the code.
2. **Whether the operand-restriction refusal (R7) is too strict in practice.** It may refuse
   configurations an operator legitimately wants. The alternative reopens an inference channel, so the
   strict reading ships first.
3. **LINQ-to-SQL translation of the R2 join is unverified** on any provider — this environment has no
   Docker, the same gap P-7 names for the whole programme and the same one Tier 1 slice 4 recorded for
   its two repository methods.
4. **Cross-field consistency is NOT enforced under concurrency, and this wave cannot fix it.** There is
   no working optimistic concurrency on values: `CustomFieldValue` has no `ConcurrencyStamp` token at all,
   and `EntityFieldValue`'s stamp is deliberately set once and never regenerated on update, so its UPDATE
   predicate can never fail. Two concurrent saves — one flipping an operand, one writing a dependent
   field — both commit last-write-wins, and the record can land in a state the rule model says is
   impossible. R3a makes the *single-request* path provably correct; it does nothing about two requests.
   Visibility rules are the first feature in this module to make cross-field consistency semantically
   required, and stating that plainly is better than implying rules enforce something they cannot. Fixing
   it means adding a real concurrency token to the value tables — a separate change with its own review.
5. **Grep-derived negatives about migrations are unreliable.** Oracle and PostgreSQL migrations use
   snake-cased table names, so a repo-wide grep for `FieldVisibilityRule` misses the actual DDL (it is at
   `Migrations/Oracle/20260815235130_AddFieldDefinitionVersioningEntities.cs:185`, as
   `FIELD_VISIBILITY_RULES`). R12's "no migration needed" conclusion holds because this wave stores
   nothing new — but if a length cap on `ExpressionJson` or a CHECK constraint on `RuleType` is wanted,
   that is three provider migrations with three naming conventions, and the grep will not find the
   prior art.
