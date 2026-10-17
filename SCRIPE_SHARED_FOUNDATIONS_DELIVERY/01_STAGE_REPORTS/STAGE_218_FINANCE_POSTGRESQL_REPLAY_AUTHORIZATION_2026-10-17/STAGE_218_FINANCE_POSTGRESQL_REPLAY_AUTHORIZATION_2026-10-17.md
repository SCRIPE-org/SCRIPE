# STAGE 218 — Finance PostgreSQL current-authority replay acceptance

**State:** COMPLETE for the tested payment replay authorization path and Finance PostgreSQL class regression.  
**Actual stage scope:** Prove that a previously committed payment cannot be returned by same-key replay after the caller loses `finance.payments.create`; correct a failing PostgreSQL test fixture discovered by the broader class run.

## Decisions and ownership

The existing Finance handler and module-owned PostgreSQL database remain authoritative. This stage adds no production code and does not change the Finance contract, permission policy, Party source, migrations, or shared Core. Testing used the existing disposable loopback scratch database `SCRIPE_SHARED_SF_API_TEST`; the configured development database `SCRIPE_SHARED` was not targeted.

## Files and behavior

`SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` adds `RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult`. The test records one synthetic payment with the normal Finance permission, then submits the identical operation/key using an authenticated user in the same tenant without that permission. It asserts the replay fails with `ErrorCodes.Forbidden` and verifies that exactly one payment with the original amount remains. Cleanup removes only the row identified by the generated tenant/key.

The PostgreSQL class also contained an existing legacy outbox-schema test that created tables in a random schema through `search_path`, while its context model retained the Finance schema. That assumption failed during the full class run. The fixture now uses a private test-only `LegacySchemaFinanceDbContext` with an explicit `DatabaseOptions.Modules["Finance"].Schema` override, giving EF's model cache a separate concrete context type for that isolated schema. The legacy table migration fact then passed both alone and as part of the complete provider class. This does not change production model caching or module schema configuration.

## Security, architecture and Party compatibility

The Finance handler checks current tenant/permission before looking up the idempotency key; the real PostgreSQL test verifies the externally relevant denial while the committed payment remains unchanged. It does not prove the full feature/quota/FLS/ownership matrix. Test-only schema configuration uses the Finance-owned context and tables. Party was not loaded or modified.

## PostgreSQL evidence

- Server version: **PostgreSQL 18.6**, emitted by the focused acceptance test.
- Database classification: disposable loopback test database `SCRIPE_SHARED_SF_API_TEST`; the source development database was left untouched.
- Focused command: `dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --filter 'FullyQualifiedName~RecordPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=detailed' --disable-build-servers -m:1` — **exit 0, 1 passed, 0 failed, 0 skipped; 2.7779 seconds**.
- Full PostgreSQL acceptance class: `dotnet test <Finance.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal' --disable-build-servers -m:1` — **exit 0, 13 passed, 0 failed, 0 skipped; 3 seconds**. This included the newly added replay authorization fact and the corrected unique-schema outbox fixture.
- Build: `dotnet build <Finance.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 -v:minimal` — **exit 0, 0 warnings, 0 errors; 2.14 seconds**, .NET SDK 10.0.400.
- The full `Finance.Application.Tests` project also passes with the PostgreSQL acceptance facts enabled: **47 passed, 0 failed, 6 skipped**, exit 0, 3 seconds. All six skipped facts are the SQL Server LocalDB facts because no SQL Server connection variable was configured for that invocation. The earlier full-class run before the fixture correction was **12 passed / 1 failed**. Its only failure was the legacy-schema test reading the wrong schema due EF model reuse. The corrected fixture was then verified individually (**1/1**) and the full PostgreSQL class passed (**13/13**).

All commands ran from temporary system-TEMP directories pinned to .NET SDK 10.0.400 because the workspace default selects preview SDK 11 and its CLI initialization is denied a Windows registry read. Temporary pin directories were removed after each invocation. Connection values were derived in process and never printed or persisted.

## Other providers

SQL Server and Oracle were **NOT_RUN for this Finance authorization fact**. Existing Finance payment/provider coverage remains selected and partial; this PostgreSQL test does not establish cross-provider equivalence.

## Known problems and acceptance status

`IDEM-06` remains **PARTIAL**: this verifies current permission on payment replay, while tenant/record scope, FLS, feature/quota and broader operation-by-provider cases remain open. `IDEM-07` remains blocked on the existing provenance/external-consumer evidence limitation. `FIN-01`/`FIN-02` retain their prior bounded statuses. Strict original DoD remains **2/37 (5%)**; no top-level gate closes from this fact alone. No Party changes occurred.

## Next stage dependency

Continue with the next directly evidenced open integrity or security item in the original acceptance matrix. Keep provider-specific runtime states separate; do not infer Oracle or SQL Server from this PostgreSQL result.

