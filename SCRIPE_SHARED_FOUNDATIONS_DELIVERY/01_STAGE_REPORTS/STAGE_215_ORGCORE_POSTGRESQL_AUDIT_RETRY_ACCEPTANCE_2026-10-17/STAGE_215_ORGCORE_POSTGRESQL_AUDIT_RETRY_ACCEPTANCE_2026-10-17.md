# Stage 215 — OrganizationCore PostgreSQL audit retry acceptance

**State:** PARTIAL  
**Date:** 2026-10-17  
**Actual stage scope:** Add a real-provider acceptance fact for the OrganizationCore-owned context's committed entity-change audit behavior after a failed save and same-context retry. No production implementation or Party source changed.

| DoD measure | Current result |
|---|---:|
| Strict acceptance gates passed | **2 / 37 — 5%** |
| OrganizationCore test project Release build | ✅ **0 warnings · 0 errors**, .NET SDK 10.0.400 |
| New PostgreSQL audit assertion | ⏸️ **NOT_VERIFIED**; VSTest testhost connection timed out before a result/count |
| Provider scope | PostgreSQL intended scratch target only; SQL Server/Oracle NOT_RUN for this fact |
| Party isolation | No Party source, tests, migrations, branch or database modified |

## Decision and ownership

The audit interceptor is Core-owned, but each module context includes its own EF model/outbox and may have custom save behavior. OrganizationCore is a real consumer and its `OrganizationCoreDbContext.SaveChangesAsync` synchronizes branch terms before calling the base context. A failed-save retry test in this owning module checks the adapter boundary without adding a new abstraction or changing business code.

## File and behavior

`SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs` adds `Failed_save_retry_coalesces_audit_snapshot_in_organizationcore_context`. The test uses a real `PostgreSqlOrganizationCoreDbContext`, a narrowly targeted one-shot EF save interceptor that fails before persistence, then retries the same tracked `LegalEntity` after updating its name. It asserts the final business row contains the latest value and the OrganizationCore outbox has one `EntityChangeAuditCommittedEvent` for that entity with the same event/message ID and only the final snapshot. Its `finally` block removes only the synthetic event and entity.

This supplements existing evidence for Identity, Finance, CatalogPricing, and Venue contexts. It does not alter the Core interceptor, create a new audit contract, or prove Party's context behavior. Party remains read-only under the goal boundary.

## PostgreSQL and build evidence

The configured backend `.env.development` was checked privately: provider `PostgreSql`, source database `SCRIPE_SHARED`, host loopback. The test process variable was derived in memory by changing only the database name to the approved scratch target `SCRIPE_SHARED_SF_ORGCORE_TEST`; no connection value was printed. The test's own guard requires that exact database and loopback host. Because VSTest did not execute the test, existence/migration state of that target was not verified in this stage.

* Build command: `dotnet build D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal`
* Working directory: temporary system-TEMP folder containing a `global.json` pin to SDK 10.0.400; the folder was removed after the command. Exit **0**, **0 warnings**, **0 errors**, elapsed 2.05 seconds.
* Focused command: `dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_organizationcore_context --logger 'console;verbosity=normal' --disable-build-servers -m:1`
* The focused invocation compiled the test project, matched one test assembly, then VSTest failed to connect to its testhost after **90 seconds** and aborted with exit **1**. It reported no executed test count or assertion result. The reported testhost PID was later confirmed no longer running. No database version, migration result, or test assertion is claimed. There is no safe basis to rerun under the same runner conditions in this stage.

An earlier command selected preview SDK 11.0.100-rc.2 and failed during MSBuild server startup with 0 warnings/0 errors; this was superseded by the successful stable-SDK build above. Telemetry was disabled for the stable SDK commands because the CLI's first initialization attempted a Windows registry read denied by the sandbox. No permissions were changed.

## Acceptance impact and remaining work

`SEC-02` remains **PARTIAL**. The missing OrganizationCore adapter scenario now has a compiled test source, but PostgreSQL behavior is **NOT_VERIFIED** until the test host can execute its assertion. HRMS and Party context-specific audit retry acceptance remain open; Party-owned source remains prohibited. No other provider fact or acceptance gate is promoted. Strict DoD remains **2/37 (5%)**.

Next independent work should continue on an executable non-Party acceptance slice; do not repeat this VSTest command under unchanged runner conditions. The owner may restore the runner environment before requesting a targeted rerun of this single fact.
