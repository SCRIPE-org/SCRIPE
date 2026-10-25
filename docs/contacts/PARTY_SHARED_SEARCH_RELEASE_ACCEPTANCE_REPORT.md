# Party Shared Search — Focused Acceptance Report

**Date:** 2026-10-25
**Release decision:** **NOT READY** — authenticated functional acceptance now passes, but deployed-database backlog completion and production-cardinality/full-pipeline query cost remain unverified.

| Gate | Result | Evidence |
|---|---|---|
| Best-visible-alias ranking | **PASS** | Two focused relational SQLite regression tests passed (2/2): best visible alias ranking and bounded Arabic/English typo matching. Not PostgreSQL evidence. |
| Profile-row concurrent/stale update | **PASS** | PostgreSQL API test passed (1/1) on isolated `SCRIPE_PARTY_E2E_CLOSURE_20261025`: winning request 204, concurrent loser 409, stale retry 409, and winning profile/version persisted. |
| Person/Organization shared lookup API | **PASS** | PostgreSQL API test passed (1/1) on that isolated target. It covered the Party routes and generic `party.person` / `party.organization` search and resolve, tenant hiding, FLS-safe results, Arabic/typo matching, encrypted IDs and foreign-ID not-found behavior. |
| Test-target schema setup | **PASS** | The test fixture now migrates both PartyKernel and Identity, and verifies both use the same guarded target. This addresses the first run’s `identity.permissions` missing-table error. |
| Core lookup contract | **PASS (source review)** | Current Core safety flags default false and the registry fails closed. Party’s providers opt in only after applying the tenant scope and FLS field allowlist in the owning query path. |
| API startup / DI | **PASS (current runtime)** | Current Release API resolved `IPublicEditionProvider`, initialized all 17 module schemas/outbox tables against the isolated PostgreSQL target, and returned `/health/ready` HTTP 200. The historical raw dump is unavailable and its reported recursion did not reproduce. A sandboxed launch showed PostgreSQL loopback denied (`SocketException 10013`); with authorized loopback access and the isolated DB, startup completed. No actual dependency cycle is confirmed; no Core/Host registration changed. A separate Stripe health check logged missing `entitlements.stripe_event_logs` because this acceptance DB did not apply Entitlements migrations; HTTP 200 is not full all-module health certification. |
| Historical DI trace root cause | **NOT_RUN / UNCONFIRMED** | The captured original managed stack and inner exception are absent. Current Release startup passes and source review did not establish a concrete dependency cycle, so no shared Core/Host registration change was justified. |
| Authenticated Quick Contact browser E2E | **PASS** | Focused Chromium test passed 1/1 in 34.2 s against the isolated PostgreSQL API. It used a refreshed user-scoped DPAPI fixture and tenant admins provisioned in the isolated DB, logged in through the real UI, typed a name into Quick Contact, received and selected the matching encrypted canonical Party ID, opened the matching profile, and ran cleanup. The test database had to receive standard Identity and Entitlements dev seeds so its tenant admin had an active edition with `PartyKernel.Enabled`; no permission or feature check was bypassed. |
| Populated search-index backfill | **PASS (1,001-root cohort)** | PostgreSQL API test created a Party through HTTP, seeded 1,000 additional roots through PartyKernel persistence, removed all tenant-scoped index terms and markers with EF, verified batches `[500, 500, 1, 0]` and 1,001 completion markers, and confirmed the HTTP search result. Global deployed-backlog completion remains unverified. |
| Existing deployed-database backfill backlog | **NOT_RUN (current closure)** | This closure run verified the full 1,001-root acceptance cohort, not the current shared Development database backlog. No production/shared backfill was started. |
| Common-token PostgreSQL query cost | **LIMITED PASS** | `EXPLAIN (ANALYZE, BUFFERS)` for one-token `legacy` visited 8,008 term rows and grouped 2,002 candidates before returning 501; it used 16,175 shared-hit buffers (16,172 at the index scan), fetched 16,024 heap tuples, made 6 index searches, and measured 0.358 ms planning / 14.514 ms execution. The result cap does not bound database work. This synthetic cohort is not production-scale or full API-pipeline certification. |
| Phone search / email search / duplicate suggestions | **DEFERRED** | Separate Party policy decisions remain open: phone region/extension behavior; email local-part and IDNA policy; authorized candidate fields/scope/threshold/reviewer workflow. No production adopter is claimed. |

## Changes in this closure

- `PartyKernelUnitOfWork` confirms the persisted Party row version after a generic EF update failure and returns a concurrency conflict only when the row changed or disappeared; unrelated database failures still propagate.
- The PostgreSQL API acceptance fixture migrates Identity and PartyKernel on the same database, so the registry’s permission lookup is available on a clean isolated target.
- Acceptance matrix and handoff documents were reconciled with the fresh PostgreSQL passes and remaining open gates.

## Focused run record

- PostgreSQL backfill: `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~PartySearchBackfill_RebuildsLegacyTermsAndMakesThePartySearchable --logger "console;verbosity=detailed"` — exit 0, 1 passed, 0 failed, 48.2 s; runner SDK 11.0.100-rc.2, test runtime .NET 10.0.13. The earlier build-and-run invocation also exited 0, 1 passed. Existing dependency advisories, preview SDK notice, EF Relational version conflict, and unrelated analyzer warnings remain visible.
- Initial browser attempt (superseded): `pnpm exec playwright test e2e/contacts.spec.ts --project=chromium --grep "Quick Contact Lookup searches" --reporter=list` — exit 1 at `loginViaUi`; the old fixture had no matching account on the isolated target, so no search request ran.
- Authenticated browser rerun: `pnpm exec playwright test e2e/contacts.spec.ts --project=chromium --grep 'Quick Contact Lookup searches' --reporter=list` — exit 0, 1 passed in 34.2 s. Ran from the host context with `PARTY_E2E_API_BASE_URL` and `NEXT_PUBLIC_API_URL` pointed to the isolated API on port 5037; it completed login → typed search → encrypted-ID selection → profile open → cleanup. Earlier failures were due first to sandbox loopback denial, then missing test tenant records/edition; those test-environment conditions were corrected without changing the Party feature gate.
- API startup: standalone Release host against `SCRIPE_PARTY_E2E_CLOSURE_20261025`; all 17 schema/outbox initializers completed and `GET /health/ready` returned 200. The host was stopped after the check. This was not a full module-migration or Stripe-health certification.

## Handoff actions

- Browser acceptance is closed for this focused UI path. Keep the refreshed DPAPI fixture local and encrypted; do not copy credentials to repository files or reports.
- If the historical DI trace still needs forensic resolution, provide the original dump or full sanitized stack; current standalone startup passes and no concrete cycle is established.
- Verify the complete deployed backlog and evaluate representative production-cardinality/full-pipeline query plans. Keep query-work claims separate from the application’s result cap.
- Party retains ownership of the phone, email and duplicate-suggestion decisions. No automatic merge or global identifier uniqueness is implied.

**No release-readiness or complete-coverage claim is made.** SQL Server/Oracle runtime certification and broader frontend browser acceptance were not performed in this focused closure.
