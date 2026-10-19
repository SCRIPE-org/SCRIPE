# Stage 244 — Finance amount precision and replay consistency

**State:** PARTIAL — implementation, compilation, and focused handler tests are complete; PostgreSQL provider runtime for this precision change is not executed.

**Actual stage scope:** Prevent accepted payment, allocation, refund, and invoice-line values from being silently rounded or overflowing Finance's existing `DECIMAL/NUMERIC(18,4)` persistence columns, which can corrupt totals or make exact idempotency payload comparisons disagree with the persisted winner.

**Decisions and ownership:** Finance Application owns amount validation and replay semantics. The supported numeric range/scale comes from existing Finance EF mappings; no schema or rounding policy was changed.

**Files and real code changes:**

- `src/Modules/Finance/Finance.Application/Commands/FinanceCommandHandlers.cs`: `FinanceHandlerSupport.FitsFinanceDecimalStorage` checks range and exact representation at scale 4. Payment, allocation, and refund validate before financial reads. Invoice lines validate persisted inputs, derived gross/line totals, and invoice aggregate totals before writes.
- `src/Modules/Finance/Finance.Application/Resources/en.json` and `ar.json`: localized storage-precision validation message.
- `tests/Finance.Application.Tests/Commands/FinanceCommandHandlersTests.cs`: focused rejection tests for payment, allocation, and refund values with more than four meaningful fractional digits; assert no financial repository read occurs. Invoice tests cover excess input scale and a derived total with more precision than storage permits.

**Before → after behavior:** Previously, a caller could submit a value that a provider persists rounded to scale 4, while replay compares the original request amount exactly with the persisted row and returns a conflict. Invoice line products and aggregate totals could also be rounded by the provider. Inputs outside the existing storage range could fail later during persistence. These handlers now reject values that cannot be represented exactly before financial writes; payment, allocation, and refund reject before repository reads.

**Production adopter / module impact:** Finance's existing payment, allocation, and refund handlers only. No cross-module contracts changed.

**Security, architecture and Party compatibility:** Finance remains the owner of its rules and persistence. No Party source, Party semantics, or shared Core contracts changed.

**PostgreSQL evidence:** **NOT_RUN for this change.** No PostgreSQL runtime assertions are claimed. Earlier PostgreSQL acceptance reports remain historical evidence for their tested source state.

**Other provider status:** SQL Server and Oracle runtime **NOT_RUN for this change**. All use the existing provider-neutral `(18,4)` EF mapping.

**Build and test evidence:**

- Finance Application Release build: exit **0**, 0 warnings, 0 errors.
- Finance Application.Tests Release build: exit **0**, 0 warnings, 0 errors. This confirms test compilation, not test execution.
- Focused Finance handler tests were executed with direct VSTest 18.7.0 against the already-built Release test assembly: `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\vstest.console.dll' 'D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Finance.Application.Tests\bin\Release\net10.0\Finance.Application.Tests.dll' '/TestCaseFilter:FullyQualifiedName~FinanceCommandHandlersTests' '/Logger:console;verbosity=minimal'`. Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; execution date: 2026-10-18; exit **0**; **30 passed, 0 failed, 0 skipped**; duration 222 ms. This is unit-test evidence (E2), not provider runtime evidence. The testhost handshake issue was resolved for this process boundary; the earlier failed attempts remain historical failures, not current test results.

**Known problems and unverified claims:** The focused handler assertions executed and passed. Rejecting values that previously could be rounded is an intentional input-validation tightening based on the existing storage mapping; no schema or rounding policy changed. PostgreSQL provider runtime acceptance for this slice and Finance replay/concurrency final-state acceptance are still required.

**Acceptance IDs closed / still open:** `FIN-01/02` remain **PARTIAL/NOT_VERIFIED**; this source fix addresses representability but does not close runtime concurrency, rollback, cancellation, or PostgreSQL gates. No original 37-gate status is promoted.

**Next stage dependencies and concrete owner actions:** Verify same-key replay and concurrent winner behavior on the fixture-guarded PostgreSQL acceptance target. Do not infer PostgreSQL precision behavior from unit tests.
