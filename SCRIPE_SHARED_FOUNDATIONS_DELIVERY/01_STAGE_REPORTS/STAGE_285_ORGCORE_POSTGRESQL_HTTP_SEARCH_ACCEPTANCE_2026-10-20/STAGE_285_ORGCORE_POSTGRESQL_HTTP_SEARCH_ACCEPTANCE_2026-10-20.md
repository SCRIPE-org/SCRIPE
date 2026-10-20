# STAGE 285 — OrganizationCore PostgreSQL HTTP Search Acceptance

**State:** COMPLETE for the three focused OrganizationCore HTTP acceptance cases only.

**Actual stage scope:** Verify real API search, tenant-scope/count behavior, FLS suppression, multilingual/fuzzy branch lookup, and bounded branch-search backfill on the authorized loopback PostgreSQL scratch database.

**Decisions and ownership:** The production authorization flow was not changed. The deterministic `LookupPermissionCache` test double was corrected to honor both asynchronous permission-cache reads used by the HTTP authorization handler and synchronous cache-hit reads used by `CurrentUserService` during lookup/role checks.

**Files and real code changes:**

- `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs` — added consistent `TryGetCachedPermissions`, `TryGetCachedRoles`, and `TryGetCachedIsSystemProtectedAdmin` implementations to the test-only permission cache. Before: HTTP permission authorization could grant a permission from `GetPermissionsAsync`, while downstream `CurrentUserService.HasPermission` and `IsSuperAdmin` saw no cached value and denied the same principal. After: synchronous and asynchronous reads return the same deterministic test identity state.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` — records initial failure, runner limitation, and final evidence.

**Production adopter / module impact:** Exercises the existing OrganizationCore branch lookup provider through the API's entity lookup registry. No production module code, Party-owned code, migration, or API contract changed.

**Security, architecture and Party compatibility:** The passing tests exercise authorization and tenant/FLS behavior through the composed API. The only source edit is test infrastructure. No Party-owned source or database was accessed.

**PostgreSQL evidence:** Dedicated local loopback scratch database `SCRIPE_SHARED_SF_API_STAGE285_20261020_TEST`; the API test host applied the module migrations. The configured host was validated in-process as loopback; the connection value was not logged. PostgreSQL server version **18.6** was captured afterward from this exact database using a read-only session (`default_transaction_read_only=on`). The selected HTTP tests passed against the real API and PostgreSQL-backed module repositories.

| Test case | Relevant behavior asserted | Result |
|---|---|---|
| `Search_endpoint_uses_real_hierarchy_scope_before_count_and_results` | Branch searches include exact, Arabic-normalized and typo-tolerant matches; tenant and hierarchy scope is applied before count/results; results are deterministic for the fixture. | PASS |
| `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms` | Entity lookup and resolve respect each target resource's permission and suppress rows/counts when a required searchable/display field is FLS-restricted across Identity, HRMS and Admin targets. | PASS |
| `Search_index_backfill_endpoint_requires_platform_operator_and_updates_bounded_legacy_batch` | Unauthenticated/member callers are denied; platform operator updates a bounded legacy batch and writes the current normalized projection/terms. | PASS |

**Build and test evidence:** The API IntegrationTests Release dependency graph compiled the changed test file and launched the test run. Build emitted existing preview-SDK, NU1900 vulnerability-feed timeout, obsolete API, and EF1002 warnings. Focused test execution used stable .NET SDK 10.0.400, no restore/build, and elevated process/loopback IPC after sandboxed VSTest attempts repeatedly failed to connect to `testhost.exe`.

```powershell
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Search_index_backfill_endpoint_requires_platform_operator_and_updates_bounded_legacy_batch' --logger 'console;verbosity=minimal' -m:1
# Exit 0 — Passed 1, Failed 0, Skipped 0; duration 31 s

dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~Search_endpoint_uses_real_hierarchy_scope_before_count_and_results|FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms' --logger 'console;verbosity=minimal' -m:1
# Exit 0 — Passed 2, Failed 0, Skipped 0; duration 1 m 4 s
```

The three tests were run across two invocations. Sandboxed attempts with 120/300/600-second VSTest host-connect timeouts aborted before assertions; the equivalent focused tests completed when process/loopback IPC was allowed. No failed post-correction assertion remains in this scope.

**Other provider status:** SQL Server and Oracle not exercised in this stage. No cross-provider certification is implied.

**Known problems and unverified claims:** This does not establish the full search acceptance matrix: query-plan/performance bounds, candidate-count inference for every resource, contact phone/email matching, duplicate candidate discovery, and Party adoption remain outside this stage. PostgreSQL server version was not captured here. No full solution build or broad test suite was run.

**Acceptance IDs closed / still open:** Provides real HTTP/PostgreSQL evidence for the OrganizationCore search adopter and the covered tenant/FLS/backfill scenarios. Other `SRCH-*`, `SEARCH-*`, `SEC-*`, `DB-*`, and Party adoption gates remain open unless separately evidenced in the existing ledger.

**Next stage dependencies and concrete owner actions:** Continue the finite goal with the next highest-priority unverified PostgreSQL correctness slice. Do not repeat these three successful tests unless relevant source changes.
