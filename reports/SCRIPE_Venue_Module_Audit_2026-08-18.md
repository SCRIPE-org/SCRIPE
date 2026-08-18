# SCRIPE Venue Module Audit — 2026-08-18

> **Scope: Venue only.** Nine independent audit passes over `FacilityOperations`,
> `ResourceSchedulingBooking` and `CatalogPricing` (371 backend files, 9 controllers, 12
> migrations across SqlServer/PostgreSql/Oracle, 5 backend test projects) plus
> `SCRIPE-Frontend/src/modules/venue` (49 files, 3 routes). No other module (Identity,
> Entitlements, HRMS, PartyKernel, Compliance, Media, Integrations, ...) was audited and none is
> represented in any number below. Run against `scaling/wave2` at commit `2ecc656`. No code was
> modified.
>
> Every P0/P1 finding was handed to a separate adversarial verifier instructed to refute it and to
> default to "refuted" when it could not independently confirm the claim from source. 30
> escalations went in; 13 survived at their original or a corrected severity. The three surviving
> P1 engineering findings were additionally re-verified by hand against the cited files. See
> `reports/SCRIPE_Venue_Module_Audit_2026-08-18.html` for the same content with diagrams.

## How to read this

- **Scope tag** — `VENUE`: defective code lives inside the three venue modules or the venue
  frontend; these 18 findings are what the score measures. `PLATFORM`: root cause is shared
  infrastructure (`Entitlements`, `Core.Infrastructure`, `Host`, repo CI) that Venue merely
  consumes — 6 findings, excluded from the score. `PROGRAM`: commercial/record-keeping, in
  `EditionSeeder` or `reports/` — 3 findings, excluded from the score.
- **Severity** — P0 (none survived verification), P1 (3), P2 (23), P3 (1, grouped nits).
- **Kind** — `not-built` (planned, documented gap), `defect` (built wrong), `architecture`,
  `security`, `test-gap`, `docs-drift`, `business`.

---

## 1. Headline numbers

| Metric | Value | Reading |
|---|---|---|
| **Toward "first perfect business module" (Venue only)** | **34%** | Weighted 65% build coverage / 35% quality of what's built. You cannot polish what doesn't exist. |
| Build coverage | 18% | How much of the blueprint's R1 Venue scope physically exists **and** is reachable by a human. |
| Quality of what is built | 63% | Architecture, security, tests, docs honesty — measured only over shipped code. |
| Confirmed P0s | 0 | Tenant isolation, permission enforcement, id-encryption boundary and injection surface all held under adversarial attack. |

**Weighting.** BUILD COVERAGE (18%) is not a flat average — it's weighted by what determines
operability: R1 capability table 30% (score 14%), backend-reachable use-case coverage 20% (score
27%), entity catalogue reachable through a controller 15% (score 23%), operator-reachable surface
25% (score 20%), launch scenarios executable end to end 10% (score 0%). QUALITY (63%) weights
security 25% (70), architecture/persistence 25% (71), tests 20% (45), frontend quality 15% (72),
documentation honesty 15% (55). Overall = 0.65 × 18 + 0.35 × 63 = 34.05, rounded to 34. No security
cap applied — zero P0s survived.

An earlier draft of this audit scored the module 30%, having docked four points for the
commercial-exposure finding (`VEN-03` below). That finding's code lives in
`Entitlements/EditionSeeder.cs`, not in Venue — charging the Venue score for it was wrong. It keeps
its P1 and its place at the top of the roadmap; it no longer taxes a module that didn't cause it.

---

## 2. The shape of the module

Nine capability groups × six implementation layers, domain entity up to operator screen:

| Layer | Venue+Facility | Resource Def. | Resource Profile | Availability Authoring | Closures/Blackout | Booking T01–T04 | Booking T05–T17 | Pricing/Quotes | Finance/Money |
|---|---|---|---|---|---|---|---|---|---|
| Domain entity | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | declared only | ✅ | absent |
| Table + 3× migration | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | absent |
| Repository | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | absent |
| Command / Query | ✅ | ✅ | ✅ | absent | ✅ | absent | absent | absent | absent |
| HTTP controller | ✅ | ✅ | ✅ | absent | ✅ | absent | absent | absent | absent |
| Operator screen | ✅ | ✅ | **⛔ blocks the journey** | absent | absent | absent | absent | absent | absent |

Three columns are shipped through to a screen; six stop before a human can reach them. Resource
Profile is the one cell marked "blocks the journey": Resource Builder hard-requires it, its backend
is complete, and there is no screen — so no tenant can finish setup unaided (`VEN-07`). Pricing has
12 entities, 12 repositories, three-provider migrations and a 430-line tested engine sitting under
an `Application` project that contains two files and an empty registration body (`VEN-08`).

---

## 3. Dimension scorecard (Venue only)

| Dimension | % | One-line |
|---|---|---|
| Business / commercial readiness | 8 | A two-screen asset register: a pilot tenant cannot self-onboard, sell an hour, run a day of operations, or see a revenue figure. |
| Use cases & launch scenarios | 21 | 9 of 42 R1 use cases have a working handler; 0 of 20 mandatory launch scenarios run end to end. |
| Blueprint entity catalogue | 23 | 10 of 43 §18 entities reach a controller; 3 of 43 reach a screen. |
| Frontend quality & coverage | 42 | Three well-built screens; 5 of 9 controllers have zero UI; zero tests. |
| Test coverage & gates | 48 | 416 tests, genuinely adversarial on pure functions; zero concurrency, zero real-database, zero integration tests. |
| Plan & documentation honesty | 50 | The as-built venue guide is exemplary; the program's designated status ledger is silent on this entire module. |
| Data, persistence & migrations | 72 | Exact three-provider parity, no drift, no orphan configuration. |
| Security | 72 | No P0 survived; failures are commercial-fence gaps, not data exposure. |
| Backend architecture | 72 | Compile-enforced module boundaries; genuinely pure, adversarially-tested domain engines. |

---

## 4. What is genuinely good

Several of these are better than the mature sibling modules they were written after — worth
knowing before deciding whether to rebuild or finish.

- **Module boundaries are compile-enforced, not convention-enforced.** None of the nine venue
  `.csproj` files references another module, so a cross-module EF navigation or FK is not merely
  absent — it is uncompilable. Every cross-module reference is a bare indexed `Guid` validated
  through a reader abstraction.
  `SchedulableResource.cs:17-18` · `ReservationConfiguration.cs:37-45`
- **The conflict engine is real domain logic with adversarial tests.** `ConflictEvaluator` is pure
  and I/O-free; 46 domain tests cover half-open interval boundaries (touching intervals must not
  conflict), shared-capacity arithmetic, and deterministic lock ordering that is deadlock-free by
  construction.
  `ConflictEvaluator.cs:39-103,239-253` · `ConflictEngine*Tests.cs`
- **Three-provider migration parity is exact.** Every DbSet has a matching `CreateTable` in
  SqlServer, PostgreSql and Oracle, no drift, no orphan configuration. All 16 EF configurations
  carry a TenantId index plus the global tenant query filter.
  `*DbContextModelSnapshot.cs` × 3 providers × 3 modules
- **Venue is ahead of the mature siblings on quota safety.** `CreateFacilityCommandHandler` wraps
  the whole count-then-insert in a per-tenant distributed lock. HRMS's
  `CreateStaffMemberCommandHandler` still runs the unlocked version of exactly that race.
  `CreateFacilityCommandHandler.cs:76-119` vs `CreateStaffMemberCommandHandler.cs:54-62`
- **The hold command does not pretend a distributed transaction exists.** It reserves the quota
  slot first, then runs the CAS loop inside one database transaction, and compensates explicitly on
  every failure path including a rethrown exception. The ordering rationale is written into the
  class doc, not folklore.
  `CreateHoldCommandHandler.cs:16-37,190-300`
- **The background job avoids the tenant-context bug class that has bitten this codebase three
  times.** `BookingHoldExpiryJob` discovers tenants explicitly and loops per-tenant rather than
  sweeping under an ambient filter that would collapse to `TenantId == null`, and names the prior
  incident in a comment.
  `BookingHoldExpiryJob.cs:25-33,89-135`
- **Publish is re-evaluated server-side at the write boundary.** The same evaluator serves the
  read-only checklist query and the Publish command, so a client's stale last-read cannot be
  trusted into a publish.
  `PublicationChecklistEvaluator.cs:12-63`
- **Frontend layering is clean and EN/AR parity is exact.** All three features carry the full
  entities/interfaces/models/mappers/repositories/services/viewmodels/views split with no leaks;
  all six locale files have identical key sets; UI permission strings match the backend providers
  exactly.
  `venue/permission-constants.ts:24-45` · six locale files, key-for-key
- **The code labels its own gaps honestly.** Controllers state which transitions have no backing
  command; the CatalogPricing menu provider returns an empty list and explains why; the
  commercial-readiness disclaimer is hardcoded server-side in the DTO mapping so it cannot drift
  out of sync with reality.
  `ReservationsController.cs:16-20` · `SchedulableResourceMappingRule.cs:11-12`

---

## 5. Where the money stops

**Reservation lifecycle** — 12 states declared, only `Draft → Requested → Held` (T01–T03) plus the
walk-in fast path (T04) and background-job-only `Expired` are reachable:

```mermaid
flowchart LR
    D["Draft"] -->|T01| R["Requested"]
    R -->|T03| H["Held"]
    D -.->|T04 walk-in| H
    H -.->|background job only| EXP["Expired"]
    H -.->|"no command, no handler, no route"| WALL["PendingApproval · Confirmed · CheckedIn ·
Completed · PartiallyFulfilled ·
Cancelled · Rejected · NoShow"]
    WALL -.->|blocks| MONEY["Quote · Invoice · Deposit ·
Payment · Receipt · Refund
— zero lines of code"]
```

The revenue path is unreachable in both directions. Forward, the lifecycle stops at `Held` — there
is no Confirm, so nothing ever binds a price. Sideways, there is no Finance module at all:
`src/Modules` contains 17 directories and none of them is Finance. `Reservation.PriceSnapshotId` is
a field nothing writes.

Upstream of that wall there is a second, quieter break: **there is no availability search.**
Availability resolution exists but is private to the hold path — `IAvailabilityProjectionResolver`
has exactly one production call site. An operator cannot ask "what is free on Saturday"; the only
discovery mechanism in the product is to fire a hold and read the rejection. Two of the four
precedence layers (Blackout, MaintenanceBlock) have no HTTP surface at all, so a client cannot even
reconstruct the answer itself (`VEN-06`).

---

## 6. Built wrong, not just unbuilt

The most important distinction in this audit, and why the adversarial pass killed 17 of 30
escalated findings. Almost everything missing from Venue is *scheduled, documented and correctly
sequenced.* Only three things are shipped code that does not do what its own approved decision
record says it does.

### VEN-01 · P1 · security · `VENUE` + `PLATFORM`
**The monthly reservation quota fence is a verified no-op.**

`CreateHoldCommandHandler` reserves a `Venue.MaxReservationsPerMonth` slot before allocating
capacity and presents this as the D-22 both-or-neither fence. `TryReserveSlotAsync` returns `true`
with the comment *"No counter = no quota enforced"* when no counter row exists — and no row can
ever exist. `QuotaCounterProvisioner` is the only place in `src` that constructs a `QuotaCounter`,
and its map holds four entries, all Identity/Tenancy. Venue is absent, and the key shapes don't
even match: the map writes lowercase short names, the handler passes a dotted feature name.

Deeper still, the intended semantics are unmodelled — `QuotaCounter` has no period or reset column,
no monthly reset job, and `ConfirmReservationAsync` is never called, so `Used` never increments.
The sibling limits `Venue.MaxFacilities` and `Venue.MaxBookableResources` *are* enforced, through a
different and working pattern. The booking path is the lone outlier that picked the counter
mechanism without a counter.

**Verified directly:** `QuotaCounterProvisioner.cs:24-31` (4 entries, no Venue), `:80` (sole
construction site) · `QuotaCounterRepository.cs:85-90` (fail-open) · `QuotaCounterService.cs:61`
(fail-open catch) · `CreateHoldCommandHandler.cs:43,190` · `EditionSeeder.cs:1125,1349` · contrast
`CreateFacilityCommandHandler.cs:89`.

### VEN-02 · P1 · defect · `VENUE`
**The capacity compare-and-swap does not guard the decision it is supposed to protect.**

Inside the retry loop the active-allocation set is re-read and `ConflictEvaluator.Evaluate` runs;
only *afterwards* does the loop read the bucket and pass its version to the CAS. The CAS therefore
guards the bucket-read-to-bucket-write window, not the decision-to-commit window, and cannot detect
that the active set changed after evaluation. Three facts compound: the evaluator never takes
bucket state as an input, so the written `newQuantity` is never compared to `MaxConcurrentUsage`;
`Version` is deliberately not an EF concurrency token and a repo-wide grep for
`HasCheckConstraint` across all three venue modules returns zero, so nothing bounds
`ConsumedQuantity` at the database level; and the reservation only flips to `Held` after the CAS.

Correctness therefore rests on the losing racer's blocked `UPDATE` observing the winner's committed
reservation on retry — a function of isolation level and provider. Approved decision D-24 asserts
the protocol needs "no provider-specific isolation level for correctness." That guarantee is not
delivered. The fix is small and local: read the bucket version before evaluating, or re-evaluate
after the CAS succeeds and before commit.

**Verified directly:** `CapacityBucketAllocator.cs:58-93` (active re-read + Evaluate at loop top;
`GetOrCreateAsync` and `bucket.Version` after) · `ConflictEvaluator.cs:39-44` ·
`ResourceCapacityBucketConfiguration.cs:27-33` · `CreateHoldCommandHandler.cs:201,276,291` ·
Decision Register D-24.

### VEN-03 · P1 · business · `PROGRAM`
**Two live self-service plans advertise two products that have zero lines of code.**

`sports-pro` is seeded `isSelfService: true`, monthly + yearly + 14-day trial, labelled "Most
Popular," described as *"Facility booking, academy athlete management, and football intelligence
with generous quotas."* `sports-ultra` adds a lifetime tier promising *"Unlimited facilities,
athletes, and evaluation templates across every venue and academy program."* Both grant
`Academy.Enabled` and `FootballIntelligence.Enabled`. `src/Modules` contains 17 directories and
neither module exists; Athlete/TrainingGroup/TrainingSession appear in four files, all seed text.

The signup funnel actively steers here — the sports category sorts first, and the checkout gate
checks only deleted/retired/active/self-service flags. Nothing verifies that a granted `*.Enabled`
pack has an implementing module. A customer can complete self-service checkout today and receive
three setup screens. The engineering gap is documented in six places; the commercial exposure is
documented nowhere — a grep for `sports-pro` across `reports/` and `guides/` returns nothing.
**Fixable this week, no feature work required.**

**Verified directly:** `EditionSeeder.cs:436-451` (description `:440`, isSelfService `:447`, "Most
Popular" `:450`), `:460-476`, `:1350-1356`, `:1631-1641` · `ls src/Modules` → 17 dirs, no Academy,
no FootballIntelligence · `CreateSignupCheckoutSessionCommandHandler.cs:64-88` ·
`appsettings.Production.json:92`.

---

## 7. The rest of the register (24 further findings)

All P2 unless marked. Scope tag on every row.

### Blocks the operator journey

| ID | Scope | Title |
|---|---|---|
| VEN-07 | VENUE | Facility Resource Profile has no write screen anywhere, dead-ending setup |
| VEN-06 | VENUE | No availability search — the only way to discover a free slot is to fire a hold |
| VEN-08 | VENUE | CatalogPricing cannot be invoked, and no Finance module exists — Venue cannot take money |
| VEN-15 | VENUE | Blackouts and maintenance blocks are enforced against tables nothing can populate |
| VEN-18 | VENUE | Publish gate omits availability — a resource can go live with zero bookable minutes |
| VEN-21 | VENUE | Composite resources can be created and published in the UI but are unbookable by construction |

**VEN-07 detail.** Resource Builder makes `facilityResourceProfileId` required and offers only a
read-only search picker whose endpoint map contains LIST and nothing else. A case-insensitive grep
across all of `SCRIPE-Frontend/src` for
`operatingPolicy|usageTypes|opensAt|closesAt|setupBuffer|cleanupBuffer` returns **zero hits** — the
two field groups that clear the publish blockers are writable from nowhere in the app. Worse, the
create command makes operating-policy fields optional, so a Swagger-seeded bare profile is a
designed, reachable state producing blockers no screen can clear. Every pilot needs an engineer
with Swagger access. The pattern repeats one screen earlier: VenueProfile requires a `siteId` whose
OrganizationCore module also has no frontend.
*Evidence:* `ResourceBuilderView.tsx:200-209` · `facility-resource-profile-picker.endpoints.ts:9-11`
· `venue/di.ts:47` · `PublicationChecklistEvaluator.cs:35-45` · `FacilityResourceProfileCommands.cs:9-13`.

**VEN-06 detail.** The two availability query handlers are plain CRUD over calendar *definitions*;
`GetAvailabilityCalendarsQuery` takes Page/PageSize/ResourceId with no time range at all. Greps for
`SearchAvailab`, `FindAvailable`, `GetAvailableSlots`, `FreeBusy`, `CheckAvailability` return only
unrelated hits. The resolver's own interface doc concedes it is "not a general calendar/availability
query API." Step-1 break for scenarios S01, S02 and S08.
*Evidence:* `CreateHoldCommandHandler.cs:181` (sole call site) · `IAvailabilityProjectionResolver.cs:12`
· `AvailabilityCalendarQueries.cs:12-16`.

**VEN-08 detail.** `CatalogPricing.Application` contains exactly two `.cs` files, and
`AddCatalogPricingApplication` has an empty body. No `Commands/`, `Queries/`, `DTOs/`, and no
`CatalogPricing` directory under `Host/API/Controllers`. Yet the module ships 12 entities, 12 EF
configurations, 12 repositories, three-provider migrations and a 430-line pure `PricingEvaluator`
with 72 passing unit tests — zero production call sites. It even registers `/api/v1/catalog-pricing`
in the module registry and seeds ten capability permissions nothing enforces. Separately,
`src/Modules` holds 17 directories and none is Finance; `CustomerInvoice`, `PaymentRef`,
`DepositRequirement`, `RefundRef` return zero matches. The invoice/payment handlers that exist are
Entitlements' own SaaS-subscription billing, whose `Invoice.cs` disclaims reuse: "This is not a
tenant-customer business invoice." Build-order inversion: schema and engine landed a full slice
ahead of any way to invoke them.
*Evidence:* `CatalogPricing.Application` → 2 `.cs` files · `DependencyInjection.cs:15-20` · route
registered at `CatalogPricing.Infrastructure/DependencyInjection.cs:89-94` ·
`CatalogPricingPermissionProvider.cs:25-28` · `Reservation.cs:47-55` ·
`Entitlements.Domain/Entities/Invoice.cs:7-14`.

**VEN-15 detail.** Both entities are fully built — domain type, EF config, three-provider migration,
repository, UnitOfWork registration — and are read at write time as the highest-precedence safety
rule. But `grep "new Blackout|new MaintenanceBlock"` across the whole backend returns nothing, and
neither has a controller or a command handler. UC-FAC-010 has no write path. A closure is a safety
rule that can only ever be empty.
*Evidence:* `CreateAvailabilityExceptionCommandHandler.cs:108,132` ·
`AvailabilityProjectionResolver.cs:24-33`.

**VEN-18 detail.** The checklist applies exactly four checks and never asks whether an
`AvailabilityCalendar` or any `AvailabilityWindow` exists. `PublicationBlockerCodes` has six codes,
none availability-related. Combined with VEN-06, the normal outcome for a real tenant is a green
all-clear, a success-toned "Published" badge, and a resource open for exactly no time.
*Evidence:* `PublicationChecklistEvaluator.cs:14-63` · `PublicationBlockerCodes.cs:10-15`.

**VEN-21 detail.** The Resource Builder screen exposes composition, the checklist gates a composite
on having children, the as-built guide's own test script instructs operators to build one — and
`CreateHoldCommandHandler` rejects every composite outright before any availability work, with
`booking.compositeNotBookable`. The engine implements 2 of the 7 capacity models the blueprint calls
the core differentiator, which is what makes launch scenarios S04–S08 unrunnable.
*Evidence:* `CreateHoldCommandHandler.cs:158-165` · `ConflictEvaluator.cs:16-20` (its own scope
disclaimer) · `SchedulableResourceCommands.cs:20`.

### Correctness under load

| ID | Scope | Title |
|---|---|---|
| VEN-05 | VENUE | Lifecycle transitions are an unguarded in-memory read-then-write |
| VEN-09 | VENUE | The availability precedence resolver fails OPEN on partial overlaps |
| VEN-17 | VENUE | The double-booking guarantee has never once been executed |
| VEN-22 | VENUE | Idempotency keys are specified by all 42 use cases and implemented on one command |
| VEN-13 | VENUE | Calendar effective dates are stored with no DateTimeKind normalization |

**VEN-05 detail.** The status check runs *before* `BeginTransactionAsync`, then the status is set
with a plain assignment — no conditional UPDATE, no version guard, no lock. The module already owns
the correct shape (`TryExpireHeldReservationAsync`, `UPDATE … WHERE Status = Held`, called "the
linearization point") but the forward path does not use it. The `BookingHold` unique index is per
caller token, not per reservation. Two concurrent holds with different idempotency keys can both
pass, producing two active holds on one reservation and a false history row built from a stale
in-memory `fromStatus`.
*Evidence:* `CreateHoldCommandHandler.cs:143-153,201,276` · `RequestBookingCommandHandler.cs:65-84` ·
`ReservationRepository.cs:33-38` (the unused CAS shape) · `BookingHoldConfiguration.cs:20,32`.

**VEN-09 detail.** The class doc says each layer overrides earlier layers "for the portion of the
request it overlaps." The implementation is whole-interval binary: a one-minute `Open` exception
inside an eight-hour request opens all eight hours even when the base calendar is closed. Blackout
and maintenance share the behaviour but in the *safe* direction. Only the opening direction fails
open, invisible because every existing test constructs exceptions spanning the full request.
*Evidence:* `AvailabilityPrecedenceResolver.cs:11-13,45-63,69-116` ·
`AvailabilityPrecedenceResolverTests.cs:116-125`.

**VEN-17 detail.** A search for `Parallel.`, `Task.WhenAll`, `Interlocked`, `SemaphoreSlim`,
`Barrier` across all five venue test projects returns zero hits. The ceiling and the CAS token live
in different tables and no test exercises them together against a real database —
`CapacityBucketAllocatorTests` simulates staleness with a mocked `TryApplyDeltaAsync` returning 0.
The concrete bucket repository is never instantiated in any test, and the venue DbContexts are not
wired into the integration harness at all, so they would fail to resolve.
*Evidence:* grep over 5 test projects → 0 · `TestWebApplicationFactory.cs:39-49,83-111`.

**VEN-22 detail.** Only `CreateHoldCommand` takes an `IdempotencyKey`. `CreateBookingDraftCommand`
(7 params), `RequestBookingCommand`, all nine FacilityOperations commands, `DefineAvailability` and
`CreateAvailabilityException` take none. A retried draft creation produces a second Reservation with
a second generated number. Even the one implemented path is scoped without actor or TTL.
*Evidence:* `BookingCommands.cs:16-23,35-37,56-59` · `BookingIdempotencyRecordRepository.cs:15-16`.

**VEN-13 detail.** `DefineAvailabilityCommandHandler` assigns raw `DateTime` straight onto the
entity with no `SpecifyKind` and no timezone conversion, despite having already built a validated
`TimeZoneContext` in the same method. Every sibling path handles this correctly. The columns then
differ by provider, so the same request stores a different instant on PostgreSQL than on SQL
Server.
*Evidence:* `DefineAvailabilityCommandHandler.cs:62,112-113` ·
`PostgreSql/…AddAvailabilityAndBookingCore.cs:22-23`.

### Fences and boundaries

| ID | Scope | Title |
|---|---|---|
| VEN-10 | VENUE | Venue.Enabled gates commands only — all fourteen read endpoints stay live without the pack |
| VEN-16 | VENUE | Site and branch data-scope is unimplemented across every Venue handler |
| VEN-11 | VENUE + PLATFORM | Quota slot reservation is non-atomic, fails open, and can be released twice |
| VEN-19 | VENUE + PLATFORM | Distributed locks cover only the Create half of each uniqueness invariant |
| VEN-12 | VENUE + PLATFORM | Soft delete bypasses the RESTRICT foreign keys and jams the purge permanently |
| VEN-20 | PLATFORM | ResourceSchedulingBooking has a hard undeclared dependency on FacilityOperations |
| VEN-14 | VENUE | CapacityPolicy shipped as a three-field value object, losing effective-dating and priority |

**VEN-10 detail.** Every venue command implements `IRequireFeature`; none of the ten venue query
files does, and `FeatureCheckBehavior` short-circuits for anything that does not. The only
read-path reference to `Venue.Enabled` is the menu provider's workspace flag, which hides
navigation — the textbook hidden-menu-item, live-200-endpoint case. Realistic impact is the
downgrade path: a tenant moved off the pack loses writes but keeps full read access. Analytics and
CustomFields already feature-gate their queries, so the house pattern exists.
*Evidence:* `FeatureCheckBehavior.cs:45-48` · `FacilityQueries.cs:12,21` ·
`EditionSeeder.cs:1122,1842,2014`.

**VEN-16 detail.** All 42 use-case specs carry the same scope row: "Actor tenant plus authorized
legal entity / business unit / branch / site / resource scope." Only the tenant half is enforced. A
grep for `SiteScope|BranchScope|DataScope|AuthorizedSites|IScopeResolver` across the whole module
returns zero. Any actor with `reservations.create` can book any resource in the tenant. Scenario
S18 (permission-scoped branch) cannot pass.
*Evidence:* grep → 0 across ResourceSchedulingBooking · `CreateBookingDraftCommandHandler.cs:60-65`.

**VEN-11 detail.** `TryReserveSlotAsync` reads, checks, increments and saves with no CAS, no row
lock, no concurrency token, so EF emits last-write-wins and two concurrent reserves at `Max−1` both
pass. `QuotaCounterService` wraps the call in a catch returning `true`, commented "Fail-open: don't
block creates if counter system fails." Separately, `CreateHoldCommandHandler` can release the same
slot twice down the rejection path.
*Evidence:* `QuotaCounterRepository.cs:79-124,143-157` · `QuotaCounterConfiguration.cs:13-27` ·
`QuotaCounterService.cs:52-63`.

**VEN-19 detail.** The acquire pattern in every Create handler is correct — per-tenant key,
prefix-disjoint, commit inside the lock scope. The gap is coverage: all three Update handlers run
the same check-then-write with no lock, so a concurrent Create and Update on the same Code/Name are
unserialized, producing the unhandled 500 the Create handler's own comment says it was added to
prevent. The default lock implementation is also in-memory per-process.
*Evidence:* `Core.Infrastructure/DependencyInjection.cs:412-423` ·
`CreateVenueProfileCommandHandler.cs:67-113` vs `UpdateVenueProfileCommandHandler.cs:50-66`.

**VEN-12 detail.** `BaseDbContext` converts every Deleted state on an `ISoftDeletable` into
Modified + `IsDeleted = true`, so a delete never touches the FKs. Every FK into
`SchedulableResource` is `Restrict`, but `DeleteSchedulableResourceCommandHandler` guards only
against child resources — never against Held/Requested/Draft reservations. Both FacilityOperations
siblings *do* guard. Second-order: the cleanup job later hard-deletes past retention via
`ExecuteDelete` and the RESTRICT FK refuses, so the row jams forever.
*Evidence:* `BaseDbContext.cs:422-429` · `DeleteSchedulableResourceCommandHandler.cs:50,55` ·
`ReservationConfiguration.cs:25-28`.

**VEN-20 detail.** All three modules declare the same workspace key and feature flag — coherent as
packaging. As a deployment unit it is not: each module registers behind an independent server-role
check, and `IFacilityResourceProfileReader` is registered only inside `AddFacilityOperationsModule`
while being a hard constructor dependency of three ResourceSchedulingBooking handlers. Deploy one
without the other and it surfaces as a 500, not a startup failure.
*Evidence:* `ModuleRegistration.cs:150-166` ·
`FacilityOperations.Infrastructure/DependencyInjection.cs:58-60` ·
`CreateSchedulableResourceCommandHandler.cs:19,29`.

**VEN-14 detail.** Blueprint §18 specifies a tenant-isolated aggregate keyed by ResourceId with
optional UsageTypeId, EffectiveFrom, EffectiveTo and Priority. What shipped is an owned VO with
three fields, table-split onto `SchedulableResource`, with no key, no dates and no priority — one
capacity rule per resource, forever. UC-FAC-007's stated goal is unreachable without a schema
change.
*Evidence:* `CapacityPolicy.cs:9-22` · `SchedulableResource.cs:44` · no `CapacityPolicyConfiguration`,
no DbSet · `CreateHoldCommandHandler.cs:170,199`.

### Frontend

| ID | Scope | Title |
|---|---|---|
| VEN-23 | VENUE | Resource Builder renders a load failure as "you have no resources" |
| VEN-24 | VENUE | The 100-item cap silently reparents orphaned children as false top-level roots |
| VEN-25 | VENUE + PLATFORM | Zero frontend tests for the venue module, and CI does not run on this branch |

**VEN-23 detail.** `useResourceBuilderViewModel` catches every load failure, sets
`error='load-failed'`, leaves `tree=[]` — and the view never reads `error`. Because the failure is
swallowed in the viewmodel, `ModuleErrorBoundary` never fires. A 5xx or network drop renders the
success empty state "No schedulable resources yet" with no retry affordance. The publish checklist
is also not reset between targets. The house `generic-crud-view` already solves both.
*Evidence:* `useResourceBuilderViewModel.ts:18,22,26-28,86-87` · `ResourceBuilderView.tsx:166-175` ·
`generic-crud-view.tsx:942-943`.

**VEN-24 detail.** The viewmodel fetches one page of 100 and discards the `totalCount`/
`hasNextPage` the repository already returns. `buildResourceTree` treats any node whose parent id
is absent from the loaded map as a ROOT. At 300 resources, 200 are invisible with no indication and
every loaded child whose parent fell outside the page renders at depth 0 — a wrong hierarchy
presented confidently, worse than a truncation notice. No search on the screen.
*Evidence:* `useResourceBuilderViewModel.ts:8-12,24-25` · `resourceTree.ts:4-10,24-31`.

**VEN-25 detail.** Vitest and Playwright are configured, 20+ core test files exist, and sibling
modules each ship a `presentation/__tests__` folder. There is no test of any kind under
`src/modules/venue`, and the two e2e specs cover only login and admin-management. Nothing covers
`buildResourceTree`'s orphan behaviour or the cycle-exclusion rule that has an explicit backend
counterpart.
*Evidence:* 49 files, no `*.test.*` · `e2e/` holds `login.spec.ts` and `admin-management.spec.ts` ·
`backend-ci.yml:3-6,27-39`.

### Record-keeping

| ID | Scope | Title |
|---|---|---|
| VEN-04 | PROGRAM | The execution ledger has zero rows for Wave 2B |
| VEN-26 | PROGRAM | The binding Decision Register records a command that was never delivered |
| VEN-27 | VENUE (P3) | Assorted structural nits worth one cleanup pass |

**VEN-04 detail (P1).** `CLAUDE.md` §3 and §11 state that current status lives *only* in the
execution ledger and the current handoff. A full-file grep for "2B" across all 1,253 ledger lines
returns zero hits, and its heading sequence jumps from 2026-07-26 straight to 2026-08-10 —
skipping exactly the Venue build window, in which roughly 30 backend commits built all three
modules. The ledger was created one day *before* the first Venue commit, so its own backfill
disclaimer does not cover the gap. The compounding problem: the co-designated handoff, updated
three days after the Venue build finished, heads its forward section "not yet started, no direction
chosen." An agent following the §0 start order reads both authorities and concludes Venue is
greenfield. The one document that actually knows where Venue stands
(`SCRIPE_Wave2B_MASTER_NEW_CHAT_HANDOFF_2026-08-08.md`, which carries an exact next work package and
even withdraws its own earlier recommendation) is referenced by neither.
*Evidence:* `EXECUTION_PROGRESS_LEDGER.md` grep '2B' → 0/1253 lines · `AGENT_HANDOFF_CURRENT.md:3,47,51`
· grep 'Wave2B_MASTER' in both → 0.

**VEN-26 detail.** The register declares itself binding — "changing one requires an explicit
superseding entry, not a silent edit" — yet its final changelog row describes Slice C's first work
package as delivering `CalculateQuoteCommand`. A repo-wide grep finds that name only inside two doc
comments describing it as unbuilt. The project caught this itself (the master 2B handoff lists it
as stale claim #1) but the register was never corrected.
*Evidence:* Decision Register `:3,6-7,1209` · `PriceQuote.cs:10` · `CatalogPricing.Application` → 2
files.

**VEN-27 detail.** `SchedulableResource.Name` uniqueness is enforced in application code with no DB
index on any provider (the VenueProfile sibling has exactly that index, with a written rationale).
`GetOrCreateAsync` calls `SaveChangesAsync` from a read-shaped method inside the caller's open
transaction, flushing the whole change tracker — harmless only because of current call ordering.
Plus a handful of smaller items.
*Evidence:* `SchedulableResourceConfiguration.cs:13-16` vs `VenueProfileConfiguration.cs:20-28` ·
`ResourceCapacityBucketRepository.cs:38-53`.

---

## 8. What the verification pass killed

The most encouraging thing in this audit. Nearly every killed finding died the same way: an auditor
read a real gap and filed it as a defect, and the verifier produced the plan entry, code comment, or
guide paragraph that already declared it. **The codebase's honesty about what it has not built is
excellent.** The one place that honesty breaks down is the status ledger — which is why VEN-04
survived while three sibling documentation findings did not.

| Filed as | Was | Why it died |
|---|---|---|
| Lifecycle stops at Held | P0 | Restates the audit's own baseline. Planned and sequenced in four places; the as-built guide says verbatim "This is not a bug." |
| Recurring series has zero code | P0 | True by exhaustive grep, but correctly sequenced — Slice D depends on Slice C, which is essentially unstarted. |
| Agreements have a dangling cross-module reference | P0 | `CustomerAgreementRate.AgreementId` is a nullable, indexed, deliberately never-FK'd id — exactly the seam AGENTS.md §6.1 mandates. |
| No availability search | P0 | Every fact reproduced, but P0 in this repo is a security/integrity class; no dependent consumer exists to be harmed. Retained at P2 as VEN-06. |
| Active-allocation filter excludes Confirmed/CheckedIn | P1 | The auditor never opened the interface doc comment that states verbatim why only Held is queried today. |
| 20 of 43 §18 entities have zero code | P1 | A grep for the exact class name cannot survive a rename. `UsageType` ships as `FacilityResourceUsageType`, fully built. |
| ResourceAllocation does not exist | P1 | The allocation rows are the Reservation rows, documented as such by the repository method the conflict engine consumes. |
| NamedResourceUnit collapsed into scalar columns | P1 | Fabricated causal story — `UnitCount`/`NamedUnitLabel` back PooledUnits (S05), a different shipped taxonomy entry from named units (S06). |
| Publication status enforces nothing | P1 | Premise inverted — the codebase asserts the opposite in three places, including a server-hardcoded disclaimer rendered verbatim in the UI. |
| Venue locales missing from the eager registry | P1 | Real omission, but the symptom is falsified by loading gates the auditor never checked — raw-key first paint is unreachable. |
| Concurrency tests recorded DEFERRED but never written | P0 | The DEFERRED values sit in a forward-looking plan's "Runnable now?" column; both cited exit-gate items are unchecked. Gap retained inside VEN-17. |
| Bucket first-use race has no test | P1 | False — a rollback/release test exists and asserts the intended behaviour. |
| No integration test for any vertical slice | P1 | Confirmed and worse than stated, but consistent with recorded decision D-06. Folded into VEN-17. |
| SchedulableResource.Name has no DB unique index | P1 | Confirmed, but already recorded and classified by a prior in-repo audit. Demoted into VEN-27. |
| The handoff presents Wave 2B as never started | P1 | Citation truncates one clause early — the handoff explicitly tells the reader to re-verify rather than trust it. |
| Recovery ledger asserts Slices B–F have zero code | P1 | True when written — it closed 69 minutes before the first Slice B commit — and the file states its own append-only convention. |
| The 2B pivot is recorded nowhere | P1 | False. Four documents record it, two at slice-and-entity granularity, including one handed to the auditor as an input. |

---

## 9. Does it follow the blueprint and the plan?

Venue is the whole of Wave 2B: Slice 0 (platform), A (venue foundation), B (availability, booking,
conflict engine), C (pricing and finance), D (recurrence and agreements), E (day-of-operation), F
(insight and hardening). The plan itself is honest — **70 unchecked exit-gate items, zero checked,**
so it never falsely marks a gate passed.

- **Slice A shipped and is demonstrable — except its own exit gate.** "JOURNEY 1 demonstrable end to
  end" cannot pass while Facility Resource Profile has no screen (VEN-07). EN/AR parity holds; RTL
  verified per the design-bar work.
- **Slice A's aggregates are partly substituted.** `Amenity`, `ResourceDependency`,
  `NamedResourceUnit` have no code. `UsageType` and `ResourceOperatingPolicy` shipped as owned types
  on FacilityResourceProfile rather than standalone aggregates — a defensible simplification, but a
  deviation nobody recorded.
- **Slice A's named commands became generic CRUD.** The plan lists `ActivateVenueCommand`,
  `SuspendVenueCommand`, `ArchiveFacilityCommand`, `ChangeResourceOperationalStatusCommand`,
  `DefineUsageTypeCommand`, `ConfigureResourceCompositionCommand`, `SetCapacityPolicyCommand`,
  `SetPreparationTurnaroundCommand`. What shipped is Create/Update/Delete per entity. `CLAUDE.md` §9
  explicitly forbids generic-CRUD-ing explicit state machines.
- **Slice A's permission model diverged.** The plan specifies 10 `facility-operations.*`
  capabilities × `{view|manage}` plus per-capability `FacilityOperations.{Capability}.Enabled`
  gates. What shipped is 12 generic resource CRUD permissions and one shared `Venue.Enabled` flag —
  reasonable and documented in the guide, but the plan was never amended to match.
- **Slice B's exit gate is not close.** Requires S02, S04, S05, S06, S07, S08, S17 to pass and
  "JOURNEY 3 (capacity models) demonstrable." The engine implements 2 of 7 capacity models, so
  S04–S08 are structurally unreachable. Also requires concurrency tests "written, compiled, recorded
  DEFERRED" — not written.
- **Slice B's frontend is entirely absent.** Availability Calendar Setup, Operations Calendar, New
  Booking Workspace (the resource/time grid primitive) are all specified and none exists.
- **Slices C, D, E, F have not started,** which is correct sequencing — C depends on B, D on C.
  Nothing in the program claims otherwise.
- **Against the blueprint's own MVP table (§1),** of the 11 REQUIRED_R1 capability rows, one is
  fully operator-usable, one is partial, six have no domain code at all: recurring series,
  block-booking agreements, check-in/no-show, incidents, utilization/revenue dashboards, payments.

**The honest summary:** Venue follows the blueprint's *architecture* faithfully and its *scope
sequence* faithfully. Where it diverges is at the level of individual aggregates and command names
inside Slice A, and those divergences were never written down — the same failure mode as the
missing ledger rows, one level lower.

---

## 10. What to do next, in dependency order

| # | Effort | Scope | Action | Why |
|---|---|---|---|---|
| 1 | S | PROGRAM | Close the commercial exposure and repair the status record: set `isSelfService:false` on `sports-pro`/`sports-ultra` until Academy/FootballIntelligence exist, or strip both descriptions and remove the `Academy.*`/`FootballIntelligence.*` grants. Add the Wave 2B rows to the ledger and point the current handoff at the master 2B handoff. | Needs no feature work. |
| 2 | M | VENUE | Make the capacity CAS structurally correct: read bucket versions before `ConflictEvaluator.Evaluate`, or re-evaluate after CAS writes and before commit. Add a CHECK constraint bounding `ConsumedQuantity`. | The invariant the whole module exists to protect. |
| 3 | S | VENUE | CAS-guard the forward lifecycle transitions: add `TryTransitionStatusAsync(id, from, to)` mirroring `TryExpireHeldReservationAsync`; use it in `RequestBooking` and `CreateHold`; add a filtered unique index on active `BookingHold` per reservation. | Small, local, same files as step 2. |
| 4 | M | VENUE + PLATFORM | Make the reservation quota fence real, or delete the pretence: switch to the `IFeatureChecker.GetLimitAsync` + count-under-lock pattern the facility/resource handlers already use, or wire `Venue.MaxReservationsPerMonth` into `QuotaCounterProvisioner` with a period column and reset job. | Advertised, seeded, billed limit currently a no-op. |
| 5 | S | VENUE | Fix the two availability correctness defects: segment the precedence resolver by actual overlap instead of whole-interval; normalize `EffectiveFrom`/`EffectiveTo` through the existing `TimeZoneContext`. | Must be right before search is built on top. |
| 6 | M | VENUE | Give the module a real verification floor: wire the three venue DbContexts into `TestWebApplicationFactory`; add tenant-isolation regression tests; write the §8.2 concurrency tests. | So steps 2–5 are provably correct. |
| 7 | M | VENUE | Ship the Facility Resource Profile screen — pure frontend, backend already complete. | Unblocks Slice A's own exit gate; removes the Swagger-and-an-engineer dependency from every pilot. |
| 8 | L | VENUE | Build availability authoring and availability search: `SearchResourceAvailabilityQuery`, `CreateBlackoutCommand`, `CreateMaintenanceBlockCommand` + controllers; add an availability gate to the publish checklist; availability-calendar frontend. | Everything downstream depends on it. |
| 9 | L | VENUE | Complete the booking lifecycle T05–T17 and give it a UI: Confirm, Reject, Cancel, CheckIn, Complete, MarkNoShow, ExtendHold, ReleaseHold, each on the CAS transition from step 3. | This is the revenue path. |
| 10 | L | VENUE | Build the CatalogPricing Application layer and a minimal Finance slice: `CalculateQuoteCommand` over the existing `PricingEvaluator`, CRUD for the catalog entities, Finance module. | Converts six stranded entities and a tested pricing engine into revenue. |

---

## 11. Is Venue the right first business module?

This is the one section that deliberately looks outside Venue, because the question demands a
comparison. Even so, the comparison cannot actually be run: `src/Modules` contains exactly 17
directories and neither Academy nor FootballIntelligence is among them. `SCRIPE-Frontend/src/modules`
has no academy folder and no academy route. Athlete, TrainingGroup, TrainingSession and Enrollment
appear in four files across the entire backend, every one of them Entitlements, Compliance or
onboarding seed text. Choosing academy as the first perfect business module would mean starting from
nothing.

Three arguments for Venue specifically:

1. **It is the module already being sold.** The live `sports-pro` plan's first advertised capability
   is facility booking. Every other pillar in that description is vapour. Finishing Venue is the
   only path that makes an existing paid plan honest.
2. **It is upstream of both other verticals.** Academy's `TrainingSession` is specified to reference
   a `ReservationOccurrence`; Football Intelligence sits above both. Perfecting Venue is a
   prerequisite for them, not an alternative to them.
3. **Its failures are concentrated and enumerable.** Only three findings in this entire audit are
   genuine "built wrong" rather than "not built yet": the CAS ordering, the dead quota fence, and the
   availability fail-open. Everything else is a scheduled slice or a P2 cleanup — a tractable target.

**The caveat that matters:** at 18% build coverage, "first perfect business module" is roughly two
full slices of work away (steps 7–10 above), not a polish pass. Approving Venue as the flagship
means approving *finishing Slice B and Slice C*, not just hardening what exists.

The one thing that should not wait for that work is step 1. The commercial exposure and the silent
status ledger are both fixable this week, and neither requires writing a feature.

---

## Method

Nine independent audit passes — blueprint entity catalogue, use cases and launch scenarios, backend
architecture, security, frontend, data and migrations, business readiness, tests and gates, plan and
documentation conformance — run against `scaling/wave2` at commit `2ecc656`. Every P0/P1 finding was
then handed to a separate verifier instructed to refute it and to default to "refuted" when it could
not independently confirm the claim from source. 30 escalations went in; 13 survived. The three P1
engineering findings were additionally re-verified by hand against the cited files.

**Scope note.** No module other than Venue was audited. Of the 27 confirmed findings, 18 are Venue
code and carry the score; 6 have their root cause in `Entitlements`, `Core.Infrastructure`, `Host` or
repo CI; 3 are commercial or record-keeping. The 34% headline is computed over the 18. No code was
modified.
