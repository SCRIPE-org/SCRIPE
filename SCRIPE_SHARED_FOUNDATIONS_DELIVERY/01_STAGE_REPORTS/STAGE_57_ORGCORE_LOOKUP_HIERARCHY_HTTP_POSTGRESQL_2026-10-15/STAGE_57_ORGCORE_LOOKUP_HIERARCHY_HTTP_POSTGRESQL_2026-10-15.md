# Stage 57 — OrganizationCore hierarchy lookup over the real API route

**Date:** 2026-10-15  
**Status:** PASS for branch search over own-tenant and hierarchy scopes on the local PostgreSQL API test host. This does not close the Shared Foundations search gate.

## What this verifies

The new `OrganizationCoreLookupHierarchyHttpTests` integration test sends HTTP requests through `GET /api/v1/entity-lookup/organization.branch`. The request traverses the API authentication/authorization pipeline, `EntityLookupController`, the production `EntityLookupRegistry`, the production `DataScopeService`, the production Identity `TenantHierarchyService`, the OrganizationCore lookup provider, and its PostgreSQL-backed repository.

The test seeds a synthetic parent tenant, child tenant, sibling tenant, and branch records in the dedicated `SCRIPE_SHARED_SF_API_TEST` scratch database. An own-scope search returns only the parent branch and reports `TotalCount = 1`. A hierarchy-scope search returns the parent and child branches and reports `TotalCount = 2`; the sibling and platform-owned rows are absent. By-ID resolution returns the parent in own scope and the child in hierarchy scope; own-scope child, sibling, platform-owned, and missing IDs all return the same HTTP 404 response body. The tenant hierarchy and branch rows are persisted only for the test, then the API integration fixture resets its dedicated scratch database.

Authentication and the server-side permission cache are deterministic test seams. `DataScopeService`, `TenantHierarchyService`, the lookup controller/registry, OrganizationCore provider/repository, and database queries are production registrations. No Party data is seeded and no Party migration is run. The API test host binds composed module provider contexts to the same scratch connection so provider enumeration has valid options; the OrganizationCore routes do not select or query the Party lookup provider.

## Verified test-host defect and bounded correction

The initial focused HTTP run compiled but returned HTTP 500. Enabling development-only exception detail in this isolated test host identified missing `DbContextOptions<T>` registrations for PostgreSQL contexts belonging to Media, PartyKernel, Analytics, Venue, CatalogPricing, and Finance. The existing factory removed every generic EF options descriptor, including contexts it had not re-registered. The HTTP request composes registered lookup providers, so the incomplete test-host service graph prevented the endpoint test from running.

`TestWebApplicationFactory` now binds those six composed PostgreSQL contexts and their keyed `DatabaseOptions` to the approved API scratch database. It does not migrate or seed those module contexts. This change is confined to API integration-test composition; it does not alter production DI, Party source, Party migrations, or Party contracts. The test host uses Development only to ensure a future HTTP failure includes the exception message; the production error response remains unchanged.

## Verification

Command:

```powershell
dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE`.  
Database target: loopback PostgreSQL, database name overridden to `SCRIPE_SHARED_SF_API_TEST` after validating the host and exact scratch DB name from the development connection configuration. Credentials were not printed.  
Final result after adding by-ID scope assertions: **1 passed, 0 failed, 0 skipped; exit code 0; test duration 44 seconds.** The test project compiled in the same invocation. The search-only version also passed 1/1 in 48 seconds. Existing `NU1902`/`NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted; dependency versions were not changed. PostgreSQL version was not independently queried in this stage.

Two diagnostic executions failed before the assertions: the first HTTP run returned 500; the second exposed the missing test-host context options listed above. After the fixture correction, the search-only run passed; the final run passed again after adding the by-ID scope and indistinguishable-404 assertions. No build, test, migration, or seed was run against `SCRIPE_SHARED` or any Party database.

## Remaining limits

This test covers branch search and by-ID scope behavior only. It does not verify denied permission, FLS restrictions, team lookup over HTTP, high-volume pagination/performance, query plans, backfill against pre-existing records, SQL Server/Oracle runtime behavior, Identity/HRMS PostgreSQL lookup paths, or Party owner adoption. PostgreSQL remains the only provider with this runtime evidence.

The strict acceptance ledger remains **2/37 gates (5%)** because this focused result does not satisfy an entire acceptance gate. Search and overall Shared Foundations remain partial; enterprise readiness is not claimed.
