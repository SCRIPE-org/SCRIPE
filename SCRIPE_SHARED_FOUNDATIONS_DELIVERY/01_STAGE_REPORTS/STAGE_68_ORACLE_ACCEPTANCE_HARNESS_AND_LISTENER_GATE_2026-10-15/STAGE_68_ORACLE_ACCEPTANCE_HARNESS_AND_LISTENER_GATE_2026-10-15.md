# Stage 68 — Oracle acceptance harness and listener gate

**State:** Oracle integration test harness added and compile/test-host verified; live Oracle migration/search is BLOCKED by listener service-control access.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Delivered

Added `OrganizationCoreOracleAcceptanceTests.cs`, a guarded integration fact for the exact schema `SCRIPE_SHARED_SF_ORGCORE_TEST` on loopback. When configured, it applies the OrganizationCore Oracle migrations, saves a synthetic branch through the real module context, verifies normalized search-term persistence, runs the fuzzy branch repository query, then rolls back synthetic rows. The fact is skipped when `SCRIPE_ORGCORE_ORACLE_TEST` is absent, so normal test runs do not fail or connect to an unapproved database.

No production code, Oracle data, schema, listener configuration, or Windows service configuration changed. Docker and Redis were not used.

## Verification and environment evidence

| Check | Command/result | Evidence grade |
|---|---|---|
| Current OrganizationCore suite, PostgreSQL and SQL Server LocalDB enabled, Oracle unset | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 283 passed, 0 failed, 1 skipped, 20 seconds. The skipped fact is the Oracle runtime test. PostgreSQL and SQL Server acceptance facts ran. E2/E3 for their bounded paths; no Oracle behavior claim. |
| Oracle PDB metadata | Read-only local OS-authenticated query reported `PDB$SEED:READ ONLY` and `XEPDB1:READ WRITE`. | E1 environment evidence only. |
| Listener bind configuration | The configured listener host resolves only to loopback addresses. | E1 environment evidence only. |
| Listener start | `lsnrctl start` returned exit 1: `Unable to OpenSCManager: err=5`, followed by `TNS-12560`/`TNS-00530`. | E2 failed environment action; no service state change. |

The exact listener service is `OracleOraDB21Home1TNSListener`, currently stopped. The Oracle database service is running. A read-only access check also confirmed the current Windows identity belongs to the local Oracle DBA group, but service-control access is still denied in this execution context. No credentials or connection strings are included in this report.

An earlier no-connection Oracle DDL-generation probe was aborted by VSTest before its assertion ran because the test runner could not connect to its testhost after 90 seconds. That probe was removed. It produced no Oracle evidence and changed no data.

## Acceptance status and next prerequisite

The Oracle fact is ready to run after the local listener is started and an isolated schema password is supplied privately through `SCRIPE_ORGCORE_ORACLE_TEST`. The test rejects non-loopback endpoints and any user other than the exact test schema. It was skipped in this stage; do not count it as passed.

The minimum environment action is to start the existing `OracleOraDB21Home1TNSListener` service with Windows service-control permission, then run the guarded integration fact. Since service-control access was denied with error 5, this execution did not bypass the permission boundary or alter service configuration. `DB-OR` remains BLOCKED; PostgreSQL and SQL Server results do not establish Oracle compatibility. Strict DoD remains 2/37 (5%).
