# FacilityOperations Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/FacilityOperations/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/FacilityOperations/`.

**Wave 2 status note:** per CLAUDE.md, FacilityOperations is a Wave 2 addition,
present in the codebase but WIP — not silently expanded in scope here, audited
honestly as a real, currently-live surface (not deferred/disabled), since it has a
real backend implementation and live routes.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage). The
other 6 required dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (9 of 9 files, full
coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/FacilityOperations/FacilityOperations.Application
```

Independently re-run: exactly 9 files, matching the subagent's list.

Covers the Get/Update/Delete-by-Id triplet across all 3 entity types this module
owns: Facility, FacilityResourceProfile, VenueProfile.

| # | File | Line | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Commands/DeleteFacilityCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 2 | `Commands/DeleteFacilityResourceProfileCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 3 | `Commands/DeleteVenueProfileCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 4 | `Commands/UpdateFacilityCommandHandler.cs` | 32 | `Handle` | A | `request.Id` from route param — **spot-verified directly**, confirmed exact `Decrypt` + dead `Guid.Empty` check pattern |
| 5 | `Commands/UpdateFacilityResourceProfileCommandHandler.cs` | 33 | `Handle` | A | `request.Id` from route param |
| 6 | `Commands/UpdateVenueProfileCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param |
| 7 | `Queries/GetFacilityByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 8 | `Queries/GetFacilityResourceProfileByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |
| 9 | `Queries/GetVenueProfileByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param |

**Result: 9 Category A, 0 B, 0 C, 0 D — full coverage.** Identical pattern to every
other confirmed module (this is the first Wave 2 module checked, and it exhibits the
exact same defect class as the baseline modules). **Not fixed this session.**

## Secondary-pattern check: reference-reassignment-without-tenant-check — clean

None of the three Update handlers (`UpdateFacility`, `UpdateFacilityResourceProfile`,
`UpdateVenueProfile`) reassign a parent/foreign-key field (e.g. `VenueProfileId`,
`FacilityId`) from client input — they only mutate leaf scalar fields (Code, Name,
Description, etc.) on the already-loaded, tenant-scoped entity. 5 modules checked
for this secondary pattern so far: 2 hits (OrganizationCore, PartyKernel), 3 clean
(Hrms, WorkManagement, FacilityOperations).

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). One real P1 confirmed
(encrypted-id, full coverage, not yet fixed). No secondary-pattern concern.
