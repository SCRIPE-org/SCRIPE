# Finance SQL Server migration baseline milestone — 2026-10-22

## Result

The Finance SQL Server migration chain was inconsistent: the latest source migration that was meant to provision module-owned Outbox/Inbox tables was absent; the current snapshot contained those tables; and the tracked chain ended in no-op snapshot transitions. An empty `InitialFinance` had also been generated against that non-empty snapshot. A fresh database therefore had no reliable current-source migration path for the queue tables.

The SQL Server Finance migration folder now contains one CLI-generated baseline, `20261022151757_InitialFinance`, with its generated designer and `SqlServerFinanceDbContextModelSnapshot.cs`. The baseline creates the Finance schema and the current Finance model, including `finance.InboxMessages` and `finance.OutboxMessages`. Its `Down` drops the nine module tables. The generated migration source uses EF `EnsureSchema`, `CreateTable`, `CreateIndex`, and `DropTable` operations; it contains no `migrationBuilder.Sql`.

This is a clean baseline for a fresh development schema. It is not a forward migration for a database that has applied the removed SQL Server Finance migration IDs. No migration was applied by the CLI during baseline generation. The integration test attempt below may have reached fixture setup before its testhost disconnected; the target database's resulting schema state is **UNVERIFIED** and must not be represented as clean.

## Source changes

Removed through `scripe db remove-migration` for SQL Server Finance after refreshing the stable .NET 10 Debug module and API outputs between removals:

- `20261022112834_InitialFinance` (the previous empty migration).
- `20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition`.
- `20261017134949_FinanceSqlServerOutboxSnapshotTransition`.
- `20261017125651_AlignFinanceSqlServerModuleOwnership`.
- `20261017105145_ExcludeFinanceOutboxFromSqlServerSnapshot`.
- `20260918122859_AddFinanceInvoiceAdjustments`.
- `20260918063808_AddFinanceReceiptsRefundsAndReservationIdempotency`.
- `20260916222104_InitialVenueFinance`.

The formerly reported raw-SQL migration `20261017172810_FinanceSqlServerEnsureOutboxInboxTables` was already absent when this milestone began; it was not recreated or hand-edited. The SQL Server Finance snapshot was replaced by the generator. PostgreSQL and Oracle Finance migration sources were not changed. No Party-owned source was edited. Git history and databases were not reset by this migration-generation work.

## Verification evidence

| Check | Command / environment | Result |
|---|---|---|
| Generate baseline | `node .\SCRIPE-Dev-Tools\scripe.js db add-migration InitialFinance -m Finance -p SqlServer --no-build` from the SCRIPE root; telemetry opt-out set for the process | **PASS**, exit 0; SCRIPE CLI reports EF migration add success. |
| Finance Infrastructure Release build | `dotnet.exe exec "C:\Program Files\dotnet\sdk\10.0.400\MSBuild.dll" SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Finance.Infrastructure.csproj /t:Build /p:Configuration=Release /p:Restore=false /nologo /verbosity:minimal` | **PASS**, exit 0. |
| Finance Infrastructure and API Debug refresh | Same stable MSBuild invocation for Finance Infrastructure, then API with `/p:BuildProjectReferences=false`; Debug configuration | **PASS**, both exit 0. The refresh is required because EF's `--no-build` uses the Debug startup output by default. |
| Current migration metadata | `dotnet ef migrations list --project src/Modules/Finance/Finance.Infrastructure --startup-project src/Host/API --context SqlServerFinanceDbContext --no-build --no-connect` from `SCRIPE-Backend` | **PASS**, exit 0; exactly `20261022151757_InitialFinance` listed. Pending/applied database state is not reported by `--no-connect`. EF emitted an MSBuild-server fallback notice. |
| Model/snapshot drift | `dotnet ef migrations has-pending-model-changes --project src/Modules/Finance/Finance.Infrastructure --startup-project src/Host/API --context SqlServerFinanceDbContext --no-build` from `SCRIPE-Backend` | **PASS**, exit 0; “No changes have been made to the model since the last migration.” EF emitted an MSBuild-server fallback notice. |
| Provider-generated Up script | `dotnet ef migrations script 0 --project src/Modules/Finance/Finance.Infrastructure --startup-project src/Host/API --context SqlServerFinanceDbContext --no-build` | **PASS**, exit 0; SQL Server provider output includes `finance` schema creation, both queue tables, and their `ProcessedOn` indexes. Ten `CREATE TABLE` statements include the EF history table; the migration itself creates nine module tables. No database connection or apply. |
| Provider-generated Down script | `dotnet ef migrations script 20261022151757_InitialFinance 0 --project src/Modules/Finance/Finance.Infrastructure --startup-project src/Host/API --context SqlServerFinanceDbContext --no-build` | **PASS**, exit 0; nine Finance table drops include both queue tables. Generated output only; not applied. |
| Existing SQL Server Finance acceptance suite | `Finance.Application.Tests` filtered to `FullyQualifiedName~Finance.Application.Tests.Integration.FinanceSqlServerAcceptanceTests`; stable .NET 10 VSTest; approved LocalDB target name `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE231_TEST` | **BLOCKED / NOT_VERIFIED**. First run exited 1 after VSTest could not connect to testhost after 90 seconds. A no-build retry with `VSTEST_CONNECTION_TIMEOUT=180` also exited 1 after 180 seconds with no test counts or assertions. The reported testhost processes later exited; neither was terminated manually. Because tests call `Database.MigrateAsync`, target schema state after the attempts is unknown. |

## Troubleshooting and limitations

- The first CLI remove failed before EF ran because .NET telemetry attempted a Windows registry read denied by the sandbox. Setting `DOTNET_CLI_TELEMETRY_OPTOUT=1` for the process allowed the CLI to execute.
- A remove command initially returned success while the source remained. Inspection showed the Debug migration assembly and API copy still advertised the old ID after only the Release output had been rebuilt. The Debug module and API outputs were then refreshed; `migrations list --no-connect` matched the source before each remaining removal. Every removed ID was checked for source and designer absence.
- An early direct `dotnet.dll build ... --no-restore` invocation exited 1 with zero reported warnings/errors. Stable SDK 10.0.400 MSBuild was used successfully for later builds.
- The Debug build surfaced existing Core.Infrastructure Skia obsolete-member and EF1002 raw-SQL analyzer warnings. They are outside this Finance migration change; the build exited 0. An exact warning count was not retained.
- The SQL Server runtime acceptance suite did not produce an assertion result. Do not claim SQL Server migration application, Finance replay, or transaction acceptance from this milestone.
- Whole-submodule Git status remains unavailable because read-only status previously failed while accessing the backend nested Git metadata. No further Git metadata access was attempted here.

## Next bounded actions

1. Inspect/recreate the named LocalDB Finance test target only through the approved test/CLI workflow, then rerun the existing Finance SQL Server acceptance suite after the testhost startup issue is resolved.
2. Keep this baseline limited to fresh development databases; identify any retained database with removed migration IDs before using it outside a disposable reset.
3. Continue PostgreSQL-first closure independently; this SQL Server migration verification does not certify PostgreSQL, Oracle, or enterprise-wide release readiness.
