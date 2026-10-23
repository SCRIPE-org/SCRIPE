# Stage 59 — OrganizationCore team lookup over HTTP on PostgreSQL

**Date:** 2026-10-15  
**Status:** PASS for team search and hierarchy/by-ID scope behavior through the real API integration host. This is selected provider evidence, not complete shared-search acceptance.

## Behavior verified

The focused API integration class now seeds synthetic Department and Team rows through the OrganizationCore EF context, linked to the parent, child, sibling, and platform-owned branches created for the same test. It calls the real entity-lookup HTTP routes for `organization.team`:

- Own-scope search returns the parent tenant's team only and reports count 1.
- Hierarchy-scope search returns the parent and child teams and reports count 2; sibling and platform teams are not included.
- A child-team by-ID lookup succeeds in hierarchy scope.

Together, Stages 57–59 exercise both OrganizationCore lookup providers (branch and team) through the real API, registry, production data-scope service, production tenant hierarchy resolver, owning module repositories, and PostgreSQL. Deterministic authentication and permission-cache implementations are the only relevant test seams. Party lookup, source, schema, and test data are not used.

## Verification

```powershell
dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE`. Target: validated loopback PostgreSQL scratch database `SCRIPE_SHARED_SF_API_TEST`, selected by overriding only the database name from the backend development connection configuration. Credentials were not printed.

Result: **1 passed, 0 failed, 0 skipped; exit code 0; 39 seconds.** This was a compiled run of the complete class and includes the Stage 57 branch own/hierarchy search and by-ID assertions plus Stage 58 permission-denial and FLS assertions. `NU1902`/`NU1903` warnings for the existing `System.Security.Cryptography.Pkcs` 9.0.11 dependency were emitted; no dependency changes were made. PostgreSQL version was not queried in this run.

## Limits and safety

This does not prove SQL Server or Oracle execution, other module consumers, Party adoption, existing-record backfill, query plans/performance, full pagination behavior, cross-tenant counts under every permission scope, or production user-authentication integration. Overall strict DoD remains **2/37 (5%)**; no complete gate is promoted.

Nested backend Git status and diff remain unavailable because the nested Git directory resolves to `D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend` and returns `Permission denied`. No permission workaround was attempted. The implementation work in this stage is confined to the API integration-test fixture and test file by direct source inspection; final Git provenance is unverified.
