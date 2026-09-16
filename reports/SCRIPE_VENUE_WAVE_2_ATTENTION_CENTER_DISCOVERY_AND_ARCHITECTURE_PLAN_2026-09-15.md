# SCRIPE Venue Wave 2 — Attention Center: Discovery and Architecture Plan

**Status:** GREEN — implementation complete and focused automated gates passed. External browser, Docker-provider, and full TypeScript-memory evidence remain explicitly unverified.

**Date:** 2026-09-15  
**Owning context:** Resource Scheduling & Booking (RSB)  
**Scope boundary:** read-time operational projection; never a second source of booking, availability, maintenance, pricing, or finance truth.

## 1. Product outcome

Give an authorized Venue operator one truthful, resource-scoped place to find operational contradictions and configuration gaps that can be resolved in an existing Venue workflow. The first release is deliberately narrow: it reports only facts RSB can prove now, and links the operator to the source workflow that repairs the fact.

It does not create an alert workflow, acknowledge/dismiss state, synthetic dashboard count, SLA, escalation clock, work order, or financial collection queue.

## 2. Repository-grounded current reality

The completed slice provides an RSB read-time query/controller, an explicit `venue-attention.view` permission/menu item, and a Venue Attention Center route/data contract. The unrelated Entitlements `OperationalAlert` persistence remains a dead-letter/integration concern and is not reused.

RSB does already own the facts needed for the limited initial set:

- `SchedulableResource` has publication state, composition, capacity, and a Facility resource-profile reference.
- `AvailabilityCalendarRepository.HasAnyUsableActiveCalendarAsync` defines a usable base calendar as Active, covering an instant, and containing at least one window.
- `Blackout` and `MaintenanceBlock` are resource-specific UTC half-open intervals with `HardBlock` and are authoritative availability layers.
- `Reservation` owns requested UTC interval and lifecycle status. The capacity-holding states are Held, Confirmed, and CheckedIn; held rows only remain live while a matching Active `BookingHold` has `ExpiresAtUtc > asOfUtc`.
- Existing Booking 360 (`/venue/bookings/{reservationId}`) and Availability (`/venue/availability`) are real resolution destinations.

## 3. Ownership contract

RSB owns detection and returns a read-only projection from its own persistence. Facility Operations remains the owner of the resource-profile hierarchy facts; Identity remains the owner of tenant, permission, and operational-data-scope decisions.

The attention query must use neutral Core contracts for Facility/Identity facts. It must not access a Facility Operations or Identity DbContext, repository, table, navigation, or SQL join. It must not persist a duplicate alert aggregate.

## 4. Scope

### In scope

- A paged, read-only RSB attention query/API and Venue Attention Center page.
- The three signals approved in section 8.
- Server permission and operational-data-scope enforcement before count, sort, and page exposure.
- Clear navigation to existing authoritative repair workflows.
- English/Arabic/RTL-safe UI and focused backend/frontend tests.

### Out of scope

- Alert acknowledgement, ownership, snooze, notification, scheduled escalation, or work orders.
- Any Finance, payment, deposit, refund, quote, pricing, cutoff, SLA, attendance, or maintenance-progress signal.
- Changes to availability precedence, booking conflict rules, hold expiry, quota, lifecycle, or the operational-scope policy.
- An overview/dashboard count until the underlying attention query exists and its scoped count is proven correct.

## 5. Architecture decisions

1. **Projection, not persistence.** Each request computes current facts; a signal disappears when its source fact is repaired. There is no `AttentionAlert` table and no fake “resolved” state.
2. **RSB-only source joins.** Resource, calendar, block, reservation, and live-hold predicates are evaluated inside RSB. Cross-context data is supplied only through scalar Core contracts.
3. **Truth before page.** Resource scope is resolved before RSB candidate count/order/page, never by filtering a page after it was retrieved.
4. **No timing inference.** `AsOfUtc` is returned so a consumer knows when live-hold/calendar predicates were evaluated. It does not create due-soon, overdue, or escalation semantics.
5. **No silent disclosure.** A signal is omitted unless the caller can view its source category and can access its resource through operational data scope. No source reason, ID, or count leaks from an omitted signal.
6. **No generic resolution mutation.** “Resolve” means open Booking 360 or Availability. The source command remains the only mutation authority.

## 6. Authoritative data and exact reusable rules

| Fact | Authoritative source | Exact repository/aggregate rule reused |
|---|---|---|
| Published, searchable leaf | RSB `SchedulableResource` | Non-deleted, non-composite, `PublicationStatus == Published`, `ArchivedAtUtc == null`, with capacity; matches the existing availability-search eligibility shape. |
| Usable base calendar at an instant | RSB `AvailabilityCalendar` | Active; `EffectiveFrom <= asOfUtc`; `EffectiveTo == null || EffectiveTo > asOfUtc`; at least one `AvailabilityWindow`. This is the existing `HasAnyUsableActiveCalendarAsync` contract. |
| Hard closure | RSB `Blackout` / `MaintenanceBlock` | Non-deleted block with `HardBlock == true`; stored UTC half-open interval `[StartUtc, EndUtc)`. Soft blocks are excluded. |
| Live allocation | RSB `Reservation` + `BookingHold` | Confirmed or CheckedIn, or Held with an Active hold where `ExpiresAtUtc > asOfUtc`. Draft, Requested, PendingApproval, terminal states, and expired-but-unswept holds are not attention allocations. |
| Overlap | RSB interval truth | Half-open intersection: `left.StartUtc < right.EndUtc && right.StartUtc < left.EndUtc`. Touching endpoints are not overlaps. |

## 7. Severity model

This is an operational severity, not the final delivery-audit P0–P3 taxonomy.

- **High** — two authoritative RSB facts presently contradict safe resource allocation: a hard closure intersects a capacity-occupying booking.
- **Warning** — a published leaf has lost its usable base availability configuration. It is a configuration gap, not proof of an immediate incident.
- **No Critical level in Wave 2.** “Critical because it starts soon/has started” would require a cutoff, staffing, notification, or incident policy that does not exist.

## 8. Approved signal inventory

| Signal key | Authoritative source | Exact detection rule | Severity rationale | Resolution destination | Permission and scope requirements | Reliably computable today? |
|---|---|---|---|---|---|---|
| `published-resource-without-usable-base-calendar` | `SchedulableResource`, `AvailabilityCalendar` | At `asOfUtc`, a non-deleted, non-composite, non-archived published resource with capacity has **no** Active calendar satisfying the usable-calendar rule in section 6. | **Warning**: publishing requires this prerequisite; an ended/deactivated/empty calendar makes a published resource operationally incomplete. This does not claim that every instant is closed, because dated exceptions are a separate layer. | `/venue/availability?resourceId={encryptedResourceId}`. The page is the existing owner of calendar authoring and availability preview. | Endpoint: new `venue-attention.view`, `schedulable-resources.view`, and `availability-calendars.view`; action additionally requires existing calendar create/update permission. Resource must pass operational scope. | **Yes.** It is an exact present-time configuration predicate already used at publication time. |
| `hard-blackout-overlaps-live-allocation` | `Blackout`, `Reservation`, `BookingHold` | A non-deleted `Blackout` with `HardBlock == true` overlaps a live allocation on the same resource using the half-open and live-hold rules in section 6. One signal per `(blackout, reservation)` pair. | **High**: a safety closure and a resource allocation coexist. No “starts soon” escalation is inferred. | Primary: `/venue/bookings/{encryptedReservationId}` for reschedule/cancel/lifecycle action where permitted. Secondary: `/venue/availability?resourceId={encryptedResourceId}` to amend the closure only where appropriate. | Endpoint: `venue-attention.view`, `reservations.view`, and `blackouts.view`; resource must pass operational scope. The API omits block reason by default and emits nothing if any required visibility is absent. Destination actions retain their own permissions. | **Yes.** All input facts and overlap semantics are RSB-owned and currently authoritative. |
| `hard-maintenance-block-overlaps-live-allocation` | `MaintenanceBlock`, `Reservation`, `BookingHold` | Same as the blackout signal, substituting a non-deleted `MaintenanceBlock` with `HardBlock == true`. One signal per `(maintenanceBlock, reservation)` pair. | **High** for the same factual contradiction. It does not describe maintenance progress, owner, work order, or overdue maintenance. | Primary: Booking 360; secondary: Availability workspace. | Endpoint: `venue-attention.view`, `reservations.view`, and `maintenance-blocks.view`; resource must pass operational scope. No source reason is exposed unless the caller already has the block-view permission. | **Yes.** This is a closure/allocation contradiction, not a maintenance-workflow inference. |

## 9. Explicitly rejected signals

| Candidate | Why it is rejected now |
|---|---|
| “Maintenance is overdue”, work owner, vendor, progress, or completion | RSB has a closure interval, not a maintenance workflow, work order, assignment, or completion truth. |
| “Upcoming closure” / notify affected bookers | No notice horizon, communications policy, audience policy, or maintenance workflow exists. A timestamp alone is not an attention rule. |
| Expired Active hold | The expiry job is the owner of this recovery path. Without a job-lag/SLO policy this would generate routine noise; expired-but-unswept holds have deliberate quota/capacity semantics. |
| Held reservation without an apparent live hold | No safe operator correction exists, and transient/job timing would be confused with corruption. This belongs in a future integrity/recovery monitor with an explicit repair policy. |
| Request, approval, check-in, no-show, or completion “overdue” | No timing/cutoff/attendance/actual-end policy exists. |
| Payment, deposit, invoice, receivable, refund, or financial exposure | Finance is not implemented as authoritative Venue truth. |
| Missing/invalid quote, price, or price snapshot | Pricing/quote truth is not implemented; `Reservation.PriceSnapshot` is not a basis for an operator finance signal. |
| Capacity-bucket/ledger drift | A bounded authoritative reconciliation and repair destination do not exist. Producing a warning without a safe resolution path would be misleading. |
| Status-history invariant violation | It may be useful for a future data-integrity monitor, but imported/history-baseline semantics and an operator-safe correction path are not defined. |
| Facility-profile inactivity or operating-policy warning | Facility owns the operational profile; no approved cross-context aggregate projection/rule defines when a profile condition must become a booking attention item. |

## 10. Required backend shape

Add a read-only RSB application query, for example `GetVenueAttentionSignalsQuery`, with bounded `page`, `pageSize`, optional signal-kind filter, and a server-generated `asOfUtc`. Return encrypted source IDs only, resource name, signal kind/severity, interval where applicable, permitted resolution routes, `totalCount`, and `isTruncated` where a defensive upper bound is reached.

Add a dedicated RSB controller resource such as `GET /api/v1/venue-attention`. It requires `Venue.Enabled` and the new `venue-attention.view` permission. It does not accept a tenant ID, resource ID, severity, or “resolved” value as an authority claim.

The detector should live behind a dedicated RSB repository/query projection interface rather than scattering joins across handlers. It may join RSB tables in `ResourceSchedulingBookingDbContext`; it may not join Facility or Identity tables.

## 11. Operational-data-scope enforcement matrix

The existing single-target `IFacilityResourceProfileReader.GetByIdAsync` and `IOperationalScopeAccessResolver.CanAccessAsync` are correct for a detail request, but are not sufficient for an accurate attention list: using them after `Skip/Take` would repeat the known Restricted-mode under-return problem.

Wave 2 must add a narrow, neutral bulk path before the attention API:

1. Facility Operations supplies only tenant-scoped scalar resource-profile hierarchy coordinates for a bounded set/all candidate profile IDs: profile ID, facility ID, and site ID.
2. Identity evaluates those coordinates under the existing policy (TenantWide default, Restricted default deny, Site/Facility/Resource grants, additive grants, protected owner, and audited override) and returns only accessible profile IDs.
3. RSB uses those IDs in its **RSB query predicate before `Count`, ordering, and paging**.

This is a contract extension, not a policy redesign. The Identity implementation should load grants once per request and preserve the existing audit outcome for `venue.scope.override` in a single auditable attention-query record; it must not issue a per-row audit or silently bypass scope. Facility remains the only code that reads its topology persistence.

## 12. Permission matrix

| Surface | Required server permissions | Scope rule |
|---|---|---|
| Attention endpoint/route | New `venue-attention.view` and `Venue.Enabled` | Current effective tenant only. |
| Calendar-gap signal | `schedulable-resources.view` + `availability-calendars.view` | Authorized resource only. |
| Hard blackout conflict | `reservations.view` + `blackouts.view` | Authorized resource only. |
| Hard maintenance conflict | `reservations.view` + `maintenance-blocks.view` | Authorized resource only. |
| Booking 360 destination | Existing booking-360 endpoint/action permissions | Re-evaluated independently by the destination. |
| Availability destination | Existing availability/calendar permissions | Re-evaluated independently by the destination. |

Frontend permission checks are only visibility ergonomics. The API computes no signal the caller cannot view and applies the operational scope itself.

## 13. Frontend scope

Add an `attention-center` Venue submodule and a `/venue/attention` route. Follow the established `View → ViewModel → Repository → Service → IApiService` path and register it in the existing Venue DI container and locale registry.

The initial page should provide:

- a severity/kind-aware list with resource, concise factual description, relevant UTC/local interval, and `asOfUtc` freshness;
- an empty state that says no *visible current* signals, not that the venue has no problems globally;
- loading, permission-denied, error, retry, and truncated-result states;
- explicit “Open booking” / “Open availability” links only when the relevant destination permission is present;
- no fake “Resolve”, “Dismiss”, owner, SLA, or payment action;
- EN/AR strings and logical CSS/layout so ordering and action placement remain correct under RTL.

Do not add an unverified numeric badge to Venue Overview in this wave. A later Control Tower may consume the same authoritative query after its caching, count, and scope behaviour are intentionally designed.

## 14. Persistence, migration, events, and observability

No RSB schema change, alert table, job, event, outbox, or provider migration is required for the initial projection. A new permission is seeded through the existing provider; it does not require an EF migration.

Structured query logs should record request outcome, tenant context, scoped candidate count, returned count, truncation, and signal-kind counts. They must not log block reasons, customer data, or raw cross-tenant identifiers.

## 15. Test strategy

### Backend focused tests

- Exact usable-calendar rule, including effective start inclusive / end exclusive and a calendar with no windows.
- Each hard-block signal, including half-open endpoint non-overlap and Held inclusion only with a live Active hold.
- Confirmed/CheckedIn inclusion; terminal/non-capacity statuses and soft blocks excluded.
- Tenant isolation, guessed IDs, and no source-reason leakage.
- Permission matrix: withholding each source permission hides only that signal kind.
- Restricted scope: Site, Facility, Resource, additive grants, protected owner, and audited override; all filtering before `Count`/page.
- Existing resolver and booking conflict regressions prove a hard block remains authoritative.

### Frontend focused tests

- Service/repository contract mapping and opaque-ID navigation.
- Permission-based action visibility, loading/error/empty/truncated states, and High/Warning rendering.
- EN/AR key parity and RTL-safe logical layout/component checks.

### Regression gates

- RSB application and affected Facility/Identity tests.
- Architecture/runtime tests proving no cross-module persistence.
- Backend build and no-pending-model-change checks (expected no model change).
- Frontend TypeScript, focused tests, lint, and production build.
- Authenticated browser and real-provider evidence when the environment permits; record unavailable evidence rather than passing it.

## 16. Acceptance criteria

- A scoped operator sees only the signal types and resources they are permitted to see.
- Signal totals are scoped before paging and never include inaccessible data.
- A published leaf with no current usable base calendar yields exactly one Warning per resource.
- Every hard closure/live-allocation intersection yields a High signal with correct half-open semantics.
- Soft blocks, expired-but-unswept holds, finance/pricing/timing/workflow guesses, and source categories without permission do not become signals.
- Each displayed signal has an existing, authoritative resolution destination.

## 17. Dependencies and implementation sequence

1. Wave 1's targeted lint was subsequently run clean and Wave 1 was committed/pushed separately.
2. The neutral bulk scope contract is implemented across Core contracts, Facility scalar hierarchy projection, and Identity's single-grant-load resolver; its policy remains unchanged.
3. RSB now constructs the three signal types from its own persistence, applies accessible profile IDs before `Count`, ordering, and paging, and exposes `GET /api/v1/venue-attention`.
4. The isolated Venue Attention Center UI is wired through Venue DI, route permissions, EN/AR locales, and only links to authoritative booking/availability destinations.
5. Focused and affected checks are recorded below; Wave 2 has its own commits.

## 18. Risks and honest evidence gaps

- The bulk scope contract is a required correctness prerequisite, not an optimization; without it an attention page would either fan out per row or under-count Restricted users.
- `asOfUtc` predicates are point-in-time truth. A response can become stale after it is returned; no claim of live push is made.
- Docker-backed provider integration and authenticated browser/RTL walkthroughs are external evidence gaps in this environment. They do not authorize fake runtime claims.
- Full frontend TypeScript compilation exhausts this environment's Node memory ceiling before reporting type diagnostics. Targeted ESLint and the focused service test are green; this is external evidence, not a TypeScript pass.

## 19. Definition of ready

Discovery is complete, Wave 1 is independently completed, and no unresolved product-policy decision exists for the three approved signals.

## 20. Definition of done

The three approved signal types, secure bulk scope filtering, API, UI, localization, tests, and independent Wave 2 commits are green. All rejected signals remain excluded unless a later owning context supplies the missing policy and source truth.

## 21. Implementation evidence

- **Focused commits:** backend `82fe24eeb` and frontend `87b9707db`; the root pointer/documentation commit carries this evidence update.
- **Scope first:** RSB obtains candidate Facility resource-profile IDs, Facility Operations returns only same-tenant profile/facility/site coordinates, and Identity returns allowed IDs using the existing TenantWide/Restricted/grant/owner/override policy in one bulk call. RSB uses the result in its predicate before total, sort, and page evaluation.
- **RSB truth only:** `VenueAttentionRepository` derives calendar gaps, hard blackout intersections, and hard maintenance intersections from RSB tables only. It uses `[start,end)` overlap semantics, excludes soft blocks, and treats Held reservations as live only with an Active hold whose expiry is strictly after `asOfUtc`.
- **Security:** the API requires `venue-attention.view` and `Venue.Enabled`; the handler withholds each source category unless its own read permissions are present. Encrypted IDs are returned only after scope filtering. No source reason, inaccessible ID, count, or alert persistence is exposed.
- **Automated evidence (2026-09-16):** RSB 402/402, Facility Operations 87/87, Identity 295/295, focused repository detection 3/3, focused handler security 3/3, focused frontend service 1/1, targeted frontend ESLint clean, API host build 0 errors. `dotnet ef ... has-pending-model-changes` reported no RSB model changes.
- **External evidence not claimed:** Docker/real-provider integration, authenticated browser/RTL walkthrough, and whole frontend TypeScript compilation (Node memory ceiling). NuGet vulnerability metadata was unreachable, yielding `NU1900` warnings only; cached package restore/build completed.
