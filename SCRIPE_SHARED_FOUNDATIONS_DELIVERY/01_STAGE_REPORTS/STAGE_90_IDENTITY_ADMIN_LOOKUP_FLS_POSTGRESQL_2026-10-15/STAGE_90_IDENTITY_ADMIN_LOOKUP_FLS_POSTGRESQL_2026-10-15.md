# Stage 90 — Identity admin lookup FLS on PostgreSQL

**Date:** 2026-10-15  
**Status:** PASS for the selected Identity admin search and resolution cases.  
**DoD:** 2/37 (5%), unchanged.

## Change and verified behavior

Extended the existing guarded PostgreSQL API test `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms` in `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs` to include `identity.admin`. It creates one generated tenant-owned admin with a synthetic email in the approved API test scratch database, then runs the real controller, lookup registry, Identity admin provider, repository, and PostgreSQL query path.

Assertions establish that:

- An authorized email search returns exactly the synthetic admin and count 1.
- When email is FLS-restricted, search returns no rows and count 0 before a protected email can influence candidates or totals.
- By-ID lookup under email restriction returns the permitted username/name projection and never includes the synthetic email.
- When a projected name field is restricted, by-ID returns 404 with the same response body as a missing ID.

The same test continues to cover the parallel Identity user and HRMS staff paths. All three providers pass the same email-search and safe-resolution distinctions.

## Verification evidence

- **Command:** `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 1 passed, 0 failed, 0 skipped; duration 34 seconds.
- **Database:** exact `SCRIPE_SHARED_SF_API_TEST` scratch name; the fixture rejects non-loopback hosts or databases outside its approved `SCRIPE_SHARED_SF_API_*_TEST` pattern. No connection string or credential was written to output or reports.
- **Runtime:** API integration test assembly targets `net10.0`; this run uses PostgreSQL provider contexts and real persisted rows. Existing NU1902/NU1903 dependency advisories remain.

## Boundaries and remaining work

This is E3 evidence for selected Identity admin behavior on PostgreSQL, not complete FLS proof. `SRCH-04` remains PARTIAL: the full provider/field matrix, tenant/hierarchy variations, permission-denial scenarios across all providers, optional-module compositions, query-plan/performance behavior, and SQL Server/Oracle runtime execution remain open. Party-owned providers and policies are untouched.

Stage 89 separately records the API startup defect discovered by this host: malformed development-seed GUID literals prevented the Identity seeder from starting. Those eight constants have been corrected and the API now starts through this PostgreSQL integration path.

**Follow-up:** Stage 91 adds real tenant-admin own/foreign and platform-row checks for all three providers in this test. See `01_STAGE_REPORTS/STAGE_91_POSTGRESQL_LOOKUP_TENANT_ISOLATION_2026-10-15/STAGE_91_POSTGRESQL_LOOKUP_TENANT_ISOLATION_2026-10-15.md`.
