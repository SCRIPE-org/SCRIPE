# Stage 191 — CatalogPricing full PostgreSQL-enabled test suite

**Date:** 2026-10-16 (UTC)  
**State:** Current CatalogPricing test project passes with its guarded PostgreSQL target; SQL Server-only tests were skipped.  
**Strict DoD:** 2/37 (5%); no whole acceptance gate closed.

## Verification

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, under .NET SDK 10.0.400, ran:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'
```

The process derived the PostgreSQL connection in memory from `src\Host\API\.env.development`, verified the configured host was loopback, replaced only the database name with `SCRIPE_SHARED_SF_CATALOG_TEST`, and supplied it through `SCRIPE_CATALOGPRICING_POSTGRESQL_TEST`. The tests independently guard this exact scratch target. No connection value or credentials were printed.

**Result:** exit 0; **124 passed, 0 failed, 2 skipped, 126 total**, duration 2 seconds. The two skipped test names were `CalculateQuote_persists_replays_and_resolves_same_and_changed_payload_races_on_localdb` and `CalculateQuote_scopes_same_idempotency_key_to_each_tenant_on_sql_server`; the SQL Server connection variable was not supplied in this run. The newly repaired PostgreSQL audit-retry test is included in the passing suite. No build was performed in this step; the changed test assembly had been freshly built in Stage 190 with 0 warnings and 0 errors.

## What this proves and what remains open

This is E2 suite evidence for the current CatalogPricing test project with PostgreSQL-specific fixtures enabled. It includes pure unit tests and PostgreSQL acceptance tests; the suite summary does not provide a separate per-provider assertion count. The focused audit retry path has separately reported E3 behavior in Stage 190 against the real local PostgreSQL scratch target. This does not establish CatalogPricing SQL Server or Oracle execution, full provider parity, or the broader SCRIPE idempotency/audit acceptance gates. A green test project must not be treated as proof that every CatalogPricing behavior was exercised against PostgreSQL.

No source, migrations, database schema definitions, or Party files were changed by this verification step. PostgreSQL scratch data cleanup is owned by each existing test fixture. Git metadata remains inaccessible, so repository-level provenance cannot be upgraded from this run.

## Next

Use existing guarded SQL Server scratch configuration to execute the two skipped SQL Server cases if it is available without creating, replacing, or attaching database files. Keep Oracle as not run until an approved isolated Oracle test target is available. Do not alter the acceptance count until complete gate evidence is collected.
