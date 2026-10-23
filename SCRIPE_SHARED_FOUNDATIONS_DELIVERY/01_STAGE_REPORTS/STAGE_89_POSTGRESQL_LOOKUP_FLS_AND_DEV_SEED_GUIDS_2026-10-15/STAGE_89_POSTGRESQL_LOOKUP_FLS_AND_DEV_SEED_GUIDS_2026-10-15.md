# Stage 89 — PostgreSQL lookup FLS and development seed GUIDs

**Date:** 2026-10-15  
**Status:** PASS for the focused Identity/HRMS lookup security path; broader search/security gates remain partial.  
**DoD:** 2/37 (5%), unchanged.

## Verified defect and correction

A focused real-API PostgreSQL run initially failed before executing the test: API startup threw `TypeInitializationException` in `Core.Infrastructure.Architecture.DevSeedConstants` because eight deterministic GUID strings contained non-hex module labels (`hrms`, `work`, `meda`). `Identity.Infrastructure.Persistence.Seeding.RoleAndAdminSeeder` accesses those constants during startup, so the API test host could not start.

Replaced the malformed strings in `SCRIPE-Backend/src/Core/Core.Infrastructure/Architecture/DevSeedConstants.cs` with unique, well-formed deterministic GUIDs for three HRMS staff IDs, three WorkManagement IDs, and two media-folder IDs. The API host subsequently started and ran the PostgreSQL integration assertions. This is a seed-identity correction; no entity schema, external contract, or Party source/test/migration file changed.

## PostgreSQL FLS acceptance

Added `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_or_hrms` to `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs`. It creates generated synthetic Identity and HRMS rows in the approved API integration scratch database, then exercises the real HTTP endpoint, lookup registry, provider, and PostgreSQL-backed repositories:

- With email visible, each provider finds its own synthetic row by email; count is 1.
- With email restricted, each search returns no item and total count 0.
- By-ID resolution under email restriction remains available only as the provider's safe name-only projection; response bodies contain no email.
- With a projected name field restricted, by-ID resolution returns 404 and matches the same response for a generated missing ID.

This confirms the current provider behavior is intentional: email participates in search, so hidden email suppresses matching and counts; email is not part of either lookup DTO, so its restriction does not suppress a safe projection. No Party-owned provider or Party business rule was changed.

## Verification evidence

- **Command:** `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_or_hrms' --logger 'console;verbosity=minimal'`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Exit:** 0
- **Result:** 1 passed, 0 failed, 0 skipped; test duration 33 seconds.
- **Database:** `SCRIPE_SHARED_SF_API_TEST`, protected by `TestWebApplicationFactory` validation requiring loopback and the `SCRIPE_SHARED_SF_API_*_TEST` naming pattern. The test fixture resets generated rows before and after each test. Connection values and credentials were not recorded.
- **Runtime:** API integration test assembly targets `net10.0`; the API host started after the GUID correction. Existing NU1902/NU1903 package advisories were emitted during compilation.

Two intermediate runs exposed expectation mistakes in the new test (first assuming hidden email should block an email-free by-ID projection; then comparing that safe 200 to a missing-row 404). The production lookup behavior was consistent; the final assertions distinguish hidden search fields from hidden projected fields and pass.

The test host's standard module composition applies registered module schema migrations to this dedicated shared-foundations scratch database. Development-data seeding is opt-in and defaults off. No active Party database, Party source, Party tests, or Party migration files were changed; this test does not seed Party records.

## Architecture and remaining scope

The FLS assertions stay at the shared API integration boundary and use existing Identity/HRMS providers and `IEntityLookupRegistry`. Persistence remains with each owning module; the test uses no cross-module DbContext access beyond setup of the two explicit owning contexts. The change does not establish the full hidden-field matrix, all tenant/hierarchy scopes, other providers, disabled-module composition, or SQL Server/Oracle lookup behavior. `SRCH-04` remains PARTIAL and overall strict DoD remains 2/37 (5%).

## Next bounded action

Continue Stage 2 with one remaining provider-specific negative case from the acceptance ledger, preferring a protected field that currently participates in ranking or candidate selection and a real PostgreSQL result/count assertion. Keep Party policy and source outside this goal.


**Follow-up:** Stage 90 extended the acceptance test to Identity admins and renamed the combined test method. See 01_STAGE_REPORTS/STAGE_90_IDENTITY_ADMIN_LOOKUP_FLS_POSTGRESQL_2026-10-15/STAGE_90_IDENTITY_ADMIN_LOOKUP_FLS_POSTGRESQL_2026-10-15.md.


