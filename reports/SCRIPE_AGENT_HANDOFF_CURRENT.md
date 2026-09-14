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
---

## 1. Authority stack for this mission

1. `AGENTS.md` — repository governance.
2. `CLAUDE.md` — model adapter. Its §3 and §11 both say current status lives in the ledger, not in
   `CLAUDE.md`. **That applies to this file too: where this handoff and the ledger disagree, the
   ledger wins.**
3. `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` — **the design spec.** §8 is the wave
   table (and is now stale in three places, listed in §5 below); §9 is the open-questions list; §4.3
   is the value-type catalog.
4. `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` — **the status source of truth.** One section per
   closed work package, real commit SHAs, real test counts, and an honest account of defects found
   including self-inflicted ones. The entries appended 2026-08-22 cover everything in §3 below.
5. The per-wave pre-plan ruling documents in `reports/` (§6). Each is a numbered-ruling document with
   the same standing; later waves cite earlier rulings by number.

## 2. Global goal

Finish the CustomFields wave programme end to end, then plan — but do not implement — the next major
step (`CLAUDE.md` §19).

Standing product decisions:

- **PD-1** (2026-08-18) — execute all six waves, no pivot.
- **PD-2** — `Percent` stores 0–100. A user typing `25` stores `25`.
- **PD-3** — `MultiSelect` uses a child option table.
- **PD-4/5/6** (2026-08-19) — field visibility is both tiers: Tier 1 real FLS first, then row 5.3 as
  presentation, never labelled as security.
- **PD-7/PD-8** — row 5.3 operands are restricted to same-record custom fields.
- **PD-9** (2026-08-22, **product-wide**) — everything is tenant-guarded; platform rows
  (`TenantId == null`) are for platform admins only; nobody may assign an admin outside their own
  tenant. See §9 — its consequence is now **closed**, per PD-10 below.
- **P-6 direction** (2026-08-22) — vendor the ISO reference data. **Executed** (`3ba9da08`).
- **PD-10** (2026-08-22) — PD-9 is read **records-not-configuration**: the tenant guard fences
  *records* a caller could assign (admins, teams, branches), not shared *configuration* a tenant
  must be able to read (platform field definitions, the seeded ISO option sets). Applying the guard
  in the ambient filter instead would have stripped every tenant of both. This is what let §9's
  consequence be closed without a `BaseDbContext` change.

## 3. Repository state — measured 2026-08-22, not carried

| Repo | Branch | HEAD | Verified state |
|---|---|---|---|
| Superproject `D:\01_PROJECTS\SCRIPE` | `scaling/wave2` | `d16b2c7` | Both pointers current |
| `SCRIPE-Backend` | `scaling/wave2` | `a6c19b6f` | Tree clean. **4264 passed / 0 failed, 22 assemblies** |
| `SCRIPE-Frontend` | `scaling/wave2` | `f79fded9` | **1833 passed / 161 files**, `tsc --noEmit` clean. Nothing in the frontend is outside `tsc` any more except `node_modules` — the `__tests__` exclusion went at `11cef6d1` and the `*.stories.tsx` one at `ef0d7963` |

Nothing is pushed on any repo.

**The next two paragraphs are SUPERSEDED** — both described the 2026-08-22 morning snapshot and both
were resolved (pointers by `5137acb` and `d16b2c7`; the concurrent session's frontend files by
`a77155a5`). They are kept because the reasoning applies to the next pointer drift and the next
overlapping session. The `return`-file note after them is still current.

**The submodule pointer is behind.** The superproject at `e79d836` records `SCRIPE-Frontend` at
`d6e33472`, one commit behind the frontend HEAD `2077ed20`. The backend pointer is correct at
`88b370e9`. Advancing the frontend pointer is a one-line commit.

**A concurrent session went to work in the frontend while this handoff was being written**, so the
tree is no longer clean. Uncommitted at the time of writing: `src/core/ui/forms/generic-form.tsx`,
`CurrencyCustomFieldControl.tsx`, `DurationCustomFieldControl.tsx`,
`renderCustomFieldControl.tsx`, and the docs-portal `custom-fields/en.ts` — which looks like the
**`Currency`/`Duration` generic-form render arms that `2077ed20` deliberately deferred** (§11).
`guides/workspace_custom_fields_guide.md` is also uncommitted in the superproject. **The 1439/146
and `tsc` figures above therefore describe `2077ed20`, not the working tree. Re-measure before
making any claim, and do not assume those files are yours.**

There is also a pre-existing untracked empty file named `return` in the backend repo root. It
predates this programme, is part of no change, and should be left alone.

### The build environment no longer needs a workaround

`0e9c136e` added `ProduceReferenceAssembly` = `false` to `Directory.Build.props`. **The CS2012
reference-assembly lock that earlier handoffs described is gone**, and the manual
`dotnet build -p:ProduceReferenceAssembly=false` / raw `dotnet test` instructions they carried are
obsolete. Use the `scripe` CLI for all backend build, migration and test work. Re-verified
2026-08-22: `scripe test backend` exits 0.

### What the backend green does and does not cover — do not drop this caveat

`scripe test backend`'s own filter is `FullyQualifiedName!~API.IntegrationTests`. The run log records
`No test matches the given testcase filter ... in ...\API.IntegrationTests.dll`, so **the green
EXCLUDES the integration-test assembly rather than including it.** 3909 across 21 assemblies is
true of its own scope and says nothing about integration behaviour. **Re-measured 2026-08-22 after
the P-10 work: 4264 across 22 assemblies, same exclusion.**

Specifically unexercised by those 3909, each because it needs a relational provider that no unit test
supplies:

- the real unfiltered `(FieldVersionId, Key)` unique index that option-set binding relies on;
- `FieldValueSnapshotPurgeJob`'s `ExecuteDeleteAsync` (the expiry query *is* tested; the delete is not);
- the CustomFields DSR erasure delete (retention finding F-5), same reason;
- the whole ASP.NET request pipeline — routing, middleware ordering, `FieldProjectionMiddleware` in
  situ, and the `[PermissionRequired]` attribute path.

P-7's 27 authorization tests are **handler-level by design**, which is what makes them runnable and
also what bounds their claim. Report all of this as coverage, never as a pass. Database work goes
through the `scripe` CLI.

`CustomFields.Application.Tests` alone is **1862** of the 4264.

**One assembly in that run is a completeness gate worth knowing about before you add a handler.**
`AuthorizationGates.Tests.AuthorizationRefusalCoverageTests` enumerates every production type that
refuses on the caller's authority and fails the build **by name** when one has no refusal test. It
caught `DiscardFieldVersionDraftCommandHandler` within minutes of it being written. It is two-sided:
deleting a covered guard fails the covering test, and deleting a guard on an inventoried type fails a
separate assertion, so the allow-list is not a place a guard can go to disappear. Add the test; do
not add your new handler to `KnownUncoveredRefusals` — that list is pre-existing debt and can only
shrink.

## 4. Where the programme actually is

| | State |
|---|---|
| Wave 0, 1 (less Step 1.5 Part B), 2 | Complete |
| Wave 3.1 / 3.2 / 3.3 | Complete — **19 value types now**, `Text = 0` … `UserReference = 18` |
| **Wave 3.4** — `File`, `Image`, `RichText` | **Not started, and now UNBLOCKED.** Its two blockers were P-2 (shipped) and P-3 (shipped) |
| **Wave 3.5** — platform option sets | **Not started, and now UNBLOCKED on both halves.** Mechanism half is P-4 (largely shipped); data half is P-6, **shipped `3ba9da08`** — three ISO/BCP option sets are seeded and live |
| **Wave 4** — entity reference | **Backend and frontend shipped.** Row 4.2 is now **6 of 6** providers (`0d8bf576`, mutation-verified 31/31 at `c51e364c`). Two gaps remain, §4.1 |
| Wave 5 — 5.2, 5.4, 5.5, 5.6 | Complete |
| **Wave 5.1** — option-set editor | **Shipped `f79fded9`.** 30 files under `custom-fields/option-set`, routed at `/custom-fields/option-sets`. 14 review findings found in green code and fixed. **Remaining: bind/rebind/unbind are implemented and tested but no view consumes them** — the field-form binding picker is the next consumer, and `.bind` is the one permission with no denial test as a result |
| **Wave 5.3** — visibility rules | **Complete**, all seven slices (`a16104bb`, `bc2d2775`, `76332e1d`, `6308215c`, `eeed48ce`, `7b276d4f`, frontend `db498641`) |
| Tier 1 — custom fields join FLS | Complete and verified |
| Wave 6 — 6.1 | Closed with no code. **`FieldSearchProjection` still does not exist** (verified: zero `.cs` occurrences). The projection half is unbuilt |
| **Wave 6 — 6.2** | **Complete** (`e841aecf`, `9082c383`, `7eb11bc3`), two documented limits — §4.2 |
| Wave 6 — 6.3, 6.4, 6.6 | Complete, backend and frontend |
| **Wave 6 — 6.5** | **Half complete.** `StableKey` + export ship both sides; **schema IMPORT is not built** (zero `ImportSchema`/`SchemaImport` symbols in `src/`) |
| P-1, P-2, P-3, P-8 | Shipped / superseded (P-8's outbox is live and row 4.5 uses it) |
| **P-4 (+P-5)** | Steps 1–4 and 6 shipped. **Step 5 (read paths) and step 7 (frontend) not built**; one ruling still needed — §4.3 |
| **P-6** | **Shipped `3ba9da08`.** 586 bilingual rows across ISO 3166 / ISO 4217 / BCP 47, seeded as three platform option sets. `Currency` validation still checks shape only, deliberately. Two live money defects found while vendoring and fixed separately: `26b0b05b` (pricing engine) and `11cef6d1` (frontend formatter) both omitted IQD and LYD from the three-decimal set |
| **P-7** | Harness shipped; CustomFields + three Persistence suites migrated. **Still open for every other module** |
| **P-9** | Shipped (`f871cb97`, hardened in `7eb11bc3`) |
| **P-10** | **Complete as a lifecycle.** Handlers `dad1e533`, create/publish routes `b403064d`, discard + chain read `a6c19b6f`. **One gap: nothing edits a draft.** Decided, then found **blocked on Step 1.5 Part B** — see §7 item 1 |

### 4.1 Wave 4's three remaining gaps

- **Row 4.2 is complete — 6 of 6 providers.** `HrmsStaffLookupProvider` (`hrms.staff-member`),
  `PartyPersonLookupProvider` (`party.person`), `IdentityUserLookupProvider` (`identity.user`), and —
  shipped `0d8bf576` — `IdentityAdminLookupProvider` (`identity.admin`),
  `OrganizationTeamLookupProvider` (`organization.team`), `OrganizationBranchLookupProvider`
  (`organization.branch`). All three of the new ones sit on nullable-`TenantId` entities and are
  handled by an `EntityLookupScope` seam rather than by the ambient filter, per PD-10 (§2).
  **Mutation-verified: 31 mutants across the two key guards, the scope push-down, the projections and
  the display-name fallbacks, all 31 killed** (`c51e364c` closed the three survivors — none of the
  three providers had any test proving its key match was case-insensitive, which is reachable because
  `EntityLookupRegistry` selects case-insensitively and then dispatches the caller's string verbatim).
- **Row 4.6** (inline create as a listbox row) is not started.
- **The exit gate's export clause is met only for definitions.** Row 6.4 exports definition metadata
  with FLS applied per entity type; the **value** export (capability C08) does not exist, so that
  clause is satisfied vacuously for values rather than positively.

### 4.2 Wave 6's exit gate is met; the wave is not closed

The gate — *"a field's type can be changed on a table with real data, with a rollback that restores
the prior state exactly"* — has all four clauses implemented and tested, with **two documented
limits**: rollback recovers the **column family, not the exact type member** (a `Percent`→`Number`
rollback restores every value exactly and reports the type as `Number`, and an operator fixes the
label by hand), and `FieldValuePriorState.SelectedOptionIds` is **captured but never restored**,
currently harmless because no surviving conversion touches the child table.

**Wave 6 is still not closable as a wave**, because row 6.5's import half and row 6.1's projection
half are unbuilt. Report the rows, not the wave.

### 4.3 What P-4 still owes

- **Step 5 — read-path updates are not built.** `SchemaBundle.cs` and `ExportSchemaQueryHandler.cs`
  contain no `OptionSet` reference, so a bound field's set provenance does not survive a schema
  export.
- **A ruling is needed before option-set history ships.**
  `FieldHistoryClassifier.AllowedEntityTypes` still holds exactly `CustomField`, `FieldDefinition`,
  `FieldVersion`, `FieldOption`, `FieldVisibilityRule`. That allowlist is a **security boundary** —
  the file warns that widening it would turn a definition-history page into a plaintext
  value-history export bypassing every field restriction and visibility rule — and `OptionSetItem`
  labels are tenant-authored strings. Do not widen it inside a feature commit.
- **Step 7 — the frontend does not exist** (Wave 5.1).
- **The leaky `_currentUser.TenantId.HasValue` guard shape** was copied rather than fixed: any
  null-tenant principal passes for every row, and a Super Admin operating in `X-Tenant-Context` is
  refused on platform rows. Both pre-existing across this module. Fixing them is P-5 scope, changes
  Super Admin behaviour product-wide, and is covered by PD-9.

### 4.4 Step 1.5 Part B — the one hard stop

Part B is the `DROP COLUMN` contract migration. It is **gated on operations, not on code**: real
production row counts, a full flag rollout across all 55 entity types with a real soak period, a
defined "clean" reconciliation criterion, and execution of the integration suites that the filtered
run does not reach. **It must never be executed autonomously.**

## 5. Design-spec §8 is stale in three places

Follow the code and the ledger; record the spec line as superseded rather than asking which to
follow.

- **§8's 4.4 row says "picker UI on `GenericSelect` per §5.3".** The picker was deliberately built on
  the primitives `GenericSelect` is itself assembled from, for three reasons that are properties of
  the value type: `GenericSelect`'s server search replaces its option list and has no cursor so it
  cannot page; its closed field falls back to rendering the raw value as its own label, which here is
  an encrypted id; and it has one error channel where a reference needs three. `SelectTrigger` and
  `SelectOptionRow` are reused verbatim.
- **§8's 6.1 row calls for `FieldSearchProjection`.** Closed with no code; the type does not exist.
- **`SCRIPE_CustomFields_Wave3.5_OptionSets_Pre_Plan_Analysis.md:29-30` specifies
  `FieldVersion.OptionSetId`** — binding to a *set*. The approved design binds to a *version*.
  Superseded on that point.

Design-spec §9 still open: **Q2** (reordering at scale — no move-to-position input, no
alphabetical-sort toggle, no virtualised list anywhere in the app), **Q4** (inline-create rollback),
**Q5** (`identity.theme` / `marketplace.applisting` have no `TenantId`; reference types must not
target them — the shipped `UserReference` allowlist already excludes `identity.theme` for exactly
this reason), **Q6** (option-set versioning against standards drift). Q1 and Q3 are closed.

## 6. The ruling documents

| Document | What it settles |
|---|---|
| `SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md` | A1–A17 |
| `SCRIPE_CustomFields_Wave2_Step2.5_Plan_Ready_Fact_Sheet.md` | Validator kinds, R1–R13 |
| `SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` | R1–R11 |
| `SCRIPE_CustomFields_Wave3.2_TierB1_Pre_Plan_Analysis.md` | R1–R7 |
| `SCRIPE_CustomFields_Wave3.3_TierB2_Pre_Plan_Analysis.md` | R1–R6 |
| `SCRIPE_CustomFields_Wave3.4_TierB3_Pre_Plan_Analysis.md` | Its BLOCKED ruling is **spent** — both blockers shipped |
| `SCRIPE_CustomFields_Wave3.5_OptionSets_Pre_Plan_Analysis.md` | BLOCKED ruling; superseded on `OptionSetId` |
| `SCRIPE_CustomFields_Wave4_EntityReference_Pre_Plan_Analysis.md` | Its BLOCKED ruling is **spent** |
| `SCRIPE_CustomFields_Wave4_EntityReference_Authorization_Ruling_Supersede.md` | The authorization supersede, incl. the live outbox |
| `SCRIPE_CustomFields_Wave4_Q1_HRMS_Admin_StaffMember_Finding.md` | Closes design-spec §9 Q1 |
| `SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` | P-1…P-8. **Does not contain P-9 or P-10** — both were added during Wave 6 and are defined only in the ledger and in the commits `f871cb97` / `dad1e533` |
| `SCRIPE_CustomFields_Prerequisite_Programme_P1_P4.md` | Re-priced P-1…P-4; contains two corrections to itself (§1.2, §3.2b) that supersede the surrounding prose |
| `SCRIPE_CustomFields_Wave5_AdminSurfaces_Pre_Plan_Analysis.md` | Wave 5 proceeds, partially |
| `SCRIPE_CustomFields_Wave5_Row5.3_VisibilityRules_Pre_Plan_Analysis.md` | Row 5.3, eighteen rulings + PD-7/PD-8 |
| `SCRIPE_CustomFields_Wave6_Projections_Migration_Export_Pre_Plan_Analysis.md` | Wave 6 partial proceed, gate rewrite |
| `SCRIPE_CustomFields_Wave6_Execution_Report.md` | Wave 6 per-row execution record |
| `SCRIPE_CustomFields_FLS_Tier1_Pre_Plan_Analysis.md` | Tier 1, R1–R12, seven slices |
| `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md` | **P0, OPEN** — FLS enforces reads only, product-wide |
| `SCRIPE_Impersonation_FLS_Bypass_Finding.md` | **P0 — FIXED** (`3ef8947e`); three adjacent items remain open |
| `SCRIPE_Compliance_Screen_Resource_Drift_Finding.md` | **P1, OPEN** — two Compliance screens unreachable, FLS inert |
| `SCRIPE_Retention_And_Erasure_Findings_2026_08_20.md` | F-1…F-5, **all five fixed** in `be7f852f` |

## 7. Next safe action

In this order. Each item is independent enough to hand to a separate session, except where noted.

**Steps 1–4 of the previous revision of this list are DONE** and are recorded here so nobody redoes
them: both submodule pointers advanced (`5137acb`, `d16b2c7`); PD-9's consequence closed by the
records-not-configuration ruling PD-10 (§2) with no `BaseDbContext` change needed; row 4.2's three
remaining providers shipped (`0d8bf576`) and mutation-verified (`c51e364c`); and P-6 vendored
(`3ba9da08`). P-10's lifecycle was also completed (`a6c19b6f`).

1. **Draft editability — DECIDED, and then found to be BLOCKED. Do not start it.** The user chose
   *"updates target the draft when one exists"* on 2026-08-22. It is not implementable yet, and the
   ledger's *"updates target the draft"* finding has the file-and-line evidence. In short: nothing a
   user sees is read from the `FieldVersion`. Placeholders come from `CustomField.PlaceholderEn`
   (`GetEntityCustomFieldValuesQueryHandler.cs:343`) and options come from `CustomField.Options` by
   explicit ruling D18 (same file, line 323). So staging placeholders onto a draft has **no observable
   effect**, and staging OPTIONS onto a draft actively breaks saves: the save path resolves
   `ValueOptionId` against the **Published** version's `FieldOption` rows
   (`SaveEntityCustomFieldValuesCommandHandler.cs:192,197,509,513`), so an option added while a draft
   is open would be offered to users from the live row and then resolve to null.

   **The prerequisite is Step 1.5 Part B** (§4.4) — moving those reads off `CustomField` onto the
   version — which is exactly the item that must never be executed autonomously. Take that to the user
   as an operations decision, not as a coding task.
2. **Wave 3.4** — `File`, `Image`, `RichText`. Unblocked. `RichText` additionally needs the deferred
   rich-text carve-out in `InputSanitizationOptions.HtmlBearingRoutes`; that carve-out was correctly
   *not* taken early, because carving out the values route before the value type existed would have
   stripped the global guard from all existing value types in exchange for nothing.
3. **P-4 step 7's remainder** — the option-set BINDING picker on the field definition form.
   Wave 5.1's editor shipped (`f79fded9`); `bind` / `rebind` / `unbind` are implemented and tested
   through service, repository and interface but no view calls them, so `.bind` is the one option-set
   permission with no denial test. That picker is what closes both gaps.
4. **P-4 step 5** — read-path integration (schema export, definition bundle), plus the
   `FieldHistoryClassifier` ruling (§4.3) before any option-set history.
5. **Row 6.5's schema IMPORT**, and row 6.1's projection half if it is still wanted.
6. **The product-wide FLS write-path P0** (`SCRIPE_FieldLevelSecurity_Write_Path_Finding.md`) — its
   own review, separate from any feature wave.
7. **P-7 for the other modules.** The harness exists; twelve-plus modules' integration tests have
   not been migrated onto it, so the original finding still holds outside CustomFields.
8. **The frontend's one orphan Storybook file.** `tsconfig.json` still excludes `**/*.stories.tsx`,
   and that exclusion is load-bearing rather than stale: removing it surfaces
   `src/core/stories/ui/Button.stories.tsx` importing `@storybook/nextjs`, which is not an installed
   dependency. Decide whether Storybook is wanted here or the file goes. The sibling `__tests__`
   exclusion was removed in `11cef6d1` and produced zero errors.
9. Then stop and plan the next major step without implementing it.

## 8. Open findings recorded and not adopted

Each was verified and deliberately not fixed, because each changes something outside the package that
found it.

**P0 — FLS enforces reads only, product-wide.** `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md`.
Own review, does not ride inside a wave commit.

**P1 — two Compliance screens are unreachable and their FLS is inert.** `DsrView` and `InventoryView`
declare `resource: "compliance"`; the backend registers `compliance_dsr` /
`compliance_data_inventory`, so the `canView` fallback resolves to a permission that does not exist
and every admin without a wildcard grant gets the Lock empty state — including one correctly granted
`compliance_dsr.view`. Fenced by a cross-repo pin that also proves these are the only two drifting
screens.

**Three impersonation items adjacent to the fixed P0.** Stop-impersonation does not verify the
original admin is still active (and mints a fresh 7-day refresh token regardless); impersonation
sessions sit outside the session-revocation net; the FLS cache fails open on a DB error. Note the
fixed part is a **visible behaviour change**: impersonation is now strictly downward, so a workflow
that impersonated sideways or upward is refused.

**Core-owned, three findings.** `AuditLog.EntityId` is **not** encrypted and its own doc comment says
it is (load-bearing: an implementer who believes the comment concludes history-by-entity-id is
impossible). In split deployment mode, entity-change auditing does not happen for any module but
Identity, because `AuditService.WriteLogAsync` skips the write when no `IAuditDbContext` is
registered and only Identity registers one. And a soft delete is audited as an `Update`, never a
`Delete` (D-1, confirmed at HEAD), so grouping a history on `EventType == "Delete"` shows nothing.

**Other modules.** `OperatingPolicy.OpensAt/ClosesAt` as lexical `NVARCHAR2(48)` on Oracle
(FacilityOperations); `ApiKeyDailyStats` model/schema divergence after Wave 3.1's Core `DateOnly`
branch (Integrations); an unverified Oracle filtered-index assertion (Analytics);
`ValueOptionId`'s `ClientSetNull` never firing for a soft-deleted option (CustomFields, latent);
`VALIDATION_MAX_LENGTH` unmapped in the frontend error handler; `<Label htmlFor>` inert for roughly
34 `GenericSelect` sites outside CustomFields.

**Frontend, one behaviour pinned by test rather than changed.** `isGlobal` is a LIST-only field and
the entity getter coalesces its absence to `false`, so **a detail fetch of a platform-owned field
reports it as tenant-owned.** No UI may branch on `isGlobal` after a detail fetch. Fixing the getter
would change a non-nullable public type.

**Frontend, minor doc drift.** `ValueTypeCatalogView.test.tsx`'s comment still refers to
`toHaveLength(17)` as the dedicated catalog pin; the pin itself is correct at 19
(`formatCustomFieldValue.test.tsx:617`). Comment only.

## 9. PD-9's verified consequence — read this before adding any lookup provider

**This is the single most important open technical item in the handoff.** It is recorded honestly:
the code permits it, it is not confirmed exploited, and confirming exposure needs a database this
session did not query.

`BaseDbContext.ApplyTenantFilterForEntity` builds the ambient filter as
`EF.Property(e, "TenantId") == null || EF.Property(e, "TenantId") == CurrentTenantId`
(`src/Core/Core.Infrastructure/Database/BaseDbContext.cs:324-327`). **A null-tenant row is therefore
visible to every tenant on every entity the filter is applied to.**

Verified nullability at backend HEAD `88b370e9`:

| Entity | `TenantId` |
|---|---|
| `Hrms.Domain/Entities/StaffMember.cs:21` | `Guid?` |
| `PartyKernel.Domain/Entities/PartyPerson.cs:17` | `Guid?` |
| `Identity.Domain/Entities/Admin.cs:40` | `Guid?` |
| `OrganizationCore.Domain/Entities/Team.cs:11` | `Guid?` |
| `OrganizationCore.Domain/Entities/Branch.cs:11` | `Guid?` |
| `Identity.Domain/Entities/User.cs:60` | `Guid` — **non-nullable, therefore safe** |

**So the two shipped lookup providers over `StaffMember` and `PartyPerson` can surface platform rows
to a tenant caller** — through the reference picker's search and resolve paths, and, because
`IEntityReadAuthorizer` composes the same existence registry over the same filtered DbContexts,
through the reference write gate too. `IdentityUserLookupProvider` is safe.

**Reachable by construction. Not confirmed exploited.** Whether any null-tenant `StaffMember` or
`PartyPerson` row exists in any environment is a data question, answerable only against a real
database via the `scripe` CLI. One such row plus one tenant caller holding `staff-members.view` is
sufficient. It is **pre-existing**, not introduced by Wave 4; Wave 4 gave it two more paths.

**Two things that must be part of any fix:**

- `e14be758`'s Identity-provider tests already pin what that provider does NOT handle and record that
  matching `IdentityEntityExistenceChecker`'s four keys is *"the instinctive change and the wrong
  one"*. **Under PD-9 that comment is a requirement, not a preference.**
- **P-6's vendored ISO data will land as platform rows, and platform reference data legitimately
  needs to be readable by every tenant.** PD-9 must therefore be applied per entity *kind* — subjects
  and administrative records versus reference lists — not as one blanket filter change. Write that
  distinction into whatever ships, or the fix breaks option sets.

## 10. The P0 introduced and fixed inside this stretch — and the false premise behind it

Recorded because the premise is re-derivable from the source and will be re-derived unless it is
named.

**A reference reads and writes under the same JSON property names.** The backend handler parses
`entityTypeKey` and `entityId`, then builds
`EntityReferenceInput(string? EntityTypeKey, string? EncryptedEntityId)` **positionally**.
`EncryptedEntityId` is a CLR parameter name describing the contents. There is **no**
`[JsonPropertyName]`, no converter, and the record is **never deserialized at all** — because
`SaveCustomFieldValuesRequest` carries `Dictionary<string, object?>`, so System.Text.Json fills it
with `JsonElement`s and the handler parses them by hand.

**THERE IS NO READ/WRITE ASYMMETRY. Do not infer one from the C# record's parameter names.**

A revision of the frontend work inferred exactly that and renamed the save-path key to
`encryptedEntityId`. What then happens: `entityTypeKey` survives, `entityId` is absent,
`TryReadStringProperty` reports absent as null-with-success by design, `IsEmpty` is false because it
requires *both* pieces blank, and `Validate` refuses with a 422
`customFields.values.referenceIncomplete`. **So every fully-picked reference failed with the message
written for a half-filled one, on every single save — and on a create it failed after the record was
already written**, leaving a saved row with no custom-field values at all.

**It was green in 967 tests**, because three test files had pinned the renamed shape instead of the
wire shape. Fixed in `d6e33472`: five tests now submit the real shape and fail against that rename,
and the verified backend trace is written into the doc comments of
`src/modules/custom-fields/custom-fields/custom-field-value/src/data/models/CustomFieldValueModel.ts`
and
`src/modules/custom-fields/custom-fields/custom-field/src/presentation/EntityReferenceCustomFieldControl.tsx`.

## 11. What NOT to repeat — every item cost a real failure

- **Never infer the reference wire contract from the C# record's parameter names.** §10. This is the
  one that shipped a P0.
- **Mutation testing is the only proof a guard is real.** Nine vacuous or decorative guards have been
  found this way in this programme. Two from this stretch specifically:
  - **`d8a5ac2c`: granting a permission to make 112 broken tests pass, and stopping there, left the
    new guard decorative** — deleting it entirely still survived, because every test now held the
    permission. **The negative case is the test.** Grant only the permissions under test, never
    blanket-permit.
  - **`bdeba8d5`: a test asserting a status code that two different refusals both produce proves
    neither.** Make every other precondition valid so the guard under test is the only thing that can
    refuse, and assert the *effect* was not applied, not merely that an error came back.
- **A broken build turns mutation testing into a rubber stamp.** `dad1e533` discarded five "killed by
  the compiler" verdicts as false: a concurrent build break in another agent's file made every
  mutation look compiler-killed. Confirm the build is green before trusting a compiler-kill verdict.
- **Trailing optional positional parameters are this codebase's most productive bug generator.**
  Adding one compiles everywhere, so nothing points at the call site that needs updating. Four
  instances so far (`OptionsAr` dropped by the controller, `CustomFieldMappingRule` truncating every
  later property to its default, the frontend mapper never copying `optionsAr`, and the
  `MediaFileRegistration` shape that was fixed pre-emptively by taking one optional
  `MediaFileOwner` instead of two loose optionals). **When adding a property to any CustomField DTO,
  check all four hops** — request → command → handler/entity → mapping rule → response — plus the
  frontend JSON → model → mapper → entity → initial-values.
  `CustomFieldsControllerCommandMappingTests` is the one that catches the real bug shape.
- **A nullable `TenantId` in a unique index gets you no database protection on any provider.**
  Auto-filtered to `IS NOT NULL` on SqlServer and Oracle; NULLs distinct on PostgreSql. Every such
  index in this module has a matching application-level guard that IS the enforcement — `FieldGroup`,
  `OptionSet`, `FieldDefinition`. Test the platform case explicitly, not just the tenant case the
  index does cover.
- **A background job has no tenant context, so the ambient filter matches only null-tenant rows.**
  Every job that must see real tenants' rows uses `IgnoreQueryFilters` **load-bearingly, not
  defensively** — the type-change rollback, the snapshot purge, the reference-clearing subscriber, and
  the option-set bound-count. Without it each reports a successful, fictional zero for every tenant.
  This is also why row 4.5 chose an event over a sweeper: a sweeper reading existence checkers from a
  job would conclude every tenant-scoped target "does not exist" and clear every reference in the
  product.
- **`ExecuteDeleteAsync` vs `RemoveRange` matters for anything that must actually leave the table.**
  `BaseDbContext` turns a tracked `Delete` on an `ISoftDeletable` into `Modified` + `IsDeleted = true`,
  which for the snapshot store would leave the plaintext prior value sitting in the table with a flag
  set. EF's in-memory provider cannot execute it, so that delete is untested by the filtered run.
- **Check what a base class does before deriving from it.** `FieldValueSnapshot` deriving from
  `AuditableEntity<Guid>` exported its own plaintext payload into `AuditLog.NewValues` — one
  inheritance edge defeated all four documented constraints of the store it belonged to.
- **Never use migration file-count parity as a check.** SqlServer legitimately lacks
  `SnakeCaseNamingConventionCatchup` in 14 of 14 modules. Verify all 9 artifacts per migration
  (6 files + 3 snapshots) and grep additively: every hit for
  `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|DropIndex` must be inside `Down()`. Note
  the deliberate exception recorded for `7a83e0e2` — four `DropColumn`s against
  `FIELD_VALUE_SNAPSHOTS` are pending drift from `7eb11bc3` and were **kept on purpose**, because
  stripping them orphans the columns forever.
- **Both new option-set foreign keys are `NoAction`, not `Cascade`, and must stay that way.** A second
  cascading path converges and produces SQL Server error 1785 — a defect this module has shipped
  twice. Cascade is the tidier-looking choice, so "fixing" an FK with no `OnDelete` call is the
  realistic regression, and it breaks only on SqlServer, only at migration time.
- **`<Label htmlFor>` is inert** against this codebase's `div role="combobox"` trigger. Assert
  accessible names with `getByRole(..., { name })`, never `getByLabelText`.
- **`fireEvent.click` passes on a keyboard-inoperable trigger.** That is how three product-wide WCAG
  blockers survived until `a33073c4`. Drive Enter, Space and ArrowDown. And `disabled` on a Radix
  `asChild` trigger over a `div` is the native attribute, which the browser ignores — the pointer path
  needs its own guard.
- **Verify a fix by reverting it and recording which assertions fail.** `a33073c4`: 23 of 43 fail
  reverted. `2077ed20`: 20 of 23 fail, including one that finds `[object Object]` painted into an
  input. Tests that pass against already-fixed source prove nothing on their own.
- **`t()` has no default-value option** — an unresolved key renders as its raw dot-path and warns in
  dev. That is why unknown server values are detected against a known set rather than passed through,
  why the docs portal's other locales re-export English verbatim, and why a core-owned fallback state
  must use **core** translation keys, never the absent module's.
- **Oracle landmines:** it silently drops `HasFilter` from generated DDL; zero native `DateOnly`
  support; `VARCHAR2` is BYTE-semantic with no `NLS_LENGTH_SEMANTICS=CHAR` anywhere while `CLOB` is
  character-measured; `TimeOnly` renders as `NVARCHAR2(48)`.
- **Hardcoded frontend gate counts to bump on any catalog change:**
  `formatCustomFieldValue.test.tsx:617` → `toHaveLength(19)`;
  `validatorKindRegistry.test.ts:47-48` → `toHaveLength(13)` twice.
  `valueTypeRegistry.test.ts:27` compares catalog keys against `ALL_VALUE_TYPES`, so it needs no bump.
- **`guides/workspace_custom_fields_guide.md` is edited by multiple concurrent sessions on the same
  day.** Re-read it immediately before editing. Its "Include in exports removes a field from the
  export" claim was wrong in three places and has been corrected — do not reintroduce it; the flag is
  **reported, never used as a filter.**
- **A concurrent session works in these repos on the same day.** Re-read `git log` in the
  superproject *and* both child repos before writing any status claim — a count or a HEAD measured an
  hour ago may already be stale. And **a missing agent completion record is not a missing commit**:
  check `git log` in the child repo before re-doing anything.
- **Repo serialization: anything that builds or tests needs its repo to itself.** File-level ownership
  is not enough. Two agents may work concurrently only in *different* repos.
- **`scripe test backend` must not be piped** if you intend to read the exit code — without
  `pipefail` the pipeline reports the pipe's status. Use the `scripe` CLI for all backend build,
  migration and test work, never raw `dotnet`.
- **`npx tsc --noEmit` is CLEAN on the frontend and must stay that way.** Any error is now yours.
- **`TimezonePicker.test.tsx` was flaky under parallel full-suite load** because the unmocked
  component enumerated every IANA zone in jsdom; fixed in `36ab1622` by stubbing
  `Intl.supportedValuesOf`. If timeouts reappear there, look for a *new* unmocked render, not the old
  flake. Similarly, a test that fails only under parallel load is usually waiting on a **call count**
  that can be satisfied before the response lands — wait on the condition the assertion depends on.
- **`InputSanitizationOptions.HtmlBearingRoutes` is a contract, not configuration.** An entry there
  removes the middleware's protection from that field, so it is only correct when the owning handler
  calls an allowlist sanitizer on it. Never add an entry without reading the handler.
- **`FieldProjectionMiddleware` cannot enforce FLS on a file response** — it works by parsing a JSON
  body and deleting keys. Every file-returning handler must apply restrictions itself, **per entity
  type**, because the resolver keys on the owner entity type's permission resource. The eight existing
  file-returning route prefixes are frozen by a ratchet: a new unenforced file endpoint throws outside
  Production.
- Never dispatch an agent with `isolation: "worktree"` on this project.
- Never start a dev server or browser preview to verify; code-read and tests only.

## 12. Security rules — non-negotiable

- **Never reference any AI tool or vendor** in commit messages, code, comments, or docs. No
  `Co-Authored-By` AI footers. Commits are team work.
- **Never commit API keys, secrets, tokens, or hardcoded credentials.** Env vars / secrets vault only.
  Assume the code could be public or audited.
- **P0 stop rule** (`CLAUDE.md` §10): cross-tenant access, auth or permission bypass, raw secret
  storage, secret logging, booking double allocation, financial corruption, migration data loss,
  youth-data exposure, protected media bypass, revoked device syncing. Fix or contain before dependent
  work. Never "continue and fix later."
- **A shared security boundary does not get changed from inside a feature session.** That is why PD-9,
  the FLS write-path P0, and the `FieldHistoryClassifier` widening each need their own scoped package
  with its own review.
