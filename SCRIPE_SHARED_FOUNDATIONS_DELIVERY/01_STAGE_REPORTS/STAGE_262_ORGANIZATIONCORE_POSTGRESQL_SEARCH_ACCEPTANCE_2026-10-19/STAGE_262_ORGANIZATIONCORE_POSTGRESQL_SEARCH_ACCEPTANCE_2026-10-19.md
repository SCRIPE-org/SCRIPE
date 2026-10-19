# Stage 262 — OrganizationCore PostgreSQL Search Acceptance

**Status:** PASS for the seven existing OrganizationCore PostgreSQL acceptance facts executed against the guarded scratch target. This is scoped runtime proof, not general enterprise-search or release certification.

## Execution

- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Command:** `C:\Program Files\dotnet\dotnet.exe exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests" --logger "console;verbosity=minimal" -m:1 -nr:false -p:UseSharedCompilation=false`
- **Exit code:** 0
- **Build:** Current Core and OrganizationCore project outputs and the test assembly compiled successfully during the command; no build errors were reported.
- **Tests:** 7 passed, 0 failed, 0 skipped; 37 seconds; `OrganizationCore.Application.Tests.dll`, `net10.0`.
- **Database:** Exact fixture-approved `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST` on loopback PostgreSQL. The connection was constructed in process from local development configuration with only the database name changed. No credentials were logged. The source fixture asserts loopback or explicit host allowlisting and exact database name.
- **PostgreSQL server version:** Not emitted by this test run; not claimed.

## Verified behavior

The executed class `OrganizationCorePostgreSqlAcceptanceTests` contains seven PostgreSQL facts. They cover OrganizationCore failed-save audit retry coalescing; branch search against PostgreSQL and transaction isolation; punctuation-only search treating SQL wildcard characters literally; capped page size and stable tie ordering; filtering lookup scope before count/pagination; typo-tolerant fuzzy lookup with tenant scope applied before candidate ranking/count; and use of the tenant-leading PostgreSQL candidate index.

This gives runtime evidence for the actual OrganizationCore adopter and selected search privacy/performance boundaries. It does not prove every Arabic/English normalization profile, phone/email matching, API-level PBAC/FLS for every consumer, production-scale latency, or Party-owned adoption. It does not certify SQL Server or Oracle.

## Scope and safety

The test target is the separate guarded scratch database `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`; the configured `SCRIPE_SHARED` development database was not targeted. No Party source, tests, migrations, active database, or business logic was modified. This stage changed only this report and the acceptance ledger.

## Remaining acceptance

- Capture database engine version and verify clean-from-zero schema creation through the approved CLI/application workflow.
- Execute remaining PostgreSQL acceptance suites for Venue, CatalogPricing, other search/API authorization consumers, and audit/outbox scenarios not covered here.
- Verify frontend production build; its previous failures remain as recorded in Stage 260.
- SQL Server and Oracle runtime certification remain separate and unverified.
- Historical strict DoD remains 2/37; this stage does not alter its gate count.
