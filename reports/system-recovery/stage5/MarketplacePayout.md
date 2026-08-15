# Stage 5 Journey Verification — Marketplace: Listing → Purchase → Commission → Payout

**Method:** Independent re-verification by direct file read (no line was trusted from the existing
`reports/system-recovery/modules/Marketplace.md` audit or the master ledger's F-46/F-47/NEW-P0-3
entries without re-opening the actual source). Where prior findings are reconfirmed, that is stated
explicitly. Two genuinely new observations surfaced during this pass that the prior audit did not
call out precisely: (1) the payout Failed-state has no retry/reconciliation path anywhere in the
codebase — the original bug's exact failure mode persists one state further down; (2) the buyer
purchase flow and the entire vendor/developer self-service flow do not exist anywhere in the
frontend, so the "journey" is not reachable end-to-end by an actual user today, independent of the
backend permission-seeding gap.

Both SCRIPE-Backend and SCRIPE-Frontend are separate git repos; all paths below are relative to
their respective repo roots unless prefixed.

---

## 1. Hop-by-hop trace

| # | File:Line | What it does | Tenant/Auth/Error-handling check |
|---|-----------|---------------|-----------------------------------|
| 1 | `SCRIPE-Frontend/src/app/(modules)/(workspace-marketplace)/marketplace/page.tsx` → `AppListingsView.tsx` | Admin-facing storefront browse: publish/unpublish/feature/delete listing cards, paginated. | No auth logic in the component itself (relies on route guard + backend permission gate). **No "Create Listing" affordance anywhere** — `useAppListingsViewModel.ts` exposes `publish/unpublish/toggleFeatured/delete` only. |
| 2 | `marketplace/[id]/page.tsx` → `AppDetailView.tsx` / `useAppDetailViewModel.ts` | App detail page: screenshots, pricing card (display only), reviews tab, admin publish/unpublish/feature actions. | **No "Buy"/"Purchase" button or mutation anywhere in this file or its ViewModel.** Pricing card is read-only. Review delete is confirmation-gated. |
| 3 | `marketplace/my-submissions/page.tsx`, `marketplace/my-earnings/page.tsx`, `marketplace/my-profile/page.tsx` | The three vendor/developer self-service pages. | **All three are literal "Coming Soon" placeholder pages** (`EmptyState` + feature-preview list, badge `common.comingSoon`). Zero data fetching, zero repository/ViewModel wiring. Verified by full read of all three files. |
| 4 | `marketplace/financials/page.tsx` → `FinancialsView.tsx` / `useFinancialsViewModel.ts` / `FinancialsRepository.ts` | Admin financials: purchase history (read-only list, grouped revenue chart per currency), payout list + "Process Payout" button per developer. | `IFinancialsRepository.createPurchase()` **is declared in the interface but never called by any ViewModel or View** — grep-confirmed only `getPurchases`/`getPayouts`/`processPayout` are wired in `useFinancialsViewModel.ts`. Process-payout button uses a single shared `isProcessingPayout` pending flag (same "F-91-style" shared-flag pattern flagged elsewhere in the ledger — UX nit, not a correctness bug for double-processing since the DB-level guard, below, is the real protection). |
| 5 | Backend `CreateAppListingCommandHandler` — `Marketplace.Application/Commands/MarketplaceCommandHandlers.cs:105-164` | Creates an `AppListing` from a client-supplied `DeveloperProfileId`. | Only checks the developer profile **exists** (`devRepo.GetByIdAsync`); never checks it belongs to the caller. No `ICurrentUser` injected. Reconfirmed present. |
| 6 | `UpdateAppListingCommandHandler` / `PublishAppListingCommandHandler` / `UnpublishAppListingCommandHandler` / `FeatureAppListingCommandHandler` / `DeleteAppListingCommandHandler` / `SetAppPricingCommandHandler` — same file, `:169-345` | Mutate/delete/reprice a listing by bare `Id`. | **Zero ownership check in all six handlers** — reconfirmed by direct read. `AppListing.cs` (`Marketplace.Domain/Entities/AppListing.cs`, read in full) confirms the entity has **no `TenantId` property at all**, so the codebase's automatic DB-level tenant filter (`BaseDbContext.ApplyTenantFilters`, keys off any property literally named `TenantId`) cannot backstop this — mechanically reconfirmed by reading `BaseDbContext.cs:277-297` directly, not assumed. |
| 7 | `SubmitAppForReviewCommandHandler` / `ApproveSubmissionCommandHandler` / `RejectSubmissionCommandHandler` / `RequestRevisionsCommandHandler` — same file, `:451-630` | `Submitted → (Approved / Rejected / RevisionsRequested)` state machine; Approve auto-publishes the listing. | Clean, single-admin-action-per-transition state machine (no TOCTOU claim-race shape). `SubmitAppForReviewCommandHandler` includes a real security scan gate (`ISecurityScanService.ScanManifestAsync`) before accepting a submission. Same ownership gap as #6: `AppListingId` trusted with no check the caller's developer profile owns it. Host: `AppSubmissionController.cs` (read in full) — no `ICurrentUser`, decrypts ids with `TryDecrypt` + explicit null/empty guards throughout, consistent error handling. |
| 8 | `PurchaseAppCommandHandler` — same file, `:738-785` | Records an `AppPurchase`: validates listing is published, blocks duplicate purchase, resolves price, increments install counters. | `AmountPaid = pricing?.Price ?? 0` — **server-derived, not attacker-controlled.** `TenantId = request.TenantId` — **trusted verbatim, no `ICurrentUser` cross-check.** DB backstop: `AppPurchaseConfiguration.cs:30-32` unique index on `(TenantId, AppListingId)` ("H-08") closes the TOCTOU double-purchase race at the DB level regardless of the handler's own in-memory check — reconfirmed present. |
| 9 | Commission calculation — searched `Marketplace.Domain`/`Application`/`Infrastructure` for "Commission" | **No commission computation exists anywhere in the Marketplace module.** `AppPricing`/`AppListing`/`DeveloperProfile` have no rate field; `AppPurchasedEventHandler` (`Events/MarketplaceEventHandlers.cs:98-111`) only logs ("Revenue tracking & analytics hook lives here"). | N/A — there is no rate lookup to manipulate because there is no rate lookup at all. See Finding F1. |
| 10 | `PayoutBatchJob.ExecuteAsync` — `Marketplace.Infrastructure/BackgroundJobs/PayoutBatchJob.cs:33-106` | Monthly job: sums `AppPurchase.AmountPaid` per developer for the prior month, creates one `Pending` `DeveloperPayout` per developer, skipping developers who already have **any** payout row for that period. | `IgnoreQueryFilters()` correctly applied (job has no `HttpContext`/tenant context) with an explanatory comment. `IDistributedLock` ("G26") correctly serializes execution across scaled instances. `Amount = revenue.TotalAmount` — the **raw, undiscounted sum**, confirming Finding F1. Dedup check (`existingPayouts`) matches on period alone, **regardless of status** — see Finding F2. |
| 11 | **`ProcessPayoutCommandHandler.Handle`** — `Marketplace.Application/Commands/ProcessPayoutCommandHandler.cs:41-101` (regression-check core) | `Pending → Processing → Paid`, with `Failed` fallback on error. Full trace below (§2). | See §2 for the full mechanical verification. |
| 12 | `AppFinancialsController.ProcessPayout` — `Host/API/Controllers/Marketplace/AppFinancialsController.cs:111-127` | `POST /marketplace/financials/payouts/{id}/process`, `[PermissionRequired("developerpayouts.process")]`. | Decrypts id with `TryDecrypt` + guard. Distinguishes `NotFound` (404) from other errors (400) — a positive pattern not all controllers in this codebase have. No idempotency key at the HTTP layer, but see §2 — the DB-level guard does not depend on one. |
| 13 | `GetDeveloperPayoutsQueryHandler` / `AppFinancialsController.GetPayouts` — `MarketplaceQueryHandlers.cs:329-344`, `AppFinancialsController.cs:89-104` | Returns a developer's payout history by bare `developerProfileId` query param. | **No `ICurrentUser`, no tenant/ownership check.** `DeveloperPayout` has no `TenantId` of its own (ownership only via `DeveloperProfileId → DeveloperProfile.TenantId`), so nothing stops a caller with `developerpayouts.view` from reading any other developer's payout history by id-guessing. Reconfirmed as a real, present gap — see Finding F5. |
| 14 | **`RetryCommissionInvoiceChargeCommandHandler.Handle`** — `Entitlements.Application/Commands/Commissions/RetryCommissionInvoiceCharge/RetryCommissionInvoiceChargeCommandHandler.cs:22-73` (Stage-4 regression check) | Loads invoice via `GetForSystemChargeAsync` (a filter-bypassing, system/job-only fetch), explicitly re-checks tenant, validates status/attempt-count, resets to `Pending` for retry. | See §3 for the full mechanical verification, including the sibling `WaiveCommissionInvoiceCommandHandler` cross-check. |
| 15 | Tenant-isolation infrastructure — `Core.Infrastructure/Database/BaseDbContext.cs:262-368`, `Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs:101` | Reflection-based automatic query filter: for any entity with a `Guid`/`Guid?` property literally named `TenantId`, applies `TenantId == null OR TenantId == CurrentTenantId` (`CurrentTenantId = _currentUser?.TenantId`, itself context-aware via the `X-Tenant-Context` drill-down header). | Confirmed `EntitlementsDbContext.OnModelCreating` calls `ApplyTenantFilters` (line 101). Confirmed `CommissionInvoice.TenantId` is non-nullable, so for this entity the filter reduces to `TenantId == CurrentTenantId` — a platform admin with no drill-down context (`CurrentTenantId == null`) sees **zero** invoice rows, by design ("System admins must use X-Tenant-Context... Without drill-down, they see only TenantId=null... records" — doc comment, `BaseDbContext.cs:273-275`). |
| 16 | Marketplace module DI registration — `Marketplace.Infrastructure/DependencyInjection.cs:94-99` | Permission/menu/feature-provider registrations. | **Reconfirmed independently: all three lines are commented out.** This is the same mitigating mechanism the prior audit found: no admin of any role can currently hold any Marketplace permission string, so findings #5, #6, #7 (part), #8 (part), #13 are real code-level defects but not reachable through the live product today. Not re-derived from scratch here (the prior audit's `PermissionAuthorizationHandler`/`AdminSecurityService` trace was read and spot-checked, not fully redone), but the DI-comment fact itself was independently re-opened and confirmed. |

---

## 2. Regression check — `ProcessPayoutCommandHandler` (double-payout + stuck-Processing)

Full file read: `Marketplace.Application/Commands/ProcessPayoutCommandHandler.cs` (102 lines).
Supporting files independently opened and read in full: `DeveloperPayoutConfiguration.cs`,
`DeveloperPayout.cs`, `DeveloperPayoutRepository.cs`, `MarketplaceUnitOfWork.cs`,
`Core.Infrastructure/Persistence/Repositories/Repository.cs` (the shared base repository),
`Marketplace.Infrastructure/DependencyInjection.cs` (DI lifetimes), the 3 provider migrations
(`AddDeveloperPayoutConcurrencyStamp`, SqlServer/PostgreSql/Oracle), `PayoutBatchJob.cs`,
`AppFinancialsController.cs`, and a repo-wide grep for every assignment of `PayoutStatus.Failed`/
`PayoutStatus.Processing` and for any `Retry`/`Reset`/`Reconcile`/`Reprocess`-Payout command.

### (a) Double-processing guard — mechanically verified, PASS

The handler's protection is a genuine DB-level optimistic-concurrency check, not just the in-memory
`if (payout.Status != PayoutStatus.Pending)` guard (which alone would be a TOCTOU race, as the
original F-46 bug was). Verified the full chain that makes it real:

1. `DeveloperPayoutConfiguration.cs:26` — `builder.Property(x => x.ConcurrencyStamp).IsConcurrencyToken();` — a real EF Core concurrency token, not decorative.
2. `Repository<TEntity,TId>.GetByIdAsync` (`Core.Infrastructure/Persistence/Repositories/Repository.cs:29-32`) uses a **tracking** query (no `.AsNoTracking()`), so the entity returned to the handler stays attached to the DbContext, with its original (DB) `ConcurrencyStamp` value captured in the change tracker's snapshot at query time.
3. `IMarketplaceUnitOfWork`/`IDeveloperPayoutRepository` are both `AddScoped` (`Marketplace.Infrastructure/DependencyInjection.cs:53,61`) against the same scoped `MarketplaceDbContext` — one HTTP request = one DbContext instance shared by both, so the later `Update()`/`SaveChangesAsync()` operate on the exact entity/snapshot the query produced.
4. `Repository.Update()` calls `DbSet.Update(entity)` on an **already-tracked** entity — this does not reset the original-value snapshot; it only marks the entry `Modified`. So the generated `UPDATE` statement's `WHERE` clause correctly uses the DB-original `ConcurrencyStamp`, and the `SET` clause uses the new one the handler just assigned.
5. Migration confirmed present in **all three** providers (`SqlServer/20260803120055`, `PostgreSql/20260803120112`, `Oracle/20260803120129` — all named `AddDeveloperPayoutConcurrencyStamp`), so this isn't a SqlServer-only fix.

Net effect, traced through a genuine two-request race (two separate DbContext instances, as two
concurrent HTTP requests / a client retry / a duplicate job trigger would produce): both read
`ConcurrencyStamp = S0` and both pass the in-memory `Status == Pending` check; the first writer's
`UPDATE ... WHERE Id=X AND ConcurrencyStamp=S0` succeeds and changes the DB value to `S1`; the
second writer's identical `UPDATE ... WHERE ... AND ConcurrencyStamp=S0` now matches zero rows,
EF Core raises `DbUpdateConcurrencyException`, caught by type-name match (`:67`, correctly avoiding
a compile-time EF Core dependency in `Marketplace.Application`, consistent with
`Identity.Application`'s `TransferAdminCommandHandler` convention), and the handler returns
`Error.Conflict` **before ever reaching the Paid transition**. **This closes the exact TOCTOU shape
F-46 described** ("two near-simultaneous calls... both drive it through Processing→Paid, both
publishing `PayoutProcessedEvent`") — only one caller can ever reach the event-publish line for a
given Pending payout. Verdict: **PASS.**

### (b) Stuck-state / retry-reconciliation — NOT FULLY FIXED

The literal F-47 symptom ("payout permanently stuck at Processing") is resolved: if the
Processing→Paid `SaveChangesAsync` throws, the handler's `catch (Exception ex)` block (`:84-96`,
correctly broad — not narrowed to the concurrency exception type) sets `Status = Failed`, assigns a
fresh `ConcurrencyStamp`, and persists it via a third `SaveChangesAsync` call before returning
`Error.Problem`. Confirmed the unit tests (`ProcessPayoutCommandHandlerTests.cs`,
`Handle_ExceptionDuringProcessingToPaid_TransitionsToFailedAndReturnsFailure`) exercise this path
and assert exactly 3 `SaveChangesAsync` calls with a final `Failed` status.

However, tracing **what happens after** a payout reaches `Failed` (the actual question the task
asks — "confirm the fix holds under the same failure mode... not just the specific reported
symptom") surfaces a real gap:

- Repo-wide grep for `PayoutStatus.Failed` and `PayoutStatus.Processing` returns **exactly one
  assignment site each, both inside this same handler** (`:54` and `:90`). No other command,
  handler, or controller action anywhere in the backend ever reads or reassigns a payout's status.
- `AppFinancialsController.ProcessPayout` → `ProcessPayoutCommandHandler`'s own initial guard
  (`:47-48`, `if (payout.Status != PayoutStatus.Pending) return Error.Validation`) means calling the
  *same, only* process endpoint again on a `Failed` payout is permanently rejected — there is no
  "retry" verb, command, or endpoint anywhere in the module (grep for `RetryPayout`/`ResetPayout`/
  `ReconcilePayout`/`ReprocessPayout` — zero matches).
- `PayoutBatchJob.cs:72-79`'s dedup check (`existingPayouts`) matches on `(PeriodStart, PeriodEnd)`
  **regardless of `Status`** — a `Failed` payout row for a given developer+period permanently
  prevents the monthly job from ever creating a new payout row for that same developer+period again.

**Net effect: a payout that fails partway through does not get stuck at "Processing" anymore, but it
does become permanently stuck — now at "Failed" — with zero code path anywhere in the system to
retry, reset, or reconcile it.** This is the same underlying problem the original bug report
described (a failed payout can never be completed through the system), with the terminal state's
name changed but no actual recovery mechanism added. Today this requires a genuine processing error
between the two payout-side `SaveChangesAsync` calls to trigger (currently only a hypothetical DB
blip, since the Stripe call is still a stub per the handler's own comment at `:77-78`), so it is not
imminent, but it is a real, currently-reachable-in-code gap directly on point for what this
regression check was asked to confirm. **Verdict: gap confirmed, not a full pass.**

### (c) A related, narrower exception-safety gap found while tracing (b)

If the **third** `SaveChangesAsync` (the one persisting `Failed`, `:93`) itself throws — e.g. a
second transient DB error immediately following the first, or in principle a fresh
`DbUpdateConcurrencyException` if any future code path ever touches a `Processing` row — that
exception is not caught by anything in `Handle()` (the `catch` block at `:84` is not re-entrant) and
propagates unhandled. The payout would remain DB-committed at `Processing` (its last successfully
saved state), silently reproducing the exact original F-46/F-47 symptom in a narrower,
double-fault scenario. No currently-known trigger for this exists (no other writer touches
`DeveloperPayout.Status` today, confirmed by the grep above), so this is latent rather than live,
but it is a genuine residual gap in the fix's exception-safety. Recorded as Finding F3 below.

---

## 3. Regression check — `RetryCommissionInvoiceChargeCommandHandler` (Stage-4 cross-tenant fix)

Full file read: `Entitlements.Application/Commands/Commissions/RetryCommissionInvoiceCharge/
RetryCommissionInvoiceChargeCommandHandler.cs`. Supporting files independently read in full:
`CommissionInvoiceRepository.cs`, `CommissionInvoicesController.cs`, `CommissionsController.cs`,
`WaiveCommissionInvoiceCommandHandler.cs`, `GetCommissionInvoicesQueryHandler.cs`,
`CommissionInvoice.cs`, `ICurrentUser.cs`, `BaseDbContext.cs:255-368`, and confirmed
`EntitlementsDbContext.OnModelCreating` actually calls `ApplyTenantFilters` (line 101).

The fix (`Entitlements.Application/.../RetryCommissionInvoiceChargeCommandHandler.cs:33-35`):

```csharp
var invoice = await invoices.GetForSystemChargeAsync(invoiceId, cancellationToken);
if (invoice is null || (currentUser.TenantId.HasValue && invoice.TenantId != currentUser.TenantId))
    return Result.Failure(Error.NotFound("Invoice.NotFound", "Invoice not found."));
```

- `GetForSystemChargeAsync` (`CommissionInvoiceRepository.cs:22-25`) confirmed to be exactly what
  its name/the fix's comment claims: `.IgnoreQueryFilters()` — a genuine, deliberate bypass of the
  automatic tenant filter, intended for the system/background-charge path where there is no
  `ICurrentUser`/HTTP context at all. This method is otherwise correctly re-adding `!i.IsDeleted`
  manually so soft-deleted invoices stay excluded even with filters bypassed.
- **The original bug** (per the ledger's NEW-P0-3 and independently reconfirmed by reading the
  handler's own explanatory comment at `:29-32`): this filter-bypassing method was reused from an
  HTTP-reachable handler with **no other tenant check anywhere**, so any admin holding
  `commissions.manage` could retry (and thus mutate — reset to `Pending`, clear failure reason,
  advance `NextRetryAt`) any other tenant's commission invoice purely by ID.
- **The fix's edge case, specifically checked**: `ICurrentUser.TenantId` is documented (`ICurrentUser.cs:41-45`) as `null` for "global admins," and is itself context-aware (returns the `X-Tenant-Context` drill-down tenant if set, else the JWT claim). This means the fix's check is a no-op for a caller whose `TenantId` is null. Traced whether this reopens the same bug for a different admin class:
  - `CommissionInvoicesController.cs`'s class doc comment (`:16-19`): "Tenant admins can view their own, super admins can view all and manage (waive/retry)" — confirming **tenant-scoped admins (non-null `TenantId`) are the expected, everyday caller** of `RetryCharge`, and it is precisely this caller class the fix's `HasValue` branch protects (matches the original bug's own description: "any admin holding commissions.manage").
  - For a genuine platform/global caller (`TenantId == null`, no drill-down), the check is skipped by design — but per `BaseDbContext.cs:273-275`'s documented drill-down model ("System admins must use X-Tenant-Context... Without drill-down, they see only TenantId=null... records") and the fact that `CommissionInvoice.TenantId` is **non-nullable** (`CommissionInvoice.cs:24`, always a real tenant), this is consistent with, not an exception to, the codebase's one documented cross-tenant-access model for platform admins.
- **Sibling-action cross-check**: `WaiveCommissionInvoiceCommandHandler` (same controller,
  `CommissionInvoicesController.cs:91-114`) has **no explicit tenant check at all** — at first read
  this looked like the exact same unfixed bug one action over. Traced why it is actually safe:
  `WaiveCommissionInvoiceCommandHandler` calls `_repository.GetByIdAsync` (`CommissionInvoiceRepository.cs:16-19`), which — unlike `GetForSystemChargeAsync` — does **not** call `.IgnoreQueryFilters()`, so it remains subject to the automatic `TenantId == CurrentTenantId` filter confirmed wired in step 1 above. A tenant-scoped admin's `GetByIdAsync` for another tenant's invoice ID resolves to `null` before the handler body runs → `NotFound`, with no separate check needed. This is the same protection mechanism already verified sound for `DeveloperProfile`/`AppReview`/`AppPurchase` in Marketplace (§1).

**Verdict: PASS.** The fix correctly closes the reported cross-tenant gap for its actual caller
class (tenant-scoped admins), the preserved cross-tenant path for null-`TenantId` callers matches
the codebase's one documented and consistently-applied platform-admin model rather than being a
newly-introduced hole, and the sibling `Waive` action — initially suspected of being the same bug
left open — was traced to a different, independently-sound protection mechanism (the automatic DB
filter it does not bypass).

---

## 4. Findings

| # | Severity | File:Line | Concrete failure scenario |
|---|----------|-----------|----------------------------|
| F1 | **P2** | `Marketplace.Infrastructure/BackgroundJobs/PayoutBatchJob.cs:59-70,87`; `Marketplace.Domain/Entities/DeveloperPayout.cs:15,34-38` | `DeveloperPayout.Amount` is the raw, undiscounted sum of `AppPurchase.AmountPaid` — no platform commission is ever deducted anywhere in the Marketplace module (no rate field on `AppPricing`/`AppListing`/`DeveloperProfile`; `AppPurchasedEventHandler` is a logging stub). Directly contradicts the entity's own doc comments ("Total payout amount **after platform commission deduction**"). If this module is ever activated as-is, developers are paid 100% of gross revenue and the platform retains nothing — the opposite of the documented business model. Not cross-tenant/corruption-class (numbers are internally consistent, just missing a business rule), and currently unreachable behind the DI-registration gap (§1 row 16), so P2 not P0/P1. |
| F2 | **P1** | `Marketplace.Application/Commands/ProcessPayoutCommandHandler.cs:90`; `Marketplace.Infrastructure/BackgroundJobs/PayoutBatchJob.cs:72-79`; repo-wide grep, zero `Retry`/`Reset`/`Reconcile`-Payout command exists | A payout that fails during the Processing→Paid transition reaches `Failed` (fixed, §2b) but then has **no retry/reconciliation path anywhere in the codebase**: the process endpoint's own guard permanently rejects re-processing a non-`Pending` payout, and the batch job's period-based dedup treats a `Failed` row as "already handled" and never re-creates one for that developer+period. This is the core regression-check finding — see §2(b) for full reasoning. Requires manual DB intervention to ever pay that developer for that period. |
| F3 | **P3** (latent, no known trigger today) | `Marketplace.Application/Commands/ProcessPayoutCommandHandler.cs:84-96` | If the third `SaveChangesAsync` (persisting `Failed`) itself throws, the exception is uncaught and propagates out of `Handle()`; the payout remains DB-committed at `Processing` with no application-level recovery, reproducing the original F-46/F-47 symptom in a double-fault scenario. No other code path currently writes `DeveloperPayout.Status`, so this is not reachable today, but it is a real exception-safety gap directly relevant to "does the fix hold under the same failure mode." |
| F4 | **P1** (reconfirmed from prior audit, independently re-verified) | `Marketplace.Application/Commands/MarketplaceCommandHandlers.cs:105-345` (`CreateAppListingCommandHandler`, `UpdateAppListingCommandHandler`, `PublishAppListingCommandHandler`, `UnpublishAppListingCommandHandler`, `FeatureAppListingCommandHandler`, `DeleteAppListingCommandHandler`, `SetAppPricingCommandHandler`) | Zero ownership check on any `AppListing` mutation; `AppListing.cs` (read in full) confirms no `TenantId` property exists for any DB-level backstop. Any caller holding the relevant generic permission can take over, reprice, publish/unpublish, feature, or delete any other developer's listing. Currently gated by the DI-registration gap (§1 row 16) — not live-exploitable today. |
| F5 | **P2** (new — read-side gap, same shape as F4/prior-audit findings) | `Marketplace.Application/Queries/MarketplaceQueryHandlers.cs:329-344`; `Host/API/Controllers/Marketplace/AppFinancialsController.cs:89-104` | `GetDeveloperPayoutsQueryHandler`/`GetPayouts` take a bare `developerProfileId` with no `ICurrentUser`/ownership check and no DB-level backstop (`DeveloperPayout` has no `TenantId`). Any caller with `developerpayouts.view` can view any other developer's payout/earnings history by id. Same DI-gap mitigation applies today. |
| F6 | **P1** (reconfirmed from prior audit) | `RegisterDeveloperProfileCommandHandler` (`:15-43`), `CreateAppReviewCommandHandler` (`:640-689`), `PurchaseAppCommandHandler` (`:738-785`) | All three trust a client-supplied `TenantId` (+`UserId` for reviews) with zero cross-check against the caller's real identity — reconfirmed by direct read. `PurchaseAppCommandHandler`'s charged amount is safely server-derived (not spoofable); only the purchase's tenant attribution is. Same DI-gap mitigation applies today. |
| F7 | **Informational / scope, not a code defect** | Entire `SCRIPE-Frontend/src/app/(modules)/(workspace-marketplace)/marketplace/{my-submissions,my-earnings,my-profile}/page.tsx`; `IFinancialsRepository.createPurchase` (never called); no Create/Edit-listing UI (reconfirmed) | The buyer purchase flow and the entire vendor/developer self-service flow (create listing, submit for review, track submission status, view own earnings, manage own profile) do not exist anywhere in the frontend. Combined with the independently-reconfirmed backend permission-seeding gap (§1 row 16), the full "listing → purchase → commission → payout" journey is not reachable end-to-end by an actual user through the live product today, from either the vendor or the buyer side. Only the platform-admin-facing surfaces (browse/publish/feature/delete, categories, developer verification, submissions review queue, financials/process-payout) are wired. |

---

## 5. Regression-check summary (explicit pass/fail)

| Check | Result |
|-------|--------|
| (a) Real idempotency/state-guard preventing the same payout being processed twice (concurrent retries, duplicate triggers, double-click) | **PASS** — DB-level optimistic concurrency (`ConcurrencyStamp`), mechanically verified end-to-end: EF config → tracking-query/shared-DbContext semantics → migration present in all 3 providers → exception correctly caught and converted to `Error.Conflict` before the Paid transition. |
| (b) A payout that fails partway through cannot get permanently stuck with no retry/reconciliation path | **FAIL** — no longer stuck at literally "Processing," but permanently stuck at "Failed" instead; zero retry/reconciliation code path exists anywhere in the backend (F2). |
| (c) Fix holds under the same failure mode that caused the original bug, not just the specific reported symptom | **PARTIAL** — the double-processing failure mode (a) is closed for its actual mechanism (DB race), not just the reported symptom. The stuck-state failure mode (b) is not closed for its underlying mechanism (a failed payout has no way back to completion) — only the specific reported symptom (the status label "Processing") was addressed, plus a narrower double-fault variant of the same mechanism remains open (F3). |
| `RetryCommissionInvoiceChargeCommandHandler` — tenant cannot trigger/view a retry on another tenant's commission invoice | **PASS** — verified including the null-`TenantId` edge case (confirmed intentional, matches the codebase's one documented drill-down model) and the sibling `WaiveCommissionInvoiceCommandHandler` (independently safe via the automatic DB filter it does not bypass). |

---

## 6. Tenant isolation — end-to-end summary

- **`DeveloperProfile`, `AppReview`, `AppPurchase`, `CommissionInvoice`**: all have a real `TenantId`
  property and are correctly protected by the automatic `BaseDbContext.ApplyTenantFilters` DB-level
  filter (mechanically re-verified by reading the filter's reflection/expression-building code
  directly, not assumed from the entity list alone).
- **`AppListing`, `AppCategory`, `AppSubmission`, `DeveloperPayout`, `AppPricing`, `AppCategoryMapping`,
  `AppScreenshot`, `AppReviewTask`, `AppInstallCount`**: no `TenantId` property, so zero automatic
  filtering; ownership (where it exists at all) flows only through FK chains that the Application
  layer does not currently verify (F4, F5).
- **List views / single-item fetch**: purchase list (`GetAppPurchasesQueryHandler`) correctly
  supports an optional tenant filter on top of the automatic DB filter; payout list (`GetDeveloperPayoutsQueryHandler`) has no such check (F5). No export functionality exists anywhere in the Marketplace module (grep-confirmed, zero matches) — no export-specific leak surface to assess.
- **Commission invoices**: correctly protected on both the explicit-check path (Retry, fixed) and the automatic-filter path (Waive, GetInvoices/GetAllCommissions/GetTenantCommissions), cross-verified against `EntitlementsDbContext`'s actual `OnModelCreating` wiring rather than assumed from the base class alone.
- All of the above is currently moot for live exploitability because the Marketplace permission/menu/feature-provider DI registrations remain commented out (`Marketplace.Infrastructure/DependencyInjection.cs:97-99`, independently reconfirmed) — no admin of any role can hold any Marketplace permission string today. This is the same load-bearing, fragile-by-design mitigation the prior module audit found; it was re-opened and re-confirmed here, not re-derived from first principles against `PermissionAuthorizationHandler` a second time.

---

## 7. Files read in full during this verification

**Backend:** `ProcessPayoutCommandHandler.cs`, `ProcessPayoutCommandHandlerTests.cs`,
`RetryCommissionInvoiceChargeCommandHandler.cs`, `DeveloperPayoutRepository.cs`, `AppPurchase.cs`,
`Repository.cs` (base), `MarketplaceUnitOfWork.cs`, `AppPurchaseConfiguration.cs`,
`DeveloperPayoutConfiguration.cs`, `DeveloperPayout.cs`, `PayoutBatchJob.cs`,
`AddDeveloperPayoutConcurrencyStamp` migrations (all 3 providers), `AppFinancialsController.cs`,
`MarketplaceQueryHandlers.cs` (GetAppPurchases/GetDeveloperPayouts sections), `MarketplaceCommandHandlers.cs`
(full file, all 17 handlers), `AppPricing.cs`, `MarketplaceEventHandlers.cs`,
`Marketplace.Infrastructure/DependencyInjection.cs`, `AppListing.cs`, `AppSubmissionController.cs`,
`CommissionInvoiceRepository.cs`, `CommissionsController.cs`, `CommissionInvoicesController.cs`,
`WaiveCommissionInvoiceCommandHandler.cs`, `GetCommissionInvoicesQueryHandler.cs`,
`CommissionInvoice.cs`, `ICurrentUser.cs`, `BaseDbContext.cs` (tenant-isolation section),
`EntitlementsDbContext.cs` (OnModelCreating wiring).

**Frontend:** `marketplace/[id]/page.tsx`, `AppDetailView.tsx`, `useAppDetailViewModel.ts`,
`AppListingsView.tsx`, `financials.endpoints.ts`, `FinancialsView.tsx`, `IFinancialsRepository.ts`,
`useFinancialsViewModel.ts`, `marketplace/page.tsx`, `marketplace/my-submissions/page.tsx`,
`marketplace/my-earnings/page.tsx`, `marketplace/my-profile/page.tsx`.

**Reports/context (read, not trusted blind):** `reports/system-recovery/modules/Marketplace.md`,
relevant sections of `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`.

---

VERDICT: NOT YET PASS — payout double-processing is genuinely fixed, but a failed payout has no retry/reconciliation path anywhere in the code (same failure mode as the original bug, one state later), and the buyer-purchase/vendor-self-service journey this task traces does not exist in the frontend at all.
