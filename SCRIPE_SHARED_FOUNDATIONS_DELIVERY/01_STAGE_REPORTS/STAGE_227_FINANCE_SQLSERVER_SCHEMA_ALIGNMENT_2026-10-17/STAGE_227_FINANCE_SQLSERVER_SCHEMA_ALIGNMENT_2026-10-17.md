# Stage 227 — Finance SQL Server Schema Alignment

**Date:** 2026-10-17  
**Result:** Generated the previously authorized Finance SQL Server schema-alignment migration through the SCRIPE CLI. Runtime/provider acceptance is **BLOCKED** before test assertions by the VSTest testhost connection timeout.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Verified defect and change

The Finance SQL Server runtime model uses the `finance` schema, while the historical SQL Server migrations created Finance tables without a schema. Stage 220's retained test evidence records `Invalid object name 'finance.RecordedPayments'` when the runtime queried the model-owned table. The new migration `20261017031441_AlignFinanceSqlServerModuleSchema` was generated with `scripe db add-migration`; its `Up` ensures the `finance` schema and transfers seven Finance tables (`RecordedPayments`, `PaymentRefunds`, `PaymentReceipts`, `PaymentAllocations`, `CustomerInvoices`, `CustomerInvoiceLines`, and `CustomerInvoiceAdjustments`) into it. Its `Down` transfers those tables back to the default schema. The migration source was not hand-authored or edited.

The Finance SQL Server acceptance guard now names the new scratch catalog `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE227_TEST`. The previously used Stage 220 diagnostic database was not selected. The SQL Server connection was constructed in-process for LocalDB with integrated security; its value was not logged or persisted.

## Commands and verification

From `D:\01_PROJECTS\SCRIPE`:

```powershell
scripe db add-migration AlignFinanceSqlServerModuleSchema -m Finance -p SqlServer -e development
```

**Exit 0.** CLI reported `Build succeeded` and generated the SQL Server migration and designer file. The migration aligns the existing model and migration snapshot; generation does not prove application to a database.

The first test launch inherited no `SCRIPE_FINANCE_SQLSERVER_TEST` variable and stopped before invoking `dotnet test` or connecting to a database (**PowerShell exit 1**). A second launch used the accepted LocalDB/integrated-security fixture contract and a process-only connection to the new Stage 227 scratch catalog:

```powershell
dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~FinanceSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'
```

The test project compiled, but VSTest aborted with **exit 1** after it could not connect to the testhost within 90 seconds. **No tests or assertions ran.** VSTest reported its testhost process (PID 13180) still running at the abort; it was not terminated. Consequently, application of the migration, schema contents, row preservation, and Finance handler behavior on this provider remain **NOT_VERIFIED**. The process target was the dedicated new catalog, not the application development database.

The runner used SDK `11.0.100-rc.2.26504.105` and emitted `NETSDK1057` because it is a preview SDK. An earlier attempt failed before running the CLI because registry access for .NET telemetry was denied; the successful attempt set `DOTNET_CLI_TELEMETRY_OPTOUT=1`. The testhost timeout resembles the previously documented VSTest connection issue; it is not evidence of a database migration failure. No retry was made under unchanged runner conditions.

## Limits and next gate

This stage fixes the migration source/snapshot mismatch in code, but SQL Server acceptance is still blocked. The exact next verification is a bounded rerun of the existing `FinanceSqlServerAcceptanceTests` against the fresh Stage 227 LocalDB target after the testhost startup limitation is resolved; it must demonstrate successful migration application and the relevant Finance acceptance assertions. Do not use the altered Stage 220 database as a clean baseline. No PostgreSQL source or Party-owned source was changed in this stage. No strict DoD gate is promoted.
