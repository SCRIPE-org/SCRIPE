# Compliance Module — Forensic Audit

**Scope:** `SCRIPE-Backend/src/Modules/Compliance/` (Compliance.Domain, Compliance.Application,
Compliance.Infrastructure), `SCRIPE-Backend/src/Host/API/Controllers/Compliance/`,
`SCRIPE-Frontend/src/modules/admin/compliance/` (7 sub-areas: `consent/`, `dashboard/`, `dsr/`,
`inventory/`, `regulations/`, `reports/`, `retention/`).

**Method:** Full read of every backend Domain/Application/Infrastructure/Host file (~85 files),
plus every frontend view/viewmodel/repository/service/mapper/model/endpoint file across all 7
frontend sub-areas, plus targeted reads of shared infra (`BaseDbContext.cs`, `Repository.cs`,
`CurrentUserService.cs`, `SoftDeleteCleanupJob.cs`, `QuartzRecurringJobAdapter.cs`) needed to
verify runtime behavior rather than assume it. Read-only — no edits made. This supersedes the
prior `PARTIAL` version of this document (encrypted-id dimension only); that dimension's verdict
is reconfirmed below with substantially broader evidence, not just carried forward.

**Context acknowledged and independently re-verified, not taken on trust:**
- F-77 (`DataInventoryItemResponse.IsGlobal` + frontend badge) — confirmed present in current
  source, see §2/§5.
- F-61 (`useInventoryViewModel.ts` `deleteService` wiring) — confirmed present in current source,
  see §5.
- F-35/F-42 (Compliance global-row tenant-ownership guards on Update/Delete DataInventory) —
  confirmed present in current source, see §2.
- `Compliance.Dsr.MaxActivePerTenant` quota key — confirmed real and wired, see §2.

---

## 1. Domain Layer

Files read in full: all 11 entities in `Compliance.Domain/Entities/`, `Enums/ComplianceEnums.cs`,
`Events/ComplianceEvents.cs`, `Interfaces/IComplianceRepositories.cs`,
`Specifications/ComplianceSpecifications.cs`, `GlobalUsings.cs`, plus shared
`Core.Domain/Primitives/{Entity,AuditableEntity,ISoftDeletable}.cs` and
`Core.Domain/Abstractions/{IRepository,IReadRepository,IWriteRepository,ITenantAwareEntity}.cs`.

- **VERIFIED — tenant + global mixing mechanism is sound, and is unique to `DataInventoryItem`
  in this module.** `DataInventoryItem.TenantId` is the *only* nullable-`Guid?` `TenantId` in the
  module (`DataInventoryItem.cs:14`, doc comment: "Items can be platform-seeded or
  tenant-specific"). Every other tenant-scoped entity — `DataSubjectRequest.cs:12`,
  `ConsentRecord.cs:13`, `ConsentSnapshot.cs:13`, `RetentionPolicy.cs:13`,
  `ComplianceReport.cs:11` — declares a non-nullable `Guid TenantId`, i.e. genuinely
  tenant-owned with no global-row concept. `RegulationProfile`/`ConsentPurpose` have no
  `TenantId` property at all — genuinely platform-global catalog data (confirmed no property
  named `TenantId` anywhere in `RegulationProfile.cs`/`ConsentPurpose.cs`). None of the 11
  entities implement `ITenantAwareEntity` explicitly (confirmed by reading every entity file) —
  consistent with the codebase-wide methodological finding recorded elsewhere in this recovery
  (ledger F-32 note) that `BaseDbContext.ApplyTenantFilters` is reflection-based on the
  `TenantId` property name/CLR-type, not the interface; re-confirmed directly against
  `BaseDbContext.cs:277-297` (§3).
- **VERIFIED — soft-delete pattern.** `Entity<TId>` carries `IsDeleted`/`IsActive`/`DeletedAt`/
  `DeletedBy` (`Core.Domain/Primitives/Entity.cs:12-16`); all 11 Compliance entities inherit
  `AuditableEntity<Guid>` → `Entity<Guid>`, so all are `ISoftDeletable`.
- **UNRESOLVED — MEDIUM SIGNIFICANCE — `ConsentRecord`'s doc comment contradicts its own class
  declaration, and the contradiction has a real downstream consequence.** `ConsentRecord.cs:6-9`:
  *"Append-only consent ledger. Every consent grant or withdrawal is a new immutable row. NEVER
  updated or deleted — forms the legal audit trail. Base class: Entity (not AuditableEntity) to
  prevent soft-delete or UpdatedAt confusion."* — but the actual declaration is
  `public class ConsentRecord : AuditableEntity<Guid>` (`ConsentRecord.cs:11`), which *does*
  carry `ModifiedAt`/`ModifiedBy` (`AuditableEntity.cs:10-13`) and *does* inherit
  `ISoftDeletable` via `Entity<TId>`. `IConsentRecordRepository : IRepository<ConsentRecord,
  Guid>` (`IComplianceRepositories.cs:28`) therefore inherits `Update(TEntity)`/`Delete(TEntity)`
  from `IWriteRepository<TEntity,TId>` (`IWriteRepository.cs:14,16`) with **no code-level guard
  anywhere preventing a future handler from calling either** — the "immutability" is enforced
  purely by convention (no current command handler calls Update/Delete on this repository;
  confirmed by reading every Consent command handler, §2). This connects directly to a real
  Infrastructure-layer consequence: see §3's `ComplianceSoftDeleteCleanupJob` finding — if this
  entity is ever soft-deleted by a future change, it will be auto-discovered and permanently
  hard-deleted 30 days later, defeating the entity's own stated purpose as an immutable legal
  audit trail. Latent, not yet triggered; recorded precisely per the task's instruction not to
  fix, just document.
- **VERIFIED — no invariant enforcement in constructors** (systemic, matches CustomFields'
  finding, not a Compliance-specific regression). All 11 entities are plain data classes with
  public settable properties, consistent with `Entity<TId>`'s own doc comment ("Pure data class.
  All behavior handled by services/interceptors.", `Entity.cs:5-8`). Where invariants matter
  (e.g. `DataInventoryItem.DataCategory`/`LegalBasis` free-text), enforcement is attempted in the
  Application layer via FluentValidation — see §2 for a defect in that enforcement's own
  correctness (three-way taxonomy mismatch).
- **VERIFIED — repository interface contracts are otherwise clean.** `IDataInventoryRepository.
  ListPagedAsync` (`IComplianceRepositories.cs:113-117`) documents server-side paged filtering;
  `IDataSubjectRequestRepository` (`IComplianceRepositories.cs:59-73`) explicitly documents the
  no-tracking vs tracking distinction between `GetWithHistoryAsync`/`GetWithHistoryForUpdateAsync`
  — the tracking variant's actual implementation is where the module's most severe finding lives
  (§3/§4).
- **VERIFIED — specifications correctly encode the global-row-sharing intent.**
  `DataInventorySearchSpec.ToExpression()` (`ComplianceSpecifications.cs:138-145`): `(_tenantId
  == null || i.TenantId == null || i.TenantId == _tenantId)` — correct three-way logic (SuperAdmin
  sees all; tenant admin sees own + global). Whether this logic is actually *reachable* given the
  ambient EF filter is a separate question addressed in §3/§6.

## 2. Application Layer

Files read in full: all 24 Commands, all 15 Queries, `DTOs/{ComplianceDtos,
DataInventoryRequests, RegulationRequests, RetentionRequests}.cs`, all 5 Validators files,
`DependencyInjection.cs`, `GlobalUsings.cs`, `ComplianceWebhookEventCatalog.cs`,
`Abstractions/IComplianceUnitOfWork.cs`.

- **VERIFIED — `Compliance.Dsr.MaxActivePerTenant` quota key is real and correctly wired.**
  `SubmitDsrCommandHandler.cs:24-28` calls `featureChecker.GetLimitAsync(request.TenantId,
  "Compliance.Dsr.MaxActivePerTenant", ct)`, matching the feature catalog entry
  `ComplianceFeatureProvider.cs:43-44`. Active-DSR counting predicate (`SubmitDsrCommandHandler.
  cs:31-34`) correctly excludes `Completed`/`Rejected`/`Cancelled`.
- **VERIFIED — F-35/F-42 tenant-ownership guards are present and correct in current source**
  (not just claimed by commit message). `UpdateDataInventoryCommandHandler.cs:31-32`:
  `if (currentUser.TenantId.HasValue && item.TenantId != currentUser.TenantId) return
  Error.Forbidden(...)`. `DeleteDataInventoryCommandHandler.cs:30-31`: identical guard. Both
  correctly let a platform-level caller (no ambient tenant) through unrestricted, and correctly
  block a tenant-scoped caller from touching a global (`TenantId=null`) or foreign-tenant row.
- **CRITICAL — NEW FINDING — DSR mutation handlers (`Review`/`Cancel`/`ConfirmErasure`) have
  ZERO tenant-ownership check, unlike every other mutating handler in this module.** Confirmed by
  reading all three in full:
  - `ReviewDsrCommandHandler.cs:19` — `var dsr = await dsrRepo.
    GetWithHistoryForUpdateAsync(request.DsrId, ct);` — no subsequent `dsr.TenantId` comparison
    anywhere in the method (lines 17-57 read in full).
  - `CancelDsrCommandHandler.cs:19` — same call, same absence (lines 17-45 read in full).
  - `ConfirmErasureCommandHandler.cs:18` — same call, same absence (lines 16-31 read in full).

  This is a stark contrast with the rest of the module: `UpdateDataInventoryCommandHandler`/
  `DeleteDataInventoryCommandHandler` (above), `UpdateRetentionPolicyCommandHandler.cs:19`
  (`if (policy.TenantId != request.TenantId) return Error.Forbidden(...)`), and
  `DeleteRetentionPolicyCommandHandler.cs:19` (`if (policy == null || policy.TenantId !=
  request.TenantId) return NotFound`) **all** carry an explicit ownership check. The DSR trio is
  the only place in the module a fetch-then-mutate handler omits it — root cause and full
  reachability analysis in §3/§4/§6 (this is the single most severe finding of this audit).
- **UNRESOLVED — HIGH SIGNIFICANCE — `ReviewDsrCommandHandler.cs:44` corrupts the DSR audit
  trail.** The new `DsrStatusHistory` row hardcodes `FromStatus = DsrStatus.InReview` regardless
  of the DSR's actual prior status:
  ```
  var history = new DsrStatusHistory { ..., FromStatus = DsrStatus.InReview, ToStatus =
  newStatus, ... };
  ```
  Grepped `DsrStatus.InReview` across the entire module (5 hits): two are read-only filter checks
  (`ComplianceSpecifications.cs:47`, `ComplianceDomainRepositories.cs:155`), one is
  `CancelDsrCommandHandler.cs:22`'s allowed-status array, one is `ReviewDsrCommandHandler.cs:21`'s
  precondition check, and the last is this hardcoded assignment — **no command handler anywhere
  in the module ever transitions a DSR's `Status` to `InReview`.** In practice every DSR reaching
  `ReviewDsrCommandHandler` is actually still `Pending` (the only real prior state, per
  `SubmitDsrCommandHandler.cs:57`), so every review's audit-trail row falsely records
  `FromStatus: InReview` instead of the true `FromStatus: Pending`. Contrast with the *correct*
  sibling pattern in `CancelDsrCommandHandler.cs:30`: `FromStatus = dsr.Status,` (uses the real
  value). Ironic for a module whose entire purpose is accurate compliance audit trails. The
  frontend independently corroborates that an `InReview` transition was originally intended but
  never wired server-side — see §5.
- **CONFIRMED — HIGH SIGNIFICANCE — three-way `DataCategory`/`LegalBasis` taxonomy mismatch
  makes the Data Inventory Create/Edit form largely non-functional.** `DataInventoryValidators.
  cs:16-17,19-20`: `ValidDataCategories = ["Personal","Sensitive","Financial","Health",
  "Behavioral","Technical","Legal"]`; `ValidLegalBases = ["Consent","Contract",
  "LegalObligation","VitalInterests","PublicTask","LegitimateInterests"]` (note plural
  "Interests"). Cross-referenced against:
  - The Domain entity's own doc comment (`DataInventoryItem.cs:36`): `"Contact", "Identity",
    "Financial", "Behavioral", "Technical"` — a **fourth**, still-different vocabulary.
  - `DataInventorySeeder.cs:17-21`: actual seeded rows use `DataCategory` values `"Contact"`,
    `"Profile"`, `"Security"`, `"Financial"` and `LegalBasis` values `"contract"`,
    `"legal_obligation"`, `"consent"` (lowercase) — **none of the lowercase LegalBasis values
    match the validator's PascalCase allow-list**, meaning even editing one of the 5 seeded
    platform rows (which pre-fills the current value) would fail server-side validation on
    resubmission of the unchanged value.
  - Frontend dropdown (`useInventoryViewModel.ts:103-110`): `["Contact","Profile","Financial",
    "Security","Organisation","Content"]` for category — only `"Financial"` is in the backend's
    allow-list; the other 5 options a user can pick all produce a 400 from
    `CreateDataInventoryCommandValidator`/`UpdateDataInventoryCommandValidator`.
  - Frontend dropdown (`useInventoryViewModel.ts:118-125`) for legal basis: `[...,
    "LegitimateInterest"]` (**singular**) vs backend's `"LegitimateInterests"` (**plural**) — this
    one option also always fails validation.

  Net effect: selecting 5 of 6 category options, or the one mismatched legal-basis option, in the
  Create/Edit form yields a hard `400` from FluentValidation. Only `Financial`+one of the 5
  correctly-matching legal-basis options actually succeeds. This is 100%-reproducible, not an
  edge case — full details/citations also in §5.
- **CONFIRMED — HIGH SIGNIFICANCE — retention `RetentionCategory` picker is functionally inert
  and silently miscategorizes every policy.** `CreateRetentionPolicyCommandHandler.cs:82-84`:
  ```
  Category = Enum.TryParse<RetentionCategory>(request.Category, true, out var c) ? c :
  RetentionCategory.AuditLogs,
  ```
  `RetentionCategory` enum (`ComplianceEnums.cs:50-60`) only has 8 members: `UserProfile,
  AuditLogs, LoginHistory, Invoices, Subscriptions, ConsentRecords, SessionData, AnalyticsData`.
  The frontend's Create/Edit dropdown (`useRetentionViewModel.ts:71-76`) offers `["PersonalData",
  "FinancialData","AuditLogs","MarketingData"]` — only `"AuditLogs"` is a real enum member; the
  other 3 fail `Enum.TryParse` and **silently fall back to `RetentionCategory.AuditLogs` with no
  error returned to the caller** (unlike the DataInventory case, this doesn't 400 — it silently
  persists the wrong category). Net effect: **no matter which of the 4 dropdown options a tenant
  admin picks, the created policy is always categorized `AuditLogs`.** An admin who believes
  they've configured retention for "Marketing Data" has silently created a duplicate/conflicting
  AuditLogs policy instead, while their actual intended data category remains unconfigured — a
  genuine compliance-integrity risk, not merely a UI bug. This compounds with a second,
  independent defect in the Infrastructure layer that makes the *correctly*-categorized case
  (`ConsentRecords`) unreachable too — see §3.
- **VERIFIED — commands carry no trusted/client-supplied TenantId for the mutation paths that
  matter.** `UpdateDataInventoryCommand`/`DeleteDataInventoryCommand` have no `TenantId` field —
  ownership is checked against `ICurrentUser.TenantId` directly (above).
  `UpdateRetentionPolicyCommand`/`DeleteRetentionPolicyCommand` *do* carry a `TenantId` field, but
  it is always stamped server-side from `currentUser.TenantId` at the controller
  (`ComplianceRetentionController.cs:48,80,94`), never taken from the request body — confirmed by
  reading the controller. `CreateDataInventoryCommandHandler.cs:18`:
  `TenantId = request.TenantId == Guid.Empty ? null : request.TenantId` — this **does** correctly
  distinguish `Guid.Empty` from `null` (turns a system-caller's `Guid.Empty` sentinel into a
  proper global-row `null`) — contrast this care with `RetentionPolicySeeder`'s failure to do the
  same, §3.
- **UNRESOLVED — MINOR — `AddConsentPurposeCommandHandler.cs:12-33` has no existence check on
  `RegulationProfileId` before insert.** Unlike `UpdateConsentPurposeCommandHandler.cs:17-20`/
  `RemoveConsentPurposeCommandHandler.cs:17-20` (both fetch-then-check), `AddConsentPurpose`
  constructs and inserts a `ConsentPurpose` referencing whatever `RegulationProfileId` the
  controller decrypted from the route, with no `regulationRepo.GetByIdAsync(...)` check first.
  `ConsentPurposeConfiguration.cs:23-26` declares a required FK (`OnDelete: Cascade`) to
  `RegulationProfile` — a syntactically-valid-but-nonexistent regulation id would pass the
  controller's `TryDecrypt`+`Guid.Empty` check, then hit an uncaught `DbUpdateException` on
  `SaveChangesAsync`, which (matching the exact, already-documented systemic gap in CustomFields'
  own audit) is not in `DomainExceptionHandler`'s known-type list and would surface as a generic
  500 rather than 404. Not tenant-isolation-relevant (Regulations are platform-global); same
  minor/secondary severity class as CustomFields' own race-condition-create finding.
- **VERIFIED — exception-driven control flow.** No handler in this module calls the throwing
  `.Decrypt(...)` — every id decryption observed across all 24 command files and all 7
  controllers uses `.TryDecrypt(...)` with an explicit `?? Guid.Empty` / `Guid.Empty` check. This
  reconfirms and substantially broadens the prior partial audit's PASS verdict for this dimension
  — see §6 for the full reconciliation.
- **VERIFIED — pagination capping.** `ComplianceDsrController.GetDsrList:41`,
  `ComplianceReportsController.GetReports:38`, `ComplianceRetentionController.
  GetRetentionExecutions:68`, `ComplianceDataInventoryController.GetDataInventory:47` all clamp
  `pageSize = Math.Min(pageSize, 100)` at the Host layer before the query executes.

## 3. Infrastructure Layer

Files read in full: `ComplianceDbContext.cs`, all 10 `Persistence/Configurations/*.cs`,
`Persistence/Repositories/ComplianceDomainRepositories.cs`, `ComplianceUnitOfWork.cs`,
`ComplianceModuleSeeder.cs` + all 4 files in `Persistence/Seeding/`, all 6
`BackgroundJobs/*.cs`, both files in `Compliance/` (the anonymizer/provider adapters),
`Providers/{ComplianceFeatureProvider,ComplianceMenuProvider,CompliancePermissionProvider}.cs`,
`DependencyInjection.cs`, all 3 providers' `Init` + `UpdateEntitiesInheritance` +
`SnakeCaseNamingConventionCatchup` migrations (index/FK sections). Also read shared
`Core.Infrastructure/Database/BaseDbContext.cs` (tenant-filter expression-building code, not
just its doc comments) and `Core.Infrastructure/Persistence/Repositories/Repository.cs`, and
`Core.Infrastructure/Services/CurrentUserService.cs` + `QuartzRecurringJobAdapter.cs` to verify
background-job tenant-context behavior empirically rather than assume it.

- **VERIFIED (mechanism precisely traced, not assumed) — the ambient tenant filter's exact
  behavior for both nullable and non-nullable `TenantId` columns.** `BaseDbContext.
  ApplyTenantFilterForEntity` builds `(Guid?)e.TenantId == null || (Guid?)e.TenantId ==
  CurrentTenantId` for every entity with a `TenantId` property of CLR type `Guid` or `Guid?`
  (`BaseDbContext.cs:277-297`, `324-327`), converting non-nullable `Guid` via `Expression.
  Convert` (`BaseDbContext.cs:365-367`). For non-nullable-TenantId entities (`DataSubjectRequest`,
  `ConsentRecord`, `ConsentSnapshot`, `RetentionPolicy`, `ComplianceReport`) the `== null` branch
  is permanently unsatisfiable (a converted non-null `Guid` can never equal CLR `null`), so the
  filter correctly collapses to `TenantId == CurrentTenantId`. This confirms: (a) ordinary
  tenant-scoped reads/writes on these 5 entities are correctly isolated by the ambient filter
  alone; (b) a caller with `CurrentTenantId == null` (no drill-down) sees **zero** rows of these
  types through any filtered query path, not "all tenants" — see the cross-reference below.
- **CRITICAL — ROOT CAUSE of the DSR cross-tenant finding (§2) — `GetWithHistoryForUpdateAsync`
  unconditionally bypasses the tenant filter, with a stale doc comment that misattributes why.**
  `ComplianceDomainRepositories.cs:172-176`:
  ```
  public async Task<DataSubjectRequest?> GetWithHistoryForUpdateAsync(Guid id, CancellationToken
  ct = default)
      => await context.Set<DataSubjectRequest>()
          .IgnoreQueryFilters()
          .Include(d => d.StatusHistory.OrderByDescending(h => h.OccurredAt))
          .FirstOrDefaultAsync(d => d.Id == id, ct);
  ```
  The doc comment at lines 138-143 claims this (and 3 sibling methods) "back DSR background jobs
  (DsrExecutionJob, DsrEscalationJob, DsrExportCleanupJob)". **Traced every real call site
  (grepped the whole backend, not assumed):** `DsrEscalationJob.cs:92` is the only genuine
  background-job caller (legitimate — confirmed by reading `DsrEscalationJob.ExecuteAsync`,
  which has no HttpContext). The other three callers are **`ReviewDsrCommandHandler.cs:19`,
  `CancelDsrCommandHandler.cs:19`, `ConfirmErasureCommandHandler.cs:18`** — ordinary
  HTTP-request-driven command handlers, **not background jobs** (confirmed: `DsrExecutionJob`
  doesn't call this method at all — it uses the separately-`IgnoreQueryFilters`'d
  `GetApprovedForExecutionAsync`, `ComplianceDomainRepositories.cs:144-151`, which is itself
  correctly justified since it *is* a real background job). The doc comment's premise is simply
  wrong for 3 of its 4 real callers, and this appears to be exactly how the bug shipped
  unnoticed: `IgnoreQueryFilters()` was applied to a shared method whose majority of callers
  needed it, without recognizing that doing so also silently strips **tenant** isolation (not
  just soft-delete filtering) for the HTTP-path callers, none of which compensate with their own
  ownership check (§2). **Additionally, none of these 4 blocks filter `!IsDeleted`** either
  (contrast `GetApprovedForExecutionAsync`'s explicit `&& !d.IsDeleted`, line 148) — low-impact
  in practice since no command in this module ever soft-deletes a `DataSubjectRequest`.
- **VERIFIED — full exploitability characterization for the DSR cross-tenant finding.**
  `GetDsrList` (`ComplianceDsrController.cs:42`) and `GetDsrByIdQueryHandler`'s repository call
  (`GetWithHistoryAsync`, `ComplianceDomainRepositories.cs:164-167`, **no** `IgnoreQueryFilters`)
  are both correctly tenant-scoped, so a tenant admin cannot discover a foreign tenant's DSR
  encrypted id through this module's own list/detail endpoints — exploitation requires an
  out-of-band id source (shared support tooling, logs, a session with drill-down history, etc.).
  This narrows practical in-app discoverability but does not reduce the code-level severity: this
  recovery's own prior findings (F-25, F-28) were classified and fixed as real defects under an
  identical "requires the caller to already have a foreign id" reachability profile.
  `ConfirmErasureCommandHandler.cs:25` (`dsr.ErasureConfirmed = true`) is the most severe
  sub-case: a confirmed-but-cross-tenant DSR is later picked up by the legitimately-cross-tenant
  `DsrExecutionJob.ExecuteErasureAsync` (`DsrExecutionJob.cs:117-158`), which will actually
  execute real anonymization against the foreign tenant's data subject via the
  `IUserDataAnonymizer` fan-out once `Approved`+`ErasureConfirmed`+past grace period — chaining an
  authorization gap into genuine cross-tenant data mutation, CLAUDE.md's own named P0 category
  ("cross-tenant access").
- **CRITICAL — SEPARATE FINDING, directly on-point for "does erasure/anonymization actually
  cascade correctly" — `ComplianceUserDataAnonymizer`/`ComplianceUserDataProvider` silently
  process zero rows in every context they are actually invoked from.** Rigorously verified, not
  speculative:
  1. `IUserDataAnonymizer`/`IUserDataProvider` (the interfaces these two classes implement) are
     consumed **only** by `DsrExecutionJob` and `RetentionEnforcementJob` — grepped the entire
     backend (`IUserDataAnonymizer|IUserDataProvider` → 10 files total; only these two jobs call
     the interface methods).
  2. Both are genuine Quartz-scheduled background jobs with **no HttpContext**:
     `QuartzRecurringJobAdapter.Execute` (`QuartzRecurringJobAdapter.cs:47-61`) creates a plain DI
     scope and calls `job.ExecuteAsync(...)` — no HttpContext simulation, no system-user seeding
     of any kind.
  3. `CurrentUserService` (`CurrentUserService.cs:42`): `private ClaimsPrincipal? User =>
     _httpContextAccessor.HttpContext?.User;` — with no HttpContext, `User` is `null`, so
     `TenantId` (`CurrentUserService.cs:68-81`, via `ContextTenantId` then `_claimTenantId`,
     both `User?.FindFirst(...)`-derived) resolves to `null` with certainty in every background
     job execution, for every job in the codebase, not just Compliance's.
  4. `ComplianceDbContext`'s ambient tenant filter is therefore always `TenantId == null` inside
     these two jobs — and per the §3 finding above, this **never matches any row** of
     `DataSubjectRequest`/`ConsentRecord`/`ConsentSnapshot` (all non-nullable `TenantId`).
  5. **5 of the 6 direct LINQ query blocks in these two classes never call
     `.IgnoreQueryFilters()`**, and therefore always match **zero rows** when actually invoked:
     - `ComplianceUserDataProvider.cs:26-39` (`DataSubjectRequests`, export)
     - `ComplianceUserDataProvider.cs:46-62` (`ConsentRecords`, export)
     - `ComplianceUserDataProvider.cs:69-80` (`ConsentSnapshots`, export)
     - `ComplianceUserDataAnonymizer.cs:30-37` (`DataSubjectRequests`, erasure-anonymize)
     - `ComplianceUserDataAnonymizer.cs:40-47` (`ConsentRecords`, erasure-anonymize)
     - `ComplianceUserDataAnonymizer.cs:73-78` (`ConsentRecords`, retention-anonymize,
       `EnforceRetentionPolicyAsync`'s `"ConsentHistory"` branch)
     Only `EnforceRetentionPolicyAsync`'s `"DSRHistory"` branch (`ComplianceUserDataAnonymizer.
     cs:88-94`) correctly calls `.IgnoreQueryFilters()` — proving the author *was* aware of the
     pattern, just applied it to 1 of 6 near-identical blocks in the same two files.
  6. **Net effect:** when a GDPR/CCPA **Export** DSR executes, the Compliance module's own
     `ExportUserDataAsync` always returns an entirely empty `data` dictionary (all three
     `if (X.Count > 0)` guards false) — the export the data subject receives never contains their
     DSR history, consent ledger, or consent snapshots, despite the module's explicit purpose
     (`ComplianceUserDataProvider.cs:9-10`: *"Covers: Data Subject Requests history, Consent
     ledger, and Consent snapshots"*). When an **Erasure** DSR executes, the module's own PII
     (DSR `SubjectEmail`/`RequesterNotes`, ConsentRecord `IpAddress`/`UserAgent`) is **never
     actually anonymized** — `AnonymizationResult(Success: true, fieldsAnonymized: 0)` is
     returned and reported as a completed module execution (`DsrExecutionJob.cs:138-141`) despite
     doing nothing. **This is a 100%-certain, every-single-time defect** in the real runtime
     path — not conditional on any attacker action — and is the single most on-point finding for
     the task's explicit instruction to scrutinize whether "erasure/anonymization requests
     actually cascade correctly."
  7. **Compounding, independent defect:** even the one *correctly*-written branch
     (`EnforceRetentionPolicyAsync`'s `"DSRHistory"` check) is separately unreachable — see next
     finding.
- **CRITICAL — `EnforceRetentionPolicyAsync`'s category string-matching can never be satisfied by
  any real `RetentionCategory` value, making Compliance's own retention-triggered anonymization
  permanently dead code.** `ComplianceUserDataAnonymizer.cs:69,83`: `if (category ==
  "ConsentHistory") {...} else if (category == "DSRHistory") {...}` — compared against the actual
  `RetentionCategory` enum (`ComplianceEnums.cs:50-60`): `UserProfile, AuditLogs, LoginHistory,
  Invoices, Subscriptions, ConsentRecords, SessionData, AnalyticsData`. **Neither `"ConsentHistory"`
  nor `"DSRHistory"` is a member of this enum** (`ConsentRecords` is the closest, not
  `ConsentHistory`; there is no DSR-related member at all). `RetentionEnforcementJob.cs:45` calls
  `anonymizer.EnforceRetentionPolicyAsync(policy.TenantId, policy.Category.ToString(), ...)` —
  `policy.Category.ToString()` can only ever produce one of the 8 real enum names, **never**
  either string this method checks for. Combined with the §2 finding that the Category picker
  itself always silently produces `RetentionCategory.AuditLogs` regardless of user selection,
  this means: Compliance's contribution to automated retention enforcement (anonymizing expired
  consent/DSR data per tenant policy) cannot fire for **any** tenant, under **any**
  configuration, ever — the string literals checked don't correspond to reality, independent of
  and in addition to the missing-`IgnoreQueryFilters()` defect above.
- **VERIFIED — F-77 backend half is present and correct in current source.**
  `GetDataInventoryQueryHandler.cs:25-29`: `new DataInventoryItemResponse(enc.Encrypt(i.Id), ...,
  i.TenantId == null)` — the 10th positional argument correctly computes `IsGlobal` from
  `TenantId == null`, matching `DataInventoryItemResponse`'s `bool IsGlobal` field
  (`ComplianceDtos.cs:251`).
- **UNRESOLVED — MINOR — `RetentionPolicySeeder.cs:17-23` seeds 3 rows with `TenantId =
  Guid.Empty`, which — given the filter mechanism proven above — makes them permanently
  unreachable through the app's normal query paths.** Comment claims *"Tenant = Guid.Empty to act
  as system templates"* (line 16), but `(Guid?)Guid.Empty` converted per the filter's own
  expression-building logic is never equal to CLR `null`, and no real tenant's
  `CurrentTenantId` will ever literally equal `Guid.Empty` — so `TenantId == CurrentTenantId`
  never matches for any genuine caller either. These 3 seeded "UserProfile"/"AuditLogs"/
  "Invoices" template policies are orphaned dead data, unreachable via
  `GetRetentionPoliciesQueryHandler`/`RetentionPolicyRepository.GetByTenantAsync`. Contrast with
  `CreateDataInventoryCommandHandler.cs:18`'s correct `request.TenantId == Guid.Empty ? null :
  request.TenantId` handling of the identical `Guid.Empty`-vs-`null` distinction — the seeder was
  written without that same care.
- **VERIFIED — uniqueness indexes correct and provider-consistent across all 3 providers**
  (matches the CustomFields template's own established provider-nuance pattern). Compared
  `Init` migrations line-by-line: SqlServer (`20260608212845_Init.cs:413-418`) and Oracle
  (`20260608212931_Init.cs:413-418`) both add `filter: "[TenantId] IS NOT NULL"` /
  `filter: "\"TENANTID\" IS NOT NULL"` to `DataInventoryItems`' composite unique index
  (TenantId+ModuleName+EntityName+FieldName); PostgreSQL (`20260608213017_Init.cs:413-417`) has
  no such filter. This is correct, not drift: Postgres unique indexes already treat NULL as
  distinct per-row by default, SQL Server/Oracle do not. All other indexes
  (`ConsentPurposes.RegulationProfileId+Key`, `ConsentSnapshots.TenantId+SubjectId+PurposeId`,
  `DsrModuleExecutions.DataSubjectRequestId+ModuleName`, `RegulationProfiles.Code`) match 1:1
  across all 3 providers, differing only in the established per-provider casing convention
  (PascalCase/snake_case/UPPERCASE). The most recent migration
  (`SnakeCaseNamingConventionCatchup`, dated 2026-08-03, one day before this audit) is a
  mechanical table/column/index/FK rename with no dropped or orphaned index — read the PostgreSQL
  variant in full and cross-checked every `RenameIndex`/`AddForeignKey` pair; internally
  consistent. This module's schema drift is already tracked separately at
  `reports/SCRIPE_EF_Core_PostgreSQL_Oracle_Migration_Drift_Scoping_and_Remediation_Plan.md`
  (present but unread — out of this module audit's scope; noted for cross-reference only).
- **VERIFIED — feature/permission/menu providers self-consistent.**
  `CompliancePermissionProvider.cs` emits exactly the 16 `compliance_*` permissions the 7
  controllers reference via `[PermissionRequired(...)]` (cross-checked every controller action in
  §4 against this file) — no orphaned or missing permission. None of the `PermissionDefinition`
  records carry any platform-only/tenant-only distinction field — confirmed by reading the record
  shape — so every `compliance_*` permission (including `compliance_dsr.review/.cancel/.execute`,
  central to the DSR finding above) is structurally an ordinary, tenant-role-assignable
  permission, not inherently platform-restricted. `ComplianceMenuProvider.cs` routes
  (`/compliance`, `/compliance/dsr`, `/compliance/consent`, `/compliance/data-inventory`,
  `/compliance/retention`, `/compliance/regulations`, `/compliance/reports`) match real frontend
  pages (confirmed in §5).
- **VERIFIED — soft-delete cleanup job has no per-entity opt-out mechanism.**
  `SoftDeleteCleanupJob<TContext>.BuildFkSafeOrder()` (`Core.Infrastructure/BackgroundJobs/
  SoftDeleteCleanupJob.cs:177-186`) auto-discovers **every** `ISoftDeletable` entity in the
  DbContext's EF model via reflection, with the only override point being
  `GetCustomCleanupOrder()` (not used by `ComplianceSoftDeleteCleanupJob.cs:32-38`, left as the
  default `null`/commented-out). This directly substantiates the §1 `ConsentRecord` finding: there
  is no code-level mechanism in this codebase to exclude an entity from the 30-day hard-delete
  sweep once it implements `ISoftDeletable`, which `ConsentRecord` does despite its own doc
  comment's claim to the contrary.

## 4. Host Layer

All 7 controllers read in full: `ComplianceConsentController.cs`, `ComplianceDashboardController.
cs`, `ComplianceDataInventoryController.cs`, `ComplianceDsrController.cs`,
`ComplianceRegulationsController.cs`, `ComplianceReportsController.cs`,
`ComplianceRetentionController.cs`.

- **VERIFIED — authorization present on every action.** All 7 controllers carry `[Authorize]`;
  5 of 7 (`Regulations`, `Reports`, `Retention`, `DataInventory`, `Dashboard`) additionally carry
  `[AdminOnly]`; `Consent`/`Dsr` do not (intentionally — both expose genuine self-service
  end-user actions: `POST /compliance/dsr/me`, `GET/POST /compliance/consent/me`, correctly
  ungated by `[AdminOnly]` since an ordinary end-user JWT must reach them). Every action beyond
  the two self-service ones carries a `[PermissionRequired("compliance_*.*")]` matching
  `CompliancePermissionProvider.cs` exactly (§3). All 7 controllers carry
  `[EnableRateLimiting("per-user")]`, a real defined policy (established elsewhere in this
  recovery).
- **VERIFIED — malformed-id handling is uniformly correct across all 7 controllers.** Every
  single id-accepting action (~20 across all 7 files) follows the identical pattern:
  `var xId = idEnc.TryDecrypt(id) ?? Guid.Empty; if (xId == Guid.Empty) return BadRequest(new
  { error = "Invalid ... ID format." });` — non-throwing, graceful 400. Zero exceptions to this
  pattern found. This reconfirms and substantially broadens the prior partial audit's
  encrypted-id PASS verdict — see §6.
- **VERIFIED — `GetDsrList`/`GetDashboard` correctly scope non-superadmins.**
  `ComplianceDsrController.cs:42`: `var tenantId = currentUser.IsSuperAdmin ? (Guid?)null :
  currentUser.TenantId;` — an ordinary tenant admin's `tenantId` is always their own, never
  client-influenced. Same pattern at `ComplianceDashboardController.cs:34`.
- **UNRESOLVED — MINOR — DSR mutation endpoints flatten every error type to HTTP 400, including
  NotFound.** `ReviewDsr` (`ComplianceDsrController.cs:123`), `CancelDsr` (line 164),
  `ConfirmErasure` (line 136) all use `result.IsSuccess ? NoContent() : BadRequest(new { error =
  result.Error.Message })` — a genuinely-missing DSR (`Error.NotFound`, e.g.
  `ReviewDsrCommandHandler.cs:20`) is reported as 400, not 404. Cosmetic; matches the same minor
  status-code-mapping class CustomFields' own audit flagged for its `GetCustomField` handler
  (inverse direction — that one over-used 404, this one under-uses it).
- **VERIFIED — `GetRegulationById` gracefully handles 3 different id formats without throwing.**
  `GetRegulationByIdQueryHandler.cs:25-34`: tries `TryDecrypt` first, falls back to
  `Guid.TryParse` (legacy plain-GUID support), falls back to a code lookup
  (`GetByCodeAsync(request.Id.ToUpperInvariant())`) — all three paths are non-throwing; only a
  clean `NotFound` results if all three fail (line 36-37).
- **VERIFIED — `DownloadReport`/`DownloadExport` (DSR) correctly delegate all format logic to the
  Application layer** (`ComplianceReportsController.cs:57-90`, `ComplianceDsrController.
  cs:140-152`) — no format-building logic leaks into the controller, matching this codebase's
  own stated architecture convention (doc comment at `DownloadComplianceReportQueryHandler.
  cs:11-14`).

## 5. Frontend

Files read in full across all 7 sub-areas: every `*View.tsx`/`*ViewModel.ts(x)`/
`*Repository.ts`/`*Service.ts`/`*Mapper.ts`/`*Models.ts`/`*.endpoints.ts`/`*.entities.ts` file,
plus `permission-constants.ts`, `di.ts`, and the `en` locale files for `inventory`/`dsr`. Also
read shared `@core/interfaces/common.interface.ts` (`PagedResult<T>` shape) and
`@core/common/zod-utils.ts` (`safeParseApiResponse` semantics — critical to one finding below).

- **VERIFIED — F-61 `deleteService` fix is present and correct in current source.**
  `useInventoryViewModel.ts:162-164`: `deleteService: async (id: string) => { await
  inventoryRepository.delete(id); }`, and `getActions` (lines 165-179) wires both Edit → `vm.
  openEditModal(item)` and Delete → `handleDelete`, gated on `!!tenantCode &&
  hasPermission(SYSTEM_PERMISSIONS.COMPLIANCE_DATA_INVENTORY_MANAGE)`. Not merely claimed —
  read directly.
- **VERIFIED — F-77 frontend half is present and correct in current source.**
  `InventoryView.tsx:77-85` renders an `isGlobal` column with a `Badge` (`t("compliance.global")`
  / `t("common.tenant")`); `InventoryItem.ts:15,53-55` declares and exposes `isGlobal`;
  `InventoryMapper.ts:23,44` validates and maps it via Zod (`z.boolean().optional().default(false)`
  — defensively defaulted, not required, but present and wired end-to-end).
- **CRITICAL — CONFIRMED — same three-way `DataCategory`/`LegalBasis` taxonomy mismatch as §2,
  frontend side.** `useInventoryViewModel.ts:103-110` (category options: `Contact, Profile,
  Financial, Security, Organisation, Content`) and `:118-125` (legal-basis options ending in
  `LegitimateInterest`, singular) vs backend's validator allow-lists (§2). Notably, the *locale*
  file (`inventory.en.ts:15-31,45-58`) has much broader coverage — `categories` includes
  `Financial`, `Behavioral`, `Technical` (which DO match the backend validator) alongside
  `Contact`/`Profile`/`Security` (which match the seeded data instead), and `legalBases` defines
  both PascalCase (`Consent`/`Contract`/...) and lowercase/snake_case (`consent`/`contract`/
  `legal_obligation`/...) variants of the same keys, evidently added to safely *display*
  whatever raw string the API happens to return — but this broader locale coverage was never
  reconciled back into the actual `<select>` dropdown options, which remain the narrow,
  mismatched list. This is evidence the taxonomy drift was partially noticed at some point
  (locale keys added) without the underlying root cause (backend validator vs. frontend options
  vs. seeded data vs. Domain doc comment, 4 distinct vocabularies total) ever being fixed.
- **CRITICAL — CONFIRMED — `DsrRepository.getById()` silently discards every field unique to the
  DSR detail response; the entire DSR detail page renders with defaults regardless of what the
  backend sends.** Traced precisely, not assumed:
  1. `DsrMapper.ts` exports exactly one method, `toEntity(model: DsrModel)`, used by **both**
     `DsrRepository.getAll` (line 27) **and** `DsrRepository.getById` (line 33) — there is no
     separate detail-mapping method.
  2. `DsrMapper.toEntity`'s Zod schema, `DsrModelSchema` (`DsrMapper.ts:18-34`), only declares the
     10 list-row fields (`id, subjectEmail, subjectType, requestType, status, regulationCode,
     deadline, daysRemaining, slaPercent, createdAt` + a few list-irrelevant optionals) — it has
     no knowledge of `dsrDeadlineDays, assignedToAdminId, exportFileUrl, erasureConfirmed,
     erasureExecuteAfter, requesterNotes, statusHistory, moduleExecutions`.
  3. `safeParseApiResponse` (`@core/common/zod-utils.ts:23-41`) calls `schema.safeParse(data)`
     and, on success, returns `result.data` — Zod's default `z.object({...})` behavior **strips
     any key not declared in the schema** from its parsed output.
  4. Even independent of Zod's stripping, `DsrMapper.toEntity`'s explicit object-literal
     construction (`DsrMapper.ts:43-59`) only copies the same 10-ish base fields into `data:
     DataSubjectRequestData` — it never references `validated.statusHistory` etc. even by name.
  5. `DataSubjectRequest`'s own getters for the 8 detail-only fields
     (`DataSubjectRequest.ts:140-165`) all read via `(this.data as any).xxx ?? <default>` — since
     `this.data` never had these keys populated (steps 3-4), every one of these getters *always*
     returns its fallback: `0`, `null`, `false`, `[]`.
  6. A dedicated, correctly-shaped `DsrDetailModel` interface **does exist**
     (`DsrModels.ts:50-59`, extends `DsrModel` with exactly the 8 missing fields) — grepped its
     name across the entire Compliance frontend module: it is declared once and referenced
     **nowhere else**. `IDsrService.getById`/`DsrService.getById`
     (`IDsrService.ts:11`/`DsrService.ts:35-37`) are both typed to return the plain `DsrModel`,
     not `DsrDetailModel` — the richer type was evidently intended but never wired in.
  7. **Concrete, 100%-reproducible consequences for `/compliance/dsr/{id}`** (`DsrDetailView.
     tsx`): the status-history timeline (`DsrDetailTimeline`) always renders empty
     (`dsr.statusHistory` is always `[]`); module executions (`DsrModuleExecutions`) always
     render empty; `dsr.canDownloadExport` (`DataSubjectRequest.ts:171-173`: `requestType ===
     "Export" && status === "Completed" && !!exportFileUrl`) is **always false** because
     `exportFileUrl` is always `null` — the Download button (`DsrDetailView.tsx:144-155`) never
     appears, even for a genuinely completed Export DSR whose file the backend has ready;
     `dsr.assignedToAdminId`, `dsr.requesterNotes`, `dsr.erasureExecuteAfter`,
     `dsr.dsrDeadlineDays` are all always their empty defaults. `dsr.canConfirmErasure` happens
     to still work correctly by coincidence (it only depends on `requestType`/`status`, both of
     which *are* in the base schema, plus `erasureConfirmed` — whose always-`false` default
     happens to make `!erasureConfirmed` always `true`, which is directionally safe but for the
     wrong reason). This reproduces on every single visit to any DSR detail page, with certainty
     — no attacker action, race condition, or edge case required.
- **UNRESOLVED — MEDIUM — `RegulationView.tsx`'s permission-gating rationale is based on an
  incorrect data-model assumption.** Comment at `RegulationView.tsx:36`: *"Super Admin has no
  tenantCode — regulations are tenant-scoped so only tenant admins can write"* — but §1/§3
  confirm `RegulationProfile`/`ConsentPurpose` have **no** `TenantId` at all; they are genuinely
  platform-global catalog data (a single global `Code` uniqueness namespace,
  `RegulationProfileConfiguration.cs:21`). `canCreate`/`canUpdate` (lines 39-40) are gated on
  `hasRegulationManage && !!tenantCode` — net effect: a SuperAdmin (no `tenantCode`) is blocked
  from the Create/Edit UI for genuinely global data, while any ordinary tenant-context admin
  holding `compliance_regulations.manage` (an ordinary, tenant-assignable permission per §3) can
  edit platform-wide catalog data through the UI. Not a backend security gap (the backend's own
  `[AdminOnly]` + permission check is the real boundary and is unaffected either way) but a
  concrete, backwards UI-gating decision built on a wrong belief about the data model.
- **VERIFIED — loading/empty/error states are genuinely distinct across all 7 sub-views.**
  Every view (`InventoryView` via `GenericCrudView`, `DsrView` via `GenericCrudView` + 2 modals,
  `ConsentView`, `ComplianceDashboardView`, `RegulationView`, `ReportsView`, `RetentionView`)
  renders a dedicated `Skeleton`-based loading block, a dedicated `ErrorMessage` with retry, and
  a dedicated `EmptyState` as three visually distinct branches — confirmed by reading each view's
  render logic directly (e.g. `ConsentView.tsx:228-266`, `ComplianceDashboardView.tsx:157-186`,
  `RegulationView.tsx:142-167`).
- **VERIFIED — DTO/shape match is otherwise solid** for Dsr (list+detail base fields), Consent,
  Dashboard, Reports, and Regulations — compared every `*Model.ts` interface field-by-field
  against its corresponding backend DTO record. Minor, currently-harmless gaps only: `DsrModel.
  submittedAt`/`reviewedBy` are declared but never actually sent by either `DsrListResponse` or
  `DsrDetailResponse` (dead-but-unused optional fields, nothing reads them incorrectly);
  `DataInventoryItemResponse`'s anonymous-object envelope
  (`GetDataInventoryQueryHandler.cs:31-37`: `{items, totalCount, page, pageSize}`) has no
  `totalPages`/`hasNextPage`/`hasPreviousPage`, which the frontend's generic `PagedResult<T>`
  interface (`common.interface.ts:12-20`) declares — currently non-crashing since
  `useInventoryViewModel.ts:44-48` computes `pagesCount` itself from `totalCount`/`pageSize`
  rather than reading those fields; same latent-lie pattern already documented and accepted
  elsewhere in this recovery (F-21/F-22/CustomFields' own P3).
- **VERIFIED — systemic "SuperAdmin sees empty, not cross-tenant, without drill-down" UX gap,
  one root cause, three call sites** (functional, not security — fails closed). `GetDsrList`
  (`ComplianceDsrController.cs:42`), `GetDashboard` (`ComplianceDashboardController.cs:34`), and
  `GetDataInventory` (`ComplianceDataInventoryController.cs:48`, for real per-tenant rows) all
  pass `null`/no-tenant intending "SuperAdmin sees everything," per their own doc comments (e.g.
  `GetDataInventoryQuery.cs:6`: "Pass TenantId = null only for SuperAdmin cross-tenant views") —
  but per §3's proven filter mechanism, a caller with no ambient tenant (`CurrentTenantId ==
  null`, i.e. no `X-Tenant-Context` drill-down) sees **only** genuinely-global (`TenantId=null`)
  rows for `DataInventoryItem`, and **zero** rows at all for `DataSubjectRequest`/
  `ConsentSnapshot` (which have no null-tenant rows to match). The frontend's `DsrFilterBar`/
  dashboard/inventory pages have no code-level awareness of this — a SuperAdmin visiting these
  pages without first drilling into a specific tenant sees an empty state that looks
  indistinguishable from "no data," not "you must select a tenant first."
- **VERIFIED — minor, low-severity: `SubmitDsrModal.tsx:23-27` offers a `"PDPA"` regulation
  option that has no seeded backend counterpart.** `RegulationProfileSeeder.cs` only ever seeds
  `GDPR`/`CCPA` (`RegulationProfileSeeder.cs:17-47`). Selecting `PDPA` and submitting fails
  gracefully with `Error.NotFound("Regulation profile not found")`
  (`SubmitDsrCommandHandler.cs:44-46`) — not a crash, just a guaranteed dead-end option in the
  form.
- **VERIFIED — `di.ts` wiring is complete and correct for all 7 sub-modules** — every
  Service→Repository pair is constructed and exposed through `complianceContainer`, matching the
  interfaces each viewmodel actually consumes (cross-checked all 7 `use*ViewModel` files' imports
  against `di.ts:14-137`).
- **VERIFIED — Consent purposeId round-trips correctly encrypted, no accidental
  decrypt/re-encrypt mismatch.** `ConsentRepository.recordConsent`/`withdrawConsent`
  (`ConsentRepository.ts:24-30`) pass `purposeId` straight through untouched; the value
  originates from `GetMyConsentQueryHandler`'s `enc.Encrypt(s.PurposeId)`
  (`GetMyConsentQueryHandler.cs:24`) and is decrypted correctly server-side via `idEnc.
  TryDecrypt(request.PurposeId)` (`ComplianceConsentController.cs:41`).

## 6. Non-existent / foreign-tenant / malformed id handling

Traced every id-scoped endpoint across all 7 controllers (not sampled):

- **Malformed id (not a valid encrypted payload), ALL 7 controllers, ~20 actions:** uniformly
  `TryDecrypt(...) ?? Guid.Empty` → `if (== Guid.Empty) return BadRequest(...)` — **VERIFIED
  clean, no exceptions found.** This substantially broadens and reconfirms the prior partial
  audit's narrower grep-based claim (`--include="*Handler.cs"` only): this pass read every
  Command/Query handler file *and* every Controller action directly, and found zero throwing
  `.Decrypt(` call sites anywhere in the module, Host layer included. **PASS, strengthened.**
- **Genuinely non-existent id (validly-encrypted, no matching row):**
  - `GetDsrById`, `GetReportById`, `GetRegulationById` — all resolve via a plain
    `GetByIdAsync`/`GetWithHistoryAsync` (no `IgnoreQueryFilters`) and return a clean
    `Error.NotFound` on a `null` result. **VERIFIED — no existence leakage** (same response shape
    whether the row never existed or belongs to another tenant, since the ambient filter makes a
    foreign row invisible the same way a nonexistent row is).
  - `UpdateDataInventoryItem`/`DeleteDataInventoryItem`,
    `UpdateRetentionPolicy`/`DeleteRetentionPolicy` — explicit ownership re-check collapses
    "doesn't exist," "belongs to another tenant," and (for DataInventory) "is a global row a
    plain tenant admin must not touch" into the identical `NotFound`/`Forbidden` response.
    **VERIFIED — no existence leakage.**
  - `ReviewDsr`/`CancelDsr`/`ConfirmErasure` — **NOT verified clean.** A foreign-tenant DSR id is
    NOT treated the same as a nonexistent one: both currently "succeed" at the fetch step (the
    query literally ignores tenant scope), and the *only* thing standing between "nonexistent"
    and "belongs to a different tenant" is that the former returns `null` (→ `NotFound`) while
    the latter returns a real, fully mutable entity. This is the direct behavioral manifestation
    of the §2/§3 critical finding — **existence-leakage is not the concern here, unauthorized
    cross-tenant mutation is.**
- **Foreign-tenant id specifically, all other endpoints (Consent, DataInventory read, Reports,
  Retention, Regulations):** **VERIFIED safe** — every read/write path other than the DSR trio
  above either relies on the proven-correct ambient filter alone (non-nullable TenantId
  entities) or carries an explicit post-fetch ownership check (nullable TenantId entities). No
  second instance of the DSR pattern (IgnoreQueryFilters + no compensating check) was found
  anywhere else in the module — confirmed by grepping `IgnoreQueryFilters` across the entire
  `Compliance.Infrastructure` tree (7 call sites total, enumerated and individually
  characterized in §3: 5 legitimate background-job-only methods, 1 legitimate-for-its-real-caller-
  but-shared-into-HTTP-handlers method (the DSR one), 0 others).

## 7. Exit Gate

**NOT YET PASS.**

This module's core design (tenant+global-row mixing via nullable `TenantId` on
`DataInventoryItem`, the ambient EF tenant filter, the id-encryption boundary, and most
individual CRUD handlers) is sound and, in several places, demonstrably careful (e.g. the
`Guid.Empty`-vs-`null` handling in `CreateDataInventoryCommandHandler`, the explicit
tenant-ownership guards on DataInventory/Retention Update/Delete). However, the following
findings block PASS, ordered by severity:

1. **[CRITICAL] Cross-tenant DSR mutation.** `ReviewDsrCommandHandler.cs:19`,
   `CancelDsrCommandHandler.cs:19`, `ConfirmErasureCommandHandler.cs:18` all fetch via
   `DataSubjectRequestRepository.GetWithHistoryForUpdateAsync`
   (`ComplianceDomainRepositories.cs:172-176`, unconditional `.IgnoreQueryFilters()`) with zero
   compensating tenant-ownership check, unlike every sibling mutation handler in this module.
   Gated only by ordinary tenant-assignable permissions. `ConfirmErasure` chains into real
   cross-tenant data anonymization via the legitimately-cross-tenant `DsrExecutionJob`. (§2, §3,
   §4, §6)
2. **[CRITICAL] Compliance's own GDPR Export/Erasure/Retention-anonymization contribution is a
   100%-certain silent no-op in its real runtime path.** `ComplianceUserDataProvider`/
   `ComplianceUserDataAnonymizer` query `ComplianceDbContext` without `.IgnoreQueryFilters()` in
   5 of 6 blocks, but are only ever invoked from genuine background jobs
   (`DsrExecutionJob`/`RetentionEnforcementJob`) where `ICurrentUser.TenantId` is always `null` —
   rigorously traced through `CurrentUserService`/`QuartzRecurringJobAdapter`. Every Export DSR
   returns an empty Compliance data section; every Erasure DSR leaves Compliance's own PII
   un-anonymized; both report `Success: true`. (§3)
3. **[CRITICAL] Retention-category taxonomy is non-functional across 3 independent, mutually
   inconsistent vocabularies** (backend enum vs. frontend dropdown vs. the anonymizer's own
   string checks) — the Retention Policy category picker always silently persists `AuditLogs`
   regardless of user selection, and even a correctly-`ConsentRecords`-tagged policy could never
   match `EnforceRetentionPolicyAsync`'s `"ConsentHistory"`/`"DSRHistory"` checks, which aren't
   real enum names. (§2, §3, §5)
4. **[CRITICAL] Data Inventory Create/Edit form is largely unusable** — 5 of 6 category options
   and 1 of 6 legal-basis options in the frontend dropdown are rejected by the backend's
   FluentValidation allow-list, which itself disagrees with both the seeded reference data and
   the Domain entity's own doc comment (4 total, mutually-incompatible vocabularies). (§2, §5)
5. **[CRITICAL] DSR detail page silently discards every backend-provided detail field** — status
   history, module executions, export-file availability (Download button never appears),
   assigned admin, erasure-execute-after, requester notes — on every single visit to
   `/compliance/dsr/{id}`, because `DsrRepository.getById()` reuses the list-row mapper/schema
   and the purpose-built `DsrDetailModel` type is dead code, never wired to the actual
   service/repository interfaces. (§5)
6. **[IMPORTANT] DSR review audit trail is corrupted for every review action** —
   `ReviewDsrCommandHandler.cs:44` hardcodes `FromStatus = DsrStatus.InReview` when the real
   prior status is always `Pending` (nothing in the module ever transitions a DSR to `InReview`).
   (§2)
7. **[IMPORTANT] `ConsentRecord`'s documented immutability is not code-enforced**, and the
   generic 30-day soft-delete cleanup job has no per-entity opt-out — latent, not yet triggered,
   but a real gap in an entity explicitly documented as an immutable legal audit trail. (§1, §3)
8. **[MEDIUM] `RegulationView.tsx` gates Create/Edit backwards relative to the actual (global,
   not tenant-scoped) data model**, blocking SuperAdmins and permitting ordinary tenant admins to
   edit platform-wide catalog data via the UI. (§5)
9. **[MINOR] `RetentionPolicySeeder.cs`'s 3 seeded "system template" rows are unreachable dead
   data** (`Guid.Empty` used where the filter mechanism requires `null`). (§3)
10. **[MINOR] Secondary/cosmetic, do not block PASS on their own but should be cleaned up
    alongside the above:** DSR mutation endpoints flatten NotFound to HTTP 400 instead of 404
    (§4); `AddConsentPurposeCommandHandler` has no existence check on `RegulationProfileId`
    before a required-FK insert, same class as CustomFields' own documented
    race-condition-create gap (§2); the `SuperAdmin sees empty rather than cross-tenant without
    drill-down` UX gap recurs at 3 call sites (§5); `SubmitDsrModal`'s "PDPA" option has no
    seeded backend counterpart and always fails gracefully (§5); `GetWithHistoryForUpdateAsync`/
    `GetExpiredExportsAsync` omit `!IsDeleted` filtering, low-impact since nothing soft-deletes a
    `DataSubjectRequest` today (§3).

**Confirmed genuinely clean, no fix needed:**
- Encrypted-id call-site classification — reconfirmed and substantially broadened (every
  handler + every controller action read directly, not just grepped): zero throwing `.Decrypt(`
  sites anywhere in the module. (§2, §4, §6)
- F-35/F-42/F-77/F-61 fixes — all four independently re-verified present and correct in current
  source, not taken on trust from commit messages. (§2, §3, §5)
- Tenant isolation for every mutation path *other than* the DSR trio (DataInventory, Retention,
  Consent, Reports) — explicit ownership checks or the proven-correct ambient filter, verified
  directly. (§2, §6)
- Uniqueness-index parity across all 3 DB providers — correct, provider-appropriate, not drift.
  (§3)
- Loading/empty/error state distinctness across all 7 frontend sub-views. (§5)
- `di.ts` wiring completeness across all 7 sub-modules. (§5)

**To reach PASS:** fix #1 (add the same tenant-ownership guard `UpdateDataInventoryCommandHandler`
already uses to all 3 DSR mutation handlers, or stop using the `IgnoreQueryFilters`'d repository
method for HTTP-path callers and add a dedicated tenant-scoped variant); fix #2 (add
`.IgnoreQueryFilters()` to the 5 identified query blocks in `ComplianceUserDataProvider`/
`ComplianceUserDataAnonymizer`, mirroring the one branch that already does it correctly); fix #3
and #4 (pick one canonical taxonomy per field — almost certainly the backend FluentValidation
allow-list, since it's what actually persists — and reconcile the frontend dropdowns, the Domain
doc comments, and the seeders to match it); fix #5 (write a real `DsrDetailMapper`/wire
`DsrDetailModel` through `IDsrService`/`IDsrRepository.getById`); fix #6 (use `dsr.Status` instead
of the hardcoded `DsrStatus.InReview`). Then re-verify with fresh unit tests for the DSR
tenant-ownership guard and the anonymizer/provider row-matching, plus a manual smoke test of the
Data Inventory and Retention Policy Create forms and the DSR detail page.
