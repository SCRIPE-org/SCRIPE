# Stage 257 — Provider-neutral case-insensitive Identity search

**State:** Implemented and Release-compiled; test assertions are blocked by the current VSTest testhost startup failure.

## Finding and change

Identity `UserSearchSpec` and `AdminSearchSpec` lowercased only the incoming search term, then used `Contains` against the stored column value. That works accidentally on case-insensitive database collations but does not guarantee mixed-case matches on PostgreSQL, whose text comparison is case-sensitive by default. HRMS already lowercases both sides of its search predicate.

Both Identity specifications now lowercase the searched username, first/last name, and email columns before `Contains`. This keeps the query in LINQ/EF Core and uses the provider-translatable `LOWER` operation instead of provider-specific SQL. The specs are shared by lookup and existing Identity list/bulk-filter paths, so the correction is consistent wherever they are reused.

Regression facts were added to the Identity lookup repository test file for mixed-case User and Admin names/emails queried with lower-case search terms. These facts use the existing EF InMemory test context; they do not claim relational-provider behavior.

## Files

- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Specifications/UserSpecifications.cs` — case-normalizes all searchable User columns.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Specifications/AdminSpecifications.cs` — case-normalizes all searchable Admin columns.
- `SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityUserLookupHierarchyRepositoryTests.cs` — regression facts for User/Admin case-insensitive lookup search.

No public DTO, API, persistence schema, migration, or Party-owned file changed. No database was accessed. No commit was made.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. SDK: explicitly invoked .NET SDK **10.0.400**; project target remains `net10.0`.

| Command | Exit | Result |
|---|---:|---|
| `DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\Identity.Application.Tests\Identity.Application.Tests.csproj -c Release --no-restore -m:1 -nr:false -p:UseSharedCompilation=false --verbosity minimal` | 0 | Build succeeded, **0 errors, 26 warnings**. Existing NU1902/NU1903 package advisories and EF1002 warnings were emitted. |
| `DOTNET_CLI_TELEMETRY_OPTOUT=1 dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-restore --filter 'FullyQualifiedName~Lookup_search_matches_mixed_case_names_and_emails' --logger 'console;verbosity=normal' -m:1 -nr:false -p:UseSharedCompilation=false` | 1 | Test assembly compiled and one test file was discovered, but VSTest could not connect to testhost after 90 seconds; run aborted with no assertion results. Reported process was absent on a subsequent read-only process check. **This is not counted as a test pass or a code failure.** |

The Release build verifies the changed specifications and added tests compile. The actual assertions remain unverified until the local testhost handshake works. No PostgreSQL, SQL Server, or Oracle query was executed by this stage.

## Disposition

This closes the provider-neutral case-sensitivity defect in the existing Identity search specs at source/build level. It does not establish full Unicode case-folding, IDN equivalence for Identity email lookups, or real database semantics; those remain separate search acceptance work. Historical strict DoD remains **2/37**; no overall completion percentage is asserted.
