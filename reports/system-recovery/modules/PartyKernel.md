# PartyKernel Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/PartyKernel/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/PartyKernel/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage), plus a
data-integrity side-observation flagged for follow-up. The other 6 required
dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (21 of 21 files,
full coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/PartyKernel/PartyKernel.Application
```

Independently re-run: exactly 21 files, matching the subagent's count.

Covers the Get/Update/Delete-by-Id triplet across all entity types this module owns:
Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship, ContactPoint,
MergeCandidate.

| # | File | Handler method | Class | Reason |
|---|---|---|---|---|
| 1 | `Commands/DeleteContactPointCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 2 | `Commands/DeleteMergeCandidateCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 3 | `Commands/DeletePartyCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 4 | `Commands/DeletePartyOrganizationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 5 | `Commands/DeletePartyPersonCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 6 | `Commands/DeletePartyRelationshipCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 7 | `Commands/DeletePartyRoleCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 8 | `Commands/UpdateContactPointCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 9 | `Commands/UpdateMergeCandidateCommandHandler.cs` | `Handle` | A | `request.Id` from route param — **spot-verified directly**, read lines 30-54, confirmed exact `Decrypt` + dead `Guid.Empty` check pattern |
| 10 | `Commands/UpdatePartyCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 11 | `Commands/UpdatePartyOrganizationCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 12 | `Commands/UpdatePartyPersonCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 13 | `Commands/UpdatePartyRelationshipCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 14 | `Commands/UpdatePartyRoleCommandHandler.cs` | `Handle` | A | `request.Id` from route param |
| 15 | `Queries/GetContactPointByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 16 | `Queries/GetMergeCandidateByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 17 | `Queries/GetPartyByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 18 | `Queries/GetPartyOrganizationByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 19 | `Queries/GetPartyPersonByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 20 | `Queries/GetPartyRelationshipByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |
| 21 | `Queries/GetPartyRoleByIdQueryHandler.cs` | `Handle` | A | `request.Id` from route param |

**Result: 21 Category A, 0 B, 0 C, 0 D — full coverage.** Identical pattern to every
other confirmed module. **Not fixed this session.**

## Side-observation flagged for follow-up (not deep-dived, not fixed): possible
cross-tenant reference gap in `UpdateMergeCandidateCommandHandler`

**Spot-verified directly** (`UpdateMergeCandidateCommandHandler.cs:49-50`):
```csharp
entity.PrimaryPartyId = request.PrimaryPartyId;
entity.DuplicatePartyId = request.DuplicatePartyId;
```
Assigns both merge-candidate party references directly from client input with no
visible check that either party belongs to the caller's tenant. **This is the same
shape of finding as OrganizationCore's `UpdateBranchCommandHandler.BusinessUnitId`
gap** — a recurring pattern of "reassign a relationship/parent-reference field
straight from the request body, no tenant-ownership re-validation on update" that
may be systemic across modules rather than a one-off. `CreateMergeCandidateCommandHandler.cs`
and `GetMergeCandidatesQueryHandler.cs` were not opened this pass.

**Not confirmed exploitable** — needs the same follow-up as the OrganizationCore
finding: check FK/repository-layer enforcement, check sibling handlers for the same
pattern, attempt reproduction before any severity claim. Given this is now the
**second** module showing this exact shape, it may be worth a dedicated cross-module
sweep for "Update handlers that reassign a foreign-key/reference field without
re-validating tenant ownership of the new referent" as Stage 4 work, rather than
handling module-by-module.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). One real P1 confirmed
(encrypted-id, full coverage, not yet fixed), one unconfirmed concern flagged for
follow-up (second instance of the reference-reassignment pattern, see above).
