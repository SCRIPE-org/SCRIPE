# Stage 19 — Venue T01 Draft Idempotency

**State:** PARTIAL — the backend and frontend now carry one business-intent key through Venue draft creation and the selected unit/UI checks pass. The live PostgreSQL concurrency acceptance remains unverified.
**Updated:** 2026-10-14
**DoD:** **2/37 — 5%**, unchanged. A passing focused slice does not satisfy the broader enterprise acceptance gates.

| Question | Evidence-based answer |
|---|---|
| Is an idempotency key sent by the Venue frontend for T01 draft creation? | Yes. `CreateBookingDraftInput` requires a key and `BookingService` sends it. The workspace and operations-calendar modal keep the same key for retries of the same booking intent. |
| Does the Venue backend now accept and persist that key? | Yes. The request/command accept an optional trailing key for existing-client compatibility. When supplied, the handler uses the existing Venue idempotency key contract and receipt table/index. The draft, history row, and receipt are saved through the same module unit of work. |
| Does this prove every backend/frontend mutation is idempotent? | No. This closes one previously identified Venue T01 gap. Other mutation paths, module adapters, quotas/audit/outbox atomicity, key retirement rules, and providers still need acceptance evidence. |
| Is Axios appropriate and used well here? | The frontend uses the existing shared Axios `ApiService` and interceptors. Tests verify explicit business-key stability across selected transport retries/refresh and fresh per-attempt replay nonce behavior. This supports the tested usage; it does not establish that Axios is objectively the “best” library or prove all user-intent lifecycles. |
| PostgreSQL result | NOT VERIFIED in this stage. The test is implemented and compiled, but the filtered live invocation produced no inspectable test result. |

## Behavior and architecture

Before this stage, the T01 endpoint could create a second reservation draft if the first request committed and its response was lost: the command carried no business key or durable receipt. After this stage, the booking workspace and `ClickToBookModal` retain a stable key per draft intent, and the API sends it with the T01 body. The Venue handler scopes the key by tenant and operation, computes a versioned payload fingerprint, returns the original encrypted reservation ID for an identical replay, and rejects reuse with a changed payload. Existing current permission, resource scope, and Party ownership checks occur before receipt replay. The change reuses `BookingIdempotencyRecord` and its existing unique index; it adds no migration and does not change Party source or policy.

The request key is optional on the backend DTO/command to preserve existing API callers. The updated first-party Venue frontend always supplies one. Thus older callers continue to compile and may still invoke the legacy non-idempotent behavior until they adopt the key; this stage does not claim universal enforcement.

| File | Change and evidence |
|---|---|
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/BookingCommands.cs` | Adds optional trailing key to T01 command; preserves source compatibility. |
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/DTOs/CreateBookingDraftRequest.cs` | Adds optional trailing API key. |
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/CreateBookingDraftCommandHandler.cs` | Adds tenant/operation key validation, current-authorization and ownership ordering, versioned request fingerprint, durable replay/conflict handling, and failed-save winner recovery. |
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Abstractions/IResourceSchedulingBookingUnitOfWork.cs`; `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Persistence/VenueUnitOfWork.cs` | Adds Venue-owned tracker clearing after a failed save so a concurrent committed winner can be read safely. |
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/DTOs/BookingDraftIdempotencyReceipt.cs` and associated handler/persistence mapping | Stores fingerprint version/hash and encrypted reservation ID in the existing receipt record. The receipt and booking rows use the same save. |
| `SCRIPE-Backend/src/Modules/Venue/Venue.Application/DTOs/CreateBookingDraftRequest.cs`; `SCRIPE-Backend/src/Host/API/Controllers/ReservationsController.cs` | Request key is forwarded from the T01 endpoint. |
| `SCRIPE-Backend/tests/Venue.Application.Tests/.../CreateBookingDraftCommandHandlerTests.cs` | Covers same-key replay, changed-payload conflict, concurrent-winner recovery, and preservation of unrelated persistence failures. |
| `SCRIPE-Backend/tests/Venue.Application.Tests/.../VenuePostgreSqlAcceptanceTests.cs` | Adds real-provider concurrency acceptance for same-key T01 requests and payload conflict. It compiled but did not produce a verified runtime result this stage. |
| `SCRIPE-Frontend/src/modules/venue/booking/src/domain/entities/Booking.ts`; booking service/repository and `useBookingWorkspaceViewModel.ts` | Requires/sends a key and reuses it for retry of the same draft fingerprint. |
| `SCRIPE-Frontend/src/modules/venue/operations/.../ClickToBookModal.tsx` | Keeps draft, hold, and confirm keys per modal intent; resets them for a new modal booking. |
| Relevant booking viewmodel/service tests and operations-calendar caller tests | Verify stable-key behavior and compatibility at selected call sites. |
| `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/tutorials/user-journey-venue-booking.ts` | Updates T01/T04 examples to show the actual endpoint body keys and URLs. |

Paths above identify the implementation slices. Backend stage verification used the exact focused test and API build commands below; the repository's existing test source remains the authoritative inventory of individual assertions.

## Verification evidence

Working directories are listed per command. These are post-change results unless marked as a previous broader run.

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~CreateBookingDraftCommandHandlerTests|FullyQualifiedName~BookingSlotPolicyLifecycleTests"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 19 passed, 0 failed, 0 skipped. Includes final focused handler unit cases. |
| `dotnet test tests\Venue.Application.Tests\Venue.Application.Tests.csproj --no-restore -c Debug --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Earlier full-suite run: exit 0; 513 passed, 4 skipped (PostgreSQL acceptance), total 517. It compiled the PostgreSQL test; the final added unit case was verified in the focused rerun above. |
| `dotnet build src\Host\API\API.csproj --no-restore -c Debug --verbosity minimal` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 0 warnings, 0 errors. |
| `pnpm exec vitest run src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking/src/data/services/BookingService.test.ts` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0; 21 tests passed across 2 files. |
| `\.\node_modules\.bin\tsc.cmd --noEmit --pretty false` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0. The equivalent `pnpm exec tsc --noEmit --pretty false` attempt failed with `unable to open database file`; the direct installed binary then passed. |
| `\.\node_modules\.bin\eslint.cmd` on changed booking/operations files | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0. |
| `\.\node_modules\.bin\eslint.cmd` on the updated docs tutorial | `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | Exit 0. |
| Filtered T01 live PostgreSQL acceptance invocation | Backend | **NOT VERIFIED.** A build-enabled invocation exited 1 with no output. A subsequent `--no-build` invocation discovered one test assembly, then VSTest failed to connect to its testhost after 90 seconds and aborted with exit 1; no assertions ran to an inspectable result. The reported child was later absent and no established port-5432 session was visible. No process was killed. See `05_EVIDENCE/stage19-venue-t01-postgres-testhost.log`. Do not count as pass. |

The PostgreSQL acceptance is guarded to `SCRIPE_SHARED_SF_VENUE_TEST`. The local API configuration was resolved without printing credentials: PostgreSQL on loopback `localhost:5432`, with the development database retargeted in memory to the approved Venue scratch database. No successful current-stage migration/schema assertion, live concurrency result, or assertion count was captured. SQL Server and Oracle were not run for this change. The Venue test suite's four skipped database acceptances are not evidence of provider behavior.

## Axios and idempotency status

Axios remains the repository's shared HTTP transport and the Venue services follow its established `ApiService` path. Existing Axios-adapter tests exercise actual configured retry and refresh flows: the explicit `Idempotency-Key` stays stable while the separate replay-protection nonce rotates per transport attempt. Stage 19 adds the caller-side T01 key lifecycle; Stage 18 had already added hold-key reuse after an ambiguous response. The test evidence is meaningful for those specific cases.

There is no evidence basis for saying every SCRIPE backend and frontend operation is “perfect” or universally idempotent. The Core key type provides tenant/operation/key identity, while durable receipts remain owned by each module. The Core in-memory store is not a distributed durable guarantee. Finance, CatalogPricing, Venue hold/lifecycle, and now Venue T01 each have selected evidence, but transaction boundaries with quotas, audit/outbox, retention, all active consumers, and the PostgreSQL/SQL Server/Oracle matrix remain incomplete. Axios suitability is supported by repository integration and targeted tests; “best” is subjective and was not benchmarked against alternatives.

## DoD and next gates

| Measure | Result |
|---|---:|
| Verified DoD gates | **2 / 37 — 5%** |
| Stage 19 code + focused unit/UI verification | PASS for tested slice |
| Venue T01 PostgreSQL concurrency/replay | NOT VERIFIED |
| All backend/frontend idempotency | PARTIAL |
| Axios retry-key behavior | Selected paths verified; complete consumer coverage open |

Next highest-value checks are: obtain an inspectable T01 acceptance run on the approved Venue scratch DB; close the latest OrganizationCore PostgreSQL fuzzy-search acceptance gap; run the frontend production build and remaining compatible consumer/API gates. Party source stays owner-controlled and unchanged.
