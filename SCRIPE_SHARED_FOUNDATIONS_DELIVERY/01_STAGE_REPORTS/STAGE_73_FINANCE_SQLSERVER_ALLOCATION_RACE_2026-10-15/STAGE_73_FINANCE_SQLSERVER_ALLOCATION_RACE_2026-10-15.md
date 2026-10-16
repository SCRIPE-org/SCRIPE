# Stage 73 — Finance SQL Server allocation race

**Date:** 2026-10-15  
**State:** PASS for SQL Server payment/allocation replay races and the full Finance Release suite with PostgreSQL facts enabled.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Change

Added an opt-in SQL Server LocalDB acceptance fact to `FinanceSqlServerAcceptanceTests`. It applies the actual Finance SQL Server migrations, seeds synthetic payment and invoice rows, and executes the production `AllocatePaymentCommandHandler` with two independent contexts. Identical same-key allocations converge to one persisted allocation and one replay response. A second concurrent same-key race with different amounts yields one successful winner and one `OperationConflict`; persisted allocation, payment allocated total, and invoice paid total agree with the winner. Cleanup deletes only the generated tenant/payment/invoice fixture rows.

This is test-only provider coverage. No Finance production behavior, schema, Party code, API contracts, or packages changed.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE` on 2026-10-15. The SQL Server target was guarded as LocalDB with integrated security and exact database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. PostgreSQL facts used only the loopback disposable database `SCRIPE_SHARED_SF_API_TEST`; connection values were not printed.

| Check | Command | Result |
|---|---|---|
| Focused SQL Server acceptance | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~FinanceSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` | Exit 0; 2 passed, 0 failed, 0 skipped; 1 second. Payment and allocation facts both applied or checked migrations and ran SQL Server concurrency assertions. |
| Full Finance Release suite, PostgreSQL and SQL Server facts enabled | `dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 41 passed, 0 failed, 0 skipped; 3 seconds. |

Existing `System.Security.Cryptography.Pkcs` 9.0.11 moderate/high advisories remain reported by the build; no dependency was changed. The suite uses no Docker or Redis.

## Acceptance effect and limits

This strengthens `FIN-02` and `DB-SS` with actual SQL Server migration and same-key payment/allocation concurrency evidence. It does not cover refunds, all payment failure boundaries, every Finance mutation, Oracle, or universal transaction atomicity. Both acceptance IDs remain PARTIAL; strict DoD remains **2/37 (5%)**.
