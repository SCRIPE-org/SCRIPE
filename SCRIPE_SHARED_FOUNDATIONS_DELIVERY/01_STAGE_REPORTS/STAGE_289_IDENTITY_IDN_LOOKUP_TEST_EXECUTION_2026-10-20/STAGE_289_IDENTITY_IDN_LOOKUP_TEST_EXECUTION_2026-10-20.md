# Stage 289 — Identity IDN lookup fact execution

**Outcome:** The focused Identity Unicode/ASCII email-domain lookup fact passes against EF Core InMemory. This particular fact is unit-level only. Separate real Identity repository/provider IDN acceptance on PostgreSQL and SQL Server LocalDB is recorded in Stage 268; Stage 290 adds the reverse alias direction and HTTP/FLS path on PostgreSQL.

## Evidence

- Test: `Identity_user_and_admin_lookup_match_unicode_and_ascii_email_domains`
- Source: `SCRIPE-Backend/tests/Identity.Application.Tests/EntityLookup/IdentityUserLookupHierarchyRepositoryTests.cs:125`
- Fixture: `SCRIPE-Backend/tests/Identity.Application.Tests/TestSupport/IdentityTestDbContextFactory.cs:33` uses `Microsoft.EntityFrameworkCore.InMemory` with a SQL Server-derived context. It does not exercise SQL Server or PostgreSQL provider behavior.
- Stable-SDK command, from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

  ```powershell
  dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/Identity.Application.Tests/Identity.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Identity_user_and_admin_lookup_match_unicode_and_ascii_email_domains" --logger "console;verbosity=minimal"
  ```

- Stable run result: exit code **0**, **1 passed / 0 failed / 0 skipped**, duration 1 second, on .NET SDK **10.0.400** with the existing Release `net10.0` test assembly.
- Attempts and environment: the initial plain `dotnet test ... --no-restore` invocation selected .NET SDK **11.0.100-rc.2.26504.105**, emitted preview-SDK `NETSDK1057`, NU1900 vulnerability-feed timeout, and existing EF1002 warnings, then passed 1/1. A stable-SDK `--no-build` rerun inside the sandbox failed before assertions when VSTest did not connect to testhost within 90 seconds; the reported process was absent on subsequent read-only inspection. Repeating the exact stable-SDK command with local process/IPC access passed 1/1. No project target or installed SDK was changed.

The assertion verifies that both User and Admin repository queries match the stored ASCII IDNA domain when given the equivalent Unicode-domain email. Its fixture and single invocation prove repository predicate behavior only. It does not itself establish relational query translation, database behavior, concurrency, or provider compatibility; separate provider facts are cited above.

## Scope and safety

No application source, tests, migrations, database, Party-owned files, or Git state were changed. Only delivery Markdown was updated. No database was contacted. No broad suite was repeated.

## Remaining evidence gap

This fact alone is E2 unit-test evidence. Identity IDN repository behavior has separate PostgreSQL and SQL Server LocalDB E3 evidence in Stage 268, and the API PostgreSQL HTTP direction is recorded in Stage 290. Oracle remains unverified. The historical strict DoD remains **2/37**; this fact does not promote a gate.
