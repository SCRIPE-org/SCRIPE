# STAGE 157 — Identity PostgreSQL audit retry rerun

**State:** COMPLETE for the focused Identity failed-save retry fact. The earlier Stage 153 run remains a historical testhost failure; this run supersedes its NOT_RUN runtime status for this one fact.

## Scope

Reran the existing test-only fact `IdentityPostgreSqlAuditAcceptanceTests.Failed_save_retry_coalesces_audit_snapshot_in_identity_context` in `SCRIPE-Backend/tests/Identity.Application.Tests/Persistence/IdentityPostgreSqlAuditAcceptanceTests.cs`. The test uses the production `PostgreSqlIdentityDbContext` and audit interceptors, injects one pre-write failure, retries a changed snapshot in the same context, and asserts a single durable audit outbox event with the original EventId and latest snapshot. No source code changed in this stage; no Party source or database was involved.

## Verification

Command:

```powershell
dotnet test SCRIPE-Backend/tests/Identity.Application.Tests/Identity.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~IdentityPostgreSqlAuditAcceptanceTests.Failed_save_retry_coalesces_audit_snapshot_in_identity_context' --logger 'console;verbosity=minimal'
```

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: Windows, stable .NET SDK 10.0.400 pinned with temporary `global.json` outside the repository. Test ran outside the restricted sandbox, where prior VSTest testhost IPC failures had occurred.
- Database: the development PostgreSQL connection configuration was loaded without printing or persisting its values; only its database name was replaced in process with the test's guarded scratch target `SCRIPE_SHARED_SF_API_TEST`. The test applies Identity migrations and cleans its synthetic GUID-scoped rows.
- Result: **exit 0; 1 passed, 0 failed, 0 skipped; 6 seconds**. The test compiled the changed project and dependencies successfully.
- Build emitted existing package advisory warnings for `System.Security.Cryptography.Pkcs` and `System.Security.Cryptography.Xml`, plus existing `CS8619` in `IdentityDevDataSeeder.cs:821`; there were no errors.
- PostgreSQL 18.6 was observed independently in Stage 151; this focused test output did not print the server version.
- Evidence grade: **E3**, limited to Identity context failed-save retry and its asserted persisted audit event.

## Interpretation and remaining limits

This resolves the earlier testhost-only blocker for this focused fact and confirms the approved failed-save retry-coalescing behavior in Identity against PostgreSQL. It does not establish the same behavior for every audited module context, unknown commit recovery, all outbox/inbox delivery paths, Oracle, Party runtime, or overall audit consistency. `SEC-02`, `IDEM-05`, and provider gates remain **PARTIAL**; strict DoD remains **2/37 (5%)**.
