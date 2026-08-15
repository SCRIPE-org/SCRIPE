# Marketplace Module — Forensic Audit (COMPLETE, all 7 dimensions)

**Scope:** `SCRIPE-Backend/src/Modules/Marketplace/` (Marketplace.Domain, Marketplace.Application,
Marketplace.Infrastructure), `SCRIPE-Backend/src/Host/API/Controllers/Marketplace/` (6 controllers),
`SCRIPE-Frontend/src/modules/marketplace/marketplace/` (6 sub-areas: app-listings, categories,
developers, financials, reviews, submissions).

**Method:** Full read of every Domain/Application/Infrastructure/Host file in scope (no sampling
at the backend layer). Full read of every mapper/repository/service/interface/entity/viewmodel/view
file for all 6 frontend sub-areas. Read-only — no edits made. Two suspected findings were
investigated and **disproved** before being reported (see §Methodology) — flagged explicitly rather
than silently dropped, per the rigor standard.

**Deferred-module status, reconfirmed and sharpened:** Marketplace is business-deferred per
CLAUDE.md. This audit does not propose activating or expanding it. This pass **found the exact
mechanism** that makes it safe today (§3, §4) — previous partial audit correctly identified the
question ("confirm Marketplace.Enabled's actual seeded value") but had not yet traced it to ground.

---

## Methodology note: two hypotheses investigated and disproved

1. **Suspected 3rd occurrence of the `body`/`Content` mapper bug** (the task explicitly asked to
   hunt for this). `AppDetailView.tsx:439` reads `review.body`, which looked at first glance like
   the same bug F-74 fixed elsewhere. **Disproved**: `AppReviewData.body` (frontend domain entity,
   `reviews/src/domain/entities/AppReview.ts:18`) is the real, intentionally-named domain field —
   both `ReviewMapper.toEntity` (`reviews/src/data/mappers/ReviewMapper.ts:55`) and
   `ReviewsRepository`'s own private `map()` (`reviews/src/data/repositories/ReviewsRepository.ts:48`)
   correctly source it from the real backend field `content` (`d.content ?? ""`). No bug here.
2. **Suspected compile error**: `AppSubmissionConfiguration.cs:19` calls
   `builder.Property(x => x.Notes).HasMaxLength(2000)`, but the `AppSubmission` entity
   (`Marketplace.Domain/Entities/AppSubmission.cs`) declares no `Notes` property. **Disproved**:
   `Notes` is inherited from `Core.Domain.Primitives.Entity<TId>:19` (`[MaxLength(500)] public
   string? Notes { get; set; }`), the universal base class every entity in this codebase inherits.
   Verified with a forced `dotnet build --no-incremental` of `Marketplace.Infrastructure.csproj`
   (bypassing MSBuild's incremental-build cache, which had made the first, non-forced
   `scripe build backend` run too fast to trust on its own) — **0 errors, 0 warnings**. Full
   module (Domain → Application → Infrastructure) compiles clean against current source.

---

## 1. Domain Layer

Files read in full: all 13 entities (`AppListing`, `DeveloperProfile`, `DeveloperPayout`,
`AppPurchase`, `AppPricing`, `AppCategory`, `AppCategoryMapping`, `AppInstallCount`, `AppReview`,
`AppReviewReply`, `AppReviewTask`, `AppScreenshot`, `AppSubmission`), all 4 enums (`PayoutStatus`,
`PricingModel`, `ReviewTaskStatus`, `SubmissionStatus`), all 4 specifications, all 9 repository
interfaces, `GlobalUsings.cs`. Cross-read `Core.Domain/Primitives/Entity.cs` and
`AuditableEntity.cs` (the shared base classes) directly rather than assuming their shape.

- **VERIFIED — Money fields are `decimal`, always paired with a `Currency` string.**
  `AppPurchase.AmountPaid`/`Currency` (`AppPurchase.cs:20,23`), `AppPricing.Price`/`Currency`
  (`AppPricing.cs:18,21`), `DeveloperPayout.Amount`/`Currency` (`DeveloperPayout.cs:16,19`). No
  `float`/`double` money field anywhere in the module.
- **VERIFIED — Explicit, numbered enum values.** `PayoutStatus` (`Pending=0, Processing=1, Paid=2,
  Failed=3`), `PricingModel` (0–5), `ReviewTaskStatus` (0–4), `SubmissionStatus` (0–5) — all
  explicitly numbered, no implicit ordinal drift risk.
- **VERIFIED — Soft-delete via the universal `Entity<TId>` base** (`IsDeleted`, `IsActive`,
  `DeletedAt`, `DeletedBy`, `Core.Domain/Primitives/Entity.cs:13-16`), same
  `BaseDbContext.HandleAuditableEntities()`-intercepted pattern already verified sound for
  CustomFields — not independently re-derived here, same shared code path.
- **ARCHITECTURALLY SIGNIFICANT (not itself a defect, but the enabler of the §2 findings) — most
  Marketplace entities carry NO `TenantId` property at all.** Of the 13 entities, only
  `DeveloperProfile.TenantId` (`DeveloperProfile.cs:11`, non-nullable `Guid`), `AppReview.TenantId`
  (`AppReview.cs:14`), and `AppPurchase.TenantId` (`AppPurchase.cs:14`) declare a `TenantId`
  property. `AppListing`, `AppPricing`, `AppCategoryMapping`, `AppScreenshot`, `AppSubmission`,
  `AppReviewTask`, `AppReviewReply`, `AppCategory`, `AppInstallCount`, and `DeveloperPayout` do
  **not** — ownership for these instead flows through FK chains (e.g.
  `AppListing.DeveloperProfileId → DeveloperProfile.TenantId`). This is architecturally correct
  for a public storefront (any tenant/user should be able to browse any published listing) but it
  means (confirmed in §3) these entities receive **zero automatic DB-level tenant filtering** —
  100% of ownership enforcement for them has to happen in the Application layer. As documented in
  §2, for `AppListing` specifically, that enforcement does not exist.
- **VERIFIED — no invariant enforcement in entity constructors.** Same systemic, codebase-wide
  "pure data class" pattern already documented for CustomFields (`Entity<TId>` doc comment: "All
  behavior handled by services/interceptors"). Not a Marketplace-specific regression.
- **VERIFIED — `DeveloperPayout.ConcurrencyStamp`** (`DeveloperPayout.cs:40`) is a real,
  purpose-built optimistic-concurrency token (not inherited/generic) with a clear doc comment
  explaining the Pending→Processing double-claim race it closes — confirmed wired end-to-end at
  the EF-configuration and migration level in §3.
- **VERIFIED — no sibling handler shares the double-processing risk shape the old
  `ProcessPayoutCommandHandler` bug had (F-46/F-47).** Checked every other multi-step status
  transition in the module: the submission workflow (`Submitted→InAutomatedScan→InManualReview→
  Approved/Rejected/RevisionsRequested`) is always a single admin action per transition (Approve/
  Reject/RequestRevisions), never a "claim-then-process" two-phase sequence a second caller could
  race into; `AppReviewTask` similarly has no multi-step claim sequence. The `ConcurrencyStamp`
  pattern genuinely only needed to be added in one place, and it was.

## 2. Application Layer — the module's most significant findings live here

Files read in full: `Commands/MarketplaceCommands.cs`, `Commands/MarketplaceCommandHandlers.cs`
(all 17 handlers), `Commands/ProcessPayoutCommand.cs` + `ProcessPayoutCommandHandler.cs`,
`Queries/MarketplaceQueries.cs`, `Queries/MarketplaceQueryHandlers.cs` (all 13 handlers),
`DTOs/MarketplaceDTOs.cs`, `Validators/MarketplaceValidators.cs`, `Events/MarketplaceEvents.cs`
(Domain) + `Events/MarketplaceEventHandlers.cs` (Application), `Abstractions/IMarketplaceUnitOfWork.cs`,
`Abstractions/ISecurityScanService.cs`, `MarketplaceWebhookEventCatalog.cs`, `DependencyInjection.cs`,
`GlobalUsings.cs`. Cross-read `Core.Application/Behaviors/FeatureCheckBehavior.cs`,
`Core.Application/Authorization/PermissionAuthorizationHandler.cs`, and
`Identity.Infrastructure/Services/AdminSecurityService.cs`'s `ExtractTokenData` to verify — not
assume — how permission/feature checks actually resolve for this module (see §3/§4 for why this
matters).

### 2a. Cross-tenant / cross-developer IDOR on `AppListing` mutations — code-level P0/P1 shape

None of the six `AppListing`-mutating command handlers inject `ICurrentUser`, and (per §1)
`AppListing` has no `TenantId` for the DB's automatic tenant filter to key off — so nothing
anywhere in the stack checks that the caller actually owns the listing they are mutating:

- `UpdateAppListingCommandHandler.Handle` (`MarketplaceCommandHandlers.cs:169-191`) — loads by
  bare `Id`, applies Name/Tagline/Description/IconUrl/Version, saves. No ownership check.
- `PublishAppListingCommandHandler.Handle` (`:197-221`) — same gap.
- `UnpublishAppListingCommandHandler.Handle` (`:227-244`) — same gap.
- `FeatureAppListingCommandHandler.Handle` (`:250-267`) — same gap (arguably "Feature" is meant to
  be a platform-curation action anyway, but it is gated by the same tenant-assignable
  `applistings.update` permission as Update/Publish, not `[AdminOnly]` — see §4).
- `DeleteAppListingCommandHandler.Handle` (`:273-289`) — same gap.
- `SetAppPricingCommandHandler.Handle` (`:300-345`) — same gap; a caller can reprice any
  developer's app.

Traced to the Host layer and confirmed the gap is not caught there either: `AppCatalogController`'s
`Update`/`Publish`/`Unpublish`/`Feature`/`Delete`/`SetPricing` actions
(`AppCatalogController.cs:117-221`) decrypt the route id and forward directly to the command — no
`ICurrentUser`, no cross-check against `request` body ownership.

**Net effect (code-level): any caller holding the generic `applistings.update`/`applistings.delete`
permission can fully take over, reprice, publish/unpublish, feature, or delete *any other
developer's* app listing**, not just their own. This is the same defect class as an IDOR/cross-tenant
write — see §4's mitigating-context note for why this is not live-exploitable *today*.

### 2b. Client-supplied `TenantId`/`UserId`/`DeveloperProfileId` trusted with zero verification

Unlike CustomFields (which never accepts a client-supplied `TenantId` at all — always stamps it
server-side from `_currentUser.TenantId`), three Marketplace commands take tenant/user identity
straight from the request body and never cross-check it against the caller:

- **`RegisterDeveloperProfileCommand(Guid TenantId, ...)`** (`MarketplaceCommands.cs:14-25`) →
  `RegisterDeveloperProfileCommandHandler.Handle` (`MarketplaceCommandHandlers.cs:15-43`) — no
  `ICurrentUser` injected. The one existing safety check, `repo.GetByTenantIdAsync(request.TenantId,
  ct)` (duplicate-registration guard, `:23`), is itself scoped by the automatic tenant filter
  against the *caller's real* tenant (§3), not the spoofed `request.TenantId` — so if caller A
  (real tenant A) submits `TenantId = B`, the duplicate check silently sees zero rows (it's
  filtered to A's own data) and the spoofed row for tenant B is created. This both (a) lets a
  caller register/impersonate a developer profile under another tenant's identity, and (b) can be
  used to grief tenant B: once the spoofed row exists, tenant B's own later, genuine registration
  attempt (now correctly filtered to `CurrentTenantId=B`) finds the spoofed row and is rejected as
  a duplicate — permanently blocking B from ever registering for real. Host layer:
  `DeveloperProfileController.Register` (`DeveloperProfileController.cs:80-93`) only decrypts
  `request.TenantId`, never compares it to the caller's own tenant.
- **`CreateAppReviewCommand(Guid AppListingId, Guid TenantId, Guid UserId, ...)`**
  (`MarketplaceCommands.cs:153-163`) → `CreateAppReviewCommandHandler.Handle`
  (`MarketplaceCommandHandlers.cs:640-689`) — `TenantId` and `UserId` both taken verbatim from the
  request, no `ICurrentUser` check. `AppReviewController.Create` (`AppReviewController.cs:44-67`)
  only decrypts and forwards. A caller can post a review attributed to any tenant/user id of their
  choosing.
- **`PurchaseAppCommand(Guid AppListingId, Guid TenantId)`** (`MarketplaceCommands.cs:175-181`) →
  `PurchaseAppCommandHandler.Handle` (`MarketplaceCommandHandlers.cs:738-785`) — `TenantId` taken
  verbatim, creates a real `AppPurchase` financial record and increments the listing's
  `TotalInstalls`/`ActiveInstalls` counters under that spoofed tenant. `AppFinancialsController.
  Purchase` (`AppFinancialsController.cs:70-83`) only decrypts and forwards. **Flagged separately
  under Financial/Money-Correctness below** — the `AmountPaid` itself is server-derived from
  `AppPricing` (not attacker-controlled, that part is safe), but *who* the purchase/financial
  record is attributed to is fully attacker-controlled.
- **`CreateAppListingCommand`'s `DeveloperProfileId`** (`MarketplaceCommands.cs:45-54`) →
  `CreateAppListingCommandHandler.Handle` (`MarketplaceCommandHandlers.cs:105-164`) only checks
  the developer profile *exists* (`devRepo.GetByIdAsync`, `:115-117`), never that it belongs to the
  caller. Same trust gap as 2a, at creation time.

Also checked: `UpdateDeveloperProfileCommandHandler.Handle` (`MarketplaceCommandHandlers.cs:48-69`)
and `VerifyDeveloperCommandHandler.Handle` (`:75-95`) load `DeveloperProfile` by bare `Id` with no
explicit re-check either — **but this one is NOT exploitable**, because (per §3)
`DeveloperProfile.TenantId` is a real, non-nullable field and genuinely gets the automatic DB
tenant filter, so a foreign-tenant id simply resolves to nothing before the handler body ever runs.
Correcting the record here versus an earlier internal hypothesis during this audit.

### 2c. Mitigating context — traced, not assumed (see §3/§4 for the full chain)

All of the above requires the caller to actually hold a Marketplace permission string
(`applistings.create/update/delete`, `appreviews.create`, `apppurchases.create`,
`developerprofiles.create`). Traced end-to-end: **no admin of any role — including
SYSTEM_SUPER_ADMIN — can currently hold any of these strings**, because the permission catalog
rows they'd need to reference were never seeded (§3, §4). This makes every finding above a real,
proven code-level defect that is **not currently reachable through the live product**. It is not a
reason to leave them unfixed — see Exit Gate.

### 2d. Everything else in the Application layer — clean

- **VERIFIED — pagination capped.** `Math.Min(pageSize, 100)` applied consistently in
  `AppCatalogController.cs:35,41`, `DeveloperProfileController.cs:35,41`,
  `AppReviewController.cs:33,40`, `AppFinancialsController.cs:44,57` and `:94,102`,
  `AppSubmissionController.cs:37,42`. `AppCategoryController.GetAll` has no pagination
  (`AppCategoryController.cs:34-38`) — acceptable, categories are a small bounded taxonomy list by
  design (`AppCategorySeeder` seeds exactly 10).
- **VERIFIED — no exception-driven control flow.** Every handler returns `Result`/`Error`, not
  throws, for all expected failure paths (not-found, conflict, validation) — consistent with the
  rest of the codebase.
- **VERIFIED — `ProcessPayoutCommandHandler` (F-46/F-47 fix) reconfirmed structurally sound**
  (`ProcessPayoutCommandHandler.cs:41-101`): Pending-state guard (`:47-48`) → Processing transition
  with a fresh `ConcurrencyStamp` (`:54-55`) → `SaveChangesAsync` wrapped in a `catch (Exception ex)
  when (ex.GetType().Name == "DbUpdateConcurrencyException")` (`:60-73`, matched by type name
  because `Marketplace.Application` deliberately has no compile-time EF Core reference, same
  documented convention as `Identity.Application`'s `TransferAdminCommandHandler`) → returns
  `Error.Conflict` on a lost race → Paid transition, with a `Failed`-state fallback on any
  exception (`:84-96`, closing the F-47 "PayoutStatus.Failed never assigned" gap). No further gap
  found on re-inspection.
- **VERIFIED — FluentValidation validators** (`MarketplaceValidators.cs`, all 12 classes) only
  check presence/format/range, never authorization — correct layering, consistent with the rest of
  the codebase; also confirms `RegisterDeveloperProfileCommandValidator`/
  `CreateAppReviewCommandValidator`/`PurchaseAppCommandValidator` genuinely validate (not reject) a
  client-supplied `TenantId`/`UserId` (`NotEmpty()` only), corroborating §2b.

## 3. Infrastructure Layer

Files read in full: `Persistence/MarketplaceDbContext.cs`, all 13 `EntityConfigurations/*.cs`, all
9 `Repositories/*.cs`, `Persistence/MarketplaceUnitOfWork.cs`, `Persistence/ProviderDbContexts.cs`,
`Persistence/MarketplaceModuleSeeder.cs`, `Persistence/Seeding/AppCategorySeeder.cs`, all 3
`BackgroundJobs/*.cs`, all 3 `Providers/*.cs`, `Services/ManifestSecurityScanner.cs`,
`DependencyInjection.cs`, `MarketplaceDbContextFactory.cs`. Spot-checked all 3 providers'
migrations for specific index/column claims (not a full line-by-line 3-provider diff). Cross-read
`Core.Infrastructure/Database/BaseDbContext.cs`'s `ApplyTenantFilters`/`ApplyTenantFilterForEntity`/
`CreateTenantIdExpression` directly.

### 3a. THE central finding of this audit — permission/menu/feature providers are never registered

`Marketplace.Infrastructure/DependencyInjection.cs:94-99`:

```csharp
// Register permission + menu providers (auto-discovered by DatabaseSeeder at startup)
// The DatabaseSeeder calls GetServices<IModulePermissionProvider>() and
// GetServices<IModuleMenuProvider>() — no manual edits to PermissionSeeder.cs needed.
// services.AddSingleton<IModulePermissionProvider, MarketplacePermissionProvider>();
// services.AddSingleton<IModuleMenuProvider, MarketplaceMenuProvider>();
// services.AddSingleton<IModuleFeatureProvider, MarketplaceFeatureProvider>();
```

All three lines are commented out. Repo-wide grep across all 16 modules confirms this is
**deliberate and consistent**: every other module (CustomFields, Communication, WorkManagement,
Analytics, ResourceSchedulingBooking, Integrations, OrganizationCore, Hrms, FacilityOperations,
Identity, Entitlements, Media, PartyKernel, Compliance) has these three lines active. The **only**
other module with the identical pattern is `Plugins.Infrastructure/DependencyInjection.cs:98-100`
— the other business-deferred module. This is the mechanism, not a coincidence.

Traced the real-world consequence precisely, not assumed:

- `DatabaseSeeder` (`Identity.Infrastructure/Persistence/DatabaseSeeder.cs:60`) discovers
  permission providers via `.ServiceProvider.GetServices<IModulePermissionProvider>()`. Since
  `MarketplacePermissionProvider` is never registered, its entire catalog — every
  `applistings.*`/`appsubmissions.*`/`developerprofiles.*`/`appreviews.*`/`apppurchases.*`/
  `developerpayouts.*` permission definition in `MarketplacePermissionProvider.GetPermissions()`
  (`Providers/MarketplacePermissionProvider.cs:35-65`) — is **never inserted into the `Permissions`
  table**.
- `PermissionAuthorizationHandler.HandleRequirementAsync`
  (`Core.Application/Authorization/PermissionAuthorizationHandler.cs:25-72`) does a strict
  `permissions.Contains(requirement.Permission)` check (`:68`) against a per-admin `HashSet<string>`
  built by `AdminPermissionCache`/`AdminSecurityService.ExtractTokenData`
  (`Identity.Infrastructure/Services/AdminSecurityService.cs:27-31`):
  `activeRoles.SelectMany(ar => ar.Role.RolePermissions).Select(rp =>
  $"{rp.Permission.Resource}.{rp.Permission.Action}")` — a pure DB join. **There is no wildcard,
  no `SYSTEM_SUPER_ADMIN` bypass, no `"*"` shortcut anywhere in this chain.** A role can only
  "have" a permission string if a `RolePermissions` row actually references a `Permission` row
  that exists.
- Since no `Permission` rows exist for any Marketplace resource, no `RolePermissions` row can
  reference them either — **no admin of any role, including SYSTEM_SUPER_ADMIN, can ever hold any
  Marketplace permission string.** Every `[PermissionRequired("...")]`-gated action across all 6
  Marketplace controllers is therefore permanently unreachable (403) today, regardless of role.
- Same mechanism separately blocks `MarketplaceMenuProvider` (workspace/menu entries never appear
  in navigation) and `MarketplaceFeatureProvider` (`Marketplace.Enabled` and its 4 sibling feature
  flags are never seeded either — though this is moot, since the permission wall above is hit
  first for every write path, and reads are equally permission-gated).

**This is a materially safer form of "deferred" than a runtime feature flag**: reactivating it
requires an actual code change (uncomment 3 lines) + redeploy, not a togglable per-tenant admin
setting. But it is a **single point of failure** protecting a module full of the real, live-when-
enabled P0/P1-class defects documented in §2. Recorded as the load-bearing fact behind this
module's current "safe" classification — not previously nailed down this precisely (the prior
partial audit had correctly flagged the *question* but not yet the mechanism).

### 3b. Tenant filter mechanics — verified directly, not assumed

`BaseDbContext.ApplyTenantFilters` (`Core.Infrastructure/Database/BaseDbContext.cs:277-297`) is
reflection-based on any property literally named `"TenantId"` of CLR type `Guid` or `Guid?`
(`:281,284`) — confirmed it applies uniformly regardless of nullability via `CreateTenantIdExpression`
(`:352-368`), which wraps a non-nullable `Guid` property access in `Expression.Convert(..., typeof(
Guid?))` so the `TenantId == null OR TenantId == CurrentTenantId` filter body type-checks either way.

- **VERIFIED — filter genuinely applies to the 3 entities that declare `TenantId`**:
  `DeveloperProfile`, `AppReview`, `AppPurchase`. A foreign-tenant `DeveloperProfile` id and a
  genuinely-nonexistent one both resolve identically to "no row" before any handler logic runs.
- **VERIFIED — filter does NOT apply to the other 10 entities** (no `TenantId` property to key
  off) — this is the direct cause of §2a's `AppListing` finding: nothing at any layer stops a
  foreign-developer id from resolving successfully.

### 3c. Money/schema correctness — verified

- **VERIFIED — decimal precision configured everywhere money is stored**:
  `AppPricing.Price` `HasPrecision(18,4)` (`AppPricingConfiguration.cs:20`), `AppPurchase.AmountPaid`
  `HasPrecision(18,4)` (`AppPurchaseConfiguration.cs:19`), `DeveloperPayout.Amount`
  `HasPrecision(18,4)` (`DeveloperPayoutConfiguration.cs:22`); all three `Currency` columns capped
  at `HasMaxLength(3)` (ISO 4217).
- **VERIFIED — `DeveloperPayout.ConcurrencyStamp` is a real EF concurrency token**:
  `builder.Property(x => x.ConcurrencyStamp).IsConcurrencyToken()`
  (`DeveloperPayoutConfiguration.cs:26`) — the F-46/F-47 fix is not merely a plain column, it
  genuinely participates in EF's optimistic-concurrency `WHERE` clause. Confirmed present in all 3
  providers' migration histories via a dedicated `AddDeveloperPayoutConcurrencyStamp` migration
  (SqlServer `20260803120055`, PostgreSql `20260803120112`, Oracle `20260803120129`).
- **VERIFIED — uniqueness constraints, cross-checked against all 3 providers where cited**:
  `AppListing.PluginId` unique (`AppListingConfiguration.cs:28`); `AppCategory.Slug` unique
  (`AppCategoryConfiguration.cs:25`); `DeveloperProfile.TenantId` unique — **directly verified
  `unique: true` present in both the PostgreSql Init migration
  (`Migrations/PostgreSql/20260608213215_Init.cs:500-504`, index `IX_DeveloperProfiles_tenant_id`)
  and the Oracle Init migration
  (`Migrations/Oracle/20260608213144_Init.cs:500-504`, index `IX_DeveloperProfiles_TENANTID`)** —
  an initial narrow grep missed these due to provider-specific casing and returned a false
  "missing" signal that was chased down and disproved before being reported; `AppCategoryMapping`
  composite `(AppListingId, AppCategoryId)` unique (`AppCategoryMappingConfiguration.cs:29`);
  `AppPurchase (TenantId, AppListingId)` unique — the documented H-08 fix
  (`AppPurchaseConfiguration.cs:30-32`) — corroborated via the EF configuration and the master
  ledger's explicit note, not independently re-diffed byte-for-byte across all 3 provider migration
  files the way the DeveloperProfile index above was.
- **VERIFIED — no cross-module FK/navigation.** `AppListing.PluginId`/`AppSubmission.PluginVersionId`
  are plain `Guid` columns with no `.HasOne(...)` pointing outside Marketplace's own entity set —
  confirmed by reading every `EntityConfigurations/*.cs` file; all `HasOne`/`HasForeignKey` pairs
  reference only other Marketplace entities.
- **VERIFIED — `PayoutBatchJob` correctly bypasses the tenant filter where it must**
  (`BackgroundJobs/PayoutBatchJob.cs:59-60`): `context.AppPurchases.IgnoreQueryFilters()`, with an
  inline comment explaining that this background job runs with no `HttpContext`/`CurrentTenantId`,
  so the automatic filter would otherwise silently exclude every real tenant's purchases from the
  monthly payout aggregation. Also correctly uses the existing `IDistributedLock` pattern (`:36-45`,
  "G26") to prevent concurrent execution across scaled instances — consistent, good precedent-reuse.
- **VERIFIED — soft-delete cleanup job registered**: `MarketplaceSoftDeleteCleanupJob :
  SoftDeleteCleanupJob<MarketplaceDbContext>` (`BackgroundJobs/MarketplaceSoftDeleteCleanupJob.cs:20`),
  registered as `IAutoRegisteredJob` (`DependencyInjection.cs:69-71`).
- **VERIFIED — build hygiene.** Forced clean rebuild (`dotnet build --no-incremental`) of
  `Marketplace.Infrastructure.csproj` (transitively Domain + Application + Core): **0 errors, 0
  warnings**. See §Methodology for why this was specifically forced rather than trusted from the
  first, cache-eligible `scripe build backend` run.
- **Schema-naming drift (repo-wide, previously flagged, not re-litigated here):** the
  `SnakeCaseNamingConventionCatchup` migrations for PostgreSql (`20260803183729`) and Oracle
  (`20260803183821`) exist in the current migration history, consistent with the master ledger's
  claim that this repo-wide Finding-A drift was closed for all 16 modules including Marketplace —
  corroborated by direct file-listing, not independently re-diffed column-by-column.

## 4. Host Layer

Full read of all 6 controllers: `AppCatalogController.cs`, `AppCategoryController.cs`,
`AppFinancialsController.cs`, `AppReviewController.cs`, `AppSubmissionController.cs`,
`DeveloperProfileController.cs`.

- **VERIFIED, RECONCILED — the prior partial audit's "35 throwing-Decrypt sites" finding is fully
  resolved.** Every single id-decryption call site across all 6 controllers (35+ sites) now uses
  `idEncryption.TryDecrypt(...)` with an explicit `is null || == Guid.Empty` guard returning a
  clean `400`/`404` — reconfirmed by direct reading of every controller action, not trusted from
  the commit message alone. Example pattern, repeated consistently:
  `AppCatalogController.cs:72-74` (`GetById`), `:87-91` (`Create`, including a `foreach` loop over
  category ids each individually guarded), `DeveloperProfileController.cs:52-54,67-69,82-84,
  102-104,121-123`.
- **VERIFIED — `[Authorize]` + `[PermissionRequired(...)]` on every action, matching
  `MarketplacePermissionProvider`'s catalog string-for-string** — but per §3a, these permission
  strings can currently never be granted to anyone.
- **VERIFIED — no controller cross-checks a client-supplied `TenantId`/`DeveloperProfileId`/
  `UserId` against the caller's identity.** None of the 6 controllers inject `ICurrentUser` at all
  — confirmed by reading every constructor (`ISender mediator, IIdEncryptionService idEncryption`
  only, in all 6). This is the Host-layer half of §2b/§2a's finding: the gap is not "maybe caught
  one layer up" — it genuinely does not exist anywhere in the request pipeline.
- **GOOD PATTERN — `AppCatalogController.SetPricing`** (`AppCatalogController.cs:201-220`)
  independently decrypts both the route `id` and the body's `request.AppListingId`, then explicitly
  rejects a mismatch (`:209-210`, `"Route ID does not match body AppListingId."`) — defensive,
  prevents route/body id confusion. Worth noting as a positive pattern other controllers in this
  codebase don't all have.
- **GOOD PATTERN — `AppFinancialsController.ProcessPayout`** (`AppFinancialsController.cs:116-127`)
  correctly distinguishes `NotFound` from other errors (`result.Error.Code == "NotFound" ?
  NotFound(...) : BadRequest(...)`) — contrast positively against the CustomFields audit's flagged
  "catch-all-404" anti-pattern; this module does it right in at least this one spot.
- **MINOR — every other action uniformly maps all non-success `Result`s to `BadRequest` (400)**,
  never distinguishing `Conflict`→409 or `Forbidden`→403 (e.g. `AppCatalogController.cs:112,132,
  147,162,177,192,217`; same shape across all 6 controllers). Same systemic, low-severity pattern
  already flagged for CustomFields — not a Marketplace-specific regression, but present here too.
- **MINOR — doc-comment/enforcement mismatch.** `AppFinancialsController.GetPurchases`
  (`:35-38`, "Platform admin only") and the class-level summary (`:16-22`, "platform admin") are
  not backed by an `[AdminOnly]` attribute anywhere — enforcement is purely the fine-grained
  permission (currently unseeded, so moot today, but would matter the instant §3a's gap closes: a
  tenant-scoped role could in principle be granted `apppurchases.view`/`developerpayouts.process`
  and see cross-tenant purchase data / process any developer's payout, since nothing but the
  permission string itself restricts it to platform scope).

## 5. Frontend

Full read of every mapper, model, repository, service, endpoint file, interface, domain entity,
viewmodel, view, and reusable component across all 6 sub-areas (app-listings, categories,
developers, financials, reviews, submissions), plus the shared `di.ts`,
`permission-constants.ts`, `index.ts`.

### 5a. Previously-reported fixes — all reconfirmed genuinely present and correct

- **F-57** (`AppListingMapper.ts`) — reconfirmed field-by-field against the real backend
  `AppListingResponse`/`AppListingListResponse` DTOs (independently re-read in §2, not trusted from
  the fix's own comments): `screenshots[]` not `screenshotUrls`, `categoryNames[]` not
  `categoryName`, `pricing.currency` nested not top-level, `tags`/`publishedAt`/`billingInterval`/
  `nameAr`/`descriptionAr`/`categoryId`/`updatedAt` all correctly confirmed nonexistent and
  honestly defaulted (`AppListingMapper.ts:57-104`).
- **F-58** (developer picker for payouts) — reconfirmed real and necessary:
  `GetDeveloperPayoutsQuery(Guid DeveloperProfileId, ...)` genuinely has no "all developers" mode
  server-side (`MarketplaceQueries.cs:82-83`), so `FinancialsView.tsx:117-134`'s `Select` picker
  feeding `useFinancialsViewModel.ts:16,36-40`'s `enabled: !!developerProfileId` gate is the
  correct fix, not a workaround.
- **F-59** (purchase mapper + dead duplicate DTO) — reconfirmed consolidated: `FinancialMapper.ts:8`
  re-exports `PurchaseDto`/`PayoutDto` from the single canonical source
  (`IFinancialsService.ts:18-45`) rather than duplicating; field bridging (`amountPaid→amount`,
  `purchaseDate→purchasedAt`) matches the real backend `AppPurchaseResponse` shape.
- **F-60** (submission status enum translation) — reconfirmed correct against the real backend
  `SubmissionStatus` enum values: `STATUS_MAP` (`SubmissionMapper.ts:62-69`) maps
  `Submitted→Pending, InAutomatedScan/InManualReview→UnderReview, Approved→Approved,
  Rejected→Rejected, RevisionsRequested→RevisionsRequested` — exact match.
- **F-73** (developer revenue → "unavailable" not $0.00) — reconfirmed:
  `DevelopersRepository.ts:69-70` defaults `totalRevenue`/`currency` to `null`;
  `DeveloperProfile.revenueLabel` (`DeveloperProfile.ts:69-75`) renders `"—"` for `null`.
- **F-74** (review body ← Content) — reconfirmed on **both** copies: the live
  `ReviewsRepository.ts:40-52` private `map()` and the standalone `ReviewMapper.ts:45-59` both
  correctly read `d.content`. See also §Methodology — this audit specifically re-checked for a
  *third* occurrence and found none.
- **F-75** (`isTogglingFeatured` double-click guard) — reconfirmed wired:
  `AppListingsView.tsx:86` passes `isTogglingFeatured={vm.isTogglingFeatured}` into
  `AppListingCard`, which disables the Feature button (`AppListingCard.tsx:145`).
- **F-76** (Request Revisions / Reject confirmation) — reconfirmed genuinely robust, not just
  present: `SubmissionsView.tsx` requires a non-empty `Textarea` note
  (`disableConfirm={notes.trim().length === 0}`, `:187`) before either action fires, both
  mutations independently `isPending`-guarded (`:188`).
- **F-93** (per-currency revenue charts) — reconfirmed: `groupPurchasesByCurrency`
  (`FinancialsView.tsx:205-217`) genuinely groups and never sums across currencies; each currency
  gets its own `RevenueChart` with a real `Intl`-resolved symbol (`currencyPrefix`, `:225-238`), no
  FX conversion attempted.

### 5b. New findings — undiscovered sibling mismatches and a live functional break

- **HIGH SIGNIFICANCE — write-side sibling of F-57, never fixed.**
  `CreateAppListingPayload` (`app-listings/src/domain/interfaces/IAppListingsService.ts:14-27`) and
  `IAppListingsRepository.create()`'s parameter shape
  (`app-listings/src/domain/interfaces/IAppListingsRepository.ts:40-55`) — plus the matching
  `UpdateAppListingPayload`/`.update()` — are shaped for a contract the backend does not have:
  - **Missing two backend-REQUIRED fields**: `pluginId` (required constructor parameter on
    `CreateAppListingRequest`, `MarketplaceDTOs.cs:160-169`; no default) is absent from
    `CreateAppListingPayload` entirely; `tagline` (required on both Create *and* Update —
    `CreateAppListingCommandValidator`/`UpdateAppListingCommandValidator` both call
    `RuleFor(x => x.Tagline).NotEmpty()`, `MarketplaceValidators.cs:73-75,98-100`) is absent from
    both payload interfaces.
  - **Sends four fields the backend has never had**: `nameAr`, `descriptionAr`, a singular
    `categoryId`, `tags` — the real backend fields are `Name`/`Description` only (no Arabic
    variants) and a plural `CategoryIds` list (`MarketplaceDTOs.cs:160-169,177-184`) — the exact
    same fabricated-field family F-57 fixed on the read side.
  - **Currently unreachable, not currently breaking a live user flow**: grep-confirmed there is no
    Create-listing or Edit-listing form/dialog component anywhere under `app-listings/` (the
    complete file listing has no `CreateAppListingDialog.tsx`/equivalent); `AppListingsView.tsx`
    and `AppDetailView.tsx` only ever call `publish`/`unpublish`/`toggleFeatured`/`delete` — never
    `create`/`update`. These two repository methods are dead code today. They are wired
    end-to-end and would fail immediately (missing-required-field validation error at minimum) the
    moment either a create/edit form is built against this interface as-is, or §3a's permission
    gap is ever closed and something calls these endpoints directly (e.g. via API/Postman).
- **HIGH SIGNIFICANCE — live functional break in the standalone Reviews moderation page.**
  `useReviewsViewModel.ts:24` calls `reviewsRepository.getAll({ page, pageSize: 20 })` — **no
  `appListingId`.** The backend query it hits, `GetAppReviewsQuery(Guid AppListingId, int Page, int
  PageSize)` (`MarketplaceQueries.cs:66-67`, non-nullable), is backed by
  `AppReviewController.GetByListing`'s required `[FromQuery] string appListingId` parameter
  (`AppReviewController.cs:30-38`, no default, no `?`) with an explicit `BadRequest` guard on a
  missing/invalid value (`:37-38`). Traced the actual request: `ReviewsService.getAll`
  (`ReviewsService.ts:24-35`) passes `appListingId: params.appListingId || undefined` into
  `buildUrl`, and `buildUrl` (`core/config/api-endpoints/_shared.ts:15-18`) drops any key whose
  value is `undefined` — confirmed by direct read, not assumed — so the real HTTP request is
  `GET /marketplace/reviews?page=1&pageSize=20`, with `appListingId` entirely absent. **The
  dedicated platform-admin "App Reviews" moderation screen (`ReviewsView.tsx`, routed at
  `/marketplace/reviews` per `MarketplaceMenuProvider.cs:139-148`) can never successfully load any
  reviews — it always 400s.** This is distinct from, and in addition to, the correctly-wired
  per-listing reviews tab inside `AppDetailView.tsx` (`useAppDetailViewModel.ts:37`, which *does*
  pass `appListingId: id` and works correctly). Confirmed this is a genuine backend/frontend
  capability mismatch, not a frontend bug alone: the backend genuinely has no "list all reviews
  across all listings" query — `GetAppReviewsQuery` was designed listing-scoped only, and the
  admin moderation page's own ViewModel was never updated to match. Currently masked by §3a's
  permission wall (nobody can reach this page today either), but would surface immediately once
  that gap closes.
- **Minor — another fabricated field, same family as F-57/the above, but harmless.**
  `DeveloperDto.logoUrl` (`developers/src/data/mappers/DeveloperMapper.ts:15`, also declared in
  `IDevelopersService.ts`) does not exist on either real backend DTO
  (`DeveloperProfileResponse`/`DeveloperProfileListResponse`, `MarketplaceDTOs.cs:19-46`) —
  confirmed harmless because `DevelopersView.tsx:65-70` never reads it (always renders a
  first-letter avatar fallback) and the mapper safely defaults it to `null`
  (`DeveloperMapper.ts:55`, `DevelopersRepository.ts:66`).
- **Minor — same pattern, also harmless.** `PayoutDto.stripeTransferId`
  (`IFinancialsService.ts:43`) exists on the backend detail DTO `DeveloperPayoutResponse` but
  **not** on `DeveloperPayoutListResponse` (`MarketplaceDTOs.cs:469-478`) — the shape actually
  returned by the only payout endpoint the frontend calls (`GetDeveloperPayoutsQuery`). Optional
  and safely null-defaulted (`FinancialMapper.ts:52`); not rendered as a hard requirement anywhere.
- **Minor — mismatched-domain inference, currently dead.** `FinancialMapper.toPricingModel(d.status)`
  (`FinancialMapper.ts:36,60-63`) passes the *purchase's payment-status* string (real values:
  `"Completed"`/`"Refunded"`/`"Pending"` per `AppPurchase.Status`, `AppPurchase.cs:26`) into a
  function that only recognizes the literal string `"Subscription"` — a category mismatch that
  will always resolve to `"OneTime"`, never reflecting the app's actual `PricingModel`. Confirmed
  currently harmless: `pricingModel` is computed onto the `AppPurchase` domain entity but never
  rendered anywhere in `FinancialsView.tsx`'s Purchases tab (only `appName`, `tenantName`,
  `amountLabel`, `purchasedAt` are shown, `FinancialsView.tsx:95-102`).
- **Minor UX inconsistency.** `AppPurchase.tenantName` is unconditionally `""` (real field does not
  exist on `AppPurchaseResponse`, `FinancialMapper.ts:33`) and **is** rendered directly
  (`FinancialsView.tsx:96`, `<p>{p.tenantName}</p>`) with no "—"/"unavailable" placeholder — renders
  as a blank line. Not misleading (unlike the original fabricated-$0.00 bug class), just
  inconsistent with this same module's own better-established pattern
  (`DeveloperProfile.revenueLabel`'s explicit `"—"` fallback).

### 5c. Dimension checks — loading/empty/error states, DTO shapes, wiring, dead strings

- **VERIFIED — loading/empty/error states are distinct across all 6 views.** Every view
  (`AppListingsView`, `AppDetailView`, `CategoriesView`, `DevelopersView`, `ReviewsView`,
  `SubmissionsView`, `FinancialsView`) uses a dedicated `Skeleton` loading state and a dedicated
  `EmptyState` empty state; `AppDetailView.tsx:78-87` additionally has a distinct error state with
  a "back to listings" recovery action — the most complete of the six.
- **VERIFIED — `page`/`pageNumber` naming is correct everywhere in this module.** Checked every
  repository/interface across all 6 sub-areas: the wire field `pageNumber` is never confused with
  the internal `page` variable name anywhere (e.g. `AppListingsRepository.ts:41`,
  `IReviewsRepository.ts:14`, `ISubmissionsRepository.ts:15`, `IDevelopersRepository.ts:15`,
  `IFinancialsRepository.ts:14,31`) — no CustomFields-style `page`/`pageNumber` DTO-shape bug found
  anywhere in Marketplace.
- **VERIFIED — Edit/Delete reachability, checked per sub-area:**
  - **Categories**: fully wired end-to-end — `CategoryFormDialog.tsx` handles both Create and Edit
    (`isEditMode` branch, `:77-96`), `useCategoriesViewModel.ts:91-97` routes to
    create/updateMutation correctly, Delete goes through a real `ConfirmationDialog`
    (`CategoriesView.tsx:135-150`). Payload shape (`CreateCategoryPayload`/`UpdateCategoryPayload`,
    `ICategoriesService.ts:23-40`) matches the real backend `CreateAppCategoryRequest`/
    `UpdateAppCategoryRequest` exactly. This is the one sub-area that gets it fully right and is a
    useful positive contrast against §5b's app-listings gap.
  - **App Listings**: Delete/Publish/Unpublish/Feature all reachable with proper
    `ConfirmationDialog`/pending-state guards (`AppListingCard.tsx:167-177`); **Create/Edit are not
    reachable from any UI** (§5b).
  - **Reviews**: Delete (moderation) reachable from both `ReviewsView.tsx` and the embedded tab in
    `AppDetailView.tsx`, both behind `ConfirmationDialog`; Create is not exposed anywhere in the
    admin frontend (expected — reviews are meant to be end-user/tenant-authored, not
    admin-authored).
  - **Submissions**: Approve/Reject/RequestRevisions reachable with required-notes guards (§5a,
    F-76); Create/Submit is not reachable from any UI (consistent with there being no
    Create/Edit-listing UI either — the whole "developer authors and submits an app" self-service
    flow is backend-complete and frontend-absent, not merely this one action).
  - **Developers**: Verify reachable (`DevelopersView.tsx:91-102`); no Update-profile
    Edit form found anywhere in the sub-area's file set (Register/Update are both backend-complete,
    frontend-absent, same as above).
- **VERIFIED — permission constants match the backend catalog string-for-string.**
  `permission-constants.ts:9-34` mirrors `MarketplacePermissionProvider.GetPermissions()`
  (`MarketplacePermissionProvider.cs:39-64`) exactly — moot while §3a's gap is open, but ready for
  when it closes.
- **Spot-checked, not exhaustive — locale files.** Confirmed the specific keys referenced by the
  newly-read view code exist in their respective `en.ts`/`ar.ts` files (e.g.
  `financialsSelectDeveloperPrompt`, `categoriesEmpty`, `listingsNoResultsTitle`,
  `reviewsDeleteConfirmDesc`) — no dead-string sweep was performed key-by-key across all 6
  sub-areas' locale files given the volume; flagging this as a sampling limitation rather than a
  clean bill of health on locale hygiene specifically.

## 6. Non-existent / foreign-owner id handling — explicit verification, per entity

- **`AppListing`, `AppCategory`, `AppSubmission` (no `TenantId` at all):** a genuinely-nonexistent
  id and a foreign-*developer's* real id do **not** collapse to identical safe treatment the way
  CustomFields' pattern does — this is exactly the §2a finding restated in this dimension's frame:
  "foreign owner" is treated **identically to "caller's own"**, not identically to "not found".
  Only a truly-nonexistent id 404s (`repo.GetByIdAsync` returns `null` → `Error.NotFound`); a real,
  foreign-owned id is silently accepted and fully processed by Update/Publish/Unpublish/Feature/
  Delete/SetPricing.
- **`DeveloperProfile` (has `TenantId`, DB-filtered):** `GetById`/`GetByTenant` — a
  genuinely-nonexistent id and a foreign-tenant id both resolve to `null` before the handler body
  runs (automatic tenant filter, §3b) → identical `Error.NotFound` — **VERIFIED no leakage.**
  `Update`/`Verify` rely on the same automatic filter with no additional explicit re-check (unlike
  CustomFields' Update/Delete, which layer an explicit check on top) — **verified sufficient here**
  specifically because `DeveloperProfile.TenantId` is a non-nullable `Guid` that is always set
  (no "global row" edge case exists for this entity the way it does for CustomFields' nullable
  `TenantId`), so the DB filter alone is airtight for this entity. Single point of protection,
  though — less defense-in-depth than the sibling-module precedent.
- **`AppReview`, `AppPurchase` (have `TenantId`, DB-filtered):** reads are correctly scoped;
  `DeleteAppReviewCommandHandler` (`MarketplaceCommandHandlers.cs:695-727`) loads by bare `Id` with
  no explicit tenant re-check, but is likewise covered by the automatic filter for the same reason
  as `DeveloperProfile` above.
- **Malformed/garbage id (not a valid encrypted payload) on any endpoint:** cleanly handled
  everywhere — `TryDecrypt` + explicit null/empty guard → `400`/`404`, never an unhandled exception
  (§4). This class of bug (the CustomFields canary's primary finding) is fully resolved in this
  module, reconfirmed directly.

---

## Exit Gate

**NOT YET PASS**, but with a materially different — and more precisely characterized — risk profile
than the prior partial audit could establish. This pass definitively closed the open question
("confirm Marketplace.Enabled's actual seeded value... before asserting current exploitability")
and found something stronger than a mere feature flag: the entire permission catalog is unseeded,
which currently blocks every finding below from being live-exploitable through the product. That
is real and load-bearing, but it is also fragile — a 3-line DI change away from exposing every item
below with zero other safety net.

### Blocking findings (must fix before this module is ever activated)

1. **Cross-developer/cross-tenant IDOR on `AppListing` mutations** — `UpdateAppListingCommandHandler`
   (`Marketplace.Application/Commands/MarketplaceCommandHandlers.cs:169-191`),
   `PublishAppListingCommandHandler` (`:197-221`), `UnpublishAppListingCommandHandler` (`:227-244`),
   `FeatureAppListingCommandHandler` (`:250-267`), `DeleteAppListingCommandHandler` (`:273-289`),
   `SetAppPricingCommandHandler` (`:300-345`) — zero ownership check, and `AppListing` has no
   `TenantId` for any automatic DB-level backstop. (§2a, §6)
2. **`CreateAppListingCommandHandler` trusts client-supplied `DeveloperProfileId`** without
   verifying it belongs to the caller (`:105-164`). (§2b)
3. **`RegisterDeveloperProfileCommand`/Handler trusts client-supplied `TenantId`** with zero
   cross-check, enabling cross-tenant impersonation and a griefing vector that can permanently
   block a victim tenant's real registration (`Marketplace.Application/Commands/
   MarketplaceCommands.cs:14-25`, `MarketplaceCommandHandlers.cs:15-43`,
   `Host/API/Controllers/Marketplace/DeveloperProfileController.cs:80-93`). (§2b)
4. **`CreateAppReviewCommand` trusts client-supplied `TenantId`+`UserId`** with zero verification
   (`MarketplaceCommands.cs:153-163`, `MarketplaceCommandHandlers.cs:640-689`,
   `Host/API/Controllers/Marketplace/AppReviewController.cs:44-67`). (§2b)
5. **[FINANCIAL/MONEY-CORRECTNESS] `PurchaseAppCommand` trusts client-supplied `TenantId`** — any
   caller can record a real financial purchase transaction and increment install counters under
   any other tenant's identity (`MarketplaceCommands.cs:175-181`,
   `MarketplaceCommandHandlers.cs:738-785`, `Host/API/Controllers/Marketplace/
   AppFinancialsController.cs:70-83`). The amount itself is server-derived and safe; the
   attribution (*who* paid/owns the purchase) is not. (§2b)
6. **[FRONTEND] Write-side payload shapes for App Listing Create/Update are wrong** — missing
   backend-required `pluginId`/`tagline`, sending 4 backend-nonexistent fields
   (`nameAr`/`descriptionAr`/`categoryId`/`tags`) — `app-listings/src/domain/interfaces/
   IAppListingsService.ts:14-27`, `IAppListingsRepository.ts:40-55`. Currently dead code (no
   Create/Edit-listing UI exists), but would fail immediately if wired up or called directly. (§5b)
7. **[FRONTEND] The standalone Reviews moderation page can never load** — `useReviewsViewModel.ts:24`
   never sends the backend-required `appListingId`, so `GET /marketplace/reviews` always 400s for
   this view specifically (`reviews/src/presentation/viewmodels/useReviewsViewModel.ts:24`,
   `reviews/src/data/services/ReviewsService.ts:24-35`). (§5b)

### The mitigating structural fact, restated precisely

**The permission/menu/feature-provider DI registrations for this module are deliberately commented
out** (`Marketplace.Infrastructure/DependencyInjection.cs:97-99`) — the same pattern used for
Plugins, the repo's only other business-deferred module, and no other module. This means the
permission catalog rows every finding above depends on are never seeded, and — traced through
`PermissionAuthorizationHandler`/`AdminSecurityService.ExtractTokenData` with no wildcard/
superadmin bypass found anywhere in that chain — **no caller of any role can currently be granted
any Marketplace permission.** Every finding above is real and proven at the code level; none is
reachable through the live product today. (§3a, §4)

### Path to PASS

- Fix findings 1–5 by injecting `ICurrentUser` into the affected handlers and adding the same
  ownership-verification pattern already used correctly elsewhere in this codebase (compare
  CustomFields' `UpdateCustomFieldCommandHandler`/`DeleteCustomFieldCommandHandler`, which
  explicitly re-check `entity.TenantId != _currentUser.TenantId` after the filtered load) — for
  `AppListing` specifically, this likely means resolving the caller's own `DeveloperProfileId`
  (via `IDeveloperProfileRepository.GetByTenantIdAsync(_currentUser.TenantId)`) and comparing it
  against `listing.DeveloperProfileId` before allowing any mutation.
- Fix finding 6 by rewriting `CreateAppListingPayload`/`UpdateAppListingPayload` to match the real
  `CreateAppListingRequest`/`UpdateAppListingRequest` DTOs (add `pluginId`, `tagline`; drop
  `nameAr`, `descriptionAr`, `categoryId`, `tags`; use `categoryIds: string[]`) — ideally alongside
  actually building the Create/Edit-listing UI this interface implies should exist.
- Fix finding 7 by either adding an `appListingId`-optional overload to the backend
  `GetAppReviewsQuery`/`AppReviewController.GetByListing` (if an "all reviews" admin view is
  actually wanted) or removing/repurposing the standalone `/marketplace/reviews` moderation route
  to require a listing selection first.
- Once 1–7 are closed, re-verify with a live smoke test (not just code inspection) covering: a
  tenant-A caller attempting to Update/Delete/Reprice a tenant-B-owned listing; a tenant-A caller
  attempting `RegisterDeveloperProfileCommand` with `TenantId=B`; a purchase submitted with a
  spoofed `TenantId`; the Create Listing and Reviews-moderation UI flows end-to-end.
- Only then consider uncommenting `Marketplace.Infrastructure/DependencyInjection.cs:97-99` to
  actually activate the module — until these are fixed, that uncomment is the single action that
  would turn every finding above from "proven but dormant" into "live and exploitable."
