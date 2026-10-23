# Stage 25 — Finance Allocation Concurrency Replay

**State:** PARTIAL — a verified same-key allocation winner recovery defect is fixed and unit-tested. PostgreSQL runtime acceptance did not reach assertions.

**Actual stage scope:** Resolve same-key/same-payload Finance allocation requests that lose an entity concurrency race after a competing request commits; preserve conflict behavior when the payload differs.

**Decisions and ownership:** Finance retains ownership of allocation/payment/invoice persistence and semantic equality. No shared receipt framework, schema, migration, or Party source change was made.

| Measure | Result |
|---|---|
| Regression before fix | Failed as expected: committed same-key winner returned a concurrency failure instead of replay. |
| Finance command-handler tests after fix | **13 passed, 0 failed, 0 skipped** |
| PostgreSQL Finance acceptance | **NOT VERIFIED** — testhost connection timeout after 90 seconds; no assertions ran. |
| Overall DoD | **2/37 — 5%**, unchanged; no gate promoted. |

## Files and behavior

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs:452`: when an allocation save raises `DbUpdateConcurrencyException`, the handler now queries for the same normalized idempotency key. If the winner matches payment ID, invoice ID, and amount, it returns the stored allocation marked as replay. A mismatched winner returns the existing operation-conflict error; when no winner exists, the original concurrency-conflict result remains.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs:236`: a two-case theory verifies same-payload winner replay and changed-amount conflict on the concurrency-exception path.

This closes a gap where the database could correctly prevent a duplicate financial update while the losing request still reported a failure instead of recovering its committed result. It does not prove the real PostgreSQL race, cancellation behavior, transaction rollback, or tracker recovery.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --filter FullyQualifiedName~AllocatePayment_ConcurrentSameKeyWinnerIsReplayedAfterConcurrencyConflict --logger 'console;verbosity=minimal'
Exit 1; 1 test failed because the handler returned failure instead of replay. This was the pre-fix regression result.

dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore -c Debug --filter FullyQualifiedName~FinanceCommandHandlersTests --logger 'console;verbosity=minimal'
Exit 0; 13 passed, 0 failed, 0 skipped. Build emitted existing NU1902/NU1903 warnings for System.Security.Cryptography.Pkcs 9.0.11 and CS8602 at FinancePostgreSqlAcceptanceTests.cs:206.

dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj --no-restore --no-build -c Debug --filter FullyQualifiedName~FinancePostgreSqlAcceptanceTests --logger 'console;verbosity=minimal'
Exit 1; VSTest failed to connect to testhost after 90 seconds and aborted. No test assertion counts or PostgreSQL behavior are available. The testhost PID reported by VSTest was absent when checked afterward.
```

The PostgreSQL attempt used the API development configuration only in memory, verified its configured host resolved to loopback, and changed only the database name to the approved `SCRIPE_SHARED_SF_API_20261014_TEST`. The credential value was not printed. The testhost did not produce a result; this is not database acceptance. A first setup attempt used an unloaded Npgsql PowerShell type and exited before test execution; the corrected attempt used the built-in .NET connection-string builder.

The changed backend files remain in the existing nested checkout. `git diff --check` was blocked by the nested Git metadata access error (`D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend: Permission denied`); no Git metadata permissions were changed and no Git mutation was attempted.

## Acceptance status and next action

`FIN-02` and `IDEM-03` remain PARTIAL. The new tests prove the handler's same-key winner-resolution branch with mocked repositories; they do not substitute for Finance allocation PostgreSQL contention tests. Next, use an inspectable testhost lane for a real two-context allocation same-key/same-payload and changed-payload race on the approved scratch database. Preserve the testhost limitation if the environment still prevents it; do not claim PostgreSQL verification from unit results.
