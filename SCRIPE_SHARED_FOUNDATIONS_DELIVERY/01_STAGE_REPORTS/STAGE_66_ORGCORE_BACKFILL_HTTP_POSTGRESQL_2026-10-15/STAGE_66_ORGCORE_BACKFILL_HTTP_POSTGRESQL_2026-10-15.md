# Stage 66 — OrganizationCore backfill HTTP acceptance

**State:** COMPLETE for the bounded, authenticated one-row API flow. Persistent bulk execution and operations monitoring remain unverified.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Scope and behavior

Added an API integration test for the existing OrganizationCore maintenance endpoint `POST /api/v1/Branches/search-index/backfill?batchSize=1`. The test uses the normal API integration host and PostgreSQL scratch database. It creates one synthetic branch, marks only that fixture as a legacy row through EF Core `ExecuteUpdate`, removes its old candidate terms, and then verifies:

- anonymous access returns 401;
- an authenticated non-platform administrator receives 403;
- a platform operator receives 200 and updates exactly one row;
- the normalized key and candidate terms are persisted at the current profile version;
- a repeated bounded batch returns zero, showing the row is no longer eligible.

The test host's normal startup migrated and seeded its isolated API scratch database. Test cleanup uses the existing Respawn fixture. No production data or Party source was used or modified. The only code change in this stage is test coverage and its test-authentication seam; no production implementation or schema changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE`. The development connection setting was read privately, checked for loopback, and overridden in-process to the already approved `SCRIPE_SHARED_SF_API_TEST` target. No connection string was emitted.

| Check | Command | Result |
|---|---|---|
| Focused backfill API test | `dotnet test SCRIPE-Backend\tests\Api.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Search_index_backfill_endpoint_requires_platform_operator_and_updates_bounded_legacy_batch' --logger 'console;verbosity=minimal'` | Exit 0; 1 passed, 0 failed, 0 skipped; PostgreSQL-backed API host. |
| Complete OrganizationCore lookup HTTP class | `dotnet test SCRIPE-Backend\tests\Api.IntegrationTests\API.IntegrationTests.csproj --no-build --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'` | Exit 0; 2 passed, 0 failed, 0 skipped; 1m 7s. Existing hierarchy, FLS and permission case remained green with the new role seam. |

The test was refined after initial failures. First, the test POST omitted required replay-protection headers and received 400 before reaching the handler; the request now uses the test host's bearer-auth path and required timestamp/nonce. Next, tenant query filters caused the fixture's simulated legacy update to affect zero rows; setup and verification now explicitly bypass filters for that one synthetic branch and its terms. These were test-harness defects, not production behavior defects. The final focused test and complete class both pass.

Build output still reports pre-existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11. Dependencies were not changed in this stage.

## Limits and acceptance status

This is E3 evidence for one bounded HTTP invocation and a repeat that returns zero on PostgreSQL. It does not prove an entire production database has been backfilled, restart/resume behavior over multiple batches, operational telemetry, or SQL Server/Oracle execution. The existing handler caps batches at 500, and the endpoint has no new automatic seed-time invocation.

`SRCH-06` remains PARTIAL: operator authentication, bounded persistence, and repeat behavior now have API/PostgreSQL proof, while larger historical datasets, other providers, broad search relevance, and Party adoption remain open. Strict DoD remains 2/37 (5%).
