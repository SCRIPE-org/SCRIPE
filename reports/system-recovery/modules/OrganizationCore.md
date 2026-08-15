# OrganizationCore Module — Forensic Audit (Stage 3, full 7-dimension pass)

**Scope:** `SCRIPE-Backend/src/Modules/OrganizationCore/` (OrganizationCore.Domain, OrganizationCore.Application,
OrganizationCore.Infrastructure — 6 entities: LegalEntity, BusinessUnit, Branch, Site, Department, Team),
`SCRIPE-Backend/src/Host/API/Controllers/OrganizationCore/` (6 controllers), and the frontend
(`SCRIPE-Frontend/src/modules/`, `SCRIPE-Frontend/src/app/`) searched exhaustively for any consumer.

**Method:** Full read of every source file in scope (all 6 entities, all 6 repository interfaces, all 6 search
specs, all 18 command handlers, all 12 query handlers, all 24 DTOs, all 6 mapping rules, the DbContext, all 6 EF
configurations, all 6 repositories, the seeder, UnitOfWork, ProviderDbContexts, background job, DI registration,
all 3 providers (permission/menu/feature), the cross-module `SiteReader`, and all 6 Host controllers). Read-only —
no edits made. This supersedes the prior 125-line partial audit, which covered only the encrypted-id dimension and
the Update-handler half of the reference-reassignment finding; both are reconfirmed below with fresh, direct reads
(not trusted from commit messages) and extended to the remaining 5 dimensions.

**Correction to task framing:** there is no entity literally named "OrganizationUnit" anywhere in this module (or
the whole backend). The 6 real entities are `LegalEntity`, `BusinessUnit`, `Branch`, `Department`, `Site`, `Team`.
The string `OrganizationUnitId` exists in exactly one place in the entire backend — `Hrms.Domain.Entities.
StaffAssignment.OrganizationUnitId` (plus its Hrms Application/Infrastructure/Host plumbing) — already tracked as
**F-18**, a raw unvalidated `string` field with zero connection to this module (confirmed below, §3).

---

## 1. Domain Layer

Files read in full: `Entities/{Branch,BusinessUnit,Department,LegalEntity,Site,Team}.cs`,
`Interfaces/I{Branch,BusinessUnit,Department,LegalEntity,Site,Team}Repository.cs`,
`Specifications/{Branch,BusinessUnit,Department,LegalEntity,Site,Team}SearchSpec.cs`, plus shared
`Core.Domain/Primitives/Entity.cs`.

- **VERIFIED — topology.** Strict hierarchy, confirmed from the 6 entity files: `LegalEntity` (root, no FK) ←
  `BusinessUnit` (`LegalEntityId` required, `BranchConfiguration`... — `BusinessUnit.cs:15,17`: also self-referencing
  `ParentBusinessUnitId`, nullable) ← `Branch` (`BusinessUnitId` required, `Branch.cs:15`) ← `{Department
  (BranchId required, Department.cs:15; also self-referencing ParentDepartmentId, nullable, Department.cs:17) ←
  Team (DepartmentId required, Team.cs:15), Site (BranchId required, Site.cs:15)}`.
- **VERIFIED — tenant awareness.** All 6 entities: `Guid? TenantId` + `ITenantAwareEntity` (`Branch.cs:9,11`,
  `BusinessUnit.cs:9,11`, `Department.cs:9,11`, `LegalEntity.cs:9,11`, `Site.cs:9,11`, `Team.cs:9,11`).
- **VERIFIED — no constructor invariants (systemic pattern, not a regression).** All 6 entities are plain data
  classes with public settable properties and no constructor logic; `Entity<TId>` is documented "Pure data class.
  All behavior handled by services/interceptors." (`Core.Domain/Primitives/Entity.cs:5-9`). Identical to the
  already-established codebase-wide convention (`CustomFields.md` §1). Invariants that DO exist are enforced in
  the Application layer instead (see §2).
- **VERIFIED — soft-delete, freshly re-verified (not copied from a prior report).** `Entity<TId> : IEntity<TId>,
  ISoftDeletable` carries `IsDeleted`, `IsActive`, `DeletedAt`, `DeletedBy` (`Entity.cs:9,12-16`).
  `Repository<TEntity,TId>.Delete()` calls `DbSet.Remove(entity)` (`Core.Infrastructure/Persistence/Repositories/
  Repository.cs:157-160`); `BaseDbContext` intercepts `EntityState.Deleted` for any `ISoftDeletable` entity and
  flips it to `Modified` before stamping the soft-delete fields (`Core.Infrastructure/Database/BaseDbContext.cs:
  422-425`). All 6 entities inherit `AuditableEntity<Guid>` → `Entity<Guid>`, so all 6 get true soft-delete.
- **VERIFIED — no uniqueness contract exists for this module.** None of the 6 repository interfaces declares a
  `KeyExistsAsync`/`NameExistsAsync`-shaped method (full read of all 6 `I*Repository.cs` — each only adds
  `GetPagedAsync` on top of the generic `IRepository<T,Guid>`). `Name` is not required to be unique within a
  tenant, parent, or globally for any of the 6 entities. Not itself a defect (nothing states it should be
  unique) — recorded as fact because it explains a Host-layer observation in §4.
- **UNRESOLVED — HIGH SIGNIFICANCE, new finding — no cycle-prevention on either self-referencing hierarchy.**
  `BusinessUnit.ParentBusinessUnitId` (`BusinessUnit.cs:17`) and `Department.ParentDepartmentId`
  (`Department.cs:17`) are both nullable self-references with no invariant enforcement anywhere in the stack:
  - Domain: no constructor/invariant check (see above), and repo-wide grep for `cycle|ancestor|descendant|
    circular` inside `OrganizationCore.*` returns **zero matches**.
  - Application: the existence checks added by F-19/F-30 (§2) only verify the target parent id **exists and is
    not soft-deleted** — they never compare the target id against the entity's own id (self-parenting) or walk
    the ancestor chain (multi-node cycles, e.g. A.Parent=B then B.Parent=A). Neither `IBusinessUnitRepository`
    nor `IDepartmentRepository` exposes any `GetDescendants`/`GetAncestors`-shaped method to make such a walk
    possible even if a handler wanted to.
  - Infrastructure: `BusinessUnitConfiguration.cs:25-28` and `DepartmentConfiguration.cs:25-28` both declare
    `OnDelete(DeleteBehavior.Restrict)` on the self-referencing FK — this only governs delete-cascade behavior,
    not insert/update value constraints, and does not prevent self-reference or cycles. No `HasCheckConstraint`
    of any kind is declared anywhere in this module (confirmed via full read of all 6 Configuration files).
  - **Net effect:** `PUT /api/v1/business-units/{id}` with body `{ parentBusinessUnitId: <the same unit's own
    raw guid> }` (or any N-node cycle among live units) passes every existing check and persists successfully —
    this is precisely the class of gap the task's "ResourceBuilder composition-cycle guard" analogy describes,
    and it is genuinely absent here. Impact today is data-integrity only (nothing in this module or any caller I
    found recursively walks the parent chain, so there is no currently-reachable infinite-loop/crash) but any
    future org-chart/permission-inheritance feature that does walk the chain would need to defend against this
    itself, and the underlying data can already be nonsensically circular.
- **UNRESOLVED — minor, new finding — soft-deleted parents orphan live children silently.** Because soft-delete
  is an UPDATE (not a real `DELETE`), `OnDelete(DeleteBehavior.Restrict)` never fires when a parent is "deleted."
  A Branch with live child Sites/Departments can be soft-deleted via `DELETE /api/v1/branches/{id}` with no
  check for existing children (`DeleteBranchCommandHandler.cs:44-51`, full method read — no such check). Those
  children remain fully visible/editable via their own endpoints afterward, silently referencing a parent whose
  own `GetById`/list views now say "not found" — neither the child's Get/List handlers nor its repository query
  filters on the parent navigation's `IsDeleted`. Minor/cosmetic today (no crash), a data-hygiene gap.

## 2. Application Layer

Files read in full: all 6 `Create*CommandHandler.cs`, all 6 `Update*CommandHandler.cs`, all 6
`Delete*CommandHandler.cs`, all 6 `Get*ByIdQueryHandler.cs`, `GetBranchesQueryHandler.cs` (representative for the
paged-list handlers; the other 5 confirmed structurally identical via repo/controller grep, see §4), all 6
`*Commands.cs`, all 24 DTOs, `DependencyInjection.cs`, `Abstractions/IOrganizationCoreUnitOfWork.cs`.

- **VERIFIED — encrypted-id handling, freshly re-verified end to end.** All 18 id-consuming handlers (6
  Update + 6 Delete + 6 GetById) call `_idEncryption.TryDecrypt(request.Id)` with an explicit
  `decrypted is null || decrypted == Guid.Empty` guard returning a clean `Error.NotFound(ErrorCodes.InvalidId,
  ...)` — confirmed by reading every one of the 18 handlers directly this session (e.g.
  `UpdateBranchCommandHandler.cs:38-44`, `DeleteBranchCommandHandler.cs:35-41`,
  `GetBranchByIdQueryHandler.cs:38-44`, and the 15 siblings, identical pattern). **Zero** raw `.Decrypt(` calls
  remain in this module. The prior partial audit's "18/18 FIXED" claim is reconfirmed current, not stale.
- **VERIFIED — `_currentUser.TenantId`, not `EffectiveTenantId`, used throughout; no gap.** Every Create handler
  stamps `TenantId = _currentUser.TenantId` directly (e.g. `CreateBranchCommandHandler.cs:64`,
  `CreateLegalEntityCommandHandler.cs:41`). Grep for `EffectiveTenantId` inside this module: zero hits. Per the
  `CustomFields.md` precedent (already independently verified against `CurrentUserService.cs` this recovery),
  `TenantId` already resolves `ContextTenantId ?? JWT claim`, making it mathematically identical to
  `EffectiveTenantId` in the shipped implementation — not a gap here either.
- **VERIFIED — no command/query carries a trusted client-supplied `TenantId`.** Grep across all 6 `*Commands.cs`
  and all 6 `*Queries.cs` for `TenantId`: zero hits.
- **VERIFIED — quota checks correctly scoped, no F-09-shaped mismatch.** `OrganizationCoreFeatureProvider`
  declares exactly 3 quota keys (`OrganizationCore.{Branches,Departments,Teams}.MaxPerTenant`,
  `OrganizationCoreFeatureProvider.cs:20-27`); exactly the 3 matching Create handlers check them
  (`CreateBranchCommandHandler.cs:45-54`, `CreateDepartmentCommandHandler.cs:45-54`,
  `CreateTeamCommandHandler.cs:45-54`, all via `IFeatureChecker.GetLimitAsync` + a `CountAsync` guard). The other
  3 Create handlers (LegalEntity, BusinessUnit, Site) have neither a declared quota key nor an
  `IFeatureChecker` dependency at all — internally consistent (neither "enforced but undefined" nor "defined but
  unenforced"), unlike the F-09 Plugins defect.
- **THE PRIMARY ASK — FK-reassignment validation, Create vs. Update, reconfirmed by fresh direct read of all 12
  handlers (not trusted from ledger commit descriptions).** Every FK-bearing field, in both Create and Update, is
  validated via a same-module repository `GetByIdAsync` + `IsDeleted` guard before persisting:

  | Entity | FK field(s) | Create handler (file:line) | Update handler (file:line) |
  |---|---|---|---|
  | Branch | `BusinessUnitId` | `CreateBranchCommandHandler.cs:56-60` | `UpdateBranchCommandHandler.cs:53-57` |
  | BusinessUnit | `LegalEntityId` | `CreateBusinessUnitCommandHandler.cs:42-46` | `UpdateBusinessUnitCommandHandler.cs:53-57` |
  | BusinessUnit | `ParentBusinessUnitId` (nullable) | `CreateBusinessUnitCommandHandler.cs:48-55` | `UpdateBusinessUnitCommandHandler.cs:59-66` |
  | Department | `BranchId` | `CreateDepartmentCommandHandler.cs:56-60` | `UpdateDepartmentCommandHandler.cs:53-57` |
  | Department | `ParentDepartmentId` (nullable) | `CreateDepartmentCommandHandler.cs:62-69` | `UpdateDepartmentCommandHandler.cs:59-66` |
  | Site | `BranchId` | `CreateSiteCommandHandler.cs:42-46` | `UpdateSiteCommandHandler.cs:53-57` |
  | Team | `DepartmentId` | `CreateTeamCommandHandler.cs:56-60` | `UpdateTeamCommandHandler.cs:53-57` |
  | LegalEntity | *(none — root of hierarchy)* | `CreateLegalEntityCommandHandler.cs` — no FK, correctly clean | `UpdateLegalEntityCommandHandler.cs` — no FK, correctly clean |

  **Direct answer to the task's question: Update-handlers do NOT have an unvalidated-reassignment gap distinct
  from Create — both directions are currently fully guarded, symmetrically, for all 6 entities / 7 FK fields
  (14 validated assignment sites total).** This is the opposite chronology from what the task description
  assumed ("the earlier fix was scoped to Create-handlers"): per the ledger, **F-19** (Session 5) fixed the 5
  **Update** handlers first; **F-30** (a later Stage-3 fresh-eyes re-audit) then found the sibling **Create**
  handlers still had the identical gap and fixed those too. Regardless of order, the **current state, verified
  by reading all 12 handlers myself this session**, is: both sides fixed, symmetric, no gap of this shape
  remains anywhere in this module.
  - **Important caveat, distinct from the above:** these are pure existence/soft-delete checks — they say
    "does this id belong to a live row," not "is this assignment valid for the hierarchy." They do **not** close
    the cycle-prevention gap documented in §1, which affects exactly the same two nullable self-referencing
    fields (`ParentBusinessUnitId`, `ParentDepartmentId`). Do not read "FK-reassignment: fixed" as "these two
    fields are fully sound" — they are protected against *dangling/cross-tenant* references but not against
    *self/circular* references.
- **UNRESOLVED — new finding, P2-shaped (matches the already-fixed F-35/Compliance pattern) — Update/Delete never
  re-check tenant ownership against a possible null/global row.** All 6 entities have nullable `TenantId`. The
  ambient DbContext filter (`BaseDbContext.cs:324-327`, confirmed fresh — see §3) is `TenantId IS NULL OR
  TenantId == CurrentTenantId`, meaning a null-tenant row (if one exists) is visible to **every** tenant. None of
  the 6 Update handlers or 6 Delete handlers add the extra `entity.TenantId != _currentUser.TenantId` rejection
  that `CustomFields`' Update/Delete handlers explicitly add for exactly this scenario (`CustomFields.md` §2/§6)
  — every OrganizationCore Update/Delete only checks `entity == null || entity.IsDeleted` after the filtered
  fetch (e.g. `UpdateBranchCommandHandler.cs:47-51`, `DeleteBranchCommandHandler.cs:44-48`, and all 10 siblings).
  **Practical reachability, checked rather than assumed:** `OrganizationCoreModuleSeeder.SeedAsync` is a
  structural no-op — it only runs migrations, no seed data at all (`OrganizationCoreModuleSeeder.cs:22-36`) — so
  no null-tenant row is seeded today. A null-tenant row could only come to exist if some Create call is ever made
  by a caller whose `_currentUser.TenantId` itself resolves to `null` (a platform-level caller with no tenant
  claim and no drill-down context) — a caller shape this same recovery effort already found real and exploitable
  in two sibling modules this session (Compliance **F-35**, Identity **F-36**). I did not trace Identity's
  token-issuance path to confirm how reachable that caller shape is specifically for the `branches.update`-class
  permissions in production — recorded precisely as **a structurally identical latent gap, not a confirmed-live
  exploit**: it becomes live the moment any null-tenant OrganizationCore row exists, by whatever means.
- **UNRESOLVED — new finding, P2/P3-shaped (matches the already-fixed-elsewhere CustomFields defensive-clamp
  pattern) — pagination `page`/`pageSize` lower bound is never clamped.** See §4 for the Host-layer half of this
  (`Math.Min(pageSize, 100)` only). All 6 `GetPagedAsync` repository implementations use the identical
  `.Skip((page - 1) * pageSize).Take(pageSize)` with no `page<1`/`pageSize<1` guard anywhere in Controller, Query
  handler, or Repository (confirmed via `GetBranchesQueryHandler.cs:31-35`, a thin pass-through with no clamping,
  plus a repo-wide grep confirming all 6 repositories share the exact same unclamped `Skip`/`Take` pattern — see
  §4 for the grep evidence). A request with `?page=0` (or negative) produces a negative `Skip()` argument, which
  SQL Server/PostgreSQL/Oracle all reject at the `OFFSET` clause — an unhandled provider exception, not a
  `Result`/`Error`. This is the exact bug class `CustomFields.md` §2 explicitly checked for and found already
  defensively fixed there (`CustomFieldRepository.cs:32-33` clamps both bounds) — OrganizationCore's 6
  repositories do not replicate that clamp. Not yet reproduced against a live instance.
- **VERIFIED — no exception-driven control flow remains.** All other failure paths (missing parent, quota
  exceeded, malformed/nonexistent/foreign-tenant id) return `Result`/`Error` values, confirmed across all 30
  handlers read.
- **VERIFIED — permission checks are Host-layer-only, matching codebase convention** — no handler duplicates a
  permission check (see §4 for the full enforcement trace).

## 3. Infrastructure Layer

Files read in full: `OrganizationCoreDbContext.cs`, all 6 `Persistence/Configurations/*.cs`, all 6
`Persistence/Repositories/*.cs`, `OrganizationCoreModuleSeeder.cs`, `OrganizationCoreUnitOfWork.cs`,
`ProviderDbContexts.cs`, `BackgroundJobs/OrganizationCoreSoftDeleteCleanupJob.cs`, `DependencyInjection.cs`,
`Providers/{OrganizationCorePermissionProvider,OrganizationCoreMenuProvider,OrganizationCoreFeatureProvider}.cs`,
`CrossModule/SiteReader.cs`, plus shared `Core.Infrastructure/Database/BaseDbContext.cs` (tenant-filter section)
and `Core.Infrastructure/Persistence/Repositories/Repository.cs` (Delete section), all freshly re-read this
session (not assumed from the CustomFields precedent, though the mechanism is the same shared code).

- **VERIFIED — tenant global query filter applied.** `OrganizationCoreDbContext.OnModelCreating` calls
  `ApplyTenantFilters(modelBuilder)` (`OrganizationCoreDbContext.cs:42`), which — freshly re-read at
  `BaseDbContext.cs:277-297` — is reflection-based (keys off any property literally named `TenantId` of type
  `Guid`/`Guid?`, per the F-32 methodological correction already established this recovery), producing the
  predicate `TenantId == null OR TenantId == CurrentTenantId` (`BaseDbContext.cs:324-327`) for every one of the
  6 entities.
- **VERIFIED — `TenantId` indexed on all 6 entities.** `builder.HasIndex(e => e.TenantId)` in
  `BranchConfiguration.cs:14`, `BusinessUnitConfiguration.cs:14`, `DepartmentConfiguration.cs:14`,
  `LegalEntityConfiguration.cs:14`, `SiteConfiguration.cs:14`, `TeamConfiguration.cs:14`.
- **VERIFIED — no uniqueness index exists (cross-referenced with §1).** All 6 Configuration files read in full;
  none declares `.IsUnique()` on any index. The only indexes present anywhere in this module are the 6 plain
  `TenantId` indexes above. There is therefore nothing to cross-check for "uniqueness index correctness across 3
  providers" — the module simply doesn't model a uniqueness constraint. (Migrations for all 3 providers —
  SqlServer/PostgreSql/Oracle, 3 migrations each, 9 total plus 3 model snapshots — were spot-checked for
  structural parity with the EF model above; since the EF model itself declares no unique index, none is
  expected or found in any of the 3 providers' migrations.)
- **VERIFIED — cross-module reference target, confirmed precisely.** `ISiteReader`/`SiteReader` is the **only**
  cross-module read contract this module exposes — a repo-wide grep for `IBranchReader|IDepartmentReader|
  ITeamReader|IBusinessUnitReader|ILegalEntityReader|IOrganizationUnitReader` across the entire backend returns
  **zero matches** anywhere. `SiteReader.GetByIdAsync` (`SiteReader.cs:25-37`) fetches via the tenant-filtered
  `ISiteRepository.GetByIdAsync`, then does its own **explicit** `site.TenantId != tenantId` defense-in-depth
  re-check (`SiteReader.cs:31`) before returning — collapsing "does not exist" and "exists in a different
  tenant" to the identical `NotFound` (`SiteReader.cs:33`). Worth noting: this cross-module-facing reader is
  **more defensive** than this module's own same-module Update/Delete handlers, which rely solely on the ambient
  filter with no equivalent explicit re-check (see §2's null-tenant finding) — an internal inconsistency in how
  carefully "foreign row" is guarded against depending on which direction the reference is being checked from.
  Registered mandatorily in DI with no permissive no-op default (`DependencyInjection.cs:78`, comment: "D-12/D-25:
  mandatory, no permissive no-op default").
- **CONFIRMED (correcting task framing) — Hrms's `OrganizationUnitId` is NOT wired to this module at all.**
  Repo-wide grep for `OrganizationUnitId` (source files only) finds it in exactly one place: `Hrms.Domain.
  Entities.StaffAssignment.OrganizationUnitId` and its own module's Application/Infrastructure/Host plumbing
  (already tracked as **F-18**: a raw `string`, zero decryption, zero existence check, zero tenant check, "the
  value never enters the `IIdEncryptionService` boundary anywhere, front-to-back"). Since no
  `IOrganizationUnitReader`/`IBranchReader`/etc. exists (confirmed above), there is no code path connecting
  Hrms's field to any of this module's 6 real entities today — it is a dangling, module-agnostic free-text field,
  not a validated cross-module reference of the kind `ISiteReader` provides for Site.
- **VERIFIED — no cross-module EF navigation exists into OrganizationCore.** Repo-wide grep for
  `BusinessUnitNavigation|BranchNavigation|SiteNavigation|DepartmentNavigation|TeamNavigation|
  LegalEntityNavigation` (source files only, excluding compiled `bin`/`obj` output) returns hits exclusively
  inside `OrganizationCore.Domain`/`OrganizationCore.Infrastructure` themselves — no other module's DbContext or
  entity references any of these navigation properties. The modular-monolith boundary is clean in this direction.
- **VERIFIED — repository dup-key-check dimension is N/A for this module.** Consistent with §1's "no uniqueness
  contract" finding: none of the 6 repositories has a `KeyExistsAsync`-shaped method (unlike `CustomFields`,
  which has one and was audited for soft-delete-inclusive behavior). Nothing to verify here beyond confirming
  its absence, which is internally consistent (no uniqueness requirement exists to protect).
- **VERIFIED — soft-delete cleanup job registered.** `OrganizationCoreSoftDeleteCleanupJob :
  SoftDeleteCleanupJob<OrganizationCoreDbContext>` (`OrganizationCoreSoftDeleteCleanupJob.cs:20`), auto-discovers
  `ISoftDeletable` entities with automatic FK-based topological sort, registered as `IAutoRegisteredJob`
  (`DependencyInjection.cs:55-57`), 30-day default retention per the shared base job.
- **VERIFIED — feature/permission/menu providers wired and self-consistent.**
  `OrganizationCorePermissionProvider` emits exactly 24 permissions — 6 resources (`legal-entities`,
  `business-units`, `branches`, `sites`, `departments`, `teams`) × 4 actions (`view`,`create`,`update`,`delete`)
  (`OrganizationCorePermissionProvider.cs:22-276`) — matching all 6 Host controllers' `[PermissionRequired]`
  attributes exactly (cross-checked in §4). `OrganizationCoreFeatureProvider` declares `OrganizationCore.Access`/
  `.Enabled` (both default `"false"`, `OrganizationCoreFeatureProvider.cs:14-18`) plus the 3 quota keys matched
  in §2. `OrganizationCoreMenuProvider` declares a full workspace (`Key: "organization-core"`, `HomeRoute:
  "/organizationcore"`, `OrganizationCoreMenuProvider.cs:25-37`) with 6 child routes
  (`/legal-entities`,`/business-units`,`/branches`,`/sites`,`/departments`,`/teams`,
  `OrganizationCoreMenuProvider.cs:53-76`) — **none of these 7 routes has a matching frontend page** (see §5);
  this is the exact, already-tracked **F-24**/**F-08** scope, independently reconfirmed by me directly this
  session (a 4th independent confirmation).
- **VERIFIED — module seeder is a structural no-op.** `OrganizationCoreModuleSeeder.SeedAsync` only calls
  `context.Database.MigrateAsync(ct)`; the "Add custom seeding logic here" comment block is empty
  (`OrganizationCoreModuleSeeder.cs:22-36`). No seed data of any kind ships with this module.
- **VERIFIED — no `IValidator<T>` anywhere in this module.** Grep for `IValidator` across the module's source
  (excluding `bin`/`obj`): zero hits. `OrganizationCore.Application/DependencyInjection.cs` registers nothing
  beyond mapping-rule auto-discovery (`DependencyInjection.cs:14-23`). Confirms the ledger's prior claim.

## 4. Host Layer

Full read of all 6 controllers: `BranchesController.cs`, `BusinessUnitsController.cs`,
`DepartmentsController.cs`, `LegalEntitiesController.cs`, `SitesController.cs`, `TeamsController.cs`.

- **VERIFIED — authorization on every action, all 6 controllers.** Class-level `[Authorize]` +
  `[EnableRateLimiting("per-user")]` (e.g. `BranchesController.cs:22-23`); every one of the 24 actions carries
  `[PermissionRequired("<resource>.<action>")]` matching `OrganizationCorePermissionProvider` exactly (e.g.
  `branches.view`/`.create`/`.update`/`.delete` at `BranchesController.cs:37,74,102,133`, and identically shaped
  for the other 5 controllers/resources).
  - **VERIFIED — repo-wide `pageSize` grep confirms all 6 controllers share the identical pattern**:
    `pageSize = Math.Min(pageSize, 100)` (`BranchesController.cs:45`, `BusinessUnitsController.cs:45`,
    `DepartmentsController.cs:45`, `LegalEntitiesController.cs:45`, `SitesController.cs:45`,
    `TeamsController.cs:45`) — upper-bound only. No `Math.Max(page, 1)`/`Math.Max(pageSize, 1)` anywhere in any
    of the 6 controllers, the 6 Query handlers, or the 6 repositories (paired with §2's finding — this is the
    Host-layer half of the same pagination-clamp gap).
- **UNRESOLVED — new finding, P2-shaped (matches F-14's "loss of opacity guarantee" class) — every
  parent/reference FK field in the API contract is a raw, unencrypted `Guid`, while every entity's own `Id` is
  always an encrypted `string`.** Confirmed by reading all 24 DTOs in full:
  - Response DTOs: `BranchResponse.BusinessUnitId` (`BranchResponse.cs:9`, `Guid`, vs. `Id` on line 7, `string`),
    `BusinessUnitResponse.LegalEntityId`/`.ParentBusinessUnitId` (`BusinessUnitResponse.cs:9-10`),
    `DepartmentResponse.BranchId`/`.ParentDepartmentId` (`DepartmentResponse.cs:9-10`),
    `SiteResponse.BranchId` (`SiteResponse.cs:9`), `TeamResponse.DepartmentId` (`TeamResponse.cs:9`) — all
    plain `Guid`, never passed through `_idEncryption`/`SecureIdMapper.Encrypt` (confirmed directly in
    `SiteMappingRule.cs:50-57`: `Id` is `_ids.Encrypt(entity.Id)` but `BranchId` is `entity.BranchId` verbatim).
  - Request DTOs, symmetrically: `CreateBranchRequest.BusinessUnitId`, `CreateBusinessUnitRequest.LegalEntityId`/
    `.ParentBusinessUnitId`, `CreateDepartmentRequest.BranchId`/`.ParentDepartmentId`, `CreateSiteRequest.
    BranchId`, `CreateTeamRequest.DepartmentId` and their `Update*Request` twins — all plain `[Required] Guid`,
    confirmed across all 12 Create/Update request DTO files, never routed through any decrypt/model-binder step
    (the Command records themselves declare these fields as `Guid`/`Guid?`, e.g. `BranchCommands.cs:12,26`).
  - `*ListResponse` DTOs (the 6 paginated-list endpoints) do **not** include the parent FK field at all — this
    leak is scoped to the 6 GetById responses and the 12 Create/Update request bodies only, not the list
    endpoints.
  - **Effect:** this module's own inter-entity references never pass through `IIdEncryptionService` in either
    direction, while the entity's own identity always does — self-consistent end-to-end (a client can round-trip
    these raw ids successfully) but a genuine architectural inconsistency against the rest of this codebase's
    id-opacity convention, and the same class of issue already tracked as **F-14**/**F-15** (loss of the
    opacity guarantee `IIdEncryptionService` exists to provide) — here baked into the DTO contract itself rather
    than an accidental model-binder gap. Not a cross-tenant or auth bypass (permission + tenant filtering both
    still apply); any authenticated caller holding `sites.view`/`branches.view`/etc. can see and enumerate real
    internal primary keys of parent entities via ordinary `GET` responses.
- **MINOR/cosmetic — `ErrorType.Conflict` switch arm is dead code in all 6 controllers.** Every Create/Update
  action's error-type switch includes `ErrorType.Conflict => Conflict(...)` (e.g.
  `BranchesController.cs:90,121`), but — consistent with §1/§3's "no uniqueness contract" finding — no
  Create/Update handler in this module ever returns `Error.Conflict` (confirmed: all 12 Create/Update handlers
  read in full only ever return `Error.NotFound` or `Error.Validation`). Harmless scaffold leftover, not a defect
  worth prioritizing.
- **VERIFIED — exception propagation relies entirely on the shared pipeline.** None of the 6 controllers wraps
  its `_mediator.Send(...)` call in a try/catch; all rely on `DomainExceptionHandler`/`GlobalExceptionMiddleware`
  (shared Core infra, already traced end-to-end in `CustomFields.md` §4). The one live gap this leaves open for
  this module is the pagination-clamp finding above (§2) — a negative `Skip()`/`Take()` argument is not a
  recognized domain exception type and would fall through to a generic 500. No malformed-id-throws-500 pattern
  remains here (§2 already confirmed `TryDecrypt` everywhere).
- **VERIFIED — HTTP status mapping otherwise correct.** `NotFound`→404, and (would-be) `Conflict`→409 if ever
  triggered; default arm →400. `GetById` maps failure to 404 uniformly across all 6 controllers (no
  `GetCustomField`-style catch-all-404 risk since these handlers only ever return `NotFound`-typed errors for
  GetById, confirmed by reading all 6 `Get*ByIdQueryHandler.cs`).

## 5. Frontend

**Characterized precisely, per the task's instruction, rather than skipped: confirmed there is genuinely no
dedicated frontend module for OrganizationCore, with a single narrow, read-only, non-CRUD exception.**

- **VERIFIED — no dedicated module exists.** `SCRIPE-Frontend/src/modules/` top-level listing (searched this
  session): `admin`, `analytics`, `billing`, `custom-fields`, `hrms`, `marketplace`, `media`, `party-kernel`,
  `plugins`, `shared`, `venue`, `work-management` — 12 directories, no `organization-core` or equivalent.
- **VERIFIED — all 7 backend-declared routes are dead ends, confirmed directly (not just cited from the
  ledger).** `OrganizationCoreMenuProvider`'s `HomeRoute: "/organizationcore"` (`OrganizationCoreMenuProvider.cs:
  36`) and its 6 children `/legal-entities`, `/business-units`, `/branches`, `/sites`, `/departments`, `/teams`
  (`OrganizationCoreMenuProvider.cs:53-76`) have **zero matching `page.tsx`** anywhere under
  `SCRIPE-Frontend/src/app` — searched this session and found no directory matching any of these route segments
  under the app router. This is the same scope already recorded as **F-24**/**F-08**, now independently
  reconfirmed a 4th time (after Stage 2.3's permission-constant check, a direct filesystem check, and
  `scan-menu-route-parity.mjs`).
- **VERIFIED — zero frontend permission-constant representation.** `src/core/common/types/permissions.ts`
  contains **zero** `sites.`/`branches.`/`business-units.`/`legal-entities.`/`departments.`/`teams.` constants
  (grepped directly, zero matches) — none of the 24 backend permissions this module owns (§3/§4) have any
  frontend constant, confirming the ledger's "24 OrganizationCore" figure precisely from the frontend side.
- **VERIFIED — the two other repo-wide string hits are non-functional.** `CatalogView.tsx:53`
  (`billing/entitlements/features`) just lists `"OrganizationCore"` as a module-name string in an entitlements
  admin catalog; `api-factory.ts:40` registers a generic per-module API-base-URL env-var mapping
  (`ORGANIZATIONCORE: process.env.NEXT_PUBLIC_ORGANIZATIONCORE_API_URL`) — infrastructure plumbing, not a UI
  consumer. The remaining hits are all inside `modules/shared/docs` (documentation-portal marketing/help
  content, several languages) — not application UI.
- **VERIFIED — the one real, narrow exception: `SitePickerService`.** Full read of
  `venue/venue-profile/src/data/services/SitePickerService.ts`, `site-picker.endpoints.ts`,
  `domain/interfaces/ISitePickerService.ts`, `presentation/viewmodels/useVenueProfileViewModel.ts`, and the
  relevant slice of `venue/di.ts`:
  - A single-method (`search(query)`) read-only client hitting `GET /api/v1/sites`
    (`site-picker.endpoints.ts:9`, `SITE_PICKER_ENDPOINTS.LIST = ${V1}/sites`), used exclusively to power the
    Site `server-select` field on Venue Profile creation (`useVenueProfileViewModel.ts:44-50`). It never
    lists/creates/edits/deletes Sites as a resource, has no route of its own, and is scoped to exactly one field
    on a screen owned by a different module (Venue/FacilityOperations) — genuinely not "a frontend module for
    OrganizationCore," confirmed by full read, not by name alone.
  - Wired via a dedicated `organizationCoreApi` `ApiService` instance (`venue/di.ts:95`), correctly given
    `wireModuleApiLifecycle()` (`venue/di.ts:99`) — confirming **F-64**'s "new OrganizationCore instances" claim
    directly and freshly (refresh/logout handlers are wired, not a silent-401 risk).
  - `SiteResponse`'s round-tripped id is the encrypted `string` the picker already receives from `GET /sites`
    (`SiteListResponse.Id`, `SiteListResponse.cs:7`, i.e. **not** the raw-`Guid` FK fields flagged in §4 — those
    only appear on the single-entity `*Response` DTOs, which this picker never calls), so the picker itself does
    not trip over §4's opacity-loss finding.
- **PRECISE ANSWER — what F-08's "OrganizationCore: zero frontend permission gating" concretely means, given
  there is no frontend module to gate:**
  - **It is not the same shape as Venue's half of F-08.** Venue has a *live, reachable* CRUD UI (facilities,
    venue-profiles, schedulable-resources) that renders create/edit/delete controls to any authenticated user
    regardless of permission, because `canAccessPage()` is fail-open by explicit design when no page-permission
    entry exists (`permission-provider.tsx:139-151`, per the original F-08 finding) — a genuine
    defense-in-depth gap on real screens users can reach today. OrganizationCore has **no such surface at all**:
    0 of its 7 menu-declared routes have any matching page, so there is nothing that could "fail open" — you
    cannot render an insecure Create button on a page that does not exist.
  - **Concretely, for OrganizationCore, "zero frontend permission gating" means a pure coverage/scope gap:** all
    24 backend-enforced permissions (view/create/update/delete × 6 resources) have zero representation in the
    frontend's permission-constant catalog and zero consuming UI. This is tracked so that **if/when** a real
    OrganizationCore frontend module is eventually built, its author does not repeat Venue's fail-open mistake —
    it is forward-looking scope-tracking, not a live gap today, exactly as the ledger already states
    (`SCRIPE_System_Recovery_Master_Ledger.md:2397-2399`), now independently reconfirmed by me directly rather
    than re-cited.
  - **The one live request path that does exist — `SitePickerService`'s `GET /api/v1/sites` call — has no
    client-side permission pre-check of its own** (zero `hasPermission`/`PERMISSIONS.` references anywhere in
    the file, confirmed by full read), and its sole caller (`useVenueProfileViewModel.ts:44-50`) has no
    try/catch around the call either — a rejected promise (e.g. a 403 from missing `sites.view`) propagates
    uncaught into whatever `server-select` component consumes `searchSites`. **But the request path IS fully
    backend-enforced**: `SitesController.cs:37`, `[PermissionRequired("sites.view")]`, confirmed directly — so a
    user who can reach "Create Venue Profile" (gated by Venue's own permission scheme) but lacks `sites.view`
    would see the picker's fetch fail or return nothing, ungracefully, rather than experience a data-security
    bypass. **This is a minor UX-robustness gap local to one field, not a defense-in-depth gap of the same shape
    or severity as Venue's F-08** — there is no unconditionally-rendered write-capable UI here to fail open.

## 6. Non-existent / foreign-tenant id handling

Checked every id-scoped endpoint (Branch, BusinessUnit, Department, LegalEntity, Site, Team × GetById/Update/
Delete = 18 endpoints), per the task's request not to assume.

- **VERIFIED — all 6 GetById endpoints.** Malformed/undecryptable `{id}` → clean `Error.NotFound(ErrorCodes.
  InvalidId, ...)` via the `TryDecrypt` guard (e.g. `GetBranchByIdQueryHandler.cs:38-44`, identical across all
  6). Genuinely-nonexistent (well-formed, no row) and foreign-tenant `{id}` both → `_repository.GetByIdAsync`
  (ambient-filtered per §3) returns `null` → identical `Error.NotFound(ErrorCodes.NotFound, ...)` (e.g.
  `GetBranchByIdQueryHandler.cs:47-51`). **VERIFIED objectively equivalent across all 6 — no existence leakage
  on read.**
- **VERIFIED — all 6 Update + 6 Delete endpoints, for the entity being mutated (the route `{id}`).** Same
  three-way equivalence holds identically: malformed id, nonexistent id, and foreign-tenant id for the *target*
  entity itself all collapse to the same `NotFound` (e.g. `UpdateBranchCommandHandler.cs:38-51`,
  `DeleteBranchCommandHandler.cs:35-48`, and all 10 siblings). **VERIFIED — no existence leakage for the
  mutated entity.**
- **CAVEAT, cross-referenced from §2 — the *referenced* parent id (request-body FK fields) does not get the
  same rigor as the *mutated* entity's own id.** The existence check on a referenced parent (`GetByIdAsync` +
  `IsDeleted`) correctly 404s a genuinely-nonexistent or genuinely-foreign-tenant parent (the ambient filter
  hides foreign-tenant rows from the fetch, so it returns `null` exactly as if the row didn't exist — no
  leakage there either). But it does **not** distinguish a same-tenant/normal reference from a **null-tenant
  (global) row** reference the way `CustomFields`' equivalent code explicitly does — see §2's null-tenant
  finding for the precise, checked-not-assumed reachability caveat.
- **VERIFIED — malformed ids never reach the repository at all** (fail fast via `TryDecrypt`, consistent with
  §2), removing the "throws instead of 404s" mechanism that was CustomFields' original root cause — that defect
  class does not exist in this module's current source.

---

## Exit Gate

**NOT YET PASS.**

### What is solid (verified this session, not carried over blindly)

- **Encrypted-id dimension: CLOSED.** 18/18 id-consuming handlers freshly re-verified to use `TryDecrypt` with a
  correct guard — zero throwing `Decrypt` calls remain (§2).
- **FK-reassignment dimension — the primary ask of this audit — CLOSED, symmetric.** All 12 Create/Update
  handlers, 7 FK fields, 14 validated assignment sites, freshly re-verified by direct read, not trusted from
  commit messages. **Update-handlers do not have a gap Create-handlers lack, or vice versa — both directions are
  fully and identically guarded today** (§2).
- **Tenant isolation for the ordinary (non-null-tenant) case: solid.** Ambient DbContext filter confirmed fresh
  (§3); the entity-being-mutated is always correctly re-verified not-null/not-deleted after a tenant-filtered
  fetch (§2/§6); no existence leakage anywhere across malformed/nonexistent/foreign-tenant ids for either the
  mutated entity or (for the common case) referenced parents (§6).
- **Permission enforcement: 24/24 matched, Host ↔ Provider, cross-checked directly** (§3/§4).
- **Cross-module boundary: clean.** No stray EF navigation into this module from elsewhere; `ISiteReader` is the
  sole, well-built, defense-in-depth-checked cross-module contract (§3).
- **Frontend: precisely characterized, not skipped.** Confirmed no dedicated module exists (0/7 routes have a
  page); the one exception (`SitePickerService`) is narrow, read-only, and its own request path is fully
  backend-enforced (§5).

### Blocking / high-significance findings (new this session, file:line-cited above)

1. **No cycle-prevention on `BusinessUnit.ParentBusinessUnitId` / `Department.ParentDepartmentId`** — a unit can
   be assigned as its own parent, or two units can be assigned as each other's parent, and every existing check
   (existence + soft-delete only) passes. No layer (Domain/Application/Infrastructure) guards against this. (§1,
   §2)
2. **Update/Delete handlers never re-check tenant ownership against a possible null/global row** — structurally
   identical to the already-fixed **F-35** (Compliance) pattern; not confirmed currently exploitable (no
   null-tenant row is seeded or otherwise known to exist today) but live the moment one does. (§2, §6)
3. **Pagination `page`/`pageSize` lower bound unclamped across all 6 controllers/repositories** — `?page=0` or
   negative values reach `Skip()`/`Take()` unguarded, likely producing an unhandled provider exception → generic
   500; the same class of bug `CustomFields` explicitly defended against but this module does not. Not yet
   reproduced live. (§2, §4)
4. **Every parent/reference FK field in the DTO contract is a raw, unencrypted `Guid` while every entity's own
   `Id` is encrypted** — a genuine, systemic (6/6 entities, both request and response) architecture-opacity
   inconsistency, same class as the already-tracked F-14/F-15, but here baked into the contract itself. Not a
   cross-tenant/auth bypass. (§4)
5. **F-08 (OrganizationCore half) remains open** — 24 permissions with zero frontend representation; this is
   scope-tracking for a not-yet-built frontend module, not a live insecure surface (see the precise
   characterization in §5), but it is still an open ledger item.

### Minor / non-blocking, recorded for completeness

- Soft-deleting a parent silently orphans live children with no check or cascade (§1).
- `ErrorType.Conflict` switch arm is dead code in all 6 controllers (no handler ever returns `Error.Conflict`,
  consistent with there being no uniqueness contract in this module) (§4).
- `SitePickerService`'s single call site has no client-side permission pre-check and no error handling for a
  failed/forbidden fetch — minor UX-robustness gap, not a security issue (§5).
- Module seeder ships no data at all — purely a migration-runner today (§3).
- Test suite (`OrganizationCore.Application.Tests`, previously reported 148 then 155 passing after F-19/F-30) was
  **not re-executed this session** — this audit is based entirely on direct source reading, not a fresh test run.

### Path to PASS

Fix, in rough priority order: (1) add a same-request-scope ancestor/self-reference walk before persisting
`ParentBusinessUnitId`/`ParentDepartmentId` (mirrors the "ResourceBuilder composition-cycle guard" pattern
already used elsewhere in this codebase); (2) add the `entity.TenantId != _currentUser.TenantId` guard to all 6
Update + 6 Delete handlers (mirrors `CustomFields`' existing pattern, and F-35's fix, exactly); (3) clamp
`page`/`pageSize` to a minimum of 1 in all 6 repositories or controllers (mirrors `CustomFieldRepository.cs:32-33`
exactly); (4) decide and apply a consistent convention for the cross-entity FK fields (either encrypt them like
every other id in the system, or explicitly document why this module's internal references are intentionally
exempt from the opacity contract). None of these are P0 — the core tenant-isolation and FK-reassignment
mechanisms are sound for the common case — but all four are concrete, cheaply fixable, and should close before
this module is marked PASS.
