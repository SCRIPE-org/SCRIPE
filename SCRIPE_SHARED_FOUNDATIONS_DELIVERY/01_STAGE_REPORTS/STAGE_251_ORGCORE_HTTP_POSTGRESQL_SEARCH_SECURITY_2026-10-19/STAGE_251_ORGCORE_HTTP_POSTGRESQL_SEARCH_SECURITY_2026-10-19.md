# Stage 251 — OrganizationCore HTTP search, security, and backfill acceptance

**State:** COMPLETE for the three named PostgreSQL HTTP acceptance tests; broader search and cross-provider gates remain open.

**Actual scope:** Executed existing API integration facts against the approved scratch database. No production source changed in this stage.

**Behavior and security exercised:** The production lookup controller, registry, hierarchy resolver, OrganizationCore provider, and PostgreSQL repositories handled synthetic tenants and search records. Tests verified parent-only versus hierarchical results and counts, Arabic normalization with diacritics, Latin accent normalization, typo-tolerant matching, cross-tenant visibility boundaries, and FLS-hidden email search/resolve behavior for Identity admins/users and HRMS staff. The operator-gated backfill test verified unauthenticated and non-operator rejection, bounded one-row update, profile/token projection persistence, and idempotent repeat with zero additional updates. Authentication and the server-side permission cache are deterministic test seams; routing, authorization pipeline, scope, provider, and persistence paths are real.

**PostgreSQL evidence:** Exact database target validated in-process using Npgsql's native builder as loopback `SCRIPE_SHARED_SF_API_TEST`; VSTest 18.7.0, .NET 10.0.400, exit **0**, **3 passed / 0 failed / 0 skipped**. The first two tests completed in 1m 42s; the backfill test completed in 49s. Tests:

- `Search_endpoint_uses_real_hierarchy_scope_before_count_and_results`
- `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms`
- `Search_index_backfill_endpoint_requires_platform_operator_and_updates_bounded_legacy_batch`

The test code uses synthetic tenant/search data and Respawn resets the disposable test database. The API host initializes registered module contexts; its existing initialization may provision PartyKernel outbox schema in the scratch database. No Party source, migrations, business behavior, or active Party database were modified. PostgreSQL server version was not emitted in these runs.

**Command:** From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, VSTest 18.7.0 ran `dotnet exec C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll <API.IntegrationTests.dll> <TestCaseFilter:FullyQualifiedName~...> <Logger:console>`. The filters were the three method names listed above. `SCRIPE_API_TEST_POSTGRESQL` was set only in the process from development configuration using Npgsql's native builder, overriding host and database to the verified scratch target; no connection value was logged. One first backfill invocation used an invalid logger URI and failed before discovery; the corrected `/Logger:console` invocation passed.

**Other providers:** SQL Server and Oracle were not run for these HTTP scenarios. Existing provider evidence does not certify this endpoint/security/backfill matrix on those providers.

**Acceptance:** This strengthens PostgreSQL evidence for `SRCH-03/04`, `SEC-01/02/03`, `SEARCH-ADOPTER`, and the bounded manual backfill within OrganizationCore's search behavior. It does not close complete enterprise search, Party adoption, or the 37-gate ledger. Strict DoD remains **2/37**. See the Stage 248 source/test evidence for the broader OrganizationCore suite.
