# Stage 267 — Identity lookup regression and PostgreSQL acceptance

**State:** COMPLETE for the bounded Identity email-search slice; provider-runtime evidence is PostgreSQL-only.

**Actual stage scope:** Execute the previously unverified Identity User/Admin email-normalization regressions and verify that both registered providers translate and return correct results on the real PostgreSQL provider.

**Decisions and ownership:** No migration reset was performed. Existing histories remain intact because no verified defect justified a wholesale reset. The first test-project build exposed a missing method-closing brace and [Fact] attribute in an existing GetMyMenuQueryHandlerTests.cs test. That narrow test-boundary repair preserved the existing test bodies and enabled project compilation; it changed no production behavior.

**Files and behavior:**
- SCRIPE-Backend/tests/Identity.Application.Tests/GetMyMenuQueryHandlerTests.cs — restores the missing test method boundary and test discovery attribute.
- SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityLookupPostgreSqlAcceptanceTests.cs — new guarded acceptance fact. It applies Identity migrations through PostgreSqlIdentityDbContext, creates a synthetic tenant plus User/Admin rows with ASCII IDNA email domains, calls the real IdentityUserLookupProvider and IdentityAdminLookupProvider with a Unicode-domain query, asserts exact one-row results/counts, verifies Email FLS suppresses search results/counts while allowed non-email labels remain resolvable, and deletes the synthetic rows through EF in a finally block.

**Before → after:** The shared normalizer and Identity provider alias path had only repository-context assertions; actual Npgsql translation was unverified. The new test verifies the end-to-end provider-to-owning-repository query on PostgreSQL, including both User and Admin. The first database attempt failed before search assertions because the synthetic Admin lacked its required Tenant FK; the fixture was corrected to insert the Tenant through the Identity EF context. A later test assertion incorrectly expected an Email restriction to block by-ID resolution even though Email is not projected; it was corrected to assert empty email-search results/counts and permitted non-email labels. The final test passed.

**Security, architecture and Party compatibility:** The test uses only the Identity-owned context/repositories and synthetic values. The connection was derived in-process from the configured PostgreSQL connection, then changed to the explicitly approved loopback scratch database SCRIPE_SHARED_SF_API_TEST. The shared development database SCRIPE_SHARED was not targeted. No Party source, database, migration, or business policy was changed. The Email restriction is exercised through the Identity provider contract; the real PBAC registry/HTTP path is not invoked here. This does not claim complete PBAC/FLS HTTP behavior; the separate OrganizationCore and HRMS HTTP acceptance evidence is scoped to their own paths.

**PostgreSQL evidence:** Application configuration source was SCRIPE-Backend/src/Host/API/.env.development. Sanitized facts: provider PostgreSql; configured host localhost; the configured database was not used. The guarded test target was loopback PostgreSQL 18.6, database SCRIPE_SHARED_SF_API_TEST. The test applied Identity migrations using EF. No connection string or credential was emitted.

Command, working directory SCRIPE-Backend:

    $env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
    dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~IdentityLookupPostgreSqlAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=detailed'

Result: exit 0; **1 passed, 0 failed, 0 skipped**. Captured test output confirmed Provider=Npgsql.EntityFrameworkCore.PostgreSQL, ServerVersion=18.6, and database SCRIPE_SHARED_SF_API_TEST.

The repository-context suite also passes 5/5, exit 0. Existing Identity User/Admin provider policy suites additionally pass 58/58 with no database configured:

    dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~IdentityUserLookupHierarchyRepositoryTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'

**Build and warnings:** The focused PostgreSQL and repository-context commands built Identity.Application.Tests in Release on stable SDK 10.0.400 targeting net10.0. The existing provider-policy suite ran the same built assembly with --no-build and passed 58/58. Existing NU1902/NU1903 cryptography-package advisories and EF1002 warnings in GuardianTriggerSeeder remain. The initial compile failure was CS1513 at GetMyMenuQueryHandlerTests.cs:190; after its narrow repair the focused tests compiled and passed.

**Other providers:** SQL Server and Oracle were not run for this exact Identity lookup behavior. Provider unit suite command, working directory SCRIPE-Backend:

    dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~IdentityUserLookupProviderTests|FullyQualifiedName~IdentityAdminLookupProviderTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'

Exit 0; 58 passed, 0 failed, 0 skipped.

**Acceptance status:** Identity User/Admin Unicode-to-ASCII IDNA email search and Email-restricted result/count suppression now have PostgreSQL runtime evidence in this bounded provider path. By-ID resolution continues to return only permitted name/username projections when Email alone is restricted. Arabic name ranking, phone lookup adoption, full API PBAC/FLS negative cases for Identity, SQL Server/Oracle lookup translation, Party adoption, and enterprise-wide search completion remain open. Historical strict DoD remains **2/37**.