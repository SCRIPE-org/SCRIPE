# STAGE 153 — Identity audit retry PostgreSQL acceptance

**Date:** 2026-10-16  
**Status:** Test implementation compiles; PostgreSQL runtime acceptance is **NOT_RUN / BLOCKED** by VSTest testhost startup.  
**Scope:** Test-only coverage of failed-save retry coalescing on the central Identity PostgreSQL context. No production code, migration source, Party source, Party test, or Party database was changed.

> **Follow-up:** Stage 157 reran the focused fact under stable .NET SDK 10.0.400 outside the restricted sandbox. It passed 1/1 against the guarded PostgreSQL scratch database. The failure details below describe the original Stage 153 attempts; the runtime status is superseded for this single acceptance fact. See `../STAGE_157_IDENTITY_AUDIT_RETRY_POSTGRESQL_RERUN_2026-10-16/STAGE_157_IDENTITY_AUDIT_RETRY_POSTGRESQL_RERUN_2026-10-16.md`.

## Result

Added `SCRIPE-Backend/tests/Identity.Application.Tests/Persistence/IdentityPostgreSqlAuditAcceptanceTests.cs`. It uses `PostgreSqlIdentityDbContext`, applies only the Identity migrations to the exact approved loopback scratch database `SCRIPE_SHARED_SF_API_TEST`, injects one pre-write failure, retries the same tracked Role in the same context with a changed snapshot, and asserts one durable audit outbox message with the original event ID and final values. The test includes a strict connection guard and synthetic GUID-scoped data with cleanup.

The test source builds successfully. Its focused test invocation did not connect to the testhost after 90 seconds, so there is no assertion result and no claim that the test ran or that the migration was applied by this attempt. The API integration assembly showed the same testhost connection failure. No database test process remained after the runner returned; no process was terminated while database activity could have been active.

## Implementation and verification

| Item | Evidence |
|---|---|
| Test-only implementation | `SCRIPE-Backend/tests/Identity.Application.Tests/Persistence/IdentityPostgreSqlAuditAcceptanceTests.cs` |
| API integration test harness | Existing `TestWebApplicationFactory` accepts only loopback `SCRIPE_SHARED_SF_API_*_TEST`; it migrates Identity and selected modules, but does not call PartyKernel migration. Its host startup made it unsuitable for this focused test in this environment. The temporary Identity fact added there was moved to the smaller Identity test project. |
| Database setting | Loaded API `.env.development` privately, confirmed provider `PostgreSql` and loopback host, overrode only the database name to `SCRIPE_SHARED_SF_API_TEST`, and passed it through `SCRIPE_IDENTITY_POSTGRESQL_TEST`. Connection values were not printed or saved. |
| PostgreSQL version | 18.6 was independently observed by Stage 151 on the configured development PostgreSQL server; this Stage 153 testhost did not connect, so this stage has no new server-version observation. |
| Identity test project build | `dotnet build SCRIPE-Backend/tests/Identity.Application.Tests/Identity.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal` — **exit 0**, 0 errors, 3 NU1900 vulnerability-feed warnings under SDK 11 RC. A final build from a temporary directory pinned to stable SDK 10.0.400 also passes with 0 errors and 4 warnings (3 NU1900 plus existing `CS8619` in `IdentityDevDataSeeder.cs:821`). |
| Identity focused integration fact | The exact focused `dotnet test` filter above, with `SCRIPE_IDENTITY_POSTGRESQL_TEST` set in-process as described, — **exit 1** under SDK 11 RC and stable SDK 10.0.400. The initial attempts timed out after 90 seconds. A final stable-SDK attempt with `VSTEST_CONNECTION_TIMEOUT=180` also exited 1 after 180 seconds because VSTest could not connect to `testhost.exe`; discovery and assertion counts remain unavailable. The testhost process was no longer present afterward. |
| API integration host attempt | The temporary API-host version of the fact compiled, but the filtered run also failed to connect to testhost after 90 seconds. That attempt was replaced with the direct Identity test harness; it did not verify runtime behavior. |
| Test runtime | Windows; target `net10.0`; SDK versions tested: `11.0.100-rc.2.26504.105` and stable `10.0.400`, with the latter pinned through a temporary `global.json` outside SCRIPE; `DOTNET_CLI_TELEMETRY_OPTOUT=1`; final retry used `VSTEST_CONNECTION_TIMEOUT=180`; no dependency installation. Neither SDK selection nor the longer timeout resolved testhost startup. |

## What this proves and what it does not

- **Proves (E2):** the new Identity acceptance test source compiles against the current Identity context, Core audit interceptors, Npgsql provider, and test project dependencies.
- **Does not prove (no E3):** that Identity's actual failed-save retry persists one audit event, that this test's Identity migrations are current, or that the assertion passes against PostgreSQL.
- The prior Finance fact remains verified separately: Stage 152 reports 1/1 focused and 50/50 full Finance tests with PostgreSQL and SQL Server LocalDB. It cannot substitute for Identity context evidence.
- Stage 151 independently records PostgreSQL 18.6 and OrganizationCore provider tests; it is not a result from this Identity run.

## Next useful action

Resolve the testhost-to-VSTest communication failure outside this implementation stage, then rerun only this focused fact with the exact scratch guard. The longer timeout and stable SDK were already tried. Do not rerun the API integration harness or repeat the Identity test until the host communication condition changes. Continue with independent work whose verification path is functioning.

## Progress

| Measure | Result |
|---|---:|
| Strict acceptance DoD | **2 / 37 (5%)**, unchanged |
| Stage result | Test builds; runtime assertion **NOT_RUN / BLOCKED** |
| Party isolation | No Party source/test/database changes in this stage; root Git provenance remains unavailable from this workspace |
| Overall goal | **IN PROGRESS**, not complete or enterprise-ready |
