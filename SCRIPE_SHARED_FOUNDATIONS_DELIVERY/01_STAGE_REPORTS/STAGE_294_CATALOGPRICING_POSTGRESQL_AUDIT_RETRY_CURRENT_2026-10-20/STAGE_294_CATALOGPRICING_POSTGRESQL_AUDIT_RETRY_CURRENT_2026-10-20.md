# Stage 294 — CatalogPricing PostgreSQL audit retry on current shared Core

**State:** COMPLETE for the existing CatalogPricing failed-save retry/audit-outbox fact.

## Behavior verified

The fact runs a CatalogPricing save that fails once, retries with the same DbContext, and verifies the retry's final snapshot is present in exactly one durable entity-change audit outbox event. The failed attempt's snapshot is absent. The test uses the production `AuditableEntityInterceptor`, transaction interceptor and `OutboxTableInitializer` registered with only the owning PostgreSQL CatalogPricing context. It cleans synthetic rows afterward.

## Ownership and safety

CatalogPricing owns its entity state and module context; shared audit/outbox infrastructure is invoked through that owning context. The test guard requires exact database `SCRIPE_SHARED_SF_CATALOG_TEST` on loopback. The runner read `Database__Provider` and the connection value in-process from `src/Host/API/.env.development`, verified PostgreSQL and a loopback host, and replaced only the database name. No credentials or connection strings were emitted; `SCRIPE_SHARED` was not contacted. This is a test fixture path, not a Party consumer. No Party source or migration changed.

## Verification

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK **10.0.400**, target `net10.0`.
- Command:

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/CatalogPricing.Application.Tests/CatalogPricing.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~Failed_save_retry_coalesces_audit_snapshot_in_catalogpricing_context' --logger 'console;verbosity=minimal'
  ```

- Result: exit **0**, **1 passed / 0 failed / 0 skipped**, duration **1 second**.
- PostgreSQL **18.6** was captured read-only on the same loopback PostgreSQL service in Stage 288; it was not re-queried for this CatalogPricing database invocation.
- Current Core, CatalogPricing and test project dependencies rebuilt successfully. Existing NU1900 vulnerability-feed timeout warnings were emitted; no compiler errors.
- No production source, test source, migration, Party-owned file, or Git state changed. This is one focused fact, not a full CatalogPricing suite rerun.

## Limits

This is E3 evidence for this CatalogPricing failed-save retry and module-scoped outbox path only. It does not prove CatalogPricing quote idempotency, broader outbox delivery, SQL Server/Oracle, other modules, or the full acceptance matrix. Historical strict DoD remains **2/37**.
