# SCRIPE — Current Agent Handoff

> **Updated:** 2026-08-31. Supersedes all earlier content in this file.

## 2026-08-31 superseding update — VEN-11B.2

VEN-11B.2 is implemented and verified. `BookingQuotaReconciliationJob` is RSB-owned, discovers
tenants from RSB booking/hold activity, counts current-month T06 history plus all Active holds, and
pushes both values through `IQuotaCounterService.ReconcileAsync`. It is registered as an
`IAutoRegisteredJob`, defaults to hourly, and uses the platform's existing per-job CRON override.

The reconciliation write is now compare-and-set guarded against concurrent usage deltas. A
deterministic test proved a reserve landing after reconciliation's counter read is not overwritten.
Per-tenant failures are isolated and structured tenant/summary logs are present.

Current verification:

| Gate | Result |
|---|---|
| Focused RSB VEN-11B.2 tests | 31 passed / 0 failed |
| Focused Entitlements reconciliation tests | 15 passed / 0 failed |
| Full RSB application test project | 262 passed / 0 failed |
| Full Entitlements application test project | 241 passed / 0 failed |
| Debug solution build (`--no-restore`) | succeeded, 0 errors, 1 pre-existing SSH.NET `NU1903` warning |

No migration was needed. API/provider runtime integration and Release-configuration gates were not
run in this slice.

## Authority stack
`AGENTS.md` → `CLAUDE.md` → current SCRIPE master blueprint stack →
`reports/SCRIPE_Venue_Execution_Baseline_2026-08-22.md` (VEN-* work items) →
`reports/SCRIPE_Wave_2B_Decision_Register.md` (D-01..D-26) →
`reports/SCRIPE_Venue_VEN-01_VEN-11_Quota_Semantics_Decision_Record.md` (D-Q1..D-Q6).

## Global goal
Venue milestone M1. Close the correctness work packages, then plan the next major step and stop
before implementing it.

## Branch / worktree
`SCRIPE-Backend` on branch `Venue`. No worktrees. Superproject `SCRIPE` dirty (reports + submodule
pointer).

## Environment — READ THIS FIRST
The .NET 10 SDK gap that blocked gates 1-4 in every prior handoff is **CLOSED**. SDK `10.0.400` is
installed user-local at `~/.dotnet` (no admin needed). Every command below must be run with:

```bash
export DOTNET_ROOT="$HOME/.dotnet"; export PATH="$HOME/.dotnet:$PATH"
```

Without those exports the system `dotnet` resolves to an older SDK and the solution will not build.

`C:` runs very close to full (~3 GB free). A full **Release** solution build could not complete —
NuGet fails to extract packages. Debug builds and the whole unit suite run fine. Do not assume a
Release gate has ever passed on this machine.

## Last verified point
VEN-05 (Booking Lifecycle Correctness), VEN-01A (Quota Counter Integrity), VEN-01B (Quota
Provisioning Entry Point), VEN-11A.1 (Capacity Predicate), VEN-11A.2/.3 (T06 Confirm) and
VEN-11B.1 (Period-Anchored Reconciliation) all **complete and verified by real runs**. See the 2026-08-27 sections of
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` for the full change tables and rationale.

| Gate | Result |
|---|---|
| `dotnet build SCRIPE-Backend.sln` | 0 errors, 2 warnings (both pre-existing `NU1903` SSH.NET) |
| Unit suite, 21 projects | **2,932 passed / 0 failed** |
| `dotnet ef migrations has-pending-model-changes` | clean — PostgreSql, SqlServer, Oracle |

## Dirty files
`SCRIPE-Backend`: `ResourceSchedulingBooking` domain/application/infrastructure + tests (VEN-02,
VEN-05); `Entitlements` domain/infrastructure + tests (VEN-01A); `Entitlements.Application.Tests`
csproj (test-only SQLite dependency).
Superproject: this file, the ledger, the new quota decision record.

## Migrations added (not yet applied to any database)
- `AddCapacityBucketNonNegativeCheckConstraint` × 3 providers (VEN-02)
- `AddQuotaCounterNonNegativeCheckConstraints` × 3 providers (VEN-01A)

Both are `AddCheckConstraint` only — no data movement, no column changes. **A pre-existing row that
violates either constraint will block the migration.** Check `consumed_quantity`, `used` and
`reserved` for negatives before applying to a populated environment.

## Commands and exact results
```bash
export DOTNET_ROOT="$HOME/.dotnet"; export PATH="$HOME/.dotnet:$PATH"
dotnet build SCRIPE-Backend.sln                 # 0 errors, 2 warnings
dotnet test tests/<project>       --no-build     # per project; 2,845 total, 0 failed
dotnet ef migrations has-pending-model-changes -p <module>.Infrastructure -s src/Host/API   --context <Provider><Module>DbContext --no-build   # clean on all three providers
```

## Unresolved / not run
- **`API.IntegrationTests` never run** — needs Docker or LocalDB, neither present. This is the single
  largest verification gap; nothing below the unit level has been exercised.
- **No Release-configuration build has succeeded** (disk, see above).
- `ReservationRepository.TryTransitionStatusAsync`'s precondition is untested — testing it needs a
  built EF model, i.e. integration territory. Its decision logic is covered by the 144-pair domain
  sweep; only the wiring is unverified.

## P0 / P1 carried forward
No open P0. The P0s found during the VEN-01/VEN-11 discovery pass are either fixed (F3 provisioning
erasure, F4 unguarded mutations, F5 fail-open) or explicitly deferred with the user's approval:

| Item | Finding | Where it goes |
|---|---|---|
| ~~Booking quota unenforced — feature absent from `QuotaFeatureMap`~~ | F1 | **CLOSED** by VEN-01B |
| ~~Provisioning missed 12 of 17 lifecycle paths, including paid self-service activation~~ | F2 (corrected) | **CLOSED** by VEN-01B |
| `ConfirmReservationAsync` has no caller — reserve/confirm loop open; leaks a slot per confirmed booking the moment T06 ships | F7 | **VEN-11A** |
| No monthly reset of `Used`, despite approved monthly semantics | F8 | **VEN-11B** |
| `ReconcileFromSourceAsync` has no caller — no drift correction anywhere | F6 | **VEN-11B** |
| `QuotaCounterService` scope has no ambient tenant in background jobs → release can silently no-op on the hold-expiry path | new | **VEN-11B** |
| T02 `RequestBookingCommand` is still a read-then-write (no concurrency token on `Reservation`) | — | **VEN-05B** |
| Active-hold-per-reservation uniqueness index | — | **VEN-05B** (invariant boundary to be settled first: active hold per reservation vs resource/time-window conflict) |

## Next safe action

Continue M1 in dependency order with **M1.5 / VEN-09 + VEN-13** (availability precedence overlap
segmentation and timezone-date normalization), beginning with source re-verification and a focused
work-package artifact. Do not reopen VEN-11B.2 unless new evidence invalidates the passing tests.

**Verification remains the largest carryover risk.** The full API/provider runtime integration suite
has not been run here; the current evidence is Debug build plus module-level unit/SQLite relational
tests. Release-configuration and real-provider concurrency remain separate gates.

## Do not repeat
- Do not re-derive the quota lifecycle; the full flow, mutation map and findings F1-F10 are in the
  quota decision record with file:line citations.
- Do not re-add lifecycle `if` checks to booking handlers — legality lives in `ReservationLifecycle`
  and is asked, never restated.
- Do not "fix" `NoOpQuotaCounterService` to return `false`. Not-deployed and subsystem-failure are
  deliberately distinct (D-Q3); collapsing them stops every Entitlements-free deployment accepting
  creates.
- Do not install the .NET SDK again, and do not report gates 1-4 as blocked.
- Do not re-add imperative `ProvisionAsync` calls to lifecycle handlers. Provisioning rides
  `SubscriptionChangedEvent` (VEN-01B); a sixth call site reintroduces exactly the drift that left
  paying customers unprovisioned.
- Do not use a string literal for a quota resource type. `QuotaResourceTypes` is the shared source,
  and a mismatch does not fail — it silently disables the quota.
- Do not "fix" revocation to delete counter rows. `Max = 0` is deliberate: a deleted row reads as
  "no quota provisioned" and restores unlimited booking.
- Trust `has-pending-model-changes`, not intuition, before adding a migration — VEN-01B and
  VEN-11A.1 both changed behaviour only and needed none.
- Do not narrow the capacity predicate back to `Held`, and do not "simplify" it to a negated-terminal
  test — `Draft`, `Requested` and `PendingApproval` are non-terminal and must NOT hold capacity.
- Do not move T06's quota confirm before the transaction commit. A confirm has no inverse, so
  pre-commit placement strands `Used` on a rolled-back booking. The ordering is mutation-tested.
- Do not make T06 accept `PendingApproval`. The matrix permits that edge, but it belongs to T05's
  approval command -- accepting it here confirms overrides that were never approved.
- Do not let `ConfirmReservationCommandHandler` rethrow on a quota failure. Leaving the booking
  standing and logging RECONCILIATION REQUIRED is the deliberate choice (D-23 posture).
- Do not reintroduce a reconcile that infers `Reserved`. Its predecessor set `Reserved = 0`
  unconditionally, which would release the quota of every in-flight hold. Both counts are supplied.
- Do not drop the stale-period guard in `ReconcileAsync`. A delayed sweep applying an older period
  over a newer one can restore a `Used` at `Max` and lock a tenant out for the rest of the month.
  The guard is mutation-tested.
- Do not treat a null `UsagePeriodStartUtc` as a defect. It means "never reconciled" and is the
  correct state for pre-migration rows and for non-periodic Identity resource types.
- Do not test repository predicates through a mocked `IReservationRepository`. Two SQLite harnesses
  now exist (`QuotaCounterTestHarness`, `ReservationRepositoryTestHarness`); use them for anything
  whose behaviour is a `WHERE` clause.
