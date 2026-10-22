# Independent coverage challenge — tenant and organization scoping

Date: 2026-10-22. This is an independent challenge of the existing audit package, not an exhaustive repository audit, runtime security test, or release approval. No application source was changed.

## Confirmed on recheck

- **Tenant-filter adoption count:** A fresh search of `SCRIPE-Backend/src/Modules` found 17 `*DbContext.cs` files containing `ApplyTenantFilters(modelBuilder)`. This supports the report's 17/17 module-context count. It does not cover every host-created context, query path, raw SQL, job, import, or cache.
- **Generic row-filter adoption:** The same scoped search found no module `*DbContext.cs` call to `ApplyRowSecurityFilters(modelBuilder)`. A source/test search found no `IOwnerScopedEntity`, `IDepartmentScopedEntity`, or `IBranchScopedEntity` references under `SCRIPE-Backend/src/Modules` and no such references in `SCRIPE-Backend/tests`. This confirms dormant generic filters within the checked trees; it is not proof that no custom query implements equivalent policy elsewhere.
- **Accepted design tracking:** ADR-012 through ADR-031 are present in `.agents/memory/DECISION_LEDGER.md`. The tenant-admin inner-scope policy is accepted in ADR-025: explicit tenant-bounded audited grants are required, with separate expiring platform-support elevation. The current generic filter still contains a SuperAdmin shortcut, so source behavior does not yet match the accepted policy. ADR-029 resolves transfer into a full shared pool: reject and preserve source membership; ADR-030 permits Draft Departments without Branches but requires one valid Branch before activation; ADR-031 excludes future Branches from enumerated grants unless separately authorized. Reservation recovery and lifecycle enforcement remain implementation gaps.
- **Verification status:** `QA_REVIEW_v1.md` records selected passing suites and exact command summaries, but also reports the full backend test abort, frontend build/test environment failures, unknown migration state, and no terminal result for `scripe check`. The independent challenge found no evidence that those full gates later completed successfully. No green full-suite/release claim is justified.
- **Scope honesty:** The reports repeatedly state targeted coverage and explicitly say the full repository and both >4 MB blueprints were not read line by line. The 66-file `IgnoreQueryFilters` count is a search census with 199 raw matches, not 66 complete semantic file reviews of every access path.

## Weak or indirect evidence

- The 17/17 and zero-adopter statements are source search evidence. No EF model inspection or live database query proves how every production model behaves.
- Test totals in `QA_REVIEW_v1.md` are recorded command outcomes, but the current report package does not include raw stdout files for every run. Some OrganizationCore database acceptance tests were skipped, and the full backend suite aborted before completing.
- OrganizationCore action permissions and feature limits demonstrate a CRUD slice, not all organization workflows or actual effective tenant entitlements. The assigned edition, overrides, deployment topology, and production database state were not inspected.
- Findings about hierarchy authorization, role target IDs, six Venue paged queries dropping operational grant filters, setup-token lookups, and frontend tenant-context synchronization are static path analyses. They are explicitly not live exploit demonstrations.
- Negative searches for Branch context, events, `OrganizationScopeRef`, marker adopters, and tests are bounded by the searched paths/patterns. Treat them as “not found in reviewed source,” not universal absence claims.

## Wording reconciliation

The initial review package contained stale statements that pool governance, tenant-admin inner-scope behavior and Department inheritance were open. Those decisions are now recorded in ADR-024/025/015 and the current coverage matrix no longer lists pool governance actors as unresolved. Historical dated notes are labeled as superseded where they remain useful for chronology. ADR-029 now resolves full-destination pool-transfer behavior; QA expects rejection with source membership preserved.

## Missing proof before scope/security sign-off

1. Runtime EF tests for tenant + Branch + Department intersection, missing/null scopes, explicit exceptions, owner reassignment, writes/deletes/restores, direct-ID reads, bulk/export/search, and revocation.
2. API/repository integration tests for unrelated tenant/role IDs, hierarchy membership, global settings/logo target ownership, and empty/partial allowed-resource lists across all six Venue paged query repositories.
3. Reservation concurrency and lifecycle tests for branch/department quotas, direct-child quota, explicit shared-pool membership, cascaded deletion, restore-at-cap, retries, and reconciliation.
4. SQL Server, PostgreSQL, and Oracle migration/model/query validation for the Department-to-Branch assignment migration and organization-scope contract.
5. Organization browser/UI-smoke and locale-parity tests, plus provider/mobile-sync tests for tenant/branch context transitions, stale claims/grants, cache invalidation, RTL, and denied requests.
6. A completed backend/frontend build and test gate, authoritative migration status against the intended database, and terminal `scripe check` output.

## Overall challenge result

The package is a strong, unusually explicit source audit and brainstorm record. Its central implementation conclusion is supported: tenant query filters are broadly wired, while the agreed Branch/Department/Owner model is not implemented as shared production row authorization. It is not a complete security certification: the full query graph and runtime behavior remain partially unverified, and the full verification gate is incomplete. Keep all conditional defects labeled as source-path findings until adversarial integration tests reproduce or refute them.

## Reconciliation after challenge

ADR-024/025 resolve pool governance and tenant-admin inner-scope policy; ADR-015/023 resolve Department inheritance and direct-child lifecycle; ADR-029 resolves full-destination transfer rejection with source membership preserved; ADR-030 resolves Draft/Active Department assignment requirements. Remaining pool implementation questions include root counting, interrupted reservation recovery, and restoration after explicit capacity changes. Current source/runtime evidence limits remain unchanged.
