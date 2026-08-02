# OrganizationCore Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/OrganizationCore/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/OrganizationCore/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage), plus a
data-integrity side-observation flagged for follow-up. The other 6 required
dimensions remain unaudited.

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
module: `Decrypt` + dead `Guid.Empty` check instead of `TryDecrypt`. **Not fixed
this session.**

## Side-observation flagged for follow-up (not deep-dived, not fixed): possible
cross-tenant re-parenting gap in `UpdateBranchCommandHandler`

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

**This is a flagged concern for a dedicated tenant-isolation/data-integrity
follow-up, not a confirmed P0/P1.** It needs: (1) checking whether the repository
layer or entity configuration enforces same-tenant FK constraints, (2) checking
whether other Update*CommandHandlers in this module have the same pattern for their
own parent-reference fields, (3) a reproduction attempt before any severity claim.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). One real P1 confirmed
(encrypted-id, full coverage, not yet fixed), one unconfirmed concern flagged for
follow-up (re-parenting validation).
