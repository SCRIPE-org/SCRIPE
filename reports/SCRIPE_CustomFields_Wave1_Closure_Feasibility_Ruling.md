# SCRIPE CustomFields — Wave 1 Closure Feasibility Ruling

> **Type:** Pre-plan ruling document, same standing as every prior CustomFields pre-plan
> analysis in this program. Scoped to: what remains closable in Wave 1 with no production
> access, and the Wave 2 remainder behind it.
>
> **Date:** 2026-08-17 · **Branch:** `scaling/wave2` · **Backend HEAD:** `21eff8a1`
>
> **Method:** Workflow fan-out — 4 parallel opus research lenses (lifecycle, reconciliation,
> three-provider, Wave 2 residuals), then one adversarial refutation agent per claimed-closable
> item (default-to-refuted), then synthesis. 35 agents total. Every load-bearing claim carries a
> file:line citation; several were additionally re-verified by the controller directly.
>
> **Three controller-verified corrections to earlier session reports are recorded in §1 and §3.**

---

I verified the load-bearing claims directly against source, and independently resolved one open question by generating the Oracle DDL offline. Here is the ruling.

---

# SCRIPE CustomFields — Wave 1 Closure Ruling

**Branch:** `scaling/wave2` @ `21eff8a1` · **Verified:** 2026-08-17 · **Basis:** direct source read + one empirical `dotnet ef` run

---

## 1. WAVE 1 — CAN IT BE FULLY CLOSED?

**No. Wave 1 cannot fully close, and no amount of coding in this sandbox will close it.**

Steps 1.1 through 1.5 Part A are done. Two things remain, and both are gated on events that are not code.

**1.5 Part B — the contract/drop step.** This is the step that removes the old shape. It is blocked by four separate real-world events:

| Remaining part | What actually unblocks it |
|---|---|
| Confirm the 1.2/1.3 backfills ran per environment | Read access to a production/staging database. No code answers "did this run in prod." |
| Cut over the remaining 54 entity types | 54 separate code-change-plus-deploy cycles under D21's one-at-a-time rule, plus real traffic. `CustomFieldsFeatureProvider.cs:24-27` registers exactly **1** of **55** registered entity types (verified: 55 `registry.Register(...)` calls). |
| Soak period producing a clean trend | Elapsed calendar time under real traffic. Not producible in a sandbox. |
| `DROP COLUMN` on `CustomFieldValue` scalars, then `CustomField.Options` | Explicit human sign-off. The program's own ruling forbids even *writing* this migration before the prerequisites land — pre-writing it violates a recorded decision. |

Compounding this: gate 1 (`CustomFields:Cutover:Enabled`) **does not exist in any of the 11 appsettings files** (verified, grep exit=1). So as checked in, the cutover mechanism is off in every environment, and step one of the rollout is a deploy-time config change nobody has made.

**1.6 — lifecycle + concurrency enforcement.** Partly closable, mostly not. The pure transition guard is buildable today (§2, item 2). But the *enforcement* it would feed has an unbuilt prerequisite chain, not merely unwritten code:

- `FieldDefinitionBundleBuilder.cs:73,92` is the **only** writer of both Status columns, and it hardcodes `Published`. Verified by grep: `.Status =` inside the module returns **only 4 hits, all `FieldOptionStatus`**. Nothing anywhere assigns `FieldDefinition.Status` or `FieldVersion.Status` after creation.
- Therefore nothing can ever be `Draft`, and nothing can ever be version 2. A Publish handler has nothing to operate on, and the "exactly one Published per definition" invariant (`FieldVersionStatus.cs:7-12`) is unreachable — there is no "new one" to flip to.
- The only third of 1.6 that *is* operable today — Deprecate/Archive the existing v1 — is the destructive third. `SaveEntityCustomFieldValuesCommandHandler.cs:138` filters versions to `Published`; deprecate the only Published version and the entire EntityFieldValue dual-write silently falls through with no error.

**Honest bottom line:** Wave 1 closes to roughly the same point it is at now, plus instrumentation and a handful of genuine code gaps. What is left after that is an operations program, not an engineering one.

**Struck, not deferred:** "backfill/correct existing Status values in production" is a **no-op with certainty**, derived from source, not guessed from data. One writer, one value, zero mutation sites. Do not budget for it.

---

## 2. CLOSABLE NOW — ranked

Every item below was checked against real source. Ordering is by dependency first, then risk-adjusted value.

### Tier A — no dependencies, land immediately

**A1. Record the resolved Oracle filtered-index finding (doc-only).** ⭐ *Already answered by this research.*

I ran `dotnet ef migrations script --idempotent --context OracleCustomFieldsDbContext` with **no database engine of any kind reachable**. Exit 0, 1122 lines. The answer: **Oracle.EntityFrameworkCore silently drops the `filter:` argument — it neither emits it nor errors.**

- Generated DDL line 935: `CREATE UNIQUE INDEX "IX_FIELD_DEFINITIONS_TENANT_ID_ENTITY_TYPE_KEY_STABLE_KEY" ON "FIELD_DEFINITIONS" ("TENANT_ID", "ENTITY_TYPE_KEY", "STABLE_KEY")` — no `WHERE`.
- Generated DDL line 865: same for `ENTITY_FIELD_VALUES` — no `WHERE`.
- Every `WHERE` token in the whole script sits inside `__EFMigrationsHistory` existence checks.
- Source side confirmed: `Oracle/20260815235130_...cs:283,:311` do carry `filter: "\"TENANT_ID\" IS NOT NULL"`, and the Oracle snapshot carries 4 `HasFilter` lines — the provider accepts and persists it in the model, then discards it at SQL-generation time.

The repo currently holds two contradictory positions. Both are half-right and both need correcting to: *"Oracle EF Core accepts `HasFilter` but silently drops it from generated DDL."*

- Files: `src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs:113-119` and `Persistence/Configurations/EditionPromotionConfiguration.cs:51`.
- Size: **trivial** — two comment corrections plus a finding recorded in `reports/`.
- Note the real as-built consequence: Oracle gets an **unfiltered** unique index over a nullable `TENANT_ID` (`RAW(16)`, nullable — generated DDL line 425 et al). Whether Oracle's composite-unique NULL semantics actually reject two global rows sharing `(NULL, key, key)` needs an Oracle engine and is a separate, blocked question. Record it; do not guess it.

**A2. Pure domain transition guard for `FieldDefinitionStatus` / `FieldVersionStatus`, with unit tests.**

The rule is fully specified in prose at `FieldDefinitionStatus.cs:8-14` (forward-only, monotonic by ordinal, skipping allowed, no backward transition) and enforced by **nothing** — verified: grep for `CanTransition|IsValidTransition|TransitionGuard|TransitionRule|StatusTransition` across the entire backend returns **zero files**. No DB constraint either (`Status` is a plain non-nullable int on all three providers).

- Why it matters: it is the prerequisite for 1.6's handler, not its dependent. Building it now means the eventual publish handler has a tested rule to call rather than inventing one under deadline.
- Files: new file under `CustomFields.Domain/`; tests land in the existing `tests/CustomFields.Application.Tests/` (which already references `CustomFields.Domain` transitively) — **no new test project, no `.sln` edit**.
- Size: **small** — one static class, exhaustive enum-pair matrix.
- Two spec gaps the author must decide: (a) `FieldVersionStatus.cs:17` says "no-skipping-back", which reads ambiguously against `FieldDefinitionStatus.cs:10-11`'s explicit "skipping a state is allowed" — **FieldDefinitionStatus is authoritative**; (b) the self-transition diagonal (Published→Published) is unspecified in both doc comments — 4 of 16 cells need an author ruling.
- Ships with no consumer. That is a value question, not a buildability one.

**A3. Computed drop-readiness verdict on `ReconciliationReport`.**

The runbook makes an operator eyeball four conditions by hand (`guides/customfields-wave1-step1.3-dual-write-runbook.md:184-187`, verified verbatim): `RowCountParity: true`, `ScalarMismatches: 0`, `SourceValuesExcludedNoDefinitionTwin: 0`, `JoinKeyMismatches: 0`. **No code anywhere evaluates that conjunction.**

Every input already exists in the handler before the record is constructed: `ReconcileEntityFieldValuesQueryHandler.cs:262` (parity), `:157` (excluded-no-twin), `:208-211` (scalar), `:226-229` (join-key). Construction site is `:257-271`; there is exactly one `new ReconciliationReport` in the repo, so additive members are safe. Zero frontend consumers.

- Why it matters: this is the interpretation layer that turns a blocked measurement into a one-call answer the moment someone *does* have production access. It is the highest-leverage thing on this list relative to its size.
- Two design holes to close while you are in there, both visible in source: the query permits `EntityTypeKey == null && TenantId == null`, and a bare bool on an unscoped report reads misleadingly green (runbook `:189-193` insists on per-tenant scope); and a scope with `UnfilteredSourceValueCount == 0` satisfies all four conditions **trivially** — the verdict must not report green on an empty scope.
- Files: `ReconcileEntityFieldValuesQuery.cs:51-65`, handler `:257-271`, `tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs` (pure NSubstitute, **no Docker**), runbook §5.3.
- Size: **small**.

**A4. N4 — replace the hardcoded `"Email"` unmapped-type probe.**

Verified at `customFieldsCrudIntegration.test.tsx:97`. `"Email"` is unmapped on both sides today (backend enum has 5 members; frontend union and `VALUE_TYPE_CATALOG` have the same 5), so the `?? "text"` fallback is what the test actually exercises. Swapping for `"__NeverAValueType__"` preserves every assertion and defuses a Wave-3 landmine.

- Size: **trivial** — one literal, one comment. Line numbers in the backlog drift by one (key `:89`, labelEn `:90`, labelAr `:91`), and there is a **third** prose-only mention at `formatCustomFieldValue.test.tsx:87` the backlog omits.

### Tier B — small, land next

**A5. Fixed 4000-char length guard in `TextValueTypeHandler.Validate`.**

Verified: `TextValueTypeHandler.cs:28-29` is literally `=> scalar?.ToString();` — a pure no-op, and it **is** reached for over-length input. The 4000 bound is shipped on all three providers (`character varying(4000)` / `nvarchar(4000)` / `VARCHAR2(4000)`). Today an over-length value is caught only by the provider at `SaveChangesAsync`, and the handler's sole catch filters on `UNIQUE`/`duplicate` — so a length error escapes as an **HTTP 500**.

- **Size correction: not "small".** `TextValueTypeHandler` is the one handler with no `ILocalizer` — `CustomFields.Application/DependencyInjection.cs` says so explicitly. Adding a localized error means a constructor parameter, which breaks **~20 `new TextValueTypeHandler()` call sites across ~18 files**, six of them in `tests/API.IntegrationTests/CustomFields/`. Mechanical, compile-checkable, no database needed — but budget for it.
- **Provider caveat, state it in the code:** the guard is exact on PostgreSQL (character semantics, and the configured default) and SQL Server (UTF-16 code units = .NET `string.Length`). On Oracle, `VARCHAR2(4000)` with no length qualifier defaults to **BYTE** semantics and no `NLS_LENGTH_SEMANTICS=CHAR` is set anywhere — so ~2000 characters of Arabic (a first-class locale here) still trips ORA-12899. Scope the item honestly as "closes the failure mode on 2 of 3 providers" or make it byte-aware.
- Explicitly **not** Step 2.5's ValidatorKind work, which needs 2 new columns and a 3-provider migration.

**A6. Accessible names for the 4 mislabeled `GenericSelect` consumers.**

The mechanism is shipped: `aria-label`/`aria-labelledby` are first-class props (`generic-select.tsx:98,:100`), forwarded to a real `role="combobox"` div. Verified all four sites have a `<Label htmlFor>` next to a select that computes **no** accessible name — and `FeatureDefinitionFormFields.tsx:88` has no `id` at all, so `htmlFor="fd-value-type"` binds to nothing.

- **Title correction:** "remaining" is wrong. I count **40 files** containing `<GenericSelect` and only **5 usages** passing an accessible name. Roughly the whole surface has the defect. What makes these 4 special is that they carry a *lying* `<Label htmlFor>` — worse than no label, because it looks correct in review. Fix these 4; open a separate tracked item for the rest rather than pretending it is closed.
- Size: **small** — 3 files, 4 sites, ~5 lines, plus regression tests using the existing "unable to find accessible name" pattern.

**A7. D11 decision record — does "stamp set once, never regenerated" still stand?**

The ruling exists, the code comment exists (`SaveEntityCustomFieldValuesCommandHandler.cs:290`), and a mutation-verified test pins it. Writing the decision down alongside any rotation work stops a future reader "fixing" it into an incident.

- **Correct the framing:** non-rotation is **not** a one-off carve-out. It is universal across all seven CustomFields entities, with zero reassignments anywhere in the module.
- **Only the "carve-out stands, record it" branch is closable.** The re-rule branch is production-gated (see §3).
- Size: **small** — a `reports/` decision record, at most one comment/test touch.

**A8. Drift signal on `RepairSyncResult`.**

`RepairFieldDefinitionTwinsCommand.cs:36-39` openly documents that `TwinsRepaired` "does NOT mean the row's data actually differed." Both source and twin values are in hand at `RepairFieldDefinitionTwinsCommandHandler.cs:150-155`.

- **Do not sell this as soak evidence.** A measurement taken by the same pass that erases the drift can never produce a trend, and repair-sync is a whole-table write the runbook confines to a maintenance window. It is a *repair receipt*, nothing more.
- Two traps the size estimate hides: (1) `FieldDefinitionBundleBuilder.BuildOptions` hardcodes `LabelAr = null` and `Status = Active`, so a naive desired-vs-live comparison reports **permanent, never-clearing** LabelAr drift for any option with a real Arabic label; (2) a per-row increment at `:150` fires for rows in a batch that later **fails** at `:223` — the existing test asserts `TwinsRepaired == 0` for a failed batch, so the new counter must be staged and committed alongside `repaired += pending.Count` at `:228`.
- Size: **small**, with care.

### Tier C — medium, real dependency chain

**A9. Extract the duplicated cutover-gate expression into one shared service.** *(precursor to A10 — do not skip)*

Verified byte-identical duplication: the private helper at `GetEntityCustomFieldValuesQueryHandler.cs:81-84` and `GetBulkEntityCustomFieldValuesQueryHandler.cs:83-86`, and the 5-line gate at `:160-164` / `:170-174`.

This was previously judged not-closable on the grounds that its named consumer (A10) does not exist. That objection dissolves when A9 and A10 are sequenced together — but **two hazards it raised are real and must be honored**:

- **Accessor divergence.** The gate uses `_currentUser.TenantId`; the tenant-existence check in the *same handlers* uses `_currentUser.EffectiveTenantId` (`= ContextTenantId ?? TenantId`). These genuinely differ under impersonation/platform context. Normalizing to one accessor during extraction silently changes which tenant the read-source flag is evaluated against. The unit tests stub the two independently and **will not catch it**.
- **Captive dependency.** `IFeatureChecker` and `IModuleFeatureProvider` are Singleton; `ICurrentUser` is Scoped. A new service capturing `ICurrentUser` and registered Singleton pins the first request's tenant for the process lifetime. This module has shipped that exact bug twice, and the app does not enable `ValidateScopes` — so the failure is **silent, not a startup error**.
- Also preserve the three `DidNotReceiveWithAnyArgs().IsEnabledAsync(...)` assertions that guard the fail-open short-circuit: inject the **real** service into unit fixtures, not a mock, or that guarantee becomes untested.
- Size: **small mechanically, medium with the constraints above.** Note 4 call sites live in Testcontainers integration tests — they compile without Docker but cannot be *run* here.

**A10. Cutover-state enumeration query/endpoint over all 55 entity types.**

Reports per entity type: gate 1 (`CustomFieldsCutoverOptions.Enabled`), gate 2 (flag registered in any `IModuleFeatureProvider`), gate 3 (`IFeatureChecker.IsEnabledAsync` for a supplied tenant). Every input is already in-process and already consumed by the two read handlers. **No such query exists** — verified: grep for `Cutover` across `src/` returns only the flag/options classes, the two read handlers, two entity doc-comments, DI, and the feature provider.

- Why it matters: today an operator answering "what is actually flagged on?" must combine three sources by hand, and the Entitlements `/features/resolved` endpoint **cannot substitute — it is blind to gates 1 and 2**. This is the single biggest missing-tooling gap in the whole reconciliation surface.
- Files: new query + handler in `CustomFields.Application/Queries/`; endpoint on `CustomFieldsOpsController.cs` (alongside `:86`); new permission in `CustomFieldsPermissionProvider.cs`.
- **Mandatory security shape — see §5.** Permission must carry `PlatformOnly: true`, and the handler must re-check `IsSuperAdmin` server-side.
- Answer-fidelity caveats to document on the endpoint itself (they do not block building it): gate 3 is meaningless where `NoOpFeatureChecker` is registered (returns `true` unconditionally → false green on all 55 rows), and values are cached 10 min sliding / 30 min absolute in a **non-distributed** in-process `IMemoryCache`, so a freshly flipped flag reads stale for up to ~30 min per instance. Do **not** short-circuit the loop when gate 1 is false — that hides gate 3's real value in exactly the environment where an operator is preparing a cutover.
- Size: **medium**.

**A11. N3 — hoist `assertSelectCustomFieldValuesValid` above the entity mutation in the 9 save flows.** ⚠️ *highest-risk item on this list*

Verified: the validator is synchronous and pure over `(fieldConfigs, values, t)` with no `ownerId` (`renderCustomFieldControl.tsx:363-376`), and is the first statement of each save function in all 9 viewmodels (confirmed — exactly 9 non-test consumers).

**Read this before scheduling it.** The hoist is **not behavior-neutral on edit flows.** In edit mode the *stored* value becomes `defaultValue`, and the validator reads `values[fc.name] ?? fc.defaultValue ?? ""` — so it validates untouched fields' stored values. Two existing tests are literally named *"rejects a stale default Select value."* Today a stale stored Select blocks only the custom-field half and the entity update still commits. **After the hoist it blocks the entire entity save**, locking an admin out of saving *any* change to that webhook/template/plan/definition until someone repairs the options or the value.

How many rows are in that state right now is **unanswerable without production data**. That does not block writing the change — it blocks shipping it blind. Land it behind the A3 verdict/enumeration work, or pair it with a query that counts affected rows first.

- Two factual corrections: only **7** `*.customFields.test.tsx` suites exist, not 9 — the definitions and feature-definition flows are pinned by *component-level* suites requiring full-view render edits, not `renderHook` edits. And 4 of the 9 submit functions are plain non-memoized functions with no dep array, so "same useCallback deps" is false and exhaustive-deps will need attention.
- Size: **medium**, understated.

**A12. Close the 10th, unlisted N3 gap: `GenericCrudView`'s own create/edit paths have no Select validation at all.**

Verified independently: grep for `assertSelectCustomFieldValuesValid|validateSelectCustomFieldValue|CustomFieldValidationError` across `src/core/` returns **0**. `GenericForm`'s validator checks only required-emptiness for custom component types — no option-membership check anywhere. So `generic-crud-view.tsx:1105-1152` (create) and `:1189-1211` (edit) are two more real flows with the identical defect, and **A11 does not close the ordering problem** without them.

- Both inputs are already in core scope (`t`, and `customFieldsForCreate/ForEdit.fieldConfigs`), the i18n key resolves in core, and the backend already rejects out-of-options values with a 422 — so this is a UX/earlier-failure improvement, not a security fix.
- Likely **easier than billed**: the validator is pure over `FieldConfig` + a translate fn and touches no module data layer, so routing it through `CustomFieldsExtensionApi` is one option, not a requirement. ("core cannot import from `src/modules/*`" is a convention with ~17 existing carve-outs and **no lint rule enforcing it**.)
- Size: **small-to-medium**.

### Tier D — tooling and CI

**A13. `scripe db script` subcommand** (emit idempotent SQL per provider, offline). Empirically proven to work — I generated Oracle DDL with no engine present. Note the mechanism is *not* the dummy-connection fallback (that branch is unreachable; a real Postgres connection string is configured and simply never opened). Note also it overlaps a half-broken existing `db export --format sql`. **Size: small.** *Priority dropped* — its main justification (answering the Oracle question) is already spent.

**A14. Fix `scripe db export --format sql`.** Reproduced the failure and the fix by execution: without `--context` it dies with "More than one DbContext was found"; with `--context SqlServerCustomFieldsDbContext` it wrote 332 lines of valid DDL, no engine running. Blast radius understated — **all 17 modules** declare 3 contexts, so the command fails 100% of the time. Lives in the separate `SCRIPE-Dev-Tools` repo (cross-repo commit + `tsc` rebuild). **Size: small.**

**A15. No-database migration smoke step in backend CI.** Verified `backend-ci.yml:21-32` is restore/build/test only, and `dotnet test` only ever exercises the PostgreSql chain. **Hidden dependency the backlog missed:** no `appsettings.json` is tracked anywhere (`.gitignore:32`), and the design-time factory loads it with `optional: false` — so on a fresh CI checkout every `dotnet ef` invocation dies. Prepend `cp appsettings.example.json appsettings.json`. Also needs explicit `dotnet-ef` install (no `.config/dotnet-tools.json` exists), `--configuration Release` alongside `--no-build`, and an explicit `--context` per invocation → 34 invocations, so write a loop. **Size: small-medium, not "a handful of YAML lines."**

**A16. Automated three-provider migration-parity test.** Buildable with zero production access — pure filesystem/text analysis. But **the claimed allowlist is provably insufficient**, so size this as **medium-large**: it must additionally encode `SqlServerCascadeFixConvention` semantics (including an order-dependent `Skip(1)` rule a static allowlist cannot reproduce), Oracle's `TimeOnly`/`DateOnly` → `string` substitution, per-property identity-column variants, and the hand-written provider-branched filters in `EntitlementsDbContext`. Two structural traps: `Entitlements/PostgreSql/20260620000000_AddLeadCommunicationLog.cs` has **no `.Designer.cs`** (the only such case in the repo), and Identity has **two** migration trees, the second with no snapshot at all. The migration-*name* parity half is clean, with one legitimate exception (`SnakeCaseNamingConventionCatchup`, absent on SqlServer by design — verified: CustomFields is 5/6/6 for exactly this reason).

### Tier E — needs a human ruling before code

**A17. Make `formatCustomFieldValue.tsx` catalog-driven.** Nothing needs production. Blocked only on an unmade design decision: whether a metadata catalog should carry behavior. Consequences are all visible in-repo — it turns `valueTypeRegistry.ts` into a JSX-carrying module, invalidates a deliberately-written whole-object `toEqual` gate, and makes the backend `Descriptor` mirror partial by design (a C# record cannot hold a React render function). Note the doc-reconciliation surface is **seven** places, not one. **Sequence deliberately against Step 2.5**, which is chartered to copy this exact catalog pattern.

**Closable regardless of the ruling:** add a completeness test that fails when a catalog type has no formatter branch. Gets the safety benefit without deciding the structural question. **Size: small.**

---

## 3. NOT CLOSABLE

| Item | Precise blocker | Closable sub-part? |
|---|---|---|
| **Rotate `ConcurrencyStamp` + add conflict catch** | Contradicts live ruling D11 and targets the wrong row. `CustomField` — the row `UpdateCustomFieldCommandHandler` actually edits — has **no `ConcurrencyStamp` at all**, and definition reads still come off it. Arming the *twin's* token while the source of truth is un-tokened lets a shadow row's stamp roll back a real write inside the single shared `SaveChangesAsync` at `:218`, turning successful admin edits into 500s. Also: all reads are `AsNoTracking` detached, so rotating **before** `Update()` puts the new stamp in the WHERE clause → unconditional exception on every save. | **No.** Correct sequencing is *after* the definition-side cutover, which is 1.5B. |
| **Red tests proving the token is inert** | Would invert a mutation-verified guardrail enforcing an active ruling. The second claimed assertion is already shipped at one site and structurally impossible at the other (`RepairFieldDefinitionTwinsCommandHandler` converts *any* exception into a per-row failure detail by deliberate design). | No. |
| **Publish/Deprecate/Archive handlers** | Nothing can be `Draft` and nothing can be version 2 — the sole `new FieldVersion` site hardcodes `VersionNumber = 1, Status = Published`. The version-*minting* command doesn't exist and isn't in scope. The one operable third (Deprecate v1) silently kills the live dual-write. | **Yes:** the A2 transition guard. |
| **DB unique constraint "one Published per definition"** | Needs production row counts + a 3-provider filtered-index migration. Also **out of spec** — `FieldVersionStatus.cs:7-12` explicitly says procedural, "not by a DB constraint." | Procedural enforcement inside the (unbuilt) publish handler. Guard = A2. |
| **Surface `Status`/`ConcurrencyStamp` on read DTOs** | Both read handlers source the **legacy** `CustomField` table, which has neither column. Projecting from `FieldDefinition` requires the twin backfill to have **run** in that environment — a production row-count fact. Separately, a global `ETagMiddleware` overwrites any controller-set ETag on every GET, so the ETag/If-Match half needs shared cross-module middleware changes. And `Status` is a permanent constant today. | Narrow version only: `Status` via optional twin lookup with null fallback, ETag half dropped. Low value. |
| **`FieldDefinition.Status` read filter** | Filtering the two cited repository methods is a **data-integrity regression**: they are the sole backfill idempotency check and the orphan-sweep/repair loader. Filtering hides already-backfilled twins → duplicate-insert failures and unswept orphans, across all tenants (`IgnoreQueryFilters`). And every row is `Published`, so any filter is an untestable no-op. | Doc-only branch is already satisfied by four existing artifacts. **Strike it.** |
| **Whole-system 55-type drop-readiness roll-up** | Depends on A3 + an efficiency fix that is itself blocked. More fundamentally, the gate is entity-type **× tenant**, and **no tenant-enumeration abstraction is reachable** from CustomFields (`ITenantInfoResolver` offers only by-id / by-ids / `SearchAsync(maxResults=50)`). A tenant-blind roll-up answers the wrong question. | A3 + A10 individually. |
| **Composite "is X safe to cut over for tenant T"** | Depends on A3 and A10 landing first. The actionable failing-reason taxonomy is **not buildable against the current contract**: `IFeatureChecker.IsEnabledAsync` returns a bare `bool`, so "tenant override false", "Entitlements threw", and "NoOp always true" are indistinguishable. Fixing that means changing a shared Core interface consumed by 5+ modules. | Not as scoped. |
| **Push reconciliation scoping into SQL / roll-up mode** | Acceptance criterion is "byte-identical", which the unit suite **structurally cannot test** (in-memory LINQ provider evaluates predicates EF can't translate, with C# ordinal string equality). Needs the Docker Postgres suite. The FieldOption half is also not implementable as written — `FieldOption` has no `EntityTypeKey`, and tenant-scoping it would **delete** cross-tenant drift signal. | Narrow `.Where()` pushdown only; still unverifiable here. |
| **Scheduled reconciliation job + snapshot table** | Skeleton is codeable, but: the pass threshold is explicitly Part B; a background scope resolves `ICurrentUser.TenantId` to **null**, and a null-TenantId row is readable by **every** tenant — so the straight-line implementation persists cross-tenant mismatch row-ids globally (**P0**); and the evidence trail would not cover `CustomField.Options`, the column whose drop is the actual data-loss event — manufacturing false drop-readiness. | Not as scoped. Fix the tenant-stamping and options-coverage design first. |
| **`scripe db compare` → real parity assertion** | There is no parity invariant to assert. SqlServer is legitimately one migration behind in **13 of 17 modules** by design. A set-difference that exits non-zero fails permanently and unfixably. Also every logical migration carries a different per-provider timestamp, so the described diff reports 100% drift. | Only after A16 establishes a legitimate-divergence allowlist. |
| **Unique-index filter divergence as an authored decision** | The *code* half needs an Oracle engine for the NULL-semantics question, and the converge direction risks a `CREATE UNIQUE INDEX` that fails on existing duplicate global rows (production row counts). | **Yes — and it just got bigger.** A1 resolves the "emit/drop/error" half definitively. Record it. |
| **Step 2.5 ValidatorKind** | Needs 2 new `CustomField` columns → 3-provider migration → rollout. | **Yes:** A5, which needs no columns and should not wait. |
| **Running integration tests / soak / prod DROP** | Docker; elapsed calendar time; irreversible destructive migration under a human-confirmation ruling. | Writing tests, yes. Running them, no. Pre-writing the DROP migration, **no** — forbidden by recorded ruling. |

---

## 4. THREE-PROVIDER IMPACT

**No closable item in §2 requires a migration. Not one.**

That is the cleanest finding in this document and it should be stated plainly in the plan: the entire Wave-1-closure work package is schema-neutral. There is no `PostgreSql` + `SqlServer` + `Oracle` generation step, no `Down()` to review, no apply order to rehearse, and therefore **no migration-data-loss exposure**.

| Item | Migration? | Provider-divergence risk |
|---|---|---|
| A1 Oracle filter finding | No — doc only | *This is the divergence.* Runtime state is SqlServer **filtered**, PostgreSql **unfiltered**, Oracle **unfiltered (silently dropped)**. Do not "fix" it by hand-writing filter strings — the house pattern exists precisely because hand-written filters are copied verbatim into every provider's migration and have broken twice. |
| A2 transition guard | No | None — `CustomFields.Domain` references no EF, no provider, no DbContext. |
| A3 verdict field | No | None — pure in-memory computation over an already-built record. |
| A4 / A6 / A11 / A12 frontend | No | N/A. |
| A5 Text 4000 guard | No — reuses shipped column width | **Yes.** Exact on PostgreSql (character semantics) and SqlServer (UTF-16 units = `string.Length`). **Not exact on Oracle**: `VARCHAR2(4000)` defaults to BYTE semantics, no `NLS_LENGTH_SEMANTICS=CHAR` anywhere, so Arabic text still trips ORA-12899 at ~2000 chars. |
| A7 / A8 / A9 / A10 | No | None. A10 touches no repository at all. |
| A13–A16 tooling/CI | No | These *observe* provider divergence; they create none. A16's whole difficulty is that legitimate divergence is broader than assumed. |
| A17 formatter | No | N/A. |

Schema-touching work is confined entirely to the §3 blocked list: the DROP COLUMN migration, the unique-index filter convergence, ValidatorKind's 2 columns, and the snapshot table.

---

## 5. SECURITY

No closable item introduces a P0 as written. Four require an explicit control, and I am being deliberately conservative.

**P0-class if implemented carelessly — A9 (gate extraction).** Two silent cross-tenant failure modes:
1. **Accessor normalization.** The gate uses `_currentUser.TenantId`; the sibling check in the same handlers uses `EffectiveTenantId` (`ContextTenantId ?? TenantId`). Collapsing them changes which tenant the read-source is decided for under impersonation. The unit tests stub these independently and will pass either way.
2. **Captive dependency.** `ICurrentUser` is Scoped; `IFeatureChecker`/`IModuleFeatureProvider` are Singleton. A Singleton-registered extraction pins the first request's tenant process-wide → every subsequent tenant reads from the wrong source. The app does not enable `ValidateScopes`, so **this fails silently, not at startup**. This module has shipped this exact bug twice.

**Mandatory control — A10 (cutover-state endpoint).** It accepts an arbitrary `tenantId`. Its only structural guard would be `PlatformOnly: true` — and the runtime re-check behind that is explicitly defense-in-depth that **fails open**: the HTTP admin-permission cache returns an empty set on any exception, and the null cache always returns empty, which makes the authorization handler a no-op in those hosts. Therefore, non-negotiably:
- permission entry **must** carry `PlatformOnly: true` (matching the verified `custom-fields.reconcile-values` shape), **and**
- the handler **must** re-check `_currentUser.IsSuperAdmin` server-side, matching the four existing ops *command* handlers. Note the existing reconcile *query* handler does **not** do this — do not copy that omission.

The payload itself is three booleans per entity type, so it leaks strictly less than the reconcile endpoint already does.

**Availability regression, not a security P0, but the most likely thing to cause an incident — A11 (N3 hoist).** After the hoist, a stale stored Select value blocks the **entire** entity save, not just the custom-field half. Admins get locked out of editing affected webhooks/templates/plans/definitions with no self-service remedy. The blast radius is a production-data question. Ship it with a count first, or behind the readiness tooling.

**Explicitly cleared:**
- No closable item runs a migration → **no migration-data-loss exposure**.
- No closable item touches financial paths, booking allocation, youth data, protected media, or secret handling.
- A12 is not a security fix — the backend already rejects out-of-options values with a 422 server-side. Do not let it be sold as one.
- A3's verdict exposes no new data; the endpoint is already `PlatformOnly` permission-gated.
- A5 changes a 500 into a 400 on the same rejected write; single `SaveChangesAsync`, no partial state.

**Standing rule reaffirmed:** the cross-tenant `IgnoreQueryFilters` reads in the ops surface are safe **only** because of `PlatformOnly: true` plus the authorization handler denying any caller carrying a tenantId claim. Any new ops query must inherit that shape deliberately, never by copy-paste.

---

## 6. WAVE 2 REMAINDER

After Wave 1 closes as far as it can, this is what is genuinely left, ranked:

1. **Step 2.5 — ValidatorKind.** The largest remaining chartered item: 2 new `CustomField` columns, a 3-provider migration, a closed 13-member enum, 13 validator implementations, length-before-regex + fail-closed-timeout infrastructure, DTO/command plumbing, and an admin picker. All of it is nobody-has-written-it-yet code; only the production `migrate` and any canary observation need access nobody has. **A5 must not wait on this.**
2. **A17 — the catalog-behavior ruling**, then the mechanical work behind it. Sequence *before* 2.5 copies the catalog pattern, or accept that 2.5 codifies a pattern you are about to change.
3. **A11 + A12 — save-ordering**, treated as one item. A11 alone does not close the problem, and A11 alone carries the lockout risk.
4. **RC22 — react-query migration for the two fetch hooks.** *Do not schedule as currently scoped.* The claim "12 call sites need no changes" is false: `useTenantPlanEditViewModel` keys on a real `ownerId`, saves values, then invalidates only the tenant-plan keys — never the custom-fields key. Under the global 2-minute `staleTime` that becomes a stale read **and a stale write-back** of pricing-record values. Cache invalidation on the save path must be in scope. Also, the designated "before baseline" test uses three *distinct* keys that react-query will not dedupe, so it does not measure what the fix improves.
5. **The wider `GenericSelect` a11y backlog** — ~35 further sites beyond A6's four.
6. **The definition-twin reconciliation gap.** There is **no** read-only reconciliation for `CustomField.Options` → `FieldOption` anywhere; the existing report covers entity field *values* only. This is the real drop-gate instrument gap, and A8 does not close it.
7. **`guides/workspace_custom_fields_guide.md` rewrite** — already tracked, correctly gated on Wave 1 being done.

---

## 7. RECOMMENDED EXECUTION ORDER

| # | Item | One-line rationale |
|---|---|---|
| 1 | **A1** Oracle filter finding (doc) | Already answered by this research; costs almost nothing and corrects two wrong comments in shared code today. |
| 2 | **A4** N4 placeholder swap | One literal; removes a Wave-3 landmine while the context is loaded. |
| 3 | **A2** Transition guard + tests | Zero dependencies, zero risk, and it is the prerequisite 1.6 will need rather than invent later. |
| 4 | **A3** Reconciliation verdict field | Highest leverage per line on the list — converts a blocked measurement into a one-call answer for whenever access arrives. |
| 5 | **A7** D11 decision record | Land it next to A3 so the concurrency carve-out and the readiness work are read together, not as a contradiction. |
| 6 | **A6** Four accessible names | Small, self-contained, and fixes labels that currently *lie* to reviewers. |
| 7 | **A5** Text 4000 guard | Closes a live 500-on-over-length path; do it before 2.5 so the failure mode is gone regardless of when ValidatorKind lands. |
| 8 | **A9** Gate extraction (constrained) | Must precede A10 or A10 becomes a third divergent copy of a security-relevant gate. Honor the accessor + lifetime constraints. |
| 9 | **A10** Cutover-state endpoint | The biggest missing-tooling gap; ship with `PlatformOnly: true` **and** the in-handler SuperAdmin re-check. |
| 10 | **A8** Repair drift counter | Useful receipt, low risk; sequence after A3 so nobody mistakes it for soak evidence. |
| 11 | **A15** CI migration smoke step | Cheapest real coverage for the two providers nothing exercises; remember the untracked-`appsettings.json` fix. |
| 12 | **A14** Fix `db export --format sql` | Latent 100%-failure command; small, and it removes a trap before anyone leans on it. |
| 13 | **A13** `scripe db script` | Now a convenience rather than a blocker — reconcile it with A14 instead of duplicating. |
| 14 | **A12** GenericCrudView Select validation | Do this *before* A11 so the ordering fix covers all flows rather than 9 of 11. |
| 15 | **A11** N3 hoist | Last of the code items: needs A3/A10 context to size the lockout blast radius honestly. |
| 16 | **A16** Migration-parity test | Largest tooling item, and its allowlist is the real work; do it when nothing is queued behind it. |
| 17 | **A17-lite** Formatter completeness test | Buys the safety benefit without pre-empting the structural ruling. |
| 18 | **A17 ruling** → then Step 2.5 | Decide catalog-behavior before 2.5 copies the pattern it would change. |

**Stop line.** After #18 the remaining Wave 1 work is operations: production reads, 54 staged deploys, a soak, and a human-confirmed destructive migration. Do not let the plan imply otherwise, and do not write the DROP migration in advance.