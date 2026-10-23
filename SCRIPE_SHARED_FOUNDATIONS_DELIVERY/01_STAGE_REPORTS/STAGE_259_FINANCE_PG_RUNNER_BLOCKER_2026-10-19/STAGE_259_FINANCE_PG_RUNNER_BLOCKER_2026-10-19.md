# STAGE 259 — Finance PostgreSQL Migration and Runtime Acceptance Check

**State:** PARTIAL — current-source build passed; PostgreSQL runtime acceptance did not produce a test result.

**Actual scope:** Verify the current Finance Outbox/Inbox migration source and applied migration state, build the current Finance acceptance test project with stable .NET 10, and make one bounded run of a PostgreSQL migration/query acceptance fact against the guarded scratch database name.

**Decisions and ownership:** No migration source/history rewrite and no database reset were performed. The authorized development configuration resolves to local PostgreSQL database `SCRIPE_SHARED`, which is the shared development target. The test fixture requires `SCRIPE_SHARED_SF_API_TEST`; the guarded run derived a process-only connection from the local configuration, replaced only the database name, and checked for loopback before starting. Credentials are omitted.

**Files and real code changes:** No backend source, tests, migrations, or Party files changed. This stage updated the Party handoff documents to record the Stage 258 Identity email/IDN adopter and accurately distinguish its build evidence from unrun assertions. This report is the only new stage artifact.

**Migration finding:** Current source is `src/Modules/Finance/Finance.Infrastructure/Migrations/PostgreSql/20261018221105_CreateFinanceOutboxInboxTables.cs`. Its `Up` uses EF migration operations (`CreateTable` and `CreateIndex`); there is no raw SQL. The current source replaced the older raw-SQL ID according to Stage 253, which records generation through `scripe db add-migration`. A read-only `scripe db status` check reports the current migration applied in the configured development environment. Since the migration is already applied there and that target is not the dedicated scratch database, rewriting its ID/source again is unsafe. Its generated `Down` drops both queue tables; rollback on a retained environment could delete queue data, and runtime rollback was not tested.

**PostgreSQL evidence:** The configured provider is PostgreSQL and the local host is loopback; the effective application database is `SCRIPE_SHARED`. It was not reset, migrated, seeded, or otherwise mutated. The dedicated `SCRIPE_SHARED_SF_API_TEST` target was used only as the intended test target; its existence, PostgreSQL version, migration execution, and data state remain unverified because the testhost never connected.

| Check | Command / environment | Result |
|---|---|---|
| Migration status | From `D:\01_PROJECTS\SCRIPE`; `DOTNET_CLI_TELEMETRY_OPTOUT=1 node SCRIPE-Dev-Tools/scripe.js db status -m Finance -e development --json` | Exit 0; `20261018221105_CreateFinanceOutboxInboxTables` reported applied. Initial invocation hit a .NET telemetry device-ID error; the telemetry-opt-out retry succeeded. Read-only status only. |
| Current-source build | From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll build tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal` | Exit 0; 0 warnings, 0 errors. Stable SDK 10.0.400; target remains `net10.0`. |
| PostgreSQL fact | Direct VSTest of the freshly built `Finance.Application.Tests.dll`, filtered to `Finance_list_repositories_handle_maximum_page_without_offset_overflow`; process-only `SCRIPE_API_TEST_POSTGRESQL` pointed at the guarded loopback scratch database name; `VSTEST_CONNECTION_TIMEOUT=120` | Exit 1; VSTest 18.7.0 could not connect to testhost after 120 seconds. No test result or assertion count was emitted. The reported testhost process had exited at follow-up. This is NOT a test failure assertion and NOT a pass; PostgreSQL runtime behavior remains unverified. |

**Build troubleshooting:** Default `dotnet.exe` selected installed preview SDK `11.0.100-rc.2`; no project target/framework was changed. Stable SDK invocations without single-node/no-reuse flags exited 1 during `_GetProjectReferenceTargetFrameworkProperties` with 0 reported compiler errors. Diagnostic output included `MSB4276` workload-locator resolution messages. The stable SDK 10 single-node build above succeeded, so that is the verification command to reuse for this checkout. No SDK installation or system configuration was modified.

**Architecture, security and Party compatibility:** Finance retains its own DbContext and migration. No cross-module persistence change was made. Party source, tests, migrations and database were not modified. Backend Git metadata remains inaccessible at `.git/modules/SCRIPE-Backend` (`Permission denied`), so branch/HEAD and Git-level change provenance remain unverified; no branch or Git operation was attempted during this stage.

**Acceptance status:** No original 37-gate status was changed. No PostgreSQL gate is closed by this stage. The shared Core search helper and Identity adopter remain scoped as documented in Stage 258; PostgreSQL and post-change assertion evidence are still missing. SQL Server and Oracle were not tested.

**Next action:** Resolve the local VSTest-to-testhost launch/connection failure in the normal development runner, then run the focused Finance migration/query fact against the already-approved dedicated scratch database. Do not increase timeouts repeatedly or reset `SCRIPE_SHARED`. The current migration is already CLI-generated and applied; preserve it unless a separate retained-environment decision authorizes a safe forward-compatible change.

### Follow-up — isolated VSTest launch (2026-10-19)

A single direct VSTest retry using `--InIsolation` and `VSTEST_CONNECTION_TIMEOUT=120` also exited 1 after failing to connect to testhost. The testhost process ID reported by VSTest had exited at follow-up; no assertion/result was emitted. The guarded scratch target was configured only in the child process. No further .NET test retry was made.

Command: `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll vstest tests\Finance.Application.Tests\bin\Release\net10.0\Finance.Application.Tests.dll --TestCaseFilter:FullyQualifiedName~Finance_list_repositories_handle_maximum_page_without_offset_overflow --InIsolation --logger:console;verbosity=minimal`.
