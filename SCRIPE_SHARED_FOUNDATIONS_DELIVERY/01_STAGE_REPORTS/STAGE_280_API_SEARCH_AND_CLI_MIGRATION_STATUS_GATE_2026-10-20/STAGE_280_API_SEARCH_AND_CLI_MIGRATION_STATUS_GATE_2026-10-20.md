# Stage 280 — API Search startup and migration-status gate

**Date:** 2026-10-20  
**Scope:** Close the real PostgreSQL OrganizationCore HTTP Search acceptance path and prevent false-positive migration status.  
**Party isolation:** No Party-owned business source, schema, contract, or UI was changed.

## Result

The OrganizationCore HTTP Search tests remain **NOT VERIFIED**. The command `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'` against `SCRIPE_SHARED_SF_API_TEST` exited 1 with **3 failed / 0 passed** during Identity migration startup, before Search assertions, with PostgreSQL `42P07` (`relation "audit_logs" already exists`) at `TestWebApplicationFactory.cs:185`. The same class against `SCRIPE_SHARED_SF_API_STAGE280_TEST` aborted at VSTest's default 90-second testhost handshake. A single diagnostic run with `VSTEST_CONNECTION_TIMEOUT=300000` and `--logger 'console;verbosity=normal'` did not return a result; afterward no testhost, VSTest or `dotnet` process remained, so no assertions or exit code were captured. A later elevated read-only EF migration-list check against that exact target confirmed `localhost:5432` refused the connection. This describes reachability from the test execution host and does not prove PostgreSQL is down in the owner's desktop environment. No pass is claimed.

The official read-only `scripe db status --module Identity --env development --json` check on the explicitly selected loopback scratch target could not establish migration state. EF returned migration identifiers alongside connection/status diagnostics. The prior CLI parser treated arbitrary non-build output as an applied migration and could report a false green.

## Change

`SCRIPE-Dev-Tools/scripe-cli/src/commands/db-lifecycle.ts` now accepts only EF migration identifier rows, returns `applied: null` and `status: "unknown"` when EF cannot verify history or reports a connection failure, includes an explicit module error when EF cannot list migrations, and exits nonzero for unknown status. The human-readable scorecard no longer describes unknown history as complete schema parity.

Added `SCRIPE-Dev-Tools/scripe-cli/tests/db-lifecycle.status.test.ts` to cover applied/pending parsing, EF status-unavailable output, connection failure, and empty/unrecognized output. Updated the SCRIPE CLI README with the unknown/nonzero contract for `db status`.

## Verification

| Check | Command / target | Result |
|---|---|---|
| Focused parser and reset tests | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli exec vitest run tests/db-lifecycle.status.test.ts tests/db-lifecycle.reset.test.ts` | **5/5 passed**, exit 0 |
| Full SCRIPE CLI tests | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli test` | **254/254 passed**, 20 files, exit 0 |
| SCRIPE CLI TypeScript build | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli build` | **Passed**, exit 0 |
| Shared Search/lookup project build | `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Search|FullyQualifiedName~EntityLookup' --logger 'console;verbosity=minimal' -m:1` | Test project compiled successfully under .NET SDK 10.0.400 (NU1900 vulnerability-feed timeout warning). VSTest then failed to connect to testhost after 90 seconds; exit 1, no assertions. |
| Shared Search/lookup testhost retry | Same filter with `--no-build --no-restore` and `VSTEST_CONNECTION_TIMEOUT=300` seconds | VSTest failed to connect after 300 seconds; exit 1, no assertions. Testhost process was absent after timeout. A prior diagnostic accidentally used `300000` seconds and was interrupted before assertions; it is not counted as test evidence. |
| Real migration status with correct `SCRIPE_Database__ConnectionString` override and .NET telemetry disabled | `node SCRIPE-Dev-Tools/scripe.js db status --module Identity --env development --json` | Returns `applied: null`, `status: unknown`; CLI exit 1. Elevated direct EF read-only diagnostic reports connection refusal at configured `localhost:5432`. No schema mutation. |
| OrganizationCore API HTTP Search | `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'` | **NOT VERIFIED**; first scratch run exit 1, 3 failed / 0 passed before assertions (`42P07`). Separate scratch run aborted before assertions at testhost startup; extended-timeout diagnostic returned no result. |

## Database targeting note

An earlier reset command supplied unprefixed `Database__ConnectionString`. Source inspection of the Identity design-time factory shows it loads `.env.development` and then applies the configured `SCRIPE_` environment prefix. Therefore that earlier reset was **not proven** to target the named API scratch database and may have reset the development database selected by `.env.development` (`SCRIPE_SHARED`). The owner had explicitly authorized recreating local development databases; the reset was limited to the requested Identity module. This reset is not accepted as scratch-database evidence. Future CLI targeting must use `SCRIPE_Database__ConnectionString`; API tests must use `SCRIPE_API_TEST_POSTGRESQL`. No further reset was performed in this stage.

## Remaining action

Fix or isolate the API test host’s Identity migration-history/schema startup behavior, then run the HTTP Search, tenant-scope, PBAC and FLS assertions against a verified scratch target. Until then, Search unit/provider evidence does not certify the HTTP path.

## Follow-up verification — 2026-10-20

The focused Core Search/EntityLookup tests were rerun outside the restricted testhost process sandbox using the already-built Release assembly:

- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Command:** `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Search|FullyQualifiedName~EntityLookup" --logger "console;verbosity=minimal" -m:1`
- **Result:** exit 0; **103 passed, 0 failed, 0 skipped**; 176 ms; `Core.Application.Tests.dll`, `.NETCoreApp,Version=v10.0`.
- **Scope:** unit tests only; this run did not connect to PostgreSQL and does not refresh any provider/runtime acceptance status. The earlier restricted-runner timeout produced no assertions; it is superseded for this focused unit filter by this successful run.
