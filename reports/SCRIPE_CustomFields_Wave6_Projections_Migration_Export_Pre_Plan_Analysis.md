# SCRIPE CustomFields Wave 6 — Projections, Migration, Export — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** rows 6.1–6.6, the final wave in design-spec §8.
> **Exit gate:** *"a field's type can be changed on a table with real data, with a rollback that
> restores the prior state exactly."*
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `300b049b`, `SCRIPE-Frontend` `c7355c60`.
>
> **RULING: Wave 6 PROCEEDS, partially, and the exit gate must be rewritten before it can be
> signed.** Four rows are buildable in some scope. Two are blocked. **The gate as literally
> written is unachievable at HEAD** — not because the work is hard, but because the clause
> "restores the prior state exactly" presumes a prior-value store that does not exist and that no
> row owns.
>
> **This wave also produced the programme's first finding against its own closed work:** Wave 3's
> exit gate contains a clause that was never satisfied for any of the seventeen value types, and
> waves 3.1, 3.2 and 3.3 were nonetheless closed against it. See §4. That is a controller error,
> recorded here rather than quietly repaired.

---

## 1. Scope check, row by row

| Row | Verdict |
|---|---|
| **6.1** `FieldSearchProjection` + btree expression indexes | **BLOCKED as written; BUILDABLE re-scoped to indexing.** The expression-index half is not expressible in this stack; the projection half has no legal consumer. |
| **6.2** `FieldMigrationJob` — type change, option remap, deprecation, rollback | **BUILDABLE-WITH-CAVEATS, but it is a wave, not a row.** Owns the exit gate; two new prerequisites surfaced beneath it. |
| **6.3** Usage & Impact + gated deletion | **BUILDABLE-WITH-CAVEATS.** Verdict hinges entirely on one framing choice — see R8. |
| **6.4** XLSX export with sensitivity masking (C08) | **Definition export BUILDABLE-WITH-CAVEATS. Value export BLOCKED** on P-1 and on an unwritable `Sensitivity`. |
| **6.5** Schema import/export | **BUILDABLE-WITH-CAVEATS.** No hard blocker; three real design forks. |
| **6.6** Definition audit trail | **BUILDABLE-WITH-CAVEATS, and far cheaper than its row implies.** Zero migration cost. |

**Wave 6 is materially different from waves 3.4, 3.5 and 4.** Those three were blocked on
components that did not exist and could not be built inside a value-type wave. Wave 6's obstacles
are mostly *scope and framing* problems — rows that describe more than one deliverable, or that
name an outcome whose supporting slice no row owns. That is a better class of problem, but it
still means **the wave table's six rows are not six work packages.**

---

## 2. The exit gate cannot be met as written

The gate has four clauses. Three are achievable. The fourth is not.

| Clause | Achievable at HEAD? |
|---|---|
| "a field's type can be changed" | Yes, with the conversion matrix authored by hand (R5) |
| "on a table with real data" | Yes — the job infrastructure precedent exists (R6) |
| "with a rollback" | Yes, as a *best-effort* rollback |
| **"that restores the prior state exactly"** | **No.** |

**Nothing in this codebase retains a prior value.** `EntityFieldValue` carries eight value columns
and no history or version column. `CustomFieldsDbContext` states in its own doc comment that it
does not implement `IAuditDbContext`. No snapshot table and no temporal-table configuration exists
on any provider.

The one rollback affordance this programme has already shipped does not generalise. Wave 3.1's
`MoveDateValuesToDateOnlyCommandHandler` could roll back because `Date` gained a **new** column and
the old `ValueDate` residue could simply be left in place. A general type change writes into a
column another type already owns, so the prior value is overwritten, not shadowed.

**Ruling R1 — the gate must be split before any plan is written against it.** Either:

- **(a)** rewrite the clause to *"with a rollback that restores the prior state exactly for every
  value the forward conversion did not have to discard, and that reports every value it did"* —
  honest, achievable, and still a strong guarantee; or
- **(b)** keep the literal clause and add a **prior-value store** as an explicit prerequisite step
  before 6.2 (see P-9).

**Recommendation: (b), then (a) as the gate's wording regardless.** A migration job that cannot
say what it discarded is not safe to run on production data even if a snapshot exists, so the
reporting half of (a) is required either way.

---

## 3. Rulings

### R2 — 6.1's expression-index half is not expressible. Verified against the shipped assemblies, not inferred.

`RelationalIndexBuilderExtensions` in EF Core 10.0.2 exposes exactly five members:
`HasDatabaseName`, `HasName`, `HasFilter`, `CanSetDatabaseName`, `CanSetFilter`. Npgsql adds only
`IsTsVectorExpressionIndex` — full-text, PostgreSql-only, **not btree**. The Oracle provider ships
no expression API. The repository contains **zero** `HasComputedColumnSql` calls and **zero** raw
`CREATE INDEX` statements in any migration, on any provider.

The one cross-provider route is a computed column plus a plain `HasIndex`. The API exists on all
three providers; the semantics differ on all three (Oracle has virtual columns, not persisted
ones); and there is no precedent anywhere in this codebase.

**Ruling: do not attempt an expression index.** Re-scope 6.1 to plain composite indexes plus, where
those cannot reach, a bounded `SearchToken` column written by the existing handler pipeline.

### R3 — 6.1's projection half is blocked by the architecture contract, not by storage

This is the sharper half of the finding and it would not be discovered by looking at schema.

`AGENTS.md` §6.1 and §6.4 forbid a host module's list query from joining a CustomFields table, and
per-module connection strings are real (`DatabaseOptions.cs:70-102`), so **in multi-database mode
the join is not merely forbidden, it is impossible.** A projection table can therefore only serve a
two-step owner-id resolution — legal under §6.2, but **designed nowhere.**

**Ruling: 6.1 must not ship a projection table until the cross-module query contract is designed.**
Scoped to indexing alone, 6.1 is the **only prerequisite-clean row in Wave 6**. Scoped to include
the cross-module contract, it acquires P-1 and P-7 and is as blocked as Wave 4. Choose the former.

### R4 — 6.1 is anticipatory: nothing filters or sorts a custom field value today

Every read is owner-keyed (`EntityFieldValueRepository.cs:18-39`); the bulk endpoint takes an
owner-id list in the request body (`CustomFieldValuesController.cs:76`); no other module reads
either value table; frontend custom-field columns never set `sortable`
(`customFieldsExtension.tsx:264-278`); and `IsSearchable` is hardcoded `false` at its single write
site (`FieldDefinitionBundleBuilder.cs:68`) and read nowhere.

**Ruling: this is not a reason to skip 6.1, but it is a reason to size it honestly.** Adding
indexes for queries that do not exist is speculative work. Ship the indexes that unblock 6.3's
usage counting (which is a real, named consumer), and defer the rest until a filtering surface is
actually specified.

### R5 — 6.2 hits Wave 4's wall partially, not fully. The conversion matrix must be authored, not derived.

`IValueTypeHandler` has no member expressing a conversion, but `Project → Parse → Validate → Write`
**composes** for scalar types. That is the good news, and it is why 6.2 is not blocked outright the
way Wave 4 was.

It breaks in three specific places:

1. **Option storage is explicitly handler-external** (`IValueTypeHandler.cs:66-68`), so conversions
   touching `Select`/`MultiSelect` cannot route through the handler pipeline. Roughly **60 of the
   272 ordered type pairs must be hand-written.**
2. **`Validate` takes the legacy `CustomField`** (`IValueTypeHandler.cs:56`), not the new twin — so
   a conversion validating against the *target* definition needs a shape the contract does not
   offer.
3. **`DateTime` and `Currency` are two-column types**, so a conversion touching either cannot be
   expressed as a single-column read-then-write.

`ValueTypeDescriptor` carries presentation metadata only. **The matrix cannot be enumerated from
the abstraction; it has to be authored, pair by pair, with an explicit "not supported" for every
pair that is genuinely meaningless.**

### R6 — 6.2's job infrastructure has a real precedent, in Compliance. Copy it; know its limit.

`DsrExecutionJob.cs:17-88` with `DsrModuleExecution.cs:10-37` gives persisted status, a
`ProcessedCount`, a `RetryCount`, resume-by-skip, and status history. **That is the house pattern
and 6.2 should copy it rather than invent one.**

Its limit matters: resume granularity is per-**module**, not per-row, and **no row-level checkpoint
exists anywhere in `src`.** Three compounding facts:

- All six CustomFields ops commands are synchronous HTTP
  (`CustomFieldsOpsController.cs:48,66,90,110,129,150`).
- `IBackgroundJobService.Enqueue` has **zero consumers**.
- `BackfillEntityFieldValuesCommandHandler.cs:117` loads the entire value table into memory.

**Ruling: 6.2 must ship row-level checkpointing.** A type-change job over production data that can
only resume from the start is not a job, it is a retry.

### R7 — 6.2 cannot mint a version, and the read path would go live before the data converted

Confirmed at HEAD, and this is the most dangerous single finding in the wave.

- The sole `new FieldVersion` site is `FieldDefinitionBundleBuilder.cs:82-99`, hardcoding
  `VersionNumber = 1` (`:87`) and `Status = Published` (`:92`).
- `Draft` is never assigned anywhere in `src`.
- `UpdateCustomFieldCommandHandler.cs:185-200` mutates v1 in place; it never mints v2.
- **`FieldVersionStatus.cs:6-12` says the publish handler enforcing "one Published at a time" is
  owed by "a later wave" and it does not exist.**
- Five read sites resolve `Published` with `OrderByDescending(VersionNumber)`.

Put together: **inserting a v2 makes it live immediately, before a single value has been
converted.** And re-pointing `EntityFieldValue.FieldVersionId` destroys the very invariant that
column exists to hold (`EntityFieldValue.cs:35-37`).

**Ruling: the publish handler is a prerequisite of 6.2, not a part of it** (see P-10). Whether a
type change mints a new version at all is an unruled design fork that must be decided before any
plan — and the safe default is that it does, behind a `Draft` status that the read path ignores
until the conversion completes.

### R8 — 6.3's verdict hinges on one framing choice. Make it explicitly.

*"Gated deletion"* can mean two different things and they have different verdicts:

- **As a data-integrity refusal** — "this definition has 4,102 values across 3 entity types; delete
  anyway?" — **unblocked, and cheap.** Both value tables already carry indexes whose own comments
  say they exist for "is this definition in use" checks.
- **As an authorization check** — "only a caller with permission X may force-delete a field in use"
  — **blocked by P-7.** No integration test in any module can prove authorization behaviour, so the
  gate would ship unprovable.

**Ruling: build it as a data-integrity refusal.** Say so in the plan, and do not let an implementer
drift into the authorization framing because the word "gated" suggested it.

One real design question inside it: **platform-owned fields** (`TenantId == null`, inherited by
every tenant) must be counted **cross-tenant** so the refusal is correct — but the per-tenant
breakdown must **never** be shown to a tenant admin. Counting cross-tenant and displaying
cross-tenant are different decisions.

### R9 — 6.6 is much cheaper than the spec implies, because §7's claim points the wrong way

Design-spec §7 says `CustomFieldsDbContext` *"explicitly does not implement `IAuditDbContext`
today"*, which reads as "audit is not wired up here." **That inference is wrong.**

`IAuditDbContext` is implemented by exactly one class product-wide (`IdentityDbContext.cs:25`), and
all fifteen other module contexts carry the identical "does NOT implement" comment. It is not an
opt-in to *being audited* — it marks the context that **hosts** the `AuditLogs` table
(`AuditService.cs:345-349`). Implementing it on `CustomFieldsDbContext` would create a *second*
audit table.

Meanwhile `AuditableEntityInterceptor` is wired to every module context
(`DatabaseExtensions.cs:290-322`) and all ten CustomFields entities derive from
`AuditableEntity<Guid>`. **Definition-level audit already runs today.**

**Ruling: 6.6's real deliverable is a scoped read surface, not storage. Migration cost is zero.**
`FieldDefinition.CorrelationId` and `FieldVersion.CorrelationId` already shipped on all three
providers, are hardcoded `null` at `FieldDefinitionBundleBuilder.cs:76,:98`, and the entity's own
doc comment says they exist for exactly this wave.

**But three capture defects must be decided before the read surface is built** — a history page is
only as honest as what was captured. See D-1 and D-2 in §7.

### R10 — 6.4's `Sensitivity` has nothing to mask, and it is one of four inert columns

`Sensitivity` is not merely unread — it is **unwritable**. It is hardcoded at
`FieldDefinitionBundleBuilder.cs:70` and settable through no DTO. `FieldSensitivity.cs:6-9` says so
in its own words: *"Not yet enforced by any masking, encryption, or export-exclusion logic."*

It is one of **four** written-but-never-read columns, not one:

| Column | Write site | State |
|---|---|---|
| `IsSearchable` | `FieldDefinitionBundleBuilder.cs:68` | hardcoded `false` |
| `IsExportable` | `:69` | hardcoded `false` |
| `Sensitivity` | `:70` | hardcoded literal |
| `CorrelationId` | `:76`, `:98` | hardcoded `null` |

`FieldDefinition.cs:44` states plainly that `IsExportable` is *"Not yet enforced -- landing column
only."*

**The consequence is concrete: an exporter that honours `IsExportable` exports zero columns.**

**Ruling: 6.4 must first ship the classification write path end to end** — DTO, handler, dual-write,
admin UI — as its own step, before any exporter is built. That slice is owned by no row today.

### R11 — 6.4's value export is blocked on P-1; its definition export is not

Row 6.4 is two deliverables wearing one label, and they have different verdicts.

- **Definition export** (what fields exist, of what type, with what config) — buildable once R10's
  classification slice lands.
- **Value export** — which is what capability C08 and the sensitivity-masking clause actually mean
  — **blocked on P-1.** Wave 4's exit gate requires that a caller without a target's read
  permission cannot enumerate a single record through search, resolve, definition creation **or
  export**. Export is the fourth path, and there is still nothing to re-run per result.

**The XLSX library is not a blocker and this is worth stating, because it inverts the row's
apparent cost:** ClosedXML 0.105.0 and CsvHelper 33.1.0 are already referenced at
`Core.Infrastructure.csproj:23-24` and in production use. 6.4 is a **placement** decision — a
module-owned scoped service following the `ISubscriptionExportService` precedent — not a dependency
decision.

**Formula injection:** there is **zero** defence repo-wide, and the docs claim one that does not
exist (`docs/.../12-download-export.md:96`). The correct requirement is XLSX-only with an explicit
text cell type, **not** a `'`-prefix escaper. Recorded as an observation owned by
Core/Compliance/Entitlements; not adopted here.

### R12 — 6.5's cross-tenant key already exists, but it is not `CorrelationId`, and `FieldGroup` has none

`CorrelationId` looks like the natural key for moving a definition between tenants. **It is not** —
it is a request-trace id sharing `AuditService`'s source (`FieldDefinition.cs:72-79`) and is
non-unique by construction.

The real key already exists: **`(EntityTypeKey, StableKey)`** — unique-indexed
(`FieldDefinitionConfiguration.cs:36`), immutable (`UpdateCustomFieldRequest.cs:8`), and stable
platform-wide.

**But `FieldGroup` has no unique index at all** (`FieldGroupConfiguration.cs:20-21`). Since Wave 5
row 5.2 made `FieldGroupId` part of a definition, a schema export now has to carry a group
reference that has no natural key. **That is an unresolved design fork 6.5 must settle** — and it is
a direct, foreseeable consequence of work this programme shipped hours ago, which is the honest
reason to record it here rather than let 6.5 discover it.

Two further facts for 6.5:

- **A complete schema lives in two tables and neither is complete alone.** `ValidatorKind` and
  `ValidatorParam` live only on `CustomField` (Wave 2.5 R13); `FieldGroupId` lives only on
  `FieldDefinition` (Wave 5 R-5.2). An export must read both.
- **No DTO exposes `Sensitivity`, `Status`, or `IsGlobal`-on-detail**, so an export built on the
  public API exports strictly less than the schema actually contains.

---

## 4. A finding against this programme's own closed work

**Wave 3's exit gate reads** (design spec `:673`):

> every type has server-side validation, a read component, **an export representation**, and a
> security review against §6.

**The export clause was never satisfied, for any of the seventeen value types, at any point.**
Verified directly rather than accepted from research:

- `IValueTypeHandler` has no export member. Its four behavioural members are `IsEmpty`, `Validate`,
  `Write`, `Project`.
- `Project` is documented as the **API response** projection (`IValueTypeHandler.cs:72-79`) and
  predates Wave 3. It is not an export representation and was never claimed to be.
- No exporter exists anywhere in `src/Modules/CustomFields/` — a source-only grep returns the inert
  `IsExportable = false` write and doc comments, nothing else.
- **`grep -c 'export representation'` against the execution ledger returns `0`.** Rows 3.1, 3.2 and
  3.3 are all marked COMPLETE with long status cells that never address the clause.

**This was a controller error, not an implementer error.** Each wave's tasks were reviewed against
their own briefs and passed; nobody checked the closures against the *wave's* gate text. The clause
was carried by wave-completion momentum rather than by evidence.

**Ruling: do not retro-fail waves 3.1–3.3.** Their type work is real, tested, and shipped, and
three of the gate's four clauses genuinely hold. Instead:

1. Record the gap in the ledger against each of the three waves, explicitly, rather than silently
   satisfying it later and leaving the record implying it was always met.
2. **6.4 inherits the clause.** When the exporter ships, it discharges Wave 3's export gate for all
   seventeen types at once, and the ledger should say so.
3. **Adopt a standing check:** every future wave closure verifies each clause of that wave's own
   exit gate individually, with evidence per clause. A wave gate is not satisfied by its rows being
   done.

---

## 5. Prerequisites

### Existing backlog — the delta

| Row | P-1 | P-2 | P-3 | P-4 | P-5 | P-6 | P-7 | P-8 |
|---|---|---|---|---|---|---|---|---|
| 6.1 (indexing scope) | — | — | — | — | — | — | — | — |
| 6.1 (with cross-module contract) | **blocks** | — | — | — | — | — | **blocks** | — |
| 6.2 | — | — | — | — | fork | — | — | — |
| 6.3 (integrity framing) | — | — | — | — | — | — | — | — |
| 6.3 (authorization framing) | — | — | — | — | — | — | **blocks** | — |
| 6.4 definitions | — | — | — | — | — | — | — | — |
| 6.4 values | **blocks** | — | — | — | — | — | — | — |
| 6.5 | — | — | — | — | fork | — | — | — |
| 6.6 | — | — | — | — | — | — | — | — |

**6.1 scoped to indexing is the first prerequisite-clean row in the entire back half of this
programme.** P-5 is a *scope fork* rather than a blocker for 6.2 and 6.5: it decides whether the
surface is a SuperAdmin ops command or a tenant-facing page, and either answer is implementable.

### Two new prerequisites

**P-9 — A prior-value store.** Blocks the exit gate's fourth clause, and therefore 6.2's rollback
guarantee. `EntityFieldValue` has eight value columns and no history; no snapshot or temporal
configuration exists on any provider. This is a schema and retention decision — how long a
migration's prior values are kept, and who may read them — not an implementation detail of 6.2.

**P-10 — A `FieldVersion` publish handler.** Blocks 6.2's versioning half. `FieldVersionStatus.cs:6-12`
already names it as owed to "a later wave." Without it, `Draft` is unreachable, v2 is unmintable,
and any inserted version goes live the instant it is written (R7). Note this is the same item Wave 1
recorded as step 1.6 and deferred — it has now been independently required by a second wave, which
is the point at which a deferred item stops being deferred.

---

## 6. Batching

1. **6.6** — the audit read surface. Cheapest genuine row: zero migration, storage already running,
   and it produces the change-history view that makes every later row's effects observable.
2. **6.1, scoped to indexing.** Prerequisite-clean, and its indexes are what 6.3's counting needs.
3. **6.3, as a data-integrity refusal.** Consumes 6.1's indexes; ships the gate that keeps the
   `ClientSetNull` defect unreachable.
4. **R10's classification write path** — `Sensitivity`/`IsExportable` end to end. Owned by no row
   today; must precede 6.4.
5. **6.4, definitions only.** Discharges Wave 3's export gate (§4). Value export stays blocked on
   P-1.
6. **6.5** — schema import/export, after 6.4 establishes the definition serialization shape and
   after the `FieldGroup` natural-key fork is settled.
7. **6.2** — last, and planned as its own multi-step wave behind P-9 and P-10.

**This ordering inverts the spec's row order deliberately.** §8 lists projections first and audit
last; the dependency graph runs the other way.

---

## 7. Defects found, not adopted

**D-1 — Soft deletes are audited as `Update`, never `Delete`, product-wide. Owner: Core.**
`BaseDbContext.cs:170` runs `HandleAuditableEntities()` — which converts `Deleted` → `Modified` at
`:423-428` — **before** `base.SaveChangesAsync()` at `:171`, inside which the interceptor fires.
The interceptor's soft-delete branch (`AuditableEntityInterceptor.cs:160-179`) is therefore **dead
code**, and its own comment at `:162` asserts the opposite ordering. **Direct consequence for 6.6:**
a history page grouping on `EventType == "Delete"` would show nothing.

**D-2 — The moment data is actually destroyed is unaudited. Owner: CustomFields.**
Values survive 30 days after a definition delete, then vanish via database cascade inside an
`ExecuteDeleteAsync` that bypasses the interceptor entirely. The audit trail records the soft
delete (as an Update, per D-1) and nothing at all for the permanent one.

**D-3 — The `ClientSetNull` dangling-reference defect is both *more* latent and *worse* than the
backlog records. Owner: CustomFields.** Confirmed at `EntityFieldValueConfiguration.cs:81`.

- *More latent:* `FieldOptionStatus.Deleted` is **written by nothing** — the only hit in `src/` is a
  comment at `UpdateCustomFieldCommandHandler.cs:264`; surplus options are set `Deactivated`. **No
  dangling reference can exist today.** The backlog entry, which I wrote, said "leaving dangling
  references with no cleanup" without this qualification. Corrected here.
- *Worse:* once an option **is** soft-deleted, both FKs are `ON DELETE NO ACTION`, so the 30-day
  retention job can never purge it and **will fail nightly into logs**.
- *Ownership:* **6.3 ships the gate that keeps it unreachable; 6.2's option remap closes it.**

**D-4 — `AnalyticsDailyMetricConfiguration.cs:26-33` upgraded from "probably wrong" to CONFIRMED
WRONG on the Oracle half. Owner: Analytics.** Documentation defect, not a live data defect.

**D-5 — Zero formula-injection defence repo-wide, and the docs claim one. Owner:
Core/Compliance/Entitlements.** See R11.

---

## 8. Traps

1. **The exit gate reads as one sentence but is four claims.** Three hold; the fourth needs a store
   that does not exist. Do not plan against the sentence.
2. **§7's `IAuditDbContext` line invites exactly the wrong conclusion** (R9). An implementer who
   "fixes" it by implementing the interface creates a second audit table.
3. **`CorrelationId` looks like 6.5's cross-tenant key and is not** (R12). It is a request-trace id
   and non-unique by construction.
4. **`Project` looks like the export representation and is not** (§4). It is the API response
   projection and predates Wave 3.
5. **Four inert columns, not one** (R10). An exporter honouring `IsExportable` emits zero columns.
6. **The Oracle `HasFilter` landmine is re-confirmed at HEAD, with a new wrinkle:** no CustomFields
   configuration calls `HasFilter` at all — it is provider-convention-generated — and the three
   providers already diverge *accidentally* today. PostgreSql never generates one, SqlServer
   honours it, Oracle discards it.
7. **Verification ceiling is real and must be stated in any plan.** Only PostgreSql is
   engine-testable here (Testcontainers); unit tests use the in-memory provider and exercise no DDL
   at all. SqlServer and Oracle key-size hazards are **structurally unverifiable in this
   environment**. Compounding: the Testcontainers proofs do not run here either — no Docker, and
   `scripe test backend` filters the project out — so they cannot compensate for P-7.
