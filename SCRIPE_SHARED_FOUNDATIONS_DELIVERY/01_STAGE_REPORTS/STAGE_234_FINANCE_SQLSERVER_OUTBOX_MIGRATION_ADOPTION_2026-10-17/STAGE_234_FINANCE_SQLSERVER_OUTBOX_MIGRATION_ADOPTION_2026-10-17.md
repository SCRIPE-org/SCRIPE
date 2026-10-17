# Stage 234 — Finance SQL Server outbox migration adoption

**Status: IMPLEMENTED; BUILD VERIFIED; SQL SCRIPT GENERATED; SQL SERVER RUNTIME ACCEPTANCE NOT VERIFIED.**

This stage addresses Stage 232's missing `[finance].[OutboxMessages]` failure and ADR-011's module-owned migration requirement. The implementation remains unaccepted until the approved SQL Server test path returns actual assertions.

## Change

- `Finance.Infrastructure/Persistence/ProviderDbContexts.cs`: SQL Server Finance now declares outbox/inbox migration ownership, matching PostgreSQL. The Core initializer therefore skips Finance after migrations provision the tables.
- `Finance.Infrastructure/Migrations/SqlServer/20261017172810_FinanceSqlServerEnsureOutboxInboxTables.cs`: EF-generated migration was narrowly edited with the owner's approval. Its SQL Server `Up` creates `OutboxMessages` and `InboxMessages` when absent; validates columns, types, primary keys, and named processing indexes when present; creates missing indexes; and throws on incompatible existing table shapes. It never drops or truncates queue data. `Down` intentionally retains both tables because the migration cannot distinguish adopted tables from newly created tables safely.

## Generator and source-history incident

The SCRIPE wrapper command `scripe db add-migration FinanceSqlServerEnsureOutboxInboxTables -m Finance -p SqlServer -e development --no-build` first produced a migration that dropped both queue tables because its compiled startup output was stale. That migration was not applied. The SCRIPE removal command could not build under the machine's default .NET 11 RC SDK. A subsequent direct EF `migrations remove --force --no-build`, using that stale output, unexpectedly removed the earlier source migration `20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition` and its designer. This removal was unintended.

The API and Finance test projects were then built under the installed stable .NET SDK 10.0.400. EF scaffolding against the refreshed Release assemblies produced migration `20261017172810_FinanceSqlServerEnsureOutboxInboxTables`; its generated snapshot includes both queue entities. The removed `20261017151722` source pair could not be restored exactly from the accessible workspace evidence, and Git metadata access was not retried. Its applied status on any database is unknown. Preserve the scratch database and restore/reconcile the exact historical source pair from an authoritative repository copy before treating migration history as clean.

## Verification

| Check | Result |
|---|---|
| Full API Release build, .NET 10.0.400, after source history cleanup but before final migration edit | Exit 0; 0 errors; 14 existing warnings; 17:23.05. |
| Finance.Application.Tests Release build after the migration edit, .NET 10.0.400 | Exit 0; 0 warnings; 0 errors; 2:49.88. |
| API Release host refresh using already-built references, .NET 10.0.400 | Exit 0; 0 warnings; 0 errors; 2:04.26. |
| EF SQL Server migration script from `20261017134949_FinanceSqlServerOutboxSnapshotTransition` to `20261017172810_FinanceSqlServerEnsureOutboxInboxTables` | Exit 0; 207 output lines; transaction emitted; both queue tables and indexes emitted; 0 `DROP TABLE` statements. This validates generated SQL output only, not execution by SQL Server. |
| EF SQL Server Finance `has-pending-model-changes` | Exit 0; `No changes have been made to the model since the last migration.` Static model/snapshot consistency only. |
| `FinanceSqlServerAcceptanceTests` on the approved `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST` LocalDB target, first attempt | Exit 1; VSTest failed to connect to testhost after 90 seconds; no test counts or assertions. |
| Same SQL Server acceptance class with `VSTEST_CONNECTION_TIMEOUT=180` | Exit 1; VSTest failed to connect to testhost after 180 seconds; no test counts or assertions. Testhost process was no longer present afterward. The scratch database's migration state was not inspected and must be treated as unknown. |

The test invocation used only the fixture-approved Stage231 LocalDB database name and integrated security. No connection strings or credentials are recorded here. No database reset or direct schema command was run.

## Acceptance impact

No original 37-gate status is promoted; it remains **2/37**. SQL Server Finance queue-table ownership and adoption are not runtime accepted. PostgreSQL evidence from earlier stages is unchanged. Oracle runtime behavior is unchanged and remains unverified. Party source, migrations, and contracts were not modified in this stage.

## Next actions

1. Restore/reconcile the exact removed `20261017151722` migration source and designer from an authoritative repository copy; establish whether its ID is already recorded on the Stage231 scratch without resetting that database.
2. Re-run the Finance SQL Server acceptance class only after VSTest can start its testhost; require table-creation and existing-row preservation assertions to pass.
3. Keep the migration's Down behavior data-preserving unless an explicit, separately reviewed retention policy can distinguish migration-created tables from adopted queue history.
