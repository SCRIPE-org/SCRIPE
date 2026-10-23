# Module Migration Baseline Regeneration — 2026-10-22

## Outcome

All current backend module migration source directories were cleared after a source-only archive was verified, then regenerated through `node SCRIPE-Dev-Tools/scripe.js db add-migration Initial -m <Module> --no-build`. The command generated SQL Server, Oracle and PostgreSQL migration/Designer/snapshot source for 17 modules (153 C# files). No migration was applied to any database in this operation.

The previous migration sources are preserved in a ZIP outside the repositories:

`C:\Users\seifmoustafa\AppData\Local\Temp\SCRIPE_MIGRATIONS_PRE_RESET_20261022_b7a77815b94242648c98728c16950cbd.zip`

The archive had 826 entries (825 prior `.cs` migration sources and one hash manifest) before any source directory was removed. This archive is a recovery reference, not active migration history.

## Scope and result

The regeneration covered Analytics, CatalogPricing, Communication, Compliance, CustomFields, Entitlements, Finance, Hrms, Identity, Integrations, Marketplace, Media, OrganizationCore, PartyKernel, Plugins, Venue and WorkManagement. Identity's prior nested `Persistence/Migrations` source directory was included in the archived and cleared migration-source inventory; the official SCRIPE CLI generated its provider migrations at the standard Infrastructure `Migrations/{Provider}` locations.

For each module, the CLI reported three successful provider generations. A post-generation inventory confirmed 17 modules × 3 providers × 3 EF migration artifacts = 153 C# files. Spot inspection of Finance, Venue, CatalogPricing and OrganizationCore PostgreSQL `Initial` migrations found EF `CreateTable` operations, zero raw `migrationBuilder.Sql(...)` calls, and module-owned `outbox_messages` / `inbox_messages` tables in each inspected source.

## Verification evidence

| Check | Command / scope | Result |
|---|---|---|
| API build before generation | `dotnet build src\Host\API\API.csproj -c Debug --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false -v:normal` | Exit 0; 41 warnings, 0 errors. The warnings included 8 `EF1002` findings in `Identity.Infrastructure/Persistence/Seeding/GuardianTriggerSeeder.cs`. |
| Generate Analytics baseline | `node SCRIPE-Dev-Tools/scripe.js db add-migration Initial -m Analytics --no-build` | Exit 0; SqlServer, Oracle, PostgreSql all reported healthy. |
| Generate remaining module baselines | Same command for the other 16 modules | All 16 reported exit 0 and 3/3 provider successes. |
| API build after generation | `dotnet build src\Host\API\API.csproj -c Debug --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false -v:q` | Exit 0; 8 warnings, 0 errors. The 8 warnings are the `EF1002` findings above. |
| PostgreSQL model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p PostgreSql` | Exit 0; all 17 modules in sync, zero model drift. |
| SQL Server model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p SqlServer` | Exit 0; all 17 modules in sync, zero model drift. This is not SQL Server runtime certification. |
| Oracle model/snapshot drift | `node SCRIPE-Dev-Tools/scripe.js db diff -p Oracle` | Exit 0; all 17 modules in sync, zero model drift. This is not Oracle runtime certification. |
| Finance PostgreSQL acceptance attempt | `dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Debug --no-restore --disable-build-servers -m:1 -p:UseSharedCompilation=false --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` | Exit 1; VSTest could not connect to testhost after 90 seconds. No test assertions/results were reported. |
| Finance single PostgreSQL acceptance retry | Same test project, `--no-build`, one-method filter, `VSTEST_CONNECTION_TIMEOUT=180` | Exit 1; VSTest could not connect to testhost after 180 seconds. No test assertions/results were reported; reported test process was no longer present on follow-up process inspection. |
| Core lookup unit-test attempt | `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Debug --no-build --no-restore --filter 'FullyQualifiedName~EntityLookupRegistryTests' --logger 'console;verbosity=minimal'` | Exit 1; VSTest could not connect to testhost after 90 seconds. No tests were discovered or executed, showing this runner issue is not specific to PostgreSQL or Finance. |

The test connection value was derived in process from `SCRIPE-Backend/src/Host/API/.env.development`, whose provider is PostgreSQL and whose configured database name was `SCRIPE_SHARED`; the tests received only the approved scratch database name `SCRIPE_SHARED_SF_API_TEST`. Credentials and connection-string values are intentionally omitted. Testhost failed before reporting discovery/results, so no database migration/application success is claimed.

## Database and history boundary

- No `scripe db update`, EF `database update`, reset, schema drop, or seed command was run.
- The configured development database `SCRIPE_SHARED` was not targeted by migration application.
- SQL Server and Oracle compatibility evidence here is limited to successful EF generation, API compilation and `has-pending-model-changes` checks; runtime certification remains unverified.
- Because all prior module migration sources were removed from the active checkout, databases retaining those old migration IDs cannot consume these clean `Initial` baselines as an ordinary forward upgrade. This is a development-history reset authorized by the owner; any retained environment must be rebuilt or separately reconciled before use. The archived old source is available for comparison/recovery.
- Git status for the backend submodule remains unavailable in this environment (`.git/modules/SCRIPE-Backend` permission denied); no branch, commit or file provenance claims are made here.

## Current state

Generated baseline sources compile and all three provider snapshots match current EF models. PostgreSQL runtime application and module acceptance remain unverified because the testhost did not start successfully. Do not treat migration generation as proof of database compatibility or production readiness.

**Superseding runtime update — 2026-10-22:** The four named disposable scratch databases were recreated after verifying loopback target, ownership/create-drop rights, exact database allowlist, and zero active sessions. Their new baselines were applied through SCRIPE CLI. Current-source Release results pass: Finance 18/18, Venue 14/14 plus reservation-change 1/1, CatalogPricing 4 passed/2 skipped (SQL Server opt-ins), OrganizationCore 8/8. The backend solution Release build passes with 54 warnings and 0 errors. Earlier stale-schema `42P07` outcomes remain historical failed attempts, superseded for these four targets only. Exact commands, scratch DBs and limits: [PostgreSQL regenerated-baseline acceptance](POSTGRESQL_REGENERATED_BASELINES_ACCEPTANCE_2026-10-22.md).

## Follow-up runtime recheck — 2026-10-22

The subsequent testhost workaround allowed tests to execute. Finance PostgreSQL acceptance passed **18/18** and Core entity lookup unit tests passed **41/41**. Earlier Debug `--no-build` Venue (14/14), CatalogPricing (4 passed/2 skipped), and OrganizationCore (8/8) results used existing compiled test assemblies and are not final-source compilation proof.

Fresh-source Release `dotnet test` builds succeeded for CatalogPricing and OrganizationCore, but their PostgreSQL suites failed before assertions because the approved scratch databases contain objects not tracked by the regenerated initial migration: `catalog_items` (CatalogPricing) and `inbox_messages` (OrganizationCore), both PostgreSQL `42P07`. Venue's official `scripe db reset -m Venue --confirm -e development` also exited 1: rollback step succeeded, then initial migration failed because `booking_idempotency_records` already exists. The official reset performs migration rollback/reapply and seed reset; it does not remove schema objects whose migration history was previously deleted. No direct SQL, physical DB drop, or schema cleanup was performed. These results identify stale scratch schema state, not a failed search/idempotency assertion, but block clean-baseline acceptance. Do not repeat on unchanged databases; provision a fresh approved scratch target through an approved DB-creation path, then rerun the current-source suites.

## Cross-module baseline ownership check — 2026-10-22

The current regenerated source has queue-table CreateTable operations in all 51 inspected provider baselines across 17 registered modules. All 17 now opt out of Core startup table provisioning through effective migration-owned flags. Focused initializer regression tests passed 3/3; the full Backend Release build passed (0 errors, 46 warnings). See the [cross-module ownership milestone](MODULE_OUTBOX_MIGRATION_OWNERSHIP_RECONCILIATION_2026-10-22.md).
