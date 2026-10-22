# Async, export, and cache residual review — 2026-10-22

## Scope and method

This is a bounded, read-only source review intended to close part of the gap recorded in `QUERYGRAPH_RESIDUAL_REVIEW_2026-10-22.md` and `CROSSCUTTING_PATHS_REVIEW_v1.md`. It concentrates on background workers, outbox/event dispatch, import/export, maintenance and cache partition/invalidation where tenant/branch/department/owner scope can be lost. It is not a line-by-line review or a runtime authorization test. No application source, tests, migrations, or blueprint files were changed.

Droprompt was unavailable: `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` does not exist. Local repository inspection continued under the repository fallback instruction. Attempting `git status --short` reached the existing `SCRIPE-Backend` git submodule metadata and returned `Permission denied`; therefore this pass does not make any provenance claim about changes in that submodule.

### Reproducible lexical inventory

The current PowerShell inventory was run against `SCRIPE-Backend/src` using `rg --files -g '*.cs'`, excluding any path matching `[\\/]Migrations[\\/]`:

| Candidate set | Count | Meaning / limitation |
|---|---:|---|
| Non-migration C# source paths | 4,413 | File inventory baseline; not all read. |
| Job/worker-related paths | 75 | Path matches `BackgroundJobs`, `/Jobs/`, `Job.cs`, `Worker.cs`, or `HostedService`; includes scheduler/configuration/base abstractions and worker adapters, not only executable scheduled jobs. |
| Outbox/inbox/event-consumer paths | 7 | Path names match `Outbox`, `Inbox`, `EventConsumer`, or `Consumer`; excludes event handlers not named as consumers and does not trace every event route. |
| Import/export-named paths | 40 | Path names contain `Import` or `Export`; not every result was read, and names miss generic/report download routes. |
| Cache-named paths | 15 | Path names contain `Cache`; a separate lexical search for `CacheKey`, `GetOrCreateAsync`, `IDistributedCache`, `IMemoryCache`, or `CacheKey` returned 111 source matches/lines, not 111 unique key contracts. |

Counts are a current-checkout snapshot using the stated filename/token rules. In particular, this does not reproduce the earlier report's different “73 job-related paths” heuristic; both are lexical candidate counts and neither means the entire worker graph has been semantically audited.

### Exact source paths followed in this pass

The following source paths were directly read or followed for the scope question; line numbers below are source anchors (not test/runtime evidence):

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs:24-188`
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxMessage.cs:1-39`
- `SCRIPE-Backend/src/Core/Core.Application/Events/IIntegrationEvent.cs:1-38`
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Events/IntegrationEventConsumer.cs:1-43`
- `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:224-274` (outbox capture excerpt)
- `SCRIPE-Backend/src/Core/Core.Application/Behaviors/CachingBehavior.cs:18-165`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/BackgroundJobs/AuditArchivalJob.cs:1-82`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/BackgroundJobs/IdentitySoftDeleteCleanupJob.cs:32-152` (system-job bypass and tenant hierarchy deletion excerpt)
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/BackgroundJobs/AnalyticsReportJob.cs:30-145` (preference enumeration and platform aggregate call)
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Services/AnalyticsExportService.cs:17-299` (formatting/export service; does not retrieve source rows)
- `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Services/SubscriptionExportService.cs:20-79,1474-1490` (formatting service and filter metadata; does not retrieve source rows)
- `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/ImportSchemaBundleCommandHandler.cs:15-154`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Events/SubscriptionChangedEventHandler.cs:24-42,90-101,164-175` (existing permission-cache invalidation example)

Search-based anchors used to identify surrounding issue paths include the Owner review of `TenantHierarchyService`, the existing `TENANT_HIERARCHY_CACHE_CHALLENGE_v1.md`, `CROSSCUTTING_PATHS_REVIEW_v1.md`, and `TENANT_WRITE_ASSIGNMENT_SWEEP.md`. The entire call graph for those areas was not repeated here.

## Findings

### 1. Outbox dispatch is module-wide; tenant scope belongs to each consumer

`OutboxMessage` stores `Id`, type, serialized content, occurrence/processing timestamps, retry count, and safe error, but has no generic `TenantId`, `BranchId`, `DepartmentId`, owner, actor, or authorization-version columns (`OutboxMessage.cs:7-39`). `BaseDbContext.CaptureOutboxMessages` serializes domain-event payloads into this module-owned outbox (`BaseDbContext.cs:224-274`). `OutboxProcessorJob` polls each registered context for pending messages and publishes integration events or dispatches domain events in DI scopes (`OutboxProcessor.cs:24-188`). `IntegrationEventConsumer<TEvent>` simply wraps the broker payload in a notification and publishes it locally (`IntegrationEventConsumer.cs:24-43`); it does not establish request-style `ICurrentUser` context or add an authorization filter.

This is consistent with system-level at-least-once event delivery; absence of tenant columns is not by itself a cross-tenant defect. It means each data-bearing event/handler must carry and validate its own tenant identity and use tenant-constrained reads/writes; the common envelope currently cannot enforce that invariant. Event definitions are mixed: examples include TenantId-bearing Communication and Plugin events, while several Marketplace lifecycle events do not carry TenantId (`Marketplace.Domain/Events/MarketplaceEvents.cs`, e.g. AppPublished/Submission events versus AppPurchased/ReviewCreated). Some may intentionally refer only to platform-global data; this pass did not classify all events or find a proven leak. Future Branch/Department/Owner access must not be inferred from `TenantId` in a payload alone: event handler must resolve current grants/policy at execution time (or consume a carefully designed versioned authorization snapshot), especially for delayed/replayed messages.

**Assessment:** confirmed architecture boundary and missing generic scope metadata; no new exploitable consumer defect established by this bounded sample. Do not claim every consumer validates TenantId until the event-type → handler → query/write inventory is complete.

### 2. Maintenance jobs execute as trusted system work, and require explicit tenant/resource boundaries

The sampled `IdentitySoftDeleteCleanupJob` uses filters-disabled queries because it has no HTTP tenant context, then explicitly handles soft-deleted tenants and hierarchy descendants (`IdentitySoftDeleteCleanupJob.cs:32-152`). This is a legitimate system-maintenance access pattern only when its predicate is intentionally global, bounded, and constrained to eligible deleted data. The targeted source sample did not find a new active-row disclosure; it is not proof every cleanup job follows the same discipline.

`AuditArchivalJob` invokes the audit repository's archive then purge operations at scheduled cutoffs (`AuditArchivalJob.cs:1-82`). This pass verified the sequencing and configuration guards at the job boundary only; it did not trace every repository SQL/query or establish tenant-preserving audit export semantics. Prior report `FILTER_BYPASS_REVIEW_v2.md` classifies the sampled audit and soft-delete maintenance paths as explicit system processing, but callers must not use their trusted identity as justification to skip tenant attribution, retention, or audit requirements.

The broader path inventory is 75 names, while the earlier audit reported 73 under a different search snapshot. Neither count covers transitive repository calls, dynamically dispatched jobs, scheduler registrations, or execution behavior. No new worker-specific confirmed scope exploit emerged from the paths read in this increment.

### 3. Exports split data selection from rendering; renderer review is not authorization proof

The Entitlements scheduled report enumerates active report preferences, loads platform aggregate snapshots, and passes a materialized `AnalyticsExportData` to the export service (`AnalyticsReportJob.cs:30-145`). The corresponding service renders XLSX/CSV/PDF bytes and does not query tenant entities itself (`AnalyticsExportService.cs:17-299`). This is a platform-reporting workflow, not evidence of a tenant export path. Whether tenant actors can configure/read these preferences is an authorization/permission question already sampled in earlier reports; no runtime broker/email recipient behavior was exercised here.

`SubscriptionExportService` is likewise a formatter over already selected `SubscriptionExportData` (`SubscriptionExportService.cs:20-79,1474-1490`). Prior `CROSSCUTTING_PATHS_REVIEW_v1.md` follows the source-selection path and reports that its all-tenant repository bypass is paired with a PlatformOnly permission excluded from tenant-superadmin seeding. This pass found no contrary source evidence, but did not re-run those authorization tests.

The key distinction for future row scope is: export source query, count/aggregation, and recipient/download authorization all need the same effective Tenant + Branch/Department/Owner predicates; file rendering cannot repair a broad source query. Aggregate exports also need to avoid leaking disallowed categories through totals or metadata. No end-to-end row-scope export path covering Branch/Department/Owner exists in the current generic implementation, per prior scoped reports.

### 4. Custom-field schema import currently fails closed; dormant code is not an enabled capability

`ImportSchemaBundleCommandHandler` returns the stable containment error before validating the bundle or touching collaborators while `SchemaPortabilityContainment.IsTemporarilyDisabled` is true (`ImportSchemaBundleCommandHandler.cs:15-76`). The remaining implementation derives a non-platform destination tenant from `_currentUser.TenantId`, and permits a global group only for a platform superadmin (`:78-154`). Because the feature is currently quarantined, this is evidence that the request path is disabled and that the dormant path has tenant stamping checks—not evidence of a working, tested, production-safe import. It also does not yet establish Branch/Department/Owner validation or atomic quota reservation on imported entities. This materially narrows the earlier write-sweep phrase “enabled path derives the destination tenant”: the path is not currently enabled.

The 40 path-name candidates are not all inspected. Other module imports, data restores, administrative exports, download endpoints, search/report handlers, and direct bulk operations remain outside this review.

### 5. Cache keys partition tenant/user but not future fine-grained grants

`CachingBehavior.BuildScopedCacheKey` appends effective tenant, user, actor category, and hierarchy mode (`CachingBehavior.cs:144-165`). The same behavior scopes exact-key invalidation to this tuple and uses raw developer prefix deletion for prefix invalidation (`:114-138`). User-scoped keys reduce cross-user cache sharing, and tenant/hierarchy dimensions separate major contexts. The key does not currently include active Branch, Department, Owner, effective-grant set/revision, or grant-policy version. With current backend marker evidence (17/17 module contexts call tenant filters; 0/17 call the row-security filter; no production marker adopter was found), this is not proof of a current Branch/Department cache leak. It is a release-blocking design requirement before those grants protect request responses: a user's grant/membership/active-scope change must invalidate or revision-partition the cached result so revocation cannot leave broader data reachable for the TTL.

The separate tenant hierarchy cache issue is already recorded in `TENANT_HIERARCHY_CACHE_CHALLENGE_v1.md`: create/delete/restore do not invalidate the five-minute descendant cache. I did not reproduce or re-audit that cache's full consumers. The current Branch context/cache path and browser cache partition remain incompletely traced, as also recorded in `QA_REVIEW_v1.md`.

## Security conclusion and confidence

- **High confidence (source structure only):** the shared outbox record and event-consumer bridge do not establish generic tenant/inner-scope authorization context; export renderer services consume data rather than selecting it; schema import returns before work while containment is enabled; shared request-cache keys currently include tenant/user/actor/hierarchy but no future branch/department/grant revision dimensions.
- **Moderate confidence:** sampled maintenance/export paths are deliberate platform/system workflows and did not show a new exploit in the inspected source. Their actual permission, dependency-injection, DB provider, and message-broker behavior was not dynamically exercised here.
- **Low confidence / unverified:** universal assurance for every job, event consumer, import/export endpoint, scheduler adapter, cache key, grant revocation, delayed event, broker redelivery, or supported database/provider. Source reading cannot establish runtime behavior, tenant claims at execution, or every transitive query predicate.

No tests or builds were run in this residual increment. Earlier test outputs in other reports remain separate evidence. The local environment has no database and this pass did not contact or initialize one.

## Remaining review to close this slice

1. Populate event inventory: each concrete event → producer → module outbox/broker → consumer/handler → all repository/query/write effects; mark tenantless events as intentionally platform-global or reject them for tenant-owned effects.
2. Trace all 75 job-name candidates to DI registration and repositories, label platform versus tenant iteration, verify batch bounds/idempotency/retries, and cover current tenant plus future branch/department grant semantics.
3. Populate all 40 import/export-name candidates plus non-obvious download/report routes, mapping route/permission → source queries/aggregates → file/recipient storage and delivery. Add tenant-A/B and allowed/denied inner-scope tests.
4. Enumerate all cache builders and invalidators beyond filename matching, including application, distributed, browser/mobile, search, hierarchy, and identity permission caches. Define grant revision/effective scope in the key or synchronous invalidation with bounded fail-closed behavior.
5. Exercise representative API/export/job/event paths with provider-backed tests and broker/job harnesses, including grant revocation between enqueue and consume. No such run was performed here.

This report narrows one gap and gives a reproducible census; it does not certify the whole graph or every repository line.

