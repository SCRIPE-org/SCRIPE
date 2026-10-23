# Stage 310 — OrganizationCore PostgreSQL HTTP regression after candidate-recall fix

**Date:** 2026-10-20  
**Scope:** Runtime verification only; no production-code, migration-source, or Party-owned source changes.

## Result

The current API integration class passed **4/4, 0 failed, 0 skipped**, exit code **0**, duration **2 minutes 17 seconds**. This reruns the real HTTP/PostgreSQL coverage after Stage 307 changed OrganizationCore fuzzy candidate selection.

The class covers the bounded-result HTTP signal, hierarchy/tenant-scoped lookup, field-safe lookup and resolve behavior, and the existing operator backfill path. It validates the integrated API-to-module persistence path for these cases; it does not certify all search inputs, production-scale backlog performance, all tenants/permissions, or all provider implementations.

## Environment and execution

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- Runtime: stable .NET SDK `10.0.400`, test target `net10.0`.
- Database: previously verified disposable loopback scratch `SCRIPE_SHARED_SF_API_STAGE302_34346644_TEST`; harness requires the approved `SCRIPE_SHARED_SF_API_*_TEST` prefix/suffix.
- The test-only connection was derived in process from `Database__ConnectionString` in the API's `.env.development`, checked to be loopback with source DB `SCRIPE_SHARED`, then rewritten to the approved scratch name and assigned to `SCRIPE_API_TEST_POSTGRESQL`. The connection value was not printed or persisted.
- PostgreSQL server version was not emitted by this invocation.
- Test host uses the application integration infrastructure for migrations/startup; tests clean their synthetic fixture data. The scratch remains a test target.

Command:

```powershell
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests" --logger "console;verbosity=minimal" -p:NuGetAudit=false
```

## Limits

This verifies OrganizationCore's current HTTP query path against PostgreSQL after the Stage 307 candidate-recall correction. The 5,001-row all-pending fallback still scanned 5,000 non-matching pending rows (12.4 ms in that fixture); production backlog-scale rows-read and latency remain unverified, and the approved operator backfill remains required. Party has not adopted these APIs or algorithms; Party-specific query/FLS policy, schema, index, migrations, and owner acceptance remain pending. SQL Server and Oracle runtime coverage was not part of this execution.

