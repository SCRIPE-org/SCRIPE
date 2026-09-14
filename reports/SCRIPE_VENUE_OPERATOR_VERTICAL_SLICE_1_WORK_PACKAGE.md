# SCRIPE Venue Operator Vertical Slice 1 — Resource Profile + Availability

**Status:** Verified complete at E3 for all non-container gates  
**Date:** 2026-09-02  
**Owning contexts:** Facility Operations and Resource Scheduling & Booking (RSB)

## 1. Product outcome

An authorized tenant operator can author a facility resource profile, attach it to a schedulable
resource, define or safely replace that resource's recurring weekly availability, and preview a
published resource's availability and remaining capacity.

## 2. Current code reality

Facility Operations already owned profile CRUD. RSB already owned calendars, windows, exception,
blackout, maintenance, reservation, and capacity truth. The missing production path was profile
authoring UI, safe calendar replacement, correct partial-interval precedence, operator search, and
calendar-aware publication readiness.

## 3. Owning module

Facility Operations owns operational resource profiles. RSB owns calendars, availability
resolution, searchable capacity, and resource publication readiness.

## 4. Participating modules

The Venue frontend composes separate Facility Operations and RSB API clients. Entitlements only
participates through the existing `Venue.Enabled` feature pipeline; RSB does not access its data.

## 5. Scope

Resource profile create/edit, recurring weekly calendar create/replace, resource-scoped advisory
availability search, VEN-09 partial-interval resolver repair, timezone normalization, permissions,
menus, EN/AR locales, and publication readiness.

## 6. Out of scope

Blackout/maintenance authoring UI, pricing, finance, cancellation, public discovery, Control Tower,
pooled quota, and generic site/resource data-scope architecture.

## 7. Dependencies

Existing facilities, resource profile CRUD, schedulable resources, `TimeZoneContext`, distributed
locks, reservation overlap reads, permission/feature pipelines, and the shared frontend API client.

## 8. Architecture decisions

No cross-module DbContext/repository access. Calendar create/replace is serialized by tenant and
resource. Replace uses a persisted monotonic `AvailabilityCalendar.Version` and a guarded repository
update as its linearization point. Search is advisory; booking commands remain the allocation
integrity boundary.

## 9. Domain model

No new persisted entity. Existing `FacilityResourceProfile`, `AvailabilityCalendar`,
`AvailabilityWindow`, `SchedulableResource`, and `Reservation` models remain authoritative.
`AvailabilityCalendar` now has a numeric concurrency version.

## 10. Aggregate invariants

Effective ranges are half-open, weekly windows cannot overlap, capacity overrides cannot exceed the
resource maximum, local wall-clock dates are converted by the server, and only one overlapping
active base calendar may exist per resource.

## 11. Commands

Existing define-calendar is hardened with validation and a per-resource lock. New guarded
`ReplaceAvailabilityCalendarCommand` replaces the complete weekly pattern atomically.

## 12. Queries

Profile lists accept an encrypted facility convenience filter. New resource-scoped
`SearchAvailabilityQuery` converts local input to UTC and combines precedence with active capacity.

## 13. APIs

- `PUT /api/v1/availability-calendars/{id}`
- `GET /api/v1/availability/search`
- Existing profile list supports `facilityId`.

## 14. Permissions

Existing profile/calendar permissions are used. `availability-search.view` is new. Frontend page
guards mirror backend permission codes.

## 15. Feature gates

Profile, schedulable-resource, calendar, exception, checklist, and search reads require
`Venue.Enabled`; writes retain their existing gate.

## 16. Quotas

No quota behavior changed.

## 17. Events

No new domain or integration event.

## 18. Projections

`AvailabilityProjectionResolver` now exposes a detailed decision while retaining the booking-facing
open-interval projection interface.

## 19. Persistence

`AvailabilityCalendar.Version` is a required `bigint`/`NUMBER(19)` concurrency token with default
value 1. Replacement advances it with a tenant-filtered guarded update inside the same transaction
as weekly-window replacement.

## 20. Migrations

Provider migrations were generated for SQL Server (`20260901182401`), PostgreSQL (`20260901182411`),
and Oracle (`20260901182417`). All three add only `AvailabilityCalendar.Version`; provider-specific
pending-model-change checks report no remaining changes.

## 21. Backend

Shared validation, resource lock, transactional CAS replacement, segmented precedence, server
timezone conversion, capacity-aware search response, read feature gates, permissions, menus, and a
current-effective-calendar publication prerequisite are implemented.

## 22. Frontend

Clean Architecture service/repository/domain/view-model/view layers were added for Resource Profiles
and Availability. Routes are `/venue/resource-profiles` and `/venue/availability`.

## 23. Flutter

Not applicable to this operator-web slice.

## 24. Localization/RTL

English and Arabic locale trees have key parity. UI uses logical layout properties and shared SCRIPE
components; local dates/times remain readable and are not browser-converted to business UTC.

## 25. Security

Trusted tenant context, encrypted IDs, permission attributes, server feature gates, module-owned
repositories, and ambient tenant filters are retained. Facility filtering is convenience only.

## 26. Compliance

No new personal, youth, financial, or protected-media data.

## 27. Observability

Existing request/error middleware remains responsible for API telemetry. No background job added.

## 28. Tests

Backend tests cover normalization, locking, relational CAS concurrency/rollback, stale replacement,
tenant isolation, capacity override, all precedence boundaries, search/hold resolver parity,
timezone/DST behavior, and publication readiness. Frontend tests cover endpoint mapping, numeric
replacement versions, search parameters, half-open/overlap validation, and locale parity.

## 29. Backfill/import

None.

## 30. Rollback/forward-fix

The additive version migration initializes existing calendars to version 1. A forward fix should
retain monotonic CAS semantics and half-open intervals. Removing the new UI/routes does not alter
profile or calendar data.

## 31. Acceptance

The .NET 10 SDK is installed and selected, focused and full owning-module backend suites pass, the
solution builds, all three provider models match their migrations, and all frontend test, lint,
typecheck, and production-build gates pass. Container-backed API integration tests remain unexecuted
because Docker is unavailable on this host; the integration test project does compile in the full
solution build.

## 32. Definition of Ready

Met through repository discovery of contracts, ownership, controllers, repositories, permissions,
locales, frontend DI, and current availability behavior.

## 33. Definition of Done

Met for the slice's non-container acceptance gates. No Booking Operator UI work was started.

## 34. Evidence

- SDK: system `dotnet` resolves to .NET SDK `10.0.400`; SDKs `8.0.403` and `10.0.400` installed;
  repository projects target `net10.0` and no `global.json` override exists.
- Backend restore: passed with approved external NuGet access. Normal sandbox runs retain `NU1900`
  vulnerability-feed warnings; `API.IntegrationTests` also reports the existing `NU1903` for
  `SSH.NET 2023.0.0`.
- RSB Domain: 108 passed; RSB Application: 310 passed.
- Facility Operations Application: 75 passed; Entitlements Application: 241 passed.
- Focused evidence: precedence 22 passed, search 16 passed, timezone kernel 7 passed, plus relational
  calendar CAS/rollback, publication-readiness, and shared search/hold resolver tests.
- Solution build: passed, 0 errors and 54 warnings with NuGet audit disabled; warnings are the
  vulnerability-feed/known-package warnings above.
- SQL Server, PostgreSQL, and Oracle pending-model-change checks: no changes.
- Focused Venue frontend: 5 files, 12 passed.
- Full frontend: 87 files, 636 passed.
- TypeScript: passed. Full ESLint error gate (`--quiet`): passed with zero errors. The initial full
  lint scan identified 653 pre-existing warnings, intentionally not expanded into this slice.
- Next.js production build: passed, 131 routes including both new Venue routes.
- Backend and frontend `git diff --check`: passed (line-ending notices only).
- Docker probe: unavailable (daemon named pipe missing), so container-backed API integration tests
  were not run.

## 35. Risks

No authoritative operator-to-site assignment model exists, so this remains a tenant-admin surface,
not a claimed site security boundary. Search is resource-scoped and advisory. Calendar writes are
serialized and stale replacements are deterministic conflicts; they do not add idempotency-key
replay. Docker-backed runtime/provider evidence remains a separate environment gate.

## 36. Carryover

Run the container-backed API integration suite when Docker is available. Build dated
exception/blackout/maintenance calendar interactions in a separate operator slice. Design
authoritative site/resource data scopes before claiming site-level operator isolation. Booking
Operator UI remains the next separate slice and was not started here.
