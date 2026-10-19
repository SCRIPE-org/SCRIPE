# Stage 241 — Finance queue migration safety (2026-10-18)

**Status:** Partial implementation; runtime acceptance remains unverified. No migration was applied by the migration-script checks. A Finance PostgreSQL acceptance process remains unresolved in the execution session described below.

## Changes

- PostgreSQL Finance migration `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/PostgreSql/20261017025450_CreateFinanceOutboxInboxTables.cs` retains its existing `Up`, while `Down` no longer drops `finance.outbox_messages` or `finance.inbox_messages`. These tables may have been provisioned before migration ownership and contain event delivery and consumer deduplication history. This is a data-preserving rollback choice; runtime rollback was not tested.
- Oracle Finance migration candidate `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/Oracle/20261018182512_FinanceOracleOutboxInboxOwnership.cs` was generated with SCRIPE CLI and then reviewed/extended with guarded PL/SQL adoption blocks. The blocks create absent queue tables, validate expected columns and primary keys for existing tables, add missing `PROCESSED_ON` indexes, and raise an error for incompatible existing structures. `Down` does not drop queue tables. The generated migration also contains seven Finance business-table rename operations whose Oracle runtime behavior is not verified.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/ProviderDbContexts.cs` has all three Finance provider contexts configured to include outbox/inbox in migrations. Oracle migration-script generation includes guarded table adoption; this does not establish Oracle runtime correctness.

## Verification evidence

- Finance Infrastructure Release build using SDK 10.0.400 with `--no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal`: **exit 0, 0 warnings, 0 errors** after the migration changes.
- Oracle forward and reverse migration scripts generated offline with `dotnet ef migrations script`: **exit 0** for both. Inspection confirmed queue-table validation/creation in the forward script and no queue-table `DROP TABLE` in either direction. `dotnet ef migrations has-pending-model-changes`: **exit 0**, no model changes pending. This is static/provider-script evidence only; no Oracle runtime was available or tested.
- Finance PostgreSQL acceptance command launched against the approved disposable target `SCRIPE_SHARED_SF_API_TEST`, with its connection settings derived in-process from the backend development configuration and not emitted:
  `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'`
  The execution session has not returned output or an exit code after repeated waits. A separate local process snapshot showed no visible `dotnet`/`testhost` process, but the execution session still reports running. Treat result and any test-side database effects as **UNRESOLVED**; no duplicate test was started and no claim of PostgreSQL acceptance is made.

## Limitations and disposition

- Oracle runtime acceptance, applied migration history, table rename behavior, and rollback behavior remain **NOT_VERIFIED**. Do not apply the Oracle candidate until runtime checks on an approved disposable Oracle target can validate both fresh and pre-existing compatible queue-table states.
- PostgreSQL Finance test assertions and exit code remain **UNRESOLVED**. The disposable test may have performed application-level setup before becoming unresponsive; its final database state is unknown until the original test process/session completes or is safely diagnosed.
- No Party-owned source was changed. No commit, branch operation, remote operation, or migration application was performed in this stage.
- The historical strict DoD remains **2/37**; no gate is promoted by this report.

## Testhost follow-up (same Finance acceptance stage)

The original execution session terminated with outer exit code 1 but returned no test summary. Subsequent bounded diagnostics established:

- Direct `dotnet.exe test` initialization failed before the runner with `System.Security.SecurityException: Requested registry access is not allowed` (exit `-532462766`). No test ran.
- SDK `dotnet.dll test ... --no-build --no-restore` exited 1 because `tests/Finance.Application.Tests/bin/Release/net10.0/Finance.Application.Tests.dll` did not yet exist. No test ran.
- Build-enabled SDK `dotnet.dll test` with `-m:1 -nr:false -p:UseSharedCompilation=false` built the Finance test assembly, then VSTest failed to connect to testhost after 90 seconds. VSTest reported testhost PID 45908 still running; a later process check found it absent. The run ended with `MSB4181` / build failure and exit 1; no test assertions or counts were reported.
- A discovery-only `--list-tests` run with `VSTEST_CONNECTION_TIMEOUT=180` failed in `ProxyDiscoveryManager.InitializeDiscovery` after 180 seconds before listing test names. It had no PostgreSQL connection variable; its reported testhost PID 25956 was absent at a later process check. The outer PowerShell status was 0 despite the VSTest exception, so treat discovery as **FAILED**, not as a pass.

**Current Finance PostgreSQL acceptance status:** `BLOCKED_BY_ENVIRONMENT` at VSTest/testhost startup. This is not a PostgreSQL connection or assertion failure. No test result is claimed. The PostgreSQL fixture itself enforces loopback and the exact `SCRIPE_SHARED_SF_API_TEST` database name; the run that reached VSTest used that guarded disposable target. Database effects from the timed-out VSTest attempt were not independently inspected. No further identical testhost timeout was retried.

One earlier diagnostic wrapper emitted the development connection-settings summary in tool output. Those values were not copied into this report or the acceptance ledger; later diagnostic output was filtered/redacted. Do not reproduce the values from the execution transcript.

## Final testhost evidence for this run

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

- Build-enabled Finance acceptance command: `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal' --verbosity normal -m:1 -nr:false -p:UseSharedCompilation=false`. Build completed and VSTest loaded the Release test assembly; VSTest then failed to connect to testhost after 90 seconds. Exit code **1**; VSTest reported `MSB4181`; no tests/assertions/counts were returned. Its reported PID 45908 was absent on follow-up. The target was the exact guarded loopback scratch database, but because no testhost handshake/result was received, database effects are not claimed or independently verified.
- Read-only discovery command: `VSTEST_CONNECTION_TIMEOUT=180; dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --list-tests --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false`. VSTest failed in discovery after 180 seconds before listing tests. The VSTest exception identifies failure to connect to testhost in `ProxyDiscoveryManager.InitializeDiscovery`; reported PID 25956 was absent on follow-up. No PostgreSQL connection setting was provided. The wrapper process returned 0 even though VSTest printed the failure, so the VSTest result—not the shell status—is authoritative.
- The direct `dotnet.exe test` invocation exited `-532462766` during CLI initialization with a registry-access `SecurityException`, before test discovery.
- A `--no-build` attempt before building the test project exited 1 because the Release test assembly did not exist; it ran no tests. The subsequent single-node/no-reuse build produced the assembly, so this is resolved setup evidence, not a code failure.

These results do not establish a Finance code or PostgreSQL failure; they establish that this host cannot complete VSTest testhost startup/handshake for the Finance test assembly within 180 seconds. Stop repeating this same runner path. Continue independent implementation and static/build verification; return to the real PG acceptance suite only after a concrete testhost execution condition changes.

## Current-source SQL Server Finance migration reconciliation

A bounded current-source inspection found both files for migration `20261017151722_FinanceSqlServerOutboxOwnershipSnapshotTransition` present under `Migrations/SqlServer`, along with its Designer. Its `Up` and `Down` bodies are empty; it is a snapshot transition, not a schema change. The following `20261017172810_FinanceSqlServerEnsureOutboxInboxTables` is present with guarded SQL Server adoption/creation, schema/column/index/primary-key checks, and a queue-preserving no-op `Down`. The SQL Server model snapshot maps both queue tables and indexes in the Finance schema.

Read-only model verification from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

`DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet ef migrations has-pending-model-changes --project src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj --startup-project src\Host\API\API.csproj --context SqlServerFinanceDbContext --configuration Release --no-build`

**Exit 0:** “No changes have been made to the model since the last migration.” EF reported MSBuild-server connection timeouts, then used its in-process fallback. A preceding `dotnet exec ... ef` attempt failed in registry-backed telemetry initialization/project metadata before the opt-out rerun; no DB was touched.

This reconciles the present source and model snapshot only. It does **not** establish where the transition pair came from, whether it is applied in any database, or runtime SQL Server behavior. Prior Git metadata access errors were not retried. No migration was applied.

## PostgreSQL Finance model and runner recheck

`DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet ef migrations has-pending-model-changes --project src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj --startup-project src\Host\API\API.csproj --context PostgreSqlFinanceDbContext --configuration Release --no-build` exited **0** with “No changes have been made to the model since the last migration.” EF used its in-process fallback after MSBuild-server connection timeouts. This checks model/snapshot consistency only and does not connect to PostgreSQL.

A single follow-up Finance PostgreSQL acceptance attempt used the same guarded loopback scratch database, `--no-build --no-restore`, `DOTNET_CLI_TELEMETRY_OPTOUT=1`, and `VSTEST_CONNECTION_TIMEOUT=180`. VSTest again failed the testhost handshake after 180 seconds (exit **1**); PID 42912 was reported alive but absent on immediate follow-up. No test summary, assertions, or counts were produced. No subsequent retry is planned without a changed testhost execution condition. This remains **BLOCKED_BY_ENVIRONMENT**, not a PostgreSQL assertion failure or pass.
