# SCRIPE CustomFields Wave 3.1 — Tier A Completion — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Date:** 2026-08-18 · **Verified against:** `SCRIPE-Backend` `d6ddb7d2`, `SCRIPE-Frontend` `3b180f08`.
>
> **Method:** Workflow fan-out — 3 parallel opus research lenses (MultiSelect schema,
> temporal/LongText storage, frontend UX) then a max-effort synthesis that re-read every
> load-bearing citation rather than trusting its own inputs.
>
> **Headline: Wave 3.1 as written does not hold.** `Date` as a true date is mis-specified
> and cannot be delivered additively; `Date` and `DateTime` cannot share `ValueDate`; and
> Wave 2 exit gate's "one backend class, two frontend components, one registration" claim
> is breached in code by all four types.
>
> **R2 narrows user decision PD-3 and is flagged for confirmation** — see §2 R2.

---

All research claims verified against real source. Writing the ruling document.

# SCRIPE CustomFields Wave 3.1 — Tier A Completion (`LongText`, `MultiSelect`, `DateTime`, `Date`) — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in this programme. Scoped to Wave 3.1 only. Waves 0, 1 (less Step 1.5 Part B) and 2 (less 2.3b and 2.4's version-negotiation half) are complete — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.

**Research:** 3 parallel opus research lenses (multiselect-schema, temporal-longtext, frontend-ux) on 2026-08-18 against `SCRIPE-Backend` and `SCRIPE-Frontend`, then re-verified by direct read of every load-bearing file cited below before this document was written. Cross-referenced against design-spec §4.3, §5, §6, §8, and user decision PD-3.

**Locked, not revisited here:** PD-3 (MultiSelect storage is a child option table, not a separate MultiSelect table) and PD-2 (Percent stores 0–100, Wave 3.2).

---

## 1. SCOPE CHECK — does 3.1's framing hold?

Steps 1.5, 2.3 and 2.4 each had to be corrected because a one-line scope row assumed something untrue. Testing 3.1 the same way, on evidence:

| Type | Verdict |
|---|---|
| `LongText` | **Buildable, but the row is under-specified.** §4.3 says storage is "`ValueText` (Oracle-safe cap)". `ValueText` is already capped at 4000 on both tables and both providers-with-a-cap (`EntityFieldValueConfiguration.cs:14-16`, `CustomFieldValueConfiguration.cs:20-23`). Sharing it means LongText is a taller textarea over the same 4000 characters — the type is a label, not a capability. Not blocked; needs a ruling (R8). |
| `MultiSelect` | **Buildable, materially bigger than the row implies.** New entity, new table on 3 providers, new repository, contract widening, edits to save/backfill/read×2/reconcile, plus a concrete-class type test that rejects it at creation. Not "one backend class, two frontend components, one registration". |
| `DateTime` with zone id | **Buildable.** Needs one new column on both tables and a contract widening it shares with LongText/Date. The frontend half has no timezone control of any kind to build on. |
| `Date` as a true date | **MIS-SPECIFIED as written, and partially NOT ESTABLISHED on Oracle.** See below. |

### 1.1 `Date` as a true date does not hold as written — three independent reasons

**(a) It is not additive, and the spec's own §4.1 framing assumes it is.** `ValueDate` is a live, dual-written column on *two* tables (`SaveEntityCustomFieldValuesCommandHandler.cs:263-268` writes the old row, `:297-302` the mirror, one `SaveChangesAsync` at `:349`). Step 1.5 Part B — the drop — is "not started, not planned" (design spec §8 Wave 1 row 1.5). Both tables stay live. Any in-place change to `ValueDate` is a two-table, three-provider conversion.

**(b) `DateOnly` is not a date on Oracle. This is shipped, proven fact, not a hypothesis.** The one `DateOnly` precedent in the codebase is `Integrations.Domain.Entities/ApiKeyDailyStats.cs:13`. It renders `date` on PostgreSql (`PostgreSqlIntegrationsDbContextModelSnapshot.cs:481-483`), `date` on SqlServer (`SqlServerIntegrationsDbContextModelSnapshot.cs:481-483`), and **`NVARCHAR2(10)` — a string — on Oracle** (`OracleIntegrationsDbContextModelSnapshot.cs:481-484`; emitted DDL at `Oracle/20260709105743_AddApiKeyEnterpriseFields.cs:100`). No value converter is configured anywhere.

**(c) `HasColumnType("date")` on a `DateTime?` property silently does not work on two of three providers.** `BaseDbContext.OnModelCreating` calls `ApplyConfigurations(modelBuilder)` at `:106` and `DatabaseConventions.ApplyConventions(...)` at `:113` — conventions run **after** module configuration. `DatabaseConventions.cs:137-151` then unconditionally calls `property.SetColumnType("TIMESTAMP")` for Oracle and `"datetime2"` for SqlServer on every `DateTime`/`DateTime?` property. PostgreSql has no branch, so it keeps whatever was set. Net effect of the obvious implementation: PG `date`, SqlServer `datetime2`, Oracle `TIMESTAMP` — **three different types, green on a PostgreSql-only apply test**, which is the only apply test this programme has ever been able to run.

This is structurally the same failure shape as the two SQL Server error-1785 defects from Step 1.1: provider-specific behaviour invisible to local PostgreSql verification.

**Consequence for the wave:** "Date as a TRUE date" is deliverable only via a new column plus a change to `Core.Infrastructure/Database/DatabaseConventions.cs` — a Core file outside CustomFields' ownership. See R6.

### 1.2 `Date` and `DateTime` cannot share `ValueDate`

`Date` becoming a calendar date and `DateTime` remaining a UTC instant are two different column types. There is exactly one `ValueDate` column per table. The split is forced by the wave's own contents, not by a design preference. Nothing in §4.3 or §8 acknowledges this.

### 1.3 The Wave 2 exit gate does not hold for these four types — the breach is in code, not speculative

Exit gate as written (design spec §8 Wave 2): *"adding a type touches exactly one backend class, two frontend components, one registration."* Its own proof text already carves out an exception for an options-owning type and Step 2.2 carried forward a second. The real, verified count:

**Backend, per type, beyond the handler class + DI line:**
- `SelectOptionsOwnership.cs:61-62` — `registry.TryGet(type, out var handler) && handler is SelectValueTypeHandler`. A **concrete-class type test**, not a capability flag. It drives `ValidateOptionsOwnership` (`:72-92`), which rejects `!requiresOptions && hasOptions` with `customFields.optionsNotAllowed` — so without an edit here, **every MultiSelect definition is rejected at creation**.
- `ValueTypeHandlerDescriptorTests.cs` — four separate hand-maintained spots: `AllHandlers()` literal 5-handler list (`:29-40`), `KnownFieldConfigTypes` allowlist (`:26-27`), the `HasOptions == (Type == Select)` invariant (`:106-112`), and the `HasPlaceholder` invariant (`:114-122`). DateTime with `HasPlaceholder: false` fails the last one outright.
- `ValidatorKindOwnership.cs:92-99` — `if (valueType != CustomFieldValueType.Text)` rejects any validator on a non-Text type. Added by Step 2.5, *after* Step 2.1's "zero remaining hardcoded switches" sweep. Relevant to LongText (R8).
- `IValueTypeHandler.Write`/`.Project` (`:65-66`, `:73`) — four scalar setters, four scalar parameters. Cannot carry a zone id, a date-only column, a long-text column, or an option set.
- `ValueTypeParsing.ExtractScalar` (`:15-43`) — `default: return (null, false)` for `JsonValueKind.Array`/`Object`. All five handlers delegate to it verbatim. **A MultiSelect array payload is rejected 422 before any handler's `Validate` runs.**

**There is no enum-driven backend completeness gate.** `ValueTypeHandlerDescriptorTests.cs:51-65` asserts against the hand-list, not `Enum.GetValues<CustomFieldValueType>()`; grep confirms no `Enum.GetValues` anywhere in the module or its tests. Adding an enum member with no handler, no DI line, or no Descriptor fails **zero** unit tests. The only backstop is two runtime `TryGet` rejections (`CreateCustomFieldCommandHandler.cs:91-96`, `SaveEntityCustomFieldValuesCommandHandler.cs:183-188`). The frontend, by contrast, has real throwing gates — the asymmetry runs the opposite way to intuition.

**Frontend, per type: 7 files + 2 locale files, not 2 components + 1 registration.**
1. `CustomFieldValueModel.ts:7` union widen · 2. `core/crud/customFieldsExtension.tsx:30` — a **deliberate duplicate** of the same union (grep confirms exactly these two declarations; the file's own comment at `:25-29` explains core never imports from modules) · 3. `valueTypeRegistry.ts:97` catalog entry + `:158-164` `ALL_VALUE_TYPES` · 4. `renderCustomFieldControl.tsx` new branch · 5. `formatCustomFieldValue.tsx:81-110` — a hand-written switch, **not catalog-driven**, the ledger-recorded structural exception carried out of Wave 2 · 6. `renderCustomFieldControl.test.tsx:431-471` gate case · 7. `formatCustomFieldValue.test.tsx:93-146` gate case, plus its hardcoded `expect(ALL_VALUE_TYPES).toHaveLength(5)` at `:146` and `valueTypeRegistry.test.ts:20-22`/`:36-74`. Plus `custom-field.en.ts:99-105` and `custom-field.ar.ts:93-99`.

**And the gate's own trigger misses the riskiest type.** Both frontend completeness gates key on `fieldConfigType`, not on the value-type name. `Date` keeps `fieldConfigType: "date"` (`valueTypeRegistry.ts:119-125`), so **changing Date's semantics trips no gate anywhere on either tier** while every other change in this wave does.

### 1.4 PD-3's cost note contradicts the ledger, 500 lines apart

PD-3's cost note (`:1237-1244`) states the migration runs "against a table that Step 1.3's backfill has already populated". The Step 1.4 section (`:718`) records the opposite: *"The historical value backfill's execution status against any real environment remains genuinely unconfirmed… `EntityFieldValue` should be assumed populated only by live dual-write traffic since Step 1.3's deploy date."* The wave plan must not inherit the populated-table assumption uncritically. R2 and R6 below are structured so the answer stops mattering.

### 1.5 Scope-check ruling

**All four types are buildable in Wave 3.1, with two corrections to the row and one confirmation needed from the user.**

1. `Date` "as a true date" must be re-read as **a new dedicated column plus a Core convention change**, not an in-place type change and not a `DateOnly` drop-in. On Oracle it is NOT ESTABLISHED whether a true date type is reachable at all through the current provider (R6).
2. `LongText` "(Oracle-safe cap)" must be re-read as **its own column**, or the type is a no-op (R8).
3. PD-3's "relax the unique index" half needs the user's confirmation to narrow (R2) — it is not required by the child-table shape the user chose, and it actively defeats PD-3's own stated rationale.

Wave 3.1 is **not** stale and **not** blocked. It is roughly twice the size its one-line row implies, and it is the first CustomFields wave since Step 1.1 whose defining risk is schema rather than logic.

---

## 2. RULINGS

### R1 — `EntityFieldValueOption`: shape and delete behaviours

**Ruling.** One new entity, `EntityFieldValueOption` — the design spec's own name (§4.3 Tier A, MultiSelect row). Columns:

| Column | Type | Notes |
|---|---|---|
| `Id` | `Guid` PK | From `AuditableEntity<Guid>`, as every other module entity |
| `TenantId` | `Guid?` | **Required to exist.** Mirrors the parent's value exactly, written from the parent, never independently |
| `EntityFieldValueId` | `Guid`, required FK → `EntityFieldValue` | **`DeleteBehavior.Cascade`** |
| `FieldOptionId` | `Guid`, required FK → `FieldOption` | **`DeleteBehavior.NoAction`** |
| `SortOrder` | `int` | The order the user selected in |
| `OptionLabelSnapshot` | `string`, `HasMaxLength(200)`, required | D12's text fallback |

No `ConcurrencyStamp`. Indexes: unique `(EntityFieldValueId, FieldOptionId)`, non-unique `FieldOptionId`, non-unique `TenantId`. **No FK to `FieldVersion` or `FieldDefinition`** — see R3.

**Reasoning, point by point.**

*`TenantId` must exist.* `BaseDbContext.ApplyTenantFilters` (`:277-297`) finds the filter target by reflection — `entityType.FindProperty("TenantId")`, applied only when the CLR type is `Guid` or `Guid?`, building `TenantId == null || TenantId == CurrentTenantId` at `:304-350`. An entity without that property gets **no tenant filter at all**, so any query touching the child directly rather than through the parent navigation is unscoped. This is a silent-failure mode, not a loud one.

*And it must mirror the parent.* Because the filter is `TenantId == null || TenantId == CurrentTenantId`, a child row whose `TenantId` drifts from its parent's is either invisible while its parent is visible (a MultiSelect answer silently loses options) or visible while its parent is not. Reconciliation's `joinKeysMatch` (`ReconcileEntityFieldValuesQueryHandler.cs:221-224`) compares four join keys on the *parent* only and knows nothing about the child, so this drift has no detector today. R4 closes it.

*`OptionLabelSnapshot` is required, not decorative.* FieldOption keys are positional — `FieldDefinitionBundleBuilder.cs:117-149` mints `Key = $"opt-{i + 1}"` by position, comment at `:127-131` calling it "positional key, not label-derived". `UpdateCustomFieldCommandHandler.cs:183-200` matches by `Key` and mutates `LabelEn` in place, deliberately preserving the `Id` (comment `:164-172`: "EntityFieldValue.ValueOptionId is a real FK to it"). **Reordering a Select's option list therefore silently changes what a stored option id means.** Today's Select survives this only because ruling D12 makes both write paths store the label text as well — `SaveEntityCustomFieldValuesCommandHandler.cs:297-302` populates `ValueText` before `:319-338` resolves `ValueOptionId`; `BackfillEntityFieldValuesCommandHandler.cs:258-281` carries the same, comment at `:260` reading "D12: write BOTH ValueText and ValueOptionId". A child table holding only ids would have no equivalent, so a single admin reorder could silently rewrite every stored MultiSelect answer with no drift signal anywhere. 200 chars matches `FieldOptionConfiguration.cs:15` exactly.

*No `ConcurrencyStamp`.* The parent row is the concurrency unit; a child row is never independently edited. Step 1.1's own precedent is explicit that adding unused columns "would be guessing at a shape not yet designed" (design spec §8 Wave 1 correction note).

*Delete behaviours.* See §3 for the full SQL Server error-1785 trace. In summary: exactly one of the two FKs may carry a cascading action, and it must be the parent-value FK, because a child row is a component of its parent value and is meaningless without it — that also inherits `DeleteCustomFieldCommandHandler`'s existing purge route (`:68-81`: "the existing cascade (FieldVersion -> EntityFieldValue, both ON DELETE CASCADE) to purge the whole twin automatically"). `NoAction` on the required `FieldOptionId` is the exact in-repo precedent set by `EntityFieldValueConfiguration.cs:33-37`, whose comment at `:26-32` records that `NoAction` was chosen over `Restrict` as "the maximally passive, provider-uniform choice".

*Index naming.* PostgreSql's 63-character identifier limit already bites this table: `20260815235140_AddFieldDefinitionVersioningEntities.cs:279` carries `name: "IX_entity_field_values_tenant_id_entity_type_key_owner_entity_~"`. A child table named after both parents produces longer names that truncate the same way, risking a **collision between two distinct truncated identifiers** — a migration failure on PostgreSql only. Every index and FK on the new table must be named explicitly via `HasDatabaseName(...)`/`HasConstraintName(...)` to a deterministic sub-63-character name.

*Soft delete.* There is no global soft-delete query filter — `BaseDbContext.cs:115`: *"Global query filters for IsDeleted are intentionally NOT applied here"*, because of an Oracle EF Core provider limitation with booleans in filters. Every read helper in `Core.Infrastructure/Persistence/Repositories/Repository.cs` (`:31, :40, :52, :60, :75, :83, :91`) carries its own `.Where(e => !e.IsDeleted)`. Any new repository method for the child must repeat that predicate by hand.

---

### R2 — Keep `EntityFieldValue`'s unique index. Do not relax it. **Needs user confirmation.**

**Ruling.** `(TenantId, EntityTypeKey, OwnerEntityId, FieldDefinitionId)` stays `IsUnique()` exactly as it is at `EntityFieldValueConfiguration.cs:70-72`. MultiSelect writes **one** parent `EntityFieldValue` row per (owner, definition), with the multiplicity carried entirely by the child table.

**This narrows PD-3's literal wording and must be put to the user before the plan is written.** The locked user decision is the *storage shape* — child option table, not a separate MultiSelect table. That decision is implemented in full by R1. The "relax the unique index" clause travelled into PD-3 verbatim from the design spec's own bundled sketch (§8 Wave 1 note: *"relax the unique index and add a child value-option table (the structurally clean option), or give `MultiSelect` its own separate table entirely"*), where the two halves were offered as one package. Nothing in the code makes them one package.

**Reasoning — five independent reasons, any one of which is sufficient.**

1. **A child table does not need it.** One parent row plus N child rows preserves one-row-per-(owner, definition). Nothing in `EntityFieldValueConfiguration.cs:70-72` forces multiple parent rows for a child-table design.

2. **It is the only concurrency guard, for all five existing scalar types.** `SaveEntityCustomFieldValuesCommandHandler.cs:351-380` translates a `DbUpdateException` message-sniff into `Error.Conflict`. Its own comment at `:356-366` states the mechanism outright: the loser of a concurrent-first-save race *"now hits either unique index (`CustomFieldValueConfiguration.cs` or, since this task, `EntityFieldValueConfiguration.cs`) instead of an app-level pre-check"*. Drop the index and two concurrent first saves both succeed, silently creating two Text/Number/Boolean/Date/Select rows for the same (owner, definition). A pinning theory test hard-codes the index name in the Npgsql message at `SaveEntityCustomFieldValuesCommandHandlerTests.cs:851`.

3. **Every downstream read then returns one of the duplicates non-deterministically.** `GetEntityCustomFieldValuesQueryHandler.cs:168-170` collapses with `GroupBy(FieldDefinitionId)` → `OrderByDescending(v => v.TenantId.HasValue)` → `First()`; `GetBulkEntityCustomFieldValuesQueryHandler.cs:178-187` does the same nested two deep. The tie-break key is identical for two rows written under the same tenant, so the winner is whatever order the provider returns.

4. **It would permanently Block Wave 1's closure.** `ReconcileEntityFieldValuesQueryHandler.cs:281-285` computes `RowSetParity` as bidirectional Id-set equality between filtered source `CustomFieldValue` ids and `EntityFieldValue` ids. Extra parent rows land in `targetIdsMissingFromSource` and become a blocking reason (`:329-332`), verdict at `:352-356`. Step 1.5 Part B — the one irreversible migration in this programme's history — is gated on a Clean verdict from this exact report. A permanently-Blocked verdict forecloses Wave 1, not just Wave 3.1.

5. **PD-3's own rationale argues for keeping it.** PD-3 states the child-table choice *"keeps every value type in one table, so reconciliation, backfill and the read-cutover paths stay unified instead of forking in two."* Relaxing the index forks the row cardinality and forces exactly the reconciliation/backfill/cutover divergence PD-3 cites as its reason for choosing the child table.

**And there is no portable escape hatch.** A "unique except where the definition is MultiSelect" filtered index cannot be expressed on all three providers. PostgreSql supports a `WHERE` clause and SqlServer a filtered index — the shipped migrations already differ on this: PostgreSql `20260815235140_...cs:278-282` has no `filter:`, SqlServer `20260815235119_...cs:278-284` carries `filter: "[TenantId] IS NOT NULL"`. But the Oracle provider **accepts `HasFilter(...)` into the model and silently discards it at DDL generation**: `Oracle/20260815235130_...cs:279-283` carries the filter in source, while the generated script (line 865, `reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md` §2.1, reproduced empirically with no engine reachable) emits `CREATE UNIQUE INDEX ... ` with no `WHERE` anywhere. A partial index would therefore stay **fully unique on Oracle only** — enforcing exactly the constraint MultiSelect needs relaxed, with no error and no warning, invisible to PostgreSql apply-testing.

**Cost of this ruling: the wave's stated highest-risk task disappears.** PD-3's cost note calls the index relaxation Wave 3.1's highest-risk item and notes it "gets more expensive the longer `EntityFieldValue` accumulates rows". Under R2 there is no index change at all, so the unresolved populated-vs-empty question (§1.4) stops being load-bearing for it.

**If the user confirms the relaxation instead:** the plan must also, in the same wave, redesign `RowSetParity` to be cardinality-aware per definition, re-derive the concurrency guard (the app-level pre-check `:356-366` explicitly rejected as the wrong shape is the only observed alternative), and accept that Oracle cannot express a partial unique index. That is a materially larger and riskier wave.

---

### R3 — The child table carries no FK to `FieldVersion` or `FieldDefinition`

**Ruling.** `EntityFieldValueOption` has exactly two foreign keys. If a query needs the version or definition, it joins through `FieldOption.FieldVersionId` or through the parent.

**Reasoning.** A third FK to `FieldVersion` re-creates the multiple-cascade-path convergence that R1's delete behaviours were chosen to break — `FieldVersion → EntityFieldValueOption` direct plus `FieldVersion → EntityFieldValue (Cascade) → child (Cascade)`. That is a fourth instance of error 1785 on the same subgraph, and it would be rejected by SQL Server at DDL time while PostgreSql and Oracle accepted it. Denormalising the ids as plain non-FK columns is permitted; a real FK is not.

---

### R4 — Reconciliation must be extended in this wave, or MultiSelect drift is invisible to the gate that authorises the irreversible migration

**Ruling.** `ReconcileEntityFieldValuesQueryHandler` gains a child-set check with its own named, counted, **blocking** reason, alongside a widened `scalarsMatch`.

**Reasoning.** Today the report compares exactly: four scalar columns (`:203-206`), four join keys (`:221-224`), one single-`ValueOptionId` label round-trip (`:189-191`, `:238-250`), and Id-set parity (`:281-285`). Nothing else. Under R2 the parent row stays 1:1 and every existing check keeps working — but **a MultiSelect value that lost half its selected options in the dual-write would report a perfectly Clean verdict.** That is a false green on the last gate before an irreversible migration, which is precisely the failure class the R3 fix round and the C1/C2 adversarial findings were written to close (ledger, batch T4: *"a green verdict is read as permission to run an irreversible migration, so it must be impossible to obtain one by accident"*).

The check: for each target row whose version-stamped `ValueType` is MultiSelect, resolve the child rows' `FieldOptionId` set to labels (the same bulk `FieldVersion`/`FieldOption` lookup already done at `:19-38`, ordered by `SortOrder`) and compare against the source `CustomFieldValue.ValueText` split on the same delimiter R5 rules. Blocking, following the fix-round-2 precedent that promoted `LabelRoundTripMismatches` to a blocking condition (`:349-350`). Also add the child's `TenantId`-mirrors-parent assertion, closing the gap R1 names.

`scalarsMatch` (`:203-206`) gains the three new columns R6/R7/R8 introduce (`ValueDateOnly`, `ValueTimeZoneId`, `ValueLongText`). Without that, a drifted zone id or long-text value reconciles clean while producing a wrong read.

---

### R5 — MultiSelect dual-writes into the old shape as a newline-delimited label list

**Ruling.** MultiSelect writes the selected options' labels, in `SortOrder` order, newline-delimited, to `ValueText` on **both** `CustomFieldValue` and `EntityFieldValue`. The child rows on `EntityFieldValue` are the truth; `ValueText` is the parity carrier and the D12 fallback.

**Reasoning.** There is no third option while dual-write is live. `CustomFieldValue` has four scalar columns (`CustomFieldValue.cs:29-32`) and its own unique index (`CustomFieldValueConfiguration.cs:29-31`). Either MultiSelect serialises into `ValueText` on the old side, or it is exempted from dual-write — and exempting it immediately trips `sourceIdsMissingFromTarget` or `sourceValuesExcludedNoDefinitionTwin` and blocks the verdict. Live dual-write is **unconditional**: `SaveEntityCustomFieldValuesCommandHandler.cs:279` gates only on the definition having a Published `FieldVersion` twin — there is no feature flag and the constructor (`:34-60`) injects neither `_cutoverOptions` nor `_featureChecker`.

Newline-delimited is house convention, not invented: it is `CustomField.Options`'s own wire shape, parsed by `CustomFieldOptionsParser.ParseOptions`, which Step 2.5's `OneOfList` preset already reuses (ledger T6, ruling R8 of that step — *"the module's one genuine cross-feature code reuse in this whole step"*).

Byte-identical on both sides is a hard requirement, because `scalarsMatch` (`:203-206`) is raw `==`. One serialiser, called from both write paths — see R9.

**Consequence to state plainly:** this re-creates label-as-value on the old side. That is acceptable *only* because the old side already is the Smartsheet side (design spec §4.4: *"SCRIPE is currently on the Smartsheet side of that line"*) and is the table being retired. The new side stores ids. It also imposes a real cap: `ValueText` is 4000 wide and `FieldOption.LabelEn` is 200 (`FieldOptionConfiguration.cs:15`), so the worst case is ~19 selections. A `maxSelected` value is therefore not merely a config nicety — it is a storage constraint. R11 defers the knob; the plan must still enforce a hard ceiling.

---

### R6 — "Date as a true date" = a new `ValueDateOnly` column on both tables, plus a Core convention change, plus a separate re-runnable data-move command

**Ruling.**

1. Add nullable `ValueDateOnly` to **both** `EntityFieldValue` and `CustomFieldValue`. CLR type `DateOnly?`. Purely additive.
2. Add a `DateOnly` branch to `DatabaseConventions.ApplyConventions` so Oracle emits a date type rather than `NVARCHAR2(10)`.
3. `ValueDate` is **retained untouched** and becomes DateTime's column. Existing Date rows keep their residue there — it is the rollback safety net. Cleaning it belongs with Step 1.5 Part B.
4. The data move is a **separate, paged, idempotent, SuperAdmin-only ops command**, not SQL inside the EF migration.
5. Until that command has run everywhere, `DateValueTypeHandler.Project` reads `ValueDateOnly ?? ValueDate`.

**Reasoning.**

*Why a new column and not an in-place change.* Options (a) in-place, (b) new column, (c) display-only convention. (c) does not deliver the type — §4.3's whole point is that *"Birthdays, contract dates and invoice dates stored as `timestamptz` shift by a day at a zone boundary."* (a) is a two-table, three-provider conversion on possibly-populated data with zero apply evidence on two of them, and it destroys the rollback path. (b) is additive, so `Down()` is a `DROP COLUMN` and no data is at risk. Given §1.2 forces a column split anyway, (b) costs nothing extra.

*Why the Core convention change is unavoidable.* `DatabaseConventions.cs:59-93` has four branches — `bool`, `Guid`, `DateTime`, `string`. `DateOnly` matches none, so each provider's default mapping applies, and Oracle's default is `NVARCHAR2(10)` (proven shipped, §1.1(b)). An Oracle "date" that is a lexical string sorts correctly for ISO `yyyy-MM-dd` by accident but is not a date type: range predicates and date arithmetic become string operations, and nothing at the DB level prevents a malformed 10-character value.

*Recommended secondary Core fix.* `ApplyDateTimeConversion` (`:137-151`) currently **clobbers any module-set `DateTime` column type, app-wide**. That is a latent bug independent of this wave — no module can override a DateTime column type today and no test would catch the attempt. Making it (and `ApplyStringConversion`) skip properties that already carry an explicit column type is a small, strictly-safer change. Recommended, not required, since R6's `DateOnly` route does not depend on it.

*Why the data move is a command, not migration SQL.* Precedent: Step 1.3 shipped schema in a migration and data movement in `BackfillEntityFieldValuesCommandHandler` — a SuperAdmin-only `POST api/v{version}/custom-fields/ops/backfill-values` (`CustomFieldsOpsController.cs:62-68`, `[PermissionRequired("custom-fields.backfill-values")]`, class-level `[AdminOnly]` at `:26`, in-handler re-check at `:100-103`). A command can be run per environment, observed, and re-run; a migration `UPDATE` cannot be interrupted and cannot be sized against a row count nobody has. **New requirement versus that precedent: the command must page.** Neither the existing backfill nor the reconciliation query paginates — both materialise whole tables — and D10 (real row counts) has been open since Step 1.3.

*The cast is deterministic on all three providers, but only because the handler guarantees UTC.* `DateValueTypeHandler.cs:37-47` returns `DateTime.SpecifyKind(date, DateTimeKind.Utc)`, and `:60-71` parses with `DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal`, so an offset-bearing input is normalised and the offset discarded before EF sees it. Given that: PostgreSql must use `(value_date AT TIME ZONE 'UTC')::date` — **a bare `value_date::date` resolves against the session `TimeZone` setting and can shift the stored day**, and there is no in-repo evidence of what the deployed session `TimeZone` is. SqlServer `CAST(ValueDate AS date)` on `datetime2` involves no zone. Oracle `TRUNC(VALUE_DATE)` on `TIMESTAMP` involves no zone.

**NOT ESTABLISHED, and it must be closed before the plan is written:** whether `Oracle.EntityFrameworkCore` 10.23.26100 can map `DateOnly` to an Oracle date type at all, or whether it needs a value converter. The provider's current behaviour (`NVARCHAR2(10)`) suggests it has no `DateOnly` type mapping, and forcing `SetColumnType("DATE")` on a property the provider cannot map may fail at read/write rather than at DDL. Oracle's `DATE` is itself a date-with-second-precision, not a pure date — that is fine and is the correct Oracle mapping, but it is not a `DateOnly` round-trip without a mapping. No Oracle engine is reachable in this environment (`reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md` §2, §6). **Closable by reading the provider's type-mapping source; not closable by inference.** If it cannot be mapped, "Date as a true date" is not deliverable on Oracle in this wave and that must be recorded as a named deviation, not papered over.

---

### R7 — The DateTime zone id is a new `ValueTimeZoneId` column on **both** tables, per value, `HasMaxLength(100)`, validated by the existing `TimeZoneContext`

**Ruling.** Nullable `string ValueTimeZoneId`, `HasMaxLength(100)`, on `EntityFieldValue` **and** `CustomFieldValue`. Per-value, not per-definition. Validated via `Core.Application.Scheduling.TimeZoneContext.Create`. The `behavior: userLocal | dateOnly | tzIndependent` config knob from §4.3 is **not** shipped in this wave (R11).

**Reasoning.**

*Both tables, not just the new one.* The read cutover is off in every environment — `CustomFields:Cutover:Enabled` appears in **zero of the 11 appsettings files**, the option has no initializer (`CustomFieldsCutoverOptions.cs:17`), the gate is `GetEntityCustomFieldValuesQueryHandler.cs:160-164`, and the ledger states the same at `:1131-1133`. `CustomFieldValue` is therefore the live read source everywhere. A zone stored only on `EntityFieldValue` would make DateTime non-functional in every environment until a cutover nobody has enabled.

*100 characters is house precedent, verified.* `string TimeZoneId` at `IsRequired().HasMaxLength(100)` on five entities across two modules: `AvailabilityCalendarConfiguration.cs:23`, `AvailabilityExceptionConfiguration.cs:23`, `BlackoutConfiguration.cs:23`, `MaintenanceBlockConfiguration.cs:23`, `FacilityResourceProfileConfiguration.cs:35`. Nullable variants exist on `Branch.cs:17`, `Site.cs:18`, `LegalEntity.cs:18`. CustomFields has no timezone column on any of its nine entities today. 100 keeps Oracle at `VARCHAR2(100)`, far under the 4000 CLOB cliff (`DatabaseConventions.cs:153-168`); the longest real IANA id is ~32 characters.

*Reuse `TimeZoneContext`, do not write a second validator.* `TimeZoneContext.Create` (`:24-42`) validates via `TimeZoneInfo.FindSystemTimeZoneById` and returns `Error.Validation(ErrorCodes.InvalidTimezone, ...)` on a miss; `ErrorCodes.cs:99` already carries *"Timezone id is not a recognized IANA identifier"*. It lives in `Core.Application/Scheduling/`, which `CustomFields.Application` already references (`ILocalizer`, `Result`, `Error` all come from `Core.Application`), so wiring it is legal — the same boundary question the C2 fix round already answered for `ITenantInfoResolver`. There is no NodaTime anywhere in the backend (grep across `.cs`/`.csproj`/`.props`: zero hits).

*Honest caveat.* `FindSystemTimeZoneById` is host-tzdb-dependent, nothing in the repo pins or ships a tzdb version, and no test proves CustomFields' zone ids would validate identically across deployment targets. RFC 9557's own point — that a tzdata change moves the correct instant — is why the id is stored rather than an offset, and it is also why the id can later resolve differently. Record it; do not solve it in this wave.

*Per value, not per definition.* §4.3's storage column says *"UTC instant **plus** IANA zone id in a separate column"* — a storage column is per value row. §4.3's `behavior` knob is the definition-side concept, and it is deferred (R11).

---

### R8 — LongText gets its own unbounded column; cap 10,000 characters; no validators

**Ruling.**

1. New nullable `ValueLongText` column on **both** tables, with no `HasMaxLength` — rendering PostgreSql `text`, SqlServer `nvarchar(max)`, Oracle `CLOB`.
2. App-level cap of **10,000 characters**, enforced in `LongTextValueTypeHandler.Validate` before persistence, following `TextValueTypeHandler`'s own precedent (`:102` const, checked at `:61-68`).
3. `Text` keeps `ValueText` at 4000, unchanged.
4. **LongText carries no `ValidatorKind`.** `ValidatorKindOwnership.cs:92-99`'s Text-only gate is not widened in this wave.

**Reasoning.**

*Why not share `ValueText`.* Sharing means LongText is capped at 4000 — the same cap as Text — so the type is a taller textarea and nothing more. §4.3's "(Oracle-safe cap)" phrasing is the source of the ambiguity and reads as exactly this non-solution.

*Why not widen the shared `ValueText`.* It would retroactively remove Text's only database-level cap for **every existing Text value** — `TextValueTypeHandler.cs:102`'s app const would become the sole limit — and it would put every Text value on Oracle `CLOB`, which per §S-11 forecloses the btree expression indexes Wave 6 requires for filterable and sortable fields, for Text, permanently. Worst of the three.

*Oracle's cliff is binary and there is no middle.* `DatabaseConventions.cs:153-168`: `if (maxLength == null || maxLength > 4000) SetColumnType("CLOB") else SetColumnType($"VARCHAR2({maxLength})")`. `MAX_STRING_SIZE=EXTENDED` is set nowhere (grep across `src`: no matches). The module already exploits this deliberately — `CustomFieldConfiguration.cs:49`: *"R1: load-bearing -- Oracle emits CLOB above 4000 or when null (DatabaseConventions.cs), invisible on the other two providers."* CLOB is not exotic here: 107 `HasColumnType("CLOB")` columns already exist across the Oracle snapshots, including real user prose (`OracleCommunicationDbContextModelSnapshot.cs:188` `BodyHtml`, `:192` `BodyText`, both `text`/`nvarchar(max)` on the other two).

*CLOB actually fixes the Arabic problem, for LongText.* `NLS_LENGTH_SEMANTICS` is set nowhere — grep across `src`/`tests`/`tools` returns exactly two hits, both inside `TextValueTypeHandler`'s own doc comments (`:53`, `:396`) acknowledging its absence — so `DatabaseConventions.cs:165` emits bare `VARCHAR2(N)` = N **bytes**. Arabic (U+0600–U+06FF) is 2 bytes per character under AL32UTF8, so `VARCHAR2(4000 BYTE)` holds roughly 2000 Arabic characters while the app-level guard passes 4000. The handler names this gap itself at `:50-56`: *"multi-byte text (Arabic is a first-class locale here) can still trip ORA-12899 below 4000 characters."* Arabic is first-class in this module — `ar.json` ships per-type value errors at `:42, :44, :45`; `CustomField.cs:27` `LabelAr`, `:34` `PlaceholderAr`. CLOB is character-based, so a character cap on a CLOB-backed LongText is honest in both languages. **It does not close the gap for `Text`**, which keeps `VARCHAR2(4000 BYTE)`; that remains an open, separately-tracked defect.

*The cap number is a judgement, not a citation.* Declaring it (rather than leaving `maxLength` null) gives PostgreSql and SqlServer a real constraint and confines the CLOB degradation to Oracle. 10,000 is chosen against the bulk-read payload arithmetic: `GetBulkEntityCustomFieldValuesQueryHandler` materialises up to 100 owners × N definitions with no projection, so one LongText field at 10,000 characters is a ~1 MB response ceiling for a single-field table. There is no in-repo or external precedent for this number and I am not going to pretend otherwise — the plan should re-check the arithmetic against the real bulk-read shape before committing to it. Nothing indexes or searches `ValueText` today (`EntityFieldValueConfiguration.cs:64-72` indexes only `TenantId`, `FieldDefinitionId`, `FieldVersionId`, `ValueOptionId` and the composite; `CustomFieldSearchSpec.cs:18-23` searches definition columns only), so no index breaks.

*Why no validators, against Step 2.5's D4.* Step 2.5's D4 said to scope validators to Text and *"extend to `LongText` naturally whenever that type ships."* That ruling predates a fact discovered later in the same step: the ledger records that **the regex-timeout catch path is structurally untested and likely permanently so**, because *"Every pattern in `ValidatorPresets.cs` is length-capped (by its own per-kind `MaxLengthFor` entry, checked before the pattern ever runs) and anchored, so a genuine `RegexMatchTimeoutException` is unreachable through `Validate`."* That entire conclusion — reached independently by two separate tasks — rests on every input being length-capped well below anything pathological. At LongText's sizes it has to be re-derived, and five of the thirteen kinds return `null` from `MaxLengthFor`, meaning the only ceiling ahead of them would become the type's own global cap. That is an S-1 security re-analysis, and it should not ride along inside a three-provider schema wave. Record it as an explicit scope boundary, the way R10 recorded no-retro-validation. A partial widening (the five non-regex kinds, which never touch the timed harness per ledger T6) is possible later but needs a per-kind × per-type applicability matrix that does not exist.

---

### R9 — `IValueTypeHandler` is widened once, via a column abstraction — and MultiSelect's option writes stay handler-external, but through **one** shared helper

**Ruling.**

1. Replace `Write(object?, Action<string?>, Action<decimal?>, Action<bool?>, Action<DateTime?>)` and `Project(string?, decimal?, bool?, DateTime?)` with a single column-set abstraction covering all seven scalar columns (`ValueText`, `ValueNumber`, `ValueBoolean`, `ValueDate`, `ValueDateOnly`, `ValueTimeZoneId`, `ValueLongText`).
2. Do **not** put the option set in the contract. Extract the option-resolution logic into one shared helper serving Select's single id and MultiSelect's child rows, called from both write paths.
3. `Parse` needs no signature change, but `MultiSelectValueTypeHandler.Parse` must **not** delegate to `ValueTypeParsing.ExtractScalar`.
4. `IsEmpty` needs no change; MultiSelect must override it so `[]` is empty.
5. Replace `SelectOptionsOwnership.OwnsOptions`'s concrete-class test with `handler.Descriptor.HasOptions`.

**Reasoning.**

*Why the abstraction, not a 5th positional parameter.* This wave alone adds three scalar columns. Wave 3.2 brings `Phone` (E.164 **plus** a separate ISO-3166 region column, §4.3 Tier B) and `Currency` (minor-units integer **plus** a currency code) — two more multi-column types. Wave 3.4 brings `File`/`Image` (a media reference id). Wave 4 brings `EntityReference` (`(targetEntityTypeKey, targetId)`). A positional signature would be broken at least four more times, each time touching six implementation sites: `TextValueTypeHandler.cs:541, :550`, `NumberValueTypeHandler.cs:46-55`, `BooleanValueTypeHandler.cs:45-54`, `DateValueTypeHandler.cs:49-58`, `SelectValueTypeHandler.cs:69-78`, plus the test fake at `ValueTypeHandlerRegistryTests.cs:23-24`. Widening once, to a shape that absorbs future columns, is one breaking change instead of five. `Project`'s return type is already `object?` and the wire field is already `object?` (`EntityCustomFieldValueResponse.cs:23`), so the read side needs no signature change to return a composite.

*Two requirements the abstraction must satisfy.* First, the old-shape (`CustomFieldValue`, four columns today, seven after this wave) and new-shape (`EntityFieldValue`) targets must be distinguishable at compile time or fail loudly — never silently drop a column on the old side, because `scalarsMatch` would then report drift on every row of the affected type. Second, adding a column must not change the signature again.

*Why the option set stays out of the contract.* `SaveEntityCustomFieldValuesCommandHandler.cs:305-310` states the existing decision explicitly: *"Select's `ValueOptionId` resolution is intentionally NOT part of `IValueTypeHandler.Write`: Write only knows the 4 shared scalar columns, not `EntityFieldValue`'s Select-specific `ValueOptionId` column."* That reasoning holds for the child table too. But the logic is currently **duplicated** across `SaveEntityCustomFieldValuesCommandHandler.cs:319-338` and `BackfillEntityFieldValuesCommandHandler.cs:252-289`, and the ledger already records these as *"two independent code paths that happen to agree today (a future drift risk)"*. Adding MultiSelect to both by hand makes it four. Extract one helper; the drift risk closes as a byproduct.

*`Parse` is the hidden blocker.* `ValueTypeParsing.ExtractScalar` returns `(null, false)` for `JsonValueKind.Array` and `Object` (`:15-43`), and the caller turns `false` into a 422 at `SaveEntityCustomFieldValuesCommandHandler.cs:194-205`. All five handlers delegate to it — by choice, not by contract, since `Parse` is a per-handler member. So a MultiSelect array payload is rejected before `Validate` runs. The fix is a non-delegating `Parse` on the one handler. Cheap, but invisible until the first end-to-end test.

*`OwnsOptions` — the fix already exists in the codebase and just is not wired.* `SelectOptionsOwnership.cs:61-62` is `registry.TryGet(type, out var handler) && handler is SelectValueTypeHandler`. Meanwhile `ValueTypeDescriptor` already carries a `HasOptions` bool, and its own doc comment says: *"Distinct from, but consistent with, `SelectOptionsOwnership.OwnsOptions` — that helper answers the same question for backend validation/write logic; this field answers it for frontend presentation. Both must agree per type, but neither is implemented in terms of the other."* Implementing one in terms of the other converts a concrete-class test into a capability flag, removes a hand-edit from every future options-owning type, and eliminates the "both must agree" hazard that currently has no enforcement. Nine call sites route through `OwnsOptions` (`CreateCustomFieldCommandHandler.cs:177`; `UpdateCustomFieldCommandHandler.cs:118, :180`; `RepairFieldDefinitionTwinsCommandHandler.cs:179`; `SaveEntityCustomFieldValuesCommandHandler.cs:319`; `BackfillEntityFieldValuesCommandHandler.cs:258`; `GetEntityCustomFieldValuesQueryHandler.cs:222`; `GetBulkEntityCustomFieldValuesQueryHandler.cs:244`; `ReconcileEntityFieldValuesQueryHandler.cs:189-191`) and none of them changes.

---

### R10 — Add an enum-driven backend completeness gate **before** adding any type

**Ruling.** Wave 3.1's first task is a test that resolves handlers from the real DI container and asserts exactly one handler per `Enum.GetValues<CustomFieldValueType>()` member, with a non-vacuousness proof (add a probe member, observe the specific failure, revert) following the Step 2.5 T8 precedent.

**Reasoning.** `ValueTypeHandlerDescriptorTests.cs:51-65` (`Descriptor_ShouldCoverAllFiveKnownValueTypes_ExactlyOnce`) asserts against `AllHandlers()`'s hand-maintained literal list (`:29-40`), not against the enum. Grep confirms no `Enum.GetValues` anywhere in the module or its tests. Adding an enum member and forgetting the handler, the DI line (`DependencyInjection.cs:53-57`), or the Descriptor produces **zero failing unit tests** — the only backstop is a runtime 422. The frontend has real throwing gates (`renderCustomFieldControl.test.tsx:466-472`, `formatCustomFieldValue.test.tsx:136`) and the backend does not. This wave adds four types at once, which is exactly when a silent partial registration is most likely. `KnownFieldConfigTypes` (`:26-27`), the `HasOptions` invariant (`:106-112`) and the `HasPlaceholder` invariant (`:114-122`) all need updating in the same task — DateTime with `HasPlaceholder: false` fails the last one outright.

---

### R11 — No per-type config knobs ship in this wave; do not revive 2.3b

**Ruling.** LongText `maxLength`/`rows`, Date `min`/`max`/`defaultToday`/`displayFormat`, DateTime `behavior`, MultiSelect `minSelected`/`maxSelected` are all out of scope. Caps are code-owned constants (R5's storage ceiling, R8's 10,000).

**Reasoning.** There is no config plumbing on either tier. `FieldVersion.ConfigJson` is a provisioned-but-inert column — single write site nulls it unconditionally, zero reads anywhere (design spec §8 Wave 2 row 2.3) — and 2.3b, the real implementation, is deferred with no owner. `IValueTypeHandler.Validate` receives `CustomField` (`:56`), whose full column list (`CustomField.cs:16-57`) has no length, range or behaviour column, and never receives `FieldVersion`. On the frontend the definition-authoring form has **zero** per-type config knobs (`InlineAddCustomFieldDialog.tsx:110-178` is the complete field list; `CustomFieldListView.tsx:282-344` create and `:384-418` edit are the same set), `FieldConfig.maxLength`/`rows` exist (`generic-form.tsx:150, :125`) but the mapper never populates them (`customFieldsCrudIntegration.tsx:26-56`) and the DTO carries neither (`CustomFieldValueModel.ts:15-27`).

Step 2.5 set the governing precedent: when a type needed per-definition configuration, it added two narrow nullable columns to `CustomField` rather than reaching for `ConfigJson` (ledger T1, ruling D1 of that step). Wave 3.1 should follow it *if and when* a knob becomes genuinely necessary — and should note the debt it inherits: R13 records `ValidatorKind`/`ValidatorParam` as the module's first unmirrored `CustomField` columns, which Step 1.5 Part B must carry forward manually or *"the entire validator feature silently disappears the day that cutover ships."* Adding more definition-side columns compounds that. Shipping four types knob-less does not.

---

## 3. THE MIGRATION — this wave's defining risk

### 3.1 What changes, per provider

**Purely additive. Every item below is `ADD COLUMN` or `CREATE TABLE`.**

| # | Change | PostgreSql | SqlServer | Oracle |
|---|---|---|---|---|
| 1 | Table `EntityFieldValueOption` | `entity_field_value_options` | `EntityFieldValueOptions` | `ENTITY_FIELD_VALUE_OPTIONS` |
| 2 | `ValueDateOnly` on `EntityFieldValue` + `CustomFieldValue` | `date` | `date` | **NOT ESTABLISHED** — see R6 |
| 3 | `ValueTimeZoneId` on both | `character varying(100)` | `nvarchar(100)` | `VARCHAR2(100)` |
| 4 | `ValueLongText` on both | `text` | `nvarchar(max)` | `CLOB` |
| 5 | `CustomFieldValueType` 5 → 9 members | no DDL (persisted as `integer`) | no DDL | no DDL |

Child-table column types follow the same conventions: `Guid` → `uuid`/`uniqueidentifier`/`RAW(16)` (`DatabaseConventions.cs:129-136`); `OptionLabelSnapshot` at 200 → `VARCHAR2(200)` on Oracle, safely under the 4001 CLOB cliff.

**No index is altered.** Under R2 the existing composite unique index is untouched on all three providers — which matters, because it has **three different physical shapes today**: PostgreSql unfiltered (`20260815235140_...cs:278-282`), SqlServer filtered `WHERE [TenantId] IS NOT NULL` (`20260815235119_...cs:278-284`), and Oracle authored-with-a-filter-but-generated-unfiltered (`20260815235130_...cs:279-283` vs. generated script line 865). "Relax the index" would have been three different DDL operations, not one.

### 3.2 What is NOT additive

**One thing: the Date data move.** Existing Date values live in `ValueDate`; after this wave the Date handler writes `ValueDateOnly`. Without a move, every pre-existing Date value reads back through R6's `ValueDateOnly ?? ValueDate` coalescing fallback — correct, but it means the day-shift persists for old rows and is fixed only for new ones. So the move is required for the type to be true.

**Saying it loudly: the move writes to existing rows in two live tables across three providers, and it is the only step in this wave that touches data that already exists.**

**What that implies for rollback.** Because the move writes to a **new** column and leaves `ValueDate` untouched, rollback is still clean:

- **Schema rollback:** `Down()` drops one table and three columns per table. Nothing is lost.
- **Data rollback:** dropping `ValueDateOnly` discards only the derived copy. The source data was never modified. There is no lossy step anywhere in this wave.
- **MultiSelect child rows:** dropping the table loses them, but no MultiSelect definition can exist before this wave ships, so a rollback of a fresh deploy loses nothing that existed before it.

**This wave, ruled this way, contains no irreversible step.** That is a deliberate contrast with Step 1.5 Part B, and it is the main reason R2 and R6 are shaped as they are. It should be stated as an exit-gate criterion, not just an outcome.

**The move must not be migration SQL.** Reasons in R6: it must be paged, observable and re-runnable, and nobody has the row counts (D10, open since Step 1.3). A migration `UPDATE` is none of those.

### 3.3 SQL Server error 1785 — the new child table's FKs

Error 1785 rejects any two-or-more paths carrying `CASCADE`, `SET NULL` or `SET DEFAULT` that converge on the same table. **SQL Server counts `SET NULL` as a cascading action, identically to `CASCADE`** — this is the fact that produced the second Step 1.1 defect (ledger W1-11).

**Cascading edges in the module today** (verified by direct read of every configuration):

| Edge | Behaviour | Counted by 1785? | Evidence |
|---|---|---|---|
| `FieldVersion → FieldDefinition` | `Cascade` | Yes | `FieldVersionConfiguration.cs:26-30` |
| `FieldOption → FieldVersion` | `Cascade` | Yes | `FieldOptionConfiguration.cs:22-26` |
| `EntityFieldValue → FieldVersion` | `Cascade` | Yes | `EntityFieldValueConfiguration.cs:39-43` |
| `EntityFieldValue → FieldDefinition` | `NoAction` | No | `:33-37` (was `Cascade` → `Restrict` → `NoAction`; W1-9a/W1-9b) |
| `EntityFieldValue → FieldOption` | `ClientSetNull` | No — emits `ON DELETE NO ACTION` | `:59-62` (was `SetNull`; W1-11/W1-12) |

All three provider snapshots agree on this graph (`PostgreSqlCustomFieldsDbContextModelSnapshot.cs:1023-1045`, `SqlServer…:1027-1049`, `Oracle…:1027-1049`).

**The naive child design reproduces the 1785 shape a third time.** With `EntityFieldValueOption` carrying `Cascade` on both FKs, deleting one `FieldVersion` row reaches the child by **two** cascading routes:

```
FieldVersion --Cascade--> EntityFieldValue --Cascade--> EntityFieldValueOption   (path 1)
FieldVersion --Cascade--> FieldOption      --Cascade--> EntityFieldValueOption   (path 2)
```

That is structurally identical to the W1-11 defect. And one level up, `FieldDefinition --Cascade--> FieldVersion` feeds both branches, so the convergence exists from two principals, not one. **PostgreSql and Oracle accept this DDL; SQL Server rejects it statically at migration time.** Neither of the two prior instances was caught by a task-scoped review — W1-9a was caught in its own task's review, W1-11 only in the final whole-branch review, *"because no single task's review could see both halves, since the two FKs were added in different tasks."* Both escaped PostgreSql apply-testing entirely.

**R1's resolution, traced.** `child → EntityFieldValue = Cascade`, `child → FieldOption = NoAction`:

```
FieldVersion --Cascade--> EntityFieldValue --Cascade--> EntityFieldValueOption   (path 1, cascading)
FieldVersion --Cascade--> FieldOption      --NoAction-> EntityFieldValueOption   (path 2, terminates)
```

Exactly one cascading path converges on the child. Valid on SQL Server. Real-world behaviour preserved: deleting a definition still purges the child transitively via `FieldVersion → EntityFieldValue → child`, which is the route `DeleteCustomFieldCommandHandler.cs:68-81` already depends on.

**The cost of the fix, stated honestly.** `NoAction` on the required `FieldOptionId` means a **hard delete** of a `FieldOption` with live child rows raises a real FK violation instead of cascading. Reachability:

- Nothing hard-deletes a `FieldOption` today. Both `UpdateCustomFieldCommandHandler.cs:207-220` and `RepairFieldDefinitionTwinsCommandHandler.cs:201-211` mark surplus options `Deactivated`, never `DeleteRange` — deliberately, because `FieldOptionConfiguration.cs:29`'s `(FieldVersionId, Key)` unique index is unfiltered on every provider.
- **But** `SoftDeleteCleanupJob` hard-deletes any `ISoftDeletable` past the retention cutoff using raw `ExecuteDeleteAsync` (`:160-170`), which bypasses EF's change tracker entirely, auto-discovering every `ISoftDeletable` type by reflection and topologically sorting by FK metadata (`:173-235`). Every CustomFields entity is `ISoftDeletable` via `Core.Domain.Primitives/Entity.cs:9`. So if a `FieldOption` is ever soft-deleted, the job will eventually hard-delete it — and a child row that was **not** itself soft-deleted past the cutoff will block it with a real FK violation.
- This is the same hazard W1-12 already accepted for `EntityFieldValue.ValueOptionId`: *"a future raw-SQL/bulk delete would hit a real FK violation instead; no live consumer today (grep-confirmed)."* The child does not create a new class of hazard — but it makes the FK **required** rather than optional, so the only repair is deleting the child row, not nulling a column.

**Two constraints the plan must carry.** (1) Preserve the Deactivated-never-deleted convention for `FieldOption` — Wave 3.1 must not introduce any `FieldOption` soft-delete. (2) If any future path does soft-delete a `FieldOption`, it must soft-delete its child rows in the same unit of work, or the retention job throws. Verify the topological sort's ordering with the new table present (`SoftDeleteCleanupJob.cs:173-235`) rather than assuming it.

### 3.4 Populated or empty — and why it now matters less

The two authorities in the ledger contradict each other: PD-3's cost note (`:1237-1244`) assumes the backfill populated `EntityFieldValue`; the Step 1.4 section (`:718`) records the backfill's execution as unconfirmed anywhere. Neither can be resolved from source. Both are consistent with one fact: **the module seeder is a stub** — `CustomFieldsModuleSeeder.cs:22-36`'s `SeedAsync` body is a logger plus the commented placeholder `// await MyEntitySeeder.SeedIfEmptyAsync(context, logger, ct);` at `:33` — so no rows come from seeding anywhere.

Under R2 and R6 the answer no longer gates the schema work: every DDL step is additive and the one data-touching step is a paged command. It still gates how long that command takes and whether it needs a maintenance window. Recommend the plan ships a read-only pre-flight count endpoint alongside the command rather than requiring the answer up front.

### 3.5 Provider verification — say the quiet part

`EntityFieldValue` has **never been created against a real SqlServer or Oracle engine**. Ledger W1-9a (`:508`), W1-9b (`:509`), W1-12 (`:512`) all record PostgreSql only; Step 2.5 T1 (`:1288`): *"PostgreSql applied for real (`scripe db update`); SqlServer/Oracle verified by structural DDL inspection only — no engine reachable in this environment, stated honestly rather than implied."* The Oracle finding records *"no database engine of any kind reachable"* (§6).

Wave 3.1 will be the **third consecutive** schema change shipped to those providers with zero apply evidence, and the **first that is not purely a column add** — it adds a FK-bearing table. The two prior 1785 defects are direct evidence that structural inspection alone has already failed to catch a SqlServer-fatal error twice on this exact subgraph. The mitigation available without an engine is `dotnet ef migrations script` per provider (the offline technique the Oracle finding used), read line by line for the new table's FKs and the new columns' types. That is not equivalent to an apply. Say so in the exit gate.

None of the six CustomFields integration test suites has ever executed — Docker has been absent for seven consecutive steps. Whatever coverage this wave writes for the child table and the three providers is static-review-only until a Docker-capable machine exists.

---

## 4. WHAT BREAKS

### 4.A Under R2 (index kept) — code that must change

| # | Site | Assumption | What it needs |
|---|---|---|---|
| 1 | `SaveEntityCustomFieldValuesCommandHandler.cs:303` (`efv.ValueOptionId = null;`), `:319-338` (single `FirstOrDefault`) | Exactly one option per value row | MultiSelect branch writing/diffing child rows, via R9's shared helper |
| 2 | `BackfillEntityFieldValuesCommandHandler.cs:252-289` | Same, hand-mirrored copy | Same helper — closes the ledger's recorded drift risk |
| 3 | `IValueTypeHandler.cs:65-66, :73` | Four scalar columns | R9 widening; 5 handlers + `ValueTypeHandlerRegistryTests.cs:23-24` fake |
| 4 | `GetEntityCustomFieldValuesQueryHandler.cs:199, :208` | 4-arg `Project` | Widened call. `:168-170` GroupBy/First stays valid under R2 |
| 5 | `GetBulkEntityCustomFieldValuesQueryHandler.cs:259, :264` | Same | Same. `:178-187` stays valid |
| 6 | `EntityFieldValueRepository.cs:18-32` | No `.Include`; plain filtered `AsQueryable()` | Child rows are never loaded. Needs an `Include` or a second bulk query on every read path |
| 7 | `ReconcileEntityFieldValuesQueryHandler.cs:203-206, :238-250` | 4 scalars, one option id | +3 scalars, + child-set check (R4) |
| 8 | `SelectOptionsOwnership.cs:61-62` | `handler is SelectValueTypeHandler` | `Descriptor.HasOptions` (R9). Without this, **every MultiSelect definition is rejected at creation** by `ValidateOptionsOwnership` `:72-92` |
| 9 | `ValueTypeParsing.ExtractScalar` (`:15-43`) via `MultiSelectValueTypeHandler.Parse` | Arrays are not a valid scalar shape | Non-delegating `Parse` on that one handler |
| 10 | `DeleteCustomFieldCommandHandler.cs:68-81` | Purge rides the `FieldVersion → EntityFieldValue` cascade | Inherited by the child under R1 — **verify, do not assume** |
| 11 | `EntityFieldValueConfiguration.cs` / `CustomFieldValueConfiguration.cs` | 4 value columns | +3 columns each; no index change |
| 12 | 3 provider snapshots + `CustomFieldsDbContext` | — | New table, new `DbSet`, new columns |
| 13 | `ValueTypeHandlerDescriptorTests.cs:26-27, :29-40, :106-112, :114-122` | 5 handlers, 5 fieldConfigTypes, HasOptions⇔Select, HasPlaceholder | R10 |
| 14 | `SoftDeleteCleanupJob.cs:173-235` | Auto-discovers by reflection | No code change; the resulting delete **order** must be verified with the new table present |
| 15 | Frontend: `CustomFieldValueModel.ts:7, :26, :56`; `customFieldsExtension.tsx:30`; `valueTypeRegistry.ts:97, :158-164`; `renderCustomFieldControl.tsx:70-72, :181, :205, :295, :369`; `formatCustomFieldValue.tsx:81-110`; both gate tests + both `toHaveLength(5)`; 2 locale files | Scalar value, 5 types | §5 |
| 16 | 9 view models (`useTemplateFormViewModel.ts:138`, `useDsrViewModel.tsx:152`, `useStudioViewModel.ts:863`, `useWebhookFormViewModel.ts:139`, `useLeadsViewModel.ts:108`, `useFeatureDefinitionFormViewModel.ts:91`, `useTenantPlanCreateViewModel.ts:76`, `useTenantPlanEditViewModel.ts:61`, `useDefinitionsViewModel.ts:97`) + `generic-crud-view.tsx:625` | `raw === "" ? null : raw` | `[]` is not `""` — all ten send an empty array instead of a clear |

**Needs no change, verified:** `AppJsonContext.cs:22-53` registers no CustomFields DTO, so response serialization is reflection-based and an array-shaped value needs no serializer registration. `FieldConfig["type"]` (`generic-form.tsx:86-114`) already carries `"textarea"`, `"multi-select"`, `"datetime"` and `"datetime-local"` — no core union widening. `SweepOrphanedFieldDefinitionTwinsCommandHandler` and `RepairFieldDefinitionTwinsCommandHandler` never touch `EntityFieldValue` (grep-confirmed; the latter mentions it only in doc comments at `:23, :113, :226, :243`).

### 4.B If the index were relaxed — the evidence behind R2

| Site | Consequence |
|---|---|
| `SaveEntityCustomFieldValuesCommandHandler.cs:351-380`, comment `:356-366` | The only concurrency guard for **all five existing scalar types** disappears; concurrent first saves both succeed |
| `SaveEntityCustomFieldValuesCommandHandlerTests.cs:851` | Pins the index name in the Npgsql message; fails |
| `GetEntityCustomFieldValuesQueryHandler.cs:168-170` | `GroupBy…First()` returns a duplicate non-deterministically (tie-break `TenantId.HasValue` is identical) |
| `GetBulkEntityCustomFieldValuesQueryHandler.cs:178-187` | Same, nested two deep |
| `ReconcileEntityFieldValuesQueryHandler.cs:281-285, :329-332, :352-356` | `RowSetParity` permanently Blocked ⇒ **Step 1.5 Part B foreclosed** |
| `BackfillEntityFieldValuesCommandHandler.cs:145, :222-226, :241-250` | Id-identity idempotency (`Id = source.Id`) has no meaning for a second parent row |
| Oracle | A "unique except MultiSelect" filtered index silently stays fully unique |

---

## 5. UI/UX

### 5.0 Two facts that frame all four

**The two edit paths are at different maturity levels and must move together.** `GenericForm` already renders `textarea` (`:765-782`), `multi-select` (`:702-748`) and `datetime-local` (`:871-884`). `renderCustomFieldControl` renders none of them — it has branches for `switch` (`:111`), `date` (`:127`), `select` (`:145`) and a fallthrough to `<Input type="text">` (`:205-221`). If only `GenericForm` is updated, the **8 bespoke consumer sites** silently render every new type as a plain text input: editable, savable, and wrong.

**The unknown-type fallback is a silent text input, not the visibly-degraded read-only chip §4.2 mandates.** `customFieldsCrudIntegration.tsx:51` is `VALUE_TYPE_CATALOG[data.valueType]?.fieldConfigType ?? "text"`; `formatCustomFieldValue.tsx:108-109` is `default: return String(value)`. So a backend-first deploy of any Wave 3.1 type presents a working-looking control over an unsupported type. **Ship both tiers in one deploy, or fix the fallback first.**

---

### 5.1 LongText

**Exists.** `core/ui/textarea.tsx` — 36 lines, a bare styled `<textarea>`, no counter, no `maxLength` UI, no `rows` default. `GenericForm`'s textarea branch (`:765-782`) supplies `rows={field.rows || 4}` and `dir={direction}`. The only character counter in the codebase is `generic-form.tsx:608-610` (`counted`, gated to `text`/`textarea` with a `maxLength`), rendered at `:992-996`.

**Must build.** A branch in `renderCustomFieldControl`. A character counter the 8 bespoke sites can use — which means **lifting** `GenericForm`'s counter into a shared component, not duplicating it. `renderCustomFieldControl`'s `Input` branch sets no `dir` at all while `GenericForm`'s textarea branch does; close that asymmetry in the same edit.

**WAI-ARIA.** No special pattern — a plain `<textarea>` with `<Label htmlFor>`, which genuinely works here (unlike `GenericSelect`, §5.2). The counter is `aria-live="polite"` and referenced by `aria-describedby`. **Throttle the announcement**: announcing on every keystroke is the classic character-count a11y failure. Announce only on entering the last 10% and on crossing the limit.

**Opinionated interaction call: do not put `maxLength` on the textarea.** A hard `maxLength` silently swallows pasted content past the cap with no feedback — the single most-complained-about textarea behaviour. Let the user over-type, show the counter go negative and red, and block submit with a real error naming the overage. This is GOV.UK's character-count behaviour and it is the right one. It also matches the backend posture: R8's cap is enforced server-side and returns a 422, so client truncation would hide a real rejection rather than prevent it.

**RTL.** `dir={direction}`, logical properties only per `AGENTS.md:23` (`text-end`, never `text-right`) — the PR checklist at `SCRIPE_FRONTEND_DESIGN_BAR.md:795` greps for exactly these. **Allow vertical resize only** (`resize-y`); horizontal resize breaks RTL layouts and grid columns. There is no LTR-pin rule for textareas — the only two pinned families are `Switch` (`switch.tsx:173-187`, pinned on the Radix Root, not a wrapper, because a wrapper broke the `peer` selector) and OTP digit runs (`input-otp.tsx:10, :39`). LongText is body text; it follows `direction`.

---

### 5.2 MultiSelect

**Exists, and it is mature.** `GenericSelect type="multi"` (`generic-select.tsx:37, :181`) with toggle semantics (`:238-251`), per-chip remove (`:253-257`), clear-to-`[]` (`:263`), Select-All over displayed options (`:266-271`); chips and a `+N` overflow popover (`select-trigger.tsx:106-107, :158-183, :185-227`); Select-All/Clear-All in the panel (`select-panel.tsx:174-190`); `aria-multiselectable` correctly on the listbox (`:172`); a polite live region announcing result counts (`:166-170`); an always-mounted `CommandInput` (`:156-162`, sr-only when not searchable — the comment records that ~40 single-selects were keyboard-inoperable without it); five distinct panel states (`:79-121`); and first-class `aria-label`/`aria-labelledby` on the trigger (`select-trigger.tsx:118-142`), added by Step 2.2 Task 7b. ~18 live call sites.

**Must build.**
- **Value threading.** `renderCustomFieldControl.tsx:70-72`'s `toFieldInputValue` returns `String(value)`, and `:181` feeds it to `GenericSelect`, whose multi-detection is `Array.isArray(value)` (`generic-select.tsx:181`). `String(["a","b"])` is `"a,b"` — array-ness is destroyed at the boundary. A new branch that passes the array through untouched.
- **Client-side membership validation.** `validateSelectCustomFieldValue` is hard-gated `if (fc.type !== "select") return null;` (`:295`) and checks a single scalar against labels (`:306-314`); `assertSelectCustomFieldValuesValid` has the same guard at `:369`. MultiSelect silently returns valid across all 9 wired save flows. Generalize both to accept an array — otherwise every bad MultiSelect payload becomes a round-trip 422, reopening exactly the gap Step 2.2's final review closed for Select.
- **The clear convention.** `[]` is not `""`. All ten sites (§4.A row 16).

**WAI-ARIA pattern: Listbox, multi-selectable** — not Combobox. The trigger is a disclosure; the panel's cmdk input is a filter affordance.

**The conformance gap, stated precisely and then deferred.** For a multi-selectable listbox, `aria-selected` on an option must mean *chosen*. cmdk emits `aria-selected` on every `CommandItem` to convey its own **keyboard highlight**, overwriting anything passed in. `select-option-row.tsx:74-77` documents this verbatim: *"cmdk owns `aria-selected` on its rows and uses it for the KEYBOARD highlight, overwriting anything passed in."* The substitutes are an `aria-hidden` checkbox glyph (`:62-68`) and an sr-only `"selected"` span (`:78`). That is not the APG contract. Compounding it, one open control has **two** `role="combobox"` elements pointing at the same listbox: our trigger div (`select-trigger.tsx:122`) and cmdk's own always-mounted input.

**Ruling: do not fix this inside Wave 3.1.** The clean fixes are either owning the listbox rows outright, or switching the rows to `role="checkbox"`/`aria-checked` inside a `role="group"` — a legitimate alternate multi-select presentation that does not collide with cmdk's `aria-selected`. Either is a shared-component change with blast radius across ~18 call sites and no automated a11y gate to catch a regression. Ship MultiSelect on the existing component; **record the gap explicitly against Wave 5's WCAG 2.2 AA exit gate, and extend that gate's named scope** — it currently names only the option editor and the entity picker, not the value controls.

**Opinionated interaction calls.**
- **Store selection order; render in option order.** The child table's `SortOrder` records the order the user picked (information you cannot recover later), while the display uses the admin-authored `FieldOption.SortOrder` so a table column is scannable and a value looks the same on every record. Store more, display stable.
- **Chips, not a comma string, on the read side.** `formatCustomFieldValue` must render chips; `String(value)` on an array produces `"a,b"` and is indistinguishable from a Text value containing a comma.
- **No debounce change here.** MultiSelect's options are inline from the definition, not server-fetched, so `generic-select.tsx:138`'s 300 ms default never runs. §5.3's "300 ms is the harmful boundary" ruling lands in Wave 4's entity picker, not this wave. Do not cite it as a Wave 3.1 item.
- **Table cells need a rendering hook they do not have.** `customFieldsExtension.tsx:254` is a hardcoded `definition.valueType === "Number"` test for `className`. A MultiSelect cell has no way to declare chip rendering or truncation through that path.

**RTL: already clean, verified.** `select-trigger.tsx:114` `-me-1`, `:162` `pe-1 ps-2`, `:244` `ms-auto`; `select-option-row.tsx:58` `ps-8`, `:59` `marginInlineStart`, `:61` `absolute start-2`, `:114` `rtl:rotate-180`, and `:127-129` documents why truncation is CSS rather than substring (*"cuts at the wrong place in Arabic"*). The panel is a Radix `PopoverContent` with `dir` threaded (`popover.tsx:44-60`). Nothing to do.

**One inherited cost worth naming.** Setting `hasOptions: true` for MultiSelect automatically reveals the one-per-line Options textarea (`InlineAddCustomFieldDialog.tsx:152-161`; identical at `CustomFieldListView.tsx:317-318` and `:417-418`) — the Smartsheet pattern §5.2 explicitly rejects. That ships it for a second type, doubling the surface Wave 5's repeatable-row option editor must migrate.

---

### 5.3 DateTime

**Exists.** `DatePicker type="datetime-local"` (`date-picker.tsx:41`, behaviour branches at `:184, :251, :371`; `formatDisplayValue` adds hour/minute at `:251-255`). A bare `<input type="time">` inside `CustomCalendar` (`custom-calendar.tsx:948-953`).

**Does not exist, at all.** A timezone picker. The only timezone selector in the product is a hardcoded 12-entry list local to the message composer — `SchedulePicker.tsx:55-68`, rendered through a raw Radix `Select` at `:221-238`, not exported, not reusable. There is **no user timezone preference**: `core/settings/types.ts:370-441` is the full Settings surface and has no timezone key; the browser zone is captured once at signup (`signupConstants.ts:83`) and sent with the login payload (`Auth.ts:56`). A render-only utility exists at `core/utils/timezone.ts` — `isValidTimeZoneId` (`:20-29`), `formatInTimeZone` (`:36-47`, throws `InvalidTimeZoneError` on an unknown id), and `getBrowserLocalTimeZoneId` (`:52-59`) with an explicit warning against using it — and its header states the contract: *"These helpers are for RENDERING only. The venue/site's IANA timezone id is the caller-supplied source of truth… never the browser's local zone."*

**Concrete defect DateTime creates on day one.** `custom-calendar.tsx:948` is `<input id="time-input" ...>` — a string literal, not `useId()` — with `<label htmlFor="time-input">` at `:943`. Two DateTime custom fields on one screen produce duplicate DOM ids and the label binds to whichever is first. **Fix in this wave; DateTime is what makes it reachable.**

**WAI-ARIA.** There is no single "datetime" APG pattern, because this is three controls. Compose them: a **`role="group"` with an accessible name** (the field label) containing the date control, the time input, and the zone affordance, each with its own label. That is GOV.UK's date-input shape and it is the accessible answer.

**Opinionated interaction call — the important one: do not ask the user to pick a timezone.** A per-value zone picker over 400+ IANA ids is a bad interaction, and 95% of the time the answer is "the zone I am in". The right design:

1. **Default the zone and show it as text, not as a question** — render it inline beside the time (`14:30 · Africa/Cairo`), never as a 400-row `<select>`.
2. **Make it changeable through a small "change" affordance** that opens a *searchable* combobox — `GenericSelect searchType="server"`-shaped, not a flat select. §5.1's GOV.UK citation (*"The select component should only be used as a last resort"*) disqualifies a flat list at this cardinality.
3. **Always render the resolved zone on the read side**, so a stored DateTime is never ambiguous.

This is what Google Calendar and Cal.com do, and it is right: the zone is a **disclosure**, not a question.

**Honest limit on the default.** `timezone.ts`'s "never the browser's local zone" rule addresses *displaying someone else's scheduled event*, where the venue's zone is the truth. There is no plumbing from a custom field's owner entity to a venue/site zone, and building it is Wave 4-shaped work. So Wave 3.1's realistic default is the **browser zone, captured explicitly at entry and always displayed** — which is the correct default for *"the value this user is entering right now"*, a different case from the one the file warns about. State the distinction in the code comment so the next reader does not "fix" it.

**RTL: this is where the wave's RTL risk concentrates, and the exposure is asymmetric.** The `GenericSelect` panel is safe (Radix, `dir` threaded). The `DatePicker` calendar is not:

- **Physical-pixel positioning anchored to the trigger's LEFT edge.** `date-picker.tsx:104-112`: `let left = triggerRect.left; if (left + preferredWidth > viewportWidth) { left = Math.max(triggerRect.right - preferredWidth, EDGE_PADDING); }`, applied as `style={{ left: ... }}` at `:538`. Right-alignment is an *overflow fallback*, not an RTL behaviour — the calendar hangs off the wrong edge in Arabic. This violates the project's documented RTL law (`AGENTS.md:23`; `SCRIPE_FRONTEND_DESIGN_BAR.md:723-771` §7, whose three legitimate escape hatches do not cover this).
- **Arrow keys are not direction-aware and they commit rather than move.** `custom-calendar.tsx:483-495` maps `ArrowLeft` to `getDateByOffset(-1)` → `handleDateSelect(...)`, `:497-509` `ArrowRight` to `+1`. `direction` is never read in `handleKeyDown`; it is consumed only at `:731-732` for the chevron glyphs. So in Arabic the visual "previous" and the keyboard "previous" point opposite ways, and every arrow press writes a value.

Plus three pre-existing APG violations DateTime inherits: the popup is `role="dialog" aria-modal="true"` (`:502-559`) with **no focus move into it and no focus trap** (focus *return* on close is handled at `:186-189, :315, :350, :356`); `role="gridcell"` buttons are direct children of `role="grid"` with no `role="row"` wrappers (`:824` vs `:634, :673, :700`); and the panel is wrapped in `role="application"` (`:740`).

**Scope call.** Fix the two that are cheap, unambiguous, and caused-or-exposed by this wave: the duplicate `time-input` id, and the RTL positioning (thread `direction` into the anchor-edge computation, or replace the hand-rolled portal with the same `dir`-aware `Popover` the select panel already uses). Defer the dialog/focus/grid-structure/arrow-key work to Wave 5 and **extend that gate's named scope to include the date and datetime value controls**.

**Must also build.** A real design-system `TimeInput`, or an explicit decision to keep reusing the un-exported `<input type="time">` embedded in `CustomCalendar`. Wave 3.3's `Time` type asks the same question — deciding now avoids deciding twice.

---

### 5.4 Date (as a true date)

**Exists.** Everything — `fieldConfigType` stays `"date"`. Which is exactly why this is the dangerous one: **it trips no completeness gate on either tier** (§1.3).

**The day-shift is already a live, shipped defect — not a Wave 3.1 design question.**

- **Read side.** `formatCustomFieldValue.tsx:98-104`: `const date = new Date(value as string); … date.toLocaleDateString(resolveIntlLocale(language))`, with no `timeZone` option. Per ECMA-262, `new Date("2026-08-18")` is UTC midnight; `toLocaleDateString` renders local. **For any viewer west of UTC this prints 2026-08-17.**
- **Edit side.** `renderCustomFieldControl.tsx:127-142` passes `value={toFieldInputValue(value)}` — i.e. `String(value)` (`:70-72`) — into `<DatePicker type="date">`, which forwards it verbatim to `<input type="date" value={...}>` (`date-picker.tsx:434-444`). A native date input accepts only `yyyy-MM-dd`, and the wire shape is documented as a full ISO-8601 UTC string (`EntityCustomFieldValueResponse.cs:20-21`, `CustomFieldValueModel.ts:10-14`). So the editor most likely renders blank for existing values.
- **Round trip inside the calendar.** `custom-calendar.tsx:287-293` writes with local getters (`getFullYear/getMonth/getDate`); `:44-51` `parseDateSafe` reads with a bare `new Date(dateStr)` (UTC for a date-only string). Write-local, read-UTC.

**Making Date a true date without fixing all of this converts an intermittent display bug into a persisted wrong value.** That is the single strongest argument for treating the frontend half as in-scope rather than as follow-up.

**The fix, and it is small.** Once storage is a true date, the wire value must be a bare `yyyy-MM-dd` string — no time, no `Z`. Then the formatter must not call `new Date(iso)` at all: parse the three components and format them, or construct with the local three-arg `Date(y, m-1, d)`. **This is a wire-shape change**, so backend and frontend must ship in one deploy or every Date value renders wrong in the window between.

**One more thing to fix in the same edit.** Every custom-field Date control today is announced as the generic string "Select date", not the field's own name. `renderCustomFieldControl.tsx:127-143` passes no `placeholder`; `DatePicker` computes `aria-label` at `:425-430` as `placeholder || t("common.selectDate")` and puts the caller's `id` on an `sr-only tabIndex={-1} aria-hidden="true"` input (`:434-444`), while the visible `div role="combobox"` (`:445-463`) takes the computed label. **The existing test passes anyway** — `renderCustomFieldControl.test.tsx:162-164` uses `getByLabelText("Start Date")`, which resolves to the hidden input because `getByLabelText` does not filter `aria-hidden`. A test that cannot fail. Pass `aria-label={fc.label ?? fc.name}`, exactly as the Select branch already does at `:179`.

**There is no automated a11y gate to catch any of this.** No axe/jest-axe/vitest-axe dependency exists; the four `.a11y.test.tsx` files are hand-written `getByRole(..., { name })` assertions (`generic-form.a11y.test.tsx:11-14` states the technique). Step 2.2's final review also recorded **4 GenericSelect consumers still sitting next to a working-in-appearance-only `<Label htmlFor>`** — the accessible-name fix is not universally applied. Recommend introducing axe for these four controls; at minimum, every new test must assert the accessible **name** via `getByRole`, never `getByLabelText`.

---

## 6. OPEN QUESTIONS the plan author must resolve

| # | Question | Recommendation |
|---|---|---|
| 1 | **Does the user confirm narrowing PD-3 to keep the unique index (R2)?** | **Yes — ask directly, and ask first.** It is the only ruling here that narrows a locked decision, it removes the wave's stated highest-risk task, and it is the difference between Step 1.5 Part B staying reachable and being foreclosed. Nothing else should be planned until it is answered. |
| 2 | Can `Oracle.EntityFrameworkCore` 10.23.26100 map `DateOnly` to an Oracle date type (R6)? | **NOT ESTABLISHED.** Closable by reading the provider's type-mapping source before the plan is written. If not: fall back to `DateTime?` with a normalisation invariant plus a Core convention guard, and record Oracle as a named deviation rather than claiming a true date. Do not guess. |
| 3 | Should `DatabaseConventions.ApplyDateTimeConversion`/`ApplyStringConversion` skip properties with an explicit column type? | **Yes.** They currently clobber any module-set column type app-wide — a latent bug independent of this wave. Small, strictly safer. Cross-module Core change: needs its own review. |
| 4 | LongText's exact cap (R8's 10,000) | Re-derive against the real bulk-read payload shape (`GetBulkEntityCustomFieldValuesQueryHandler`, 100 owners, no projection) before committing. The number is a judgement, not a citation. |
| 5 | Do the four types ship in one deploy or several? | **Three slices.** (a) contract widening + R10's completeness gate + the three additive columns; (b) LongText + DateTime, both independent; (c) MultiSelect + Date's data-move command, which share the migration's risk profile. Frontend and backend must ship **together** per slice (§5.0). |
| 6 | Real row counts in each environment (D10, open since Step 1.3) | **Do not block on it.** Make the Date move command paged and re-runnable, and ship a read-only pre-flight count endpoint with it. |
| 7 | Does Wave 3.1 take on the shared `DatePicker`/`CustomCalendar` debt? | **Only two items:** the duplicate `time-input` id and the RTL positioning. Everything else (dialog/focus/grid-structure/arrow-key) goes to Wave 5, whose gate must be **extended by name** to cover the date and datetime value controls. |
| 8 | Does `ValueTypeCatalogEntry` grow to own the read formatter and the `validatorKind`-applicability flag? | **Yes for the formatter** — it closes the ledger's carried-forward structural exception, and this wave adds four manual cases to `formatCustomFieldValue.tsx` otherwise. **No for validator applicability** — R8 keeps validators Text-only, so the four `form.valueType === "Text"` literals (`InlineAddCustomFieldDialog.tsx:84, :148`; `CustomFieldListView.tsx:305, :402`) stay correct and unchanged. |
| 9 | Does an axe layer get introduced? | **Yes, scoped to the four new controls.** The current suite demonstrably passes green against an `aria-hidden` input while the visible Date control has a generic accessible name (§5.4). |
| 10 | Does the type picker move off the flat `<select>` (§5.1) at nine types? | **No, not this wave** — but add `icon`/`group`/`descriptionKey` to `ValueTypeCatalogEntry` now, unpopulated. Every wave that defers the picker while adding types widens the eventual migration; adding the fields costs nothing and stops the catalog needing a second breaking shape change later. |
| 11 | Is the child's `OptionLabelSnapshot` required or nullable? | **Required**, populated from `FieldOption.LabelEn` at write time (R1). |
| 12 | Guide rewrite | `guides/workspace_custom_fields_guide.md:52` documents Date's current behaviour exactly as the code does it (*"stored as UTC"*), `:385` records the validator picker as Text-only, `:400` lists the four typed columns. All three become wrong. **The memory note applies: this file is edited by multiple parallel sessions same-day — re-read immediately before editing.** |

---

## 7. TRAPS

1. **`HasColumnType("date")` on a `DateTime?` looks like it works and does not.** `BaseDbContext.cs:106` → `:113` means conventions run after configuration, and `DatabaseConventions.cs:142-150` unconditionally overwrites. PostgreSql keeps it; SqlServer and Oracle are silently reverted. **Green on the only apply test this programme can run.**

2. **`DateOnly` is `NVARCHAR2(10)` on Oracle.** Not a hypothesis — shipped, at `OracleIntegrationsDbContextModelSnapshot.cs:481-484` and the emitted DDL at `Oracle/20260709105743_AddApiKeyEnterpriseFields.cs:100`. Anyone reaching for `DateOnly` as the obvious answer will get a string on one of three providers and no error.

3. **Error 1785, third instance.** Two `Cascade` FKs on the child converge from `FieldVersion` via `EntityFieldValue` and via `FieldOption`. PostgreSql and Oracle accept it; SQL Server rejects at DDL time. Both prior instances escaped task-scoped review; the second was caught only by a whole-graph trace at the final whole-branch review. **Plan a whole-graph FK trace as an explicit task, not as a review hope.**

4. **`SET NULL` counts as cascading on SQL Server.** `ClientSetNull` does not (it emits `ON DELETE NO ACTION`). Reaching for `SetNull` on the child's `FieldOption` FK re-creates the W1-11 defect exactly.

5. **`ClientSetNull` does not protect against the retention job.** It nulls references only for rows tracked in the same `DbContext`. `SoftDeleteCleanupJob.cs:160-170` deletes with raw `ExecuteDeleteAsync`, bypassing the change tracker entirely.

6. **Oracle silently drops `HasFilter` at DDL generation.** `reports/SCRIPE_CustomFields_Oracle_HasFilter_Finding.md` §2.1/§4, reproduced empirically. Any "unique except X" index stays fully unique on Oracle, with no error and no warning.

7. **A MultiSelect array is rejected before any handler sees it.** `ValueTypeParsing.ExtractScalar:15-43`, `default: return (null, false)` → 422 at `SaveEntityCustomFieldValuesCommandHandler.cs:194-205`. Invisible until the first end-to-end test, because no unit test exercises `Parse` with an array.

8. **Nothing on the backend fails when a type is registered incompletely.** No `Enum.GetValues` anywhere in the module or its tests. The frontend has real throwing gates; the backend does not. This wave adds four types at once.

9. **`Date` trips no completeness gate on either tier**, because both frontend gates key on `fieldConfigType` and Date keeps `"date"`. The one type whose semantics change most is the one with the least automated protection.

10. **`SelectOptionsOwnership.OwnsOptions` rejects MultiSelect at creation** via `ValidateOptionsOwnership`'s `optionsNotAllowed`. A `handler is SelectValueTypeHandler` concrete-class test at `:61-62`, in a file whose own doc comment (`:44-49`) anticipates exactly this.

11. **`String(value)` destroys array-ness** at `renderCustomFieldControl.tsx:70-72`/`:181`, and `GenericSelect`'s multi-detection is `Array.isArray(value)`. Silent wrong-value save, not a visible failure.

12. **`[]` is not `""`.** Ten hand-rolled clear conventions. All ten send an empty array instead of a clear.

13. **The client-side Select validator silently passes MultiSelect.** `fc.type !== "select"` guards at `:295` and `:369` return valid, across all 9 wired save flows.

14. **PostgreSql's 63-character identifier limit already truncates this table's index name** (`:279`, ending in `~`). A child table named after both parents risks a **collision between two distinct truncated identifiers** — a migration failure on PostgreSql only.

15. **Positional option-id reuse.** `opt-{i+1}` by position (`FieldDefinitionBundleBuilder.cs:137`) with in-place `LabelEn` mutation preserving the `Id` (`UpdateCustomFieldCommandHandler.cs:183-200`). An admin reorder silently changes what a stored option id means. Select survives only because D12 also stores the label. **The child table has no fallback unless `OptionLabelSnapshot` ships with it.**

16. **A child `TenantId` that drifts from its parent's is undetectable today.** The tenant filter is `TenantId == null || TenantId == CurrentTenantId`, so drift silently truncates a MultiSelect answer, and reconciliation's `joinKeysMatch` (`:221-224`) compares parent columns only.

17. **A child table without a `TenantId` property gets no tenant filter at all.** `BaseDbContext.cs:277-297` finds the target by reflection on the property name and CLR type.

18. **There is no global soft-delete filter.** `BaseDbContext.cs:115`, deliberately, because of an Oracle provider limitation. Every new repository method must repeat `.Where(e => !e.IsDeleted)` by hand.

19. **`ValidatorKind`/`ValidatorParam` are already unmirrored on `CustomField` (R13)** and must be carried forward manually at Step 1.5 Part B *"or the entire validator feature silently disappears the day that cutover ships."* Every new definition-side concept compounds it — which is a second reason R11 defers config knobs.

20. **Live dual-write is unconditional.** `SaveEntityCustomFieldValuesCommandHandler.cs:279` gates only on a Published `FieldVersion` twin; no feature flag exists in that handler. Every new value column starts being written the moment it deploys, in whatever environment is running.

21. **Read cutover is off in all 11 appsettings.** No user-facing read breaks no matter what happens to `EntityFieldValue` — but every MultiSelect read path this wave builds will have been exercised by zero real requests in any environment, and the entire cutover branch of both read handlers remains untested against real traffic.

22. **`openEditModal` stores list rows across every CRUD module.** The Step 2.5 C-1 defect shape — a field omitted from the list DTO being *erased* on the next save, not merely hidden — is recorded as likely live in other modules, with no programme-level sweep taken. Any new definition-side field this wave adds must appear in **both** the list and detail DTOs, or editing a field silently destroys it.

23. **The environment auto-commit sweeps dirty submodule pointers** and has twice produced a stale pointer, once capturing a tree with a safety guard removed for mutation testing. **Verify `git ls-tree HEAD <submodule>` against each child's real HEAD before relying on any pointer.**

---

## 8. What this document does NOT resolve

- Whether Oracle can express a true date type through the current provider (Q2). **NOT ESTABLISHED**; closable by reading provider source, not by inference.
- Oracle composite-unique NULL semantics on a nullable `TENANT_ID` — still open, still needs a real engine, still deliberately not guessed.
- Real row counts in any environment (D10). Structurally unanswerable from this sandbox; R6 is shaped so it does not block.
- The exact `IValueColumns` shape (R9) — the ruling fixes the *decision* and its two hard requirements; the type design is plan work.
- Whether any code outside CustomFields currently relies on `DatabaseConventions` clobbering a module-set `DateTime` column type (Q3). Needs a grep for `HasColumnType` on `DateTime` properties across all modules before the Core change is made.
- The Wave 5 WCAG gate's revised scope. This document recommends extending it to name the multi-select value control and the date/datetime controls; the gate is the design spec's, not this document's, to amend.

**This is a ruling record. The task-by-task implementation plan is the next artifact and is not yet written** — consistent with this programme's practice of never planning from documents alone, and given that R2 requires a user answer before any task can be safely scoped.