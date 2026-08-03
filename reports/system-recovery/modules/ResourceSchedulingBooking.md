# ResourceSchedulingBooking Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/ResourceSchedulingBooking/`.

**Wave 2 status note:** per CLAUDE.md, ResourceSchedulingBooking is a Wave 2
addition, present but WIP — audited honestly as a real, currently-live surface.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage), plus the
secondary-pattern check resolved with direct verification. The other 6 required
dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (5 of 5 files, full
coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application
```

| # | File | Line | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Commands/DeleteSchedulableResourceCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 2 | `Commands/PublishSchedulableResourceCommandHandler.cs` | 52 | `Handle` | A | `request.Id` from route param |
| 3 | `Commands/UpdateSchedulableResourceCommandHandler.cs` | 34 | `Handle` | A | `request.Id` from route param |
| 4 | `Queries/GetSchedulableResourceByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 5 | `Queries/GetSchedulableResourcePublicationChecklistQueryHandler.cs` | 42 | `Handle` | A | `request.Id` from route param |

**Result: 5 Category A, 0 B, 0 C, 0 D — full coverage.** Identical pattern to every
other confirmed module (second Wave 2 module checked). **Not fixed this session.**

## Secondary-pattern check: reference-reassignment-without-tenant-check — resolved
clean, better mechanism than OrganizationCore/PartyKernel

`UpdateSchedulableResourceCommandHandler.cs` reassigns `entity.ParentSchedulableResourceId`
from client input (`request.ParentSchedulableResourceId`, lines 53-73) — the same
surface shape flagged as a concern in OrganizationCore and PartyKernel. Investigated
further before classifying (the finding agent correctly left this as **D, uncertain**
rather than guessing):

- The parent id is decrypted with the **safe** `TryDecrypt` (line 56), not the
  throwing variant — already better than the primary defect class.
- The parent is then looked up via `_repository.GetByIdAsync(parentId.Value, ct)`
  (line 62) — **unlike OrganizationCore/PartyKernel, which assign the reference id
  directly with no lookup at all**, this handler actually resolves the parent entity
  first.
- **Independently verified directly** (not left as an assumption): `SchedulableResource`
  has a `TenantId` property (`Guid?`), and `ResourceSchedulingBookingDbContext : BaseDbContext`.
  `BaseDbContext`'s global EF Core query filter (confirmed during the Media module's
  `DownloadsController` investigation this session: `entity.TenantId == null ||
  entity.TenantId == CurrentTenantId`) applies automatically to **every** entity with
  a `TenantId` property across the whole codebase, not per-module opt-in. So
  `GetByIdAsync` on the parent resource is tenant-scoped by construction — a
  cross-tenant `ParentSchedulableResourceId` would resolve to `null` at that lookup,
  not silently succeed.

**Conclusion: this instance is clean** — genuinely different from the OrganizationCore/
PartyKernel findings (which have no visible lookup/validation step at all before the
blind assignment). Does not change those two findings' status; they remain open
concerns since they don't share this module's lookup-then-assign pattern.

## Stage 2 repo-wide guard update

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — this module contributes none of them. The 5 sites
  documented above as "not fixed this session" were subsequently converted
  to `TryDecrypt` and committed
  (`fix(facilityoperations,resourceschedulingbooking): Decrypt to
  TryDecrypt`, commit `af04cd95` in the backend submodule).
- **Permission parity: guard 2.3 now `PASS`es repo-wide for every module
  EXCEPT this one.** This module (part of Venue) is the exact tracked scope
  of finding F-08 (zero frontend permission gating) — a real, tracked
  feature-build gap, not a guard failure — so this dimension remains open
  here. See `reports/system-recovery/tools/permission-parity-guard.mjs` and
  `tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`
  for the guard mechanism.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). One real P1 confirmed
(encrypted-id, full coverage, not yet fixed). Secondary-pattern check resolved
clean with direct verification, not just inspection.
