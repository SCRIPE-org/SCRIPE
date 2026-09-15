# SCRIPE Venue Operator Scope — Implementation Plan

**Status:** GREEN — implemented and verified on 2026-09-15.  
**Owner:** Identity/Core authorization, Facility Operations hierarchy, Resource Scheduling & Booking enforcement.

## 1. Product outcome

An authorized Venue operator can only discover and operate Site, Facility, Resource, availability and reservation data inside their effective operational scope. Existing tenants retain tenant-wide behavior until an administrator enables Restricted mode.

## 2. Current code reality

`TenantSettings` is the durable tenant policy surface. `ScopeGrant` is an audited, per-admin, permission-scoped tenant-hierarchy override and cannot represent an entity target. Facility Operations owns `SiteId -> VenueProfile -> Facility -> FacilityResourceProfile`; RSB owns the schedulable resource and reservation lifecycle. All current Venue data is tenant-isolated, but no Site/Facility/Resource authorization exists.

## 3. Ownership and participants

Identity owns the durable policy, generic operational grants, expiry/revocation and owner/override decision. Core owns neutral contracts. Facility Operations remains authoritative for hierarchy facts. RSB enforces scope against its resources and reservations. No module reads another module DbContext or repository.

## 4. Scope and exclusions

In scope: `TenantWide`/`Restricted`, Site/Facility/Resource grants, protected tenant-owner authority, `venue.scope.override`, authoritative RSB enforcement for reads and mutations, and focused authorization tests. Out of scope: role-name authority, pricing, finance, cancellation-policy redesign, new lifecycle semantics, frontend-only enforcement, and materialized descendants.

## 5. Authorization decision

The pipeline is: authenticate → membership/effective tenant → entitlement → permission → operational data scope → policy/invariant → concurrency/idempotency → audit. Restricted mode is deny-by-default. A Site grant includes its future/current descendants, a Facility grant includes its Resources, and a Resource grant is exact; grants are additive. Owner authority comes from Identity's protected tenant admin record, never a role name. Override is permission-based, tenant-bound, and audited.

## 6. Contracts and persistence

Add `VenueOperatorScopeMode` to `TenantSettings` (default `TenantWide`). Add the Identity-owned generic `OperationalScopeGrant` with `AdminId`, `TenantId`, target kind (`Site`, `Facility`, `Resource`), target id, audit/revocation/expiry fields, and no cross-module foreign key. Add a Core neutral scope-target record and resolver interface. Add a hierarchy-only summary to the existing Facility-profile reader contract; it exposes IDs, not entities.

## 7. Enforcement design

RSB resolves a schedulable resource under its own tenant filter, resolves its Facility profile hierarchy through the reader contract, then asks the Core resolver. A reservation is authorized via its authoritative allocation/resource. T15 checks both existing and target resources. List/discovery paths filter through the same guard; direct-by-id paths independently call it.

## 8. APIs, permissions, migration and observability

Expose governed Identity management endpoints only if the existing identity-context grant command pattern can be extended without a second API family. Seed `venue.scope.override` in the RSB permission provider. Add provider migrations for Identity. Write an audit event when override is used and structured denial/override logs without leaking a foreign entity's existence.

## 9. Tests and acceptance

Tests cover TenantWide compatibility; restricted Site/Facility/Resource inheritance/additivity; same-tenant and foreign-tenant guessed IDs; Booking 360, calendar, search and overview filtering; T14 source and T15 source/target checks; owner authority; and audited override. Run focused Identity/Facility/RSB tests, architecture tests, module regression projects and solution build. Docker/browser evidence remains separately recorded if unavailable.

## 10. Rollout and rollback

The persisted default is `TenantWide`, so migration is backward compatible. Restricted mode is an explicit tenant policy change. Rollback is safe by returning a tenant to `TenantWide`; grants remain auditable records and are not deleted by rollback.

## 11. Completion evidence and known external gaps

- Identity policy and command tests: **295/295** passed, including TenantWide compatibility,
  Restricted default deny, Site/Facility/Resource matching, protected Owner authority, audited
  `venue.scope.override`, cross-tenant refusal, direct grant/revoke permission checks, and reason
  bounds.
- Facility Operations tests: **87/87** passed, including direct resource-profile read denial and
  no-side-effect update denial.
- Resource Scheduling & Booking tests: **389/389** passed, including search denial before calendar
  or resolver access.
- API host build: **0 errors**. The restore/build reported `NU1900` warnings only because NuGet's
  remote vulnerability metadata feed could not authenticate; package resolution itself succeeded.
- `dotnet ef migrations has-pending-model-changes` reported no pending Identity model changes for
  SQL Server, PostgreSQL, or Oracle. The three generated migrations are additive and provider
  snapshots are current. Provider database application was not run here.
- Docker-backed provider/integration tests and authenticated browser flows remain external evidence,
  not passed evidence.
- Restricted list paths safely filter the fetched page and never expose or count unauthorized rows.
  They may produce an undersized page when authorized and unauthorized rows are interleaved. A
  later bulk hierarchy/scope-query optimization should make pagination complete before a high-volume
  Restricted-mode rollout; this is not an authorization bypass.
