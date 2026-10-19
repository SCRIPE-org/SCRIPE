# Stage 250 — Audit redelivery race and Finance migration status

**State:** Audit race test implemented and PostgreSQL-verified. Finance migration replacement remains blocked by applied migration history; no migration source was removed or generated.

## Audit redelivery race

Added a dedicated PostgreSQL integration fact in `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs`. A command-interceptor barrier makes both concurrent deliveries complete their initial stable-ID lookup before either inserts. The test verifies the shared unique-ID behavior yields exactly one persisted audit row, then removes its synthetic row in `finally`. The class no longer inherits the API-wide test fixture, avoiding unrelated application startup and PartyKernel initialization.

- Release build: `dotnet build <API.IntegrationTests.csproj> -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false`; SDK 10.0.400; exit **0**, 0 errors, 6 warnings (five existing NuGet vulnerability warnings and one existing EF1002 warning).
- PostgreSQL test: VSTest 18.7.0, filter `Concurrent_committed_audit_delivery_with_same_event_id_persists_once`; exit **0**, **1 passed / 0 failed / 0 skipped**, 1 second.
- The test connection was constructed with Npgsql's native connection-string builder and validated in-process as loopback host plus exact database `SCRIPE_SHARED_SF_API_TEST`. No connection string or credential was written to output. This test did not emit the PostgreSQL server version.
- Party source, migrations, and business behavior were not changed by this stage; the race test uses the Identity audit context and synthetic audit data.

**Correction to prior run evidence:** Two earlier test invocations used a generic connection-string builder that retained the original `Database` alias. Npgsql parsing proved those invocations targeted the configured `SCRIPE_SHARED` development database rather than the scratch database. In each invocation, the test's `finally` cleanup removed the synthetic audit row after its insert; no migration or schema change was run. Those runs are excluded from acceptance evidence. The passing result above is the verified scratch-database result.

## Finance PostgreSQL migration request

The requested migration source is `Finance.Infrastructure/Migrations/PostgreSql/20261017025450_CreateFinanceOutboxInboxTables.cs`. Its `.Designer.cs` is EF-generated, but its `Up` method contains hand-authored `migrationBuilder.Sql` DDL (`CREATE SCHEMA/TABLE/INDEX IF NOT EXISTS`); `Down` intentionally preserves possible pre-provisioned queue tables and rows. Current source does not establish who authored the body.

Read-only checks show:

- Official `scripe db status -m Finance -e development --json`, run outside the process sandbox with telemetry disabled, exit **0**: the development PostgreSQL history reports `20261017025450_CreateFinanceOutboxInboxTables` as **applied**. This command only read migration history.
- `dotnet ef migrations has-pending-model-changes --context PostgreSqlFinanceDbContext ... --no-build`, exit **0**: “No changes have been made to the model since the last migration.” The current snapshot already contains Finance-owned Outbox/Inbox entities.

Therefore deleting/replacing this applied migration ID is unsafe and would rewrite history; ordinary `scripe db add-migration` against the current model would produce no corrective schema delta. No remove, add, apply, rollback, or schema operation was performed. The safe next step requires a separately reviewed forward-only migration-history plan that preserves existing applied installations and queue rows; do not force-remove or rewrite this migration.

## Acceptance status

This closes only the deterministic PostgreSQL audit duplicate-delivery test slice. The historical strict DoD remains **2/37**. Finance migration integrity and all three-provider migration certification remain open; no overall completion percentage is asserted. No commit was created.
