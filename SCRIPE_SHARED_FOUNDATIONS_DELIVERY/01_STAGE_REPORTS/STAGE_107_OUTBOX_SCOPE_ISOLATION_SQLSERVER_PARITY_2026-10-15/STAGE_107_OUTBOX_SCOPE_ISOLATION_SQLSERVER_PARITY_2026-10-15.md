# Stage 107 — Outbox receiver-scope isolation on SQL Server

**Date:** 2026-10-15 (Africa/Cairo)
**Status:** Focused SQL Server acceptance and full Finance suite pass with PostgreSQL + SQL Server scratch providers.

## Change

Added `FinanceSqlServerAcceptanceTests.Outbox_receiver_failure_does_not_leak_tracked_changes_to_next_delivery` in `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinanceSqlServerAcceptanceTests.cs`. The test seeds two synthetic domain-event outbox messages. The first receiver tracks an effect and throws; the next receiver saves its own effect. It then verifies the first source message remains retryable, the second source message is processed, and only the successful receiver effect exists. The fixture uses Finance's existing SQL Server context, approved LocalDB database, migrations, and `OutboxTableInitializer` for Core Inbox/Outbox tables.

No production code, Party code, migrations, dependency versions, or API contracts changed in this stage. One initial compile attempt failed before opening a database because the fixture referred to a private test double in another class; a local SQL Server test double fixed that fixture error. The corrected focused fact and full suite passed.

## Verification

- **Focused command:** `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Outbox_receiver_failure_does_not_leak_tracked_changes_to_next_delivery' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Provider:** SQL Server LocalDB, exact disposable database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`, integrated security.
- **Focused result:** exit 0; 1 passed, 0 failed, 0 skipped.
- **Full-suite command:** `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'`
- **Full-suite environment:** PostgreSQL source settings were read in process from `src/Host/API/.env.development`, the host was verified as loopback, and the database name was replaced in memory with `SCRIPE_SHARED_SF_API_TEST`; SQL Server used the exact LocalDB scratch database above. No connection values were printed or persisted.
- **Full-suite result:** exit 0; **48 passed, 0 failed, 0 skipped**; 3 seconds reported by VSTest.
- **Warnings:** existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 and a nullable warning in the PostgreSQL acceptance source. No test failures.
- **Migration/data effects:** test migrations apply only to the two guarded scratch targets. The fixture inserts and removes generated synthetic outbox rows. No Docker or Redis was used.

## Acceptance impact and limits

This adds real SQL Server evidence for the Stage 95 shared Outbox scope-lifetime fix, alongside the existing PostgreSQL regression. It does not establish Oracle runtime behavior, crash recovery, multi-host fencing, every module consumer's registration, or exactly-once external effects. `REL-01`, `DB-SS`, and `DB-PG` remain PARTIAL; no complete owner DoD gate is promoted. Strict DoD remains **2/37 (5%)**.
