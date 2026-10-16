# STAGE 51 — OrganizationCore Lookup Field-Level Security

**State:** PARTIAL

**Actual stage scope:** Corrected field-level access in the OrganizationCore branch and team lookup providers and verified the behavior through focused provider tests, the real PostgreSQL acceptance path, and the API composition test suite.

**Decisions and ownership:** `branches.view` and `teams.view` remain the registry permission gates. The existing Core `IRestrictedFieldsResolver` supplies field restrictions keyed to owning resources `branches` and `teams`. Both providers enforce restrictions before candidate queries, counts, or by-ID labels. No new abstraction or FLS policy was added.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationBranchLookupProvider.cs`: injects `IRestrictedFieldsResolver`; restricted `Name` or `IsActive` fails closed before repository access; restricted `TimeZone` is omitted from both search and resolve projections.
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationTeamLookupProvider.cs`: injects the same resolver; restricted `Name` or `IsActive` fails closed before repository access.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Services/OrganizationBranchLookupProviderTests.cs` and `OrganizationTeamLookupProviderTests.cs`: verify restricted fields do not invoke candidate or by-ID repository reads and that TimeZone masking preserves authorized branch-name lookup.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`: tests real branch and team rows through `EntityLookupRegistry` with `Name` restricted; counts/items are empty and by-ID results match the missing-record response.
- `SCRIPE-Backend/tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs`: updates the provider construction fixture for the new existing Core resolver dependency; no Party implementation was changed.

**Before → after behavior:** Before, the shared endpoint applied controller resource `entitylookup` for its generic response filter while OrganizationCore field restrictions were stored under `branches` and `teams`. Both providers projected names based only on their `.view` permission. Now the owner providers check their own resource restrictions before searching or resolving. Restricted names cannot influence candidates, count, rank or labels. A restricted branch TimeZone is not returned. Responses do not disclose whether the denial came from FLS or absent data.

**Production adopter / module impact:** OrganizationCore branch and team lookups are the adopters. Other modules keep their own provider field policies. Party source, tests, migrations, UI, and database were not touched; Party lookup remains fail-closed where its providers have not opted into Core safety contracts.

**Security, architecture and Party compatibility:** Reuses Core's existing abstraction and the module's own repository. No cross-module persistence access, schema change, global middleware change, or public DTO change. `branches.view` still authorizes entry; field restrictions are now an additional owning-module boundary. The API controller's full HTTP behavior was not exercised by these tests.

**PostgreSQL evidence:** Local PostgreSQL 18.6, dedicated `SCRIPE_SHARED_SF_ORGCORE_TEST`. The test validates the configured source is loopback `SCRIPE_SHARED`, then redirects the process-scoped test connection to the dedicated test database without printing connection data. The test applies owner migrations and rolls back its transaction.

**Other provider status:** SQL Server and Oracle NOT_RUN for this change. No provider-specific SQL was introduced.

**Build and test evidence:**

| Command | Result |
|---|---|
| `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore --filter 'FullyQualifiedName~OrganizationBranchLookupProviderTests|FullyQualifiedName~OrganizationTeamLookupProviderTests' --logger "console;verbosity=minimal" -m:1` | 56 passed, 0 failed, 0 skipped. |
| `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal" -m:1` | 280 passed, 0 failed, 0 skipped, including PostgreSQL acceptance. |
| `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --no-restore --filter FullyQualifiedName~EntityExistenceRegistryCompletenessTests --logger "console;verbosity=minimal" -m:1` | 7 passed, 0 failed, 0 skipped. |

The relevant projects compiled. Existing NU1902/NU1903 warnings for `System.Security.Cryptography.Pkcs` 9.0.11 appeared during compilation; no dependency changes were made.

**Known problems and unverified claims:** This closes the OrganizationCore branch/team FLS cases only. Identity, HRMS, Party and other provider FLS/aggregate side channels need their own tests. Full authenticated HTTP middleware behavior, broader role/policy combinations, and all search-count/rank inference paths remain unverified. No PostgreSQL files or raw logs were generated as artifacts.

**Acceptance IDs closed / still open:** OrganizationCore branch/team negative FLS acceptance improved under `SRCH-04`; that cross-provider gate remains PARTIAL. `SRCH-03/06`, `PARTY-01`, and overall `2/37 (5%)` remain unchanged.

**Next stage dependencies and concrete owner actions:** Continue the next highest-risk executable acceptance slice: verify provider-wide FLS/count/rank behavior and actual API host dispatch without editing Party. Party owner adoption remains a separate handoff.
