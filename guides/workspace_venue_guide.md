# Venue Workspace

## What this is

Venue is the workspace where a sports-operations tenant sets up the physical footprint it runs on. It answers three questions, one per menu item: *where do we operate* (venues/sites), *what buildings or clusters do we have there* (facilities), and *what specific things inside those facilities can eventually be booked* (courts, pitches, rooms, lanes — "resources," a free-text kind per tenant, not a fixed sports-only list). It spans three backend modules — FacilityOperations (venue and facility registry), ResourceSchedulingBooking (resource definitions today, the booking engine underneath), and CatalogPricing (pricing engine) — but only the setup/definition layer has a screen today. Nothing in this workspace lets a customer actually reserve or pay for anything yet; it is the inventory you configure *before* booking and pricing exist.

## What's live today vs. coming

| Feature | Status | Notes |
|---|---|---|
| **Venue & Site Setup** (`/venue/venue-setup`) | Live | Full create/edit/delete/list UI for a `VenueProfile` — the operational profile of an `OrganizationCore` site. Backend: FacilityOperations. |
| **Facility Registry** (`/venue/facilities`) | Live | Full create/edit/delete/list UI for a `Facility` (a building, pitch cluster, or standalone court block) inside a venue. Backend: FacilityOperations. |
| **Resource Builder** (`/venue/resource-builder`) | Setup-only, booking not built yet | Full create/edit/delete/publish UI for a `SchedulableResource` — the bookable *identity*, composition, and capacity of a resource. Lets you mark a definition "Published" (ready for scheduling), but nothing can actually be booked against it yet. Creating one here also requires a `FacilityResourceProfile` to already exist, and that entity has no create/edit screen of its own — see below. Backend: ResourceSchedulingBooking. |
| Booking / reservation workflow (browse availability, hold a slot, request, confirm, cancel, check in...) | Not built | Zero frontend. The backend has real, working endpoints for the first three steps only (create a booking draft, submit it as a request, place a hold) behind `ReservationsController`, `BookingRequestsController`, `BookingHoldsController`, plus `AvailabilityCalendarsController`/`AvailabilityExceptionsController` for defining a resource's schedule. Planned: **Wave 2B Slice B**. |
| Pricing & quotes (price books, discount rules, tax, generating a quote) | Not built | Domain model and a pure pricing engine exist in code, fully unit-tested, but there is no command/controller layer and no frontend at all. Planned: **Wave 2B Slice C**. |

## How to use it (user guide)

### Venue & Site Setup

This is where you register each physical location your organization operates at as a **venue profile**.

1. Open the **Venue** workspace — it lands on **Venue & Site Setup** (`/venue` redirects here).
2. Click **Add Venue**.
3. Fill in:
   - **Site** — search and pick the underlying site record (sites are managed elsewhere, in OrganizationCore; this field just links your venue to one).
   - **Venue Code** — a short, unique code, e.g. `MAIN` or `NORTH-CAMPUS`.
   - **Venue Name** — e.g. "Main Campus."
   - **Description** — optional free text.
4. Save. The venue appears in the list with its code, name, linked site, and an Active/Inactive badge.
5. Editing a venue lets you rename it, edit its description, or flip it **Inactive** without deleting it (useful for a venue that's temporarily closed). Deleting is a soft delete — permission-gated separately from edit.
6. Duplicate codes or names within your tenant are rejected with a clear conflict error, not a silent failure or a crash.

### Facility Registry

Once at least one venue exists, register the **facilities** inside it — the actual buildings, pitch clusters, or court blocks.

1. Open **Facility Registry** (`/venue/facilities`).
2. Click **Add Facility**.
3. Fill in:
   - **Venue** — search and pick the venue profile this facility belongs to.
   - **Facility Code** — e.g. `BLD-A`.
   - **Facility Name** — e.g. "Building A."
   - **Description** — optional.
4. Save. The facility appears in the list along with its parent venue's name.
5. If your tenant's plan caps the number of facilities you can create, hitting that limit shows a quota-exceeded error rather than failing silently or letting you overshoot it.

### Resource Builder

This is where you define the **bookable resources** that will eventually live inside a facility — an individual court, a pitch, a room, or a group of interchangeable units (e.g. "4 identical courts" under one composite parent). It is preparatory setup for booking, not booking itself: nothing you do here creates an actual reservation, and there is currently no screen anywhere in the product where a customer or staff member can book a slot against what you build here.

**Before you start:** every resource you create must point at an existing **Facility Resource Profile** — the record that describes *what kind* of resource it is (e.g. "Pitch," "Court," "Room"), its operating hours, and what it can be used for (e.g. "5-a-side football," "birthday party"). There is no button in Resource Builder — or anywhere else in the app today — to create a Facility Resource Profile; the field only lets you *search* for one that already exists. Until a dedicated screen for it ships, ask a technical admin to create the profile directly through the API. If the search comes up empty, that's why.

Once a profile exists to link to:

1. Open **Resource Builder** (`/venue/resource-builder`).
2. Click **Add Resource**.
3. Fill in:
   - **Facility Resource Profile** — search and pick the profile this resource schedules against.
   - **Name** / **Description**.
   - **Parent Resource** — optional; pick an existing composite resource to nest this one under it (e.g. "Court 3" under "Court Complex").
   - **Composite** — turn this on if the resource is a *group* whose own capacity comes entirely from its children (e.g. the "Court Complex" itself). Leave it off for an individual bookable unit.
   - If not composite: **Unit Label** (e.g. "Court," "Lane," "Bay"), **Unit Count**, **Allocation Mode** (*Single unit* = one booking at a time, or *Pooled units* = any of several interchangeable units), and **Max Concurrent Usage**.
4. Save. The resource shows up in a tree — composite parents and leaf resources are visually distinct, and each carries a **Draft** or **Published** badge.
5. Click the checklist icon on any resource to see its **Publication Checklist** — what's still blocking it from being marked ready (e.g. the linked profile has no operating hours or usage types set, a composite has no children yet, or capacity isn't configured). Once every item clears, **Publish** becomes available.
6. **Publish** only means "ready for operational scheduling" — it is explicitly *not* the same as being bookable by a paying customer. The checklist dialog says so directly: it carries a note that commercial booking readiness depends on pricing, which doesn't exist yet.
7. Deleting a resource that still has children attached is blocked, so you can't silently orphan part of a tree.

## How it actually works (technical)

### Workspace and menu wiring

FacilityOperations, ResourceSchedulingBooking, and CatalogPricing each contribute to one shared workspace (`Key: "venue"`), gated by a single `Venue.Enabled` pack feature rather than three separate module flags:

- `SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Infrastructure/Providers/FacilityOperationsMenuProvider.cs:18-53` — declares the workspace (`HomeRoute: "/venue"`) and the **Venue & Site Setup** (`/venue/venue-setup`, lines 35-43) and **Facility Registry** (`/venue/facilities`, lines 44-52) menu items.
- `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Infrastructure/Providers/ResourceSchedulingBookingMenuProvider.cs:15-41` — contributes **Resource Builder** (`/venue/resource-builder`, lines 32-40) to the same workspace.
- `SCRIPE-Backend/src/Modules/CatalogPricing/CatalogPricing.Infrastructure/Providers/CatalogPricingMenuProvider.cs:16-18,38-39` — joins the same workspace but `GetMenuItems()` returns an empty list. The provider's own comment says why: *"This work package builds no controllers or pages yet (Domain + Infrastructure only)... A later Application/frontend work package adds catalog/pricing screens under `/venue/...` here."*

Frontend side, `SCRIPE-Frontend/src/app/(modules)/(workspace-venue)/venue/page.tsx:1-5` redirects `/venue` → `/venue/venue-setup`; the three live routes each render a single view component (`venue-setup/page.tsx:10-16`, `facilities/page.tsx:10-16`, `resource-builder/page.tsx:10-16`).

### Venue creation, end to end

1. **UI** — `SCRIPE-Frontend/src/modules/venue/venue-profile/src/presentation/views/VenueProfileListView.tsx:20-141` configures a generic CRUD view; create fields (Site/Code/Name/Description) at lines 48-79.
2. **ViewModel** — `useVenueProfileViewModel.ts:13-41` wires create/update/delete to the repository; `searchSites` (lines 46-52) hits a dedicated site-picker service because Sites live in a different backend module (OrganizationCore), not FacilityOperations.
3. **API** — `VenueProfilesController.cs:71-98`, `POST /api/v1/venue-profiles` → `CreateVenueProfileCommand`.
4. **Handler** — `CreateVenueProfileCommandHandler.cs`:
   - lines 47-51: requires an authenticated tenant context, fails closed otherwise.
   - lines 53-65: decrypts and validates `SiteId` against OrganizationCore's `ISiteReader` — a cross-module, id-only, fail-closed check (a foreign or missing site returns the identical `NotFound`, so a caller can never fingerprint another tenant's data).
   - lines 74-97: a per-tenant distributed lock serializes the Code/Name uniqueness check against the insert — this closes a real concurrency bug where two simultaneous submissions could both pass the uniqueness check and then throw an unhandled 500 racing the database's unique index.
   - lines 100-114: creates the `VenueProfile` row (`SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Domain/Entities/VenueProfile.cs:11-26`).

### Facility creation, end to end

1. **UI** — `FacilityListView.tsx:19-124`, create fields (Venue/Code/Name/Description) at lines 38-68.
2. **ViewModel** — `useFacilityViewModel.ts:13-41`; `searchVenueProfiles` (lines 44-50) powers the Venue picker.
3. **API** — `FacilitiesController.cs:67-90`, `POST /api/v1/facilities` → `CreateFacilityCommand`.
4. **Handler** — `CreateFacilityCommandHandler.cs`:
   - lines 61-65: looks up the parent `VenueProfile` (same-module, must exist and not be soft-deleted).
   - lines 73-97: checks the `Venue.MaxFacilities` plan quota, lock-serialized against concurrent creation — the same class of TOCTOU race fixed for venue-code uniqueness above.
   - lines 99-102: per-venue Code uniqueness check.
   - lines 104-118: creates the `Facility` row (`FacilityOperations.Domain/Entities/Facility.cs:10-26`), FK'd to `VenueProfileId`.

### Facility Resource Profile — real backend, no frontend page

This is the one genuine gap inside an otherwise-shipped setup flow. The entity itself is fully built end to end on the backend:

- **Domain** — `FacilityOperations.Domain/Entities/FacilityResourceProfile.cs:14-35`: `ResourceKindCode` (free text — "Pitch," "Court," "Room," "Lane," whatever the tenant needs), an owned `OperatingPolicy` (`OperatingPolicy.cs:10-26` — IANA `TimeZoneId`, an `OperatingDays` bitmask, `OpensAt`/`ClosesAt`, setup/cleanup buffer minutes), and a collection of `FacilityResourceUsageType` (`FacilityResourceUsageType.cs:8-14` — a code/label pair like `football-5aside`).
- **API** — `FacilityResourceProfilesController.cs:67-98`, full CRUD at `/api/v1/facility-resource-profiles`, → `CreateFacilityResourceProfileCommandHandler.cs`, which validates the operating policy and usage types (lines 63-77) and locks on facility-scoped code uniqueness (lines 85-104) before inserting.
- **Frontend** — no repository or CRUD view exists for this entity. The only frontend code that touches it is `FacilityResourceProfilePickerService.ts:28-47`, a read-only `search()` against `GET /facility-resource-profiles`, consumed solely by Resource Builder's create/edit form. This is called out explicitly in the code itself: `SCRIPE-Frontend/src/modules/venue/di.ts:47` — *"Facility Resource Profile picker for the Resource Builder form — no dedicated CRUD page exists yet"* — and in `permission-constants.ts:14-20`, which notes its four permissions are declared for parity even though nothing in the UI creates one.

In practice, until that screen is built, the only way to create a `FacilityResourceProfile` is a direct `POST /api/v1/facility-resource-profiles` call (e.g. via Swagger), not through the app.

### Resource Builder (SchedulableResource), end to end

1. **UI** — `ResourceBuilderView.tsx` is bespoke, not a generic CRUD view: explicit permission gates at lines 183-186, the create/edit field list at lines 199-252, the tree renderer (`ResourceNode`) at lines 93-161, and the publication-checklist dialog at lines 417-461.
2. **ViewModel** — `useResourceBuilderViewModel.ts:14-96` loads up to 100 resources per fetch (a comment at lines 8-12 notes this matches the backend's hard `pageSize` cap) and builds a client-side parent/child tree.
3. **API create** — `SchedulableResourcesController.cs:75-108`, `POST /api/v1/schedulable-resources` → `CreateSchedulableResourceCommand`.
4. **Handler** — `CreateSchedulableResourceCommandHandler.cs`:
   - lines 53-64: decrypts `FacilityResourceProfileId` and validates it cross-module via `IFacilityResourceProfileReader` — fail-closed, identical `NotFound` for "doesn't exist" and "belongs to another tenant."
   - lines 66-94: checks the `Venue.MaxBookableResources` plan quota under the same per-tenant lock pattern used for facilities.
   - lines 97-100: resource-name uniqueness.
   - lines 105-119: optional composition — a resource can nest under an existing composite parent (a brand-new resource can never be its own ancestor, so the cycle guard only matters on *re*-parenting an existing resource).
   - lines 121-135: a non-composite (leaf) resource must declare a `CapacityPolicy` (`AllocationMode`, `MaxConcurrentUsage`); a composite resource has none of its own — per `SchedulableResource.cs:31-36`, its capacity is the aggregate of its children.
   - lines 137-151: every new resource starts as `PublicationStatus.Draft`.
5. **Publish** — `SchedulableResourcesController.cs:177-195`, `POST /{id}/publish` → `PublishSchedulableResourceCommandHandler.cs:44-88`. It re-evaluates the checklist server-side at the write boundary rather than trusting a client's last read (lines 72-81), using `PublicationChecklistEvaluator.cs:12-65`, which checks: not archived, the linked profile has both an operating policy and at least one usage type, a composite has at least one non-archived child, a leaf has a valid capacity policy. Already-published is treated as an idempotent success (lines 67-70), not an error.
6. **"Published" ≠ "bookable."** The DTO backing the checklist dialog hardcodes this distinction: `SchedulableResourceMappingRule.cs:11-12` sets `CommercialReadinessNote = "Commercial booking readiness is not available yet — CatalogPricing (Slice C) has not been built."`, which `ResourceBuilderView.tsx:422` renders verbatim next to the checklist, and which the domain enum itself documents (`PublicationStatus.cs:4-7`).

### What exists for booking, but has no screen anywhere

The booking side is further along on the backend than "nothing," but it is still only a fragment of a full lifecycle, and none of it is reachable from the UI:

- `ReservationStatus.cs:12-49` declares a 12-state lifecycle (Draft → Requested → Held → PendingApproval → Confirmed → CheckedIn → Completed/PartiallyFulfilled/Cancelled/Rejected/Expired/NoShow). Only the first three transitions exist:
  - **T01** `CreateBookingDraftCommand` (`BookingCommands.cs:16-28`) → `ReservationsController`, `POST /api/v1/reservations` — creates the single `Reservation` row (`Reservation.cs:17-56`) that carries a booking through its whole life. It already carries an unused `PriceSnapshotId` field (line 55), reserved for when CatalogPricing is wired in.
  - **T02** `RequestBookingCommand` (`BookingCommands.cs:35-41`) → `BookingRequestsController`, `POST /api/v1/booking-requests` — flips Draft → Requested, writes a `BookingRequest` satellite row.
  - **T03/T04** `CreateHoldCommand` (`BookingCommands.cs:56-63`) → `BookingHoldsController`, `POST /api/v1/booking-holds` — the heaviest command so far: atomically resolves availability, runs the conflict engine, commits a versioned capacity-bucket update, reserves a `Venue.MaxReservationsPerMonth` quota slot, and writes a `BookingHold` with an expiry.
  - T05 onward (approval, confirm, check-in, complete, cancel, reject, expire, no-show) have **no command or handler at all** — each controller says so directly, e.g. `ReservationsController.cs:16-20`: *"Query/read endpoints and the state-transition action routes... are later work packages; no backing command exists for them yet."*
- `AvailabilityCalendarsController` / `AvailabilityExceptionsController` expose commands to define a resource's weekly availability and dated overrides — the base two layers of the "calendar → exception → blackout → maintenance" precedence chain resolved by `AvailabilityPrecedenceResolver` in `ResourceSchedulingBooking.Domain/Availability/`. A separate `ConflictEvaluator`/`ResourceGraph` engine in `ResourceSchedulingBooking.Domain/ConflictEngine/` resolves overlapping allocation requests.
- None of `ReservationsController`, `BookingRequestsController`, `BookingHoldsController`, `AvailabilityCalendarsController`, or `AvailabilityExceptionsController` has any counterpart under `SCRIPE-Frontend/src/modules/venue` — the only feature folders that exist there are `venue-profile`, `facility`, and `schedulable-resource`.

### What exists for pricing, but has no application layer, no controllers, and no UI

- `CatalogPricing.Domain/Entities/` models a full commerce catalog: `CatalogItem`/`Offering` (a priceable, purchasable configuration — `Offering.cs:5-12`), `ResourceRentalOffering` (a 1:1 specialization pointing at a `ResourceSchedulingBooking.SchedulableResource` by cross-module id — `ResourceRentalOffering.cs:5-11`), `PriceBook`/`PriceBookVersion`/`PriceEntry` (versioned, effective-dated price lists — `PriceBook.cs:5-9`), plus `PricingRule`, `DiscountRule`, `CustomerAgreementRate`, `TaxCategory`, and `PriceQuote`/`PriceQuoteLine` (a calculated, expiring quotation — `PriceQuote.cs:5-13`).
- `CatalogPricing.Domain/PricingEngine/PricingEvaluator.cs` (430 lines) is a pure, side-effect-free engine that turns a `PricingRequest` into a `PriceCalculation` — independent of any web layer, and already unit-tested.
- `CatalogPricing.Application/` contains only `Abstractions/` and `DependencyInjection.cs` — no `Commands/`, `Queries/`, or `DTOs/` folders exist. `PriceQuote.cs:9-10`'s own doc comment says mapping a request into a persisted quote "is future Application-layer work (`CalculateQuoteCommand`, explicitly out of this work package's scope)."
- There is no controller anywhere under `SCRIPE-Backend/src/Host/API/Controllers` for any CatalogPricing entity — confirmed by directory search — so there is nothing yet for a frontend to call even if the screens existed.

```mermaid
flowchart LR
    VP["VenueProfile<br/>Venue & Site Setup<br/>LIVE"] --> FA["Facility<br/>Facility Registry<br/>LIVE"]
    FA --> FRP["FacilityResourceProfile<br/>kind / hours / usage types<br/>BACKEND ONLY — NO UI"]
    FRP --> SR["SchedulableResource<br/>Resource Builder<br/>LIVE — definition/setup only"]
    SR --> RES["Reservation lifecycle<br/>Draft to Requested to Held...<br/>NOT BUILT — no UI, partial API"]
    SR -.-> OFF["Offering / PriceBook / PriceQuote<br/>NOT BUILT — domain only"]
```

## How to test it

The following only covers what has a UI today — Venue & Site Setup, Facility Registry, and Resource Builder. There is nothing to click-test yet for booking or pricing.

**Venue & Site Setup**
- [ ] Navigate to `/venue` and confirm it redirects to `/venue/venue-setup` and the list loads.
- [ ] Click **Add Venue**, search and select a site, enter a unique code and name, save — confirm the new venue appears in the list.
- [ ] Try creating a second venue with the same code (or name) — confirm a clear "already exists" conflict, not a crash.
- [ ] Edit a venue: change its name/description and toggle it Inactive — confirm the badge updates in the list.
- [ ] Delete a venue (requires the delete permission) — confirm it disappears (soft delete).

**Facility Registry**
- [ ] Go to `/venue/facilities`, click **Add Facility**, pick the venue created above, enter a unique code and name, save — confirm it appears with the correct parent venue name.
- [ ] Try creating a facility under a venue code/name that doesn't exist — confirm a clean NotFound-style error.
- [ ] If a facility quota applies to your tenant plan, create facilities up to the limit — confirm a clear quota-exceeded error rather than a silent overshoot.

**Resource Builder**
- [ ] Go to `/venue/resource-builder` with no resources yet — confirm the empty state reads "No schedulable resources yet."
- [ ] Open **Add Resource** and search the "Facility Resource Profile" field before any profile exists for your tenant — confirm it returns nothing (expected; see Known gaps).
- [ ] With at least one profile available (create it via a direct API call if needed), create a non-composite resource — fill Name, Unit Label, Unit Count, Allocation Mode, Max Concurrent Usage — confirm it appears in the tree tagged **Draft**.
- [ ] Create a composite resource (toggle Composite on), then create a second resource with the first as its Parent Resource — confirm the tree nests the child under the parent.
- [ ] Open the checklist on a fresh Draft resource — confirm it lists real, specific blockers and shows the commercial-readiness note about CatalogPricing not existing yet.
- [ ] Clear the blockers and re-open the checklist — confirm it now reports everything satisfied and **Publish** becomes enabled.
- [ ] Publish the resource — confirm the badge flips to **Published** and Publish is disabled afterward (publishing again should not error).
- [ ] Try deleting a composite resource that still has children — confirm it's rejected instead of silently orphaning them.
- [ ] As a user without the relevant `.delete`/`.update` permission, confirm the corresponding buttons are hidden rather than present-but-failing.

## Known gaps / roadmap

- **Booking / reservation UI** — browsing availability, holding a slot, submitting a request, confirming, cancelling, checking in. Explicitly planned as **Wave 2B Slice B**, not built yet. This is not a bug: the backend already has working endpoints for the first three lifecycle steps (create draft, request, hold) plus availability-calendar/exception definition, but nothing beyond that exists on the backend either, and none of it has a frontend screen.
- **Pricing & quotes UI** — price books, discount rules, tax, generating a quote for a booking. Explicitly planned as **Wave 2B Slice C**, not built yet. Only the domain model and a pure pricing engine exist today; there is no command layer, no controllers, and no UI.
- **Facility Resource Profile setup screen** — a smaller, standalone gap inside the otherwise-shipped Facility Operations flow: Resource Builder depends on this entity existing, but there is no create/edit page for it anywhere in the app today, only a read-only search picker. Until that screen ships, creating one requires a direct API call.
