# Tenant hierarchy scope-cache challenge — 2026-10-22

Status: bounded source review; no runtime reproduction. This is a tenant-scope finding, not a Branch/Department grant implementation finding.

## Finding: descendant access sets can remain stale for five minutes

`TenantHierarchyService` caches `HierarchyPath`, descendant ID lists, and parent IDs for five minutes (`SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/TenantHierarchyService.cs:15,45-54,58-77,83-92`). The service exposes no invalidation method, and a repository-wide search for its three cache-key prefixes found no external invalidation. `DataScopeService.GetAccessibleTenantIdsAsync` relies on this service to construct the tenant ID set for `Hierarchy`, `ContextTenant`, and tenant-admin-capped `AllTenants` scopes (`SCRIPE-Backend/src/Core/Core.Infrastructure/Services/DataScopeService.cs:106-118,144-170,181-198`).

Tenant creation writes `ParentTenantId` and `HierarchyPath` before saving (`SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Tenant/CreateTenantCommandHandler.cs:155-158,343-347`). Tenant deletion soft-deletes descendant Tenant records and saves the operation (`.../DeleteTenantCommandHandler.cs:141-151,204-205`), but invalidates only the admin permission cache (`:208`); it does not invalidate hierarchy cache keys. Restore paths likewise have no `TenantHierarchyService` invalidation call (`Identity.Application/Commands/RecycleBin/RestoreDeletedItemCommandHandler.cs:83-101`; repository writes in `Identity.Infrastructure/Persistence/Repositories/RecycleBinRepository.Restore.cs:12-26,173-237`).

The demonstrated behavior is stale authorization input: after a hierarchy change, a request may use the previous descendant-ID set until the cache expires. Creation/restore can under-return child scope; after a cascade soft-delete, an already-cached descendant set may still include IDs for up to five minutes. Because tenant data in other modules is not soft-deleted by `DeleteTenantCommandHandler`, any still-valid actor/token and a consumer that trusts the cached accessible-ID set could potentially continue a hierarchy-scoped operation against those tenant IDs during that window. This potential access-retention consequence is conditional; no authenticated API or data query was executed to demonstrate it. Parent moves are not currently implemented in the searched Identity application commands, so this finding is scoped to create/delete/restore lifecycle changes.

## Recommended proof and correction

- Add an authorization-cache revision or explicit invalidation for the changed tenant and all affected ancestors/descendants; publish it transactionally or through an idempotent outbox event so multi-instance deployments do not rely on process-local memory.
- For sensitive hierarchy-scoped operations, resolve active descendants against current authoritative state when the cached revision is stale; fail closed on an unavailable/stale projection.
- Add tests that populate `GetDescendantIdsAsync`, then create, cascade-delete, and restore a child; verify access sets change immediately and across a second service instance. Include an explicit assertion that a previously authorized actor cannot reach child-module data after cascade deletion.

This is a source finding and a potential bounded revocation delay, not a reproduced cross-tenant disclosure. Existing `CROSSCUTTING_PATHS_REVIEW_v1.md` already discusses Branch/Department grant-revision cache design; this report isolates the currently implemented Identity tenant-hierarchy cache and its lifecycle consumers.
