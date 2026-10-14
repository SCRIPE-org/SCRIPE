# Stage 28 — Core Idempotency Key Collision

**State:** FIXED AND UNIT-VERIFIED; end-to-end backend idempotency remains PARTIAL.

| Measure | Result |
|---|---|
| Verified defect | Distinct operation/key tuples containing `:` serialized to the same Core storage string and returned another operation's cached result. |
| Regression proof | Delimiter-collision test failed before the fix. Final focused identity suite passes 3/3, covering delimiter separation, tenant separation, and same-key concurrent convergence. |
| Core test suite | 303 passed, 0 failed, 0 skipped. |
| PostgreSQL | NOT_RUN: PostgreSQL 18 service was stopped and the execution account could not start it. No database was changed. |
| Overall DoD | **2/37 — 5%**, unchanged; this fix closes one in-process identity defect, not the persistent replay/provider gates. |

## Change

`IdempotencyKey.ToStorageKey()` previously concatenated the tenant, operation name, and caller key with raw colons. For one tenant, `("finance:record", "payment")` and `("finance", "record:payment")` therefore produced the same value. `InMemoryIdempotencyStore` used that string as its dictionary identity, so the second distinct operation could receive the first operation's cached result. The regression test reproduced the wrong result before the fix.

The store now keys its concurrent dictionary by the structured `IdempotencyKey` value itself. The public storage-string representation escapes delimiter characters within operation and caller-key fields, while preserving the existing representation when those fields contain no reserved characters. The result-type mismatch exception no longer includes the tenant/key string, avoiding accidental logging of caller-provided keys. Existing module-owned persistent receipts continue to own their database identity and atomicity.

The added tests also verify that the same caller key under two different tenants executes independently, while concurrent calls with the exact same identity execute the operation once and share its result.

## Architecture and compatibility

The correction stays in `Core.Application.Idempotency`; it adds no module dependency, persistence layer, registration, migration, or new abstraction. Repository search found no persisted in-repository consumer of `ToStorageKey()`; Venue's durable store persists the tenant, operation, and key as separate columns. The delimiter-free serialized form remains unchanged. External consumers of the public serialized string were not available for verification, so cross-repository compatibility is UNVERIFIED.

PartyKernel source, tests, migrations, and database were not edited. The Core test project references multiple module projects for unrelated tests, so those projects compiled during the check; no Party-owned source was changed.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

```text
dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore -c Debug --filter FullyQualifiedName~InMemoryIdempotencyStoreTests --logger 'console;verbosity=minimal'
Before fix: exit 1, 1 failed. Assertion showed the second distinct operation received "first operation".
After final fix, focused identity suite with `--no-build`: exit 0, 3 passed, 0 failed, 0 skipped.

dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore -c Debug --no-build --logger 'console;verbosity=minimal'
Exit 0; 303 passed, 0 failed, 0 skipped; duration 1 second.

An attempted test build with `-p:BuildProjectReferences=false` exited 1 without output; a diagnostic verbosity run reported MSBuild failure with 0 warnings and 0 errors. The normal project build/test command then completed successfully.
```

The rebuild emitted existing CS8981 warnings for generated migration type names in Integrations.Infrastructure; no errors. Exact command/result notes are in `05_EVIDENCE/stage28-core-idempotency-key-collision.log`.

## Acceptance status

The in-process Core identity collision is closed. This is not durable or cross-process idempotency. Backend and frontend idempotency remain PARTIAL: durable atomic receipts and full mutation key lifecycle/provider coverage remain open. PostgreSQL acceptance remains blocked until the local PostgreSQL service can be started by an authorized owner context. Keep the strict DoD at **2/37 — 5%**.
