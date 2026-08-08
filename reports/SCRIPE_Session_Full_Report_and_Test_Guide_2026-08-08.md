# SCRIPE — Full Session Report & Test Guide

**Date:** 2026-08-08
**Branch:** `scaling/wave2`, all four repos (root, `SCRIPE-Backend`, `SCRIPE-Frontend`,
`SCRIPE-Dev-Tools`)
**Scope of this report:** everything built and fixed in this session — the closure of a
long-running system recovery effort, and the start of Wave 2B (Slice B fully, Slice C first
work package).

---

## Executive summary

Two large, sequential pieces of work happened in this session:

1. **System recovery closure.** A long-running, multi-session effort to find and fix every P0/P1
   defect across all 16 pre-existing SCRIPE modules reached its final gate. This session closed
   the last remaining open items and reached **GO — RESUME WAVE 2B SLICE B**.
2. **Wave 2B execution.** With the recovery closed, this session built the first real slice of the
   new booking/pricing/finance product: Slice B (availability + booking-hold engine, fully backend,
   HTTP-reachable, tested) and the first work package of Slice C (the pricing module and engine).

Both backend and frontend were touched. Nothing was pushed to a remote anywhere — all work is
local commits on `scaling/wave2`.

---

## Part 1 — System recovery closure (the old fixes)

### What this was

A forensic, evidence-based pass across the entire existing SCRIPE platform (Identity, Entitlements,
Compliance, Communication, Integrations, Media, OrganizationCore, PartyKernel, Hrms, CustomFields,
WorkManagement, Analytics, FacilityOperations, ResourceSchedulingBooking, Marketplace, Plugins —
plus SCRIPE-Dev-Tools itself), looking for security, tenant-isolation, and correctness defects
before any new feature work could resume. Full detail:
`reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`.

### The most severe findings closed across the whole effort (not just this session)

These predate this session but are the reason the recovery existed — included here so the
severity of what was being closed is clear:

- **Unauthenticated static-file serving** — the file-serving middleware was registered before
  authentication in the pipeline, so every locally-stored file (including private documents and
  profile/admin avatar images) was reachable by anyone, logged in or not.
- **SSO cross-tenant impersonation** — SAML/OIDC auto-link resolved accounts by email alone with no
  binding to the tenant that registered the identity provider, and OIDC ID-token signatures were
  never actually validated.
- **Privilege escalation via group membership** — an admin holding only `user_groups.update` could
  attach the seeded `SYSTEM_SUPER_ADMIN` role to a group and grant full unrestricted permissions to
  themselves or anyone else.
- **Cross-tenant OAuth application hijack** — an admin with `oauth_apps.update`/`.delete` could
  rewrite or delete a different tenant's live OAuth client, or regenerate its secret and receive
  the plaintext value back.
- **Cross-tenant billing/subscription access** — a self-service Pro/Ultra tenant's own super admin
  legitimately received platform-wide `billing.manage`/`subscriptions.assign` permissions through
  an over-broad auto-grant mechanism, exposing every other tenant's revenue data and the ability to
  cancel a competitor's subscription.
- Roughly a dozen more cross-tenant data-access findings across Identity, Entitlements, and
  Compliance, all independently verified and fixed with regression tests.

### What this session specifically closed

The recovery's own final gate (§3–§18 of a formal closure directive) required these items, all
confirmed still open at the start of this session and closed during it:

| Area | What was found | What was done |
|---|---|---|
| **F-08 — Venue permission gating** | The Venue frontend (Facility, VenueProfile, SchedulableResource, FacilityResourceProfile) had zero permission gating — any authenticated user could see and attempt every create/edit/delete action, even without the backend permission (backend correctly rejected the write, but the UI never hid the controls). | Added a real `permission-constants.ts` for the module (16 strings matching the 4 backend controllers exactly), wired `PAGE_PERMISSIONS`, gated every action, added a proper denied-state view. Also resolved `OrganizationCore`'s dead menu navigation (backend menu declared routes to a frontend that was never built) by removing the dead declarations rather than building a frontend nobody had asked for yet. |
| **SF-2 through SF-8 — Identity security flows** | Magic-Link/Passkey/QR login skipping 2FA; account-setup resend with no tenant check; User password reset not revoking sessions; User token refresh not re-checking active status; session revocation not killing already-issued access tokens; SSO-provider creation feature flag unenforced; signup token replay. | All independently re-verified against current source (not trusted from any doc). Confirmed already fixed by earlier commits in this same effort, with real supporting infrastructure (a proper `IAccountRevocationCache` + JWT `iat` check wired into every session-invalidating path, 30-minute access-token lifetime). One item (signup token replay) confirmed a genuine non-issue on inspection. |
| **Error → HTTP response mapping** | Historically inconsistent — some failures became uncontrolled 500s instead of the correct 4xx. | 110 of 118 controllers migrated to one shared error-mapping helper; the remaining 8 are all confirmed legitimate exceptions (protocol/redirect controllers, non-`Result` controllers, a reverse-proxy passthrough), not stragglers. One real latent gap found and fixed along the way (`DownloadsController.CreateSession`). |
| **Frontend functional bugs** | `useEnhancedDelete` swallowing real backend error messages; a pagination-envelope field-name bug family (`page` vs `pageNumber`) affecting the Edition Categories screen and others; a `TenantGatewayModel` whose Edit/Delete/status display never worked; Plugins module locale strings not loading on 4 of 6 screens; 2 components with non-RTL-safe physical positioning. | All confirmed and closed — most were already fixed by earlier commits in this session's broader arc; the RTL fix (`SetupAccountView.tsx`) needed correcting to use this codebase's actual logical-property convention instead of a fought-with-inline-styles workaround. |
| **SCRIPE-Dev-Tools hardening** | Code generators still emitted a defect pattern (throwing decrypt instead of the safe non-throwing form) that had just been eliminated from ~450 real call sites — meaning every newly generated module would reintroduce the bug on day one. `db update` had no production-safety confirmation. Studio's reset endpoint hard-coded a bypass of the CLI's own safety rail. Multiple real shell-injection sites, including one with a working proof-of-concept. | All fixed. Confirmed via a real generated-output dry run (scaffolded a throwaway module, inspected the generated handlers, confirmed the safe pattern, deleted the scratch output) rather than trusting the template source alone. |

### Final verdict

**GO — RESUME WAVE 2B SLICE B**, recorded in
`reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`, `§FINAL`. Current active P0 = 0,
current active P1 = 0. A handful of P2-and-below items remain, explicitly recorded as non-blocking
(a permission-catalog granularity question in Entitlements, an unused fine-grained media
access-grant feature, two findings inherited from an earlier stage that weren't independently
re-confirmed this round). Full verification evidence (build/test/lint/locale numbers) is in that
same `§FINAL` section.

---

## Part 2 — Wave 2B Slice B (the booking engine foundation)

Full technical inventory is in the companion handoff doc
(`reports/SCRIPE_Wave2B_NewChat_Handoff_2026-08-08.md`, §2) — this section explains it in plain
terms.

**What it does:** lets a resource (a court, a room, a piece of equipment) have a defined weekly
availability pattern with exceptions and blackout periods, and lets a customer's booking progress
through a real, safe lifecycle: a draft, a formal request, and a **held** reservation with actual
capacity reserved against it — with a real engine underneath making double-booking structurally
impossible, even under concurrent requests for the same slot.

**What it does not do yet:** confirm a hold into a final paid booking, cancel or reschedule
anything, or show up anywhere in the app's UI. It is a backend foundation, reachable only via
direct HTTP calls right now (see the test guide below).

**Why it's trustworthy:** the core correctness engine (the conflict evaluator that decides "does
this request collide with an existing booking") is a pure, database-independent function with 46
dedicated tests covering exact-interval overlap, buffer expansion, shared-capacity boundaries, and
deterministic tie-breaking — provable correct without needing a live database, which matters
because true concurrent-load testing isn't available in this environment yet (see the test guide's
"what can't be tested here" section). The actual booking-hold flow layers real optimistic-locking
capacity reservation, atomic quota consumption, and mid-request permission re-checks on top of
that proven core, with 159 tests of its own.

---

## Part 3 — Wave 2B Slice C, first work package (pricing — in progress)

**What it does:** provides the data model and calculation engine for pricing — catalog items,
price books, pricing rules, customer-specific negotiated rates, discounts, tax categories, and a
quote structure — plus a pure pricing-calculation engine that resolves the right price for a
request through a defined precedence order (negotiated rate beats promo, promo beats a price-book
rule, a rule beats the default price, and anything that resolves to nothing is an explicit
rejection, never a silent free booking).

**What it does not do yet:** nothing is callable yet — the entities and the calculation engine
exist and are both fully tested (101 + 75 tests respectively) and independently verified against a
real database, but they are not yet wired together into an actual command a client could call.
That's the very next piece of work (see the handoff doc, §6).

---

## Part 4 — How to test

### What you can click through in the app today

Only the recovery-closure frontend fixes are visible in the UI right now — Slice B/C have no
frontend. Concretely:

1. **Venue permission gating.** Log in as a user *without* the Venue permissions and navigate to
   `/venue/facilities`, `/venue/venue-setup`, `/venue/resource-builder` — you should see a clear
   "not authorized" state, not a blank page or a crash, and not the create/edit/delete controls.
   Log in as a user *with* the permissions and confirm the full CRUD flow still works exactly as
   before (create a facility, edit it, delete it).
2. **Everything else fixed this session** (`useEnhancedDelete` error messages, Edition Categories
   pagination, tenant payment-gateway display, Plugins screen text, RTL on the account-setup
   screen) — these were bugs that are now just... not there. There's no new UI to click; the
   correct behavior is the absence of the old broken behavior. If you want to specifically confirm
   one, the original symptom is the thing to try to reproduce and fail to: e.g., trigger a delete
   that the backend will reject, and confirm you see the real error message instead of a generic
   one.

### Testing Slice B (API-only — no UI)

You'll need an authenticated session (a valid JWT/cookie for a tenant user with the relevant
`booking-*`/`availability-*`/`schedulable-resources.*` permissions) and an existing
`SchedulableResource` id (create one first via the existing, already-shipped Resource Builder UI at
`/venue/resource-builder`, or via its own API).

```
POST /api/v1/availability-calendars
  { resourceId, timeZoneId: "UTC", effectiveFrom: "2026-08-08T00:00:00Z", effectiveTo: null,
    windows: [ { dayOfWeek: "Monday", startLocal: "09:00", endLocal: "17:00" } ] }
  → 201, encrypted calendar id

POST /api/v1/reservations                 # T01 — creates a Reservation in Draft
  { resourceId, customerPartyId, bookerPartyId, payerPartyId, requestedStartUtc, requestedEndUtc, quantity: 1 }
  → 201, encrypted reservation id

POST /api/v1/booking-requests             # T02 — Draft → Requested
  { reservationId }
  → 201, encrypted booking-request id

POST /api/v1/booking-holds                # T03/T04 — the actual capacity commitment
  { reservationId, idempotencyKey: "<any client-generated GUID string>" }
  → 201 on success (reservation now Held, capacity + quota actually reserved), or a typed error:
    - a conflict/availability rejection if the slot is genuinely unavailable
    - entitlement.quota-exceeded if the tenant's Venue.MaxReservationsPerMonth is exhausted
    - a NotFound-shaped error if any id doesn't resolve in your tenant (try a foreign-tenant
      resourceId to confirm this — it must come back identical to a nonexistent id, never a
      different error that would let you distinguish "exists elsewhere" from "doesn't exist")

GET /api/v1/booking-holds/{id}
GET /api/v1/booking-holds?pageNumber=1&pageSize=20
  (same GET-by-id / GET-list shape on all 5 resources: availability-calendars,
  availability-exceptions, reservations, booking-requests, booking-holds)
```

**Worth deliberately testing:** submit the exact same `CreateHoldCommand` body (same
`idempotencyKey`) twice in a row — the second call must return the *same* result, not create a
second hold or double-consume capacity/quota. This is the idempotency guarantee, and it's the kind
of thing that's easy to silently break in future changes.

**Worth deliberately testing:** try to submit a `booking-holds` request for a resource/interval you
already know is fully booked (create two overlapping requests back to back) — the second must be
rejected with a conflict error, not silently succeed.

### What can't be meaningfully tested yet, and why

- **True concurrent-load correctness** (two requests for the last available slot arriving at
  literally the same instant) — this needs a real concurrent-request harness against a live
  database under load, which is explicitly out of scope for this environment right now. The
  correctness *logic* for this (the optimistic-locking retry loop) is unit-tested with simulated
  stale-version scenarios, which is the strongest evidence available without a live load test.
- **Anything past a Held reservation** — there's no Confirm, Cancel, or Reschedule yet, so a hold
  either sits until its 15-minute expiry (at which point the background job should release it —
  worth checking `BookingHold.Status` flips to `Expired` and the resource becomes bookable again
  after that window) or stays Held indefinitely if never acted on further.
- **Pricing/quotes** — nothing is callable yet in `CatalogPricing`, see Part 3.

### Security-relevant things worth specifically trying

- **Cross-tenant id probing**: for every `GET .../{id}` endpoint above, try an id that belongs to a
  *different* tenant (if you have access to two tenants' data) — it must 404, not 403 and not
  succeed. This is the "enumeration-safe" property the whole session's work was built around.
- **Permission removal mid-session**: if you can simulate revoking a user's booking permission
  between two requests (e.g., an admin removes it in another tab), the *next* request from the
  affected user should be denied — not just future page loads, the actual next API call — because
  authorization is re-checked at execution time, not trusted from a cached page load.
