# SCRIPE CustomFields Wave 6 — Execution Report

> **Type:** Execution record for Wave 6, written against
> `SCRIPE_CustomFields_Wave6_Projections_Migration_Export_Pre_Plan_Analysis.md`.
>
> **Date:** 2026-08-20 · **Branch:** `scaling/wave2`
> **Backend commits:** `7254cfaa` (row 6.6), `0fd9ddc2` (row 6.3)
>
> **Status: rows 6.6 and 6.3 SHIPPED. Row 6.1 CLOSED WITH NO CODE — its indexing scope was already
> satisfied in Wave 1.** Rows 6.4, 6.5 and 6.2 remain, in the pre-plan's own batching order.

---

## 1. What shipped

| Row | Scope shipped | Evidence |
|---|---|---|
| **6.6** Definition audit trail | Scoped read surface over existing audit rows. `GET /custom-fields/{id}/history`, paged, with derived change kinds. Zero migration. | `7254cfaa` · 58 tests · 9/9 mutations killed |
| **6.3** Usage & impact + gated deletion | `GET /custom-fields/{id}/usage`; `DELETE` refuses 409 on a definition holding values unless `?force=true`. | `0fd9ddc2` · 38 tests · 12/12 mutations killed |
| **6.1** Projections + indexes | **Closed with no code.** See §3. | — |

**Backend: 3256 unit tests green, 0 failed.** The 132 `API.IntegrationTests` failures are one
pre-existing cause — Docker absent for Testcontainers — verified identical across all 132 and
unchanged by this work.

---

## 2. Findings that shaped the implementations

### F-1 — `AuditLog.EntityId` is NOT encrypted, and its own doc comment says it is

The column comment reads *"Entity ID affected (encrypted format for security)"*.
`AuditableEntityInterceptor.GetEntityId` reflects the `Id` property and calls `ToString()`. No
encryption, on any path.

**This is load-bearing, not cosmetic.** An implementer who believes the comment concludes that
querying audit history by entity id is impossible, and designs something worse — a full-table scan
with in-memory decryption, or a parallel history table. Row 6.6 depends on the column being
comparable, so the plain-`Guid` form is pinned by a test: encrypting those ids returns an *empty
history* rather than an error, which is indistinguishable from "this field was never changed".

**Owner: Core.** The comment should be corrected. Not adopted here — a doc-comment change in
`Core.Domain` touching a widely-read entity is not a CustomFields commit.

### F-2 — In split deployment mode, entity-change auditing does not happen for any module but Identity

`AuditService.WriteLogAsync` resolves `IAuditDbContext` and, when it is absent, logs a debug line and
returns. `IAuditDbContext` is implemented by exactly one class and registered only by Identity. So
with `MODULE_NAME=CustomFields` (or any module other than Identity), every entity-change audit write
is silently skipped.

**Latent today** — the deployment in use is the monolith, where `MODULE_NAME` is empty and every
module is registered. It becomes real the moment the product is split.

**Consequence for 6.6, and why the endpoint fails rather than returning an empty page:** in that
deployment the history cannot be read *and was never written*. A 200 with zero entries would answer
"nothing changed" to a question whose true answer is "nothing was recorded" — opposites, to anyone
asking an audit question. The endpoint returns `SYSTEM_MODULE_DEPENDENCY_UNAVAILABLE` naming the
configuration fix. That error code already existed in `ErrorCodes` with zero consumers; this is its
first.

**Owner: Core / platform.** A compliance-relevant gap that deserves its own decision — silently
degrading audit capture is not a property a deployment mode should have. Recorded, not adopted.

### F-3 — D-1 confirmed at HEAD: a soft delete is audited as an `Update`, never a `Delete`

`BaseDbContext.SaveChangesAsync` calls `HandleAuditableEntities()` at `:170`, which flips
`EntityState.Deleted` to `Modified` at `:423`, **before** `base.SaveChangesAsync()` at `:171` — and
the interceptor fires inside the latter. Its dedicated soft-delete branch therefore never runs, and
that branch's own comment asserts the opposite ordering.

**Consequence: grouping a history on `EventType == "Delete"` shows nothing.**

**Not repaired.** Fixing the ordering would change the audit event type of every soft delete in every
module, and dashboards, compliance reports and retention queries all group on `EventType`. That is
not a change a CustomFields feature wave gets to make. `FieldHistoryClassifier` instead derives the
change kind from the `NewValues` payload — where a soft delete is unambiguous — and is written to stay
correct if the Core defect is ever fixed: a genuine `Delete` row carrying the soft-delete marker still
maps to `Deleted` rather than `Purged`, pinned by a test.

### F-4 — Every base-repository read filters `!IsDeleted`, including `GetByIdAsync`

`Repository<TEntity,TId>` appends `Where(e => !e.IsDeleted)` in all eleven read helpers. So a
soft-deleted definition is unreachable through every one of them — which makes *"who deleted this
field, and when?"*, the single question a change history most exists to answer, impossible to ask: the
field resolves to nothing before the history is ever queried.

Four new repository reads were added that include soft-deleted rows **with the tenant filter left
on**, deliberately unlike the sibling backfill reads that call `AsNoTrackingIgnoreFilters()`. Those
serve platform-wide sweeps; these serve a caller-supplied id on a read path, where dropping the tenant
filter would let any tenant resolve any other tenant's deleted definition by id.

---

## 3. Row 6.1 is closed with no code, and that is a finding

The pre-plan re-scoped 6.1 from "expression indexes + a projection table" down to plain indexing,
with this instruction (R4): *"Ship the indexes that unblock 6.3's usage counting (which is a real,
named consumer), and defer the rest."*

**Those indexes already exist, and shipped in Wave 1.** Verified in the migration files on all three
providers, not inferred from configuration:

| Provider | Index |
|---|---|
| PostgreSql | `IX_entity_field_values_field_definition_id` |
| SqlServer | `IX_EntityFieldValues_FieldDefinitionId` |
| Oracle | `IX_ENTITY_FIELD_VALUES_FIELD_DEFINITION_ID` |

`CustomFieldValue.CustomFieldId` carries the equivalent. Both configurations' own comments say they
exist for *"is this definition in use"* checks — precisely 6.3's query.

Row 6.3's two counting queries are:

```text
WHERE FieldDefinitionId = @id  GROUP BY EntityTypeKey        -- the breakdown
WHERE FieldDefinitionId = @id AND TenantId IS NOT NULL       -- distinct tenants, platform-owned only
  SELECT DISTINCT TenantId
```

Both seek on the indexed leading column, narrowing to one definition's rows. **A composite
`(FieldDefinitionId, EntityTypeKey, TenantId)` would make them index-only** — and would cost write
amplification on the module's hottest write table, to save milliseconds on an admin page that loads
once before a delete.

**Ruling: do not add it.** That is exactly the speculative indexing R4 warned against, wearing the
disguise of "a real named consumer". The condition under which it becomes worth adding is a filter or
sort surface over custom-field *values* — which R4 already established does not exist: no module
queries either value table by anything but owner id, frontend custom-field columns never set
`sortable`, and `IsSearchable` is hardcoded `false` at its single write site and read nowhere.

The projection half of 6.1 remains blocked as ruled (R3): a cross-module projection table cannot ship
before the cross-module query contract is designed, and that contract is part of P-1.

**Sizing note for the record:** had the composite been added, its key would be 232 bytes
(`Guid` 16 + `nvarchar(100)` 200 + `Guid` 16), comfortably inside SqlServer's 1700-byte nonclustered
limit and Oracle's ~6398-byte 8K-block limit. That much is verifiable by arithmetic even though, per
the pre-plan's trap 7, neither provider's DDL is executable in this environment.

---

## 4. Deliberate API changes

### 4.1 `DELETE /custom-fields/{id}` now refuses in-use definitions

**A behaviour change to an existing endpoint**, called out because a client that ignores it will
report a failed delete as an error rather than as a question.

- 409 `ENTITY_HAS_DEPENDENT_CHILDREN`, naming how many values and across how many record types.
- `?force=true` proceeds.
- The delete is still soft. The refusal exists *because* it is soft: the retention job purges the
  values by database cascade once the window passes, so an accidental delete shows no symptom at the
  moment it happens and cannot be undone by the time it does.
- **A data-integrity confirmation, not a privilege check.** Anyone who may delete the field may force
  it. The pre-plan's R8 flagged that "gated" invites the authorization reading; an authorization gate
  here would ship unprovable, because no integration test in any module exercises the ASP.NET
  authorization pipeline (P-7).

### 4.2 Frontend work outstanding for both rows

Neither row has a frontend yet:

- a history panel on the field editor, rendering `changeKind` and `part`;
- a usage panel, which **must** label its counts from `isPlatformWideScope` rather than assuming, and
  **must** gate its delete-confirmation dialog on `wouldDestroyDataOnDelete` rather than re-deriving
  the condition from the counts — that flag and the server's refusal are decided by one expression, so
  reading the flag makes them impossible to disagree;
- the delete call must pass `force` after confirmation, and surface the 409 message as a prompt rather
  than an error.

---

## 5. Standing check adopted from the pre-plan's §4

The pre-plan found that Wave 3's exit gate contained an export clause never satisfied for any of the
seventeen value types, while rows 3.1–3.3 were closed against it — a controller error, not an
implementer one. Its remedy was a standing check: **every wave closure verifies each clause of that
wave's own exit gate individually, with evidence per clause.**

Applied here. Wave 6's gate is *"a field's type can be changed on a table with real data, with a
rollback that restores the prior state exactly."*

| Clause | Status after this work |
|---|---|
| a field's type can be changed | **Not started** — row 6.2 |
| on a table with real data | **Not started** — row 6.2 |
| with a rollback | **Not started** — row 6.2 |
| that restores the prior state exactly | **Unachievable as written** — needs P-9, a prior-value store. `EntityFieldValue` has eight value columns and no history; no snapshot or temporal configuration exists on any provider. |

**Wave 6 is therefore NOT closable**, and rows 6.6, 6.3 and 6.1 do not move it toward closable —
they are not the gate's subject. Saying so explicitly is the point of the standing check: three rows
being done is not a wave being done.

---

## 6. Remaining, in the pre-plan's batching order

| Next | Row | Blocker |
|---|---|---|
| 4 | R10's classification write path — `Sensitivity` / `IsExportable` end to end | None. Owned by no row today; must precede 6.4. |
| 5 | 6.4, definitions only | R10. Discharges Wave 3's export gate for all 17 types. Value export stays blocked on P-1. |
| 6 | 6.5 schema import/export | The `FieldGroup` natural-key fork (R12) must be settled first. |
| 7 | 6.2 type-change migration job | **P-9** (prior-value store) and **P-10** (`FieldVersion` publish handler). Planned as its own multi-step wave. |

**P-10 is the item to watch.** Wave 1 recorded it as step 1.6 and deferred it;
`FieldVersionStatus.cs` names it as owed to "a later wave"; and Wave 6 has now independently required
it. Without it `Draft` is unreachable, v2 is unmintable, and any inserted version goes live the
instant it is written — before a single value has been converted. That is the point at which a
deferred item stops being deferred.
