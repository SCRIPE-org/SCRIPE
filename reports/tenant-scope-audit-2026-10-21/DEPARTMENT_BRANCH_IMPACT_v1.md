# Department-to-Branch decision: implementation impact and rollout

Date: 2026-10-22. This is a read-only impact analysis. No backend, frontend, migration, or test source was changed.

## Accepted product constraints

- ADR-012: Department membership alone does not authorize record access. Permission and server-resolved scope grants decide access.
- ADR-013: A tenant-owned Department can serve multiple same-tenant Branches through explicit assignments. A record that carries both DepartmentId and BranchId must use an assigned pair.
- Resolved by product owner (ADR-015): each Department has explicit Branch assignments; child Departments do not inherit from parents.

## Current code shape

- `OrganizationCore.Domain.Entities.Department` is tenant-aware and stores one required `BranchId`, plus optional `ParentDepartmentId`. `DepartmentConfiguration` requires that column and maps a single Branch navigation.
- Department create/update commands, request DTOs and responses all carry one encrypted `BranchId`. The command handlers validate one branch by tenant-filtered lookup. Department mapping returns a single BranchId.
- A Team points to one Department (`Team.DepartmentId`). A Site points to one Branch (`Site.BranchId`). These are distinct relationships: the accepted change affects the Department-to-Branch relationship; it does not make Sites multi-branch.
- OrganizationCore development seeding creates Departments with one BranchId. OrganizationCore migrations and snapshots have separate SQL Server, Oracle and PostgreSQL directories, so the relationship change needs provider-specific migrations and snapshot parity.
- Backend search found DepartmentId/Department.BranchId usage concentrated in Core's generic filter contract and OrganizationCore. HRMS still carries an untyped OrganizationUnitId rather than a typed Department link. Frontend source search found no OrganizationCore Department management module, branch context provider, or DepartmentId context; the current Studio scope selector is not an implementation of this relationship.

## Contract and validation changes implied

1. Add an OrganizationCore-owned `DepartmentBranchAssignment` relation with TenantId, DepartmentId and BranchId. Uniqueness should prevent duplicate active pairs. Every create/update must prove both endpoints belong to the same tenant. If the model supports soft deletion or effective dates, uniqueness must account for history without allowing two active duplicate pairs.
2. Department create/update should accept a nonempty set of branch assignments, and detail/list contracts should return the assigned branch set. Department list/search can filter by a selected Branch through the assignment relation. Preserve encrypted IDs at API boundaries.
3. Team creation/update must continue to prove the Department belongs to the current tenant. If Teams need operational branch visibility, derive it through the Department's assignment set or model an explicit Team-to-Branch assignment; do not silently pick one branch.
4. A record with both BranchId and DepartmentId must validate the pair against this relation on writes and use the same relation in server-side authorization. A valid association is necessary but does not itself authorize a user; ADR-012 keeps access grants separate.
5. Existing Department records need a data backfill: create one assignment from each current `(TenantId, DepartmentId, BranchId)` before retiring the scalar column. Use an expand/backfill/dual-read-or-write/contract rollout so old and new application versions do not lose the association during deployment.

## Recommended delivery order

**First, close the existing tenant authorization defects.** Fix the hierarchy target predicate and platform-global settings/logo route checks, and add negative API tests. Keep `TenantId` as an unconditional fence throughout the migration.

**Second, add the relationship additively.** Add the assignment entity, uniqueness/indexes, tenant validation, query support and provider migrations. Keep the current `Department.BranchId` temporarily as the compatibility source while backfilling. Verify assignment row counts equal existing Department counts and that every pair is same-tenant before switching reads.

**Third, switch contracts and clients.** Version or compatibility-handle department create/update/list/detail DTO changes, update seed fixtures and test builders, then add a real OrganizationCore management UI with authorized branch choices. Do not expose a client-selected branch as proof of scope.

**Fourth, implement authorization and lifecycle behavior.** Add branch/department target grants and server-side allowed-scope resolution; validate reads, writes, exports, jobs and cache keys consistently. Define what happens when a Branch or Department is moved, archived, deleted, or removed from an assignment. Parent Department assignment inheritance is explicitly disabled by product decision (ADR-015); moving the org tree does not alter scope.

**Fifth, make quotas and operations reliable.** Keep `MaxPerTenant` for Department count distinct from Branch count. Decide whether assignments need their own capacity limit; no separate assignment quota was found in the reviewed providers/seeders. Make branch/department create caps atomic under concurrency, fix fail-open entitlement behavior, include these resources in downgrade/expiry impact, and expose actual usage/effective limits. Do not charge each Branch assignment as a new Department unless the product explicitly sells that capacity.

**Finally, prove rollout safety.** Test SQL Server, Oracle and PostgreSQL migrations/model snapshots; backfill and rollback; same-tenant and cross-tenant reference rejection; duplicate pair rejection; record authorization independent of membership; multi-branch department access; independent child-department assignments with no implicit inheritance (ADR-015); concurrency at the quota boundary; and scope changes across APIs, frontend caches and mobile sync before enabling UI choices.

## Quota, permissions and seeder implications

- Existing `branches.*` and `departments.*` CRUD permission codes remain action permissions. They do not identify the target branch/department or grant scope. Add target-aware grants separately and prevent a grantor from delegating scope beyond their own grants.
- Existing OrganizationCore branch/department limits are per-tenant feature values. Seeded edition examples vary (Sports: 1 branch/2 departments, 3/10, 10/25, Enterprise unlimited); there is no universal cap. The assignment relationship should not silently change the Department count or child-tenant quota.
- Update development seeders and deterministic fixtures so each seeded Department has explicit assignment rows. Make seeders idempotent and ensure repeated runs do not duplicate active assignments.
- Before migrations, capture each tenant's existing counts and pair list. After backfill, compare counts and surface invalid/missing branch references for remediation rather than discarding them.

## Evidence limits

This impact pass followed the direct entity/configuration, command/DTO/mapping, Team/Site references, development seeder, and three provider migration trees. It did not trace every downstream API consumer, background job, export, permission grant, cache key, or production database. The repository currently has no shared branch/department access context, and no implementation work was performed. See the broader [coverage matrix](COVERAGE_MATRIX_v1.md), [quota review](ENTITLEMENT_QUOTA_REVIEW_v2.md), and [branch access review](BRANCH_ACCESS_REVIEW_v2.md).


## Authorization composition decision (ADR-019)

When a record carries both BranchId and DepartmentId, the actor must hold both grants (intersection). The explicit Department-to-Branch assignment validates the pair but grants no access by itself. TenantId fencing and action permission remain required; either scope grant alone is insufficient. Role templates may provision both grants explicitly, with independent revocation and audit. The same composition must hold for reads, writes, search, exports, background work, bulk operations and cache partitioning.
