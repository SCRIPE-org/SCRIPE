# STAGE 94 — Finance transactional inbox for reservation receivables

**State:** PARTIAL — implemented and unit/build verified; PostgreSQL execution of the changed consumer path remains unverified.

**Actual stage scope:** Add event-level consumer deduplication to the existing Finance reservation-receivable handler, using the existing `InboxMessage` table and Finance-owned unit of work. Do not add a general consumer framework.

**Decisions and ownership:** Finance owns its consumer transaction and receipt. Consumer identity is the stable versioned value `finance.reservation-receivable.v1`. The receipt is recorded in the Finance `DbContext` and committed by the same `SaveChangesAsync` as the invoice and invoice lines. Existing tenant/reservation uniqueness and semantic conflict checks remain as business invariants.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/Abstractions/IFinanceUnitOfWork.cs` — adds Finance-scoped event-receipt query/track operations.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/FinanceUnitOfWork.cs` — checks the existing composite Inbox key and tracks a receipt in the same Finance context.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Application/EventHandlers/MaterializeReservationReceivableHandler.cs` — skips already-consumed events; records a receipt alongside newly materialized invoice rows and for compatible pre-existing invoice replays.
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/InboxMessage.cs` — clarifies that the existing receipt model covers dispatched domain and integration events.
- `SCRIPE-Backend/tests/Finance.Application.Tests/EventHandlers/MaterializeReservationReceivableHandlerTests.cs` — covers new receipt tracking, compatible replay recording, and early no-work on an existing receipt.
- `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` — extends existing PostgreSQL concurrent-delivery and acknowledgment-loss facts to assert one persisted Inbox receipt and cleans up that synthetic receipt.

**Before → after behavior:** Previously, duplicate delivery relied only on invoice-by-reservation lookup and its unique index. Now the handler first checks `(EventId, consumerName)` and returns without repeating business work when its receipt exists. For a new event, invoice, lines, and Inbox receipt are saved together. A concurrent losing insert still fails the receiver attempt; the source outbox remains retryable, and a fresh delivery observes the committed receipt. The reservation key still prevents duplicate business receivables even when event IDs differ.

**Production adopter / module impact:** `MaterializeReservationReceivableHandler` is the real Finance receiver for `ReservationCommercialSnapshotBoundEvent`. Finance alone owns its unit of work and receivable persistence. No Party source, test, migration, active branch, or database was changed. The Core change is XML documentation only; the Release solution build compiled Party projects as compatibility evidence.

**Security, architecture and Party compatibility:** Tenant/business validation remains in the Finance handler. The event receipt uses the event's stable ID plus a bounded, namespaced consumer key and stores no payload or PII. No cross-module repository/context access or transaction was introduced. The existing Inbox schema already has the `(EventId, HandlerName)` key; no migration was generated.

**PostgreSQL evidence:** The existing guarded `FinancePostgreSqlAcceptanceTests.MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet` and `Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice` assertions now check exactly one receipt. They were skipped in the full Finance run because provider opt-ins were absent. A focused opt-in run used only the approved loopback `SCRIPE_SHARED_SF_API_TEST` database name, but VSTest failed to connect to testhost after 90 seconds, before test discovery. No assertion, migration, or database write ran. The earlier PostgreSQL versions of these tests prove invoice-only delivery behavior, not the new receipt assertion.

**Other provider status:** SQL Server and Oracle runtime tests were skipped/not run for the changed Inbox consumer behavior. Provider-neutral EF calls compile, but no runtime parity claim is made.

**Build and test evidence:** Local Windows environment, .NET 10.0.12.

| Command | Working directory | Result |
|---|---|---|
| `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-restore --logger "console;verbosity=minimal"` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 32 passed, 0 failed, 13 skipped of 45. Skips include PostgreSQL/SQL Server provider acceptance facts because opt-ins were absent. |
| `dotnet test tests/Finance.Application.Tests/Finance.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~MaterializeReceivable_DuplicateOutboxDeliveryCreatesOneInvoiceAndLineSet\|FullyQualifiedName~Outbox_retry_after_receiver_commit_redelivers_without_duplicate_invoice' --logger 'console;verbosity=minimal'` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 1; VSTest failed to connect to testhost after 90 seconds. No tests were discovered or counted. The process ID reported by VSTest was absent in the immediate read-only follow-up; no test body or database operation ran. |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` | `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 0 errors, 24 warnings. Warnings include existing `System.Security.Cryptography.Pkcs` NU1902/NU1903 advisories and generated Integrations migration-name CS8981 warnings. |

**Known problems and unverified claims:** PostgreSQL runtime for the newly added Inbox assertions is still required. Simultaneous delivery correctness is represented by the guarded PG fact but not executed against the current code. Other consequential receivers have not adopted Inbox receipts. Multi-host outbox locking, crash recovery, and exactly-once external side effects remain out of scope/unproven. The full project DoD remains **2/37 (5%)**; this stage promotes no acceptance gate.

**Acceptance IDs closed / still open:** `REL-01` gains an implemented real receiver and executable test, but remains PARTIAL pending current PostgreSQL execution and broader worker/recovery evidence. `SEC-02` remains PARTIAL. `LOCK-01` remains BLOCKED. `DB-PG` remains PARTIAL.

**Next stage dependencies and concrete owner actions:** Run the two Finance PostgreSQL receiver facts on the already-approved loopback scratch database when VSTest can start testhost; do not rerun a failed testhost command with unchanged conditions. Continue with an independent remaining acceptance gap in the meantime.
