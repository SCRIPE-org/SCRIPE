# STAGE 175 — HRMS IDN Email Search Adoption

**State:** PARTIAL — implementation, focused unit tests, and the registered HTTP/PostgreSQL acceptance fact passed. Broader acceptance and provider coverage remain open.

**Actual stage scope:** Add a real, non-Party consumer of the shared contact email normalization profile. HRMS staff lookup now recognizes a full email whose internationalized domain is entered in either Unicode or IDNA ASCII form, while preserving existing name and substring search behavior.

**Decisions and ownership:** HRMS remains the owner of staff search and its repository/query. Core owns only the versioned, conservative email search-key helper. The helper does not establish identity or mailbox ownership. No Party source, migration, or business policy was changed by this slice.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/ContactSearchNormalizer.cs` — derives the lower-case IDNA ASCII domain and its Unicode display/search alias while preserving the local part; `NormalizedSearchEmail` exposes both query forms.
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsStaffLookupProvider.cs` — after the existing field-visibility check, derives at most two aliases only for a valid full email and passes them to the tenant-scoped staff lookup repository.
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Interfaces/IStaffMemberRepository.cs` and `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs` — carry optional email aliases through the lookup-only repository path; the existing tenant predicate remains applied before search, count, and paging.
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Domain/Specifications/StaffMemberSearchSpec.cs` — retains legacy name/email substring matching and adds bounded exact predicates for supplied aliases.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/ContactSearchNormalizerTests.cs` — covers the Unicode/ASCII IDNA pair and a non-equivalent IDNA edge case.
- `SCRIPE-Backend/tests/Hrms.Application.Tests/Services/HrmsStaffLookupProviderTests.cs` — checks the aliases reach the repository lookup call.
- `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs` — extends the existing registered HTTP/FLS/tenant test with Unicode staff data, ASCII-domain lookup, a foreign-tenant duplicate, and the restricted-email variant.

**Before → after behavior:** Before, HRMS lookup searched the stored email with its existing case-insensitive substring predicate, so a Unicode email domain and its IDNA ASCII spelling did not match each other. After, a syntactically supported full email query may match either exact domain representation. Local-part identity rules, stored values, projection, paging, and legacy substring behavior are unchanged. The added aliases are not used for writes, uniqueness, deduplication, or authorization.

**Production adopter / module impact:** HRMS staff picker is the live non-Party adopter. Repository filtering still scopes tenant rows before count/page; the provider fails closed when email participates in a restricted search field. The API projection does not return staff email. This does not establish a Party adopter or general contact-phone search.

**Security, architecture and Party compatibility:** The ownership direction is Core helper → HRMS Application use; persistence remains in HRMS Infrastructure through the HRMS repository contract. The aliases are derived only after the HRMS FLS guard. The integration test source asserts foreign-tenant exclusion and email-restricted non-disclosure. Those assertions were not executed in this stage. No Party source changes were included. Root Git status remains unavailable because Git reported permission denied while traversing the `SCRIPE-Backend` submodule metadata; provenance beyond the current file-level inspection remains subject to that limitation.

**PostgreSQL evidence:** PASS for this bounded behavior. The API integration fixture used a process-only connection derived from `SCRIPE-Backend/src/Host/API/.env.development`; only the database name was replaced in memory with `SCRIPE_SHARED_SF_API_TEST`. The configured source database was untouched, no connection string or credential was printed, and the fixture's loopback/scratch-name validation remained enabled. Its setup applied the fixture-owned migrations to the scratch target; the test then seeded synthetic tenant/staff rows and completed the registered HTTP lookup assertions. The runner did not emit the PostgreSQL server version, so it is **not recorded for this run**.

**Other provider status:** SQL Server: NOT_RUN for this feature. Oracle: NOT_RUN. The repository uses EF expressions; this is not provider-compatibility evidence.

**Build and test evidence:**

| Check | Command / working directory | Result |
|---|---|---|
| Core normalizer unit tests | `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~ContactSearchNormalizerTests"` from `SCRIPE-Backend` | PASS, 23/23; exit 0 (recorded in the current execution session before the API attempt). |
| HRMS provider unit tests | `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~HrmsStaffLookupProviderTests"` from `SCRIPE-Backend` | PASS, 23/23; exit 0 after correcting a test expression compile error. |
| Registered HTTP/PostgreSQL test | `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --filter "FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms"` from `SCRIPE-Backend` | PASS, exit 0; 1 passed, 0 failed, 0 skipped; 4m24s reported test duration. One sandboxed launch failed before discovery due registry access; the owner-authorized elevated run succeeded. |

The single passing API fact includes the following real PostgreSQL/HTTP assertions: Unicode staff email is found; its IDNA ASCII-domain equivalent returns exactly the expected tenant row and count despite an identical email in another tenant; an email-restricted caller receives zero rows and zero count for both spellings. This is one integration test fact, not a claim that the complete search/privacy matrix passed. No full suite or solution-wide production build was run for this stage.

**Known problems and unverified claims:** SQL Server and Oracle runtime translation are unverified. PostgreSQL version was not emitted by this test. This adds no indexed normalized column; existing `ToLower().Contains()` behavior may still scan and was intentionally not broadened into a new search engine here. The submodule metadata permission failure limits Git provenance verification.

**Acceptance IDs closed / still open:** The bounded HRMS email IDNA/adopter slice has E3 PostgreSQL evidence, but `SEARCH-CONTACT` and `SEARCH-ADOPTER` remain PARTIAL because the broader acceptance scope is not covered. `SRCH-03`, `SEC-01`, `SEC-02`, `DB-PG`, `DB-SS`, and `DB-OR` remain as previously recorded. Strict DoD stays **2/37 (5%)**.

**Next stage dependencies and concrete owner actions:** Continue with the remaining justified independent acceptance work. For this slice, no owner action is needed. Do not weaken the fixture guard or point tests at the configured development database.
