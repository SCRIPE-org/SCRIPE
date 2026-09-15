# SCRIPE Venue Wave 1 — Maintenance / Blackout Authoring

**Status:** BLOCKED — implementation complete; final frontend lint gate is externally blocked.  
**Date:** 2026-09-15  
**Owning context:** Resource Scheduling & Booking (RSB)

## 1. Product outcome

An authorized, operationally-scoped Venue operator can create, inspect, amend, and remove a dated blackout or maintenance block for a schedulable resource. The existing availability search and booking-conflict path immediately treats the block as authoritative availability truth.

## 2. Current code reality

RSB already persists `Blackout` and `MaintenanceBlock` with tenant/resource, half-open UTC interval, authoring timezone, hard-block flag, reason, tenant/resource/interval index, repository, DI registration, and provider migrations. `AvailabilityProjectionResolver` already loads both repositories and delegates their precedence to the pure `AvailabilityPrecedenceResolver`:

`base calendar → availability exception → blackout → maintenance`.

The missing slice is application/API/frontend authoring. There are no blackout or maintenance commands, queries, controllers, DTOs, frontend endpoints, or operator forms. Availability exceptions are not an acceptable substitute: they are a distinct precedence layer and must not be used to recreate safety closures.

## 3. Owning module

RSB owns both blocks, their overlap semantics, availability resolution, and booking-time truth.

## 4. Participating modules

Facility Operations participates only through the existing RSB operational-scope guard/Core profile-reader contract. Identity provides permission and operational-data-scope decisions. Neither module is accessed through a foreign DbContext or repository.

## 5. In scope

- typed create/list/get/update/delete paths for each existing RSB block aggregate;
- half-open local-time input converted through the established `TimeZoneContext` pattern;
- RSB operational-data-scope enforcement for every resource-derived path;
- stable permission enforcement using the already-seeded `blackouts.*` and `maintenance-blocks.*` permissions;
- availability workspace authoring UI, EN/AR parity, RTL-safe layout, loading/error/empty/conflict states;
- focused tests and affected RSB/frontend regressions.

## 6. Out of scope

- maintenance work orders, staff/vendor assignment, recurrence, notifications, pricing, finance, cancellation, availability-calendar redesign, or public booking UX;
- changing precedence or allowing an availability exception to override a hard block;
- new cross-module persistence or a generic CRUD page.

## 7. Dependencies

The delivered operational-data-scope guard (`b863544a0`) is required. Existing RSB availability, permission, localization, DTO/mapping, CQRS, and frontend Venue DI patterns are reused.

## 8. Architecture decisions

1. Use the two existing aggregates; do not collapse them into `AvailabilityException`.
2. Use the existing RSB `VenueOperationalScopeGuard`, keyed by `SchedulableResourceId`, before exposing or mutating block data.
3. Treat all stored intervals as UTC `[StartUtc, EndUtc)`; accept a valid IANA timezone plus local values only at the API boundary.
4. Keep hard/soft behavior as the existing domain model's `HardBlock`; authoring it does not invent a second override authority.
5. Use explicit lifecycle commands rather than an arbitrary generic PATCH endpoint.

## 9. Domain model

No new aggregate/table: `Blackout` and `MaintenanceBlock` are existing tenant-aware RSB entities. Both are resource-specific, half-open dated blocks with `TimeZoneId`, `HardBlock`, and bounded `Reason`.

## 10. Aggregate invariants

- resource must exist and be in the effective tenant;
- caller must pass operational data scope for the resource;
- timezone must be valid;
- converted UTC start must be strictly earlier than end;
- reason is nonblank and at most the persisted bound;
- a block belongs to exactly one schedulable resource;
- update cannot change tenant ownership;
- absence and denied scope both return non-enumerating NotFound behavior.

## 11. Commands

`CreateBlackout`, `UpdateBlackout`, `DeleteBlackout`, and matching `MaintenanceBlock` commands. Update uses the repository/application concurrency convention actually present on the entity path; if no version token is available, this wave must establish an explicit guarded update rather than silently last-write-wins.

## 12. Queries

Paged per-resource-or-authorized-resource lists and by-id detail for each type. Lists must scope-filter before response/count exposure; they must not revive the known post-page-filter completeness limitation from the first operational-scope delivery.

## 13. APIs

Two explicit controller resources:

- `/api/v1/blackouts`
- `/api/v1/maintenance-blocks`

Each exposes GET list, GET detail, POST create, PUT update, DELETE. Responses are DTOs, never domain entities. Create returns encrypted ID following current RSB conventions.

## 14. Permissions

Use existing RSB permission keys exactly:

- `blackouts.view/create/update/delete`
- `maintenance-blocks.view/create/update/delete`

No role-name authorization. UI checks are advisory only; endpoint and handler checks remain authoritative.

## 15. Feature gates

All commands/queries require `Venue.Enabled`, matching availability. No new feature flag is required.

## 16. Quotas

No quota applies; block authoring is an operational safety control, not a billable reservation resource.

## 17. Events

No new integration event is required for this narrow authoring slice. Auditable entity metadata plus structured logs cover the initial operator trail. A future maintenance workflow may introduce a dedicated event without changing availability ownership.

## 18. Projections

No duplicate projection. Existing `AvailabilityProjectionResolver` is the read-time projection and already consumes both aggregates.

## 19. Persistence

Reuse RSB repositories and the RSB DbContext only. Existing indexes are appropriate for overlap resolution. Ensure mutations use the established RSB unit-of-work save boundary.

## 20. Migrations

The guarded-update protocol adds a `Version` concurrency column to both existing aggregates. Generate and inspect the provider-specific `AddResourceBlockVersions` migrations for SQL Server, PostgreSQL, and Oracle. Existing rows must initialize to `1`; all three provider model snapshots must report no pending changes afterward.

## 21. Backend

Add application records/handlers/DTOs/mapping, controller endpoints, input validation, RSB scope enforcement, error-code mapping, structured per-operation logs, and tests. Reuse `TimeZoneContext`, availability exception DTO patterns, encrypted-id conventions, and the current resource guard.

## 22. Frontend

Extend the existing `/venue/availability` workspace with a resource-contextual, time-based closure section—separate blackout and maintenance authoring dialogs/list, not a generic CRUD screen. Add service/repository/domain contracts through Venue DI and endpoint registry.

## 23. Flutter

Not applicable in this web-operator wave.

## 24. Localization / RTL

Add equal English/Arabic keys in the Venue availability namespace. Use existing shared controls and logical/grid layout; test locale-key parity and verify RTL form/dialog order once browser evidence is available.

## 25. Security

Handlers and queries enforce effective-tenant resource ownership, operational data scope, and permission. Test same-tenant-but-out-of-scope, cross-tenant, guessed-id, and denied-list cases. Do not disclose whether an out-of-scope block exists.

## 26. Compliance

Operator reason and auditable metadata are retained under existing RSB/Compliance policy. No customer or payment data is introduced.

## 27. Observability

Structured logs identify operation kind, aggregate id, resource id, tenant context, hard-block setting, interval, outcome, and safe error code; never log customer data or secrets.

## 28. Tests

Backend: create/list/get/update/delete; UTC half-open boundary; timezone conversion including Africa/Cairo; hard/soft precedence remains authoritative; validation; tenant isolation; scope-denial; permission denial; no duplicate side effects; blocked availability search/booking behavior.

Frontend: endpoint mapping, form validation, successful authoring, error/conflict display, permission gating, EN/AR parity. Run focused tests, affected RSB/Identity/Facility tests, frontend typecheck/tests, and backend/API build.

## 29. Backfill / import

None. Existing rows become manageable through the new explicit APIs if present.

## 30. Rollback / forward-fix

The APIs/UI are additive. Disable/roll back the application deployment; existing stored block truth remains safely enforced by resolver code. Forward-fix malformed historical data through an explicit audited operator action, never mass-delete automatically.

## 31. Acceptance

- A scoped authorized operator can author either type for an allowed resource.
- An interval blocks availability/booking according to existing resolver precedence.
- A restricted operator cannot read or mutate another allowed-tenant resource outside grants.
- A hard block remains non-overridable by an opening availability exception.
- UI accurately reports backend success, validation, denied, and conflict outcomes in EN/AR.

## 32. Definition of Ready

Discovery complete. Existing aggregates, persistence, resolver ownership, permissions, scope guard, API convention, and operator availability workspace are verified. No unresolved product-policy decision blocks implementation.

## 33. Definition of Done

All in-scope backend/frontend paths implemented, reviewed, and tested; no cross-module persistence; migrations verified unnecessary or provider-parity verified if metadata changes; focused and affected regressions/build pass; roadmap and execution ledger updated; focused commits pushed.

## 34. Evidence

Discovery evidence: `Blackout.cs`, `MaintenanceBlock.cs`, both EF configurations/repositories, `AvailabilityProjectionResolver.cs`, `AvailabilityPrecedenceResolver.cs`, availability controllers, and the Venue availability frontend module as inspected 2026-09-15.

Implementation evidence: scoped RSB command/query/controller paths, CAS version advancement, three `AddResourceBlockVersions` provider migrations, resource-context authoring UI, EN/AR localization, and endpoint/repository contract tests. Fresh backend verification after the final contract/security cleanup: RSB application tests 396/396; Facility Operations 87/87; Identity 295/295; runtime architecture tests 48/48; API host build 0 errors (NuGet vulnerability-feed warnings only). Block detail reads intentionally bypass caching so operational-scope revocations take effect immediately. SQL Server, PostgreSQL, and Oracle pending-model-change checks each reported no model changes. Frontend TypeScript and focused tests were run earlier in this work package and `pnpm build` returned exit code 0; final targeted lint is recorded as externally blocked by the pnpm cache-approval system and is not claimed as passed.

## 35. Risks

- Concurrent edits need a real repository-supported concurrency strategy, not assumed tokens.
- The scope layer's old list post-filter behavior cannot be copied into block lists because it can under-return authorized rows.
- Docker/real-provider integration may remain externally unavailable and must be recorded, not claimed as passed.

## 36. Carryover

The first operational-data-scope delivery's list-completeness optimization and scope-grant-management list UI remain separate, documented follow-ups. They are not bypasses and must not be reimplemented incidentally in this wave.
