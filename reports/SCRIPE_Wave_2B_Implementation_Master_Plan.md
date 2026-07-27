# SCRIPE Wave 2B — Implementation Master Plan

> **Status:** **APPROVED FOR SLICE-BY-SLICE EXECUTION.**
> **Created:** 2026-07-27 · Branch `Feature/scale-up`
> **Companion documents:** Context & Delta Report · Architecture & Domain Context Map · Product
> Journey & Experience Map · Test/Security/Migration Matrix · Decision Register · Risk Register.
>
> **Standard of detail:** another senior engineer must be able to execute this without inventing
> domain behaviour.

---

## 0. Execution rules

1. **One slice at a time.** A slice is not started until the previous slice's exit gate passes.
2. **TDD.** Failing test → smallest correct behaviour → focused run → widen.
3. **EN/AR and RTL ship inside every slice.** Never a cleanup pass.
4. **No Docker** (D-06). Provider-neutral and non-container suites run; live-provider execution is
   recorded `DEFERRED ENVIRONMENT VALIDATION`. Never a PASS.
5. **Evidence before assertion.** Compilation is not completion. Agent claims are not evidence.
6. **Preserve unrelated work.** Confinement check (`git status --short`) must match the slice's
   ownership list before every commit.
7. **Commit format:** normal repository commit convention (scope-prefixed message + gate evidence
   in the body). No AI model name or tool-specific co-author trailer.
8. **Checkpoint after each slice** — stop for review.

### Gate command set

```bash
scripe build backend          # required every slice
scripe build frontend         # required when frontend touched
scripe test backend           # non-container suites
scripe test frontend
scripe lint
scripe arch-check --target backend
scripe validate-locales
scripe check                  # full gate, at slice exit
```

---

## 1. Slice sequence

| Slice | Name | Depends on | Demonstrable outcome |
|---|---|---|---|
| **0** | Platform enablement | — | No user-visible change; race-safe primitives + safe generator |
| **A** | Venue foundation | 0 | Operator configures venue → facility → bookable resource |
| **B** | Availability + one-off booking + conflict engine | A | Casual and walk-in booking; last-slot race commits once |
| **C** | Pricing + financial commitment | B | Quote → confirm → invoice/deposit → payment → receipt |
| **D** | Recurrence + agreements | C | Weekly academy block; holiday exception; future-series edit |
| **E** | Day-of-operation + closure impact | B (C for money) | Check-in desk; no-show; cancellation; closure resolution |
| **F** | Insight + hardening | A–E | Utilization/revenue/receivable dashboards; a11y, RTL, perf, evidence |

Slice H (Academy link) from Facility §31 is **out of Wave 2B** — it belongs to Wave 2C.

---

## 2. SLICE 0 — Platform enablement

**Why first:** four verified platform gaps block every later slice, and the code generator would
otherwise emit cross-tenant-unsafe modules for all four new modules.

**Owns:** `tools/scripe-cli/templates/backend/module/*` · `SCRIPE-Backend/src/Core/**` ·
`SCRIPE-Backend/tests/Core.*.Tests/**` · `SCRIPE-Frontend/src/core/utils/**`

### 0.1 CLI generator remediation (D-07, closes CO-02)

Strictly three templates. No unrelated CLI refactor.

| File | Change |
|---|---|
| `templates/backend/module/Entity.cs.hbs` | `public class {{entity.name}} : AuditableEntity<Guid>, ITenantAwareEntity` + `public Guid? TenantId { get; set; }` |
| `templates/backend/module/CreateEntityCommandHandler.cs.hbs` | Inject `ICurrentUser`; **require a non-null `EffectiveTenantId`, fail closed, then stamp it** (see below) |
| `templates/backend/module/EntityCommands.cs.hbs` | Create/Update/Delete commands implement `IRequireFeature` with `RequiredFeatureName => "{{module.name}}.Enabled"` |

**Trusted tenant stamping — exact generated shape.** `_currentUser.TenantId` is **not** the trusted
value: `ICurrentUser.EffectiveTenantId => ContextTenantId ?? TenantId` (VERIFIED,
`ICurrentUser.cs:74`) is the repository's effective-tenant contract, honouring a system admin's
`X-Tenant-Context` override. Stamping raw `TenantId` would write a system admin's home tenant while
they operate inside another tenant's context — a cross-tenant write.

```csharp
var tenantId = _currentUser.EffectiveTenantId;
if (!tenantId.HasValue)
{
    return Error.Unauthorized(ErrorCodes.NotAuthenticated, "A tenant context is required.");
}

var entity = new Entity
{
    Id = Guid.NewGuid(),
    TenantId = tenantId.Value,      // trusted server context only
    …
};
```

Rules the template enforces: require a non-null effective tenant · **fail closed** with the standard
tenant-context error when absent · stamp that effective tenant id · **never accept `TenantId` from
the request** (no `TenantId` on any generated request DTO or command).

Precedent in code: `UploadChunkCommand.cs:44-49` uses exactly this fail-closed
`EffectiveTenantId` shape.

**Generator tests** (new, in the CLI's vitest suite):

- `emits ITenantAwareEntity and Guid? TenantId on the generated entity`
- `create handler injects ICurrentUser and stamps EffectiveTenantId — not TenantId`
- `create handler fails closed when EffectiveTenantId is null`
- `generated request DTOs and commands expose no TenantId property` (request-supplied tenant is
  impossible by construction)
- **`effective-tenant semantics: when ContextTenantId is set, the stamped value is ContextTenantId,
  not the actor's home TenantId`** — proves tenant switching
- `generated commands declare IRequireFeature with the module gate key`
- `generated DbContext still calls ApplyTenantFilters` (regression guard on the 2A fix)
- `generated controller still carries BelongsToModule and PermissionRequired`

**Verification:** `cd tools/scripe-cli && pnpm test`; plus `scripe new-module __TempProbe
--backend-only --dry-run` to inspect output without writing files.

**Explicitly not fixed** (recorded as carryover): `e.Name` search-spec assumption · first-property
search field · missing `RegisterModules` block · manual `AddScoped<IObjectMappingRule>` colliding
with AstraFlow auto-discovery (AFD301) · non-nullable optional dates · frontend locale trailing comma.
**Mitigation:** every scaffolded Wave 2B module is hand-audited against a written checklist (§8).

### 0.2 Time and interval kernel (D-10)

`Core.Domain/Primitives/` (or a `Core.Domain/Scheduling/` folder — placement decided at execution
against existing conventions):

```csharp
public readonly record struct TimeInterval          // half-open [Start, End)
{
    public DateTime StartUtc { get; }               // DateTimeKind.Utc enforced
    public DateTime EndUtc { get; }
    public bool Overlaps(TimeInterval other);       // Start < other.End && other.Start < End
    public TimeInterval Expand(TimeSpan before, TimeSpan after);   // setup/cleanup buffers
}

public sealed class TimeZoneContext                 // validated IANA id
{
    public string TimeZoneId { get; }
    public Result<DateTime> ToUtc(DateTime local);  // explicit ambiguous/nonexistent policy
    public DateTime ToLocal(DateTime utc);
}
```

**DST policy, declared and tested:** ambiguous local time (fall-back) resolves to the **first**
(earlier) instant; nonexistent local time (spring-forward) is **rejected** with
`validation.nonexistent-local-time` and the operator is offered the next valid time.

Frontend counterpart: `src/core/utils/timezone.ts` with venue-timezone-aware formatting. Browser
local time is never business truth.

**Tests:** pure unit tests. No database. Covers overlap boundaries (touching intervals do **not**
overlap), buffer expansion, cross-midnight, DST gap, DST overlap, invalid zone id.

### 0.3 Idempotency (D-09)

Reusable `IIdempotencyStore` abstraction in `Core.Application.Abstractions`, with the Wave 2B record
owned by the Booking module (`BookingIdempotencyRecord`, unique `(TenantId, IdempotencyKey)`).

Semantics: first call stores key + serialized result; a repeat call returns the stored result without
re-executing; concurrent duplicates are resolved by the unique index, and the loser reads the winner's
result.

Applied to: `CreateHoldCommand`, `ConfirmReservationCommand`, `RescheduleReservationCommand`,
`CancelReservationCommand`, `GenerateOccurrencesCommand`, `RecordManualPaymentCommand`.

**Not in scope:** activating the dormant Inbox for cross-module event dedupe — carryover.

### 0.4 Cross-module read contracts (D-12)

Add to `Core.Application/Abstractions/`: `ISiteReader`, `IPartyReader`, `IStaffReader`; promote
`IAnalyticsRecorder` from `Analytics.Application`.

Each implemented in the owning module's Infrastructure and registered in its `DependencyInjection.cs`.
Each returns `Result<T>` over a minimal neutral DTO.

**Fail closed (D-25).** The three validation readers have **no permissive default.** OrganizationCore,
PartyKernel, and Hrms are declared **mandatory** Wave 2B dependencies, so composition/startup fails
with a message naming the missing module rather than running unsafely. Where a deployment
legitimately excludes a module, the fallback returns a typed `ModuleDependencyUnavailable`, surfaced
as `system.module-dependency-unavailable` — **never** empty success.

`IAnalyticsRecorder` may use an explicitly approved durable no-op; telemetry degradation is
acceptable, identity/tenancy validation degradation is not.

Test: an unregistered validation reader produces `ModuleDependencyUnavailable`, and a foreign or
non-existent `SiteId`/`PartyId` is never reported valid.

### 0.5 Test-gate registration

The four Wave 2B `*.Application` assemblies (`FacilityOperations`, `ResourceSchedulingBooking`,
`CatalogPricing`, `Finance`) **do not exist in Slice 0** — they are created in Slice A
(`FacilityOperations`, `ResourceSchedulingBooking`) and Slice C (`CatalogPricing`, `Finance`). Slice 0
creates no empty assembly merely to satisfy this test.

Slice 0 instead replaces `FeatureGatePolicyTests.AssembliesToScan`
(`tests/Core.Application.Tests/FeatureGatePolicyTests.cs:18-34`) — a hand-maintained 14-assembly list
that already silently omits `Analytics.Application` — with a **deterministic discovery mechanism**:
read the test assembly's own `.deps.json` (always emitted next to the test DLL), keep the libraries
marked `"type": "project"` whose name ends in `.Application`, and load each. `.deps.json` reflects
the full MSBuild `ProjectReference` graph regardless of code usage — `Assembly.GetReferencedAssemblies()`
was tried first but rejected: the compiler only lists an assembly in the compiled manifest when some
type from it is actually referenced in code, so a `ProjectReference` nobody names directly would
silently vanish from that API, which is exactly the failure mode this fix exists to close. Every
module's Application assembly is already a `ProjectReference` of `Core.Application.Tests` (required
for the existing `IModuleFeatureProvider` scan), so this reuses information MSBuild already has
instead of a second hand-kept list.

This closes both defects at once: `Analytics.Application` is included immediately because it is
already referenced, and a future assembly can no longer be silently skipped by a forgotten manual
edit — there is no list left to forget.

**Regression test:** asserts the discovered set is a superset of the 15 currently known module
Application assembly names (14 previous + `Analytics.Application`). If a `ProjectReference` were ever
removed, or a module's Application assembly stopped ending in `.Application`, this test fails
immediately instead of the command silently escaping the gate scan.

**Wave 2B checkpoint (no test-file edit required):** when `FacilityOperations.Application` and
`ResourceSchedulingBooking.Application` are scaffolded in Slice A, and `CatalogPricing.Application`
and `Finance.Application` in Slice C, each module's own test project takes a `ProjectReference` to
`Core.Application.Tests`'s target the same way every existing module does; the discovery mechanism
picks them up with no further change. The regression test's expected-name list is extended at each
checkpoint as a documentation step, not a functional dependency of the scan itself.

- Prepare (not yet populate) the base-edition matrix entries required by
  `ProviderSeederParityTests`; populated in Slice A when the first keys exist.

### 0.6 Slice 0 exit gate

- [ ] Three templates fixed; **eight** generator tests pass, including effective-tenant switching
- [ ] Generated create handler proven to fail closed on null `EffectiveTenantId`
- [ ] Generated request DTOs proven to carry no `TenantId`
- [ ] `TimeInterval` + `TimeZoneContext` unit tests pass, DST cases included
- [ ] Idempotency store unit tests pass, including concurrent-duplicate resolution
- [ ] Four Core contracts compile; **validation readers fail closed**, Analytics no-op approved
- [ ] `ModuleDependencyUnavailable` negative test passes
- [ ] `FeatureGatePolicyTests.AssembliesToScan` updated (four new + missing Analytics)
- [ ] `scripe build backend` · `scripe test backend` · `scripe arch-check` clean
- [ ] No production migration generated

---

## 3. SLICE A — Venue foundation

**Outcome:** an operator configures Site → Venue → Facility → BookableResource with usage types,
composition, capacity policy, and buffers; branch scoping is enforced.

**Modules:** `FacilityOperations` (new) · `ResourceSchedulingBooking` (resource identity only).

### A.1 Scaffold

```bash
scripe new-module FacilityOperations --backend-only --with-no-entity \
  --workspace-type Module --context-scope TenantOnly \
  --feature-flag FacilityOperations.Enabled --home-route /venue
scripe new-module ResourceSchedulingBooking --backend-only --with-no-entity \
  --context-scope TenantOnly --feature-flag ResourceSchedulingBooking.Enabled
```

Then **hand-audit every generated file** against the §8 checklist before any further work.

### A.2 Aggregates

`FacilityOperations`: `VenueProfile` · `Facility` · `FacilityResourceProfile` · `UsageType` ·
`ResourceOperatingPolicy` · `Amenity`
`ResourceSchedulingBooking`: `SchedulableResource` · `ResourceDependency` · `NamedResourceUnit` ·
`CapacityPolicy`

All: `AuditableEntity<Guid>` + `ITenantAwareEntity`; explicit enum values; concurrency token on
`SchedulableResource`.

### A.3 Commands and queries

`CreateVenueProfileCommand` · `UpdateVenueProfileCommand` · `ActivateVenueCommand` ·
`SuspendVenueCommand` · `CreateFacilityCommand` · `UpdateFacilityCommand` · `ArchiveFacilityCommand` ·
`ConfigureOperationalResourceCommand` · `PublishFacilityResourceCommand` ·
`ChangeResourceOperationalStatusCommand` · `DefineUsageTypeCommand` ·
`ConfigureResourceCompositionCommand` · `SetCapacityPolicyCommand` ·
`SetPreparationTurnaroundCommand` · `RegisterSchedulableResourceCommand`

Queries: `GetVenuesQuery` · `GetVenueByIdQuery` · `GetFacilitiesQuery` · `GetResourcesQuery` ·
`GetResourceCompositionQuery` · `GetUsageTypesQuery`

### A.4 Publication invariant

`PublishFacilityResourceCommand` enforces the Release 1 §9.1 checklist (eight gates, listed in the
Journey Map §4 JOURNEY 1). Failing any gate blocks activation with a specific reason code.

### A.5 Permissions, gates, quotas

Permissions: the 10 `facility-operations.*` capabilities × `{view|manage}` plus
`resource-scheduling-booking.register-schedulable-resource.{view|manage}` and
`.define-availability.{view|manage}`.

Gates: `FacilityOperations.{Capability}.Enabled` per capability.
Quotas wired here: **`Venue.MaxFacilities`** and **`Venue.MaxBookableResources`** — already declared
in `SportsOperationsPacksFeatureProvider`, never enforced. Enforcement pattern:

```csharp
var limit = await _featureChecker.GetLimitAsync(tenantId, "Venue.MaxFacilities", ct);
if (limit == 0) return Error.Forbidden(ErrorCodes.FeatureDisabled, …);
if (limit > 0 && await _repository.CountAsync(…, ct) >= limit)
    return Error.Validation(ErrorCodes.QuotaExceeded, …);
```

Add every new key to all five base edition matrices or `ProviderSeederParityTests` hard-fails.

### A.6 Frontend

Workspace `venue` declared by `FacilityOperationsMenuProvider`. Route group
`src/app/(modules)/(workspace-venue)/`. Screens: Venue & Site Setup · Facility Registry ·
Resource Builder.

Wiring: tsconfig aliases · `ENV_MAP` entries · `module-registry.ts` · `permissions.ts` re-export ·
`pageRegistry.ts` · `di.ts` per module.

Resource Builder is **not** generic CRUD — composition tree + capacity-model switching.

### A.7 Migrations

`scripe db add-migration AddFacilityOperationsFoundation -m FacilityOperations` (all three providers)
and the equivalent for `ResourceSchedulingBooking`. Inspect generated SQL. Tenant indexes on every
tenant-owned table. **No cross-module FK.**

### A.8 Exit gate

- [ ] JOURNEY 1 demonstrable end to end
- [ ] Publication checklist enforced with per-gate reason codes
- [ ] `Venue.MaxFacilities` / `MaxBookableResources` enforced with tests
- [ ] Cross-tenant negative tests: read, update, delete, foreign `SiteId`
- [ ] Migrations compile for SqlServer, PostgreSql, Oracle
- [ ] EN/AR parity; RTL verified visually on all three screens
- [ ] `scripe check` clean; live provider execution recorded DEFERRED

---

## 4. SLICE B — Availability, one-off booking, conflict engine

**The integrity core.** Highest risk in Wave 2B.

### B.1 Aggregates

`AvailabilityCalendar` · `AvailabilityWindow` · `AvailabilityException` · `Blackout` ·
`MaintenanceBlock` · `BookingRequest` · `BookingHold` · `Reservation` · `ReservationOccurrence` ·
`ResourceAllocation` · **`ResourceCapacityBucket`** (the CAS record, D-24) · `CapacityLedgerEntry` ·
`BookingStatusHistory` · `ConflictCase` · `BookingIdempotencyRecord`

### B.2 The conflict engine

Implemented exactly as the 13-step algorithm in the Architecture Map §6.3, with the three-layer
concurrency strategy from D-08.

**Design constraint that makes it testable without a database:** effective-capacity evaluation and
conflict determination are **pure functions** over `(resource graph, policies, availability,
existing allocations, request)`. Persistence supplies the inputs and enforces atomicity; it does not
contain the logic.

```csharp
// pure — fully unit-testable, no DB
ConflictEvaluation Evaluate(
    ResourceGraph graph,
    IReadOnlyList<CapacityPolicy> policies,
    AvailabilityProjection availability,
    IReadOnlyList<ActiveAllocation> active,
    AllocationRequest request);
```

Returns either a set of allocations to write, or a structured conflict with the failing dimension
(one of the 11) and a machine-readable reason code.

### B.3 State machine

Implement D-01 exactly: **12 states**, transitions **T01–T17**, `ConfirmationPolicy` in place of
`PendingPayment`, `CancellationReasonCode.SystemInvalidation` in place of `Invalidated`. No
`InProgress`, no `ReschedulePending`.

**Capacity-holding states: `Held`, `Confirmed`, `CheckedIn`** — all three retain an active
allocation. Per-state release timing is specified in D-01 and must be implemented literally; in
particular `NoShow` releases at the **end of the effective occurrence window**, never later.

**No generic `CheckedIn → Cancelled`.** T13's valid sources are `Draft`, `Requested`, `Held`,
`PendingApproval`, `Confirmed` only. Post-check-in cancellation is T17
(`AdministrativelyCancelCheckedInReservationCommand`), separately authorized by
`correct-attendance.manage` with a mandatory reason.

Every transition writes `BookingStatusHistory`. Capacity-affecting transitions (T03, T04, T06, T13,
T14, T15, T16, T17) re-check inside the transaction. Every mutating command re-evaluates permission
and site scope from trusted context before commit (D-21).

### B.3.1 Quota reservation (D-22)

`CreateHoldCommand` atomically reserves resource capacity **and** one
`Venue.MaxReservationsPerMonth` slot via `IQuotaCounterService.TryReserveSlotAsync`. Either both or
neither. `ConfirmReservationCommand` calls `ConfirmReservationAsync` — it never re-counts. Hold expiry
and release call `ReleaseReservationAsync` under the same CAS guard as the allocation. Idempotent
retries reserve at most one slot, because the idempotency record is written in the same transaction as
the reservation.

### B.4 Hold expiry job

Background job releasing expired holds, using **compare-and-swap on status** so a late job can never
release a confirmed allocation (Release 1 §10.4.1). Job runs outside `HttpContext`, so it must use
explicit `IgnoreQueryFilters()` with an explicit tenant loop — the exact defect class found in Wave 2A.

### B.5 Frontend

Availability Calendar Setup · Operations Calendar · New Booking Workspace (steps 1–4: customer,
availability, hold, reserve — pricing arrives in Slice C).

**New primitive:** resource/time grid. Built on `@core/ui` + `--nx-*` tokens; virtualized;
RTL-correct (time axis mirrors, chronological history does not).

### B.6 Tests (headline)

| Test | Class | Runnable now? |
|---|---|---|
| Exclusive overlap rejected | Unit (pure) | Yes |
| Shared capacity boundary (`sum + req <= effective`) | Unit | Yes |
| Whole blocks partition; partition blocks whole | Unit | Yes |
| Named unit double-allocation rejected | Unit | Yes |
| Composite all-or-none | Unit | Yes |
| Alternative pool deterministic selection | Unit | Yes |
| Half-open boundary: touching intervals do not conflict | Unit | Yes |
| Buffer expansion creates a conflict | Unit | Yes |
| Idempotent retry returns original result | Integration (non-container) | Yes |
| Deterministic lock order is stable for any input permutation | Unit | Yes |
| Retry limit exhausts to `conflict.row-version` after 3 attempts | Unit | Yes |
| Quota reserved at hold, converted at confirm, never double-counted | Integration | Yes |
| Quota released on hold expiry/release | Integration | Yes |
| Confirm with revoked permission fails; hold survives (D-21) | Security | Yes |
| Confirm with no quota reservation → `entitlement.quota-exceeded` | Integration | Yes |
| `CheckedIn → Cancelled` via T13 rejected; only T17 permitted | Unit | Yes |
| `NoShow` allocation released at end of occurrence window | Unit | Yes |
| **100 parallel requests → exactly one confirmed** | Concurrency | **DEFERRED** |
| Hold expiry vs confirm race (CAS guard) | Concurrency | **DEFERRED** |
| Shared-capacity last-slot version race | Concurrency | **DEFERRED** |
| Whole vs partition shared-ancestor-bucket race | Concurrency | **DEFERRED** |
| Cross-tenant allocation denied | Integration | **DEFERRED** (Docker-gated project) |

### B.7 Exit gate

- [ ] JOURNEY 2 (one-off + walk-in) and JOURNEY 3 (capacity models) demonstrable
- [ ] S02, S04, S05, S06, S07, S08, S17 pass
- [ ] All pure conflict-engine tests pass
- [ ] Concurrency tests written, compiled, recorded DEFERRED
- [ ] Conflict responses carry reason codes and leak no other customer's data
- [ ] EN/AR + RTL verified on the calendar and booking workspace
- [ ] `scripe check` clean

---

## 5. SLICE C — Pricing and financial commitment

### C.1 Modules

`CatalogPricing` and `Finance` scaffolded (hand-audited per §8).

**Order is fixed by the recovered Entitlements decomposition map: Catalog before Finance.**

### C.2 CatalogPricing

Aggregates: `CatalogItem` · `Offering` · `ResourceRentalOffering` · `PriceBook` · `PriceBookVersion` ·
`PriceEntry` · `PricingRule` · `CustomerAgreementRate` · `DiscountRule` · `TaxCategory` ·
`PriceQuote` · `PriceQuoteLine` · `PriceSnapshot` · `CancellationPolicy`

Pricing pipeline and precedence exactly as the Architecture Map §8. **Unpriceable configurations are
rejected — never silently zero.**

`PriceSnapshot` per D-19: typed columns for invariant values, structured trace for explanation
including **rejected rules and reasons**. Write-once.

### C.3 Finance

Aggregates: `CustomerInvoice` · `InvoiceLine` · `Receivable` · `Payment` · `PaymentAllocation` ·
`Receipt` · `Deposit` · `Refund` · `CreditNote` · `ReconciliationItem`

**Manual payment only.** Gateway abstraction stays architecture-ready and inactive.

Financial invariants enforced in the domain: posted invoice immutable except via credit note ·
allocation never exceeds payment or target balance · deposit applied + refunded ≤ deposit ·
refund ≤ eligible refundable · decimal + explicit ISO currency.

### C.4 Confirmation orchestration (D-23)

**Booking and CatalogPricing never share a transaction or a DbContext.** Each owns its own.

```text
1. CatalogPricing finalizes an immutable, idempotent PriceSnapshot in ITS OWN transaction.
   Keyed by (TenantId, IdempotencyKey); a replay returns the same SnapshotId.
2. Booking receives ONLY a typed neutral result:
   PriceSnapshotResult { SnapshotId, Currency, GrandTotal, PriceBookVersionId, CalculatedAtUtc }
3. Booking opens ITS OWN transaction and inside it:
      - re-checks allocation and capacity via the CAS protocol (D-24)
      - re-checks authorization and site scope from trusted context (D-21)
      - converts the quota reservation acquired at CreateHold (D-22)
      - writes Reservation, ResourceAllocation, ResourceCapacityBucket update,
        CapacityLedgerEntry, BookingStatusHistory, the snapshot REFERENCE, the minimum
        immutable commercial summary (currency, grand total, snapshot id), the idempotency
        record, and the outbox row
      - commits
4. A snapshot left unbound by a failed step 3 is HARMLESS and traceable.
5. Finance consumes ReservationConfirmed asynchronously and idempotently.
6. Finance failure creates reconciliation work and NEVER rolls back the booking.
```

| Concern | Rule |
|---|---|
| Idempotency | One client `IdempotencyKey` across both steps; replay returns the original reservation and the original snapshot id |
| Timeout | Step 1 is time-bounded. On timeout Booking does **not** proceed — returns `system.temporarily-unavailable`; the hold stays valid for retry |
| Retry | Same key: step 1 returns the existing snapshot, step 3 proceeds |
| Orphan snapshot | Inert — referenced by nothing, in no financial document, consuming no quota. `PriceSnapshot.BoundAtUtc` null while unbound; scheduled cleanup deletes unbound snapshots past `ExpiresAtUtc`. **Bound snapshots are never deleted** |
| Traceability | Shared `CorrelationId` attributes every orphan to a specific attempt |
| Reconciliation | Finance failure emits `ReconciliationRequired` + a `WorkManagement` work item; the reservation stays `Confirmed` and shows as unbilled on Payments & Receivables |

**Forbidden:** distributed transactions · shared repositories · shared DbContext · cross-module EF
navigation · cross-module foreign keys · two-phase commit.

Rationale: a confirmed booking with a briefly missing invoice is recoverable; a lost booking the
customer believes is confirmed is not.

The minimum immutable commercial summary on the reservation exists so the booking can be rendered and
audited **without** a cross-module read — no `Include()`, no join, no repository call.

### C.5 Exit gate

- [ ] JOURNEY 2 complete through payment and receipt; S01, S11, S15 pass
- [ ] Price snapshot proven immutable under later rule edits
- [ ] Booking status ≠ invoice status ≠ payment status proven by test
- [ ] Unpriceable rejection test passes
- [ ] Currency and rounding tests pass
- [ ] EN/AR + RTL on Reservation Detail, Pricing, Payments screens
- [ ] `scripe check` clean

---

## 6. SLICE D — Recurrence and agreements

### D.1 Recurrence (D-04)

`RecurrenceRule` (typed columns for the supported pattern set) · `SeriesGenerationPolicy` ·
`ReservationSeries` · `SeriesException` · `OccurrenceGenerationRun`

Supported patterns only: weekly selected days · interval weekly · finite custom dates. Anything else
is rejected with a typed error.

`OccurrenceKey` = deterministic function of (SeriesId, local occurrence start, rule version) →
regeneration is idempotent.

Rolling horizon; extension job idempotent and resumable; past occurrences never rewritten; conflicts
during generation create visible exception records.

Edit scopes: `Single` · `ThisAndFuture` (new rule version from the boundary) · `EntireSeries`.

### D.2 Agreements

`BookingAgreement` · `AgreementResourceEntitlement` · `AgreementAmendment`, owned by
`FacilityOperations`. Separate from `ReservationSeries` (ADR-020). Amendments are versioned and
effective-dated and **never** rewrite historical price or financial truth. Agreement expiry caps
generation.

Approval uses `PendingApproval` + reason + elevated permission — **no Workflow module** (D-14).

### D.3 Exit gate

- [ ] JOURNEY 4 and JOURNEY 5 demonstrable; S03, S09, S19, S20 pass
- [ ] Regeneration idempotency proven (no duplicate occurrences on retry)
- [ ] DST-crossing series preserves local start intent
- [ ] Three edit scopes behave distinctly and preserve history
- [ ] EN/AR + RTL on Series Manager and Agreements Center
- [ ] `scripe check` clean

---

## 7. SLICE E — Day-of-operation and closure impact

### E.1 Check-in orchestration (D-05 as detailed by D-26)

Two modules, two transactions, **one operation key**, forward-only reconciliation.

```text
Operation: CheckInBooking(OccurrenceId, Method, PartyCount?, IdempotencyKey)
Owner:     FacilityOperations.CheckInBookingCommand

Step 1  Facility validates: occurrence exists (typed contract), check-in window or override,
        actor permission + site scope re-evaluated from trusted context (D-21).
Step 2  Facility calls Booking's IOccurrenceCheckInService with THE SAME IdempotencyKey.
        Booking performs T09 in its own transaction (history + outbox + idempotency record)
        and returns CheckInTransitionResult.
Step 3  Facility writes CheckInRecord in its own transaction, same IdempotencyKey,
        and emits CheckInRecorded.
```

| Concern | Rule |
|---|---|
| One operation key | A single client `IdempotencyKey` flows through both steps; both modules key on it |
| Retry | Step 3 failure → retry with the same key. Step 2 recognises it and returns the original result **without repeating T09**. Bounded retry, surfaced to the operator |
| Duplicate | No-op returning the original result. At most one active `CheckInRecord` per occurrence, domain-enforced (no FK) |
| Operator sees | **Check-in succeeds.** Occurrence shows `CheckedIn`; a pending-evidence indicator appears on the reservation and Check-In Desk. The operator is never asked to re-admit an admitted customer |
| Missing evidence | `ReservationCheckedIn` with no `CheckInRecord` after a bounded grace period raises `CheckInEvidenceMissing` + a `WorkManagement` work item. An operator confirms details, or the record is completed from event data with `Method = ReconstructedFromEvent` and an audit note |
| Never silently reversed | The customer is on the resource. Rolling back `CheckedIn` because a secondary write failed would contradict physical reality, free capacity in use, and risk a double booking. Reconciliation is **forward-only** |
| Audit/event sequence | `ReservationCheckedIn` → `CheckInRecorded`. Degraded: `ReservationCheckedIn` → `CheckInEvidenceMissing` → (later) `CheckInRecorded` with the reconstruction flag. Shared `CorrelationId` throughout |

Failure **before** T09 writes nothing in either module and returns a typed error — no partial state.

### E.2 Operations

`CompleteReservationCommand` (full or partial) · `MarkNoShowCommand` (reason code required) ·
`CorrectAttendanceCommand` (T16 — `NoShow → CheckedIn`, `correct-attendance.manage` + reason + event) ·
`AdministrativelyCancelCheckedInReservationCommand` (**T17** — the only post-check-in cancellation
path, separately authorized) · `RecordFacilityIncidentCommand` (media refs, no sensitive content in
booking fields) · `CancelReservationCommand` (T13, pre-arrival only; releases allocation in the same
transaction; **never issues a refund**).

Overrun is derived from `actualEnd > allocationEnd`, not a state.

Allocation release timing follows D-01 exactly — `Completed` and `PartiallyFulfilled` release at
interval end **plus cleanup buffer**; `NoShow` releases at the end of the effective occurrence window.

### E.3 Closure impact

Ten-step flow from Facility §16. Closure creates or requests blackouts and an **impact set**; it
never rewrites reservations. Each impacted booking becomes an impact case with operator-chosen
resolution. Finance consequences requested via events. `WorkManagement` work items are used for
resolution follow-up.

### E.4 Exit gate

- [ ] JOURNEY 6 and JOURNEY 7 demonstrable; S10, S12, S13 pass
- [ ] Cancellation proven not to auto-refund
- [ ] No-show correction (T16) requires permission + reason and emits an event
- [ ] **T13 rejected from `CheckedIn`; T17 is the only post-check-in cancellation path**
- [ ] **Check-in degraded path tested:** step 3 fails → occurrence `CheckedIn`, work item created,
      retry completes the record, no duplicate transition, no reversal
- [ ] Allocation release timing verified per state, incl. `NoShow` at window end
- [ ] Closure impact set correct; no silent reservation rewrite
- [ ] EN/AR + RTL on Check-In Desk and Maintenance & Closures
- [ ] `scripe check` clean

---

## 8. SLICE F — Insight and hardening

Analytics projections for all 12 metrics (Journey Map §8), permission-aware export, Facility Command
Center and Reports screens.

Projections are event-driven and rebuildable; projection lag is visible and never presented as
real-time. **No cross-module SQL.**

Hardening: full accessibility pass · full RTL pass across all 15 screens · performance baselines ·
migration evidence · security evidence · runbooks (stuck holds, projection lag, reconciliation).

### Exit gate — Wave 2B overall (Revised Phase 2 §6.2)

- [ ] Operator configures sites, facilities, resources
- [ ] One-off and recurring bookings work for individuals and organizations
- [ ] Whole-resource and partition conflicts prevented atomically
- [ ] Price calculation and immutable snapshots work
- [ ] Invoices, deposits, manual payments, receipts work
- [ ] Check-in, completion, cancellation, no-show, closure impact work
- [ ] Operational dashboards and audit trails available
- [ ] EN/AR and RTL verified
- [ ] Permissions, features, quotas, tenant isolation pass
- [ ] Non-container verification passes
- [ ] Load and concurrency tests **written and compiled**; execution recorded DEFERRED
- [ ] No blocking P0/P1 remains

---

## 9. Generated-module hand-audit checklist

Applied to **every** file produced by `scripe new-module` / `new-feature` until CO-02 is fully closed.

- [ ] Entity implements `ITenantAwareEntity` with `Guid? TenantId`
- [ ] Create handler stamps `TenantId` from `ICurrentUser`
- [ ] Commands implement `IRequireFeature` with the correct **boolean** key (never a numeric key)
- [ ] `DbContext.OnModelCreating` calls `ApplyTenantFilters(modelBuilder)`
- [ ] EF configuration adds `HasIndex(e => e.TenantId)` and tenant-scoped unique indexes
- [ ] Module registered in `Host/API/Extensions/ModuleRegistration.cs` (generator omits this)
- [ ] **No manual `AddScoped<IObjectMappingRule>`** — collides with AstraFlow auto-discovery (AFD301)
- [ ] Search spec targets a real searchable field, not the first property or a blind `e.Name`
- [ ] Optional dates are nullable
- [ ] Controller carries `[BelongsToModule]`, `[Authorize]`, `[PermissionRequired]`, pagination cap
- [ ] Scaffolded tests replaced with real domain tests, not generic CRUD assertions
- [ ] Frontend: locale spread has no trailing-comma defect; per-entity locale folder exists

---

## 10. Work-package mapping

| WP | Slice |
|---|---|
| 2B-00A Documents / 2B-00B Workflow | **Deferred** (D-14) |
| 2B-01 Facility Topology | A |
| 2B-02 Resource Composition | A (model) + B (allocation) |
| 2B-03 Availability & Calendars | B |
| 2B-04 Reservation Core | B |
| 2B-05 Atomic Conflict Engine | 0 (primitives) + B |
| 2B-06 Recurrence & Series | D |
| 2B-07 Block Booking Agreements | D |
| 2B-08 Catalog & Pricing | C |
| 2B-09 Finance | C |
| 2B-10 Check-In & Operations | E |
| 2B-11 Facility Web Portal | A, B, C, D, E (per slice) |
| 2B-12 Facility Analytics | F |

---

## 11. What this plan will not do

No public/anonymous booking · no consumer marketplace · no online gateway activation · no dynamic or
AI pricing · no academy enrollment · no athlete/guardian portal · no coach app · no football
intelligence · no full CRM · no full Documents foundation · no visual Workflow builder · no
inventory ERP · no cross-tenant settlement · no microservice extraction · no redesign of existing
foundation modules · no migration of fenced Entitlements entities · no Docker installation.
