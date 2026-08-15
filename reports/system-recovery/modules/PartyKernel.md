# PartyKernel Module — Forensic Audit (Stage 3, full 7-dimension pass)

**Scope:** `SCRIPE-Backend/src/Modules/PartyKernel/` (PartyKernel.Domain, PartyKernel.Application,
PartyKernel.Infrastructure), `SCRIPE-Backend/src/Host/API/Controllers/PartyKernel/` (7
controllers), `SCRIPE-Frontend/src/modules/party-kernel/` and
`SCRIPE-Frontend/src/app/(modules)/(workspace-party-kernel)/`.

**Method:** Full read of every Domain entity/interface/spec, every Create/Update/Delete command
handler (21 of 21), every List/GetById query handler (a majority, sampled the rest against an
already-line-cited table), every Infrastructure file (DbContext, all 7 EF configurations, 3
repositories read in full + pattern-consistent with the other 4, all 3 providers, the
cross-module reader, seeder, background job, unit of work), all 7 Host controllers in full, and
the entire frontend module (all 7 sub-entities' service/repository/mapper/model/viewmodel/view,
routing, DI, permission constants, locale wiring). Read-only — no edits made.

**Status: this session closes all 7 dimensions.** The prior partial audit (encrypted-id
classification and the reference-reassignment/F-18b adapter work) is reconfirmed fresh against
current source below, not just trusted — and extended into Domain, the remainder of
Infrastructure, Host, Frontend, and non-existent/foreign-tenant id handling, all previously
unaudited. **One material correction to this module's own working assumptions going in: a full,
dedicated frontend module for PartyKernel exists** (unlike OrganizationCore) — see §5.

---

## 1. Domain Layer

Files read: all 7 entities (`Party.cs`, `ContactPoint.cs`, `MergeCandidate.cs`,
`PartyOrganization.cs`, `PartyPerson.cs`, `PartyRelationship.cs`, `PartyRole.cs`), all 7
repository interfaces, all 7 search specifications, `PartyType.cs` (and the other 4 enums by
listing), plus shared `Core.Domain.Primitives.AuditableEntity`/`Entity<TId>`,
`Core.Domain.Abstractions.ITenantAwareEntity`.

- **VERIFIED — Tenant awareness.** All 7 entities are `AuditableEntity<Guid>, ITenantAwareEntity`
  with `public Guid? TenantId { get; set; }` (`Party.cs:9-11`, and identically in the other 6).
  Null = system/global row, same convention as every other audited module.
- **VERIFIED — Soft-delete pattern.** Same universal `Entity<TId>` (`IsDeleted`/`IsActive`/
  `DeletedAt`/`DeletedBy`) as every other module; enforcement is centralized in
  `BaseDbContext.HandleAuditableEntities()` (`Core.Infrastructure/Database/BaseDbContext.cs:
  393-429`, read directly this session — see §3 for why this matters for cascade behavior).
- **VERIFIED — Explicit enum values.** `PartyType.cs:3-7`: `Person = 0, Organization = 1`. The
  other 4 enums (`PartyRoleType`, `PartyRelationshipType`, `ContactPointType`,
  `MergeCandidateStatus`) follow the same convention by file listing.
- **No uniqueness-contract method anywhere in the module** (no `KeyExistsAsync` equivalent on any
  of the 7 repository interfaces, unlike CustomFields' `ICustomFieldRepository.KeyExistsAsync`).
  Not a defect — the module's only real uniqueness constraint (`PartyOrganization.PartyId`/
  `PartyPerson.PartyId`, one row per Party) is enforced purely at the DB index level (§3); every
  other entity is a legitimate one-to-many against `Party` with no natural key to check.
- **UNRESOLVED (real, narrow, not previously documented) — no invariant enforcement that a
  child entity's `Party.Type` actually matches the child table it belongs to.** Nothing in the
  Domain or Application layer stops a `Type=Person` `Party` from acquiring a `PartyOrganization`
  row (or a `Type=Organization` `Party` from acquiring a `PartyPerson` row), and nothing stops a
  single `Party` from having **both** a `PartyPerson` and a `PartyOrganization` row simultaneously
  — even though `PartyType` (`PartyType.cs:3-7`) models the two as mutually exclusive. Confirmed
  by direct read of `CreatePartyOrganizationCommandHandler.cs:40-46` and
  `CreatePartyPersonCommandHandler.cs:40-46`: both validate only that the referenced `Party`
  exists and isn't deleted — neither reads or checks `party.Type`. The DB-level
  `HasIndex(e => e.PartyId).IsUnique()` on each of the two tables (§3) prevents a *duplicate*
  `PartyOrganization` (or `PartyPerson`) for the same Party, but does not prevent the
  cross-combination.
- **UNRESOLVED (real, narrow) — no self-reference guard on `MergeCandidate`/`PartyRelationship`.**
  `CreateMergeCandidateCommandHandler.cs:40-52` / `UpdateMergeCandidateCommandHandler.cs:36-63`
  never reject `PrimaryPartyId == DuplicatePartyId`; `CreatePartyRelationshipCommandHandler.cs:
  40-52` / `UpdatePartyRelationshipCommandHandler.cs:36-63` never reject
  `SourcePartyId == TargetPartyId`. A party can be recorded as its own merge duplicate or its own
  relationship target. Narrow domain-correctness gap, not a tenant-isolation or security issue.

## 2. Application Layer

Files read in full: all 7 `Commands/*Commands.cs`, all 21 Create/Update/Delete handlers, 2
representative Query handlers read in full (`GetPartyByIdQueryHandler.cs`,
`GetPartiesQueryHandler.cs`) with the rest confirmed structurally identical, all 7 Mapping rules,
all Response/Request DTOs (grepped for the FK-shaped fields specifically), `IAdminReader.cs`/
`IUserReader.cs` (`Core.Application.Abstractions`), `AdminReader.cs`/`UserReader.cs`
(`Identity.Infrastructure/CrossModule/`), `IPartyKernelUnitOfWork.cs`.

### 2a. Encrypted-id handling — RECONFIRMED fresh, `VERIFIED`

The existing partial audit's 21/21 table (all Get/Update/Delete-by-Id handlers converted from
throwing `Decrypt` to `TryDecrypt` with an explicit `null || Guid.Empty` guard) was **not just
trusted this session — re-verified via fresh direct reads** of `UpdatePartyCommandHandler.cs:
41-47`, `UpdateContactPointCommandHandler.cs:38-44`, `UpdateMergeCandidateCommandHandler.cs:
38-44`, `UpdatePartyOrganizationCommandHandler.cs:38-44`, `UpdatePartyPersonCommandHandler.cs:
38-44`, `UpdatePartyRelationshipCommandHandler.cs:38-44`, `UpdatePartyRoleCommandHandler.cs:
38-44`, all 7 Delete handlers (identical pattern), and `GetPartyByIdQueryHandler.cs:38-44` — 15 of
21 files independently re-opened this session, all showing the identical, correct
`TryDecrypt`-plus-guard pattern. No exception-driven control flow found anywhere in this module.

### 2b. FK-reassignment tenant-isolation gap — Update handlers, RECONFIRMED fresh (F-19)

Re-verified by direct read, not trusted from the note: every Update handler with a `PartyId`-shaped
field validates it via `_partyRepository.GetByIdAsync(...)` + `IsDeleted` check, **before**
mutating the tracked entity, failing closed with `Error.NotFound`:

- `UpdateContactPointCommandHandler.cs:53-57` (`PartyId`)
- `UpdateMergeCandidateCommandHandler.cs:53-63` (`PrimaryPartyId`, `DuplicatePartyId`)
- `UpdatePartyOrganizationCommandHandler.cs:53-57` (`PartyId`)
- `UpdatePartyPersonCommandHandler.cs:53-57` (`PartyId`)
- `UpdatePartyRelationshipCommandHandler.cs:53-63` (`SourcePartyId`, `TargetPartyId`)
- `UpdatePartyRoleCommandHandler.cs:53-57` (`PartyId`)

### 2c. FK-reassignment tenant-isolation gap — Create handlers, RECONFIRMED fresh (F-31)

**This directly answers the task's central question: yes, Update handlers were fixed first; Create
handlers had the identical gap and were fixed second, later, in a dedicated pass.** Re-verified by
direct read of all 6 Create handlers with a `PartyId`-shaped field — every one mirrors its Update
sibling exactly, existence+not-deleted check before insert:

- `CreateContactPointCommandHandler.cs:42-46` (`PartyId`)
- `CreateMergeCandidateCommandHandler.cs:42-52` (`PrimaryPartyId`, `DuplicatePartyId`)
- `CreatePartyOrganizationCommandHandler.cs:42-46` (`PartyId`)
- `CreatePartyPersonCommandHandler.cs:42-46` (`PartyId`)
- `CreatePartyRelationshipCommandHandler.cs:42-52` (`SourcePartyId`, `TargetPartyId`)
- `CreatePartyRoleCommandHandler.cs:42-46` (`PartyId`)

**Today, Create and Update are fully symmetric for every `PartyId`-shaped field in this module.**
No Update handler has a gap its Create sibling doesn't (or vice versa) — both sides are closed for
all 6 child entities (8 individual fields), matching the ledger's F-31 count exactly.

### 2d. `IAdminReader`/`IUserReader` cross-module adapter (F-18b) — RECONFIRMED complete and correctly wired

Re-verified end-to-end, not trusted from the note:

- **Interfaces**, `Core.Application.Abstractions/IAdminReader.cs:21-24` and `IUserReader.cs:
  20-23`: identical `Task<Result<{X}Summary>> GetByIdAsync(Guid tenantId, Guid id, ct)` shape,
  matching the pre-existing `IPartyReader` precedent exactly (cross-checked directly against
  `PartyKernel.Infrastructure/CrossModule/PartyReader.cs:16-38`, which this module itself
  exposes for the same purpose to other modules).
- **Implementations**, `Identity.Infrastructure/CrossModule/AdminReader.cs:17-39` and
  `UserReader.cs:16-38`: delegate to `IAdminRepository`/`IUserRepository` (already tenant-filtered
  at the DbContext level), plus an explicit defense-in-depth `admin.TenantId != tenantId` /
  `user.TenantId != tenantId` re-check, collapsing "does not exist" and "exists in a different
  tenant" to the identical `NotFound` outcome (enumeration-safe).
- **DI registration**, `Identity.Infrastructure/DependencyInjection.cs:83-84`:
  `services.AddScoped<IAdminReader, AdminReader>(); services.AddScoped<IUserReader, UserReader>();`
- **Consumers**, both correctly wired: `CreatePartyCommandHandler.cs:62-78` validates
  `LinkedAdminId`/`LinkedUserId` (when provided) against `_currentUser.TenantId`, skipping the
  check only when there's no tenant context (system-level party); `UpdatePartyCommandHandler.cs:
  61-77` validates the same two fields against `entity.TenantId` (the party's own tenant, correct
  — not the caller's, since an Update must not let a caller move a party's admin/user link
  outside the party's own tenant). Both fail closed with `Error.NotFound` on a foreign/nonexistent
  reference.
- **No naming collision.** Both handler files also `using PartyKernel.Application.Abstractions;`
  — confirmed that namespace contains only `IPartyKernelUnitOfWork`
  (`PartyKernel.Application/Abstractions/IPartyKernelUnitOfWork.cs`), so `IAdminReader`/
  `IUserReader` unambiguously resolve to `Core.Application.Abstractions`.
- **Sibling-handler check (explicitly requested by the task): no other PartyKernel handler needs
  this adapter.** Grepped the whole module for `Admin`/`User` cross-references — `LinkedAdminId`/
  `LinkedUserId` exist only on `Party` (`Party.cs:16-17`) and are only ever read/written by
  `CreatePartyCommandHandler`/`UpdatePartyCommandHandler`. No other entity in this module
  references Identity. (The ledger separately records F-48 applying this identical pattern to
  Hrms's `StaffMember.IdentityUserId` — a different module, out of this audit's scope.)

### 2e. NEW — id-opacity / encryption-boundary gap on every FK-shaped field (not previously documented)

**Real, systemic, verified across all 7 entities.** Every FK-shaped reference field in this module
— `Party.LinkedAdminId`/`LinkedUserId`, and every child entity's `PartyId`/`SourcePartyId`/
`TargetPartyId`/`PrimaryPartyId`/`DuplicatePartyId` — is typed as a raw `Guid`/`Guid?` end-to-end,
**never** passed through `IIdEncryptionService`/`SecureIdMapper`, while the entity's own `Id` on
the same line always is:

- Commands: `PartyCommands.cs:13-14,28-29` (`Guid? LinkedAdminId, Guid? LinkedUserId`), and the
  identical `Guid`-typed shape in all 6 other `*Commands.cs` files (grepped, 24 matches).
- Request DTOs: `CreatePartyRequest.cs:21,24`, `UpdatePartyRequest.cs:21,24`, and 12 more matching
  sites across the other 6 entities' Create/Update request DTOs (grepped, confirmed).
- Response DTOs: `PartyResponse.cs:10-11`, `PartyListResponse.cs:10-11`,
  `ContactPointResponse.cs:8`, `MergeCandidateResponse.cs:8-9`, `PartyOrganizationResponse.cs:8`,
  `PartyPersonResponse.cs:8`, `PartyRelationshipResponse.cs:8-9`, `PartyRoleResponse.cs:8`.
- Mapping rules — the clearest evidence, same line contrast: `PartyMappingRule.cs:44-45,55-56`
  maps `entity.LinkedAdminId`/`entity.LinkedUserId` raw, one line below
  `_ids.Encrypt(entity.Id)` mapping the entity's own id (line 41/52). Identical pattern in
  `ContactPointMappingRule.cs:52` (vs. `.Encrypt(entity.Id)` at line 51),
  `MergeCandidateMappingRule.cs:52-53` (vs. line 51), `PartyOrganizationMappingRule.cs:51` (vs.
  line 50), `PartyRelationshipMappingRule.cs:52-53` (vs. line 51), `PartyRoleMappingRule.cs:52`
  (vs. line 51).
- Confirmed at the storage layer too: `LinkedAdminId`/`LinkedUserId` are stored as plain
  `uniqueidentifier` columns (`Migrations/SqlServer/20260712173856_AddPartyKernelEntities.cs:
  22-23`), not an encrypted string column.

**Net effect:** every response from this module leaks the raw internal database primary key of the
Party/Admin/User it references — breaking the id-opacity guarantee `IIdEncryptionService`/
`SecureIdMapper`/`EncryptedGuidModelBinder` exist to provide everywhere else in this codebase (the
same underlying concern already recorded elsewhere in this recovery, e.g. "the loss of the opacity
guarantee the whole `IIdEncryptionService` layer exists to provide"). **This is not a cross-tenant
authorization bypass** — §2c/§2d's existence-and-tenant validation independently closes that
vector, and the raw ids are not directly usable to fetch the referenced row through this module's
own encrypted-`{id}`-only GET endpoints. It is a pure information-disclosure / architectural
inconsistency defect: an internal Guid a caller could not otherwise obtain becomes directly
visible in every list/detail response. Systemic (100% of FK fields, both write and read
direction), not a single-field oversight.

- **VERIFIED — `_currentUser.TenantId` used consistently**, not `EffectiveTenantId` (spot-checked
  `CreatePartyCommandHandler.cs:48,82`, `CreateContactPointCommandHandler.cs:50`,
  `CreateMergeCandidateCommandHandler.cs:56`) — same equivalence already established for this
  codebase (CustomFields audit traced `EffectiveTenantId` to be mathematically identical to
  `TenantId` in the shipped `CurrentUserService`).
- **VERIFIED — no trusted client-supplied `TenantId`** in any of the 7 `Commands.cs` files.
- **VERIFIED — permission checks** are enforced entirely at the Host layer (§4); no handler
  duplicates a permission check, consistent with this codebase's layering convention.
- **VERIFIED — pagination capped at the upper bound** (100, enforced in all 7 controllers, §4) —
  but see §4 for the un-clamped lower bound, a live crash vector.
- **VERIFIED — no exception-driven control flow** anywhere in this module (§2a).

## 3. Infrastructure Layer

Files read: `PartyKernelDbContext.cs`, all 7 `Persistence/Configurations/*.cs`, 3 of 7
repositories read in full (`PartyRepository.cs`, `ContactPointRepository.cs`,
`MergeCandidateRepository.cs` — the other 4 confirmed structurally identical via the same
`Repository<T,Guid>` base + `GetPagedAsync` pattern, spot-checked via grep), all 3 provider
migrations (file listing + targeted diffs), `PartyKernelUnitOfWork.cs`, `DependencyInjection.cs`,
`PartyKernelModuleSeeder.cs`, `PartyKernelSoftDeleteCleanupJob.cs`, `CrossModule/PartyReader.cs`,
all 3 providers (`PartyKernelPermissionProvider.cs`, `PartyKernelFeatureProvider.cs`,
`PartyKernelMenuProvider.cs`). Also read the shared `Core.Infrastructure/Database/BaseDbContext.cs`
soft-delete interceptor directly (`HandleAuditableEntities`, lines 393-431).

- **VERIFIED — DbContext tenant filter.** `PartyKernelDbContext.cs:39-44`:
  `OnModelCreating` calls `ApplyTenantFilters(modelBuilder)` — same reflection-based mechanism
  (keys off any `TenantId`-named property, not the `ITenantAwareEntity` interface) confirmed
  codebase-wide by a prior session's independent methodological correction; applies uniformly to
  all 7 entities here.
- **VERIFIED — `TenantId` indexed** on all 7 entities: `HasIndex(e => e.TenantId)` present in
  every one of the 7 `Configuration.cs` files (confirmed by direct read, not sampled).
- **VERIFIED — real DB-level uniqueness where it exists.** `PartyOrganizationConfiguration.cs:16`
  and `PartyPersonConfiguration.cs:16`: `builder.HasIndex(e => e.PartyId).IsUnique();` — a real
  one-row-per-Party constraint on each table. No other entity declares a uniqueness index
  (correct — `ContactPoint`/`PartyRole`/`PartyRelationship`/`MergeCandidate` are legitimate
  one-to-many against `Party`).
- **VERIFIED — no cross-module FK/navigation into PartyKernel.** Grepped every `.cs` file under
  `SCRIPE-Backend/src/Modules` for `PartyKernel.Domain` or `using PartyKernel` — all 105 matches
  are inside the PartyKernel module tree itself. Grepped every `.csproj` for a `ProjectReference`
  to any PartyKernel project — only PartyKernel's own `Application`/`Infrastructure` projects
  reference it. **Confirmed clean: no other module has a real EF navigation or project-level
  dependency back into PartyKernel**, consistent with this module being a pure cross-module
  reference *target*, consumed (when needed) only through `IPartyReader`
  (`Core.Application.Abstractions/IPartyReader.cs`, implemented at
  `PartyKernel.Infrastructure/CrossModule/PartyReader.cs:16-38`, same enumeration-safe shape as
  `IAdminReader`/`IUserReader`). Neutral observation, not a defect: `IPartyReader` currently has
  zero consumers outside PartyKernel itself (grepped) — built ahead of need, same as the
  `IStaffReader` precedent noted elsewhere in this recovery.

### 3a. NEW — unhandled `DbUpdateException` on duplicate `PartyOrganization`/`PartyPerson` creation

Neither `CreatePartyOrganizationCommandHandler.cs:40-46` nor `CreatePartyPersonCommandHandler.cs:
40-46` checks whether the target `Party` already has an existing, non-deleted child row before
insert, despite the DB enforcing `IsUnique()` on `PartyId` (above). A second
`POST /api/v1/party-organizations` (or `/party-people`) for the same `PartyId` will throw an
uncaught `DbUpdateException` at `SaveChangesAsync`. This codebase's own exception pipeline
(confirmed in a sibling module's audit and structurally unchanged here — `DomainExceptionHandler.
IsDomainException` only recognizes `InvalidOperationException`/`UnauthorizedAccessException`/
`KeyNotFoundException`/`ArgumentException`; `GlobalExceptionMiddleware`'s default arm maps
everything else to a generic HTTP 500) means this surfaces as an **unhandled 500**, not the clean
`409 Conflict` both controllers' own `ErrorType.Conflict => Conflict(...)` switch arm
(`PartyOrganizationsController.cs:88-93`, `PartyPeopleController.cs:88-93`) is written to produce.
That `Conflict` arm is dead code today for this exact scenario — confirmed via full read of all 21
Create/Update/Delete handlers, none of which ever constructs `Error.Conflict`. Same defect class
already proven and documented for CustomFields' own module; PartyKernel independently has the
identical gap on 2 of its 7 entities.

### 3b. NEW — soft-deleting a `Party` never cascades; children remain active and orphaned

`ContactPointConfiguration.cs:18-21`, `PartyOrganizationConfiguration.cs:19-22`,
`PartyPersonConfiguration.cs:19-22`, `PartyRoleConfiguration.cs:18-21` all declare
`OnDelete(DeleteBehavior.Cascade)` on their `PartyId` FK; `MergeCandidateConfiguration.cs:18-21,
25-28` and `PartyRelationshipConfiguration.cs:18-21,25-28` declare `OnDelete(DeleteBehavior.
Restrict)`. **Neither behavior ever fires**, because `DeletePartyCommandHandler.cs:50` calls
`_repository.Delete(entity)`, and `BaseDbContext.HandleAuditableEntities()`
(`Core.Infrastructure/Database/BaseDbContext.cs:393-429`, read directly) intercepts *every*
`EntityState.Deleted` transition for an `ISoftDeletable` entity and rewrites it to
`EntityState.Modified` (`IsDeleted = true`) **before** `SaveChanges` executes — so a Party
"delete" is always a plain `UPDATE`, never a real SQL `DELETE`, and EF's `DeleteBehavior` is never
evaluated at all (it only governs real relational `DELETE` cascades). Net effect: soft-deleting a
`Party` leaves every `ContactPoint`/`PartyOrganization`/`PartyPerson`/`PartyRole`/
`PartyRelationship`/`MergeCandidate` row that references it fully active (`IsDeleted = false`) and
still returned by their own list/by-id queries — each of which filters only its *own*
`IsDeleted` (e.g. `NotDeletedSpec<ContactPoint>()` in `ContactPointRepository.cs:25`, confirmed by
direct read) — even though the parent `Party` they point to now reports `NotFound` from
`GetPartyByIdQueryHandler`. Not a cross-tenant/security issue; a data-integrity/orphan-visibility
gap that fires on **every** Party deletion, not an edge case. The `PartyKernelSoftDeleteCleanupJob`
(30-day-later hard-purge, topologically FK-ordered per its own doc comment) is a separate,
much-later mechanism and does not address the immediate window.

### 3c. NEW — menu/permission self-consistency bug: "Merge Candidates" menu item wired to the wrong resource

`PartyKernelMenuProvider.cs:77-80`:
```csharp
new(Slug: "merge-candidates", NameEn: "Merge Candidates",
    NameAr: "مرشحو الدمج",
    Route: "/party-kernel/merge-candidates", Icon: "List", SortOrder: 7,
    Resource: "parties"),
```
This is the only one of the provider's 7 menu items whose `Resource` doesn't match its own
`Slug`/`Route` — all 6 others correctly self-match (`parties→parties`, `party-people→
party-people`, `party-organizations→party-organizations`, `party-roles→party-roles`,
`party-relationships→party-relationships`, `contact-points→contact-points`, confirmed by direct
read of every entry, lines 53-76). Effect: this nav item's *visibility* is gated by
`parties.view` instead of `merge-candidates.view`, inconsistent with
`MergeCandidatesController`'s real `[PermissionRequired("merge-candidates.view")]` gate
(`MergeCandidatesController.cs:37,59`) and the frontend's own independently-correct
`resource: "merge-candidates"` (`MergeCandidateListView.tsx:55`). A principal holding
`merge-candidates.view` but not `parties.view` won't see the nav link at all; a principal holding
`parties.view` but not `merge-candidates.view` will see it, click through, and be denied
underneath. **Not a security bypass** — the real permission gates on both backend controller and
frontend page config remain correct — but a real, precisely-evidenced navigation self-consistency
defect, squarely inside what this dimension is meant to catch.

- **Migrations:** all 3 providers present for the original `AddPartyKernelEntities`; Postgres and
  Oracle additionally carry a `SnakeCaseNamingConventionCatchup` migration that SqlServer does not
  — checked, this is a PascalCase-vs-snake_case provider-naming-convention difference already
  directly investigated and explained in a prior session for this exact module ("Oracle
  DECIMAL(18,2) vs DECIMAL(18, 2) whitespace-only AlterColumn on PartyKernel... exact-match or
  explained" per the master ledger) — not re-litigated as a new finding here.
- **VERIFIED — feature/permission provider self-consistency**, otherwise clean:
  `PartyKernelPermissionProvider.cs` emits exactly 28 permissions (7 resources × 4 actions),
  cross-read against all 7 controllers' `[PermissionRequired]` strings — exact match except the
  one menu-only issue above (which is a provider-level menu-visibility bug, not a
  permission-catalog bug). `PartyKernelFeatureProvider.cs:14-21` defines `PartyKernel.Access`
  (workspace visibility), `PartyKernel.Enabled` (mutating commands, consumed via `IRequireFeature`
  on every command in all 7 `Commands.cs` files), and `PartyKernel.Parties.MaxPerTenant` (consumed
  in `CreatePartyCommandHandler.cs:48-56`) — all three self-consistent with their consumers.

## 4. Host Layer

All 7 controllers read in full: `PartiesController.cs`, `ContactPointsController.cs`,
`MergeCandidatesController.cs`, `PartyOrganizationsController.cs`, `PartyPeopleController.cs`,
`PartyRelationshipsController.cs`, `PartyRolesController.cs` (146-148 lines each, 35 actions
total).

- **VERIFIED — authorization on every action.** Class-level `[Authorize]`,
  `[EnableRateLimiting("per-user")]`, `[BelongsToModule("PartyKernel")]` on all 7; every one of
  the 35 actions (5 per controller × 7) carries its own `[PermissionRequired("{resource}.
  {action}")]`, exact string match against `PartyKernelPermissionProvider` confirmed (§3).
  `"per-user"` is a real rate-limit policy (established elsewhere in this recovery).
- **VERIFIED — pageSize capped at the upper bound.** `pageSize = Math.Min(pageSize, 100);` present
  identically in all 7 `GetAll` actions (e.g. `PartiesController.cs:44-45`).
- **NEW — `page` (and `pageSize`'s lower bound) is never clamped anywhere in this module.**
  Neither the controllers (`PartiesController.cs:38-42` and the identical block in the other 6 —
  only the upper-bound `Math.Min` exists, no `Math.Max(page, 1)` or equivalent) nor the
  repositories (`PartyRepository.GetPagedAsync:19-41`, `ContactPointRepository.
  GetPagedAsync:19-41`, `MergeCandidateRepository.GetPagedAsync:19-41`, all confirmed by direct
  read: `.Skip((page - 1) * pageSize).Take(pageSize)` with no lower-bound guard at all) clamp
  either value to a sane minimum. This is the exact same mechanism this codebase's own CustomFields
  module was independently found to have **already fixed** against (`CustomFieldRepository.cs:
  32-33`, with an explicit comment: "clamps page<1→1 and pageSize<1→1... unclamped values is
  rejected by SQL Server/PostgreSQL/Oracle and would surface as a 500"). PartyKernel has no
  equivalent clamp on any of its 7 entities' list endpoints: `GET /api/v1/parties?page=0` (or any
  negative `page`, or `pageSize=0`/negative) is a live, directly-reachable crash vector for any
  caller who otherwise holds the ordinary `{resource}.view` permission — not a hypothetical, since
  this exact codebase has already proven the underlying Skip/Take-rejection mechanism live enough
  to be worth fixing elsewhere.
- **VERIFIED — error-type mapping**, consistent across all 7: `Create`/`Update` switch on
  `ErrorType.Conflict`/`NotFound`(Update only)/default-`BadRequest`; `GetById`/`Delete` map every
  failure to `NotFound`. The `GetById` catch-all-404 pattern is harmless today (every GetById
  handler only ever returns `NotFound`-typed errors, confirmed by direct read of
  `GetPartyByIdQueryHandler.cs`) — same conclusion already reached for the equivalent CustomFields
  pattern. The `Conflict` arm is presently dead code (§3a) in every one of the 7 controllers — no
  handler ever constructs `Error.Conflict`.
- **VERIFIED — HTTP status/verb correctness.** `POST`→`CreatedAtAction`, `PUT`→`NoContent`,
  `DELETE`→`NoContent`, `GET`→`Ok`/`NotFound` — standard and consistent across all 35 actions.
- **No race-condition window found beyond §3a's already-documented duplicate-create case.** No
  other handler in this module performs a check-then-act sequence against a value with no DB-level
  backing constraint.

## 5. Frontend — correction to task premise: a full, dedicated module exists

The task briefing raised the possibility that, like OrganizationCore, PartyKernel might have no
dedicated frontend module. **That is not the case.** A complete, live frontend module exists at
`SCRIPE-Frontend/src/modules/party-kernel/party-kernel/`, routed at
`SCRIPE-Frontend/src/app/(modules)/(workspace-party-kernel)/party-kernel/**`, and it is
substantially — but not entirely — correct. Files read: all 7 sub-entities' full vertical slice
(`Entity.ts`/`Model.ts`/`Mapper.ts`/`Repository.ts`/`Service.ts`/`viewmodel`/`ListView.tsx`/
locales) for Party and MergeCandidate in full, the remaining 5 sub-entities' service/endpoint
files and one representative ListView each, `di.ts`, `index.ts`, `permission-constants.ts`,
`party-kernel.endpoints.ts`, all `page.tsx` route files, `core/` (the module-root scaffold slice)
in full, and `src/core/locales/module-registry.ts` (targeted grep for this module's registration).

- **VERIFIED — 7 real sub-entities are fully implemented and match the backend 1:1.**
  `party-kernel.endpoints.ts:3-53` (`PARTYKERNEL_ENDPOINTS`) declares exactly the 7 real resource
  groups (`PARTIES`, `PARTY_PEOPLE`, `PARTY_ORGANIZATIONS`, `PARTY_ROLES`,
  `PARTY_RELATIONSHIPS`, `CONTACT_POINTS`, `MERGE_CANDIDATES`), each with `LIST`/`BY_ID`/`CREATE`/
  `UPDATE`/`DELETE`, kebab-case URLs matching all 7 backend controller routes exactly (verified
  `PARTIES.LIST = "${V1}/Parties"` resolves through `PartyService.ts:13` to a real,
  working `PartiesController` call).
- **VERIFIED — F-23's `getActions`/`deleteService` wiring genuinely landed and is present.**
  Spot-checked `PartyListView.tsx:109-124` and `MergeCandidateListView.tsx:191-206` — both
  correctly wire `deleteService: (id) => vm.deleteItem(id)` and a `getActions` array with
  Edit/Delete, matching the established `EditionCategoriesView.tsx` pattern this recovery already
  proved works.
- **VERIFIED — F-21's pagination DTO-shape fix genuinely landed.** `PartyKernelModel.ts:25`
  declares `pageNumber: number` (not `page`); `PartyService.ts:34`/`PartyKernelService.ts:40` both
  read `response.pageNumber`. No drift back to the pre-F-21 `page` lie.
- **VERIFIED — `permission-constants.ts` correctly mirrors all 28 backend permission strings**
  (`PARTY_KERNEL_PERMISSIONS`, `permission-constants.ts:12-54`), cross-checked field-by-field
  against `PartyKernelPermissionProvider.cs`'s 28 entries — exact match.
- **VERIFIED — `ModuleErrorBoundary` wraps every route.** Spot-checked 3 of 7 `page.tsx` files
  (`party-kernel/page.tsx:19`, `merge-candidates/page.tsx:17`, plus one more) — all wrap their
  view in `<ModuleErrorBoundary moduleName="...">`.

### 5a. NEW — MAJOR, F-20-class live defect: the bare `/party-kernel` landing route is completely dead

The module's own root/"core" scaffold slice — reachable at `/party-kernel`, which is this
workspace's own declared `HomeRoute` (`PartyKernelMenuProvider.cs:36`, `HomeRoute: "/party-kernel"`
— the destination a user lands on when switching into the "Parties" workspace from the primary
rail) — never successfully loads data. Traced precisely:

- `PartyKernelService.ts:19`: `const BASE_URL = "/v1/PartyKernel";` — a **hardcoded literal**, not
  sourced from `PARTYKERNEL_ENDPOINTS` (which, per §5 above, has no bare/core entry at all — only
  the 7 real sub-resources).
- Contrast directly against the working pattern: `PartyService.ts:13`:
  `const BASE_URL = PARTYKERNEL_ENDPOINTS.PARTIES.LIST;` → resolves to `/v1/Parties`, which
  correctly reaches the real `PartiesController`.
- **No backend controller is routed to bare `api/v1/partykernel` or `api/v1/party-kernel`** —
  confirmed exhaustively: the only 7 controllers under `Host/API/Controllers/PartyKernel/` are
  `PartiesController`, `ContactPointsController`, `MergeCandidatesController`,
  `PartyOrganizationsController`, `PartyPeopleController`, `PartyRelationshipsController`,
  `PartyRolesController`. Every method on `PartyKernelService`/`PartyKernelRepository`
  (`getAll`/`getById`/`create`/`update`/`delete`, `PartyKernelService.ts:24-63`) therefore targets
  a non-existent backend route and will 404 on every call.
- **This is not orphaned dead code — it is live and fully wired**, exactly like Hrms's `core/`
  slice was before its own F-20 fix: eagerly registered for locale loading in
  `src/core/locales/module-registry.ts:178` (`import { en as partyKernelEn, ar as partyKernelAr }
  from "@modules/party-kernel/core/locales"`), re-exported from the module's own barrel
  `party-kernel/index.ts:3` (`export * from "./core"`), and rendered directly by the real Next.js
  route `app/(modules)/(workspace-party-kernel)/party-kernel/page.tsx:6-9` (a `dynamic()` import
  of `PartyKernelListView`).
- **This is the identical defect class as the already-fixed F-20** (Hrms's `/hrms` bare landing
  route hitting a nonexistent generic backend endpoint, fixed by redirecting to a real sub-route)
  — **but for PartyKernel it has not been fixed.** It was not caught by
  `scan-menu-route-parity.mjs` (F-24's guard) because that guard only checks "does a `page.tsx`
  file exist at this declared route" (it does — the route resolves to a real file) — not "does
  that page's own data-fetching layer call a real backend endpoint" (it doesn't). This is a blind
  spot in the existing guard's coverage, not a guard failure; the guard was never designed to trace
  this deep.
- Corroborating evidence the gap was a known, unfinished loose end rather than an accident:
  `permission-constants.ts:9-10`'s own doc comment states *"there is no module-level
  'partyKernel.view', so the module landing route reuses parties.view"* — i.e. the landing page
  was left with no permission of its own either, the same "never finished" signature the Hrms
  `core/` slice had before its F-20 fix.
- **Net effect:** any user who lands on this workspace's home screen — the normal, expected way to
  enter the module — sees a broken/empty/erroring list, even though all 7 real sub-pages
  (`/party-kernel/parties`, `/party-kernel/party-people`, etc.) work correctly end-to-end.

### 5b. Secondary, smaller frontend note

The `PartyKernelMenuProvider.cs:77-80` `Resource: "parties"` mismatch (§3c) affects only the
"Merge Candidates" *menu link's* visibility; the actual `/party-kernel/merge-candidates` page and
its `MergeCandidateListView.tsx:55` (`resource: "merge-candidates"`) independently enforce the
correct permission — this is a navigation-visibility bug layered on top of, and separate from,
§5a's landing-page dead end.

## 6. Non-existent / foreign-tenant id handling

Traced for every id-scoped endpoint in this module:

- **Every GetById/Update/Delete handler** follows the identical chain: `TryDecrypt` guard
  (malformed id → clean `NotFound`, never a throw — reconfirmed §2a) → tenant-filtered
  `GetByIdAsync` (the DbContext's reflection-based global filter,
  `TenantId IS NULL OR TenantId = CurrentTenantId`) → explicit `entity.IsDeleted` check →
  identical `Error.NotFound(ErrorCodes.NotFound, ...)` for "genuinely doesn't exist," "exists in
  another tenant," and "malformed id." Directly re-confirmed this session via fresh full reads of
  every entity's Update handler (7 of 7) and Delete handler (7 of 7) — 14 of 14 — plus
  `GetPartyByIdQueryHandler.cs` (1 of 7 GetById handlers freshly re-read; the remaining 6 rely on
  the existing partial audit's own already-line-cited 21/21 table, which itself directly
  spot-verified one file, `UpdateMergeCandidateCommandHandler.cs:30-54`, byte-for-byte). No
  existence-leakage found anywhere in this module.
- **The `IAdminReader`/`IUserReader` calls inside Create/UpdateParty** also collapse
  "doesn't exist" and "wrong tenant" to the identical outcome — confirmed directly in
  `AdminReader.cs:32-35`/`UserReader.cs:31-34`'s explicit code and doc comments ("Identical
  outcome for 'does not exist' and 'exists in a different tenant' — never let a foreign reference
  be distinguishable from an absent one").
- **The one genuinely different case is the malformed/garbage-id path** described in §2a — it
  never reaches "not found" at all because the module's own `TryDecrypt`-based handling catches it
  earlier and maps it to the same clean `NotFound` as a real not-found. No live crash mechanism
  found here (contrast with §4's `page`/`pageSize` clamp gap, which *is* a live crash mechanism,
  just on a different parameter).

---

## Exit Gate

**NOT YET PASS.**

Tenant isolation on the FK-reassignment dimension is now genuinely solid and symmetric across
Create and Update for every entity in this module (§2b/§2c/§2d, all reconfirmed fresh against
current source, not trusted from notes) — this is the one dimension this module can be said to
have fully closed. The module also compiles, its encrypted-id handling is complete (21/21, no
exception-driven control flow), and 6 of its 7 frontend sub-pages are fully functional
end-to-end with correct permission/DTO-shape parity. However, the following block PASS:

1. **Live, reachable, broken frontend landing page (§5a).** The `/party-kernel` route — this
   workspace's own declared home route, the normal way a user enters the module — calls a backend
   endpoint (`/v1/PartyKernel`) that does not exist and 404s on every request. Identical defect
   class to the already-fixed F-20 (Hrms), left unfixed here. Not caught by the existing
   `scan-menu-route-parity.mjs` guard (checks route↔page-file existence, not page↔real-endpoint
   correctness).
2. **Unclamped `page`/`pageSize` lower bound on all 7 list endpoints (§4).** `GET
   /api/v1/{resource}?page=0` (or negative) is a live crash vector proven by this exact
   codebase's own already-fixed CustomFields precedent for the identical Skip/Take mechanism —
   PartyKernel never received the equivalent fix.
3. **Soft-deleting a `Party` never cascades to its children (§3b).** Every Party deletion leaves
   `ContactPoint`/`PartyOrganization`/`PartyPerson`/`PartyRole`/`PartyRelationship`/
   `MergeCandidate` rows active and orphaned for up to the soft-delete retention window (default
   30 days) — not an edge case, fires on every delete.
4. **Systemic id-opacity gap on every FK field, both directions (§2e).** Not a cross-tenant
   bypass (independently closed by §2b-§2d), but a real, verified, systemic break of this
   codebase's id-encryption-boundary convention across all 7 entities' request and response DTOs.
5. **Menu/permission self-consistency bug on "Merge Candidates" (§3c).** Small, precisely
   evidenced, easy to fix — included because Dimension 3 explicitly asks for this self-consistency
   check and it fails it.
6. Secondary/lower-severity, recorded but not necessarily blocking on their own: unhandled
   `DbUpdateException` → 500 on duplicate `PartyOrganization`/`PartyPerson` creation (§3a, requires
   a double-submit, same class CustomFields already proved as "secondary/lower likelihood"); no
   `Party.Type` vs. child-table invariant and no self-reference guards on
   `MergeCandidate`/`PartyRelationship` (§1, narrow domain-correctness gaps, not security).

**Explicit answer to the task's central question:** Update-handlers do **not** have the same
FK-reassignment gap Create-handlers originally had — that gap is fully closed on both sides today.
Chronologically, Update handlers were fixed first (F-19), and Create handlers were found to have
the identical gap and fixed second, later, by a dedicated fresh-eyes re-audit (F-31) specifically
built to check whether F-19 had been exhaustive. Both are now symmetric, and both were reconfirmed
fresh against current source this session (§2b/§2c), not trusted from the prior notes.

**To reach PASS:** fix #1 (give `/party-kernel` a real landing target — the established convention
in this codebase is a `redirect()` to a real sub-route, e.g. `/party-kernel/parties`, matching
the F-20 fix pattern exactly), #2 (clamp `page`/`pageSize` to a sane minimum in all 7 repositories
or controllers, matching `CustomFieldRepository.cs`'s already-proven pattern), and #3 (either add
an explicit cascade-soft-delete step to `DeletePartyCommandHandler`, or accept and document the
orphan window as intentional). #4 and #5 are lower-effort, high-clarity fixes worth bundling in
the same pass. #6 items can be deferred but should be recorded, not silently dropped.
