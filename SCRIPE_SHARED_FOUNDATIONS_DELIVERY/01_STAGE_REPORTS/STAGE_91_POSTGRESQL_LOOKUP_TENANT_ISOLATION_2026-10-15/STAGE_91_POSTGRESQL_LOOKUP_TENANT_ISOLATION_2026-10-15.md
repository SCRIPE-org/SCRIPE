# Stage 91 — PostgreSQL lookup tenant isolation

**Date:** 2026-10-15  
**Status:** PASS for selected own, foreign-tenant, and platform-row lookup cases across Identity admins, Identity users, and HRMS staff.  
**DoD:** 2/37 (5%), unchanged.

## Verified behavior

Extended the existing real HTTP PostgreSQL test `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms` in `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs` with an authenticated tenant-admin scope. The generated test dataset contains own-tenant and foreign-tenant users, admins, and HRMS staff, plus a platform admin. All values are synthetic.

The actual API registry and provider/repository path verifies:

- Own-tenant Identity user/admin and HRMS staff rows contribute to their expected results/counts.
- Foreign-tenant Identity admin, Identity user, and HRMS staff rows contribute zero results and zero counts.
- Foreign-tenant by-ID resolution for all three types returns the same 404 response as a generated missing ID.
- Platform-admin email search as a tenant administrator returns zero results and zero count.
- The Stage 90 FLS assertions continue to pass in the same test: hidden email cannot drive search/count, email is absent from by-ID DTOs, and restricted projected names resolve like missing rows.

This is particularly relevant to Identity admin because its repository deliberately ignores global filters; this run verifies the effective tenant scope is still applied before count and paging through the real lookup path.

## Verification evidence

- **Command:** `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 1 passed, 0 failed, 0 skipped; duration 34 seconds.
- **Database:** `SCRIPE_SHARED_SF_API_TEST`, constrained by the test fixture to loopback and its approved scratch-name pattern. Connection strings and credentials were not recorded.
- **Runtime:** real API test host, PostgreSQL provider contexts, persisted generated rows; assembly targets `net10.0`. Existing NU1902/NU1903 advisories remain.

## Boundaries and remaining work

This is E3 for the specific PostgreSQL paths and generated tenant setup. It does not cover the complete permission-scope matrix, hierarchy rules for every provider, all protected fields, cache or rate-limit behavior, optional-module-disabled compositions, or SQL Server/Oracle runtime behavior. The Party module was not modified or used as a provider. `SRCH-04` remains PARTIAL and strict DoD stays **2/37 (5%)**.
