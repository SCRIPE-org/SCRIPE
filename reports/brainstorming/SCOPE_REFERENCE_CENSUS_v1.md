# Tenant and organizational scope reference census (2026-10-22)

This is a bounded, read-only census of source references across the backend, frontend, generator/CLI/Studio, and coach app. It helps locate scope-related code and distinguish data-shape or UI references from enforcement. It is not a semantic review of every match and does not establish runtime security by itself.

## Search scope and counting method

The searched roots were:

| Tree | File inventory | Candidate-file inventory |
|---|---:|---:|
| `SCRIPE-Backend/src/**/*.cs` excluding `**/Migrations/**` and `**/Seeding/**` | 5,190 | 2,266 |
| `SCRIPE-Frontend` TS/TSX production source, excluding tests/specs/test directories | 3,330 | 394 |
| `SCRIPE-Dev-Tools/scripe-codegen/src` and `templates` | 17 | 4 |
| `SCRIPE-Dev-Tools/scripe-cli` production source and templates | 261 | 20 |
| `SCRIPE-Dev-Tools/scripe-studio/ui/src` production source | 109 | 4 |
| `SCRIPE-Coach-App/lib/**/*.dart` | 75 | 3 |

“Candidate-file inventory” means a file matched a broad reference search for tenant, branch, department, owner, creator, or scope terms (including variants such as `TenantId`, `BranchId`, `DepartmentId`, `CreatedBy`, `ownerId`, `tenant_id`, `branch_id`, policy/scope names). It is an upper-bound locator list, not a count of authorization implementations. Generic audit fields, custom properties, comments, test names, and unrelated uses inflate the candidate counts. Backend migrations/seeding were deliberately excluded from its count and need separate targeted audit for data lifecycle and seed behavior.

Searches used `rg --files` inventories followed by `rg -l`/`rg -n` with case-insensitive token families such as `TenantId|tenantId|tenant_id|ITenantAwareEntity|ApplyTenantFilters|BranchId|branchId|branch_id|DepartmentId|departmentId|department_id|IOwnerScopedEntity|IDepartmentScopedEntity|IBranchScopedEntity|OwnerOnly|DepartmentScoped|BranchScoped|CreatedBy|ownerId|scope|grant`. The wide token family was used only to collect candidate files; representative files were then opened to classify what the references do. Counts are current-tree counts, not counts of unique semantic behaviors. Generated assets and dependencies were not considered production source unless they reside in the listed source/template roots.

## Representative classification by tree

### Backend

The backend contains the real tenant isolation path, but the current focused reviews found no production branch or department row-filter adoption. The strongest enforcement anchors are `BaseDbContext.ApplyTenantFilters` and the per-module `DbContext` calls; the focused census found all 17/17 module contexts call `ApplyTenantFilters`, while 0/17 call `ApplyRowSecurityFilters`. No production entity implementation of `IOwnerScopedEntity` or `IDepartmentScopedEntity`, and no `IBranchScopedEntity` contract, was found in the reviewed source scope. These are negative findings bounded to that search; they do not assert that no feature-specific authorization exists elsewhere.

The broader census also includes ordinary `TenantId`, `CreatedBy`, owner-like business fields, DTOs and entity relationships. A property or DTO carrying one of these identifiers is not itself a guard. `CurrentUser.DepartmentId` / the `department_id` claim is a context-shaped reference; the focused backend review found no corresponding production token issuance path that populates it. Department and branch CRUD, structural parent links, or permission names should not be read as row filters without a query predicate or explicit grant check. One important feature-specific exception is Media: `MediaFile.OwnerEntityId` is paired with an owner type and `DownloadQueries.cs` asks `IEntityReadAuthorizer` to authorize the owning record before download. That is object-read authorization for media, not generic `OwnerOnly` row scoping. Existing tests mock the repository and authorizer, so they do not prove the owning module's tenant or future Branch/Department scope checks.

### Frontend

The six production files with `BranchId` references in the focused frontend search are Site data-shape references: `SCRIPE-Frontend/src/modules/venue/site/src/domain/interfaces/ISiteService.ts:17,27`, `.../domain/entities/Site.ts:7,27-28`, `.../data/models/SiteDto.ts:7`, and `.../data/mappers/SiteMapper.ts:12`; the other two files are bilingual locale labels (`site.en.ts:27`, `site.ar.ts:26`). They represent a Site's Branch association, not a global active-branch authorization context.

There is a venue facility picker, but its current behavior is local UI state and facility selection. `SCRIPE-Frontend/src/modules/venue/shared/src/presentation/components/VenueShell.tsx:102-130` loads facilities, restores a selected facility per tenant, and dispatches a `venue-facility-changed` browser event; around `:268-282` it renders the selector and calls the UI concept a branch selector. It stores a Facility ID and does not establish an allowed-branch grant or backend authorization context. In the operations calendar, `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/views/OperationsCalendarView.tsx:158-169` reconciles a selected resource's `facilityId` with the view model's facility filter; that is operational filtering, not proof of a branch access guard.

The focused search found no production `DepartmentId` model/context or branch/department membership grant context in frontend source. Studio's department label/property metadata and entity policy controls are configuration/UI references. Tenant context headers and client permission gates similarly express a requested/displayed context; the server remains authoritative. See `FRONTEND_SCOPE_REAUDIT_v1.md` for the reviewed tenant-context state risks and UX implications.

### Code generation, CLI, and Studio

The generator and Studio contain policy vocabulary and emit source text; they do not prove that generated consumers enforce the policy. `SCRIPE-Dev-Tools/scripe-codegen/src/types.ts:176` and `src/validate.ts:107,544` enumerate `OwnerOnly`, `Department`, `DepartmentScoped`, and tenant-oriented choices, with no `BranchScoped` or `BranchAndDepartment`. `scripe-cli/src/generators/backend/feature-generator.ts:77` and `scripe-cli/templates/backend/feature/FeatureEntity.cs.hbs:17,31-32,158,169-170` similarly generate Department/Owner markers but have no Branch policy.

Studio exposes `OwnerOnly (CreatedBy == CurrentUser)` and `DepartmentScoped` in `scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:882-895`; `scripe-studio/ui/src/lib/blueprint.ts:616-622,881-887` maps these UI choices to codegen policy values. `PropertyBuilder.tsx:254` maps a department property label. These are builder options or metadata, not live access decisions. The linked codegen/CLI re-audit details a tenant-fence hole when Department scope is generated with `multiTenant:false`, the mismatch between `CreatedBy` and reassignment ownership, and the lack of Branch policy representation.

### Coach app

The 75-file `SCRIPE-Coach-App/lib` inventory produced three broad-scope candidate files, dominated by login response/auth representations. `lib/features/auth/data/models/login_response.dart` mirrors the coach auth response and workspace summary; it does not define Branch or Department access claims. Its `tenantId` on `WorkspaceSummary` is an identity/workspace DTO field, not a row-level predicate. The candidate search also included generated serialization output and auth API references. No Branch/Department context or access-grant filter was identified in this bounded app-source search. This does not cover remote sync behavior beyond the files in `lib`.

## Overlooked references and review boundaries

This cross-tree census adds two frontend distinctions worth preserving in the architecture discussion: the VenueShell control labeled “Branch / Venue Selector” is selecting a Facility ID, and calendar reconciliation filters resources by `facilityId`; neither creates the proposed cross-module Branch grant context. It also confirms that Coach's tenant/workspace values are DTO/auth context, not Branch/Department enforcement. Backend owner-like fields also need semantic classification: Media's owner pair participates in a dedicated owning-record read authorization path, while WorkManagement and CustomFields owner IDs are domain/reference fields and do not establish generic owner-based row access. These details can otherwise make field names look like a guard already exists.

High-confidence absences are restricted to the exact roots and token families searched: no frontend Branch/Department membership/access context, no codegen/CLI Branch row-policy option, and no coach Branch/Department claim context were found. The backend's 17/17 vs 0/17 DbContext comparison and absent marker adopters come from the focused backend review, not from counting all broad-regex matches in this census.

Not reviewed line-by-line here: all 2,266 backend candidate files, all 394 frontend candidates, all generator/CLI candidate files, migration and seed families, runtime authorization call graphs, every controller/endpoint, every entity configuration, test fixtures, generated outputs, and database-provider behavior. Quota seeders, subscription entitlements, permission seeders, tenant creation/deletion/restore lifecycle, and concurrency-safe quota reservation require dedicated targeted reviews. The existing `PERMISSION_QUOTA_REAUDIT_v1.md`, `TENANT_WRITE_PATHS_REVIEW_v2.md`, and `BRANCH_ACCESS_REVIEW_v2.md` provide more focused evidence for some of those areas but do not convert this census into a full-line audit.

Related reviews: `BACKEND_REVIEW_v1.md`, `FRONTEND_SCOPE_REAUDIT_v1.md`, `CODEGEN_CLI_REAUDIT_v1.md`, `BRANCH_ACCESS_REVIEW_v2.md`, `PERMISSION_QUOTA_REAUDIT_v1.md`, and `BLUEPRINT_FULL_SEARCH_v1.md`.
