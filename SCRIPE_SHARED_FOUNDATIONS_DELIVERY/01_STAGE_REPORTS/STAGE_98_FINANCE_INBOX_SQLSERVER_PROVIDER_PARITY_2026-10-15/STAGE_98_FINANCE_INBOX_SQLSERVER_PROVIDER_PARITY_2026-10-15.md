# Stage 98 — Finance Inbox receipt on SQL Server LocalDB

**State:** Implemented as guarded acceptance coverage; focused SQL Server fact and full two-provider Finance suite pass.

**Verified gap:** The Finance receipt path uses the existing Core `InboxMessages` table. In a standalone module test, Finance EF migrations intentionally exclude Core Outbox/Inbox tables; production multi-database startup provisions them through the existing `OutboxTableInitializer`. The first acceptance attempt omitted this production startup service and failed because `InboxMessages` did not exist. This did not establish a production migration defect; it showed the fixture did not mirror runtime provisioning.

**Change:** Added `FinanceSqlServerAcceptanceTests.MaterializeReceivable_RepeatedDeliveryCommitsOneInvoiceAndInboxReceipt`. The fixture runs the real `OutboxTableInitializer` for Finance's registered base context after Finance migrations, then delivers the same reservation snapshot twice in separate SQL Server contexts. It verifies one persisted invoice, one invoice line, one `(EventId, HandlerName)` receipt, and one snapshot read. Cleanup deletes only the generated event receipt and generated invoice rows.

**Architecture and scope:** The test reuses Finance's real `MaterializeReservationReceivableHandler`, `FinanceUnitOfWork`, repositories, the existing Core initializer, and Finance's existing SQL Server migrations. No production code, migration, schema snapshot, dependency, API contract, or Party source was changed. The test provisions only the approved scratch LocalDB database.

## Verification

The PostgreSQL connection was read from the API development configuration in process, checked as loopback, and redirected to the approved disposable `SCRIPE_SHARED_SF_API_TEST`. SQL Server used integrated LocalDB and exact database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_TEST`. Values were not printed or persisted.

| Command | Working directory | Result |
|---|---|---|
| Focused `dotnet test` filtered to `MaterializeReceivable_RepeatedDeliveryCommitsOneInvoiceAndInboxReceipt` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 1 passed, 0 failed, 0 skipped. |
| Full Finance Release suite with both provider opt-ins, `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 47 passed, 0 failed, 0 skipped. Includes current Finance PostgreSQL acceptance and SQL Server LocalDB acceptance facts. |

The initial filtered run exited 1 because the test cleanup queried `InboxMessages` before the fixture invoked the initializer. The fixture was corrected to invoke and verify the production startup initializer; the focused rerun and full suite then passed. This failure is retained as diagnostic evidence, not counted as a product-code failure.

## Limits and acceptance status

The Finance receipt behavior now has current runtime evidence on PostgreSQL and SQL Server LocalDB. The new SQL Server test covers sequential redelivery; concurrent receipt races and the Stage 95 failed-receiver scope-isolation regression remain PostgreSQL-only. Oracle Finance is still unverified. The broader `REL-01`, `DB-PG`, and `DB-SS` gates remain PARTIAL; no 37-gate DoD item changes to PASS. Overall DoD remains **2/37 (5%)**.

Docker and Redis were not used.
