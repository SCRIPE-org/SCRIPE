# SCRIPE Wave 2B — Risk, Dependency, and Carryover Register

> **Status:** Stage-2 planning artifact. Live document — update as risks close or emerge.
> **Created:** 2026-07-27
> **Priority classes** (Phase 1 report §17.1): **P0** critical (security, corruption, tenant leakage)
> · **P1** release-blocking · **P2** near-critical, needed before the dependent slice ·
> **P3** quality debt · **P4** deferred.

---

## 1. Risk register

| ID | Risk | Class | Slice | Status |
|---|---|---|---|---|
| R-01 | No concurrency primitive exists | P1 | 0/B | Mitigated by design |
| R-02 | Race tests unrunnable without Docker | P1 | B | Accepted, deferred |
| R-03 | CLI generator emits cross-tenant-unsafe modules (CO-02) | **P0-class** | 0 | Fix approved |
| R-04 | Background jobs silently lose tenant context | **P0-class** | B/D | Mitigation mandated |
| R-05 | No generic idempotency | P1 | 0 | Fix in Slice 0 |
| R-06 | No timezone layer in either repo | P1 | 0 | Fix in Slice 0 |
| R-07 | No cross-module read contracts | P1 | 0 | Fix in Slice 0 |
| R-08 | Feature-gate test silently skips new modules | P1 | 0 | Fix in Slice 0 |
| R-09 | Seeder parity test hard-fails on new keys | P2 | A | Handled in Slice A |
| R-10 | No scheduler UI primitive | P2 | B | Build cost accepted |
| R-11 | Edge cases without resolution — 2 decided, 7 still blocking | P2 | C/E | **Partly open** |
| R-12 | Cross-module ban unenforced in CI | P2 | 0 | Mitigation proposed |
| R-13 | Phase 1 evidence register is empty | P2 | — | Recorded, not remediated |
| R-14 | Wave 2A closure evidence deleted from working tree | P2 | — | RESOLVED |
| R-15 | `resource` name collision with RBAC vocabulary | P3 | B | Naming decision D-20 |
| R-16 | Blueprint specification is largely boilerplate | P2 | all | Authored in these plans |
| R-17 | No automated RTL or EN/AR visual check | P2 | all | Manual gate per slice |
| R-18 | Four modules in one wave is large scope | P2 | all | Slice sequencing |
| R-19 | `AnalyticsRecorder` stamped raw `TenantId` instead of `EffectiveTenantId` | P1 | 0 | RESOLVED |
| R-20 | `scripe new-feature` (a module's 2nd+ entity) never tenant-stamps, feature-gates, or searches correctly | **P1** | A | Mitigated by hand-audit; template unfixed |
| R-21 | Every multi-word controller app-wide only matched PascalCase URLs; every frontend endpoint constant calls kebab-case | **P1** | A | RESOLVED |
| R-22 | Slice A modules never wired into `ModuleRegistration.cs`, plus AFD301 mapper collision and missing permissions — none caught by build/unit tests | **P1** | A | RESOLVED |

---

### R-01 — No concurrency primitive exists

**Evidence (VERIFIED):** `Entity<TId>` and `AuditableEntity<TId>` declare no concurrency token. Only
3 real `IsRowVersion()` mappings repo-wide (`SignupSessionConfiguration.cs:38`,
`CommissionChargeAttemptConfiguration.cs:24`, `RecurringBillingAttemptConfiguration.cs:26`). ~60 DTOs
carry an inert `RowVersion` that no handler reads. `ETagMiddleware` is GET-only.

**Impact:** the atomic conflict engine — Wave 2B's central integrity guarantee — has nothing to build
on.

**Mitigation (D-08 as amended by D-24):** the CAS target is now concrete. `CapacityLedgerEntry` is
append-only and cannot itself be a CAS target; the mutable versioned record is
**`ResourceCapacityBucket`** keyed `(TenantId, ResourceId, BucketStartUtc)` with an int `Version`,
30-minute buckets for locking only, deterministic lock ordering, a 3-attempt retry limit, and a
CAS-guarded hold expiry. Provider-neutral: `UPDATE … WHERE Version = @observed` behaves identically
on all three providers. Adding `RowVersion` to the shared base entity is explicitly rejected (would
rewrite migrations for all 14 existing modules).

**Residual:** correctness under real contention is unproven until R-02 clears. The protocol's *logic*
(lock ordering, bucket decomposition, retry limit, stale-version handling) is unit-testable now; only
true parallel execution is deferred.

---

### R-02 — Race and isolation tests unrunnable

**Evidence (VERIFIED):** all persistence-level tests live in `API.IntegrationTests`, which requires
Testcontainers. `TenantQueryFilterTests` and `RuntimeArchitectureTests` are inside it.

**Impact:** Facility §8.2's bar — "100 parallel requests produce exactly one confirmed allocation" —
cannot be executed. Neither can cross-tenant persistence denial.

**Mitigation:** the conflict decision is a **pure function**, so the logic is provable in the runnable
lane. Race tests are written, compiled, and reported `DEFERRED ENVIRONMENT VALIDATION`.

**Residual, stated plainly:** Wave 2B can close with its central concurrency guarantee **logically
proven but not empirically proven against a real database**. This is a required pilot gate, not a
closed item. It must not be described as passing.

---

### R-03 — CLI generator emits cross-tenant-unsafe modules (CO-02)

**Evidence (VERIFIED in template source):** `Entity.cs.hbs` has no `TenantId` and no
`ITenantAwareEntity`; `CreateEntityCommandHandler.cs.hbs` never stamps `TenantId`;
`EntityCommands.cs.hbs` declares no `IRequireFeature`. `DbContext.cs.hbs:43` **does** emit
`ApplyTenantFilters`.

**Compound failure:** `BaseDbContext.ApplyTenantFilters` selects entities **by presence of a
`TenantId` property** (`BaseDbContext.cs:279`), so a generated entity is silently skipped by the
filter and its writes are unstamped. No exception, no log.

**Impact:** Wave 2B scaffolds four modules. Unremediated, this is cross-tenant exposure by
construction.

**Mitigation (D-07, approved):** fix the three templates in Slice 0 with focused generator tests,
plus a hand-audit checklist (Implementation Plan §9) for the defects deliberately left unfixed.

---

### R-04 — Background jobs silently lose tenant context

**Evidence (RECOVERED, `SCRIPE_Wave2A_TenantIsolation_Decision_And_Fix.md`):** jobs run in a bare
`CreateScope()` with no `HttpContext`; `ICurrentUser.TenantId` is null; the filter degrades to
`TenantId == null`. Historical damage: `PluginDataCleanupJob` **deleted rows nightly**;
`PayoutBatchJob` excluded every tenant's purchases.

**Wave 2B exposure:** hold-expiry job and occurrence-generation job run in exactly this context.

**Mitigation (mandated):** explicit `IgnoreQueryFilters()` with an explicit tenant loop, plus
compare-and-swap on status so a stale job cannot mutate an advanced state. A test asserts the expiry
job cannot release a `Confirmed` allocation.

**Note:** seeders were flagged but never deep-audited in Wave 2A. Carried as C-05.

---

### R-05 — No generic idempotency

**Evidence (VERIFIED):** `InboxMessage` is mapped and DDL-provisioned but **nothing writes it**; the
sole reader is `OutboxCleanupJob`. `IntegrationEventConsumer` has no dedupe. `AnalyticsRecorder` uses
read-then-write on a deliberately non-unique index.

**Impact:** Release 1 demands zero duplicate business effects from retries.

**Mitigation (D-09):** command-level idempotency record with a unique `(TenantId, IdempotencyKey)`
index, applied to six Wave 2B commands. Inbox activation is carried as C-01, not Wave 2B scope.

---

### R-06 — No timezone layer

**Evidence (VERIFIED):** `Site.TimeZone` is an unvalidated `string?` (`Site.cs:18`). No
`TimeZoneInfo` in domain code; no `date-fns-tz` in the frontend; frontend has UTC-only helpers.

**Impact:** every booking interval, recurrence rule, and availability window depends on correct
local↔UTC conversion. DST errors here corrupt bookings silently.

**Mitigation (D-10):** Slice 0 time kernel with validated IANA ids, half-open intervals, and a
declared, tested DST policy (ambiguous → earlier instant; nonexistent → rejected).

---

### R-07 — No cross-module read contracts

**Evidence (VERIFIED):** `ISiteRepository`, `IPartyRepository`, `IStaffMemberRepository` are all
module-internal. `IAnalyticsRecorder` lives in `Analytics.Application`, referenced by no module.

**Impact:** Wave 2B cannot legally read Site, Party, or Staff, nor emit analytics events, without
violating `AGENTS.md` §6.1.

**Mitigation (D-12, tightened by D-25):** four Core abstractions — `ISiteReader`, `IPartyReader`,
`IStaffReader` fail closed with no permissive no-op default; a missing mandatory registration fails
composition or returns `ModuleDependencyUnavailable`, and a missing reader can never make a foreign
reference appear valid. Only `IAnalyticsRecorder` may use the approved telemetry-degradation no-op
fallback, since a missed analytics event has no correctness or tenant-isolation consequence.

---

### R-08 — Feature-gate test silently skips new modules

**Evidence (VERIFIED):** `FeatureGatePolicyTests.AssembliesToScan` is a hard-coded 14-assembly list
(`FeatureGatePolicyTests.cs:18-34`). **`Analytics.Application` is already missing from it** — a
pre-existing hole.

**Impact:** unregistered Wave 2B assemblies would pass the gate policy without any gate.

**Mitigation:** Slice 0 replaces the hand-kept list with deterministic discovery over the test
assembly's own `ProjectReference` set (filtered to `*.Application`), which already includes
`Analytics.Application`, and adds a regression test asserting no currently known Application
assembly is missing from the discovered set. The four Wave 2B assemblies do not exist yet — they
are picked up automatically at their Slice A / Slice C creation checkpoints with no test-file edit.

**Secondary weakness (accepted):** the rule excludes by bare type name, so a Wave 2B command sharing
a name with an excluded command is silently ungated. Naming is checked during hand-audit.

---

### R-11 — Edge cases without resolution *(PARTLY OPEN)*

**Evidence (VERIFIED):** Facility §33 lists EC-001..EC-035; all 35 "resolutions" are one identical
placeholder sentence. Real resolutions exist for ~15 cases in Part II §10.8, under different ids.

**Decided 2026-07-27:** EC-023 → **D-21** (re-evaluate authorization at command execution; fail the
confirm, keep the hold). EC-027 → **D-22** (reservation-based quota; the hold is the entitlement
boundary, not the quote). Both were the Slice-B/C blockers.

**Still unresolved and blocking:**

| Edge case | Blocks | Question |
|---|---|---|
| EC-003 leap-day recurrence | D | Feb-29 in non-leap years: skip or move to Feb-28? |
| EC-015 customer merge with open invoices | C/E | Merge behaviour for open receivables |
| EC-021 wrong-currency manual payment | C | Reject or record with explicit conversion? |
| EC-022 refund exceeds captured amount | E | Hard reject or approved-exception path? |
| EC-033 deposit across several reservations | C | Allocation policy |
| EC-034 credit used then booking cancelled | E | Credit restoration policy |
| EC-035 maintenance shortened after rebooking | E | Auto-restore or leave rebooked? |

**Recommendation:** decide the remaining seven before Slices C and E close. Each becomes a Decision
Register entry. **A slice must not be declared complete while an edge case it owns is unresolved** —
that would be a false completion claim.

---

### R-12 — Cross-module ban unenforced in CI

**Evidence (VERIFIED):** `BE-021` exists only in the Node CLI scanner
(`arch-check-scanner.ts:851`). Backend CI (`.github/workflows/backend-ci.yml`) runs `dotnet test`
only. No NetArchTest or ArchUnitNET package exists anywhere.

**Impact:** the currently-clean module graph can regress without CI noticing.

**Mitigation (proposed, small):** run `scripe arch-check` in the Wave 2B verification loop every
slice. Adding it to CI is a repo-wide change outside Wave 2B scope — carried as C-04.

---

### R-13 — Phase 1 evidence register is empty

**Evidence (VERIFIED):** 1,099 `TBD` in 1,871 lines. All gates `G1..G10` and all DoD checkboxes are
unfilled.

**Impact:** the "zero blocking P0/P1" precondition cannot be evidenced from the authority document.
Independently, discovery found the one named P0 already fixed and CO-02 as the only open carryover.

**Position:** recorded honestly. Wave 2B proceeds on repository evidence, not on the empty register.
No claim of "Phase 1 COMPLETE AND VERIFIED" will be made.

---

### R-14 — Wave 2A evidence deleted from the working tree

**Evidence (VERIFIED):** commit `cb5f962` deleted 16 `reports/` files including all Wave-2A closure
evidence, the Entitlements gates/quotas review, the Entitlements decomposition map, and the
brand/design authority trio. All recoverable via `git show cb5f962^:<path>`.

**Impact:** the current tree presents as if Wave 2A evidence never existed. The
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` at HEAD is a different, frontend-only ledger.

**RESOLVED 2026-07-27.** Five load-bearing files restored to `reports/archive/wave-2a/`:
`SCRIPE_Wave_2A_Final_Forensic_Closure_and_Pre_2B_Readiness_Report.md` ·
`SCRIPE_Wave2A_TenantIsolation_Decision_And_Fix.md` ·
`SCRIPE_Entitlements_Gates_Quotas_UI_Super_Review_2026-07-18.md` ·
`SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md` · `SCRIPE_Execution_Progress_Ledger.md`.

Each carries a `RECOVERED HISTORICAL EVIDENCE` header stating it is **not** current implementation
authority and that the Docker `NO-GO` verdict inside is historical, superseded by D-06. The other 11
deleted files were **not** restored — restoring blindly would reintroduce superseded framing.

---

### R-16 — Blueprint specification is largely boilerplate

**Evidence (VERIFIED):** Facility §18 and Appendix A field tables use one repeated sentence and
enumerate **no** status enum members; §30.1's 250 test rows share one acceptance sentence; §31's 8
slices share one checklist; §32's 140 stories are identical and self-declare replacement; §33's 35
resolutions are identical; §25 repeats 5 of 7 rows across all screens; §29 has no numeric target.

**Impact:** the blueprints cannot be executed literally. Roughly half of what looks like
specification is a template.

**Mitigation:** these seven planning documents author the missing specificity — state machine,
transitions, invariants, index design, key strings, slice gates, test matrix. Where a product answer
is genuinely absent, it is raised as R-11 rather than invented.

---

### R-18 — Four modules in one wave

**Impact:** `FacilityOperations`, `ResourceSchedulingBooking`, `CatalogPricing`, `Finance` — plus a
new frontend workspace and a bespoke scheduler primitive — is a large surface for one wave.

**Mitigation:** vertical slices with independent exit gates; a checkpoint after each; `CatalogPricing`
and `Finance` deferred to Slice C rather than built up front; Documents and Workflow deferred
entirely (D-14).

**Residual:** Slice B is the largest and highest-risk. If it overruns, Slices D–F are the natural
scope-reduction candidates — that is the user's call, not the implementer's.

---

### R-19 — `AnalyticsRecorder` stamped raw `TenantId` instead of `EffectiveTenantId` — RESOLVED

**Evidence (VERIFIED):** found during the Slice 0 `IAnalyticsRecorder` promotion (D-12): after moving
the interface to `Core.Application.Abstractions`, `Analytics.Infrastructure/Recording/
AnalyticsRecorder.cs:80` still read `_currentUser.TenantId` (the admin's raw JWT home-tenant claim)
rather than `_currentUser.EffectiveTenantId` (`ContextTenantId ?? TenantId`) — the exact class of bug
CO-02/D-07 fixed in the CLI generator templates, but pre-existing in shipped Analytics code. Deliberately
left unfixed at the Slice 0 checkpoint (out of the approved narrow scope) and flagged as a new P1
carryover for this pre-Slice-A pass.

**Impact:** a system admin recording an analytics event while acting under an `X-Tenant-Context`
drill-down would have the event mis-attributed to their own home tenant instead of the tenant they were
actually operating on — an analytics correctness/attribution defect, not a cross-tenant read/write
exposure (no P0; `IAnalyticsRecorder` is the one interface D-25 permits a degraded-telemetry posture
for).

**Fix (this pass, pre-Slice-A):** `RecordAsync` now resolves `EffectiveTenantId` once at entry and
fails closed (`AUTH_NOT_AUTHENTICATED`) before any validation or idempotency lookup when it is absent;
the persisted `TenantId` stamp uses that same resolved value. `RecordAnalyticsEvent` carries no
`TenantId` property, so no caller can ever override the stamp. Regression tests added using a
hand-written `ICurrentUser` double (not an NSubstitute mock) so the real `ContextTenantId ?? TenantId`
default-interface-method precedence is exercised, not a stubbed value: context-tenant precedence,
home-tenant fallback, fail-closed on a missing tenant, structural proof the request contract has no
`TenantId` field, and proof the idempotency store is never consulted without a resolved tenant.

**Verification:** `Analytics.Application.Tests` 14/14 (9 existing + 5 new), full `scripe test backend`
95/95 `Core.Application.Tests` plus all other module suites green, `dotnet build -c Release` 0
warnings/errors, `scripe arch-check` byte-identical to the pre-fix baseline (80/100, 20 Critical/145
Warning/288 Info). Commit `f6734f23` (`SCRIPE-Backend`).

---

### R-20 — `scripe new-feature` never tenant-stamps/gates/searches correctly for a module's 2nd+ entity

**Evidence (VERIFIED, found during Slice A scaffolding):** `scripe new-module`'s first entity uses
`templates/backend/module/{Entity,CreateEntityCommandHandler,EntityCommands}.cs.hbs` — the three
templates Slice 0 fixed (CO-02/D-07). Every entity added afterward via `scripe new-feature` uses a
completely separate, never-fixed template set:
`templates/backend/feature/{FeatureEntity,FeatureCreateHandler,FeatureCommands,FeatureSearchSpec}.cs.hbs`.
Generating `Facility` and `FacilityResourceProfile` (FacilityOperations' 2nd/3rd entities) produced
entities with no `ITenantAwareEntity`/`TenantId` at all, a create handler that never stamps a
tenant, commands with no `IRequireFeature` gate, and a search spec built against whichever property
happened to be first in the `-p` property list (here, the parent-id string) rather than a real
Name/Description field.

**Impact:** identical exposure class to R-03/CO-02 — a hand-audit-only mitigation, not a template
fix, means every future module's 2nd+ entity is at risk of shipping tenant-unsafe by default unless
whoever scaffolds it independently rediscovers this gap.

**Mitigation (Slice A, this pass):** hand-fixed the concrete generated instances only (`Facility`,
`FacilityResourceProfile`, `FacilityCommands.cs`, `FacilityResourceProfileCommands.cs`, both search
specs) to the same standard the Slice-0-fixed module templates already meet. The four `feature/*.hbs`
templates themselves remain unfixed — out of Slice A's approved scope, mirroring C-02's existing
"out of the approved narrow scope; mitigated by hand-audit checklist" acceptance for the sibling
module-template defects. **Recommend a dedicated fast-follow session fixing all four `feature/*.hbs`
templates together with C-02**, since they are the same defect class and a future slice will
otherwise hit this again.

---

### R-21 — App-wide controller route casing never matched the frontend's kebab-case convention

**Evidence (VERIFIED, found live-testing Slice A against a running host):** every attribute-routed
controller uses `[Route("api/v{version:apiVersion}/[controller]")]`. No
`RouteTokenTransformerConvention`/slugifier was registered anywhere in `ServiceExtensions.cs`'s
`AddControllers(...)` call, so ASP.NET's default `[controller]` token substitution resolved to the
literal PascalCase class name. Confirmed live with `dotnet run` + curl against the real host, **not
just the two new Slice A controllers** — the pre-existing, already-shipped `StaffMembersController`
showed the identical symptom: `GET /api/v1/StaffMembers` → `401` (route exists), `GET
/api/v1/staff-members` → `404` (route does not exist), while the frontend's own
`staff-member.endpoints.ts` (and every other multi-word-controller endpoint constant across the
entire frontend, including the newly generated `venue-profile.endpoints.ts` /
`schedulable-resource.endpoints.ts`) calls the kebab-case path exclusively.

**Impact:** application-wide, not Slice-A-specific — every multi-word controller in the shipped
application was unreachable at the URL the frontend actually calls when hit outside whatever layer
(if any) had been silently bridging the gap in prior manual testing. Direct `dotnet run` testing has
no such bridge.

**Fix (this pass):** added `src/Host/API/Extensions/SlugifyParameterTransformer.cs`
(`IOutboundParameterTransformer`, PascalCase → kebab-case) and registered it globally via
`options.Conventions.Add(new RouteTokenTransformerConvention(new SlugifyParameterTransformer()))` in
`ServiceExtensions.AddInfrastructureServices`. This only transforms the `[controller]`/`[action]`
route tokens — the ~40 controllers that already use an explicit literal kebab-case route segment
(e.g. `"compliance/retention"`, `"onboarding/questions"`) are untouched, so there is no risk of a
collision with an already-correct literal route.

**Verification:** live curl before/after across every controller with a `[controller]` token
(spot-checked `StaffMembersController`, `VenueProfilesController`, `FacilitiesController`,
`FacilityResourceProfilesController`, `SchedulableResourcesController`) — kebab-case now returns
`401` (route found, auth required), PascalCase now correctly `404`s (single canonical URL, no dual
routing), `/health/ready` unaffected (`200`), app boot showed no duplicate-route-template exception
(ASP.NET throws at startup on an ambiguous route, so a clean boot is itself proof no two controllers
collided after slugification). `scripe build backend` 0 warnings/0 errors, `scripe test backend` all
green, `scripe arch-check` unaffected. Commit `11e5af4b` (`SCRIPE-Backend`).

**Not yet done:** no automated test pins this convention (e.g. an integration test asserting a known
kebab-case route resolves). Recommend adding one in the next dedicated hardening pass so a future
`[Route]` change can't silently regress this.

---

### R-22 — Slice A modules were never wired into the running host; AFD301 mapper collision; missing permissions

**Evidence (VERIFIED, found by running the real `scripe db seed` against a live database, not from
build or unit tests):**

1. `ModuleRegistration.cs` had the `using FacilityOperations.Infrastructure;` /
   `using ResourceSchedulingBooking.Infrastructure;` statements stranded inside an XML-doc comment
   block, and the conditional `if (isMonolith || moduleName.Equals(...))` registration blocks that add
   each module's mediator assembly and call `AddXModule(...)` were never added at all for either
   module. Result: `dotnet build`/`dotnet test` both succeed (nothing in either path exercises DI
   container composition or module registration), but a real app boot / `scripe db seed` throws
   `Unable to resolve service for type 'ResourceSchedulingBooking.Domain.Interfaces.
   ISchedulableResourceRepository'` (and 4 sibling exceptions, one per RSB handler) — with **zero**
   equivalent errors for FacilityOperations, because its handlers were never even scanned into the
   mediator assembly list to begin with.
2. Both new modules' `Application/DependencyInjection.cs` had an explicit
   `services.AddScoped<IObjectMappingRule, X>()` registration that duplicates what
   `AddAstraFlowMapper`'s assembly scan already registers automatically — a pre-documented defect
   class (confirmed via Hrms's own DI file, which carries an explicit warning comment about exactly
   this). Result: `AstraFlowStartupDiagnostics` throws `AFD301` (duplicate mapping pair) at real boot,
   again invisible to build/unit tests.
3. `FacilityOperationsPermissionProvider` only declared the 4 `venue-profiles` permissions; the
   `facilities` and `facility-resource-profiles` permissions that the controllers already reference via
   `[PermissionRequired]` were never declared, so those endpoints could never be authorized by any role
   — again invisible to build/unit tests, only surfaces by querying the seeded `Permissions` table.

**Impact:** this is the exact failure mode Wave 2B's own start-order discipline exists to catch —
"compilation is not full completion" — and all three gaps would have shipped past a build-and-unit-test
gate undetected.

**Fix (this pass):** added the missing usings + both conditional registration blocks to
`ModuleRegistration.cs`; removed the redundant `IObjectMappingRule` registrations from both modules'
`DependencyInjection.cs`; added the 8 missing permission definitions (`facilities` ×
view/create/update/delete, `facility-resource-profiles` × view/create/update/delete) to
`FacilityOperationsPermissionProvider`.

**Verification:** live `scripe db seed` end-to-end with zero errors — `AstraFlow Diagnostics ...
Findings: 214 (Warn: 213, Error: 0)` (was `Error: 1`), `Permission sync complete: 8 inserted`, both
new module seeders logged `... seeding complete ✅`. Live SQL query confirmed all 16 expected
`(Resource, Action)` permission rows exist. Commit `11e5af4b` (`SCRIPE-Backend`).

---

## 2. Dependencies

### 2.1 Internal (Wave 2B)

```text
Slice 0 ──► A ──► B ──► C ──► D
                   └──► E (money-dependent parts need C)
                        └──► F
```

`FacilityOperations.FacilityResourceProfile` → `ResourceSchedulingBooking.SchedulableResource` (1:1
at publish) · Booking → CatalogPricing (quote, snapshot) · Booking → Finance (invoice via event) ·
FacilityOperations → Booking (check-in transition, closure blackout).

### 2.2 External (existing modules)

| Dependency | Module | Status |
|---|---|---|
| `SiteId`, timezone, branch scope | OrganizationCore | Exists; needs `ISiteReader` |
| Customer/Booker/Payer party + roles | PartyKernel | Exists; `PartyRoleType` already correct |
| Staff attribution | Hrms | Exists; needs `IStaffReader` |
| Feature gates, quotas | Entitlements | Exists; `Venue.*` keys declared, unenforced |
| Audit | Compliance | Exists |
| Confirmations, reminders, notices | Communication | Exists |
| Incident and agreement attachments | Media | Exists |
| Projections | Analytics | Exists; needs `IAnalyticsRecorder` promotion |
| Closure resolution follow-up | WorkManagement | Exists |

### 2.3 Blocked-by

| Item | Blocks | Owner |
|---|---|---|
| CO-02 template fix | All scaffolding | Slice 0 |
| Time kernel | All interval logic | Slice 0 |
| Idempotency store | All retry-safe commands | Slice 0 |
| Core read contracts (fail-closed) | All cross-module reads | Slice 0 |
| ~~EC-023, EC-027~~ | ~~Slice B/C closure~~ | **RESOLVED — D-21, D-22** |
| EC-003, EC-015, EC-021, EC-022, EC-033, EC-034, EC-035 | Slice C/E closure | **User** |

---

## 3. Carryover register

Items Wave 2B deliberately does **not** close.

| ID | Item | Class | Rationale |
|---|---|---|---|
| C-01 | Activate the dormant Inbox for cross-module event dedupe | P2 | Wave 2B commands are protected by their own idempotency store; Inbox activation is repo-wide |
| C-02 | Remaining CO-02 generator defects (search spec, `RegisterModules`, AFD301 mapping-rule collision, nullable dates, locale comma) | P2 | Out of the approved narrow scope; mitigated by hand-audit checklist |
| C-03 | ~9 declared-but-unenforced quotas in existing modules (`Compliance.Regulations.MaxPerTenant`, `Identity.Users.MaxPerTenant`, `Media.MaxStorageMB`, …) | P2 | Pre-existing; Wave 2B fixes only the `Venue.*` keys it owns |
| C-04 | Add `scripe arch-check` to backend CI | P2 | Repo-wide CI change |
| C-05 | Seeder tenant-context audit (flagged in Wave 2A, never deep-dived) | P2 | Pre-existing; Wave 2B seeders written correctly |
| C-06 | Feature-gate marker gaps in Entitlements/Identity/Marketplace | P2 | Pre-existing; recorded in the recovered gates review |
| C-07 | The 11 remaining reports deleted in `cb5f962` (5 load-bearing ones restored to `reports/archive/wave-2a/`) | P3 | Deliberately not restored — would reintroduce superseded framing |
| C-08 | Documentation drift: 8-module claims in Release 1 §22 and `CODEX.md` §1 | P3 | Recorded as stale (D-15); correcting governed files needs approval |
| C-09 | Facility blueprint lives under a stale `football-academy-os/` path | P3 | Moving a governed file needs approval |
| C-10 | Reservation state machine drift in Facility §7 and §10.3 | P3 | Superseded for Wave 2B by D-01; source correction needs approval |
| C-11 | Documents and Workflow full foundations | P4 | Horizontal track H2/H3 |
| C-12 | Entitlements fenced-entity extraction (`TenantPlan*`, commission entities) | P4 | Explicit FENCE NOW, EXTRACT LATER decision |
| C-13 | Online payment gateway activation | P4 | ARCHITECTURE_READY; manual payment sufficient for R1 |
| C-14 | Slice H — Academy ↔ Reservation link | P4 | Wave 2C |
| C-15 | Live provider + Docker validation | **P1 for pilot** | D-06; required before pilot/production, not before Wave 2B |

---

## 4. Assumptions

1. Wave 2A is complete to the standard its recovered evidence claims; not re-verified this session.
2. The 12-active-module baseline is correct (`AGENTS.md` §2 + repository evidence).
3. `Site`, `Party`, and `StaffMember` are stable enough to reference by id without schema change.
4. The `Venue.*` pack keys already declared are the intended commercial packaging.
5. Manual payment satisfies Release 1; no gateway activation is required.
6. One `venue` workspace serves all four modules' operator surfaces.
7. Migrations generate correctly for all three providers without a live connection.

Any assumption proving false is a Decision Register entry, not a silent adjustment.

---

## 5. Escalation triggers

Stop and raise, rather than proceeding:

- A cross-tenant defect is found in generated or hand-written Wave 2B code.
- The conflict engine cannot be made provably correct in the runnable lane.
- A slice cannot close without an unresolved edge case it owns.
- A migration would require a cross-module foreign key.
- Booking state and payment state cannot be kept independent for a required journey.
- Scope pressure suggests skipping EN/AR or RTL to hit a slice gate.
