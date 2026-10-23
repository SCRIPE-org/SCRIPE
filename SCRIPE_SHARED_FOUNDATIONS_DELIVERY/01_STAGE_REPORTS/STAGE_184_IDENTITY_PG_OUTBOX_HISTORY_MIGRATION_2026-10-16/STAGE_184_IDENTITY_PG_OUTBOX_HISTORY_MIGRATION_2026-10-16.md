# Stage 184 — Preserve Identity PostgreSQL outbox and inbox history

**Date:** 2026-10-16  
**Status:** Implemented and focused PostgreSQL acceptance passed; broad integration and provider gates remain open.  
**Scope:** One verified data-preservation defect in the PostgreSQL Identity schema cutover, plus focused tenant/FLS regression verification and documentation.

| Area | Result |
|---|---|
| Verified issue | Historical Identity queue tables remained in `public` while current mapping and provisioning use `identity`; empty destination tables could hide pending events and inbox deduplication keys. |
| Corrective migration | ✅ Additive PostgreSQL Identity migration moves legacy tables or merges them into pre-created destinations. Conflicting same-ID outbox content aborts migration for review. |
| PostgreSQL acceptance | ✅ 1/1 on guarded loopback `SCRIPE_SHARED_SF_API_TEST`; includes pre-created empty destination tables and verifies migrated event/deduplication rows. |
| OrganizationCore lookup | ✅ Focused provider unit tests 29/29. |
| Backend build | ✅ API integration project Release build: 0 errors, 62 warnings, stable SDK 10.0.400. |
| Frontend docs | ✅ EN/AR TypeScript syntax parse. Full project typecheck remains unverified. |
| Original strict DoD | ⏳ 2/37 = 5%; no full acceptance gate promoted. |
| Party source isolation | ✅ This stage changed no Party source. The passing migration fact constructs only PostgreSQL Identity context and does not start Party migrations. |

## Defect and behavior

The Identity PostgreSQL model places `outbox_messages` and `inbox_messages` in schema `identity`, and the Core initializer provisions them there. The historical Identity migration created the tables under `public`; the schema-partitioning migration did not transfer either table. After an earlier application start had provisioned the destination, pending events and processed-consumer keys could remain stranded in `public` while the application read empty tables in `identity`.

The new migration first normalizes supported PascalCase legacy table and column names in `public`. If a destination table is absent, it moves the source table and its indexes. If both exist, it inserts source records into the destination, rejects an outbox ID whose payload differs, verifies that every source key is represented, and only then drops the old table. Inbox conflicts use the composite `(event_id, handler_name)` deduplication key. The migration's `Down` path moves tables back only when the public destination is absent. PostgreSQL migration transactions protect the transfer from partial application.

## Changed files

| File | Change and reason |
|---|---|
| `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Migrations/PostgreSql/20261016145600_PreserveOutboxInboxDuringSchemaPartitioning.cs` | New PostgreSQL-only, additive migration preserving historical queue and inbox state across Identity schema ownership. No domain behavior or other provider migration changed. |
| `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` | Adds a standalone migration acceptance test that rewinds only the latest additive migration, seeds synthetic public-schema records, creates empty identity destination tables, reapplies the migration, verifies the records and absence of legacy tables, and removes only its synthetic rows. The test does not instantiate the API host or Party contexts. |
| `SCRIPE-Backend/docs/features/distributed-systems.md` | Documents the Identity PostgreSQL migration and its fail-closed conflict behavior. |
| `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/architecture/en.ts` and `.../ar.ts` | Adds the same PostgreSQL outbox/inbox migration behavior to the English and Arabic outbox introduction in the docs portal. |
| `.agents/memory/DECISION_LEDGER.md` | Records ADR-010 for preserving queue history during schema partitioning. |
| `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` | Records exact evidence and keeps original DoD gates partial. |
| `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` | Advances current stage and summarizes current evidence and remaining gates. |

## Architecture and safety review

The migration belongs to Identity Infrastructure, the owner of the central audit receiver and its PostgreSQL schema. It does not move business rules or persistence into Core and adds no cross-module reference. Provider-specific SQL is isolated to the PostgreSQL provider migration; SQL Server and Oracle migration ownership and mappings are unchanged. The acceptance test uses the existing guarded loopback API scratch database name, but constructs `PostgreSqlIdentityDbContext` directly; it does not run the shared API fixture or Party migrations. Only the synthetic UUID rows inserted by the test are deleted.

There is an unresolved governance conflict: the current `scripe-backend` skill's §8 says every module must own and migrate its outbox/inbox tables and prohibits migration exclusions, while accepted ADR-009 and current provider snapshots delegate most module queue tables to Core's initializer. This stage follows the accepted ADR and current snapshots; the project owners should reconcile the skill/ADR rule before claiming complete architecture governance compliance.

The migration intentionally stops when two outbox records share an ID but differ in any persisted content/status field. This prevents silent choice of a winner but requires an operator to reconcile such records. Empty-destination merge behavior is tested; a non-empty conflicting destination and legacy PascalCase data are not covered by this run. The SQL Server initializer's separate issue—indexes are only created in the table-creation branch when existing tables are missing indexes—remains a P2 performance concern and was not changed in this stage.

No Git metadata was inspected in this stage. Existing backend submodule metadata access restrictions remain the provenance limitation recorded in previous stages; no permission changes or Git mutations were attempted. No Party workspace or production database was accessed.

## Verification evidence

| Check | Command / environment | Result |
|---|---|---|
| API integration project build | From `SCRIPE-Backend`: `dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" build tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore`; elevated process execution because the restricted process sandbox blocked the SDK registry access. | **PASS**, exit 0, 0 errors, 62 warnings, 6m00.75s. Existing package vulnerability and EF raw SQL analyzer warnings remain. |
| Identity PostgreSQL migration acceptance | From `SCRIPE-Backend`: `dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --filter "FullyQualifiedName~IdentityPostgreSqlOutboxMigrationTests" --logger "console;verbosity=minimal"`. `SCRIPE_API_TEST_POSTGRESQL` was set in-process from the API development configuration with only the database changed to the exact guarded `SCRIPE_SHARED_SF_API_TEST`; host was validated as loopback and credentials were not emitted. | **PASS**, exit 0, 1 passed / 0 failed / 0 skipped, 22 seconds. PostgreSQL server version was not emitted by this fact. |
| OrganizationCore field/scope provider tests | From `SCRIPE-Backend`: `dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~OrganizationBranchLookupProviderTests" --logger "console;verbosity=minimal"`. | **PASS**, exit 0, 29 passed / 0 failed / 0 skipped, 254 ms. Unit evidence; not a real database query test. |
| Frontend package typecheck wrapper | From `SCRIPE-Frontend`: `pnpm exec tsc --noEmit`. | **FAIL before TypeScript ran**, exit 1: `[ERROR] unable to open database file`. No dependency installation was attempted. |
| Direct TypeScript typecheck | From `SCRIPE-Frontend`: `node node_modules/typescript/bin/tsc --noEmit`. | **NOT_VERIFIED**; stopped after more than four minutes with no diagnostics (exit 1 from explicit interrupt). |
| Changed docs-locale syntax | Node TypeScript parser over `architecture/en.ts` and `architecture/ar.ts`. | **PASS**, exit 0; both files parse. This is syntax evidence, not a full typecheck/build. |
| First API-host-based attempt | Filtered migration test while it inherited `BaseIntegrationTest`/`TestWebApplicationFactory`. | **FAIL before the test body**, exit 1: PostgreSQL `42P07 relation "inbox_messages" already exists` during Identity `Database.Migrate()` in `TestWebApplicationFactory.ConfigureWebHost` line 185. The acceptance was moved to a standalone Identity-context test; this generic API fixture migration failure remains unresolved and is not masked as a passing API suite. |

The successful migration acceptance exercises actual PostgreSQL DDL and persisted rows. It does not certify the full API startup path, PostgreSQL version, SQL Server/Oracle runtime behavior, or all outbox consumers.

## Security and search source check

Read-only inspection found that `EntityLookupRegistry` resolves the target permission and data scope before calling the module provider. `OrganizationBranchLookupProvider` refuses when `Name` or `IsActive` is field-restricted before matching/counting and passes the authorized tenant set to the owner repository. `BranchRepository` applies that set to both indexed term candidates and legacy fallback rows before ranking and count, retains soft-delete filtering, caps candidates at 500, and clamps pages to 100. No scope bypass was established in this path. The focused provider suite passes 29/29; database-specific query behavior and broader HTTP security checks remain separate gates.

## Remaining work

1. Diagnose the full `TestWebApplicationFactory` Identity migration failure on its scratch database without resetting a database that may be shared by other tests. The observed duplicate-relation error occurs before the API test body; its cause is not yet independently established.
2. Continue provider acceptance: current test proves the Identity PostgreSQL migration only. SQL Server and Oracle migration/runtime compatibility, existing-table initializer behavior, and the SQL Server missing-index repair remain open.
3. Complete the original integrity, idempotency, audit/outbox, search, frontend intent, and Party handoff acceptance gates. The strict DoD remains 2/37; this stage does not support an enterprise-ready claim.

## Decision

**Continue with corrections.** Preserve this additive migration and its test. Do not treat the full API integration host or cross-provider behavior as verified until their respective failures and provider gates are resolved. No implementation was performed in Party, and no Git, remote, deployment, or production database operations were performed.
