# Independent coverage challenge — tenant and organization scoping

Date: 2026-10-22. This is an independent challenge of the existing audit package, not an exhaustive repository audit, runtime security test, or release approval. No application source was changed.

## Confirmed on recheck

- **Tenant-filter adoption count:** A fresh search of `SCRIPE-Backend/src/Modules` found 17 `*DbContext.cs` files containing `ApplyTenantFilters(modelBuilder)`. This supports the report's 17/17 module-context count. It does not cover every host-created context, query path, raw SQL, job, import, or cache.
- **Generic row-filter adoption:** The same scoped search found no module `*DbContext.cs` call to `ApplyRowSecurityFilters(modelBuilder)`. A source/test search found no `IOwnerScopedEntity`, `IDepartmentScopedEntity`, or `IBranchScopedEntity` references under `SCRIPE-Backend/src/Modules` and no such references in `SCRIPE-Backend/tests`. This confirms dormant generic filters within the checked trees; it is not proof that no custom query implements equivalent policy elsewhere.
- **Accepted design tracking:** ADR-012 through ADR-024 are present in `.agents/memory/DECISION_LEDGER.md`. Coverage Matrix and BRAINSTORM_OPTIONS record the accepted multi-branch Department, no-inheritance, separate membership/access, grant intersection, child-tenant entitlement, OwnerId, depth, and quota-pool decisions. The tenant SuperAdmin inner-scope bypass remains clearly marked as pending.
- **Verification status:** `QA_REVIEW_v1.md` records selected passing suites and exact command summaries, but also reports the full backend test abort, frontend build/test environment failures, unknown migration state, and no terminal result for `scripe check`. The independent challenge found no evidence that those full gates later completed successfully. No green full-suite/release claim is justified.
- **Scope honesty:** The reports repeatedly state targeted coverage and explicitly say the full repository and both >4 MB blueprints were not read line by line. The 66-file `IgnoreQueryFilters` count is a search census with 199 raw matches, not 66 complete semantic file reviews of every access path.

## Weak or indirect evidence

- The 17/17 and zero-adopter statements are source search evidence. No EF model inspection or live database query proves how every production model behaves.
- Test totals in `QA_REVIEW_v1.md` are recorded command outcomes, but the current report package does not include raw stdout files for every run. Some OrganizationCore database acceptance tests were skipped, and the full backend suite aborted before completing.
- OrganizationCore action permissions and feature limits demonstrate a CRUD slice, not all organization workflows or actual effective tenant entitlements. The assigned edition, overrides, deployment topology, and production database state were not inspected.
- Findings about hierarchy authorization, role target IDs, booking-hold grants, setup-token lookups, and frontend tenant-context synchronization are static path analyses. They are explicitly not live exploit demonstrations.
- Negative searches for Branch context, events, `OrganizationScopeRef`, marker adopters, and tests are bounded by the searched paths/patterns. Treat them as “not found in reviewed source,” not universal absence claims.

## Stale wording to reconcile

- `COVERAGE_MATRIX_v1.md` has an earlier “Open design questions” paragraph that still lists who may designate or change pool membership, even though ADR-024 resolves platform root/cap authority and root-delegated membership management. The later canonical reconciliation block partly supersedes this, but the earlier sentence can confuse readers.
- `PROGRESS.md` retains historical notes saying child Department inheritance and direct-child lifecycle were open. Later entries and ADR-015/023 resolve those points, and the latest block says newer state supersedes dated history. Preserve chronology if desired, but label historical entries explicitly or move the remaining decisions into a current-state list.
- `AUDIT_STATUS_v1.md`, `COVERAGE_MATRIX_v1.md`, and the newer focused reviews now distinguish structural OrganizationCore validation/Venue resource grants from generic Branch/Department row security. Keep that correction as the canonical wording in future summaries.

## Missing proof before scope/security sign-off

1. Runtime EF tests for tenant + Branch + Department intersection, missing/null scopes, explicit exceptions, owner reassignment, writes/deletes/restores, direct-ID reads, bulk/export/search, and revocation.
2. API integration tests for unrelated tenant/role IDs, hierarchy membership, global settings/logo target ownership, and BookingHold empty/partial grant lists.
3. Reservation concurrency and lifecycle tests for branch/department quotas, direct-child quota, explicit shared-pool membership, cascaded deletion, restore-at-cap, retries, and reconciliation.
4. SQL Server, PostgreSQL, and Oracle migration/model/query validation for the Department-to-Branch assignment migration and organization-scope contract.
5. Browser/provider and mobile-sync tests for tenant/branch context transitions, stale claims/grants, cache invalidation, locale/RTL, and denied requests.
6. A completed backend/frontend build and test gate, authoritative migration status against the intended database, and terminal `scripe check` output.

## Overall challenge result

The package is a strong, unusually explicit source audit and brainstorm record. Its central implementation conclusion is supported: tenant query filters are broadly wired, while the agreed Branch/Department/Owner model is not implemented as shared production row authorization. It is not a complete security certification: the full query graph and runtime behavior remain partially unverified, and the full verification gate is incomplete. Keep all conditional defects labeled as source-path findings until adversarial integration tests reproduce or refute them.

## Reconciliation after challenge

The stale open item about who configures and manages pool membership was removed from `COVERAGE_MATRIX_v1.md`; it now lists only unresolved transfer, root-count, full-cap restore, and administrative-bypass policy. Historical entries in `PROGRESS.md` that said Department inheritance or direct-child lifecycle was open now explicitly point to the later accepted ADR-015 and ADR-023 decisions. Current source/runtime evidence limits remain unchanged.
