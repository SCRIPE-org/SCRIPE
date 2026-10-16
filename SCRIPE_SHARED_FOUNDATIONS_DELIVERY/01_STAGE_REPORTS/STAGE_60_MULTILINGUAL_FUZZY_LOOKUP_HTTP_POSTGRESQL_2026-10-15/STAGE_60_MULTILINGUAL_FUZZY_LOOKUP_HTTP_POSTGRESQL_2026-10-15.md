# Stage 60 — Multilingual and fuzzy lookup through HTTP on PostgreSQL

**Date:** 2026-10-15  
**State:** COMPLETE for the bounded OrganizationCore branch API behavior exercised below; broad search acceptance remains partial.

## Actual stage scope

The existing API integration test now seeds two additional parent-tenant branches and saves them through the production `OrganizationCoreDbContext` behavior. That context normalizes each name, records the current search profile, and maintains its candidate-term rows in the same save operation. The test then searches over the real `organization.branch` lookup HTTP route.

- Arabic/Latin normalization: stored `إِدارة القاهرة Café <unique>` is found by `ادارة القاهرة cafe <unique>`.
- Typo-tolerant English matching: stored `Cairo Sports Branch <unique>` is found by `Cairp Sports Branch <unique>`.
- Each query returns only its intended row and reports count 1, so the result/count behavior is checked after the actual PostgreSQL candidate query and shared matcher execute.

The route uses the production lookup registry, OrganizationCore provider/repository, versioned normalizer, candidate index, and matcher. The test's authentication and permission cache remain deterministic seams. Stages 57–59 in the same test class cover branch/team scope, by-ID, permission denial, and branch FLS behavior.

## Files and behavior

- `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs`: adds two synthetic branch cases and Arabic variant/Latin diacritic plus one-typo HTTP search assertions.
- `SCRIPE-Backend/tests/API.IntegrationTests/TestWebApplicationFactory.cs`: supplies the integration host's OrganizationCore PostgreSQL context and provider composition required by the route. Search indexes are produced by the existing OrganizationCore context on `SaveChangesAsync`; no separate index-writing implementation was introduced.

The scratch data is seeded in `SCRIPE_SHARED_SF_API_TEST` and reset by the API test fixture. No production/shared database, Party database, Party data, Party migration, or Party source is used.

## Verification

```powershell
dotnet test SCRIPE-Backend\tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests' --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE`. Before execution, the connection configuration was read privately, its database name was overridden to `SCRIPE_SHARED_SF_API_TEST`, and loopback plus exact scratch database name were validated. Credentials and connection string were not printed.

Result: **1 passed, 0 failed, 0 skipped; exit code 0; test duration 44 seconds.** This compiled the API integration project and ran the full focused class. Existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted; no dependency versions were changed. PostgreSQL server version was not independently queried during this stage.

## Other providers and remaining limits

This is E3 PostgreSQL behavior for this OrganizationCore API route only. SQL Server and Oracle runtime behavior, representative tenant-size plans/latency, precision/recall corpus, broader Arabic dialect coverage, version migration over a populated tenant, contact phone/email production adoption, other module routes, and Party-owned search remain unverified or open. The source contains provider-specific migrations for OrganizationCore, but they are not runtime evidence.

The strict acceptance ratio remains **2/37 (5%)**: this test strengthens several partial search gates but does not satisfy any entire platform gate. Enterprise readiness is not claimed.

Nested backend Git status/diff remains inaccessible with `Permission denied` at `D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend`. No permission changes or alternate metadata access were attempted. Direct source-scope review identifies only the API integration test and its factory for this stage; Git provenance remains unverified.
