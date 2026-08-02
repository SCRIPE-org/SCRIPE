# Hrms Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Hrms/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Hrms/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage). The
other 6 required dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (21 of 21 files,
full coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Hrms/Hrms.Application
```

Independently re-run: exactly 21 files, matching the subagent's count.

Covers the Get/Update/Delete-by-Id triplet across all entity types this module owns:
StaffMember, StaffAssignment, StaffAvailability, StaffCompetency, Certification,
Qualification, EmploymentRecord.

| # | File | Handler method | Class | Reason |
|---|---|---|---|---|
| 1 | `DeleteCertificationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 2 | `DeleteEmploymentRecordCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 3 | `DeleteQualificationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 4 | `DeleteStaffAssignmentCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 5 | `DeleteStaffAvailabilityCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 6 | `DeleteStaffCompetencyCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 7 | `DeleteStaffMemberCommandHandler.cs` | `Handle` | A | `request.Id` from route param — **spot-verified directly**, read lines 30-44, confirmed exact `Decrypt` + dead `Guid.Empty` check pattern |
| 8 | `UpdateCertificationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 9 | `UpdateEmploymentRecordCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 10 | `UpdateQualificationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 11 | `UpdateStaffAssignmentCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 12 | `UpdateStaffAvailabilityCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 13 | `UpdateStaffCompetencyCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 14 | `UpdateStaffMemberCommandHandler.cs` | `Handle` | A | `request.Id` from route param — verified no FK reassignment (scalar fields only) |
| 15 | `GetCertificationByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 16 | `GetEmploymentRecordByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 17 | `GetQualificationByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 18 | `GetStaffAssignmentByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 19 | `GetStaffAvailabilityByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 20 | `GetStaffCompetencyByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 21 | `GetStaffMemberByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |

**Result: 21 Category A, 0 B, 0 C, 0 D — full coverage.** Identical pattern to every
other confirmed module. **Not fixed this session.**

## Secondary-pattern check: reference-reassignment-without-tenant-check — clean

Specifically checked for the pattern found in OrganizationCore
(`UpdateBranchCommandHandler.BusinessUnitId`) and PartyKernel
(`UpdateMergeCandidateCommandHandler.PrimaryPartyId`/`DuplicatePartyId`): an Update
handler reassigning a foreign-key/reference field directly from client input with no
tenant check. **Not found in Hrms** — all Update handlers checked (including
`UpdateStaffMemberCommandHandler.cs`, spot-verified) only reassign scalar fields
(names, titles, active flags, dates), not cross-entity references. Genuinely clean
on this dimension, third module checked for it (2 hits, 1 clean so far).

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). One real P1 confirmed
(encrypted-id, full coverage, not yet fixed). No secondary-pattern concern.
