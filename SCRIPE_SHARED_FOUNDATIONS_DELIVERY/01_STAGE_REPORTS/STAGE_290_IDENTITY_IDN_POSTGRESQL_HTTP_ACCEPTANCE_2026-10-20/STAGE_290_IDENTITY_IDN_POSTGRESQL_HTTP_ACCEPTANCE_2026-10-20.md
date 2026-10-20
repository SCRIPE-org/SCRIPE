# Stage 290 — Identity IDN lookup PostgreSQL HTTP acceptance

**State:** COMPLETE for the tested Identity User/Admin IDN alias path and FLS-negative queries.

## Actual stage scope

Extend the existing real HTTP API/PostgreSQL lookup acceptance fact so it verifies the Identity User and Admin adopters match Unicode email domains across the U-label/A-label boundary and preserve email-field FLS suppression.

## Files and real code changes

- `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs`
  - The synthetic Identity User and Admin records now use Unicode `bücher.test` email domains.
  - Added search requests using the equivalent ASCII IDNA `xn--bcher-kva.test` domain for each entity type and asserted exactly one authorized match.
  - Changed the existing email-restricted User and Admin searches to use the ASCII alias and asserted both count and result set remain empty.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` and `PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md` — corrected the Identity IDN status from compile-only to scoped PostgreSQL HTTP evidence and retained SQL Server/Oracle as unverified.
- No production code, Party-owned source, migrations, database history, or Party persistence was changed.

## Before → after behavior

Before this stage, the current API-level PostgreSQL HTTP fact tested IDN aliasing for HRMS, not Identity. After this stage, the composed API lookup registry, Identity providers/repositories, and PostgreSQL-backed Identity query path are exercised for A-label search against U-label stored email, including FLS suppression. The opposite IDN direction (U-label query against A-label stored values) already has Identity repository/provider runtime evidence on PostgreSQL and SQL Server LocalDB in Stage 268. This does not verify all normalizer profiles or all email forms.

## Security, architecture, and Party compatibility

The existing fixture applies migrations for Identity, Entitlements, Compliance, Marketplace, Plugins, CustomFields, HRMS, WorkManagement, and OrganizationCore. It does not call PartyKernel migration. The HTTP test uses its deterministic authentication/permission-cache seams while retaining the production lookup registry, query/provider code, tenant scope, and field security behavior. Testhost references/builds PartyKernel projects because the API solution composes them; no Party-owned file or schema migration was modified or applied by this test.

## PostgreSQL evidence

- **Database classification:** existing loopback scratch database `SCRIPE_SHARED_SF_API_STAGE285_20261020_TEST`, matched the API test guard (`SCRIPE_SHARED_SF_API_*_TEST`). The connection source was `src/Host/API/.env.development`; the test process changed only the database field to this scratch name. No raw connection value was output.
- **Provider/host preflight:** configuration provider resolved to PostgreSQL; host was verified as loopback; the scratch database override was exact; its configured port accepted a local TCP connection. The API test fixture parsed and rechecked the connection host/database name before opening it.
- **Server version:** PostgreSQL **18.6** was captured read-only on this exact database during Stage 285 earlier on 2026-10-20. It was not re-queried in this invocation.
- **Runtime test:** exact test `Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms` passed **1/1**, **0 failed / 0 skipped**, duration **33 seconds**, exit code **0**. Assertions include the added Identity U-label/A-label matches and FLS-hidden User/Admin searches, alongside existing tenant/hierarchy, HRMS IDN, and resolve checks.
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- **Command executed by the test process:**

  ```powershell
  dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore -p:NuGetAudit=false -m:1 --filter 'FullyQualifiedName~Search_and_resolve_do_not_disclose_fls_hidden_email_for_identity_admins_users_or_hrms' --logger 'console;verbosity=minimal'
  ```

  `SCRIPE_API_TEST_POSTGRESQL` was set only in the child process from the sanitized development configuration with the guarded scratch database override. The run compiled the changed API test and dependencies using stable SDK 10.0.400. Existing NU1900 vulnerability-feed timeout, EF1002 raw-SQL diagnostics, obsolete API, and migration naming warnings were emitted; there were no compile errors. The runner required approved local process/loopback IPC access because prior sandboxed VSTest invocations could not connect to testhost.

## Other providers

SQL Server LocalDB Identity IDN repository/provider acceptance passed **1/1** in Stage 268, using an A-label stored email and U-label query with Email-FLS suppression and migration rollback/reapply. Stage 290's reverse U-label-stored/A-label-query HTTP path is PostgreSQL-only. Oracle runtime remains **NOT_RUNTIME_VERIFIED**. This is scoped provider evidence, not cross-provider certification of the whole search foundation.

## Acceptance and remaining gaps

This adds scoped PostgreSQL evidence for the Identity User/Admin IDN alias path and the tested FLS-negative searches. It does not prove all shared search gates, provider parity, full-scale performance, phone matching, duplicate candidate discovery, or Party adoption. Party/Contacts remains owner-adoption pending. Historical strict DoD remains **2/37** and is not changed by this test.
