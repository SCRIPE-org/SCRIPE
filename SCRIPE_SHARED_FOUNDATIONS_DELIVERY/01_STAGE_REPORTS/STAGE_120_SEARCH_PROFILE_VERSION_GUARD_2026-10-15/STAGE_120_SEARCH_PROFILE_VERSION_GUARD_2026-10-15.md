# STAGE 120 — Fail closed on mixed search normalization profiles

**State:** COMPLETE for the shared matcher profile guard; broader multilingual/fuzzy-search acceptance remains PARTIAL.  
**Actual stage scope:** Require `MultilingualSearchMatcher.TryMatch` inputs to use the same supported normalization profile.  
**Decisions and ownership:** Core owns the pure normalization/scoring contract. OrganizationCore remains the real non-Party fuzzy-search adopter. No Party source, tests, migrations, database, or policies were changed.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchMatcher.cs:25,31` — rejects differing profile versions and versions other than the supported legacy/current profiles before scoring. The XML contract now documents this behavior.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs:80` — regression covers legacy profile 1 `ى` vs current profile 2 `ي`, which previously matched after profile-specific folding, and rejects a manually constructed unsupported profile.

**Before → after behavior:** Before the change, a profile-1 query that folded `ى` to `ي` could be compared as an exact match against a profile-2 candidate. After the change, mixed and unknown profile inputs return `false` with the default match result. The current OrganizationCore path normalizes both query and candidate with the current profile, so its accepted behavior is unchanged.

**Production adopter / module impact:** The guard protects the shared matcher consumed by OrganizationCore branch fuzzy lookup. A source search found no PartyKernel call to this matcher; Party remains unmodified. This does not implement Party Contacts search or duplicate-candidate discovery.

**Security, architecture and Party compatibility:** Pure deterministic comparison change; no dependency, DI, endpoint, persistence, migration, or public DTO change. Tenant and authorization predicates remain the module provider's responsibility and are unchanged.

**PostgreSQL evidence:** The current focused OrganizationCore PostgreSQL acceptance attempt targeted the approved disposable `SCRIPE_SHARED_SF_ORGCORE_TEST`, using the locally resolved development host through loopback. VSTest reported that it could not connect to the test host within 90 seconds, then aborted with exit 1; no test counts were produced. This stage therefore adds **no PostgreSQL pass**. Existing Stage 117 dual-provider evidence remains historical/current-source evidence for branch search, not proof that the Stage 120 run executed.

**Other provider status:** SQL Server LocalDB and Oracle acceptance were not run for this pure matching guard. Existing OrganizationCore SQL Server evidence remains Stage 117; Oracle remains unverified.

**Build and test evidence:**

- Regression before the code fix: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --filter FullyQualifiedName~MultilingualSearchMatcherTests --logger 'console;verbosity=minimal'`; exit 1, **1 failed, 10 passed, 0 skipped**. The new assertion failed because mixed profiles returned `true`.
- After the fix: same focused command with `--no-restore`; exit 0, **11 passed, 0 failed, 0 skipped**.
- Current Core application suite: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'`; exit 0, **334 passed, 0 failed, 0 skipped**.
- OrganizationCore compile: `dotnet build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --verbosity:minimal`; exit 0, **0 errors, 6 warnings** (existing Pkcs advisories).
- Current backend Release solution build: `dotnet build SCRIPE-Backend.slnx -c Release --no-restore --verbosity:minimal`; exit 0, **0 errors, 25 warnings**, elapsed 3m17s. Warnings include existing Pkcs advisories, a Finance test nullable warning, and lowercase generated migration class-name warnings.
- OrganizationCore tests excluding the SQL Server acceptance class: `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --filter 'FullyQualifiedName!~OrganizationCoreSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'`; exit 0, **277 passed, 0 failed, 7 skipped**. The skips are six PostgreSQL facts and one Oracle fact because provider variables were not set for this run. An unfiltered no-provider invocation first failed the SQL Server fact because its required LocalDB variable was unset; it is not counted as a product regression.
- PostgreSQL acceptance command: `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --filter FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests --logger 'console;verbosity=minimal'`; VSTest aborted after its 90-second test-host connection timeout, exit 1, **no test counts**.

**Known problems and unverified claims:** The profile guard is verified at E2. This stage does not provide a new E3 PostgreSQL run because of the test-host startup failure. Broad bilingual relevance, contact-field search adoption, and Party integration remain incomplete. Existing package vulnerability advisories are outside this slice and remain unresolved.

**Acceptance IDs closed / still open:** No top-level DoD gate closed. `SRCH-01` and `SRCH-06` remain PARTIAL; current-profile real PostgreSQL branch-search evidence is recorded in prior stages. Party contact search and duplicate-candidate discovery are not implemented by this change.

**Next stage dependencies and concrete owner actions:** Continue the mandatory Stage 3 search scope with a justified real non-Party candidate/ranking use case and its authorization/performance tests. Do not claim contact search or Party adoption based on this guard.
