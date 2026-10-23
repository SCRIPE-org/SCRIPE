# Backend query-graph residual review — 2026-10-22

## Scope and verdict

This is a bounded, read-only source review of backend tenant/inner-scope query paths after the prior audit reports. It focuses on the query graph categories that can escape an EF global filter: direct-ID/detail reads, list/page/count composition, bulk writes, exports/searches, workers/caches, raw SQL, and module DbContext registration. It does not certify every backend query or every source line. No application code was changed. Droprompt was skipped because `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` is absent, consistent with the repo fallback instruction.

The current source confirms the previous architectural summary: 17/17 concrete module DbContexts call `ApplyTenantFilters(modelBuilder)` and 0/17 call `ApplyRowSecurityFilters(modelBuilder)`. Thus ordinary repository direct-ID/list/detail/count methods inherit a tenant query filter, but generic Department/Owner/Branch row enforcement is not active in existing module contexts. Inner-scope authorization must not be inferred from a row field or Studio selection. Several endpoint-level scope defects already catalogued elsewhere were rechecked; this pass does not claim they are newly discovered.

## Review method

- Enumerated `SCRIPE-Backend/src/Modules/**/**/*DbContext.cs`; checked each file for exact calls to `ApplyTenantFilters(modelBuilder)` and `ApplyRowSecurityFilters(modelBuilder)`.
- Searched backend C# source for executable/source references to `IgnoreQueryFilters`, `FromSql*`, `ExecuteSql*`, `ExecuteUpdateAsync`, and `ExecuteDeleteAsync`. Opened the generic repository, BaseDbContext filter implementation, integration test, and targeted findings in existing bypass/crosscutting reports.
- Compared the bypass families with `FILTER_BYPASS_REVIEW_v2.md`, `BYPASS_OPERATIONAL_MODULES_v1.md`, `BYPASS_CUSTOM_MODULES_v1.md`, and `CROSSCUTTING_PATHS_REVIEW_v1.md` to avoid relabeling known findings as new.
- Static searches include comments, docs, and test code; a match is a locator, not proof of executable behavior. I did not exhaustively trace every match to all callers.

## Current DbContext adoption census

All paths below are relative to `SCRIPE-Backend/src/Modules/` and each listed context has one `ApplyTenantFilters(modelBuilder)` call and no `ApplyRowSecurityFilters(modelBuilder)` call in the current file:

| Module | Context |
|---|---|
| Analytics | `Analytics/Analytics.Infrastructure/Persistence/AnalyticsDbContext.cs:40` |
| CatalogPricing | `CatalogPricing/CatalogPricing.Infrastructure/Persistence/CatalogPricingDbContext.cs:54` |
| Communication | `Communication/Communication.Infrastructure/Persistence/CommunicationDbContext.cs:49` |
| Compliance | `Compliance/Compliance.Infrastructure/Persistence/ComplianceDbContext.cs:58` |
| CustomFields | `CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs:95` |
| Entitlements | `Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs:106` |
| Finance | `Finance/Finance.Infrastructure/Persistence/FinanceDbContext.cs:46` |
| Hrms | `Hrms/Hrms.Infrastructure/Persistence/HrmsDbContext.cs:48` |
| Identity | `Identity/Identity.Infrastructure/Persistence/IdentityDbContext.cs:114` |
| Integrations | `Integrations/Integrations.Infrastructure/Persistence/IntegrationsDbContext.cs:46,51` |
| Marketplace | `Marketplace/Marketplace.Infrastructure/Persistence/MarketplaceDbContext.cs:68` |
| Media | `Media/Media.Infrastructure/Persistence/MediaDbContext.cs:52` |
| OrganizationCore | `OrganizationCore/OrganizationCore.Infrastructure/Persistence/OrganizationCoreDbContext.cs:132` |
| PartyKernel | `PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelDbContext.cs:51` |
| Plugins | `Plugins/Plugins.Infrastructure/Persistence/PluginsDbContext.cs:45` |
| Venue | `Venue/Venue.Infrastructure/Persistence/VenueDbContext.cs:76` |
| WorkManagement | `WorkManagement/WorkManagement.Infrastructure/Persistence/WorkManagementDbContext.cs:40` |

The exact census was generated from the current checkout, not inferred from an earlier report. Integration's special subscription filter is manually configured at `IntegrationsDbContext.cs:64-70`; the source comment says the reflection sweep does not discover it. The database provider behavior for that special navigation filter was not executed in this pass.

## Query-graph conclusions

### Normal repository direct-ID, list, and count paths

`Core.Infrastructure/Persistence/Repositories/Repository.cs:32-101,108-130,174-182` uses the ordinary DbSet for ID reads, list reads, predicates, counts, and queryable access, while adding `!IsDeleted`. The EF tenant filter is therefore the tenant boundary for these generic methods, assuming the concrete context registered it and the entity has a recognized TenantId property. This source pattern is consistent across the 17-context census. It is not proof of each concrete query's authorization, endpoint permission, caller tenant assignment, or inner-scope predicate.

The generic bypass variants at `Repository.cs:184-192` call `IgnoreQueryFilters()` and restore only `!IsDeleted`. They do not restore TenantId, BranchId, DepartmentId, OwnerId, or any other future global filter. The API is a broad escape hatch; every caller must add its own explicit scope and authorization. This design risk is already recorded in `FILTER_BYPASS_REVIEW_v2.md`; the fresh pass did not determine a safe global replacement without tracing every caller.

### Paging and count must share the same scope predicate

A source-confirmed example already catalogued in `BYPASS_OPERATIONAL_MODULES_v1.md:23` was rechecked: `GetBookingHoldsQueryHandler.cs:67-80` computes and passes `allowedIds`, while `BookingHoldRepository.cs:91-116` accepts `allowedResourceIds` but does not apply it before its page/count query. Tenant isolation remains provided by the ordinary tenant filter, but users with a subset of operational resource grants may see same-tenant booking holds outside that subset. This is a same-tenant operational-scope defect, not evidence of cross-TenantId leakage, and not a new finding from this report.

The review did not recalculate or compare page totals for every module list endpoint. Future acceptance tests must assert that list rows and `TotalCount` derive from the same complete predicate (TenantId AND granted BranchIds AND DepartmentIds where applicable AND owner, plus soft-delete and user filters).

### Filter-bypass/direct-ID paths

The current source search reproduced the prior inventory: 198 raw lines across bypass-related references, including comments, across a broad set of backend C# files (the earlier `FILTER_BYPASS_REVIEW_v2.md` classified 66 files excluding seeders). Direct ID reads after a bypass cannot be classified safe from ID uniqueness alone; each path needs caller authority and an explicit tenant predicate/check or an explicitly privileged system role. Examples previously catalogued and retained as unresolved/known risks include the Tenant logo cross-tenant write (`FILTER_BYPASS_REVIEW_v2.md`, confirmed), setup custom-field lookup missing TenantId (`BYPASS_CUSTOM_MODULES_v1.md`), DSR subject/provider tenant contract assumptions (`BYPASS_CUSTOM_MODULES_v1.md`), and hierarchy extension dropping all global filters (`FILTER_BYPASS_REVIEW_v2.md`). They are not repeated as fresh discoveries here.

I also checked the already documented Venue list gap above. This pass did not find evidence warranting a new cross-tenant direct-ID exploit claim beyond the prior reports. That is not proof that none exists: direct-ID handlers and bypass call chains were not exhaustively traced in this residual review.

### Bulk writes, exports, search, workers, and cache paths

The prior crosscutting and bypass reports already classify sampled exports, workers, and cache paths, including Identity audit export, Entitlements exports, system cleanup jobs, and hierarchy cache invalidation concerns. This residual pass did not re-audit all such callers. It did perform a raw-query sanity search: there are no `FromSql*` call sites in backend source. The only `ExecuteSqlRawAsync` matches found were schema creation and outbox/inbox table initialization in `Core.Infrastructure/Database/BaseDbContext.cs:327-331` and `Core.Infrastructure/Outbox/OutboxTableInitializer.cs:109-320`; these are infrastructure DDL, not user data queries. This does not cover dynamically constructed ADO.NET, provider-specific calls through other abstractions, or external stores.

No complete inventory was produced for bulk `ExecuteUpdateAsync`/`ExecuteDeleteAsync`, search index providers, exports, scheduled jobs, event consumers, or cache key constructors. Those paths remain explicitly unverified by this residual report; consult `CROSSCUTTING_PATHS_REVIEW_v1.md` and the module bypass reports for their bounded earlier samples.

## Test evidence and limits

`SCRIPE-Backend/tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs:28-70` is a PostgreSQL-backed integration test class. Its first test creates tenant-A, tenant-B, and deleted rows, verifies a tenant-A query returns only tenant A's live row, and verifies `IgnoreQueryFilters()` sees all three (`:35-70`). Further cases exercise selected concrete contexts (`:72+`); this is targeted provider-backed evidence, not coverage of all 17 DbContexts or bypass callers. No row-security marker adoption/runtime filter test is present in the searched integration-test paths; the only other scope-related HTTP pipeline file found was `CustomFields/CustomFieldScopeHttpPipelineTests.cs`.

No tests were run in this residual pass. Existing prior test results in other reports are not attributed to this pass. In particular, these source facts do not establish runtime query semantics for every supported provider, every API route, or every trusted job.

## Coverage limits and next audit action

This pass covers the exact 17-context adoption census, generic repository read/bypass methods, BaseDbContext filter registration locations, raw SQL references, and selected previously reported query paths. It does not review every repository/handler/controller line, every direct-ID operation, every `IgnoreQueryFilters()` caller and transitive route, all bulk mutations, all exports/searches/jobs/cache keys, all migrations/seeders, or database-native RLS. It is not a repository-wide line-by-line certification.

Recommended next verification increment: construct a machine-readable API/query inventory with route → permission policy → handler → repository → context → predicate for each tenant-owned read/mutation; tag ordinary-filter vs explicit-bypass vs system-job paths; require paired tenant-A/tenant-B negative tests for direct IDs, list rows, counts, bulk updates, exports, and search. For future Branch/Department/Owner grants, tests must demonstrate intersection with TenantId and verify both returned rows and counts. No claim of implementation completeness should be made until that matrix is populated and executed against the supported providers.

