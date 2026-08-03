# PartyKernel Module — Forensic Audit (PARTIAL — encrypted-id + reference-validation CLOSED)

**Scope:** `SCRIPE-Backend/src/Modules/PartyKernel/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/PartyKernel/`.

**Status: PARTIAL.** Two dimensions now fully closed (Session 5 / Batch 2, below):
encrypted-id call-site classification, and the reference-reassignment gap flagged
below (upgraded from "side-observation" to confirmed-and-fixed). The other 5
required dimensions remain unaudited.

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
other confirmed module.

**FIXED, `VERIFIED` this session (recovery Batch 2).** All 21 sites converted to
`TryDecrypt` with a null/`Guid.Empty` guard. `PartyKernelMalformedIdTests.cs`
(new, 84 cases: 21 handlers x 4 malformed inputs) proved RED against the real
`IdEncryptionService` before the fix, GREEN after.
Fresh evidence this round: `dotnet test tests/PartyKernel.Application.Tests`
-> **172 passed, 0 failed, 0 skipped, Total 172**.

## Side-observation — CONFIRMED and FIXED this session (6 of 7 instances):
cross-tenant reference gap in `UpdateMergeCandidateCommandHandler` and siblings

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

**CONFIRMED and FIXED this session.** Same-module `IPartyRepository` injected into
each affected Update handler, existence check added, fails closed with
`Error.NotFound` before persisting:

- `UpdateContactPointCommandHandler.PartyId`
- `UpdateMergeCandidateCommandHandler.PrimaryPartyId` and `.DuplicatePartyId`
- `UpdatePartyOrganizationCommandHandler.PartyId`
- `UpdatePartyPersonCommandHandler.PartyId`
- `UpdatePartyRoleCommandHandler.PartyId`
- `UpdatePartyRelationshipCommandHandler.SourcePartyId` and `.TargetPartyId`

New regression tests added per handler/field (`Handle_ShouldReturnNotFound_When*
DoesNotExist`), included in the 172/172 passing count above.

**One instance deliberately NOT fixed this session, recorded as a distinct
finding (F-18b):** `UpdatePartyCommandHandler.LinkedAdminId`/`.LinkedUserId`
(`Guid?`) reference Identity module entities (`Admin`/`User`) and are assigned
with the same zero-validation shape — but PartyKernel cannot inject Identity's
repository directly (cross-module project reference is architecturally
forbidden, rule 9). Fixing this correctly requires a neutral cross-module
contract (an `IAdminReader`/`IUserReader`-style adapter in `Core.Application.
Abstractions`, matching the existing `IPartyReader`/`ISiteReader`/`IStaffReader`
precedent) that does not yet exist for Admin/User. Not designed or wired blind
in this pass — recorded as a Stage 4 item.

## Stage 2 repo-wide guard update

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — unrelated to this module's own fixed-and-verified
  result above.
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

**Clarification on tenant isolation:** the reference-reassignment fix above
(F-19, and the related cross-module F-18b note) closes a narrow, same-module
or adapter-based reference-reassignment pattern only — it is not the full
tenant-isolation dimension (cross-tenant access, query-filter, and
isolation-boundary review), which remains open and unaudited for this
module, the same as the other 14 modules in this batch. Read the
"Reference-reassignment dimension ... CLOSED" language above with that
narrower scope in mind — it does not mean tenant isolation as a whole has
been audited.

## Module classification

**NOT YET PASS overall** (5 of 7 dimensions unaudited). Encrypted-id dimension:
**CLOSED, FIXED, VERIFIED** (21/21, 172/172 tests passing). Reference-reassignment
dimension: **CLOSED, FIXED, VERIFIED** for 6 of 7 confirmed instances; the 7th
(`UpdateParty.LinkedAdminId`/`LinkedUserId`, cross-module) needs a new adapter
interface before it can be fixed — see F-18b.
