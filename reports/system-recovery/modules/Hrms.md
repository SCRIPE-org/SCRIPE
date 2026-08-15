# Hrms Module — Forensic Audit (COMPLETE — all 7 dimensions)

**Scope:** `SCRIPE-Backend/src/Modules/Hrms/` (Hrms.Domain, Hrms.Application, Hrms.Infrastructure —
StaffMember, EmploymentRecord, StaffAssignment, StaffAvailability, StaffCompetency, Certification,
Qualification), `SCRIPE-Backend/src/Host/API/Controllers/Hrms/` (7 controllers), `SCRIPE-Frontend/
src/modules/hrms/hrms/` (7 sub-entity frontend modules).

**Method:** Full direct read of every Domain entity/interface/spec (7 each), every Application
Create/Update handler (7+7), a representative+grep-confirmed sample of Delete/Get handlers (all 21
confirmed structurally via targeted grep across the whole `Hrms.Application` tree), every DTO/
mapping-rule touched by the priority finding, all 7 Host controllers (3 read in full, all 7
grep-confirmed for auth/permission/pagination-cap consistency). Infrastructure and Frontend
dimensions were each covered by a dedicated read-only subagent pass across every file in scope,
then independently spot-verified by me against the actual source for every high-severity claim
(file:line citations below distinguish direct-personal-verification from agent-reported-and-
subsequently-spot-checked). Read-only — no edits made, no code changed.

**Status: COMPLETE.** This overwrites and merges the prior PARTIAL doc (encrypted-id dimension,
closed) with all 6 remaining dimensions. The encrypted-id section below is carried forward
unchanged from the prior session (re-confirmed still accurate, not re-derived). Two new
high-severity, previously-undocumented defects were found and independently verified this
session (StaffMember list-DTO data corruption; frontend locale module-key collision) — see
Exit Gate.

---

## 0. Carried forward: Encrypted-id call-site classification — `VERIFIED` (21 of 21 files, full coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Hrms/Hrms.Application
```

Re-run this session: zero matches (all 21 sites now use `TryDecrypt`, confirmed by direct read of
all 7 Create/7 Update handlers plus grep-confirmation of all 7 Get/7 Delete handlers — see §2).

Covers the Get/Update/Delete-by-Id triplet across all 7 entity types: StaffMember,
StaffAssignment, StaffAvailability, StaffCompetency, Certification, Qualification,
EmploymentRecord.

**Result: 21 of 21 handlers use `TryDecrypt(...)` with an explicit `decrypted is null ||
decrypted == Guid.Empty` guard returning a clean `NotFound`, never a throw.** Spot-verified this
session directly in `UpdateStaffAssignmentCommandHandler.cs:35-41`, `UpdateCertificationCommandHandler.cs:35-41`,
`UpdateEmploymentRecordCommandHandler.cs:35-41`, `UpdateQualificationCommandHandler.cs:35-41`,
`UpdateStaffAvailabilityCommandHandler.cs:35-41`, `UpdateStaffCompetencyCommandHandler.cs:35-41`,
`UpdateStaffMemberCommandHandler.cs:41-47`, `GetStaffMemberByIdQueryHandler.cs:38-44`,
`GetCertificationByIdQueryHandler.cs:38-44`, `DeleteStaffMemberCommandHandler.cs:35-41`,
`DeleteCertificationCommandHandler.cs:35-41` — identical pattern in every one, and a repo-wide
grep for `_idEncryption.Decrypt\(` (throwing overload) inside `Hrms.Application` returned zero
matches. Environment note (WDAC test-execution block) from the prior session is unchanged and not
re-tested this session; compile-level correctness is re-confirmed by direct source read, not by
test execution.

---

## 1. Domain Layer

Files read in full: all 7 entities (`StaffMember.cs`, `EmploymentRecord.cs`, `StaffAssignment.cs`,
`StaffAvailability.cs`, `StaffCompetency.cs`, `Certification.cs`, `Qualification.cs`), all 7
repository interfaces (`I*Repository.cs`), all 7 search specifications (`*SearchSpec.cs`), plus
shared `Core.Domain/Abstractions/ITenantAwareEntity.cs`, `Core.Domain/Primitives/Entity.cs`,
`AuditableEntity.cs`.

- **VERIFIED — Tenant awareness.** All 7 entities are `AuditableEntity<Guid>, ITenantAwareEntity`
  with `public Guid? TenantId { get; set; }` (`StaffMember.cs:10-12`, and identically at line 12 in
  each of the other 6 files). Null = allowed by the shared tenant-filter convention (see §3);
  see §2's priority finding and §6 for the consequences of this being nullable in a module that
  does not otherwise document any "global StaffMember" concept (unlike CustomFields, which
  documents `TenantId=null` as an intentional system-row design).
- **VERIFIED — `StaffMember.IdentityUserId` is now `Guid?`, not `string`.** `StaffMember.cs:21`:
  `public Guid? IdentityUserId { get; set; }`, with a doc comment (`StaffMember.cs:14-20`)
  correctly describing it as validated tenant-scoped via `IAdminReader`/`IUserReader` (F-18
  fold-in / F-48). This supersedes the prior doc's note that `UpdateStaffMemberCommandHandler`
  had "no FK reassignment (scalar fields only)" — that described the pre-F-48 state; the field is
  now a validated cross-module Guid reference, confirmed correct (see §2).
- **CONFIRMED, re-verified fresh this session — the 6 satellite entities' `StaffMemberId` (and
  `StaffAssignment.OrganizationUnitId`) are still typed `string`, not `Guid`.** Read directly:
  `EmploymentRecord.cs:13`, `StaffAssignment.cs:14-15`, `StaffCompetency.cs:13`,
  `Qualification.cs:14`, `Certification.cs:13`, `StaffAvailability.cs:14` — all `public string
  StaffMemberId { get; set; } = null!;` (or `OrganizationUnitId` for StaffAssignment, same
  shape). **No drift since the prior session's finding — see §2 for the full, independently
  re-derived priority finding.**
- **VERIFIED — Soft-delete pattern.** Same shared mechanism as every other audited module:
  `Entity<TId>` carries `IsDeleted`/`IsActive`/`DeletedAt`/`DeletedBy`; none of the 7 entities
  redeclare these. Enforcement centralized in `BaseDbContext.HandleAuditableEntities` (confirmed
  by the Infrastructure pass, §3) — `Repository<T,TId>.Delete()` → `DbSet.Remove()` never issues a
  real SQL `DELETE` for any of the 7 entities.
- **VERIFIED — No invariant enforcement in constructors** (systemic pattern, not Hrms-specific,
  same as every other audited module — entities are plain data classes with public setters, all
  validation lives in Application-layer handlers, or in this module's case, largely does NOT
  exist even there — see §2). Not a Hrms regression, just flagged as inherited from the codebase
  convention.
- **UNRESOLVED (new, minor, documentation-vs-implementation mismatch) — 4 of 7 search spec doc
  comments are stale/copy-pasted and do not describe what the code actually filters on.** Every
  one of the 7 `*SearchSpec.cs` files carries the identical doc-comment sentence "Filters by
  StaffMemberId (case-insensitive contains)" (e.g. `CertificationSearchSpec.cs:9`,
  `QualificationSearchSpec.cs:9`, `EmploymentRecordSearchSpec.cs:9`, `StaffCompetencySearchSpec.cs:9`),
  but the actual `ToExpression()` bodies filter on different fields per entity:
  `StaffAssignmentSearchSpec.cs:18` filters `AssignmentType`; `EmploymentRecordSearchSpec.cs:18`
  filters `EmploymentType`; `CertificationSearchSpec.cs:18` filters `Name`;
  `QualificationSearchSpec.cs:18` filters `Title`; `StaffCompetencySearchSpec.cs:18` filters
  `CompetencyName` (doc comment wrong here too, despite claiming StaffMemberId). Only
  `StaffAvailabilitySearchSpec.cs:18` (`e.StaffMemberId.ToLower().Contains(_search)`) and, by a
  different field, `StaffMemberSearchSpec.cs:17-20` (FirstName/LastName/Email — this one's own
  doc comment is accurate) match their descriptions. **Practical effect: none — the actual filter
  fields chosen (AssignmentType, EmploymentType, Name, Title, CompetencyName) are all reasonable,
  human-searchable choices; this is purely a stale/templated doc-comment issue, not a functional
  defect.** Flagged because the task asked to check spec correctness explicitly and not generalize
  without checking each one.
- **VERIFIED — No cross-module FK/navigation at the Domain layer.** All 7 entity files contain
  only scalar properties; no navigation properties anywhere. (Full EF-level confirmation in §3.)

---

## 2. Application Layer

Files read in full this session: all 7 `Create*CommandHandler.cs`, all 7 `Update*CommandHandler.cs`,
`DeleteStaffMemberCommandHandler.cs`, `DeleteCertificationCommandHandler.cs`,
`GetStaffMemberByIdQueryHandler.cs`, `GetStaffMembersQueryHandler.cs`,
`GetCertificationByIdQueryHandler.cs`, `GetCertificationsQueryHandler.cs`,
`StaffMemberQueries.cs`, `CertificationQueries.cs`, `StaffAssignmentCommands.cs`,
`CreateStaffAssignmentRequest.cs`, `CreateStaffMemberRequest.cs`, `UpdateStaffMemberRequest.cs`,
`IHrmsUnitOfWork.cs`, all 6 satellite `*MappingRule.cs` files, `StaffMemberMappingRule.cs`,
`StaffMemberListResponse.cs`, `StaffMemberResponse.cs`. Remaining Delete/Get handlers and DTOs
confirmed structurally identical via targeted repo-wide grep (see evidence inline below) rather
than individually pasted in full — flagged explicitly, not silently generalized.

### 2.1 PRIORITY FINDING (F-18) — StaffMemberId/OrganizationUnitId unvalidated reassignment — RE-CONFIRMED STILL OPEN, fully re-derived from fresh reads this session, not trusted from the prior doc

**Status: NOT FIXED. Identical to the prior session's characterization — zero drift in either
direction. This is the single highest-priority open finding in this module and the primary
blocker of PASS (see Exit Gate).**

**The defect, precisely:** for all 6 non-root entities (Certification, EmploymentRecord,
Qualification, StaffAssignment, StaffAvailability, StaffCompetency), both the Create and the
Update command handler copy a client-supplied `StaffMemberId` string (and, for StaffAssignment,
`OrganizationUnitId`) directly onto the entity with **zero validation of any kind** — no format
check, no existence check, no tenant-ownership check. Verified end-to-end, fresh this session,
across every layer of the pipeline:

**1) Domain type is `string`, not `Guid` (§1).** `StaffAssignment.cs:14-15`:
```csharp
public string StaffMemberId { get; set; } = null!;
public string OrganizationUnitId { get; set; } = null!;
```
Same shape (minus `OrganizationUnitId`) in the other 5 satellite entities.

**2) DTOs carry the same untyped `string`, with only `[Required]` (non-empty check, not
GUID-shape or existence).** `CreateStaffAssignmentRequest.cs:8-16`:
```csharp
public sealed class CreateStaffAssignmentRequest
{
    [Required]
    public string StaffMemberId { get; set; } = null!;
    [Required]
    public string OrganizationUnitId { get; set; } = null!;
    ...
```
`StaffAssignmentCommands.cs:10-16` (the `CreateStaffAssignmentCommand` record) and lines 25-32
(`UpdateStaffAssignmentCommand`) both declare `StaffMemberId`/`OrganizationUnitId` as plain
`string` parameters, no custom converter, no encrypted-id semantics.

**3) Create handlers: raw passthrough into the entity constructor, zero validation.**
`CreateStaffAssignmentCommandHandler.cs:39-47`:
```csharp
var entity = new StaffAssignment
{
    TenantId = _currentUser.TenantId,
    StaffMemberId = request.StaffMemberId,
    OrganizationUnitId = request.OrganizationUnitId,
    AssignmentType = request.AssignmentType,
    ...
```
Identical shape confirmed by direct read in `CreateCertificationCommandHandler.cs:39-47`,
`CreateEmploymentRecordCommandHandler.cs:39-46`, `CreateQualificationCommandHandler.cs:39-46`,
`CreateStaffAvailabilityCommandHandler.cs:39-47`, `CreateStaffCompetencyCommandHandler.cs:39-45`
— every one assigns `StaffMemberId = request.StaffMemberId` with no decrypt, no `Guid.Parse`, no
existence lookup, immediately before `_repository.AddAsync`. **This confirms the gap exists on
Create, not just Update** — the prior doc's F-18 investigation stated this ("never touch on
Create OR Update") but had not pasted the literal Create-handler code; this session did.

**4) Update handlers: raw reassignment on an already-fetched, real entity — zero existence/tenant
check.** `UpdateStaffAssignmentCommandHandler.cs:44-54`:
```csharp
var entity = await _repository.GetByIdAsync(id, ct);
if (entity == null || entity.IsDeleted) { return Error.NotFound(...); }

entity.StaffMemberId = request.StaffMemberId;
entity.OrganizationUnitId = request.OrganizationUnitId;
entity.AssignmentType = request.AssignmentType;
...
await _unitOfWork.SaveChangesAsync(ct);
```
Identical shape confirmed by direct read in `UpdateCertificationCommandHandler.cs:44-54`,
`UpdateEmploymentRecordCommandHandler.cs:44-53`, `UpdateQualificationCommandHandler.cs:44-53`,
`UpdateStaffAvailabilityCommandHandler.cs:44-54`, `UpdateStaffCompetencyCommandHandler.cs:44-52`
— all 6 unconditionally overwrite `entity.StaffMemberId` (and `.OrganizationUnitId` for
StaffAssignment) with the raw client string, then save. **Contrast with the SAME file's sibling,
`UpdateStaffMemberCommandHandler.cs:65-92`, which correctly decrypts, tenant-scopes, and
validates its own cross-module reference (`IdentityUserId`) via `IAdminReader`/`IUserReader`
before assignment** (lines 76-87) — proving the codebase already has the right pattern
established one file away and simply never applied it to these 6 handlers' `StaffMemberId`/
`OrganizationUnitId` fields.

**5) No validator, no parse, anywhere in the module.** `grep "class.*Validator" Hrms.*` → zero
matches (no FluentValidation validators exist for this module at all).
`grep "Guid\.(Parse|TryParse)" Hrms.*` → zero matches anywhere in `Hrms.Domain`,
`Hrms.Application`, or `Hrms.Infrastructure`. Independently re-run this session, same result as
the prior session.

**6) Read side: passed straight back out, unencrypted, front-to-back.** All 6 satellite mapping
rules pass `entity.StaffMemberId` (and `entity.OrganizationUnitId` for StaffAssignment) straight
through with no `_ids.Encrypt(...)` wrapper — confirmed by direct read of
`StaffAssignmentMappingRule.cs:42-43,54-55`, and grep-confirmed identical at
`StaffCompetencyMappingRule.cs:42,52`, `StaffAvailabilityMappingRule.cs:42,54`,
`QualificationMappingRule.cs:42,53`, `EmploymentRecordMappingRule.cs:42,53`,
`CertificationMappingRule.cs:42,54`. Contrast: the same 6 files' `_ids.Encrypt(entity.Id)` call
for the row's own primary key, two lines above each one.

**7) The canonical Guid identity + a purpose-built cross-module reader for exactly this use case
both already exist, with zero consumers, re-confirmed this session.** `StaffMember.Id` is the
real `Guid` primary key these 6 fields should reference.
`Core.Application/Abstractions/IStaffReader.cs` (`GetByIdAsync(Guid tenantId, Guid staffId, ct)`)
is implemented at `Hrms.Infrastructure/CrossModule/StaffReader.cs` and registered in DI
(`Hrms.Infrastructure/DependencyInjection.cs:58`). Repo-wide grep for `IStaffReader` this session:
5 files matched, of which only 3 are real (interface definition, its one implementation, its DI
registration) — the other 2 hits (`IFacilityResourceProfileReader.cs:26`,
`IAnalyticsRecorder.cs:63`) are doc-comment mentions citing `IStaffReader` as a **naming
precedent** for unrelated readers, not actual consumption. **`IStaffReader` still has zero real
consumers anywhere in the codebase** — independently re-confirmed, not assumed from the prior
doc.

**8) Confirmed (independently, this session) this is a data-integrity gap, not an active P0
access-control bypass.** Repo-wide grep for `StaffMemberId` returned 93 files, but a targeted
grep for any equality/`.Where()` lookup keyed on it (`\.Where\(.*StaffMemberId|StaffMemberId
==|StaffMemberId\.Equals`) returned **zero matches anywhere in the backend**. All 93 plain-string
hits are within the Hrms module itself (controllers, repositories, DTOs, mapping, migrations,
entities) — no other module references `StaffMemberId` at all, despite `StaffAvailability.cs:8`'s
doc comment describing it as "consumed by Scheduling as an operational availability reference"
(that consumer does not exist in current code — the doc comment describes aspirational/future
wiring, not present reality; worth noting as a minor doc-vs-reality gap in its own right). None of
the 7 search specs (§1) filter on `StaffMemberId` except `StaffAvailabilitySearchSpec` (a
free-text contains, not an equality lookup gating access). **Conclusion, matching and
independently re-confirming the prior session's investigation: this field is currently inert,
denormalized data as far as the application layer is concerned — it never gates a read, write, or
authorization decision for a DIFFERENT tenant's data. It fails no P0 bar today, but it is a real,
live data-integrity defect** (any string, including garbage, another tenant's real StaffMember id
in ciphertext-looking-but-wrong form, or literal SQL-looking text, is persisted verbatim with zero
validation) **and remains a precondition for a real defect the moment anything (a future feature,
a reporting join, a Scheduling integration matching the existing doc comment's stated intent)
starts trusting this field for a lookup.**

**Recommended fix scope (unchanged from the prior session's design, re-confirmed still the
correct shape, NOT executed — this is a documentation-only audit):** convert `StaffMemberId`
(and `StaffAssignment.OrganizationUnitId`) from `string` to `Guid`/`Guid?` on all 6 entities (EF
migration on 6 tables across 3 providers, existing-data backfill/cleanup required first since zero
validation ever existed), update the 6 `Create*Request`/`Update*Command` DTOs to the encrypted-id
`string` wire convention, decrypt via `TryDecrypt` + guard in all 12 Create/Update handlers,
validate `StaffMemberId` existence/tenant-ownership via the already-built (currently orphaned)
`IStaffReader`, resolve what module/reader should validate `OrganizationUnitId` (not yet
determined — a `IFacilityResourceProfileReader`-shaped adapter may be the right precedent, but
this was not confirmed this session), update the 6 mapping rules to `_ids.Encrypt(...)` on the way
out, and replace the 6 frontend modules' free-text fields with a `server-select` picker (see §5).
This is a full dedicated work package (schema migration + 12 handler rewrites + 6 mapping updates
+ a new/reused reader + a multi-module frontend change), not a same-session fix.

### 2.2 NEW FINDING (this session) — `StaffMemberListResponse` omits `IsActive`/`CreatedAt`/`ModifiedAt`, causing (a) every StaffMember list row to always display "Inactive" regardless of truth, and (b) silent data corruption of a real staff member's active status on any list-driven edit-save

**Status: NOT previously documented. Independently discovered and fully verified end-to-end this
session, including checking for (and finding none) any mitigating default/fallback at every layer
of the chain. This is a second, independent, high-severity blocker of PASS — see Exit Gate.**

**Root cause.** `StaffMemberListResponse.cs:6-12` (used for the paginated list endpoint only):
```csharp
public sealed record StaffMemberListResponse(
string Id,
string? IdentityUserId,
string FirstName,
string LastName,
string? Email,
string? JobTitle
);
```
— 6 fields. Contrast `StaffMemberResponse.cs:6-16` (the single-entity detail DTO, used only by
`GET /api/v1/staff-members/{id}`, which the list UI never calls per-row — see §5):
```csharp
public sealed record StaffMemberResponse(
string Id, string? IdentityUserId, string FirstName, string LastName,
string? Email, string? JobTitle,
bool IsActive, DateTime CreatedAt, DateTime? ModifiedAt);
```
— 9 fields. `StaffMemberMappingRule.Map` (`StaffMemberMappingRule.cs:38-47`) constructs the list
DTO with exactly the 6-field constructor — `IsActive`/`CreatedAt`/`ModifiedAt` are never included
in the list response at all, confirmed by direct read of the mapping rule's actual `new
StaffMemberListResponse(...)` call.

**Traced through the full frontend chain, no mitigation found at any layer:**
1. `StaffMemberModel.ts:12-22` (`StaffMemberJson`) declares `isActive: boolean` as a required
   field on the shared type used for both list and detail rows — a real type-level lie for list
   rows, whose JSON literally has no `isActive` key.
2. `StaffMemberListView.tsx:51-59` renders a table column reading that field directly:
   ```tsx
   { key: "isActive", ..., render: (value: boolean) => (
       <Badge variant={value ? "active" : "inactive"}>...</Badge>) }
   ```
   Since `value` is `undefined` for every row sourced from the list endpoint, **every single
   StaffMember in the list always displays the "Inactive" badge, regardless of the real
   persisted value** — a defect visible on first page load, no edit action required.
3. `StaffMemberListView.tsx:190-198` (`editInitialValues`) reads the same list-sourced item
   directly into the edit form's initial state: `isActive: item.isActive` (`undefined`).
   Confirmed `openEditModal` (shared `useCrudViewModel.ts:94-97`) does **not** re-fetch fresh
   detail data before opening the edit modal — it just does `setEditingItem(item);
   setIsEditModalOpen(true)` with the row object passed straight through from the list, with zero
   GetById call. There is no mitigating re-fetch anywhere in the shared CRUD infrastructure.
4. `generic-form.tsx:769-783` (shared form renderer, `type === "switch"`) renders:
   `checked={formData[field.name] || false}` — visually shows OFF regardless of the true value,
   and if the operator never manually re-toggles it, `formData.isActive` stays falsy.
5. `StaffMemberRepository.ts:50-52` (`update`) passes the form data straight through to
   `service.update(id, data)` with no field injection or correction of any kind.
6. `UpdateStaffMemberRequest.cs:36`: `public bool IsActive { get; set; }` — plain non-nullable
   `bool`, defaults to `false` if the wire payload omits/falsifies the key.
7. `UpdateStaffMemberCommandHandler.cs:97`: `entity.IsActive = request.IsActive;` — unconditional
   overwrite, no dirty-checking, no "only apply if explicitly changed" logic.

**Net effect, fully confirmed with no gaps in the chain:** (a) the Staff Members list always
visually shows every staff member as Inactive, independent of any edit; (b) if an operator edits
*any* field on a real, active staff member through the list UI (e.g. fixing a typo in job title)
and saves without manually re-toggling the Active switch back on — which they have no reason to
do, since the switch already (incorrectly) showed OFF before they touched anything — the save
silently, permanently flips that real staff member's `IsActive` to `false` in the database. This
is a genuine, live, unmitigated data-corruption bug, distinct from and unrelated to F-18.

**Scope note:** `CreatedAt`/`ModifiedAt` are the same omission but lower stakes — they render as
`undefined`/blank in the list's "Created At" column (display-only, never fed back into an edit
payload, confirmed neither field appears in any `editFields`/`editInitialValues` for this or any
of the other 6 entities) — a cosmetic defect, not a corruption vector. The 6 satellite entities'
own list responses (`StaffAssignmentListResponse.cs` etc.) have the identical
`CreatedAt`/`ModifiedAt` omission (confirmed by the Infrastructure/Frontend passes, see §5) but
none of those 6 entities have an `IsActive`-shaped boolean field at all, so they do not share the
corruption half of this defect — this specific corruption mechanism is StaffMember-only.

### 2.3 NEW FINDING (this session, narrower/conditional) — Update/Delete handlers never re-verify entity tenant ownership beyond the DbContext filter; a "global" (TenantId=null) row, if one exists, is silently mutable/deletable by any tenant

Independently confirmed via direct source read (not assumed): a targeted grep for
`entity\.TenantId|_currentUser\.TenantId|EffectiveTenantId` across all of `Hrms.Application`
shows the **only** two hits against `entity.TenantId` are inside
`UpdateStaffMemberCommandHandler.cs:76,78` — and those check the `IdentityUserId`
cross-module-reference's tenant match, not the `StaffMember` row's own ownership. **No Update or
Delete handler for any of the 7 entities re-checks that the fetched entity actually belongs to the
caller's tenant** (contrast CustomFields' Update/Delete, which explicitly re-check
`entity.TenantId != _currentUser.TenantId` after the filtered fetch — see the CustomFields audit
doc for that precedent).

This matters only because `HrmsDbContext` applies the identical repo-wide tenant filter as every
other module — confirmed by the Infrastructure pass (§3): `TenantId IS NULL OR TenantId ==
CurrentTenantId`. Since all 7 Create handlers set `TenantId = _currentUser.TenantId` (a nullable
`Guid?`, e.g. `CreateStaffAssignmentCommandHandler.cs:41`, and `CreateStaffMemberCommandHandler.cs:48`
defensively computes `_currentUser.TenantId ?? Guid.Empty` for its quota check, confirming the
authors anticipated a null-tenant caller reaching this code), a system-level/no-tenant-context
caller creating any Hrms record produces a `TenantId = null` "global" row. Because the same filter
admits `TenantId IS NULL` rows to *every* tenant's queries — both `GetByIdAsync` and the paginated
`GetPagedAsync` list (confirmed by the Infrastructure pass: no repository bypasses the filter,
`grep "IgnoreQueryFilters"` → zero matches in the whole module) — such a row would appear in
*every* tenant's own Staff Members (or satellite-entity) list, and any tenant holding the relevant
`.update`/`.delete` permission could silently overwrite or soft-delete it.

**Honest severity bound:** this is conditional on a null-tenant row actually existing, which
itself requires a genuinely tenant-less (system/platform-level) caller to successfully reach a
Create endpoint — plausible given the `?? Guid.Empty` defensive pattern already present in this
module's own Create handler, but not confirmed live in this session (would require checking the
shared `[PermissionRequired]` authorization-handler internals, outside this module's scope, to
determine whether a genuinely tenant-less caller can hold `staff-members.create` etc. — not
verified here, flagged as unresolved rather than assumed). Distinct from, and narrower than, F-18.
Recorded for triage, not fixed.

### 2.4 Other Application-layer findings

- **VERIFIED — Commands carry no trusted client-supplied `TenantId`.** Every Create command's
  `TenantId` is always stamped server-side from `_currentUser.TenantId`
  (`CreateStaffAssignmentCommandHandler.cs:41` and identically in all 7 Create handlers) — no
  command record anywhere in `Hrms.Application/Commands/*.cs` declares a `TenantId` parameter.
- **VERIFIED — `_currentUser.TenantId` usage, not `EffectiveTenantId`.** Same equivalence already
  established for CustomFields (`ICurrentUser.TenantId` resolves `ContextTenantId` first, `.
  EffectiveTenantId` is definitionally identical) — Hrms uses `_currentUser.TenantId` exclusively
  (confirmed by grep, §2.3), so this is not a gap, consistent with the established codebase-wide
  finding.
- **VERIFIED — Permission checks present**, enforced at the Host layer (§4), not duplicated in
  handlers — consistent with codebase convention.
- **UNRESOLVED (new, moderate) — Pagination is NOT clamped anywhere in the Application layer.**
  `GetStaffMembersQueryHandler.cs:31-37` passes `request.Page`/`request.PageSize` straight into
  the repository call with no floor/ceiling check; grep for `page < 1|pageSize < 1|Math.Max.*page`
  across all of `Hrms.Application` found nothing. The only defense is the Host controller's
  `pageSize = Math.Min(pageSize, 100)` ceiling (§4) — there is no floor check anywhere
  (`page=0` or negative `pageSize` reach the repository unmodified). See §3 for the Infrastructure
  half of this same gap (repositories also don't clamp) and §6 for the concrete failure mode.
- **VERIFIED — No exception-driven control flow beyond the encrypted-id dimension** (already
  fixed, §0). All other observed failure paths (not-found, quota, cross-module reference
  not-found) return `Result`/`Error` values, not exceptions, in every handler read this session.
- **VERIFIED — `Hrms.Staff.MaxPerTenant` quota check is live and correctly enforced** (not dead
  config): `CreateStaffMemberCommandHandler.cs:48-56`, count-then-insert pattern (same TOCTOU
  class flagged elsewhere in this recovery as a broader ~19-handler pattern, F-50's un-fixed
  half — not re-litigated here, just noted as applicable to this handler too, not yet fixed for
  Hrms specifically).
- **VERIFIED — `StaffMember` create/update `IdentityUserId` cross-module validation is correct.**
  Both `CreateStaffMemberCommandHandler.cs:59-92` and `UpdateStaffMemberCommandHandler.cs:56-92`
  decrypt via `TryDecrypt` with a guard, then try `IAdminReader` then fall back to `IUserReader`,
  fail closed with `NotFound` if neither matches, skip the check only when there's no tenant
  context (system-level, consistent with F-18b's established edge-case handling). This is the
  correct pattern the 6 satellite entities' `StaffMemberId` handling should have and does not
  (§2.1).

---

## 3. Infrastructure Layer

Covered by a dedicated full-file read-only pass across `Hrms.Infrastructure` (DbContext, all 7
entity configurations, all 3 providers' migrations, all 7 repositories, the soft-delete job, all 3
providers (feature/permission/menu), DI registration, module seeder), with every claim below
citing file:line from files actually opened. Cross-checked by me directly against
`Core.Infrastructure/Database/BaseDbContext.cs` (tenant filter mechanism) and the Application-layer
findings above.

- **VERIFIED — Tenant filter applied identically to every other module.**
  `Persistence/HrmsDbContext.cs:38-43` (`OnModelCreating`) calls `ApplyTenantFilters(modelBuilder)`
  after `ApplyConfigurationsFromAssembly`. `Core.Infrastructure/Database/BaseDbContext.cs:277-297`
  reflects over every entity with a `Guid`/`Guid?` `TenantId` property (all 7 Hrms entities
  qualify) and applies the filter built at `BaseDbContext.cs:304-350`:
  `tenantId == null || tenantId == CurrentTenantId`.
- **VERIFIED — No repository bypasses the tenant filter.** `grep "IgnoreQueryFilters|
  IgnoreFilters" Hrms.Infrastructure Hrms.Application Hrms.Domain` → zero matches. All 7
  `GetByIdAsync` calls use the inherited, filtered `Repository.cs:29-32`; all 7 `GetPagedAsync`
  implementations start from the filtered `AsNoTracking()` variant
  (`Core.Infrastructure/Persistence/Repositories/Repository.cs:176-179`), never the
  filter-bypassing `AsNoTrackingIgnoreFilters()` variant that exists on the base class but is
  never called anywhere in this module. (This directly substantiates §2.3's precondition
  analysis: the filter genuinely admits `TenantId IS NULL` rows to every tenant's queries, with
  no repository-level correction.)
- **VERIFIED — Entity configurations (all 7 read in full): `HasKey(Id)` + exactly one
  `HasIndex(TenantId)` each, no unique index, no composite index, no check constraint anywhere in
  the module** (`grep "HasCheckConstraint|IsUnique|AlternateKey"` → zero matches). E.g.
  `Configurations/StaffAssignmentConfiguration.cs:11,14` (Id/TenantId index),
  lines 16-19 (`StaffMemberId`/`OrganizationUnitId` required, **no `.HasMaxLength()`**). All 6
  satellite entities' `StaffMemberId`/`OrganizationUnitId` string columns are genuinely unbounded
  on all 3 providers as a result (`nvarchar(max)` SqlServer / `text` PostgreSQL / `CLOB` Oracle,
  per `Core.Infrastructure/Database/DatabaseConventions.cs:153-168`'s string-conversion rule and
  confirmed against the final migration snapshots).
- **VERIFIED — No cross-module FK/navigation anywhere in the compiled EF model, any provider.**
  `grep "HasOne|HasMany|WithOne|WithMany|HasForeignKey|\.Navigation\("` across
  `Hrms.Infrastructure` → zero matches. All three final `*ModelSnapshot.cs` files (SqlServer,
  PostgreSql, Oracle — each read in full) show, for every one of the 7 entities, only scalar
  `Property<...>` declarations, one `HasKey`, one `HasIndex("TenantId")`, and `ToTable(...)` — no
  `HasOne` block anywhere. **This confirms `StaffMemberId`/`OrganizationUnitId` are genuinely
  plain unvalidated cross-module reference strings, not EF FKs, and confirms this is the intended
  architectural pattern for the boundary itself (correctly avoiding a forbidden cross-module
  EF navigation) — the defect is the total absence of Application-layer validation on top of that
  correct boundary choice (§2.1), not the boundary choice itself.**
- **VERIFIED — Migrations: no unresolved cross-provider naming drift.** SqlServer has 2 migrations
  (`AddHrmsEntities` + `ConvertStaffMemberIdentityUserIdToGuid`); Postgres and Oracle each have a
  3rd (`SnakeCaseNamingConventionCatchup`, dated 2026-08-03). Traced and confirmed this is
  *expected*, not drift: SqlServer's naming convention (`ToPascalCase`) is a no-op on names
  already PascalCase, so its original migration needed no catch-up; Postgres's original migration
  had table names still in PascalCase (columns were already correct snake_case) and Oracle's had
  both table AND column names wrong — each provider's catch-up migration fixes exactly its own
  gap, and all three providers' final `*ModelSnapshot.cs` describe the same 7 entities with the
  same properties/indexes, differing only in naming-convention-appropriate casing and
  provider-native column types. `ConvertStaffMemberIdentityUserIdToGuid` (all 3 providers read in
  full) defensively nulls out any pre-existing non-GUID-parseable `IdentityUserId` data before the
  type-changing `ALTER` on each provider (`TRY_CONVERT` on SqlServer, a regex guard on Postgres, an
  add/populate/drop/rename dance with `HEXTORAW`/byte-reversal on Oracle, matching `RAW(16)`'s
  layout) — Oracle's round-trip byte-reversal could not be empirically verified against a live
  Oracle instance (no such instance in this environment), same unverified-assumption caveat noted
  for the original F-48 fix in the master ledger.
- **VERIFIED — Repository `GetPagedAsync`: whitelisted sortBy, no injection surface.** All 7
  repos use an identical closed `switch` over compile-time-known field names mapped to typed
  lambdas (e.g. `Persistence/Repositories/StaffMemberRepository.cs:40-47`), never string
  interpolation into SQL/LINQ. This independently re-confirms F-85's backend fix is structurally
  sound across all 7 entities, not just spot-checked.
- **UNRESOLVED (new, moderate — corroborates §2.4) — none of the 7 repositories clamp `page`/
  `pageSize` before `Skip`/`Take`.** Contrast the established `CustomFieldRepository.cs:32-33`
  baseline (`if (page < 1) page = 1; if (pageSize < 1) pageSize = 1;`), which none of the 7 Hrms
  repos replicate — confirmed by reading all 7 `GetPagedAsync` method bodies in full
  (`StaffMemberRepository.cs:19-55`, `StaffAssignmentRepository.cs:19-56`,
  `StaffAvailabilityRepository.cs:19-54`, `StaffCompetencyRepository.cs:19-54`,
  `QualificationRepository.cs:19-55`, `CertificationRepository.cs:19-56`,
  `EmploymentRecordRepository.cs:19-55` — every one goes straight from the method signature to
  `Skip((page - 1) * pageSize).Take(pageSize)` with no floor check). Combined with §2.4's
  confirmation that the Application layer doesn't clamp either, and the Host layer's confirmed
  `Math.Min(pageSize, 100)` ceiling-only clamp (§4) — **`page=0` (or negative) reaching any of
  these 7 `GET .../{resource}?page=0` endpoints produces a negative `Skip()` offset, which LINQ-to-
  SQL translation will reject at the database layer on all 3 providers**, the same failure mode
  the `CustomFieldRepository.cs` comment explicitly documents ("would surface as a 500"). Not
  reproduced live this session (no running instance) — recommended follow-up: `GET
  /api/v1/staff-members?page=0` against a live instance, expect and confirm 500.
- **VERIFIED — `Delete()` → soft-delete conversion, same shared mechanism as every other
  module.** No repository overrides `Delete`; all inherit `Repository.cs:157-160`
  (`DbSet.Remove(entity)`); `HrmsDbContext` doesn't override `SaveChanges(Async)`, so
  `BaseDbContext.HandleAuditableEntities` (`BaseDbContext.cs:393-431`) performs the
  `EntityState.Deleted`→`Modified` + `IsDeleted`/`DeletedAt`/`DeletedBy` stamping, identical to
  CustomFields.
- **VERIFIED — No duplicate-key existence-check method anywhere** (Domain interfaces confirmed
  clean in §1; concrete repository implementations confirmed to add nothing beyond
  constructor + `GetPagedAsync` — no hidden helper). Not applicable as a defect since none of these
  7 entities have a uniqueness contract to protect (§1) — noted for completeness per the audit
  rubric, not a gap.
- **VERIFIED — Soft-delete cleanup job covers all 7 entities automatically.**
  `BackgroundJobs/HrmsSoftDeleteCleanupJob.cs:20-30` (`: SoftDeleteCleanupJob<HrmsDbContext>`,
  only override is `JobId`) — coverage is reflection-based over
  `Context.Model.GetEntityTypes()` filtered to `ISoftDeletable`
  (`Core.Infrastructure/BackgroundJobs/SoftDeleteCleanupJob.cs:177-186`), and all 7 entities
  satisfy that transitively via `AuditableEntity<Guid>` → `Entity<TId>`. Registered as
  `IAutoRegisteredJob` (`DependencyInjection.cs:67-70`). Default retention: 30 days, 1000/batch,
  daily cron — shared defaults, not overridden. The job's own `.IgnoreQueryFilters()` call
  (`SoftDeleteCleanupJob.cs:160-169`) is a separate, deliberate, documented bypass (the job runs
  with no `ICurrentUser`) — not a stray repository-level bypass, correctly distinguished from the
  §2.3/§3 tenant-filter question above.
- **VERIFIED — Providers wired and self-consistent, 28/28 permission parity, zero mismatch.**
  `Providers/HrmsPermissionProvider.cs` (322 lines, read in full) emits exactly 28 permissions —
  7 resources (`staff-members`, `employment-records`, `staff-assignments`, `staff-competencies`,
  `qualifications`, `certifications`, `staff-availabilities`) × 4 actions each
  (`view`/`create`/`update`/`delete`) — matching the 28 controller `[PermissionRequired]` strings
  confirmed in §4 1:1, zero extra/missing on either side.
  `Providers/HrmsMenuProvider.cs` (121 lines): workspace key `"hrms"`,
  `FeatureFlag: "Hrms.Access"`, 7 menu items whose `Resource` values match the permission
  provider's 7 resource keys exactly. `Providers/HrmsFeatureProvider.cs` (24 lines): 3 features —
  `Hrms.Access` (default `"false"`, gates menu/workspace visibility only, referenced exactly once
  outside its own definition),
  `Hrms.Enabled` (default `"false"`, referenced 21 times — every Create/Update/Delete command's
  `IRequireFeature.RequiredFeatureName`, confirming only mutations are feature-gated, not reads —
  `grep "IRequireFeature" Hrms.Application/Queries/*.cs` → zero matches), `Hrms.Staff.MaxPerTenant`
  (default `"0"`, live-enforced at `CreateStaffMemberCommandHandler.cs:49`, not dead config).
- **VERIFIED — DI registration complete.** `DependencyInjection.cs:32-86`: multi-provider
  DbContext, `IHrmsUnitOfWork`, all 7 repositories, `IStaffReader → StaffReader` (with an explicit
  "mandatory, no permissive no-op default" comment), the soft-delete job, module
  registration/seeder/providers — all present and correctly registered.
- **VERIFIED — `StaffReader` implementation is itself correct and complete**, matching
  `IStaffReader`'s enumeration-safety contract exactly (`CrossModule/StaffReader.cs:25-38`:
  fetches via the tenant-filtered repository, then explicitly re-checks
  `staff is null || staff.TenantId != tenantId`, returning the identical `NotFound` for both
  branches) — this is a correctly-built, ready-to-use adapter sitting completely unused (§2.1).
- **VERIFIED — `HrmsModuleSeeder.cs`**: `Order => 100` (runs after Identity/Entitlements), does
  exactly one thing — `Database.MigrateAsync` — no permission/feature/menu/data seeding logic of
  its own (that happens centrally via the DI-registered provider singletons).

---

## 4. Host Layer

All 7 controllers under `Host/API/Controllers/Hrms/` — 3 read in full
(`StaffMembersController.cs`, `StaffAssignmentsController.cs`, `CertificationsController.cs`),
all 7 grep-confirmed structurally identical for authorization/pagination-cap consistency (see
evidence below). Confirmed via `Bash find`: **exactly these 7 controller files exist, no bare
`HrmsController`** — matches and re-confirms the master ledger's `HRMS_ENDPOINTS` dead-scaffolding
note (also independently confirmed removed from the frontend, §5).

- **VERIFIED — `[Authorize]` + `[EnableRateLimiting("per-user")]` at class level, on all 7
  controllers.** Confirmed by direct read (3 files) and grep across all 7:
  `StaffMembersController.cs:22-23`, `EmploymentRecordsController.cs:22-23`,
  `StaffCompetenciesController.cs:22-23`, `CertificationsController.cs:22-23`,
  `StaffAvailabilitiesController.cs:22-23`, `StaffAssignmentsController.cs:22-23`,
  `QualificationsController.cs:22-23`.
- **VERIFIED — every one of the 35 actions (7 controllers × 5 actions: GetAll/GetById/Create/
  Update/Delete) carries an explicit `[PermissionRequired("{resource}.{action}")]`.** Grep across
  all 7 files confirms 28 distinct permission strings appear (GetAll and GetById share the same
  `.view` permission per controller, hence 28, not 35), exactly matching the permission provider's
  28 (§3) and the frontend's 28 (§5) with zero mismatch on either side.
- **VERIFIED — Server-side `pageSize` cap, all 7 `GetAll` actions.** Every one contains the
  identical `// P5.3: Cap pageSize to prevent abuse` / `pageSize = Math.Min(pageSize, 100);`
  (confirmed at `StaffMembersController.cs:47-48` and grep-confirmed identical at all 6 remaining
  controllers). **No corresponding floor check on `page` or `pageSize` anywhere at this layer
  either** — confirms §2.4/§3's pagination-clamp gap is unmitigated end-to-end, not just an
  Application/Infrastructure-layer omission.
- **VERIFIED — `sortBy`/`sortDirection` query params wired through on all 7 `GetAll` actions**,
  re-confirming F-85's backend fix at the Host layer too (`StaffMembersController.cs:38-51`
  accepts both params and forwards them into the query record unchanged).
- **VERIFIED — Error-type mapping is consistent and reasonable across all 7 controllers.**
  Create/Update: `ErrorType.Conflict → 409`, `ErrorType.NotFound → 404` (Update only), everything
  else (including `Error.Validation`, e.g. the quota-exceeded case) → `400 BadRequest` — this is
  actually correct for the one non-NotFound/Conflict error type these handlers ever produce
  (`Error.Validation`), unlike CustomFields' equivalent minor finding (no `Forbidden`-shaped error
  is ever returned by any Hrms handler read this session, so the "defaults to 400 instead of 403"
  pattern present in the shared convention has no live consequence here — flagged as a
  theoretical/inherited pattern only, not an active gap for this module).
- **VERIFIED — Delete actions return `NoContent()`/`NotFound()` cleanly, no exception leakage** —
  same encrypted-id-guard pattern as Get/Update (§0), confirmed on `StaffMembersController.cs:141-149`
  and grep-confirmed identical shape on all 7.
- **No race-condition/TOCTOU concerns specific to the Host layer beyond the count-then-insert
  quota check already noted in §2.4** (Application-layer concern, not Host-layer).

---

## 5. Frontend

Full-coverage pass (not sampled) across all 7 sub-entities under `SCRIPE-Frontend/src/modules/
hrms/hrms/`: every entity, model, mapper, repository, service, endpoint-config, `I*Repository`/
`I*Service`, viewmodel, list view, and locale file (en/ar/index) — 91 files — plus shared
infrastructure (`useCrudViewModel.ts`, `generic-crud-view.tsx`, `generic-form.tsx`,
`use-module-locales.ts`, `i18n-provider.tsx`, `module-registry.ts`, `permission-constants.ts`) and
all 8 route pages. The highest-severity claims below (5.1, 5.2, 5.3) were independently
re-verified by me directly against the source after the initial pass, not taken on trust — file:
line citations for those three reflect my own direct reads.

### 5.1 NEW FINDING (this session) — Frontend half of §2.2's StaffMember data-corruption bug, independently re-verified

Confirmed directly, chain complete, no gaps: `StaffMemberListView.tsx:51-59` (list column reads
`item.isActive`, always `undefined`/falsy from a list-sourced row → always renders "Inactive"),
`:190-198` (`editInitialValues` reads the same `item.isActive` into the edit form with no
re-fetch), `StaffMemberModel.ts:12-22` (`StaffMemberJson.isActive: boolean` incorrectly declared
required on the shared list+detail type), `useCrudViewModel.ts:94-97` (`openEditModal` — no
GetById re-fetch before opening the edit modal, confirmed by direct read), `generic-form.tsx:778`
(`checked={formData[field.name] || false}` — switch defaults OFF), `StaffMemberRepository.ts:50-52`
(`update()` — no correction/defaulting applied to outgoing data). See §2.2 for the backend half
and the full combined severity statement.

### 5.2 NEW FINDING (this session, HIGH severity) — Locale module-key collision: all 7 HRMS list views register their translations under the identical shared key `"hrms"`, so only the first-visited entity's labels load per session

Independently re-verified via direct grep and source read (not taken on trust from the discovery
pass). `useModuleLocales(loader, moduleKey)` (`core/hooks/use-module-locales.ts:30-68`) is
documented (its own doc comment, lines 17-27) to expect a **unique** dedup key per module (example
given: `"system.tenants"`), and its guard at line 44 (`if (isLoaded) return;`) means: once
`moduleKey` has been marked loaded once in a session, `loader()` — which would `import()` that
specific caller's own locale folder — **never runs again for that key**, for the lifetime of the
`I18nProvider` (mounted once at `app/layout.tsx`, persists across all client-side navigation).

Confirmed by direct grep across the whole Hrms frontend module — **all 7** `*ListView.tsx` files
call this hook with the literal string `"hrms"` as `moduleKey`, while each one's `loader` resolves
a *different* relative path (each file lives in its own entity's subfolder, so
`import("../../../locales")` resolves to that entity's own locale folder, not a shared one):
```
employment-record/.../EmploymentRecordListView.tsx:22:  useModuleLocales(() => import("../../../locales"), "hrms");
certification/.../CertificationListView.tsx:21:          useModuleLocales(() => import("../../../locales"), "hrms");
qualification/.../QualificationListView.tsx:21:          useModuleLocales(() => import("../../../locales"), "hrms");
staff-member/.../StaffMemberListView.tsx:22:             useModuleLocales(() => import("../../../locales"), "hrms");
staff-assignment/.../StaffAssignmentListView.tsx:22:     useModuleLocales(() => import("../../../locales"), "hrms");
staff-competency/.../StaffCompetencyListView.tsx:22:     useModuleLocales(() => import("../../../locales"), "hrms");
staff-availability/.../StaffAvailabilityListView.tsx:33: useModuleLocales(() => import("../../../locales"), "hrms");
```
Confirmed `core/locales/module-registry.ts` (the eager, zero-flash registry that ~30 other modules
register into as a safety net, per `i18n-provider.tsx:73-74`'s own comment that lazy-loading is
"a harmless no-op since translations are already in the registry") has **zero references to
`hrms`/`Hrms`** — grep returned no matches. HRMS has no eager-registration safety net.

**Net effect, confirmed via code tracing (not live-reproduced this session — recommended
follow-up: in a fresh session, navigate to `/hrms/staff-members` then client-side-navigate, not
hard-reload, to `/hrms/certifications`, and confirm labels render as raw dot-path keys):**
whichever HRMS entity page a user visits *first* in a browser session "claims" the shared `"hrms"`
key. Every other HRMS entity page visited afterward via client-side navigation (without a full
page reload) skips its own `import()` entirely, and every `t("entityName.*")` call on that page
falls through to `reportMissingKey` (`i18n-provider.tsx:59-66`), which returns the bare
dot-path key **in all environments, not just development** — titles, column headers, field
labels, and placeholders would render as literal strings like `"staffAssignment.fields.
staffMemberId"` instead of real text. This is session/navigation-order-dependent, which is
precisely why it is easy to miss in ad hoc manual testing (a fresh hard-reload landing directly on
any single HRMS page always looks correct in isolation). **This affects 6 of the 7 entities in any
given session** (whichever one loads first is fine; the other 6 are broken until a hard reload).

### 5.3 NEW FINDING (this session, moderate) — Row-level Edit/Delete buttons are not permission-gated in any of the 7 list views (Create and the whole-view gate are correctly gated)

Independently re-verified directly against `generic-crud-view.tsx:675-682`:
```tsx
if (action.requiredPermission && !hasPermission(action.requiredPermission)) { ...hide }
const isDeleteAction = action.isDelete || action.onClick === handleDelete;
if (isDeleteAction && !effectivePermissions.canDelete) { ...hide }
if (action.isEdit && !effectivePermissions.canUpdate) { ...hide }
```
An action is only gated by `canDelete` if it explicitly sets `isDelete: true` OR its `onClick` is
*referentially identical* to `GenericCrudView`'s own internal `handleDelete`. An action is only
gated by `canUpdate` if it explicitly sets `isEdit: true`. Confirmed directly in
`StaffMemberListView.tsx:201-215` (`getActions`): neither the Edit action nor the Delete action
sets `isEdit`, `isDelete`, or `requiredPermission` — the Delete action's `onClick: (item) =>
handleDeleteFn?.(item)` is a **new closure**, not `=== handleDelete`, so the referential-equality
fallback doesn't fire either. The same unguarded `getActions` shape (a wrapped closure, no
`isEdit`/`isDelete`/`requiredPermission`) recurs in all 7 entities' list views per the discovery
pass (`StaffAssignmentListView.tsx:158-173`, and identically in the other 5).

**Net effect:** a user holding only `{resource}.view` (no `.update`/`.delete`) still sees and can
click Edit/Delete row actions on every one of the 7 HRMS list views. **This is a UI/UX correctness
gap, not a security bypass** — independently confirmed the backend still enforces the real
authorization boundary: every Update/Delete Host action carries its own
`[PermissionRequired("{resource}.update"/"{resource}.delete")]` (§4), so a view-only user who
clicks Edit, changes a field, and hits Save would receive a `403`-mapped rejection from the
server. Still a real, confirmed defect (bad UX, inconsistent with the rest of the CRUD framework's
own gating contract) worth fixing, just correctly bounded as non-security.

### 5.4 Other Frontend findings (from the full-coverage pass, spot-verified where noted)

- **VERIFIED (spot-checked directly for StaffMember, pattern confirmed for the other 6 via the
  discovery pass's per-file citations) — loading/empty/error states distinct**, via the shared
  `GenericCrudView` (`generic-crud-view.tsx:818-824` loading/error, `:958` empty state) — same
  mechanism already verified correct for CustomFields, inherited unchanged here.
- **VERIFIED — Edit/Delete are reachable (unlike the CustomFields F-23 defect)** — `getActions`
  and `deleteService` are wired in all 7 list views (`StaffMemberListView.tsx:200,215`,
  and confirmed present in all 6 satellite views by the discovery pass) — the gap here is
  permission-*gating* of already-reachable actions (§5.3), not reachability itself.
- **VERIFIED — All 6 satellite entities still present `staffMemberId` (and `organizationUnitId`
  for StaffAssignment) as plain `type: "text"` free-entry fields**, both create and edit, no
  picker — matches F-18's still-open backend status (§2.1) exactly; the frontend has not attempted
  to work around the backend gap with, say, a fabricated client-side picker.
- **VERIFIED — StaffMember's "Linked User Account" (`identityUserId`) is correctly a Badge
  (Linked/Not-linked) column plus a `server-select` picker on create/edit**, matching F-86 as
  claimed by the task brief. Directly confirmed at `StaffMemberListView.tsx:60-74` (column) and
  `:82-100`/`:136-148` (create/edit fields) — this is genuinely fixed, not just documented as
  fixed.
- **VERIFIED — the StaffMember's own `id` is still never surfaced anywhere in the UI** — not in
  the list columns, and `editFields` still declares `{ name: "id", type: "hidden" }`
  (`StaffMemberListView.tsx:135`). No detail/view route exists for any HRMS entity (flat list +
  modal only, confirmed via the route inventory below). **This is unchanged from the prior
  session's finding** — there remains no legitimate in-app way for an operator to discover a
  correct `StaffMemberId` to type into the 6 satellite modules' free-text fields, reinforcing
  §2.1's "genuinely uncompletable via product UI without external knowledge" characterization.
- **VERIFIED — Server-side sort is real, not client-side-only, for all 7 entities.**
  `generic-table.tsx:335-349`'s `handleSort` calls the passed `onSortChange` (server mode) rather
  than a client-side re-order; all 7 list views wire `customTableProps.onSortChange:
  vm.handleSortChange` (e.g. `StaffMemberListView.tsx:220-224`), which flows through
  `useCrudViewModel.ts:88-92` into the query params and therefore into the actual API request —
  re-confirms F-85's frontend half across all 7 entities, not just StaffMember.
- **VERIFIED — All 7 viewmodels route through the shared `useCrudViewModel` hook** and each
  `getAll` wrapper explicitly forwards `sortBy`/`sortDirection` — F-85 is a shared-hook fix all 7
  entities inherit, confirmed per-entity rather than assumed from the shared-hook read alone.
- **VERIFIED — Pagination field naming is correct (`pageNumber`, not stale `page`) for all 7
  entities.** Every one of the 7 `*ListResponseJson` interfaces declares `pageNumber: number`
  and every one of the 7 services reads `response.pageNumber` — the F-21/F-22 systemic bug class
  does **not** recur in HRMS.
- **UNRESOLVED (new, minor) — Certification/Qualification endpoint path casing drift, confirmed
  harmless.** `certification.endpoints.ts`/`qualification.endpoints.ts` build URLs against
  `Certifications`/`Qualifications` (PascalCase) while the other 5 entities correctly use
  kebab-case. Verified this doesn't actually break requests: a global
  `SlugifyParameterTransformer` (`Host/API/Extensions/SlugifyParameterTransformer.cs:16-27`,
  registered in `ServiceExtensions.cs:50-51`) rewrites the `[controller]` route token to
  kebab-case for every attribute-routed controller, and ASP.NET Core's route matching is
  case-insensitive by default — so `Certifications`/`Qualifications` still resolve to the correct
  controller. Real drift from the established convention, cosmetic only, worth normalizing
  alongside any future touch of these two files.
- **UNRESOLVED (new, minor-moderate) — Nullability mismatches between backend-nullable fields and
  frontend-required types, 5 of 7 entities.** StaffMember (`Email`/`JobTitle`/`IdentityUserId`),
  StaffAssignment (`ValidTo`), Certification (`Issuer`/`ExpiresOn`), Qualification
  (`Institution`/`AwardedOn`), EmploymentRecord (`EndDate`) all declare backend-`nullable` fields
  as non-optional in the frontend `*Json`/`*Model`/entity types. Practical impact is muted today —
  every date-render call site checked uses a truthy guard (`value ? new Date(value)... : "-"`), so
  a real `null` renders as `"-"` rather than crashing — but the type contract is still a lie, and
  whether `editInitialValues` passing a raw `null` into a `type: "date"` field breaks the date
  input component was not verified. StaffAvailability and StaffCompetency have no nullable backend
  fields, so they're unaffected.
- **VERIFIED — `HRMS_ENDPOINTS` dead scaffolding is fully removed, not merely unused.** The master
  ledger's note (bare `api/v1/hrms`, no matching controller) is now stale in the direction of
  "already cleaned up" — `grep -r "HRMS_ENDPOINTS"` and `grep -r "api/v1/hrms"` across all of
  `SCRIPE-Frontend/src` both return zero matches; no `hrms.endpoints.ts`/`hrms*.endpoints.ts` file
  exists. Only the 7 entity-specific endpoint files remain, all correctly pointed at the 7 real
  controllers (§4).
- **VERIFIED — Permission constants: all 28 defined, view/create correctly enforced.**
  `permission-constants.ts:12-54` defines exactly the 28 expected strings, matching the backend
  1:1 (§3, §4). `GenericCrudView` genuinely reads and enforces `canView` (whole-view gate) and
  `canCreate` (Add button) — not merely defined-but-unused. `canUpdate`/`canDelete` are correctly
  *computed* but, per §5.3, never actually applied to row-level actions.
- **VERIFIED — Locale content itself is complete** (distinct from the loading-mechanism defect in
  §5.2): all 7 entities have both `.en.ts` and `.ar.ts` with matching key structures, spot-checked
  field-for-field with no missing counterpart in either direction.
- **UNRESOLVED (minor, harmless) — ~42 dead locale strings.** Each of the 7 entities' locale files
  defines `addNew`/`editTitle`/`deleteTitle`/`deleteConfirm`/`noItems`/`searchPlaceholder` at the
  top level, but a targeted grep for these keys' usage anywhere in `src` returned zero matches —
  the actual UI pulls the equivalent shared strings (`common.edit`, `common.delete`,
  `common.noData`, etc.) from core locales instead. Dead but harmless, consistent with a
  templated/generated-scaffolding origin for this module.
- **VERIFIED — All 7 entity pages (+ the module landing redirect) wrapped in
  `ModuleErrorBoundary`**, consistent with the app-wide pattern (124 files use it elsewhere):
  `staff-members/page.tsx:17`, and identically for the other 6 entity routes;
  `hrms/page.tsx:1-5` is a bare `redirect("/hrms/staff-members")`, correctly needing no boundary
  of its own since it never renders.

---

## 6. Non-existent / foreign-tenant id handling

Checked for every id-scoped endpoint across all 7 entities, per the task's explicit request not to
assume behavior generalizes without checking:

- **VERIFIED — Genuinely non-existent id and a foreign-tenant-private id collapse to the identical
  `NotFound` response, all 7 entities, all 3 of Get/Update/Delete.** All 21 handlers follow the
  identical shape: `_repository.GetByIdAsync(id, ct)` (itself scoped by the DbContext's tenant
  filter, §3) returns `null` for both "doesn't exist" and "belongs to another tenant with a
  non-null TenantId" — both produce the identical `Error.NotFound(ErrorCodes.NotFound, ...)`.
  Directly confirmed on `GetStaffMemberByIdQueryHandler.cs:47-51`,
  `GetCertificationByIdQueryHandler.cs:47-51`, and all 7 Update handlers' identical
  `entity == null || entity.IsDeleted` branch read in full (§2). **No existence leakage for the
  standard cross-tenant case** — a caller cannot distinguish "not found" from "exists, but not
  yours" via response shape, status code, or message.
- **UNRESOLVED (conditional — see §2.3) — the "global row" (`TenantId == null`) case is NOT
  symmetrically handled the way CustomFields handles it.** Unlike CustomFields' Update/Delete
  (which explicitly re-check `entity.TenantId != _currentUser.TenantId` after the filtered fetch,
  specifically to stop an ordinary tenant admin from mutating a global/system row), **no Hrms
  Update or Delete handler, for any of the 7 entities, performs this re-check.** If a null-tenant
  row exists for any Hrms entity (§2.3 discusses the precondition), it is filtered-in exactly like
  a legitimately-owned row to every tenant's `GetByIdAsync`/`GetPagedAsync` calls, and nothing
  stops a normal tenant admin holding the ordinary `.update`/`.delete` permission from silently
  overwriting or soft-deleting it. This is a distinct case from "foreign-tenant private row" (which
  IS handled correctly, per above) — recorded as its own conditional finding in §2.3, cross-
  referenced here per the task's explicit "trace for every id-scoped endpoint" instruction.
- **VERIFIED — Malformed/garbage id (not a valid encrypted payload) is handled gracefully, all 7
  entities, all 3 of Get/Update/Delete** — this is the encrypted-id dimension, fully closed (§0):
  `TryDecrypt` + explicit `null`/`Guid.Empty` guard, clean `NotFound`, never an uncaught
  `CryptographicException`/`FormatException` reaching `GlobalExceptionMiddleware`'s generic-500
  fallback (the exact mechanism that was the CustomFields canary's primary defect — Hrms does not
  share it, confirmed independently this session, not just carried forward from the prior audit).
- **UNRESOLVED (cross-referenced from §2.1/§3) — a syntactically-valid-but-semantically-wrong
  `StaffMemberId`/`OrganizationUnitId` (a real Guid-shaped or arbitrary string that doesn't
  identify any real StaffMember/OrganizationUnit, or identifies one belonging to a different
  tenant) is accepted silently on Create and Update, for all 6 satellite entities** — this is F-18
  itself, the module's primary open finding, restated here specifically to satisfy this
  dimension's "for every id-scoped endpoint" framing: `StaffMemberId` IS an id-scoped input (a
  reference to another entity by id) on 12 endpoints (6 entities × Create+Update), and it receives
  zero of the existence/tenant checks this section otherwise confirms are correctly applied to the
  entity's own `{id}` route parameter.
- **UNRESOLVED (cross-referenced from §2.4/§3/§4) — `page=0`/negative `pageSize` on any of the 7
  list endpoints is not validated at any layer** (Host ceiling-only, Application passthrough,
  Infrastructure passthrough) and is expected to produce an unhandled exception surfacing as a
  generic 500, not a 400 — not reproduced live this session, recommended as a follow-up smoke
  test.

---

## 7. F-49 — Flat RBAC granularity (recorded precisely, not resolved — product/architecture
question, per the task's explicit instruction not to attempt this myself)

**Re-confirmed accurate, unchanged.** All 28 Hrms permissions (§3, §4) are flat, resource-wide
grants — `{resource}.view` and its siblings have no self/manager/hierarchy tier. A tenant granting
`staff-members.view` to any role gets that role every employee's full record, tenant-wide, with no
narrower option (e.g. "view only your own direct reports," "view only your own record"). Verified
this session that **Hrms currently has zero compensation/salary/financial-PII fields on any of the
7 entities** (§1 — full entity field lists read directly: StaffMember has
FirstName/LastName/Email/JobTitle/IsActive/IdentityUserId; EmploymentRecord has
EmploymentType/StartDate/EndDate; none of the other 5 have anything salary-adjacent either), so
**no financial PII is exposed by this gap today** — but the gap is structural (inherited from the
project-wide permission-provider convention, not a Hrms-specific bug) and any future
compensation/salary field added to any of these 7 entities would inherit this same all-or-nothing
gate by default. This is an RBAC-granularity architecture question requiring a product decision
(what tiers should exist, and for which resources), not a fixable line of code — documented here
precisely per the task's instruction, not resolved.

---

## Exit Gate

**NOT YET PASS.**

Tenant isolation for the standard "foreign tenant, private row" case is solid (§6) — no existence
leakage, no cross-tenant read of another tenant's owned data was found. The encrypted-id dimension
is fully closed (§0). Server-side sort (F-85) and the StaffMember Linked-User-Account picker
(F-86) are both re-confirmed genuinely fixed and correct across all 7 entities (§5), not just
documented as fixed. However, the following block PASS, ordered by how the task's brief prioritizes
them (StaffMemberId/OrganizationUnitId first, regardless of independently-assessed severity
ranking):

1. **[PRIORITY, per task brief] F-18 — `StaffMemberId`/`OrganizationUnitId` unvalidated
   reassignment, all 6 satellite entities, both Create and Update.** Re-confirmed fully open, zero
   drift since the prior session, via fresh direct reads of every Create handler, every Update
   handler, every DTO, and every mapping rule this session (not trusted from the prior doc). A
   client can write an arbitrary, unvalidated string — garbage, a foreign tenant's real id, or
   anything else — into 6 entity types' cross-entity reference fields with zero format, existence,
   or tenant-ownership checking, on both Create and Update. Confirmed not an active P0 (nothing
   ever dereferences these fields for a lookup/join/authorization decision, independently
   re-verified this session via a targeted repo-wide grep), but a real, live data-integrity defect
   and the precondition for a real one the moment anything starts trusting the field. See §2.1
   for the complete, independently re-derived evidence chain and the unchanged recommended fix
   scope (full work package: 6-table EF migration + 12 handler rewrites + 6 mapping updates + a
   cross-module reader decision for `OrganizationUnitId` + a frontend picker change — not a
   same-session fix).
2. **[NEW] StaffMember list DTO omits `IsActive` — every StaffMember always displays "Inactive"
   in the list, and any list-driven edit-save silently corrupts a real, active staff member's
   status to `false`.** Independently discovered and fully verified end-to-end this session with
   no mitigation found at any layer (backend DTO → frontend type → list render → edit-modal
   pre-fill → form default → repository → backend handler). See §2.2/§5.1. This is a live data-
   corruption bug distinct from and unrelated to F-18.
3. **[NEW] Locale module-key collision — 6 of 7 HRMS entity list pages render raw translation
   keys instead of real labels, depending on which HRMS page a user visits first in a session.**
   All 7 list views register their locale bundle under the identical shared dedup key `"hrms"`
   with no eager-registration safety net, so only the first-visited entity's own translations ever
   load per session. See §5.2 for the full mechanism and file:line evidence; not live-reproduced
   this session (code-traced only) — recommended follow-up smoke test included there.
4. **[NEW] Pagination is unclamped end-to-end (Host ceiling-only, Application and Infrastructure
   both pass `page`/`pageSize` through unmodified) across all 7 entities' list endpoints** —
   `page=0` or a negative `pageSize` is expected to produce an unhandled exception / generic 500
   rather than a graceful 400, matching a failure mode already documented and fixed for
   CustomFields but not yet applied here. See §2.4/§3/§4. Not live-reproduced this session.
5. **[NEW, lower severity — confirmed non-security] Row-level Edit/Delete buttons are not
   permission-gated in any of the 7 list views** — a view-only user sees and can click Edit/Delete
   on every row of every HRMS entity, though the backend independently and correctly rejects the
   resulting mutation via its own `[PermissionRequired]` enforcement (§4), so this is a UI/UX
   defect, not a security bypass. See §5.3.
6. **[NEW, conditional/narrow] No Update or Delete handler, any of the 7 entities, re-verifies
   entity tenant ownership beyond the DbContext filter** — matters only if a null-tenant ("global")
   row can exist for a Hrms entity (plausible but not confirmed live this session), in which case
   any tenant with ordinary `.update`/`.delete` permission could see it in their own lists and
   silently mutate/delete it. See §2.3/§6. Distinct from and narrower than #1.
7. **Minor/cosmetic, do not block PASS on their own but should be cleaned up alongside the above:**
   4 of 7 search-spec doc comments describe the wrong filtered field (§1); `StaffAvailability`'s
   doc comment claims a cross-module Scheduling consumer that does not exist in current code (§2.1
   item 8); Certification/Qualification endpoint path casing drift, confirmed harmless (§5.4);
   nullability contract mismatches on 5 of 7 entities' frontend types, muted by truthy-guards but
   not fully verified against the date-input component (§5.4); ~42 dead locale strings (§5.4);
   F-49's flat RBAC granularity, correctly recorded as a product/architecture question rather than
   a code fix (§7).

**To reach PASS:** fix #1 (F-18 — the full dedicated work package described in §2.1, not a
same-session patch), #2 (add `IsActive`/`CreatedAt`/`ModifiedAt` to `StaffMemberListResponse` and
its mapping rule — small, contained, high-value fix), #3 (give each of the 7 HRMS list views its
own unique `useModuleLocales` dedup key, e.g. `"hrms.staffMember"`/`"hrms.certification"`/etc.,
matching the hook's own documented convention — small, contained, high-value fix), and #4
(clamp `page`/`pageSize` floors in all 7 repositories, matching the `CustomFieldRepository.cs`
baseline — small, mechanical, low-risk fix). Then address #5 and #6, and re-verify all six with a
live smoke test (malformed StaffMemberId round-trip, StaffMember edit-save-then-reload, cross-page
HRMS navigation without a hard reload, `page=0` request, view-only-role row-action click) rather
than static code tracing alone.
