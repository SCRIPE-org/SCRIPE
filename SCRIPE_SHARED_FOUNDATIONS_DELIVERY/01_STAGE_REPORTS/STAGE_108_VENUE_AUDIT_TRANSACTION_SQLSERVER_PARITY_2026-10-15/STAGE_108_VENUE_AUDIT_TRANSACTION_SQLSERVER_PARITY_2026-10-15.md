# Stage 108 — Venue audit/outbox transaction parity on SQL Server

**Date:** 2026-10-15 (Africa/Cairo)
**Status:** New SQL Server transaction acceptance fact and full two-provider Venue suite pass.

## Change

Added `VenueSqlServerAcceptanceTests.Audit_outbox_commits_with_business_change_and_rolls_back_with_it` to the existing guarded SQL Server acceptance fixture in `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`. It uses the normal `AuditableEntityInterceptor`, `AuditableEntityTransactionInterceptor`, Venue context, SQL Server migrations, and production `OutboxTableInitializer`. It verifies that create/update audit events are staged and committed with a business entity, then verifies that a second entity and its audit event disappear together after explicit transaction rollback. Cleanup is limited to the synthetic resource IDs and their audit outbox rows.

The first focused compile attempt found the PostgreSQL fixture's private JSON options were not shared with the SQL Server class. The SQL Server class now declares equivalent local web-default options. Both attempts stopped before touching the database; the corrected test passed. No production implementation, Party source, migrations, dependency versions, or API contracts changed.

## Verification

- **Focused command:** `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Audit_outbox_commits_with_business_change_and_rolls_back_with_it' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Focused result:** exit 0; 1 passed, 0 failed, 0 skipped.
- **Full suite command:** `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'`
- **Full suite result:** exit 0; **524 passed, 0 failed, 0 skipped**; 3 seconds reported by VSTest.
- **Providers:** PostgreSQL settings were read in-process from API `.env.development`, verified loopback, and database name replaced with approved disposable `SCRIPE_SHARED_SF_VENUE_TEST`; SQL Server used integrated LocalDB and exact scratch `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`. No connection values were printed or persisted.
- **Warnings:** Existing NU1902/NU1903 package advisory warnings for `System.Security.Cryptography.Pkcs` 9.0.11. No failures.
- **Database effects:** Existing migrations/Outbox initializer ran only on the two approved scratch databases; synthetic rows were cleaned. No Docker or Redis was used.

## Acceptance impact and limits

Venue's audit/outbox explicit transaction commit and rollback behavior now has current PostgreSQL and SQL Server runtime evidence. This does not prove Oracle behavior, process-crash recovery, concurrent audit delivery, or every module's interceptor registration. `VEN-01`, `SEC-02`, `DB-PG`, and `DB-SS` remain PARTIAL; strict owner DoD remains **2/37 (5%)**.
