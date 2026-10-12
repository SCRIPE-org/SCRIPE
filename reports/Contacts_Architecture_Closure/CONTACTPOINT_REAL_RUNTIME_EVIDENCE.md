# ContactPoint Local PostgreSQL Runtime Evidence

## Target and safety

- Database: `SCRIPE_PARTY_E2E_20261011_RUN2`, PostgreSQL on `127.0.0.1:5432`.
- API under test: fresh Debug API on `http://127.0.0.1:5180`; existing API on port 5179 was left untouched.
- Startup seeding was disabled. All configured module connection strings for the temporary API process were pinned to RUN2. The response health check returned HTTP 200, overall `Degraded` because Redis is not configured, database `Healthy`.
- The existing API dotenv file was byte-restored after SCRIPE migration status/update operations. No credentials, auth tokens, response bodies, actual Party IDs, tenant IDs, phone/email test values, or PII are recorded here.
- SCRIPE CLI read-only status first verified RUN2 and showed one pending PartyKernel migration. It then applied only `20261012084923_AddContactPointCreateReceipt` with `-m PartyKernel -p PostgreSql -e local`. A second status returned 9 applied, 0 pending. The dotenv was restored byte-for-byte in `finally`.

## Authenticated HTTP results

The local DPAPI CurrentUser fixture had two distinct tenant-admin accounts. Both logins returned HTTP 200; credentials and bearer tokens were withheld. Synthetic test values use `example.invalid` and a reserved test phone range.

| Check | Result | Evidence |
|---|---|---|
| Person create, one-token Arabic FullName | PASS | HTTP 201 returned type Person and same FullName; create and same-key retry returned the same encrypted Party ID. |
| Safe Party profile read by owning tenant | PASS | HTTP 200 returned Person type and FullName. |
| Phone ContactPoint create | PASS | HTTP 201 with encrypted ContactPoint ID and encrypted Party ID. |
| Phone retry and detail read | PASS | Same key returned same encrypted ContactPoint ID; authenticated detail GET returned expected type/value/Party projection from the API database. |
| Email ContactPoint create | PASS | HTTP 201 with encrypted ContactPoint ID. |
| Email retry and detail read | PASS | Same key returned same encrypted ContactPoint ID; detail GET returned expected type/value/Party projection. |
| Raw database GUID in ContactPoint `partyId` | PASS | HTTP 404 before mediator dispatch; direct boundary regression also exists in MVC tests. |
| Cross-tenant Party profile ID | PASS | Tenant B's authorized profile lookup returned HTTP 404. |
| Cross-tenant ContactPoint ID | DENIED BEFORE HANDLER | Tenant B received HTTP 403 because its fixture lacked `contact-points.view`; this proves no read was exposed but does not prove the handler's cross-tenant 404 path through this account. |
| Direct post-write `psql` aggregate | NOT RUN | The HTTP detail readback is against the API instance configured to RUN2 and confirms persistence through API/EF. The independent aggregate helper was authored, but a repeat elevated run was rejected by automatic approval rate limiting; normal sandbox loopback access is blocked. |

The API detail reads are real authenticated database readbacks, not mocked handlers. They establish successful PostgreSQL persistence for the two ContactPoints. A direct `psql` row-count is not claimed.

## Harness and PowerShell encoding incident

The reproducible local harness is [Run-ContactPoint-PostgreSql-Acceptance.ps1](Run-ContactPoint-PostgreSql-Acceptance.ps1). It validates loopback port 5180, unwraps only the existing local DPAPI fixture in process memory, uses UTF-8 JSON, prints statuses only, and has a read-only RUN2 aggregate helper.

The initial harness used Windows PowerShell 5's default JSON request encoding. Its first two synthetic Person submissions were accepted as question-mark replacement characters before the harness's Arabic round-trip assertion stopped execution; no ContactPoint was created in those two attempts. These synthetic Person test rows remain in the disposable RUN2 database. No cleanup or deletion was performed. The corrected `charset=utf-8` request passed the Arabic round-trip. Reruns use stable tenant-scoped idempotency keys and do not duplicate the corrected Person/Phone/Email rows.

## Database migration status

| Provider | Migration generated | Snapshot consistency | Runtime status |
|---|---|---|---|
| PostgreSQL | `20261012084923_AddContactPointCreateReceipt` | PASS: EF reported no pending model changes | PASS: applied to local RUN2; 9/9 PartyKernel migrations applied |
| SQL Server | `20261012084841_AddContactPointCreateReceipt` | PASS: EF reported no pending model changes | NOT RUN; no isolated local SQL Server target was verified |
| Oracle | `20261012084910_AddContactPointCreateReceipt` | PASS: EF reported no pending model changes | NOT RUN; no isolated local Oracle target was verified |

The runtime migration adds only the new receipt table, two unique indexes, and its same-module ContactPoint FK. No shared/production database was targeted.

## Build and test results

- `scripe build backend` initially passed with 0 warnings/0 errors before final adjacent ID response hardening. After the temporary API started, SCRIPE's default build hit Windows file locks on Debug PartyKernel DLLs held by API PID 55916.
- A direct serial full-solution Debug build to an isolated ignored output path passed: 0 errors, 6 warnings. All six warnings are pre-existing lowercase generated Integrations migration class-name warnings. The isolated build compiled the final API, PartyKernel, and test projects without writing over the locked API output.
- Before final adjacent ID response edits, focused ContactPoint tests passed: 38/38 PartyKernel application tests and 3/3 API middleware tests.
- After final adjacent ID DTO/controller changes, affected test DLLs compiled in the isolated solution build. Normal sandbox VSTest runs aborted after 90 seconds with `vstest.console process failed to connect to testhost`; no test assertion ran/reported. Elevated rerun was not retried after the automatic approval service rate-limited a repeat request.
- A new SQLite relational test injects failure on ContactPoint receipt insertion and asserts ContactPoint and receipt both roll back; it compiled successfully in the targeted PartyKernel test-project build but was NOT RUN because the same VSTest host connection restriction remained.
- A prior full `scripe test backend --verbose` run was not green: Core.Application.Tests 289 passed / 1 failed; Entitlements.Application.Tests 347 passed / 6 failed; CustomFields.Application.Tests 2,135 passed; Venue.Application.Tests 510 passed. The failing projects are outside PartyKernel and were not modified; the full suite was not rerun after final ID projection changes.
- EF model/snapshot checks (`dotnet ef migrations has-pending-model-changes --no-build`) passed for PostgreSql, SqlServer, and Oracle contexts.

## Cleanup / follow-up

- No test row cleanup was run, preserving data and avoiding any wider deletion path.
- Port 5179 remains untouched. The temporary API on port 5180 was started for the acceptance run; its output assembly was reported locked during standard builds. Verify and stop that local process when finished if still present.
- Re-run the corrected harness from the user's normal local PowerShell with the API on 5180 to capture the direct `psql` aggregate result; it emits only database name and row counts.

## Local continuation recheck (2026-10-12)

- `scripe build backend` passed against the current checkout: 0 warnings, 0 errors. The CLI's `scripe build backend --help` exposes no Release-configuration option.
- `scripe arch-check --target backend --depth deep -m PartyKernel` passed: 98/100, 0 critical findings, 0 warnings, 14 informational XML-documentation findings.
- `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --configuration Debug --no-build` passed 363/363 outside the restricted sandbox. The focused tenant/FLS set passed 44/44. Sandboxed VSTest invocations timed out connecting to testhost after 90 seconds; test execution outside the sandbox succeeded.
- The ordinary-output solution Release build did not complete because API output DLLs were held by `.NET Host` PID 20276 (MSB3027/MSB3021); the process was left untouched. A serial full-solution Release build to ignored `bin/Release-Isolated/Release/net10.0` output passed with 0 errors and 6 pre-existing CS8981 Integrations migration-name warnings.
- PostgreSQL runtime is currently unavailable. The installed PostgreSQL 18 service configuration points to port 5432; `pg_ctl status` reports no server running, and no listener was observed on 5432 or 55432. API ports 5179 and 5180 also had no listener. Starting the Windows service was denied by the current session's service-manager permissions.
- Therefore the authenticated PostgreSQL/HTTP results above are historical evidence from the recorded RUN2 session, not a rerun in this continuation. Direct `psql`, fresh authenticated phone/email persistence, current migration runtime, and authorized cross-tenant ContactPoint 404 remain NOT RUN in this recheck.
- Further read-only diagnosis: `postmaster.pid` is in the configured PostgreSQL 18 data directory and records PID 39868/port 5432; that PID has no matching process, and `pg_ctl status` says no server is running. The latest relevant log records an interrupted prior shutdown and automatic recovery starting. No database files were edited or removed.
- The successful Release command was `dotnet build SCRIPE-Backend.sln -c Release --no-restore -m:1 -p:BaseOutputPath=bin/Release-Isolated/ -v:minimal`; outputs remained under ignored per-project `bin/Release-Isolated/Release/net10.0` folders.

## Current execution refresh — 2026-10-12

- The guarded launcher at `reports/PartyKernel_P1_Local_Session/Start-PartyKernelE2E-Api.ps1` pins PostgreSQL to 5432 and refuses an override. The supplied `55432` connection-refused output is from a stale invocation/revision; this turn's launcher preflight did not start the API because its read-only RUN2 check failed before process launch.
- Current runner observations: `pg_isready -h 127.0.0.1 -p 5432` and `-p 55432` both reported no response; `pg_ctl status` reported no server running. Windows Service/CIM inspection was denied to this execution context. No PostgreSQL service state, data files, or `postmaster.pid` were modified.
- Fresh real PostgreSQL phone/email persistence, idempotent retry, and cross-tenant HTTP probes are NOT RUN in this continuation. Earlier RUN2 evidence in this document remains historical and is not upgraded by this turn.
- Current code verification: PartyKernel Application tests 367/367; encrypted linked-ID API/mapping tests 4/4; SCRIPE Debug backend build 0 warnings/errors; isolated full Release backend build 0 warnings/errors; PartyKernel architecture scan 98/100 with no critical/warning findings. Full solution tests remain unresolved because the SCRIPE aggregate exited 1 and the direct serial fallback hit the VSTest 90-second testhost connection timeout.

## Fresh local runtime result — 2026-10-12, supersedes prior NOT RUN status

- The pasted connection refusal was for port 55432. PostgreSQL 18 is Running/Automatic and accepts `127.0.0.1:5432`; port 55432 is not listening. The guarded launcher intentionally pins 5432.
- Existing API PID 20276 on 5179 was left untouched. Its base dotenv connection targets `SCRIPE_SHARED`; all test writes used a separate API process on 5180 with every module connection explicitly rewritten to `SCRIPE_PARTY_E2E_20261011_RUN2` and database seeding disabled.
- A first fresh API process used old copied Release assemblies. Its source module DLL was newer than the API output copy, and authenticated retries created duplicate synthetic phone rows. This isolated the incident to stale runtime output. Those synthetic records remain in RUN2 and were not deleted.
- Rebuilt API dependencies into the separate ignored output tree using `dotnet build src/Host/API/API.csproj -c Release --no-restore -m:1 -p:BaseOutputPath=bin/Release-Isolated-ContactPoint/ -v:minimal`: PASS, 0 errors, 6 existing CS8981 warnings in Integrations migration class names. Used rebuilt PID 46996 only for local acceptance, then stopped that owned process; PID 20276 stayed running.
- Fresh authenticated run using unique synthetic Person/contact keys and a unique Phone value: PASS. Tenant A and B login; atomic Arabic one-token Person create and same-key replay; Tenant A safe profile GET; Phone and Email create/retry with identical encrypted IDs; detail reads; raw GUID Party ID rejected with 404; cross-tenant Party profile returned 404; cross-tenant ContactPoint returned 403 (authorization denied before NotFound disclosure); read-only psql proof returned `SCRIPE_PARTY_E2E_20261011_RUN2|2|1|0` (2 ContactPoints, 1 Party, no row from raw-GUID rejection).
- All credentials, tokens, encrypted IDs, names, contact values and tenant identifiers remained withheld. Synthetic acceptance data remains in the disposable RUN2 database; no cleanup was performed.
- PostgreSQL RUN2 runtime is now current PASS evidence. SQL Server and Oracle runtime migration checks remain NOT RUN. Earlier runtime-unavailable statements above are historical and superseded by this section.

## Local PartyKernel security continuation — 2026-10-12

- Read-only listener check confirmed PostgreSQL 18 Running/Automatic on port 5432; port 55432 refused connections. The local session's API port 5179 is already held by PID 20276, so the pinned API launcher correctly refuses a duplicate start. Neither process was stopped or modified. The launcher in this checkout targets 5432 and its `psql` invocation is line 76; the user-pasted `55432`/line-75 output came from a different or stale script revision.
- `scripe db status --module PartyKernel --env local` PASS as a read-only check: 7 migrations applied, 2 pending. No migration was applied during this continuation.
- `scripe build backend` PASS, 0 warnings/errors.
- `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --no-restore` PASS, **370/370**. The 28-test focused regression slice (FLS CLR defaults, Person/Organization picker safe labels, and create/update FLS-marker contract) also passed 28/28 before the final addition of the typed Organization resource-key assertion; that assertion was included in the 370/370 pass.
- `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj --no-restore --filter "FullyQualifiedName~PartyKernel"` PASS, **21/21**, after rebuilding the project so the current PartyKernel application assembly was copied into its output directory.
- `scripe arch-check --target backend --depth deep -m PartyKernel` PASS, 98/100, 0 critical, 0 warning, 14 informational documentation findings.
- Full `scripe test backend` exited 1. The full suite is not a PASS. Direct solution output showed failures outside the modified PartyKernel slice and unavailable Docker-backed integration setup. An unrestricted `API.IntegrationTests` run had 169 failed / 164 passed; Testcontainers reported Docker endpoint unavailable, and unrelated CustomFields/runtime-architecture tests also failed. PartyKernel Application (370/370) and filtered PartyKernel API integration (21/21) pass independently.
- PostgreSQL-backed authenticated Phone/Email persistence is already proven by the earlier RUN2 section in this file. It was not rerun now, because this continuation focused on API-layer FLS and picker projection, and the occupied API port belongs to a process configured for the shared local database. No test data or credentials were read or altered.

## Current migration/test recheck — 2026-10-12

- The latest `scripe db status --module PartyKernel --env local --json` could not connect to database `SCRIPE_SHARED` at `tcp://localhost:5432`. Its output then listed migrations with `applied: true` despite that connection failure. Treat the history result as unavailable; the prior “7 applied / 2 pending” output is also not authoritative for current database state. No migration was applied.
- Current loopback probes returned `False` for both ports 5432 and 55432. Querying Windows service state failed because the session cannot open the Service Control Manager. No service was started, no database was contacted successfully, and no data was changed.
- Provider model/snapshot checks, all run with `--no-build`, passed for `PostgreSqlPartyKernelDbContext`, `SqlServerPartyKernelDbContext`, and `OraclePartyKernelDbContext`: each reported no pending model changes. This is static EF model parity evidence only; provider runtime migration checks are NOT RUN now.
- Current-source PartyKernel Application suite: **370 passed, 0 failed**. Current-source PartyKernel API integration filter: **21 passed, 0 failed**. Provider migrations remain add-only receipt table/index/FK changes by source inspection. The older authenticated PostgreSQL RUN2 result is historical runtime evidence and is not a fresh run against the currently unreachable CLI `SCRIPE_SHARED` target.
