# SCRIPE Tenant, Branch, Department and Owner Scoping

- **Status:** Design draft for owner review. The authorization foundation was approved on 2026-10-22; approval of this full specification is still pending.
- **Scope:** Greenfield target design for tenant hierarchy, operational Branches, functional Departments, row ownership, access grants, entitlements, permissions, seeders, backend/frontend/codegen integration, and verification across SCRIPE.
- **Current evidence:** Targeted source and blueprint review is documented in `reports/tenant-scope-audit-2026-10-21/`. The audit is not line-by-line complete, no live database/runtime proof was collected for the findings below, and no implementation is authorized by this document.
- **Droprompt:** The repository-required helper was absent, so this design uses local repository and blueprint evidence.

## 1. Problem and desired outcome

SCRIPE has a primary `TenantId` isolation filter, tenant hierarchy, Branch and Department CRUD, quota/permission concepts, and visible Studio scoping choices. Those pieces do not yet form an end-to-end Branch/Department authorization system. The current Department is tied to one Branch; the generic Department/Owner filters have no production module adopters, and the audit found no generic Branch scope interface/filter or common Branch context/grant path. Studio/codegen capability claims are ahead of runtime enforcement. Current usage of “RLS” can also be misleading: the reviewed implementation uses EF Core query filters and application authorization, not database-native row-level security.

The target is a single, comprehensible policy contract that preserves tenant isolation while supporting authorized operations across sites, functions and assigned users. Every UI option, generated policy and backend route must correspond to enforcement that can be proved with adversarial tests. A failed or missing authorization fact must deny access.

## 2. Domain meaning and boundaries

| Concept | Meaning | Access effect |
|---|---|---|
| Tenant | Legal/customer workspace, billing boundary and mandatory data-isolation wall | Every tenant-owned read and write is bounded by the resolved TenantId. |
| Child tenant | Independently governed tenant within a controlled group | Tenant hierarchy alone does not grant data visibility or child-creation authority. Child creation is disabled unless explicitly entitled and permitted. |
| Branch | Operational site/location inside one Tenant | Explicit Branch grants bound operational records and any narrower Site/Facility/resource grants. Branch is not a subtenant. |
| Department | Functional unit/cost center inside one Tenant, such as Finance or HR | One Department may explicitly serve several Branches, including Branches under different BusinessUnits. Assignments do not grant access. |
| Team | Optional work group under a Department | Membership and hierarchy are metadata only in the first release; they grant no record access. |
| Owner/Assignee | Actor currently responsible for a record | A declared OwnerOnly policy uses assigned OwnerId/AssigneeId. Audit CreatedBy remains immutable attribution. |
| Site/Facility/resource | Physical or bookable/stocked resource within a Branch | Optional narrower scope may reduce access within authorized Branches; it cannot expand Branch authority. |

BusinessUnit ancestry and Branch movement are organizational facts, not access grants. Branch grants follow a stable Branch ID across same-tenant BusinessUnit moves. Department children receive their own explicit Branch assignments. Parent Departments do not confer grants or Branch coverage on children.

## 3. Authorization contract

For tenant-owned data, the authorization decision is:

```text
Allow = valid TenantId fence
     AND action permission
     AND entitlement/capability where applicable
     AND every scope dimension declared by the entity policy
     AND valid same-tenant structural references
```

1. **Tenant is mandatory.** No administrator role, Owner, Branch grant, Department grant, support elevation, query-filter bypass or client header removes the TenantId fence from tenant-owned data.
2. **Scope dimensions intersect.** A record with BranchId and DepartmentId needs a Branch grant and a Department grant. The specific Branch-Department assignment must be active, same-tenant and valid. Either grant alone is insufficient.
3. **Operational rows need a Branch.** A branchless record is permitted only when its entity policy explicitly defines it as Department-wide or tenant-wide. Department-wide branchless data needs a separate explicit cross-Branch grant as well as the Department grant and action permission.
4. **Membership is not access.** Effective-dated Department/Branch membership describes organization assignment. Authorization comes from separate effective-dated grants. A role template may provision both, but each remains separately auditable and revocable.
5. **Context is not authority.** `X-Tenant-Context`, selected Branch, browser/mobile state, role names and permission labels request context or describe capabilities; the server resolves and validates the actual target and grants.
6. **Tenantless platform drill-down follows ADR-037.** A caller without ClaimTenantId must be a protected platform identity and hold a separate explicit, audited, target-tenant-bound grant. Protected status or `tenants.drill_down` alone is insufficient. Tenant-scoped callers remain inside the actual tenant subtree allowed to them. A platform grant does not remove the target TenantId predicate.
7. **Owner scope is explicit.** OwnerId/AssigneeId is mutable only through an authorized, audited reassignment command. CreatedBy is not the owner and is not rewritten by reassignment. Missing OwnerId does not match ordinary users.
8. **Grant delegation is bounded.** A grantor may delegate only scope, actions and time periods that their own authority permits. They cannot grant future-Branch coverage or a wider tenant boundary without a distinct authority for it, and role editing cannot widen a grantor's `ScopeOverride`.
   Validate the grantor's authority over the target tenant, every requested scope dimension and ID, actions, future-Branch mode and the delegated validity interval. A tenant-role assignment, permission to edit roles, or a broad `ScopeOverride` string does not itself supply this grant authority.
9. **Validity is precise.** Membership and grant windows are independent UTC half-open intervals `[ValidFromUtc, ValidUntilUtc)`. A missing end has no scheduled expiry but can still be revoked immediately. Use server time; invalidate caches at revocation and scheduled expiry.
10. **Scope-changing writes check both sides.** A move, reassignment or update that changes a record's Branch, Department or Owner must authorize the current scope and proposed scope, validate the destination references and pair, and audit before/after scope. A grant to the destination alone cannot authorize taking a record out of an unauthorized source scope.
   `TenantId` is immutable for ordinary entity commands. Cross-tenant transfer is excluded from the first release; if later required, it is a distinct privileged workflow with source and destination authorization, quota reservation, audit, and explicit lifecycle handling.
11. **Missing/invalid scope fails closed.** Expired, revoked, stale, unassigned, cross-tenant or malformed references do not grant access. Explicitly privileged bypasses must reapply tenant and scope checks at the data boundary.
12. **Allow/deny composition is monotone toward least privilege.** Action permission and each required scope dimension are conjunctive. Multiple valid grants applicable to the requested action may union scope IDs within the same dimension; a read grant cannot widen an update request. A matching explicit deny overrides an allow. No role, group, ABAC/PBAC rule, or client-selected context may widen the tenant fence or override a deny or missing required dimension.

Enumerated Branch grants cover the Branch IDs they name. New Branches are excluded unless the user has a separate, permission-gated, audited and effective-dated future-Branch grant. Branch access is the maximum operational area; optional Site/Facility/resource grants can narrow it. A Department-Branch assignment is structural validity, not an actor grant.

## 4. Organization and ownership contracts

- OrganizationCore owns Branches, Departments, BusinessUnits, Department hierarchy and `DepartmentBranchAssignment(TenantId, DepartmentId, BranchId)`.
- A Department may be in Draft with no Branch assignments. Draft Departments grant no operational data access. Activation requires at least one valid same-tenant Branch assignment. Removing the final assignment from an Active Department is rejected unless the same audited action first moves it to a non-operational state.
- Each Department-Branch pair is unique. Both endpoints must belong to the same TenantId and be active/eligible when the assignment is created or used. An operational row with both IDs must reference an assigned pair.
- Membership records are separately effective-dated from access grants. Support multiple memberships and temporary acting assignments; do not reduce the model to a single `CurrentUser.DepartmentId` claim.
- Cross-module references use logical IDs and a typed `OrganizationScopeRef` carrying tenant, scope type/id and lineage/version as required. Module boundaries retain ownership; do not introduce physical foreign keys across module databases.
- HRMS owns employment assignments and should publish typed, effective-dated Branch/Department references. Its present free-text `OrganizationUnitId` and `ORG-*` development seed do not align with the normal encrypted-Guid assignment API; correct the contract and seed fixture as part of integration.
- Identity owns authorization grants and tenant delegation. Extend the existing `OperationalScopeGrant`/`OperationalScopeAccessResolver` as the starting point for Branch and Department rather than creating a second competing scope-grant system. Existing Site/Facility/resource grants must be bounded beneath authorized Branches.
- Keep the blueprint's typed `OwnerScopeRef` for domain-owner references distinct from a user OwnerId/AssigneeId and from audit CreatedBy.
- Current WorkManagement `AssignedToId` validation confirms an assignee belongs to the tenant but is not a row-read authorization predicate. No production entity adoption of the generic OwnerOnly marker was found in the bounded census. Treat OwnerOnly as unsupported until assigned-owner query enforcement and reassignment tests exist.
- TenantDomain reclaim currently rewrites `CreatedBy`/`CreatedAt` on a soft-deleted row. Decide whether reclaim means restoration of the same logical record or creation of a new logical record; if restoration, preserve original creation audit. This is a conditional audit-history issue, not an established OwnerOnly exposure.

## 5. Enforcement architecture and data flow

Use one authoritative server-side scope evaluator in the current modular monolith. Preserve the master blueprint's ordered pipeline: authenticate principal/service identity; resolve tenant and active membership; resolve activated capability pack; check entitlement/quota; check action permission; check organization/branch/site/resource scope; evaluate ABAC/PBAC/group policies; apply field-level security and data classification; validate domain invariants; enforce concurrency/idempotency; persist; write audit/outbox; publish events/update projections; and return a permission-aware masked response. Each request and background operation must use the relevant steps; quota reservation applies to capacity-changing operations rather than ordinary reads.

Each module declares its entity scope dimensions. EF global filters/specifications compose tenant and applicable inner-scope predicates for ordinary reads. Explicit policy checks and same-tenant reference validation are also required on creates, updates, deletes, restores, direct-ID access, bulk operations, search, exports and administrative paths. Pagination and counts must be constrained before calculating totals or returning a page. `IgnoreQueryFilters` remains privileged and requires explicit re-fencing. Jobs and event consumers receive a validated tenant and explicit service identity/scope; they do not inherit request-user context.

The current scoped `AddDbContext` registration and dynamic current-user filter are retained. Do not introduce context pooling until scoped security state has a proven lifecycle and provider-safe reset. Protected response-cache entries carry tenant, grant and lineage revisions and validity bounds. Before serving a protected cache hit, validate that its revisions remain current against an authoritative source; deny or recompute when freshness cannot be established. A revocation is effective when the authoritative grant change commits, not when downstream cache invalidation or an outbox projection eventually arrives. If independently deployed modules later require local grant projections, projections must carry authoritative grant/lineage revisions and fail closed when stale; asynchronous event delivery by itself is not immediate revocation.

Treat EF query filters as defense in depth, not database-native RLS. Provider-native RLS is not a first-release requirement. If adopted later, it is supplementary and requires equivalent SQL Server, PostgreSQL and Oracle policy semantics, trusted session binding, connection-pool reset, migrations and adversarial runtime tests.

## 6. Tenant hierarchy, permissions and quotas

Keep tenant hierarchy separate from organization and inner-row scope:

- Child-tenant creation requires a distinct explicit entitlement and action permission; it is disabled by default. Enforce direct-child quota and tenant-relative descendant depth separately, plus a platform hard cap. A child does not automatically inherit child-creation capability.
- `MaxDepth` is relative to the tenant whose descendant ceiling is evaluated. Creation must pass the child-creation entitlement/permission at the immediate parent, every applicable ancestor's descendant-depth ceiling, the direct-child quota and the platform-wide absolute-level hard cap. Missing or failed entitlement state denies creation.
- An optional descendant-tenant pool has an explicit platform-designated root/cap and explicit membership. Tenant hierarchy does not enroll tenants or share access/capacity. Platform billing admins configure the pool; the root may delegate membership changes with a dedicated audited permission; members cannot self-enroll. Full-pool transfer is rejected while retaining source membership. The pool counts enrolled descendant tenants only; whether the root itself consumes a slot is a proposed interpretation (exclude it) that remains for owner review.
- Active and suspended tenants/children consume pool/direct-child capacity. Successful soft delete releases capacity; restore must reserve it again. Reservation/commit/release must be idempotent and recoverable.
- Branch and Department limits use their own effective per-tenant plan entitlements. A resource-specific tenant override replaces that resource's plan cap. The shared pool is tenant-only and never aggregates Branch or Department counts. No universal numeric cap is hardcoded. Count each Department once regardless of the number of Branch assignments; do not cap assignment edges in the first release.
- Tenant Branch/Department overrides are explicit `Inherit`, `Limited(value >= 0)` or `Unlimited`. `Limited(0)` denies creation. No override record means Inherit. An existing malformed or incomplete override fails closed. `Unlimited` removes only that Branch or Department per-tenant cap; it does not change tenant-child creation or descendant-pool limits.
- Reserve capacity against each applicable resource-specific quota before creation using idempotent reservation/commit/release/reconcile semantics for delete, cascade, restore, retries, transfers and downgrade. Identify one authoritative reservation owner per resource. A resource must not become operational/Active until every required reservation is confirmed; cross-module workflows use a non-operational pending state until then. Where ownership spans databases, coordinate with outbox-backed commands/events and compensation/reconciliation rather than assuming a distributed database transaction. Preserve existing records on downgrade, allow correction/deletion, block over-cap growth, and disable optional pack surfaces without deleting domain data.
- Permission catalog, plan entitlement defaults, tenant overrides, role templates, explicit grants and development fixtures are separate seed concerns. Do not seed broad inner-scope access merely because an account has a superadmin label. In particular, remove the opt-in dev-seed path that assigns `SYSTEM_SUPER_ADMIN` to unprotected tenantless `opsadmin`; enforce ADR-037 and add seed invariants.

## 7. Frontend, Studio, code generation and mobile sync

The frontend may select a tenant/Branch context but cannot declare authority. Add bilingual administration for Branches, Departments, explicit Department-Branch assignments, memberships, grants and effective dates only after backend contracts exist. Keep the existing feature sub-module architecture, MVVM service/repository flow and shared UI primitives.

Studio/codegen/CLI must share the same versioned scope vocabulary and validate it before rendering. Every inner-scope entity requires TenantId. Generated create/update paths stamp or validate only server-resolved references; clients cannot submit grants or bypass checks. OwnerOnly is offered only for explicit reassignable OwnerId/AssigneeId fields. Generated policies need integration tests that execute the generated context/handlers, not only template snapshots. PublicRead or other unmapped options remain hidden or rejected. Branch/Department options remain unavailable until runtime coverage passes.

The Coach App and any offline-capable client must encrypt cached offline data at rest. Sync/download authorization validates current TenantId, Branch, squad, player assignment and permission/grant revision; stale permission state must not authorize new downloads or uploads. Queued writes are re-authorized at sync time against current grants, target references and action permissions. Sync operations are audited and idempotent, with conflicts returned rather than silently applying stale authorization. These rules derive from Enterprise §13 and its sync requirements; actual Coach App sync behavior remains outside the bounded backend/frontend audit and needs a dedicated implementation review.

## 8. Persistence, providers and audit

The owner confirms there is no production database or persisted production data, so the target schema can be designed directly rather than preserving a production backfill path. The repository does contain migration history; verify no shared environment has consumed any migration ID before replacing a baseline. Keep module schemas and each module's outbox/inbox ownership. Generate and validate the final model/migrations for SQL Server, PostgreSQL and Oracle, with no cross-module physical constraints or provider-specific authorization SQL. No live database was available during the source audit.

Audit grant creation, delegation, revocation, expiry, Branch moves, assignment changes, tenant-context changes, quota overrides/reservations, pool transfers and denied cross-scope attempts. Include actor, target, tenant, reason/purpose, effective interval and correlation; never log sensitive record payloads. Grant/elevation state and its immutable security audit record commit in the owning module's transaction/outbox boundary; a best-effort central audit sink alone is insufficient. For cross-module workflows, use idempotent outbox delivery with explicit pending, retry, compensation and reconciliation states; do not imply a distributed atomic commit. Invalidate grant/lineage-versioned caches on change and expiry, while enforcing the authoritative revision check described above.

## 9. Delivery order

1. **Contain known authorization defects.** Fix null-tenant drill-down (including the opt-in dev seed), hierarchy target validation, role detail/permission/clone target checks, permission discovery, platform settings/logo target checks, Marketplace platform-only seed/action mismatch, and Venue queries that drop allowed resource IDs before pagination/counts. Add focused denial tests before expanding role capabilities.
2. **Freeze contracts and documents.** Update the canonical master organization diagram/definition to show Department-to-many-Branch assignments across BusinessUnits; publish typed entity scope and grant contracts, ownership, lifecycle and quota resolution.
3. **Finalize schema and provider migrations.** Add Branch/Department grants and assignments, memberships, lineage references, effective windows, audit, override states and reservation records in their owning modules. Verify all three provider chains from an empty database.
4. **Implement backend enforcement.** Extend the existing grant evaluator; wire declared scope policies across reads, writes, bypasses, paging, bulk, search, exports, jobs, restore and generated paths. Keep TenantId mandatory and revoke immediately.
5. **Implement entitlement and lifecycle reservations.** Cover separate tenant, Branch and Department quotas; child creation/depth including each ancestor's ceiling; the explicit descendant-tenant pool; outage behavior; delete/restore/retry; subscription recovery; and downgrade overflow.
6. **Integrate module consumers and expose UI/codegen.** Reconcile HRMS assignment contracts; add APIs and bilingual frontend workflows; enable Studio/codegen only with runtime-equivalent tests.
7. **Release verification.** Run the repository gates plus provider migration, scope, permission-seed, cache revocation, quota concurrency, background/export and downgrade tests. Do not label a capability supported until its acceptance tests pass.

## 10. Acceptance criteria

- Tenant A cannot read, reference, mutate, export or infer Tenant B records through direct IDs, search, counts, paging, bulk paths, jobs or privileged bypasses.
- Missing tenant context never widens access. Tenantless drill-down without protected identity and explicit target grant is denied; protected status or generic permission alone is insufficient.
- Grantors cannot delegate a tenant, scope ID, action, future-Branch mode or validity interval beyond their own authority. Explicit deny overrides allow; required action and scope dimensions remain conjunctive.
- Grant-delegation tests deny scope/action/time amplification, invalid role-template grants and access before `ValidFromUtc`, at the exact start, and at the exact `ValidUntilUtc` boundary; validity is half-open `[ValidFromUtc, ValidUntilUtc)`.
- Branch grants follow stable same-tenant Branch IDs but do not include future Branches unless separately granted. Site/Facility/resource restrictions cannot add another Branch.
- A tenant-owned row's `TenantId` cannot be changed by an ordinary update. A same-tenant scope move requires both source and destination authority and a valid destination; cross-tenant transfer is unavailable in the first release.
- Department membership alone grants no data. Multi-Branch assignments are explicit, same-tenant, independent across child Departments, and enforced for every row carrying both BranchId and DepartmentId.
- Branchless operational rows are denied. A declared Department-wide row requires the separate cross-Branch grant and its Department grant.
- Owner reassignment changes authorization only through audited commands and never rewrites CreatedBy.
- Team membership grants no data access in the first release.
- Grant revocation takes effect at the authoritative commit; a protected cache hit with stale or unverifiable grant/lineage revision is denied or recomputed. Outbox delay cannot preserve revoked access.
- Coach App offline sync encrypts device data and revalidates tenant, Branch, squad/player assignment and current permission/grant state on both download and upload; stale grants cannot authorize a queued write. Revalidate scope between paged sync requests, reject queued writes after revocation or assignment change, and reauthorize when a user downloads a previously generated export.
- Quota states, concurrent reservations, tenant-only pool caps, soft-delete/restore, transfer rejection and downgrade match the defined semantics without magic sentinels or fail-open adapters. Branch and Department reservations use only their separate per-tenant plan/override caps. Tenant-depth tests check every applicable ancestor separately from the platform absolute hard cap.
- An ancestor-depth case denies creation when the immediate parent permits it but a higher ancestor ceiling would be exceeded; equivalent tenant entitlements produce the same relative allowance regardless of the tree's absolute starting level. A platform hard cap independently blocks creation.
- Branch or Department creation never consumes a tenant-pool slot; child-tenant creation never consumes a Branch/Department slot; a resource-specific `Unlimited` override does not change tenant-pool restrictions.
- Grant/elevation records and immutable security audit records share the owning module's commit/outbox boundary. Cross-module reservation/projection failures remain visible and recover through idempotent retry/compensation; no distributed transaction is claimed.
- Failed or incomplete quota reservations leave the resource non-operational until reservation completion or compensation; retry and reconciliation cannot double-count or expose over-cap resources.
- SQL Server, PostgreSQL and Oracle fresh schema/migration checks pass; generated modules execute the same tenant/scope policy as handwritten modules.
- User-facing scope choices are exposed only when backend, API, generated code, permission seeds and tests agree.

## 11. Decisions left open

- Exact Branch/Department plan values and commercial edition mapping; these are configuration/pricing decisions, not domain constants.
- Whether the designated root itself consumes a tenant-pool slot. The draft recommends excluding it because only descendants are counted, but this is an interpretation for owner confirmation.
- Whether TenantDomain reclaim is a restore or a new logical record; the chosen lifecycle must define whether original `CreatedBy`/`CreatedAt` remain immutable.
- Any downgrade grace duration, notice timing and remediation UX; the data-preservation and no-new-growth contract is fixed, but timing is not.
- Whether to introduce provider-native database RLS after application-layer enforcement is proven; it is excluded from this first-release design.
- Whether future scale requires reusable Branch groups/regions or Team-scoped data; neither is required for first release and neither may inherit access implicitly.

## 12. Evidence and limitations

The decision baseline is ADR-012–038 in `.agents/memory/DECISION_LEDGER.md`. Current evidence and limitations are indexed in `reports/tenant-scope-audit-2026-10-21/AUDIT_STATUS_v1.md` and `COVERAGE_MATRIX_v1.md`. The null-claim drill-down source path is detailed in `TENANT_DRILLDOWN_NULL_CLAIM_REACHABILITY_2026-10-22.md`; tenant context registration/lifetime is detailed in `TENANT_CONTEXT_LIFETIME_REVIEW_2026-10-22.md`; blueprint interpretation is in `BLUEPRINT_CROSSWALK_REFRESH_2026-10-22.md`.

The review is targeted, not every-line certification. No production data/database was available. No runtime exploit was exercised for tenantless drill-down, no focused test was added/run for that path, and full backend/frontend/provider gates remain incomplete. Existing test results in the audit reports apply only to the named suites and cases; they do not prove universal isolation.
