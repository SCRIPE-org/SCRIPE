# Scaffolding Capability Matrix

Scope: current `SCRIPE-Dev-Tools/scripe-cli` and `scripe-codegen` source as inspected on 2026-10-21. “AUTOMATIC” means verified in the current host composition; it does not certify each generated module's complete adoption.

## Existing generator entrypoints and template resolution

| Concern | Current entrypoint | Existing generator/template path | Shared Foundations behavior |
|---|---|---|---|
| New module | `new-module` (`src/registrars/scaffolding.ts` → `src/commands/new-module.ts`) | `src/generators/backend/module-generator.ts` with `templates/backend/module/*.hbs`; frontend uses `src/generators/frontend/module-generator.ts` and `templates/frontend/module/*.hbs` | Basic module defaults remain. `--lookup-provider` opts the initial backend entity into lookup; no provider code is emitted when disabled. |
| Add entity/feature to an existing module | `new-feature` (`src/commands/new-feature.ts`) | `src/generators/backend/feature-generator.ts` with `templates/backend/feature/*.hbs`; frontend uses `src/generators/frontend/feature-generator.ts` and `templates/frontend/feature/*.hbs` | `--lookup-provider --lookup-display-field --lookup-search-fields` opts in the safe tenant-scoped lookup adapter. |
| Command, handler, repository and CRUD tests | `new-module`, `new-feature`, plus `scaffold full` | Existing module/feature entity, command, handler, repository, controller and test templates; no separate Shared Foundations framework | Preserve Result/CQRS/AstraFlow and module boundaries. Idempotency blueprint requests fail closed; current generator has no durable receipt scaffold. |
| Lookup/provider | `new-module --lookup-provider`; `new-feature --lookup-provider ...` | `FeatureEntityLookupProvider.cs.hbs`, `FeatureLookupSearchSpec.cs.hbs`, module `EntityLookupSearchSpec.cs.hbs`, repository partials, provider and EF repository test templates | Opt-in only; field allowlist, scope and FLS checks are required by generated path. |
| Standalone artifacts | `new-event`, `new-spec`, `new-validator`, `new-repository`, `new-service`, `new-test`, `new-integration-test`, and related `new-*` commands in `src/registrars/codegen.ts` | `src/commands/codegen-advanced.ts` and `@scripe/codegen.renderArtifact`; bundled templates are generated into `scripe-codegen/src/templates/generated-templates.ts` by `scripe-codegen/scripts/bundle-templates.mjs` | These artifacts do not automatically wire a full workflow. In particular, `new-event` is a notification/logging artifact, not a transactional producer or deduplicating consumer. |
| Entity evolution | `evolve-entity` | `@scripe/codegen` artifact path plus official migration workflow | Generated property/configuration changes still require migrations via `scripe db`; no direct migration fabrication. |
| Migrations and seed | `db add-migration`, `db remove-migration`, `db update`, `db status`, `db diff`, `db generate-seed`, `db seed` | `src/registrars/database.ts` delegates to `src/commands/db-*`; EF/provider artifacts are controlled by the CLI | Provider, target and environment checks remain authoritative. The generator does not create migrations from a template. |
| Docs | Package `README.md` and `docs/shared-foundations-generation.md` | Existing CLI documentation source | No module-doc scaffolder is part of the verified capability path; this delivery adds usage to the existing docs source. |

The CLI `.hbs` resolver is `src/utils/template-engine.ts::renderTemplate`; it loads the configured template directory and caches compiled Handlebars templates. `@scripe/codegen` uses its generated template bundle for pure artifact/module rendering. Extend these existing paths and keep option-off output stable.

## Decision categories

| Capability | Classification | Current behavior |
|---|---|---|
| Tenant/auth/PBAC, validation/error, feature/quota and observability hooks | **AUTOMATIC where composed** | Reuse current Host/Core registration; generated lookup additionally enforces its selected entity fields and scope in the owning repository. |
| Basic entity lookup | **CONDITIONAL / OPT-IN; SMALL-CATALOG LIMIT** | Generated only with `--lookup-provider`; requires an actual picker use case, tenant scope and explicit safe fields for add-feature. The 500-row candidate cap limits materialized candidates, but the substring predicate can still make the database examine the full authorized entity scope. Use only for intentionally small reference catalogs; large entities need a module-owned indexed query plan. Disabled means no lookup provider, repository methods, test files or dependency edits are added. |
| Durable idempotency, derived multilingual/contact indexes, fuzzy ranking, workflow-specific Outbox/Inbox consumers, committed-effect audit and frontend retries | **CONDITIONAL / OPT-IN** | Select only for a real operation/workflow; the current CLI does not generate these paths. Idempotency blueprint opt-in is refused until a module-owned receipt/fingerprint contract exists. |
| Fingerprint fields, receipt retention/transaction, searchable fields and visibility, ranking, contact identity/region, event meaning/provider compensation and audit classification | **DOMAIN-OWNED** | Never inferred from entity properties or generated defaults. Require an owning decision before claiming a capability is complete. |
| Client stable-intent retry in current CLI; Party contact phone search/duplicate suggestions | **N/A to this generator / NOT ADOPTED by Party** | No frontend retry scaffolder exists here; Party's handoff explicitly reserves contact-domain policy, query scope, FLS, index and migrations to Party owners. |
| Outbox/Inbox mapping/processing and generic DDD Created/Updated capture | **AUTOMATIC RUNTIME WIRING; MIGRATION CONFLICT** | Module template registers processing and Core maps/captures messages, but the generated DbContext leaves `IncludeOutboxInMigrations` false. Accepted ADR-011 requires module-owned migrations; owner intent wants event tables only for real workflows. This remains unresolved. It is not workflow-specific Inbox deduplication. |

| Capability | Status | Current generator behavior and ownership |
|---|---|---|
| Tenant resolution/filtering | AUTOMATIC where composed | Host/module/Core infrastructure exists. Generated code must use it; effective enforcement still needs module/host negative tests. |
| Authentication, authorization, validation, error and observability hooks | AUTOMATIC where composed | Host and Core register these shared pipelines. No duplicate per-module middleware. |
| Feature/quota checks | AUTOMATIC in Core request pipeline | `FeatureCheckBehavior` is registered by `AddCoreApplication`; operation reachability and configuration still need tests. |
| Field restrictions | AUTOMATIC in Core request pipeline | `FieldRestrictionEnforcementBehavior` is registered. Searchable-field FLS remains module query responsibility. |
| Durable idempotency | OPT-IN + MODULE-OWNED; NOT GENERATED | Blueprint `security.idempotent: true` is refused. Core `IdempotencyKey` only supplies scoped key identity; no generic durable receipt/fingerprint contract. |
| Baseline CRUD text search | AUTOMATIC baseline | Existing CRUD list/SearchSpec generation remains. It is not a derived multilingual index, safe cross-module lookup or fuzzy query. |
| Arabic/English derived search | OPT-IN + MODULE-OWNED; NOT GENERATED | Pure Core normalizer/matcher exists; module chooses fields, scope, storage/profile, indexes, ranking, backfill and rollback. |
| Fuzzy/token ranking | OPT-IN + MODULE-OWNED; NOT GENERATED | Core matcher/scorer helpers are not a bounded authorized repository adopter. |
| Contact search/duplicate suggestions | OPT-IN + MODULE-OWNED; NOT GENERATED | Pure normalizers/scorer only. Region, email policy, candidate authorization and review workflow remain domain decisions. No auto-merge. |
| Cross-module entity lookup | OPT-IN; bounded-result provider for small reference catalogs | `new-module` initial entity uses only `Name`; `new-feature` requires explicit non-PII display/search string fields and a `TenantId` scope. The lookup-only repository bypasses ambient EF filters to honor hierarchy grants, then reapplies non-deleted and exact resolved tenant/platform predicates before matching and a 501-row candidate cap. This bounds transferred/materialized candidates, not database rows examined: `.Contains` can scan the full authorized scope. Large entities require a module-owned indexed query plan. Stable label/ID ordering is preserved. By-ID resolution uses the same exact scope. Provider checks current FLS before query/resolution and registers DI. Owner/department-only scope is refused. Feature generation refuses a direct custom `HasQueryFilter` in the module DbContext for owner review before enabling this bypass. Generated tests cover query structure and scope forwarding, not actual query plans; compilation and provider integration remain required. |
| Outbox/Inbox migration tables | MIGRATION OWNERSHIP CONFLICT | New module template does not override Core's `IncludeOutboxInMigrations => false`; accepted ADR-011 requires module migration ownership, while owner intent requests schema only for real event workflows. No silent behavior/ADR change. |
| Generic DDD Created/Updated event capture | AUTOMATIC for generated DDD features | `FeatureDomainEvents.cs.hbs` and DDD entity factory/update methods emit generic events; Core `BaseDbContext.SaveChanges` captures them in the same transaction. This is existing template behavior, not a workflow-specific producer/consumer option. |
| Workflow producer/consumer | OPT-IN + MODULE-OWNED; NOT GENERATED | `new-event` and Studio preview generate only an event/notification type plus logging handler. Neither selects a business aggregate producer nor deduplicates consequential consumers. Core Inbox storage is present but the inspected Core contains cleanup only, not a reusable consumer dedup behavior. The preview's misleading `OutboxAsync` choice was removed. |
| Committed-effect business audit | OPT-IN + MODULE-OWNED | Shared hooks exist, but generated semantics/classification are not inferred. |
| Safe frontend retry / intent key | N/A to current CLI generator | Current CLI does not scaffold stable intent keys or write retries. If added, use frontend service/repository layers, stable business intent and a fresh transport nonce per attempt. |
| Provider migrations | CONDITIONAL | Use official SCRIPE migration CLI for actual persistence changes. PostgreSQL/SQL Server/Oracle runtimes not verified in this task. |
| Generated tests | CONDITIONAL | CRUD templates remain. Selected lookup now scaffolds repository-level EF InMemory tests for parent/child, foreign tenant, platform, deleted-row, by-ID and platform-only cases in both new-module and add-feature flows, and wires InMemory at the provider's EF version. Generator tests assert the test source and wiring; generated C# compilation/runtime remains unverified. |

## Verified registrations

`SCRIPE-Backend/src/Host/API/Program.cs` calls `RegisterCoreServices()` and `RegisterModules()`. `ModuleRegistration.RegisterModules` calls `AddCoreApplication`; Core registers the entity lookup registry and shared request behaviors, including feature and field restriction checks. This proves host registration in this composition, not that every operation/module uses every capability correctly.

## Generator map

| Capability path | CLI/template/test source of truth |
|---|---|
| New-module initial-entity lookup | `scripe-cli/src/commands/new-module.ts` → `src/generators/backend/module-generator.ts` → `templates/backend/module/{InfrastructureDI.cs.hbs,IEntityRepository.cs.hbs,EntityRepository.cs.hbs,EntityLookupSearchSpec.cs.hbs,Tests.csproj.hbs}` plus `templates/backend/feature/{FeatureEntityLookupProvider.cs.hbs,FeatureEntityLookupProviderTests.cs.hbs,FeatureLookupRepositoryScopeTests.cs.hbs}` |
| Lookup added to an existing module | `src/commands/new-feature.ts` → `src/generators/backend/feature-generator.ts` and `feature-wirers.ts` → `templates/backend/feature/{FeatureEntityLookupProvider.cs.hbs,FeatureLookupSearchSpec.cs.hbs,FeatureIRepository.cs.hbs,FeatureRepository.cs.hbs,FeatureEntityLookupProviderTests.cs.hbs,FeatureLookupRepositoryScopeTests.cs.hbs}` |
| Default-off and enabled lookup regression | `scripe-cli/tests/shared-foundations-lookup-template.test.ts` (new-module and existing-module generation fixtures) |
| Blueprint idempotency guard and legacy default output | `scripe-codegen/src/renderers/render-feature.ts`, bundled template generated from CLI templates, `scripe-codegen/tests/golden.test.ts` |
| Operational rules and migration/provider caveats | `scripe-cli/docs/shared-foundations-generation.md` and `.agents/rules/shared-foundations-generation.md` |
| Not currently generated | No CLI template/flag for durable receipts, multilingual derived index, bounded fuzzy/contact search, workflow-specific event producer/consumer, or frontend stable-intent retry. See the ownership notes above before adding one. |

## Existing generator command inventory

| Concern | Existing CLI entry points | Relevance to this decision |
|---|---|---|
| New module / feature / workflow scaffold | `new-module`, `new-feature`, `scaffold full`, `blueprint init`, `blueprint validate` | Module and add-feature paths contain the only end-to-end CRUD templates; `--lookup-provider` is conditional there. |
| Entity evolution | `evolve-entity` | Adds entity properties/configuration; no standalone lookup/search adoption flag is exposed. Inspect it before future changes to persisted fields/indexes. |
| Command, repository, event and test artifacts | `new-event`, `new-repository`, `new-test`, `new-integration-test`, `new-dto`, `new-validator`, `new-controller`, `new-spec`, `new-mapper`, `new-contract`, `new-job` | Small artifact generators are separate from `new-feature`; the shared rule applies before using them for capability workflows. `new-event` is an event/notification artifact scaffold only; it does not generate a durable idempotency policy or producer/consumer transaction. |
| Frontend artifacts | `new-hook`, `new-component`, `new-page`, `new-zod-schema`, `new-zustand-store`, plus `new-feature` | These generators exist; no generated stable mutation-intent key or blanket retry path was found. |
| Persistence lifecycle | `db add-migration`, `db remove-migration`, `db update`, `db status`, `db diff`, `db generate-seed`, `db seed`; `db outbox status/replay/purge` | Use official commands for migration/seed and inspect actual provider selection; do not fabricate provider migration files. Outbox admin commands do not establish producer semantics. |
| Verification / docs | `test`, `check`, `new-test`, `new-integration-test`, `docs` | Generator behavior needs meaningful generated and generator tests; use current CLI docs and report provider/runtime evidence separately. |

## Scope deliberately not claimed

There is no generated durable idempotency implementation, multilingual derived search index, bounded fuzzy/contact-search implementation, event workflow, frontend retry adapter, or live provider certification in this delivery. The lookup option is a basic explicitly allowlisted substring picker; it is not a multilingual index or fuzzy matcher. Additional module-specific scope dimensions require an owning-module implementation.
