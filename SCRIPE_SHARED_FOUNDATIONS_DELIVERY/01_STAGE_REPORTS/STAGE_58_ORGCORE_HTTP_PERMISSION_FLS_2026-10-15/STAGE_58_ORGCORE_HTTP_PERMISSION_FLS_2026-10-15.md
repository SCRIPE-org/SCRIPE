# Stage 58 — OrganizationCore lookup permission and FLS over HTTP

**Date:** 2026-10-15  
**Status:** PASS for branch permission denial and field-restriction behavior through the PostgreSQL-backed API integration route. The full search acceptance gate remains partial.

## Behavior verified

The same integration test class exercises the registered `GET /api/v1/entity-lookup/organization.branch` endpoint using separate deterministic test principals:

- A principal missing `branches.view` receives HTTP 403.
- A principal with `branches.view` but `Branch.Name` restricted receives HTTP 200 with zero results and `TotalCount = 0`; the protected name is not used to match or count rows.
- By-ID resolution for the FLS-restricted branch returns HTTP 404, with the same response body as a missing branch.
- The allowed principal retains the Stage 57 own-tenant/hierarchy search and by-ID behavior.

The endpoint, lookup registry, production `DataScopeService`, production Identity `TenantHierarchyService`, OrganizationCore provider/repository, and PostgreSQL queries remain real. Authentication and the server-side permission cache are test seams. No Party rows are seeded and no Party migrations or contracts are changed.

## Verification

Command:

```powershell
dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE`. The connection was sourced privately from the backend development environment, overridden to the loopback-only `SCRIPE_SHARED_SF_API_TEST` scratch database, and validated before execution. No connection string or credential was printed.

Result: **1 passed, 0 failed, 0 skipped; exit code 0; 42 seconds.** This compiled the API integration project and executed the complete focused class (hierarchy search, by-ID scope/non-disclosure, permission denial, and FLS assertions). Existing `NU1902`/`NU1903` warnings for `System.Security.Cryptography.Pkcs` 9.0.11 were present; no package changes were made. PostgreSQL version was not independently queried in this run.

## Limits

This does not verify OrganizationCore team lookup over HTTP, all permission-scope variants, pagination under load, search query plans, production-scale performance, existing-row backfill, Identity/HRMS HTTP behavior, SQL Server/Oracle runtime behavior, or Party adoption. Strict DoD remains **2/37 (5%)**; no complete acceptance gate is promoted based on this focused class.

Read-only Git status/diff inspection of the nested backend repository remains unavailable: Git reports `fatal: cannot chdir to 'D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend': Permission denied`. No permission changes or alternate metadata access were attempted. The source-scope review shows changes only in the API integration test fixture/test; Git provenance and final backend worktree safety therefore remain unverified.
