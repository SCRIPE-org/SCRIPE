# SCRIPE Wave-2 Total Completeness Sweep

**Status:** IN PROGRESS. Started 2026-08-05.
**Directive (verbatim intent):** every existing module/feature (admins, subscriptions, entitlements, webhooks, etc. — anything already built, NOT Wave-2 net-new products) must be brought to full completeness: no missing controller/handler/dashboard-aggregate/method, no P0/P1 defect left open. Frontend must hit the design bar with genuinely excellent UI/UX. Do not ask "does X already exist" — audit, find the shortage, close it.

**Source of truth for the backlog below:** `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` + its 16 `modules/*.md` + 9 `stage4/*.md` + 5 `stage5/*.md`, and `reports/SCRIPE_FRONTEND_DESIGN_BAR.md` / `SCRIPE_FRONTEND_MASTER_REMEDIATION_PLAN.md` / `SCRIPE_FRONTEND_APP_WIDE_SWEEP_WAVES.md` / `SCRIPE_FRONTEND_HOW_TO_REVIEW.md`. Full synthesis of all of these was done 2026-08-05 (see chat transcript) — this doc does not repeat that detail, it tracks execution against it.

**Critical caveat carried forward:** the Master Ledger itself contains multiple "claims FIXED but a later stage re-verified and found it incomplete" cross-references (Billing dashboard being the worst: a P0 was patched at the code level via commit `cbb3b5de` but the fix is *self-healing only for a tenant's next subscription event* — already-provisioned tenants need an explicit `ResyncTenantPermissionsCommand` run, which the ledger states was never executed). **Nothing in the backlog below is trusted as fixed just because a doc says so — every item is re-verified against current source before being marked closed in this doc.**

---

## Decisions needed / flagged (not blocking, noted for the user)

- **Marketplace & Plugins DI-gap (permission/menu/feature-provider registrations commented out in each module's `DependencyInjection.cs`).** This is *why* both modules are business-deferred — no admin can be granted their permissions today. Fixing every IDOR/ownership-check finding in both modules regardless (pure correctness, correct whether live or not), but leaving the actual DI-uncomment (= going live for real admins/tenants) as an explicit decision point rather than silently flipping a commercial surface live. Will flag again at report-back time; default assumption is fix-but-keep-deferred unless told otherwise.

---

## Execution log

| Wave | Scope | Status |
|---|---|---|
| A | P0/Critical re-verification (5 claims) | DONE. 3 already fixed by earlier commits (SF-1 `5b72489a`, GetTenantDomainsQueryHandler `677b6df3`, Compliance DSR mutation `3c28f621`) — verified, not re-touched. 2 confirmed genuinely still broken and fixed this pass (see below). |
| A-fix-1 | Compliance GDPR export/erasure/retention silent no-op (6 of 7 EF query blocks missing IgnoreQueryFilters in background-job context) | FIXED. Commit `b5d9ac6a` (SCRIPE-Backend). |
| A-fix-2 | PlatformOnly permission flag was grant-time-only, zero authorization-time enforcement (S5-P0-2 defense-in-depth gap) | FIXED. Commit `8f18db57` (SCRIPE-Backend). New `IAdminPermissionCache.GetPlatformOnlyPermissionCodesAsync`, checked in `PermissionAuthorizationHandler`. |
| A-fix-3 | Entitlements: `ChangeUserPlanCommandHandler` zero seat-limit check (100% reproducible plan-change bypass) + `CommissionsController.UpdateGlobalCommissionRate` gated by view-only permission | FIXED. Commit `5459d3d0` (SCRIPE-Backend). |
| B | Module sweep batch 1 (Compliance + Identity + Entitlements remainder) | 7 parallel background agents dispatched, each in an isolated worktree, none commit — I verify+commit each on return. Scope: Compliance DSR audit trail+hygiene, Compliance retention taxonomy+Data Inventory vocab reconciliation, Compliance DSR detail page+RegulationView gating, Identity SF-3/SF-7/SF-8+hygiene, Entitlements multi-provider EF filter+dup-key+concurrency+precision, Entitlements payout idempotency+LeadsController gaps, Entitlements F-91 frontend pattern (8 sites)+locale+dropdown error state. |
| Dev-Tools | CLI hardening | DONE. Commit `0ddcb36` (SCRIPE-Dev-Tools). F1/F2/F3 were already fixed by an earlier `71fbcf6`. Remainder: found and fixed a live, PoC-verified shell-injection in `docs-sync.ts` (beyond the originally-flagged scope), unescaped package-install injection in `packages.ts`, 3-way inconsistent secret redaction, honest docs for 5 non-functional `db` stubs (not half-implemented), Studio's weaker validator on 2 endpoints including a WebSocket twin found along the way. 34/35 tests green (1 pre-existing unrelated failure). |
| Frontend batch 1 | Compliance DSR detail+RegulationView, Entitlements F-91 pattern (8 sites) + locale cleanup + dropdown error | DONE. Landed uncommitted (orchestrator ran out before its own final build pass, never reported back) — found via a full `git status`/`git diff` sweep, not a notification. One real TS error found (`EditionsVM` loose interface didn't declare `allEditionsForSelect`, causing implicit-`any` on 2 dialogs) — fixed. Verified: `scripe build frontend` clean, `scripe validate-locales` 0 missing/undefined keys, `scripe lint frontend` 0 new errors (3 pre-existing unrelated errors in core/crud found and flagged as a separate follow-up, not fixed here). Did NOT click through the live UI (no dev credentials on hand) — flagged explicitly, not glossed over. Commits `b98a77a0` (Compliance) + `a796ede5` (F-91 batch), SCRIPE-Frontend. |
| Backend batch 1 remainder | Entitlements gaps | DONE — landed as 5 commits (`8d3ad155`..`83d83159`) via the same untracked-notification path: dup-key/unique-index filter alignment across providers, commission invoice id encryption + real concurrency guard, DSR audit trail / consent-purpose FK check / error mapping fixes. Also found+committed via direct verify: payout.paid webhook idempotency (`1aa7f268`), Compliance data-inventory/retention vocabulary fix (in `SCRIPE-Backend`, folded into earlier commits). |
| Identity remainder | SF-3/6/7/8, AdminByIdQuery disclosure | NOT YET STARTED — none of the 5 landed batch-1 commits touch Identity. Still open. |

Not yet started: Module sweep batch 2 (FacilityOperations/Hrms/PartyKernel/OrganizationCore/WorkManagement), batch 3 (Marketplace/Plugins/Media/Integrations/Communication/Analytics/CustomFields), Identity remainder (above), backend error-handling completion, frontend core-component overhaul, frontend residual design-bar re-sweep.

**Standing rule from this point on: no `isolation: "worktree"` on any dispatched agent — user explicitly wants direct/local work only. Confirmed root cause of 3 concrete failures this session (stale forks, one agent fully blocked from writing its own repo). See [[feedback-no-worktree-isolation]] memory.**

(table grows as waves complete — see bottom entry for latest state if this doc is being read cold)
