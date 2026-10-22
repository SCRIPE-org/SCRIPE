# Generation Examples

Run from `SCRIPE-Dev-Tools/scripe-cli`; the CLI resolves the SCRIPE project config from its configured root. The checked-in package exposes `npm run dev -- <command>` and, after build, `node dist/bin/scripe.js <command>`. The historical root `SCRIPE-Dev-Tools/scripe.js` launcher was not used or assumed.

## Basic, no cross-cutting additions

```powershell
npm run dev -- new-module Inventory --backend-only --with-no-entity
npm run dev -- new-feature Inventory Warehouse -p "Name:string:required:max(120)" --backend-only
```

The existing default CRUD behavior remains. Existing generated list search is not a multilingual derived index. Explicit PII search fields are refused; PII is not selected by fallback, and an entity with no safe string field gets no matches when a search term is supplied. `--with-webhooks` is not a claim of transactional Outbox event production.

Interactive module and feature creation briefly identifies inherited Host/Core hooks and clarifies that CRUD does not imply durable idempotency, multilingual indexes, or event-consumer deduplication. Lookup remains an explicit opt-in for a real small-catalog picker use case.

## Explicit idempotency intent fails closed

Until a durable module receipt/fingerprint and transaction policy is available, the CLI accepts an explicit intent flag only to stop unsafe generation before writing. It does not create a cache-based substitute or partially wired handler:

```powershell
npm run dev -- new-feature Billing Payment -p "Amount:decimal:required" --backend-only --idempotent
npm run dev -- new-module Billing --backend-only --idempotent
npm run dev -- scaffold full Billing Payment -p "Amount:decimal" --idempotent
```

Each command exits with a policy diagnostic before generating artifacts. Define operation identity, canonical fingerprint/version, receipt retention/transaction, current-authority replay, quota/Outbox effects, concurrency and external-effect handling with the owning module before generating an implementation.

## Cross-module picker use case

For the initial `new-module` entity, `--lookup-provider` uses its generated `Name` field and adds provider/repository/DI/test code:

```powershell
npm run dev -- new-module Inventory --entity Asset --backend-only --lookup-provider
```

For a feature in an existing module, declare tenant scope and select the fields explicitly. The candidate cap bounds materialization but not database rows examined: the current substring predicate can scan the authorized entity scope. Use this generic path only for intentionally small reference catalogs; large entities require an indexed module-owned query plan.

```powershell
npm run dev -- new-feature WorkOrder WorkOrderLine -p "TenantId:guid,Name:string:required:max(160),Code:string:required:max(40)" --backend-only --lookup-provider --lookup-display-field Name --lookup-search-fields Name,Code
```

This adds the provider, query spec, repository methods, DI registration, provider tests and repository scope tests with EF InMemory dependencies. The lookup-only repository bypasses ambient EF filters, then applies non-deleted plus the exact resolved tenant list (or explicit platform-only rows) before matching. It materializes at most 501 candidates, returns up to 500 with `MayHaveMoreResults`, clamps page size and uses label + ID ordering. This does not cap database rows examined: `.Contains` may scan the authorized entity scope. The provider checks selected fields and `IsActive` against current FLS before querying/resolving, and reports the row's actual `TenantId`. Owner-only/department scopes are refused because the shared scope contract carries tenant IDs only. Existing-module generation scans module Infrastructure C# source and refuses any declared `HasQueryFilter`, including entity configurations, before writing; external base-class filters and other runtime visibility logic still require owner review. Generated repository tests cover scope/data isolation but do not validate query plans. A generated fixture's Domain/Application/Infrastructure projects compile against current Core; its C# test project restore/runtime is blocked offline by missing NuGet packages.

For a feature in an existing module, the same flag is supported; the generator wires the provider once into the existing Application DI file. Existing entity-type catalog registration must remain enabled.

`--lookup-provider` is backend-only. Both `new-module` and `new-feature` refuse the combination with `--frontend-only` before writing any files instead of silently dropping the requested provider.

The same guard applies when `enterprise.lookupProvider` is selected in a blueprint: `new-module --from-blueprint ... --frontend-only` and `new-feature --from-blueprint ... --frontend-only` fail before writing generated output.

The `new-feature` lookup display/search field options also require `--lookup-provider`; field selections alone fail before any files are written.

## Idempotency and richer search

No current CLI option generates a complete durable receipt, fingerprint policy, multilingual derived index, bounded fuzzy query or contact search. Blueprint `security.idempotent: true` is rejected because the current endpoint filter is not a durable module receipt implementation. Make owner decisions first; do not label an incomplete seam secure/production-ready.

## Events, migrations and frontend

The existing DDD feature template emits generic Created/Updated events, and Core captures those events in the same `SaveChanges` transaction. This is the current template default, not a domain-specific workflow. The interactive webhook prompt now explains that `IWebhookEmitter` is not transactional Outbox capture or consequential-consumer Inbox deduplication. The `new-event` command creates an AstraFlow `INotification` record and logging handler; Studio's `gen-preview event` renders a `DomainEvent` contract and logging handler. Neither small artifact command selects a business workflow or deduplicates consequential consumers. The preview no longer advertises `OutboxAsync` as a dispatch mode. The module template registers processing and inherits Core queue mappings, but it does not opt into module migration ownership while accepted ADR-011 requires it. Do not hand-edit migrations or imply a consumer workflow was selected; resolve the schema ownership/default conflict before changing generated migrations.

For a real schema change, use the official generator syntax, after verifying target module/provider and environment:

```powershell
npm run dev -- db add-migration AddWarehouseLookupIndex -m Inventory -p PostgreSql
npm run dev -- db status --all
npm run dev -- db update -m Inventory -p PostgreSql
npm run dev -- db generate-seed Inventory Warehouse --dry-run
npm run dev -- db seed -m Inventory --dry-run
npm run dev -- test backend
```

`db generate-seed` creates a seeder class and `db seed --dry-run` previews the selected seeder set. These examples use dry-run for seed operations; do not use `--reset` as a routine test option. This scaffolding check did not apply a migration. Agent A separately generated HRMS provider migrations and added a PostgreSQL migration acceptance test; his public runtime contracts remain unchanged, and the test's final runtime result is tracked separately from this generator evidence. PostgreSQL is the required integration path when an approved disposable DB is available; SQL Server and Oracle runtime claims remain separate. Current frontend generator does not scaffold intent keys or retry behavior. If that changes, use the existing service/repository path, stable key per business intent and a new transport nonce per attempt.
