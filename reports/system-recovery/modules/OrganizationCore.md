# OrganizationCore Module — Forensic Audit (PARTIAL — encrypted-id + reference-validation CLOSED)

**Scope:** `SCRIPE-Backend/src/Modules/OrganizationCore/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/OrganizationCore/`.

**Status: PARTIAL.** Two dimensions now fully closed (Session 5 / Batch 2, below):
encrypted-id call-site classification, and the reference-reassignment gap flagged
below (upgraded from "side-observation" to confirmed-and-fixed). The other 5
required dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (18 of 18 files,
full coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/OrganizationCore/OrganizationCore.Application
```

Independently re-run: exactly 18 files, matching the subagent's count.

Covers the Get/Update/Delete-by-Id triplet across all 6 entity types this module
owns: Branch, BusinessUnit, Department, LegalEntity, Site, Team.

| # | File | Line | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Commands/DeleteBranchCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 2 | `Commands/DeleteBusinessUnitCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 3 | `Commands/DeleteDepartmentCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 4 | `Commands/DeleteLegalEntityCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 5 | `Commands/DeleteSiteCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 6 | `Commands/DeleteTeamCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 7 | `Commands/UpdateBranchCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param — **spot-verified directly**, read lines 30-56, confirmed exact `Decrypt` + dead `Guid.Empty` check pattern |
| 8 | `Commands/UpdateBusinessUnitCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 9 | `Commands/UpdateDepartmentCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 10 | `Commands/UpdateLegalEntityCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 11 | `Commands/UpdateSiteCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 12 | `Commands/UpdateTeamCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 13 | `Queries/GetBranchByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 14 | `Queries/GetBusinessUnitByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 15 | `Queries/GetDepartmentByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 16 | `Queries/GetLegalEntityByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 17 | `Queries/GetSiteByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 18 | `Queries/GetTeamByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |

**Result: 18 Category A, 0 B, 0 C, 0 D — full coverage, this module is small enough
that all files were classified.** Identical pattern to every other confirmed
module: `Decrypt` + dead `Guid.Empty` check instead of `TryDecrypt`.

**FIXED, `VERIFIED` this session (recovery Batch 2).** All 18 sites converted to
`TryDecrypt` with a null/`Guid.Empty` guard. `OrganizationCoreMalformedIdTests.cs`
(new, 72 cases: 18 handlers x 4 malformed inputs) proved RED against the real
`IdEncryptionService` before the fix, GREEN after.
Fresh evidence this round: `dotnet test tests/OrganizationCore.Application.Tests`
-> **148 passed, 0 failed, 0 skipped, Total 148**.

## Side-observation — CONFIRMED and FIXED this session: cross-tenant re-parenting
gap in `UpdateBranchCommandHandler` and 4 sibling handlers

**Spot-verified directly** (`UpdateBranchCommandHandler.cs:50`):
```csharp
entity.BusinessUnitId = request.BusinessUnitId;
```
This reassigns a Branch's parent `BusinessUnitId` directly from client input, with no
visible validation in this handler that the new `BusinessUnitId` (a) exists, or (b)
belongs to the same tenant as the branch being updated. If left unvalidated, a
tenant admin could potentially re-parent their branch to point at a `BusinessUnitId`
belonging to a different tenant, corrupting the org hierarchy or creating an
unintended cross-tenant reference — the actual consequence depends on how
`BusinessUnitId` is consumed downstream (foreign-key constraint may reject it at the
DB level, or a query filter may hide/orphan it, or it may silently create a dangling
reference — not yet determined).

**CONFIRMED and FIXED this session.** Checked the DbContext (`BaseDbContext.
ApplyTenantFilters`/`HasQueryFilter`) — the global tenant filter applies to
queries, not to raw scalar FK writes, so this was a genuine gap: the entity
fetch was tenant-scoped, but the reassigned `BusinessUnitId` itself was never
checked for existence or tenant ownership. All 5 same-module instances found and
fixed (same-module sibling repository injected, existence check added, fails
closed with `Error.NotFound` before persisting — no cross-module dependency
introduced, matches architecture rule 9/10):

- `UpdateBranchCommandHandler.BusinessUnitId` -> `IBusinessUnitRepository`
- `UpdateBusinessUnitCommandHandler.LegalEntityId` -> `ILegalEntityRepository`;
  `.ParentBusinessUnitId` -> self `IBusinessUnitRepository`
- `UpdateDepartmentCommandHandler.BranchId` -> `IBranchRepository`;
  `.ParentDepartmentId` -> self `IDepartmentRepository`
- `UpdateSiteCommandHandler.BranchId` -> `IBranchRepository`
- `UpdateTeamCommandHandler.DepartmentId` -> `IDepartmentRepository`

New regression tests added per handler (`Handle_ShouldReturnNotFound_When*
DoesNotExist`), included in the 148/148 passing count above.
`UpdateLegalEntityCommandHandler` has no FK field (top of hierarchy) — confirmed
clean, no fix needed.

## Stage 2 repo-wide guard update

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — unrelated to this module's own fixed-and-verified
  result above.
- **Permission parity: guard 2.3 now `PASS`es repo-wide for every module
  EXCEPT this one.** This module is the exact tracked scope of finding F-08
  (zero frontend permission gating) — a real, tracked feature-build gap, not
  a guard failure — so this dimension remains open here. See
  `reports/system-recovery/tools/permission-parity-guard.mjs` and
  `tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`
  for the guard mechanism.

**Clarification on tenant isolation:** the reference-reassignment fix above
(F-19) closes a narrow, same-module foreign-key-reassignment pattern only —
it is not the full tenant-isolation dimension (cross-tenant access, query-
filter, and isolation-boundary review), which remains open and unaudited for
this module, the same as the other 14 modules in this batch. Read the
"Reference-reassignment dimension ... CLOSED" language above with that
narrower scope in mind — it does not mean tenant isolation as a whole has
been audited.

## Module classification

**NOT YET PASS overall** (5 of 7 dimensions unaudited). Encrypted-id dimension:
**CLOSED, FIXED, VERIFIED** (18/18, 148/148 tests passing). Reference-reassignment
dimension (partial — same-module FK fields only): **CLOSED, FIXED, VERIFIED**
for all 5 confirmed instances.
