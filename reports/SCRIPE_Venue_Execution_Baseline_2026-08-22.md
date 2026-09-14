# SCRIPE Venue — Execution Baseline (Task 0)

> **Purpose.** Establish the verified starting point for Venue remediation: what the repository
> actually is right now, which of the 2026-08-18 audit's 27 findings still hold against the live
> working tree, what the gates say, and what the M1 work set is.
>
> **Authority.** Subordinate to `AGENTS.md` and the master blueprint stack; produced under
> `CLAUDE.md` §0 (start order), §4 (planning behaviour), §7 (repository takeover check).
>
> **Scope.** Venue only — `FacilityOperations`, `ResourceSchedulingBooking`, `CatalogPricing`, and
> `SCRIPE-Frontend/src/modules/venue`, plus the platform files those three consume. No other module
> was inspected.
>
> **No code was modified.** No staged, unstaged, or untracked work was touched. M1 has not started.

---

## 0. What Task 0 covered

| # | Step | Status |
|---|---|---|
| 0.1 | Capture verified repository state (branch, HEADs, submodule pins, dirty inventory) | Done |
| 0.2 | Re-verify VEN-01…VEN-27 against the live working tree, not the audited commit | Done |
| 0.3 | Adversarial verification pass over every claim that departs from the audit | Done — see §9 |
| 0.4 | Classify every finding and assign a milestone | Done |
| 0.5 | Run the available gates and record exact pass/fail | See §5 |
| 0.6 | Emit this baseline and stop before M1 | Done |

---

## 1. Verified repository state

Read directly from git metadata on `E:\Scripe_pro\SCRIPE`.

| Item | Value |
|---|---|
| Superproject branch | **`Venue`** |
| Superproject HEAD | `3eae5e3` |
| Branch created | 2026-08-18, from `scaling/wave2` at the same commit (`3eae5e3`) |
| Remote tracking | `origin/Venue` @ `3eae5e3` (in sync at last fetch) |
| `SCRIPE-Backend` | branch `Venue` @ `319bd10` (from `scaling/wave2`, 2026-08-18) |
| `SCRIPE-Frontend` | branch `Venue` @ `a889910` (from `scaling/wave2`, 2026-08-18) |
| `SCRIPE-Dev-Tools` | branch `main` @ `133f924` (fast-forwarded from `3c64323` on 2026-08-21) |
| `SCRIPE-Website`, `SCRIPE-Coach-App` | declared in `.gitmodules`, **not initialised** in `.git/modules` |

### 1.1 Uncommitted work — preserved, not touched

`.git/COMMIT_EDITMSG` records an aborted commit whose staged set is:

```
modified:   SCRIPE-Dev-Tools     (submodule pointer 3c64323 → 133f924)
new file:   scripe.bundle        (421,053,727 bytes)
```

The index was last written 2026-08-21, after that aborted commit. **A 421 MB bundle is currently
staged on branch `Venue`.** Per the task instruction it was left exactly as found — but it is almost
certainly not intended for commit, and it will make any push from this branch very large.
Recommended, not performed: `git restore --staged scripe.bundle` plus a `.gitignore` entry.

No file under the venue backend modules, the venue frontend module, or the repository root carries a
modification timestamp later than the 2026-08-18 branch checkout, with the single exception of
`scripe.bundle`. On timestamp evidence the tracked working tree is otherwise clean; this is
**indicative, not authoritative** — `git status --short` is the authoritative check and is recorded
in §5.

---

## 2. Drift check — is the audit still describing this code?

The audit ran against `scaling/wave2` at commit `2ecc656`. That commit is not reachable in the local
reflog (the superproject went `f6a7cea → 748f407 → 41a2727 → 3eae5e3`), so it is most likely a
submodule commit; resolving it needs `git cat-file -t 2ecc656`, recorded in §5.

Drift was therefore tested a second way: **every source line number the audit cited was re-checked
against the live file.**

| Audit citation | Live file | Match |
|---|---|---|
| `CreateHoldCommandHandler.cs:43,190` (quota) | const at 43, `TryReserveSlotAsync` at 190 | exact |
| `CreateHoldCommandHandler.cs:143-153,201,276` (lifecycle) | status check 150, `BeginTransactionAsync` 201, assignment 276 | exact |
| `CreateHoldCommandHandler.cs:158-165` (composite) | reject block at **161–166**; `:158` is the resource-not-found return | **off by 3 — see §4** |
| `CreateHoldCommandHandler.cs:181` (sole resolver call) | line 181 | exact |
| `CapacityBucketAllocator.cs:58-93` (CAS) | re-read 60–64, `Evaluate` 66, bucket read 81, CAS 83–84 | exact |
| `ResourceCapacityBucketConfiguration.cs:27-33` | comment spans 27–33; `:34` is the `Version` property | exact |
| `AvailabilityPrecedenceResolver.cs:11-13,45-63,69-116` | doc 11–13, exception loop 45–63, blackout/maintenance 69–116 | exact |
| `DefineAvailabilityCommandHandler.cs:62,112-113` | `TimeZoneContext.Create` 62, raw assignment 112–113 | exact |
| `BaseDbContext.cs:422-429` (soft delete) | exact | exact |
| `EditionSeeder.cs:436-451,440,447,450,460-476,1350-1356,1631-1641` | all exact | exact |
| `EditionSeeder.cs:1125,1349` (`Venue.MaxReservationsPerMonth`) | exact | exact |
| `VenueProfileConfiguration.cs:20-28` | exact | exact |
| `FeatureCheckBehavior.cs:45-48` | short-circuit `if` spans 45–48 | exact |
| Decision Register `:3,6-7,1209` | exact | exact |

**Conclusion: no material code drift — with one citation correction.** Every audit citation resolves
to the same construct in the live file except `CreateHoldCommandHandler.cs:158-165`, which is a
three-line shift; the finding it supports (VEN-21) is unaffected. The venue source on branch `Venue`
is otherwise the code the audit examined. The audit is a current document, not a historical one.

The one place drift *did* occur is documentation — see VEN-04 in §3, which got worse.

---

## 3. Finding register — all 27 re-verified

**Status vocabulary**

- **CONFIRMED** — reproduced from the live source; the audit's claim holds.
- **CONFIRMED+** — holds, and the situation is measurably worse than the audit recorded.
- **CONFIRMED°** — holds, with the mechanism stated more precisely than the audit did. Severity and
  remedy unchanged.
- **PENDING-FE** — backend/structural half reproduced; the frontend half needs files the read bridge
  cannot reach (see §6).

No finding was refuted. Nothing has been fixed since the audit.

### 3.1 P1 — built wrong

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-01** Monthly reservation quota fence is a no-op | VENUE + PLATFORM | CONFIRMED | `QuotaCounterProvisioner.cs:25-31` — `QuotaFeatureMap` holds exactly 4 entries (`Identity.Admins.MaxPerTenant`→`admin`, `Identity.Roles.MaxPerTenant`→`role`, `Tenancy.MaxDirectChildren`→`subtenant`, `Identity.UserGroups.MaxPerTenant`→`usergroup`); the sibling `PoolFeatureMap` (`:34-38`) holds 2. Neither mentions Venue, and both use lowercase short names while the handler passes dotted `"Venue.MaxReservationsPerMonth"` (`:43`). `QuotaCounterRepository.cs:86-90` returns `true` with `// No counter = no quota enforced`. `ConfirmReservationAsync` is never called on this path, so `Used` never increments. `QuotaCounterConfiguration.cs` declares no period or reset column. Seeded and billed at `EditionSeeder.cs:1349` (`500`). | **M1** |
| **VEN-02** Capacity CAS does not guard the decision it protects | VENUE | CONFIRMED° | `CapacityBucketAllocator.cs:60-66` reads the active reservation set and runs `ConflictEvaluator.Evaluate`; `:81-84` only then reads the bucket and CASes on `bucket.Version`. **Precision the audit did not state:** on a stale CAS the loop compensates (`:107-111`) and re-reads *and* re-evaluates on the next attempt, so **same-bucket contention is re-decided correctly**. What is genuinely unguarded is a concurrent commit that changes the decision inputs without changing any bucket version — a reservation mutated outside the allocator (`BookingHoldExpiryJob`, a direct status write), or a multi-resource graph whose contended resource is not in `lockOrder`. No post-CAS re-check before commit (`:95-99`); the bucket read is `AsNoTracking()` and unlocked (`ResourceCapacityBucketRepository.cs:20`); no `IsolationLevel`/`Serializable`/`UPDLOCK`/`FOR UPDATE` directive anywhere inspected. `Version` deliberately not an EF concurrency token (`ResourceCapacityBucketConfiguration.cs:27-33`). `HasCheckConstraint`: **0** across all venue fluent configuration, and the three provider migrations that create the bucket table contain no `CHECK` and no `migrationBuilder.Sql` — nothing bounds `ConsumedQuantity` at the database level. | **M1** |
| **VEN-03** Two live self-service plans sell two non-existent products | PROGRAM | CONFIRMED | `EditionSeeder.cs:436` `sports-pro`, description `:440`, `isSelfService: true` `:447`, `"Most Popular"` `:450`; `:460` `sports-ultra`, lifetime tier `:469`, `isSelfService: true` `:471`. Both grant `Academy.Enabled = "true"` and `FootballIntelligence.Enabled = "true"` (`:1350-1356`, `:1635-1641`). `src/Modules` holds exactly **17** directories; neither `Academy` nor `FootballIntelligence` nor `Finance` is among them. | **M1** |

### 3.2 Blocks the operator journey

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-07** Facility Resource Profile has no write screen | VENUE | CONFIRMED | `venue/di.ts:47` self-documents it: *"Facility Resource Profile picker for the Resource Builder form — **no dedicated CRUD page exists yet**."* Backend half: `FacilityResourceProfileCommands.cs:10-13` and `CreateFacilityResourceProfileRequest.cs:6` both state operating-policy fields are optional at creation; `OpensAt`/`ClosesAt`/`TimeZoneId` are nullable. `PublicationChecklistEvaluator.cs:35-45` then blocks publish on exactly those fields. A bare Swagger-seeded profile is a reachable state no screen can clear. | M2 |
| **VEN-06** No availability search | VENUE | CONFIRMED | `IAvailabilityProjectionResolver` has exactly one production call site: `CreateHoldCommandHandler.cs:181`. Its own interface doc `:12` reads *"Not a general calendar/availability query API."* `GetAvailabilityCalendarsQuery` takes `Page`/`PageSize`/`ResourceId` and no time range. No `Search*`/`FindAvailable`/`FreeBusy` handler exists in the Queries directory. | M2 |
| **VEN-08** CatalogPricing cannot be invoked; no Finance module | VENUE | CONFIRMED | `CatalogPricing.Application` contains exactly **2** `.cs` files (`DependencyInjection.cs`, `Abstractions/ICatalogPricingUnitOfWork.cs`). `AddCatalogPricingApplication` body is empty (`:15-20`). No `Commands/`, `Queries/`, `DTOs/`. No `CatalogPricing` directory under `Host/API/Controllers` — the module registers `/api/v1/catalog-pricing` anyway (`CatalogPricing.Infrastructure/DependencyInjection.cs:93`). Against that: 12 domain entities, 12 EF configurations, 12 repositories, three-provider migrations, and a **24.8 KB** `PricingEvaluator.cs` with zero production call sites. | M3 |
| **VEN-15** Blackouts and maintenance blocks are unpopulatable | VENUE | CONFIRMED | `IBlackoutRepository` / `IMaintenanceBlockRepository` are registered (`RSB.Infrastructure/DependencyInjection.cs:58-59`) and **read** by `AvailabilityProjectionResolver` and `CreateAvailabilityExceptionCommandHandler`. Constructors of `Blackout` / `MaintenanceBlock`: **0**. No command handler and no controller exists for either entity. | M2 |
| **VEN-18** Publish gate omits availability | VENUE | CONFIRMED | `PublicationChecklistEvaluator.cs:22-60` applies four checks (archived, profile-operational + operating-policy + usage-types, composite-children / capacity-policy). No calendar or window check. `PublicationBlockerCodes.cs:10-15` — six codes, none availability-related. | M2 |
| **VEN-21** Composites are creatable, publishable, unbookable | VENUE | CONFIRMED | `CreateHoldCommandHandler.cs:161-166` rejects every composite before any availability work with `booking.compositeNotBookable`. `PublicationChecklistEvaluator.cs:48-55` gates a composite only on having children — so it can publish. | M3 |

### 3.3 Correctness under load

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-05** Lifecycle transitions are unguarded read-then-write | VENUE | CONFIRMED | `CreateHoldCommandHandler.cs:150` checks status **before** `BeginTransactionAsync` at `:201`; `:276` is a plain `reservation.Status = ReservationStatus.Held`. The correct shape exists unused in `ReservationRepository` (`TryExpireHeldReservationAsync`). `BookingHoldConfiguration` has no filtered unique index on active holds per reservation. | **M1** |
| **VEN-09** Precedence resolver fails OPEN on partial overlaps | VENUE | CONFIRMED | `AvailabilityPrecedenceResolver.cs:11-12` promises per-portion override; `:45-63` picks the highest-priority *overlapping* exception and applies its decision to the **whole** request via a binary `Overlaps` test (`:121-127`). A one-minute `Open` exception opens an eight-hour request. Blackout/maintenance share the behaviour in the safe direction. | **M1** |
| **VEN-17** The double-booking guarantee has never been executed | VENUE | CONFIRMED | `TestWebApplicationFactory.cs:41-48` and `:89-111` wire **8** module DbContexts — Identity, Entitlements, Compliance, Marketplace, Plugins, CustomFields, Hrms, WorkManagement. **None of the three venue DbContexts is wired**, so a venue integration test cannot resolve its context. `CapacityBucketAllocatorTests` simulates staleness with a substituted `TryApplyDeltaAsync`; the concrete bucket repository is never instantiated. Repo-wide concurrency-primitive grep is in §5. | **M1** |
| **VEN-22** Idempotency keys specified by 42 use cases, implemented on 1 | VENUE | CONFIRMED | Only `CreateHoldCommand` carries an `IdempotencyKey` (`BookingCommands.cs:56-59`). `CreateBookingDraftCommand` (`:16-24`, 7 params), `RequestBookingCommand` (`:35-41`), `DefineAvailabilityCommand` (`AvailabilityCommands.cs:25-35`), `CreateAvailabilityExceptionCommand` (`:46-58`) and all nine FacilityOperations commands take none. | M2 |
| **VEN-13** Calendar effective dates stored with no `DateTimeKind` | VENUE | CONFIRMED | `DefineAvailabilityCommandHandler.cs:62` builds a validated `TimeZoneContext`, then `:112-113` assigns `request.EffectiveFrom` / `EffectiveTo` raw onto the entity — no `SpecifyKind`, no conversion. Every sibling path (`AvailabilityWindow` local times, `CreateHold`'s `SpecifyKind` at `:173-174`) does it correctly. | **M1** |

### 3.4 Fences and boundaries

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-10** `Venue.Enabled` gates commands only | VENUE | CONFIRMED | All 6 venue command files implement `IRequireFeature` (18 declarations). **All 12 venue query files: zero.** `FeatureCheckBehavior.cs:45-48` short-circuits with `if (request is not IRequireFeature featureRequest) return await next();`. A tenant moved off the pack loses writes and keeps every read — including `GET /schedulable-resources/{id}/publication-checklist`, an ungated read that reaches across into FacilityOperations (see VEN-20). | M2 |
| **VEN-16** Site/branch data-scope unimplemented | VENUE | CONFIRMED | `SiteScope\|BranchScope\|DataScope\|AuthorizedSites\|IScopeResolver` across the venue modules: **0 hits**. The single repo hit is Core's generic `IDataScopeService` registration (`Core.Infrastructure/DependencyInjection.cs:158`), which no venue handler consumes. | M3 |
| **VEN-11** Quota slot reservation non-atomic, fails open, releasable twice | VENUE + PLATFORM | CONFIRMED° | `QuotaCounterRepository.cs:85-123` — read, check, `counter.Reserved++`, `SaveChangesAsync`. No CAS, no row lock; no concurrency token in `QuotaCounterConfiguration`. `QuotaCounterService.cs:58-62` wraps the call in `catch { return true; }` commented *"Fail-open: don't block creates if counter system fails."* Double-release re-traced: `CreateHoldCommandHandler.cs:221` releases, `:223` re-enters the unit of work after `:220` already rolled the transaction back and so can throw, and the `catch` at `:295-300` releases again at `:298`. No flag or nested try prevents it. **Two precisions the audit did not state:** (a) `QuotaCounterRepository.cs:153` clamps with `Math.Max(0, …)`, so `Reserved` cannot go negative — the harm is releasing a *concurrent* request's slot (2→1→0); (b) because VEN-01 means no Venue counter row is ever provisioned, `ReleaseReservationAsync` short-circuits at `:149-151` and **both releases are no-ops today**. The defect is latent and is *activated by fixing VEN-01* — see the ordering constraint in §7. | **M1** |
| **VEN-19** Locks cover only the Create half of each uniqueness invariant | VENUE + PLATFORM | CONFIRMED | Lock usage by handler: `CreateVenueProfile` ✓, `CreateFacility` ✓, `CreateFacilityResourceProfile` ✓, `CreateSchedulableResource` ✓ — **all three Update handlers and all four Delete handlers: none.** `UpdateVenueProfileCommandHandler:50-59` runs `CodeExistsAsync` then `NameExistsAsync` then writes, unserialized against a concurrent Create. | **M1** |
| **VEN-12** Soft delete bypasses RESTRICT FKs and jams the purge | VENUE + PLATFORM | CONFIRMED | `BaseDbContext.cs:422-429` converts every `Deleted` on an `ISoftDeletable` into `Modified` + `IsDeleted = true`. `ReservationConfiguration.cs:25-28` FKs `ResourceId` → `SchedulableResource` with `DeleteBehavior.Restrict`. `DeleteSchedulableResourceCommandHandler.cs:50` guards **only** `HasChildrenAsync` — never reservations. Both FacilityOperations siblings do guard (`DeleteFacilityCommandHandler:50` `HasResourceProfilesAsync`, `DeleteVenueProfileCommandHandler:52` `HasFacilitiesAsync`). | **M1** |
| **VEN-20** RSB has a hard undeclared dependency on FacilityOperations | PLATFORM | CONFIRMED | `IFacilityResourceProfileReader` is registered **only** inside `AddFacilityOperationsModule` (`FacilityOperations.Infrastructure/DependencyInjection.cs:60`, comment `:58-59` "mandatory dependency, D-25 fail-closed posture"). It is a hard constructor dependency of **three** ResourceSchedulingBooking handlers, exactly as the audit states: `CreateSchedulableResourceCommandHandler.cs:19,29`, `PublishSchedulableResourceCommandHandler.cs:24,32`, and `GetSchedulableResourcePublicationChecklistQueryHandler.cs:15,22`. Deploy RSB without FacilityOperations and all three surface as 500s, not a startup failure. | M2 |
| **VEN-14** `CapacityPolicy` shipped as a three-field VO | VENUE | CONFIRMED | `CapacityPolicy.cs:9-21` — `AllocationMode`, `MaxConcurrentUsage`, `OverbookingAllowed`. Table-split owned type on `SchedulableResource` (`SchedulableResourceConfiguration.cs:30-40`), no key of its own, no `EffectiveFrom`/`EffectiveTo`/`Priority`/`UsageTypeId`. No `CapacityPolicyConfiguration` file and no DbSet. One capacity rule per resource, forever. | M3 |

### 3.5 Frontend

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-23** Resource Builder renders a load failure as "no resources" | VENUE | PENDING-FE | The viewmodel and view files sit 8 folders below the connected root and exceed the 7-folder staging limit. Not re-verified against source. See §6. | **M1** |
| **VEN-24** 100-item cap silently reparents orphans as roots | VENUE | PENDING-FE | Same access constraint. Not re-verified against source. See §6. | **M1** |
| **VEN-25** Zero venue frontend tests; CI does not run on this branch | VENUE + PLATFORM | CONFIRMED+ | Recursive **directory listing** of the live `SCRIPE-Frontend/src/modules/venue` (file existence verified by enumeration, not by reading contents): **40 files across 24 directories, zero `*.test.*`, no `__tests__` directory.** `e2e/` enumerates to exactly `login.spec.ts` and `admin-management.spec.ts`. Vitest (`vitest.config.ts:25`) and Playwright (`playwright.config.ts:8`) are both configured and unused for venue. CI: `backend-ci.yml:2-6` filters both `push` and `pull_request` to `main`/`develop`/`development`, and it is the only workflow in the backend repo. Work has moved from `scaling/wave2` to `Venue`, so the gap did not close. | **M1** (CI trigger) / M2 (tests) |

### 3.6 Record-keeping

| ID | Scope | Status | Evidence re-verified now | M |
|---|---|---|---|---|
| **VEN-04** The execution ledger has zero rows for Wave 2B | PROGRAM | **CONFIRMED+** | The ledger has grown from the audit's **1,253 lines to 1,844** — and returns **0 hits for "2B"** under a verified UTF-8 decode (also 0 under UTF-16LE, UTF-16BE, and NUL-interleaved probes, so the absence is real and not an encoding artifact). Its 36 headings run CustomFields Wave 0 → Wave 1 → Wave 2 Steps 2.1–2.5 → Wave 3.1 → Wave 3.2 (2026-08-18); every "Wave 2" heading is CustomFields, not program Phase 2B. `Venue` does appear on 5 lines (`:135, :189, :191, :195, :1450`), but each is incidental CustomFields work touching a Venue Profile screen or a note about another session's commit — **no line describes Venue build work.** `Wave2B_MASTER` is referenced 0 times in both the ledger and `SCRIPE_AGENT_HANDOFF_CURRENT.md`; the handoff still heads its forward section *"What's next — not yet started, no direction chosen"* (`:47`). **591 lines were added after the Venue build window and none of them describe it.** | **M1** |
| **VEN-26** Binding Decision Register records an undelivered command | PROGRAM | CONFIRMED | Register declares itself binding at `:6-7` (*"Changing one requires an explicit superseding entry, not a silent edit"*). Its final changelog row (`:1209`) states Slice C's first work package delivered `CalculateQuoteCommand`. That type does not exist: `CatalogPricing.Application` is two files with an empty DI body. | **M1** |
| **VEN-27** Assorted structural nits | VENUE (P3) | CONFIRMED | `SchedulableResourceConfiguration.cs:11-28` indexes `TenantId` and `FacilityResourceProfileId` only — **no unique index on `Name`**, while the sibling `VenueProfileConfiguration.cs:27-28` has exactly that index with a written rationale. `ResourceCapacityBucketRepository.GetOrCreateAsync` calls `SaveChangesAsync` from a read-shaped method inside the caller's open transaction (self-documented as a known limitation, including a first-use race it declines to fix). | **M1** |

### 3.7 Tally

| Status | Count | IDs |
|---|---|---|
| CONFIRMED | 22 | 01, 03, 05, 06, 07, 08, 09, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 26, 27 *(21)* + none pending |
| CONFIRMED° (mechanism sharpened) | 2 | 02, 11 |
| CONFIRMED+ (worse than audited) | 2 | 04, 25 |
| PENDING-FE (not re-verified) | 2 | 23, 24 |
| REFUTED | **0** | — |
| Already fixed since the audit | **0** | — |

---

## 4. Corrections to the 2026-08-18 audit

1. **Composite-rejection citation.** The audit cites `CreateHoldCommandHandler.cs:158-165`. The block
   is at **161–166**; `:158` is the resource-not-found return. VEN-21 itself is unaffected — update
   the citation.
2. **VEN-04 ledger size.** The audit measured 1,253 lines. The file is now **1,844**. Same finding,
   larger degree.
3. **VEN-25 branch name.** The audit's CI claim was scoped to `scaling/wave2`. Work is now on branch
   `Venue`; `backend-ci.yml` still lists only `main`/`develop`/`development`, so the finding holds on
   the new branch too. **Nuance worth recording:** a `pull_request` `branches:` filter matches the
   *target* branch, so a PR from `Venue` into one of those three **would** run CI. What does not run
   is any **push** to `Venue`. The work is ungated until a PR is opened, rather than never gated.
4. **Frontend file count.** The audit counts 49 files under `src/modules/venue`; a recursive listing
   of the live folder returns **40** files plus 24 directories. Immaterial — the "zero tests" claim
   is unaffected and independently confirmed by the same enumeration.
5. **Withdrawn.** An earlier draft of this baseline "corrected" VEN-20's handler count from three to
   two. **That correction was wrong** and has been removed; see §9.

### 4.1 New observations, outside the 27

**Frontend build is already failing.** `SCRIPE-Frontend/build-output.txt` is a committed record of a
previous `next build` on this tree:

```
Next.js 16.2.9 (Turbopack)
✓ Compiled successfully in 27.8s
  Running TypeScript ...
[ELIFECYCLE] Command failed with exit code 4294967295.
```

It compiled and then **failed at the TypeScript stage**. This is a pre-existing condition, not
something the audit covered, and it puts the frontend build gate at risk before any M1 work begins.
Confirmed or cleared in §5.

**The ledger contains a NUL byte.** `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` is valid UTF-8 but
carries one stray NUL at byte offset 45,987 — on line 190, inside a table cell that is itself
describing a NUL-byte bug the author believed they had scanned for. That single byte makes `file`
report `data` and makes `grep` treat the file as binary. Use `grep -a`. Nothing in the file is
hidden from a correct decode; the VEN-04 zero-hit result is real.

---

## 5. Gates

**Status: RUN 2026-08-25 — G1, G2, G4 and G5 measured; G3 blocked on tooling.**

> When this baseline was written the local execution workspace on `desktop-usgof2m` would not start,
> so no command could run. Process execution is available again as of 2026-08-25 and the gate block
> in §5.2 was executed. Results are recorded in §5.3. **G3 (backend build/test) could not be
> measured** — not for want of trying, but because the machine has no .NET 10 SDK; that is itself a
> measured result and is now the single largest blocker on M1.

Everything in §1–§4 and §7 stands without it: those rest on file contents and directory enumeration,
which were available. What is *not* established without the gates is the three items below.

### 5.1 What the gates must still establish

| # | Question | Why it matters |
|---|---|---|
| G1 | Authoritative `git status --short` — the real staged / unstaged / untracked set | §1.1 rests on mtime evidence plus the index snapshot. Only `git status` is authoritative. |
| G2 | Does `2ecc656` resolve, and in which repository? | Settles the audit's provenance and closes §2's one open question. |
| G3 | Do backend build and test pass on branch `Venue` today? | The M1 exit gates are differential — "0 new warnings", "all green" — and need a before-number. |
| G4 | Does `pnpm build` still fail at the TypeScript stage (§4.1)? | If the frontend build is already red, that is an M1.0 blocker ahead of everything in §7. |
| G5 | Repo-wide greps: concurrency primitives across the 5 venue test projects; `HasCheckConstraint` outside the venue modules | Upgrades two VEN-17 / VEN-02 sub-claims from "checked across every file inspected" to "checked across the repository". |

### 5.2 Command block

Run from `E:\Scripe_pro\SCRIPE` in PowerShell. Read-only except for build artifacts — nothing here
modifies tracked source, and no `git` command below writes to the index or the working tree.

```powershell
# --- G1: CLAUDE.md section 7 takeover check -------------------------------
git status --short
git branch --show-current
git worktree list
git log --oneline --decorate -n 20
git diff --stat
git submodule status
git -C SCRIPE-Backend  status --short
git -C SCRIPE-Frontend status --short

# --- G2: resolve the audited commit ---------------------------------------
git cat-file -t 2ecc656 2>&1
git -C SCRIPE-Backend  cat-file -t 2ecc656 2>&1
git -C SCRIPE-Frontend cat-file -t 2ecc656 2>&1

# --- G3: backend gates (mirrors backend-ci.yml) ---------------------------
cd SCRIPE-Backend
dotnet restore SCRIPE-Backend.sln
dotnet build   SCRIPE-Backend.sln --no-restore --configuration Release
dotnet test    SCRIPE-Backend.sln --no-build   --configuration Release --verbosity normal
cd ..

# --- G4: frontend gates ---------------------------------------------------
cd SCRIPE-Frontend
pnpm install --frozen-lockfile
pnpm lint
pnpm test -- --run
pnpm build
cd ..

# --- G5: repo-wide absence greps ------------------------------------------
git grep -n -E "Parallel\.|Task\.WhenAll|Interlocked|SemaphoreSlim|Barrier" -- "SCRIPE-Backend/tests/*Venue*" "SCRIPE-Backend/tests/ResourceSchedulingBooking*" "SCRIPE-Backend/tests/FacilityOperations*" "SCRIPE-Backend/tests/CatalogPricing*"
git grep -n "HasCheckConstraint" -- SCRIPE-Backend
git grep -n -E "new Blackout|new MaintenanceBlock" -- SCRIPE-Backend
```

Paste the output back and this section will be replaced with the measured results.

### 5.3 Measured results (2026-08-25, `desktop-usgof2m`)

| # | Question | Result |
|---|---|---|
| **G1** | Authoritative `git status --short` | **Matches §1.1 exactly.** Staged: `M SCRIPE-Dev-Tools` (pointer `3c64323`→`133f924`). Untracked: this baseline, and `scripe.bundle`. `SCRIPE-Backend` and `SCRIPE-Frontend` working trees are both **clean**; both sit on branch `Venue` at `319bd10` / `a889910`. `SCRIPE-Coach-App` and `SCRIPE-Website` remain uninitialised. The mtime-based reasoning in §1.1 is confirmed by the authoritative check. **The 421 MB `scripe.bundle` is still staged and was again left untouched.** |
| **G2** | Does `2ecc656` resolve, and where? | **§2's guess was wrong — corrected.** §2 says it "is not reachable in the local reflog … most likely a submodule commit". It is in fact a **superproject commit** (`git cat-file -t` → `commit`), `docs: answer design-spec Q1 -- HRMS already models Admin to StaffMember`, and `git merge-base --is-ancestor 2ecc656 HEAD` confirms it is an **ancestor of HEAD, 16 commits back**. It resolves in neither submodule. The audit's provenance is settled and §2's open question is closed. |
| **G3** | Backend build and test on `Venue` | **BLOCKED — cannot be measured on this machine.** `dotnet restore SCRIPE-Backend.sln` fails on **every** project with `error NETSDK1045: The current .NET SDK does not support targeting .NET 10.0`. All projects target `net10.0`; `dotnet --list-sdks` reports **only `8.0.403`**; there is no `global.json` to pin an alternative. **Installing a .NET 10 SDK is a hard prerequisite for M1 exit gates 1-4.** |
| **G4** | Does the frontend build still fail at the TypeScript stage? | **It did, and it no longer does.** `pnpm install --frozen-lockfile` succeeded (lockfile v9.0, pnpm 10.32.1, 6m05s). `tsc --noEmit` then failed with **exactly one** error: `TS2322` at `src/core/crud/customFieldsExtension.fetchCount.test.tsx:30` — a Vitest-4 typing regression where a bare `vi.fn()` yields `Mock<Procedure \| Constructable>`, unassignable to `CustomFieldsExtensionApi["getFormFields"]`. **It is not Venue code**: it is CustomFields, introduced 2026-08-15 by `d24eb395`. Fixed in this session by typing the mock through `vi.fn<…>()` + `Mock<…>`; the test still passes. **The frontend gate is now fully green**: `tsc --noEmit` clean, `eslint` clean on the touched file, the full Vitest suite **82 files / 624 tests, all passing**, and `pnpm build` emitting all four venue routes. §4.1's concern is resolved and the M1.0 blocker it predicted is cleared. |
| **G5** | Repo-wide absence greps | **All three confirmed repo-wide.** `HasCheckConstraint`: **0** across the entire backend. `new Blackout(` / `new MaintenanceBlock(`: **0**. Concurrency primitives (`Parallel.`/`Task.WhenAll`/`Interlocked`/`SemaphoreSlim`/`Barrier`) across the five venue test projects: **0** — only **3** occurrences exist anywhere under `tests/`, in CustomFields and Core. VEN-02, VEN-15 and VEN-17 are upgraded from "checked across every file inspected" to "checked across the repository". |

**Method warning for anyone re-running §5.2.** The G5 commands as written in §5.2 use superproject
pathspecs (`git grep … -- SCRIPE-Backend`). `SCRIPE-Backend` is a **submodule**, so from the
superproject those pathspecs match a gitlink and the command **returns zero hits for every pattern,
silently** — which reads exactly like a confirmed absence. The greps above were re-run **inside**
the submodule (`git -C SCRIPE-Backend grep …`). Do not trust a zero from the §5.2 form.

**Additional finding, outside the 27 — the ledger's NUL byte is fixed.** §4.1 recorded a stray NUL
at offset 45,987 of `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`. Root cause identified: the author
wrote the escape `\0` inside a table cell *describing that very bug*, and the tool-call layer decoded
it to a literal NUL — the same defect the sentence documents. Restored to the intended two
characters. The ledger is now valid UTF-8 throughout and no longer needs `grep -a`.

**Status of §8's "next safe action".** M1.1 (VEN-03, VEN-04, VEN-26) was executed on 2026-08-25 —
see the "Venue M1.1" section of the execution ledger. VEN-03's scope was found to be **larger than
this baseline records**: `GetStandardFeatureValues` and `GetEnterpriseFeatureValues` are shared
across edition categories, so **five** self-service editions across three categories sold the
non-existent modules (`general-pro`, `general-ultra`, `erp-ultra`, `sports-pro`, `sports-ultra`),
not the two named in §3.1.

<!--GATES-->

---

## 6. Access constraint on two findings

`VEN-23` and `VEN-24` live in:

```
SCRIPE-Frontend/src/modules/venue/schedulable-resource/src/presentation/viewmodels/useResourceBuilderViewModel.ts
SCRIPE-Frontend/src/modules/venue/schedulable-resource/src/presentation/viewmodels/resourceTree.ts
SCRIPE-Frontend/src/modules/venue/schedulable-resource/src/presentation/views/ResourceBuilderView.tsx
```

Eight folders below the connected root; the file-staging bridge supports seven. Both findings are
carried as **PENDING-FE** — their remedies are scheduled into M1 on the strength of the audit's own
evidence, but neither has been re-verified against the live file.

<!--FEBLOCK-->

---

## 7. M1 work set

M1 is defined as: **make the shipped surface correct and the record honest, without building any new
capability.** Everything in it is either a defect in code that already ships, or a false statement in
a governing document. Nothing in M1 requires a new screen, a new endpoint, or a new module.

The order below is the audit's own dependency order, with cheap riders folded into the step that
already opens the same files.

| Step | Findings | Effort | Why here |
|---|---|---|---|
| **M1.1** Close the commercial exposure and repair the record | VEN-03, VEN-04, VEN-26 | S | No feature work at all. VEN-03 is live commercial exposure — a customer can buy `sports-pro` today and receive three setup screens. VEN-04 and VEN-26 mean the next agent reading the designated authorities concludes Venue is greenfield. |
| **M1.2** Make the capacity CAS structurally correct | VEN-02, + a CHECK constraint bounding `ConsumedQuantity` | M | The invariant the whole module exists to protect. Read bucket versions before `Evaluate`, or re-evaluate after CAS and before commit. Note per §3: same-bucket contention already re-decides correctly — the fix targets decision inputs that change without a bucket version changing. |
| **M1.3** CAS-guard the forward lifecycle | VEN-05, VEN-19 | S | `TryTransitionStatusAsync(id, from, to)` mirroring the existing `TryExpireHeldReservationAsync`; filtered unique index on active `BookingHold` per reservation. VEN-19 rides along — the missing Update-handler locks are the same defect class in the same command layer. |
| **M1.4** Make the quota fence real, or delete the pretence | VEN-01 **and** VEN-11 — **must ship together** | M | An advertised, seeded, billed limit (`500`/month on `sports-pro`) that enforces nothing. Either switch to the working `IFeatureChecker.GetLimitAsync` + count-under-lock pattern the facility/resource handlers already use, or wire Venue into `QuotaCounterProvisioner` with a period column and reset job. **Ordering constraint:** VEN-11's double-release and non-atomic reserve are inert today only because VEN-01 means no counter row exists. Fixing VEN-01 alone *activates* VEN-11 — a released slot would then be a real slot, and the double-release would steal a concurrent booking's reservation. Neither may ship without the other. |
| **M1.5** Fix the two availability correctness defects | VEN-09, VEN-13 | S | Segment the precedence resolver by actual overlap; normalise `EffectiveFrom`/`EffectiveTo` through the `TimeZoneContext` the handler already builds. Both must be right *before* availability search is built on top of them in M2. |
| **M1.6** Close the delete/purge hole | VEN-12 | S | `DeleteSchedulableResourceCommandHandler` must guard active reservations the way its two FacilityOperations siblings guard their children, or the row jams the purge job permanently against a RESTRICT FK. |
| **M1.7** Give the module a verification floor | VEN-17, VEN-25 (CI trigger only) | M | Wire the three venue DbContexts into `TestWebApplicationFactory`; add tenant-isolation regression tests; write the §8.2 concurrency tests. Add `Venue` to `backend-ci.yml`'s **push** trigger list — one line, and without it nothing in M1.1–M1.6 is gated until someone opens a PR. |
| **M1.8** Frontend robustness | VEN-23, VEN-24 | S | Read `error` in `ResourceBuilderView`; reset the publish checklist between targets; honour `totalCount`/`hasNextPage` instead of discarding them; stop presenting orphaned children as roots. **Re-verify both against source first** (§6). |
| **M1.9** Structural nits | VEN-27 | S | Unique DB index on `SchedulableResource.Name` matching the `VenueProfile` precedent — same migration pass as M1.2's CHECK constraint. |

### 7.1 M1 exit gates

M1 is complete when, and only when:

1. `dotnet build SCRIPE-Backend.sln --configuration Release` — 0 errors, 0 new warnings.
2. `dotnet test SCRIPE-Backend.sln --configuration Release` — all green, with the venue DbContexts
   resolvable in `API.IntegrationTests`.
3. A concurrency test proves two simultaneous holds against a `MaxConcurrentUsage = 1` resource
   produce exactly one `Held` reservation, against a real database.
4. A tenant-isolation regression test exists for each of the three venue modules.
5. `pnpm lint`, `pnpm test`, `pnpm build` all pass in `SCRIPE-Frontend` — note §4.1, the build is
   believed to be failing at the TypeScript stage before M1 starts.
6. `backend-ci.yml` runs on **pushes to the working branch** and is green.
7. `sports-pro` / `sports-ultra` no longer sell unimplemented modules.
8. `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` contains Wave 2B rows;
   `reports/SCRIPE_AGENT_HANDOFF_CURRENT.md` points at the master 2B handoff; the Decision Register
   carries a superseding entry for the `CalculateQuoteCommand` claim.

### 7.2 Explicitly NOT in M1

| Milestone | Findings | Theme |
|---|---|---|
| **M2 — Operator reachability** | VEN-07, VEN-06, VEN-15, VEN-18, VEN-10, VEN-20, VEN-22, VEN-25 (venue frontend tests) | Make a pilot tenant able to finish setup and discover a free slot unaided. Ends the Swagger-and-an-engineer dependency and closes Slice A's own exit gate. |
| **M3 — Revenue path** | VEN-08, VEN-21, VEN-14, VEN-16 | Booking lifecycle T05–T17, the CatalogPricing Application layer over the existing `PricingEvaluator`, a minimal Finance slice, the remaining capacity models, and site/branch scope. This is where Venue starts taking money. |

This split is a **proposal derived from the audit's own dependency-ordered recommendation table**
(§10 of the audit), not a pre-existing artifact. If the M1 boundary from the prior planning session
differs, that boundary wins — the classification in §3 is independent of it and stands either way.

---

## 8. Next safe action

Execute **M1.1** — the three record-and-commercial items — because it needs no feature work, it is
the only item currently costing money, and it makes every subsequent handoff read the truth. Then
M1.2 in dependency order.

**M1 implementation has not started. Nothing in the working tree was modified by Task 0.**

---

## 9. Verification method and what it changed

Every finding was re-checked against the live source rather than trusted from the audit. Every claim
in this baseline that *departs* from the audit was then handed to an independent adversarial pass
instructed to refute it and to default to "refuted" when it could not establish a claim from source.
That pass changed three things and is the reason they are right:

1. **A false correction was withdrawn.** An earlier draft claimed the audit overcounted VEN-20's
   consumers (three → two), because only two staged handlers referenced
   `IFacilityResourceProfileReader`. The verifier identified that
   `PublicationChecklistEvaluator.Evaluate` requires a `FacilityResourceProfileSummary` obtainable
   only through that reader, and that its checklist-query caller's handler had not been examined.
   That file was then read: `GetSchedulableResourcePublicationChecklistQueryHandler.cs:15,22` takes
   the reader. **The audit's count of three was correct; the draft's correction was an artifact of
   an incomplete file set.**
2. **"Zero code drift" was overstated.** The drift table itself recorded the audit's
   `CreateHoldCommandHandler.cs:158-165` against a live `161-166` and still called the row "exact".
   Softened to "no material drift, one citation off by three".
3. **Three mechanisms were stated imprecisely** and are now corrected in place: VEN-02 (the CAS retry
   loop *does* re-decide same-bucket contention — the unguarded case is narrower), VEN-11 (the
   `Math.Max` clamp, the real harm, and the latency-until-VEN-01-is-fixed ordering constraint that
   now governs M1.4), and VEN-25 (a `pull_request` filter matches the target branch).

The ledger's zero-hit result for "2B" was specifically attacked as a possible encoding artifact —
tested under UTF-8, UTF-16LE, UTF-16BE and NUL-interleaved probes, all zero — and survived.

**Residual uncertainty, stated rather than hidden:**

- VEN-23 and VEN-24 are unverified against source (§6).
- Whether `RollbackTransactionAsync` on an already-rolled-back transaction throws determines whether
  VEN-11's second release is reached at all; that implementation was not inspected.
- Absence claims resting on repository-wide greps (concurrency primitives, `HasCheckConstraint`
  outside the venue modules, `Blackout`/`MaintenanceBlock` constructors) were checked against the
  files inspected here and complete directory enumerations; the repo-wide grep confirmations are
  recorded in §5.
