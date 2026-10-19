# Stage 272 — Venue guest cancellation idempotency payload binding

**State:** COMPLETE for the focused application-layer slice; PostgreSQL transaction acceptance remains open.

**Actual stage scope:** Prevent a guest cancellation idempotency key from replaying a successful response when the same key is reused with a different effective cancellation reason.

**Decisions and ownership:** The behavior remains in Venue's application handler and its existing module-owned idempotency record. No shared Core abstraction, migration, or schema change was added. Guest access and reservation are loaded and validated before a receipt is replayed; the receipt remains scoped by the ambient tenant and operation name.

**Files and real code changes:**
- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/GuestExperienceCommandHandlers.cs` — `CancelGuestReservationCommandHandler` now hashes a versioned canonical payload (tenant, reservation, normalized reason) and stores the fingerprint with the successful response in a versioned receipt envelope. A same-key replay with a changed reason returns `OperationConflict`; trimming equivalent whitespace retains replay behavior.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/GuestExperienceCommandHandlerTests.cs` — adds two replay cases: equivalent normalized reason replays; changed reason conflicts. Both assert the replay path does not enter the mutation transaction.

**Before → after behavior:** Previously, the stored response could be replayed for the same tenant/operation/key and reservation without checking whether the reason changed. Now, a replay only succeeds when the request fingerprint matches the stored receipt.

**Production adopter / module impact:** Venue guest cancellation only. No Party-owned code or business semantics changed. No database migration is required.

**Security, architecture and Party compatibility:** Current guest access validity and reservation tenant/deletion checks still precede replay. Data remains owned by Venue. The fingerprint is an equality guard, not an identity key. No Party paths were modified.

**PostgreSQL evidence:** No PostgreSQL test ran in this stage. The provider-gated Venue PostgreSQL acceptance tests remained skipped; this report makes no database or transaction-integrity claim.

**Other provider status:** SQL Server and Oracle runtime tests were skipped/unavailable in the full test-project run. This unit-level change is provider-neutral, but no runtime certification is claimed.

**Build and test evidence:**
- Release build, working directory `SCRIPE-Backend`: `dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --verbosity quiet -m:1 /nr:false -p:UseSharedCompilation=false` — exit 0, 0 errors, 124 warnings (run after the source change; test execution used the resulting assembly).
- Focused tests, same working directory: `dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --configuration Release --no-build --filter 'FullyQualifiedName~CancelGuestReservation_ReplayRequiresSameEffectivePayload' --logger 'console;verbosity=normal' -m:1` — exit 0, 2 passed, 0 failed.
- Full Venue Application test project: `dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --configuration Release --no-build --logger 'console;verbosity=minimal' -m:1` — exit 0, 577 passed, 0 failed, 27 skipped, 604 total. All 27 skips were provider acceptance facts (PostgreSQL and SQL Server); no provider-backed assertions ran.
- Both test commands ran outside the restricted sandbox after earlier sandboxed attempts failed before test discovery with a VSTest testhost connection timeout. Runtime reported by VSTest: .NET 10.0.13; SDK: 10.0.400.

**Known problems and unverified claims:** The focused test seeds a previously persisted receipt and verifies replay comparison; it does not itself exercise first-request receipt persistence. Existing transaction behavior is not re-proven here. PostgreSQL Venue acceptance, cancellation atomicity, and concurrent first-use behavior remain unverified in this run. Backend Git metadata access is still denied in this environment, so the backend commit/status cannot be independently read or committed here.

**Acceptance IDs closed / still open:** This closes the changed-payload replay behavior for the tested Venue unit path only. `VEN-01/02`, `IDEM-01..08`, and `DB-PG` are not closed by this stage; real PostgreSQL transaction, unique-key race, and persisted receipt evidence remain required.

**Next stage dependencies and concrete owner actions:** Resume provider-backed Venue acceptance only when the test runner can execute its PostgreSQL class against the verified disposable Venue target; keep all skipped provider facts explicitly open. Backend source commit requires accessible backend Git metadata.