# Hrms Module — Forensic Audit (PARTIAL — encrypted-id dimension CLOSED)

**Scope:** `SCRIPE-Backend/src/Modules/Hrms/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Hrms/`.

**Status: PARTIAL.** Encrypted-id dimension now fully closed (Session 5 / Batch 2,
below). The other 6 required dimensions remain unaudited.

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
other confirmed module.

**FIXED (source), `VERIFIED` RED / compile-only GREEN this session (recovery
Batch 2).** All 21 sites converted `Decrypt` -> `TryDecrypt` with a
null/`Guid.Empty` guard before use, matching the Media/Identity/CustomFields
precedent. `HrmsMalformedIdTests.cs` (new, 84 cases: 21 handlers x 4 malformed
inputs) proved RED against the real `IdEncryptionService` before the fix (84/84
failed with uncaught `CryptographicException`, captured in the full-suite log).
Post-fix GREEN execution of this same suite is `DEFERRED ENVIRONMENT VALIDATION`
in this session — see the WDAC note below; the source-level fix compiles clean
and is identical in shape to the runtime-proven fix in 3 sibling modules.

## Secondary-pattern check: reference-reassignment-without-tenant-check — CORRECTED, NOT clean

`SUPERSEDED` — the prior "clean" verdict below was reached by checking only
`UpdateStaffMemberCommandHandler.cs` (genuinely clean — `StaffMember` is the root
entity, it owns no foreign reference) and wrongly generalizing that result to the
module's other six Update handlers, which were never actually read for this check.
Direct source inspection this session (`git show`/`Read` on all seven
`Update*CommandHandler.cs` files) disproves the prior claim:

`UpdateCertificationCommandHandler`, `UpdateEmploymentRecordCommandHandler`,
`UpdateQualificationCommandHandler`, `UpdateStaffAssignmentCommandHandler`,
`UpdateStaffAvailabilityCommandHandler`, `UpdateStaffCompetencyCommandHandler` all
reassign `entity.StaffMemberId = request.StaffMemberId` (and
`UpdateStaffAssignmentCommandHandler` additionally reassigns
`entity.OrganizationUnitId`) with **zero existence or tenant check** — the same
shape as the confirmed OrganizationCore/PartyKernel gap.

**This is actually a DEEPER defect than OrganizationCore/PartyKernel's,** not fixed
this session, requires dedicated investigation before any fix:
`Hrms.Domain.Entities.{Certification,EmploymentRecord,Qualification,
StaffAssignment,StaffAvailability,StaffCompetency}.StaffMemberId` and
`StaffAssignment.OrganizationUnitId` are typed **`string`**, not `Guid`
(`StaffAssignment.cs:14-15`: `public string StaffMemberId`, `public string
OrganizationUnitId`), and `Create*Request`/`Update*Command` DTOs type the same
fields `string` (`CreateStaffAssignmentRequest.cs:12,16`). This means:

- the value never passes through `EncryptedGuidModelBinder` (binder only targets
  `Guid`/`Guid?` model properties);
- the value never passes through `IIdEncryptionService.Decrypt`/`TryDecrypt` at
  all, on Create OR Update;
- whatever raw string the client sends (encrypted token, plain Guid, or garbage)
  is persisted verbatim with no validation of any kind.

Fixing the missing existence/tenant check (as done for OrganizationCore/PartyKernel)
is not safely applicable here without first determining the actual wire contract:
does the frontend send an encrypted token expecting eventual decrypt-on-read, or a
plain internal Guid? Changing the DTO/entity type to `Guid` without checking the
live frontend caller and the field's read/mapping path risks breaking a working
flow. Recorded as a new, higher-priority finding (ledger F-18) requiring a
dedicated pass, not fixed blind in this same session.

## F-18 investigation (later session): wire contract confirmed, NOT safe to fix blind

Full investigation completed via dedicated Explore agent — read every Create/Update
handler for all 6 entities, all 6 response mapping rules, the frontend module
(`SCRIPE-Frontend/src/modules/hrms/hrms/{staff-assignment,certification,...}`), and
the sibling `StaffMember` module. Findings, with concrete evidence:

**Backend — confirmed zero touch anywhere.** All 6 entities' `StaffMemberId` (and
`StaffAssignment.OrganizationUnitId`) are copied verbatim from request DTO to entity
on Create, and from request DTO to entity on Update — no `Guid.Parse`/`TryParse`
anywhere in `src/Modules/Hrms` (repo-wide grep, zero matches), no FluentValidation
validator classes exist for these DTOs (zero `class.*Validator` matches), and the
`_idEncryption` field present in every one of these handlers is used **only** on the
entity's own `Id`, never on `StaffMemberId`. All 6 response mapping rules
(`{Certification,EmploymentRecord,Qualification,StaffAssignment,StaffAvailability,
StaffCompetency}MappingRule.cs`) call `_ids.Encrypt(entity.Id)` for the row's own id
but pass `entity.StaffMemberId` straight through unencrypted. So the value is
write-raw, read-raw, front-to-back — never touches the encrypted-id boundary at any
point in the request/response cycle.

**A canonical Guid identity already exists and is already wired for exactly this use
case — with zero consumers.** `Hrms.Domain.Entities.StaffMember.Id` is the real
`Guid` primary key these 6 fields are supposed to reference. `Core.Application.
Abstractions.IStaffReader` (cross-module read adapter, `GetByIdAsync(Guid tenantId,
Guid staffId, ...)`) already exists and is already registered in Hrms.Infrastructure's
DI (`DependencyInjection.cs:58`) — but a repo-wide search found **no consumer of it
anywhere in `src/Modules`**. It was built as forward-looking infrastructure and never
wired to these 6 entities.

**Frontend — confirmed plain-text operator entry, not a round-tripped token.**
`StaffAssignmentListView.tsx:65-79` (and identical shape in the other 5 modules)
defines `staffMemberId`/`organizationUnitId` as `type: "text"` form fields with
placeholder `"Enter the staff member's ID"` — free-text manual entry, no dropdown,
no autocomplete, no fetch-and-select. `useStaffAssignmentViewModel.ts` /
`StaffAssignmentService.ts` confirm the value is passed straight through with zero
transformation before `POST/PUT`. The generic form framework already has a
`"server-select"` field type used elsewhere in the app (`UserSubscriptionsView.tsx`,
`TenantDialogs.tsx`) that could bind to a live `GET /api/v1/staff-members` list — the
Hrms module simply doesn't use it here.

**There is no legitimate UI path for an operator to obtain a correct value.** The
`StaffMember` list view (`StaffMemberListView.tsx:30-69`) never displays the
StaffMember's own `id` field in its columns, and the edit form marks `id` as
`type: "hidden"`. So whatever a user types into these 6 modules' `staffMemberId` box
has to come from outside the app entirely — there is no copy-paste source inside the
product itself. The **only** value that gets round-tripped through the UI is on
*edit*, where the box is pre-filled with whatever raw string a prior create/update
call happened to store.

**Verdict: this is a genuine, deep feature gap — but not an active security
vulnerability today.** No Hrms handler ever dereferences these 6 `StaffMemberId`
fields for a lookup, join, or authorization decision (confirmed: no `StaffMember`
lookup keyed by these fields anywhere). The value is inert, denormalized text as far
as the application layer is concerned. It does not gate access to data, so it does
not meet the P0 bar (no active cross-tenant read/write is possible through it).

**Recommended fix design for a dedicated future work package (NOT executed this
session):**
1. Change `Certification.StaffMemberId`, `EmploymentRecord.StaffMemberId`,
   `Qualification.StaffMemberId`, `StaffAssignment.{StaffMemberId,
   OrganizationUnitId}`, `StaffAvailability.StaffMemberId`,
   `StaffCompetency.StaffMemberId` from `string` to `Guid`/`Guid?`, matching
   `StaffMember.Id`'s real type. Requires an EF Core migration changing the column
   type on 6 tables — existing data must be validated/backfilled first (any
   non-Guid-parseable garbage currently stored, given zero validation ever existed,
   must be resolved before the column type change, not discovered by a failed
   migration in production).
2. Update the 6 `Create*Request`/`Update*Command` DTOs to carry the encrypted-id
   `string` wire type (matching every other module's convention), decrypt via
   `TryDecrypt` + guard in each of the 12 Create/Update handlers, and — for
   `StaffMemberId` specifically — validate existence/tenant-ownership by finally
   wiring up the already-built `IStaffReader` (inject it, call
   `GetByIdAsync(tenantId, staffMemberId, ct)`, reject on failure). `OrganizationUnitId`
   needs the equivalent same-module or cross-module reader depending on where the
   referenced "organization unit" concept actually lives (not yet confirmed which
   module owns it — a follow-up check, not assumed here).
3. Update the 6 mapping rules to `_ids.Encrypt(entity.StaffMemberId)` (and
   `OrganizationUnitId`) on the way out, matching every other FK field in the
   codebase.
4. Frontend: replace the 6 modules' plain `"text"` fields with `"server-select"`
   bound to `GET /api/v1/staff-members` (precedent already proven elsewhere in the
   app), and surface `StaffMember.id` in `StaffMemberListView.tsx` so it's at least
   inspectable/copyable as a fallback.

This spans a schema migration (data-risk), 12 handler rewrites, 6 mapping-rule
updates, a new/reused cross-module reader, and a multi-module frontend UX change —
a full dedicated work package, not a fix applicable "blind" within an audit pass.
Per the master mandate's own migration-risk discipline, this is deliberately NOT
executed in this session; it is fully scoped and ready for a dedicated pass.

## Environment note: `Hrms.Application.Tests` cannot execute in this session

`DEFERRED ENVIRONMENT VALIDATION` — a local Windows Defender Application Control
(Code Integrity) policy (Policy ID `0283ac0f-fff1-49ae-ada1-8a933130cad6`) blocks
`testhost.exe` from loading this project's freshly-built `Hrms.Application.dll`
("did not meet the Enterprise signing level requirements", `Get-WinEvent
-LogName Microsoft-Windows-CodeIntegrity/Operational`, Event IDs 3033/3077).
Confirmed via: (1) the identical block on the first full-suite run, (2) an
isolated re-run of just this project (same block), (3) a from-scratch clean
rebuild (deleted `bin`/`obj` for both `Hrms.Application` and
`Hrms.Application.Tests`, rebuilt, same block) — ruling out a stale/cached
binary as the cause. `OrganizationCore.Application.dll`/`PartyKernel.Application.dll`,
rebuilt in the exact same solution build with larger diffs (new constructor
parameters, new DI wiring), loaded and ran without issue in the same test run,
so this is specific to this one project/path on this machine, not caused by the
code changes. This same block cascades into `Core.Application.Tests`
(`ProviderSeederParityTests`, `FeatureGatePolicyTests` — 4 failures) since those
tests reflection-scan every application assembly including this one.

Evidence available instead: `Hrms.Application` compiles with 0 errors/0 warnings,
both before and after the clean rebuild. The `Decrypt` -> `TryDecrypt` conversion
applied to all 21 sites is byte-identical in shape to the same mechanical fix
already runtime-verified in Media (36/36), OrganizationCore (148/148 this
session) and PartyKernel (172/172 this session). Runtime execution of
`HrmsMalformedIdTests.cs` itself remains unverified in this environment.

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — this module contributes none of them. This guard is
  static analysis, not a test run — its clean result for this module is
  independent confirmation that the `Decrypt`→`TryDecrypt` fix documented
  above is structurally sound, even though `HrmsMalformedIdTests.cs` itself
  remains runtime-unverified in this environment (WDAC block, see above).
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). Encrypted-id dimension:
source fixed, compile-verified (0 errors), runtime-unverified in this environment
(WDAC block, see above) — same fix pattern proven correct by construction in 3
sibling modules this session. Reference-reassignment secondary pattern:
**OPEN, deeper than first assessed** — six Update handlers reassign an
un-decrypted, unvalidated `string` reference field; see F-18.
