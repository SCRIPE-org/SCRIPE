# Tenant, Branch and Department model — brainstorm options

Status: living brainstorm, updated 2026-10-22. Product decisions accepted so far are recorded as ADR-012–036 in `.agents/memory/DECISION_LEDGER.md`; the sections below distinguish accepted decisions from implementation recommendations and remaining policy questions.

## Product meaning

- **Tenant** is the legal/customer workspace and the hard data-isolation and billing boundary. A child tenant is an independently governed workspace with explicit delegation; it is not a branch.
- **Branch** is an operational site/location inside one tenant. It can have its own operating hours, staff assignments, inventory, cash, bookings and local managers.
- **Department** is a functional unit or cost center such as Finance, HR, Kitchen or Front Desk. It may serve one branch or several. It should not be forced to mean “the department physically inside one branch.”
- **Team** is an optional working group beneath a Department in the current OrganizationCore model. Accepted first-release policy (ADR-033): Team membership and hierarchy are organizational metadata, not an automatic Branch or record-access grant. If a feature later needs Team-owned records, add an explicit Team grant dimension while retaining TenantId and any required Branch/Department grants. This avoids accidental privilege inheritance from a parent Department.
- **Owner** is an explicitly assigned responsible user when reassignment matters. `CreatedBy` remains immutable audit attribution and should not silently double as ownership.

The current structure has `BusinessUnit.ParentBusinessUnitId` for nested operating divisions, `Branch.BusinessUnitId`, and `Site.BranchId`; Branch has no parent Branch. For regional managers, use explicit allowed-branch grants initially. If SCRIPE later needs reusable regions/branch groups, define that as a first-class scope group with explicit inheritance semantics instead of making a Branch a child tenant or assuming an undocumented BusinessUnit-to-Branch permission cascade.

## Three relationship choices

1. **Department belongs to one Branch** — matches today's required `Department.BranchId`; simple UI and straightforward local reporting. It duplicates Finance/HR across branches, makes group reporting and central functional teams awkward, and can misrepresent a department that serves multiple sites. Current nested departments can point to parents in another branch, so even the current simple rule is not consistently enforced.
2. **Department is tenant-wide** — one Finance/HR record can cover all branches, with access managed independently. It supports shared services but cannot express that a department only operates at selected branches without adding another relationship. Operational records may also need both a branch and a department.
3. **Tenant-wide Department plus explicit Department-to-Branch assignments (recommended)** — one canonical Finance/HR department can serve selected branches, or all branches, while local departments can be assigned to one. This supports central and regional organizations without making Department a subtenant. It costs more in UI, authorization and reporting complexity. Parent coverage is resolved by ADR-015: each child Department has its own explicit assignments, with no implicit inheritance. Under ADR-030, setup may begin in Draft with no Branches; activation requires at least one valid Branch, and Draft grants no operational data access. Branchless department-wide records still require their declared entity policy and separate cross-Branch grant under ADR-026.

## Proposed scope model

```text
TenantId (required isolation predicate)
  AND authorized BranchId (when the record is branch-operational)
  AND authorized DepartmentId (when the record is department-owned)
  AND authorized OwnerId (when the record is personally assigned)
```

Each dimension is optional per entity, but every declared dimension must be enforced on reads and writes. A selected branch or tenant context is a request to operate in that context, never proof of authorization. Missing, invalid, stale or unassigned scope should deny access. Cross-tenant delegation should use the existing explicit child-tenant policy; it must not be represented by BranchId or DepartmentId.

`DepartmentBranchAssignment` should be a tenant-owned relationship with uniqueness and same-tenant validation on both ends. Department hierarchy should be tenant-local. Under ADR-015, every Department has explicit Branch assignments and child Departments do not inherit them. A record that has both BranchId and DepartmentId must be valid for that department's branch assignment. HRMS should model staff's typed, effective-dated Department/Branch assignments; its current free-text `OrganizationUnitId` accepts any OrganizationCore unit type, and `StaffMember` itself has no direct `DepartmentId`.

Use the actual operational boundary consistently: if Site is the schedulable/stocked venue boundary and Branch groups Sites, decide whether records scope to SiteId, BranchId, or both. Avoid adding BranchId mechanically to every module. Central policy evaluation should compose with `TenantId`, while the persisted entity keeps the dimension needed for business queries and reporting.

## Enforcement architecture options

1. **Make EF global filters the main enforcement layer.** Every opted-in entity exposes TenantId and row-scope markers; each module DbContext applies filters from the current actor's resolved grants. This catches many ordinary list/detail reads and centralizes query composition. It is not sufficient by itself: writes, bulk paths, `IgnoreQueryFilters`, exports, jobs and detached entities bypass query predicates; actor-specific grant sets can also become stale in long-lived or pooled contexts. EF filters should remain defense-in-depth, not the only authorization decision.
2. **Require explicit scope checks in every handler/repository.** Each query and mutation passes through a Branch/Department policy guard or scoped specification. This makes action, membership and grant rules visible at the call site and handles resource-specific rules well. It also creates a broad omission risk: a new endpoint, export or background worker can forget one check, and separate modules can implement slightly different rules.
3. **Use a shared policy engine with layered enforcement (recommended).** Keep TenantId as a mandatory global data fence; resolve effective, tenant-bounded Branch/Department/Owner grants in one server-side scope service; declare each entity's applicable scope dimensions; compose query filters/specifications for reads; and require the same policy service plus reference validation on every write, bulk action and restore. Treat `IgnoreQueryFilters` as privileged and require explicit re-fencing. Bind each background job to a tenant and explicit service scope. Audit grant changes and emit idempotent organization-scope events for cache and consumer reconciliation. This costs more up front but gives one policy contract with multiple enforcement points and matches the blueprints' ordered authorization pipeline better than a single EF feature.

The recommendation depends on fail-closed behavior: a missing or expired scope grants no inner-scope access; a selected branch is context, not authority; Branch and Department grants intersect; and no bypass such as SuperAdmin silently widens tenant-bounded grants. Generated code and Studio should be enabled only after integration tests prove the policy at query, write, bypass and generated-module boundaries. This is a design proposal, not a shipped architecture.

## Proposed organization and authorization contracts

- **Organization identity:** `OrganizationScopeRef` is the stable cross-module reference `(TenantId, ScopeType, ScopeId, LineageVersion/Lineage)` required by the master blueprint. Branch, Site, Department and BusinessUnit IDs remain module/domain IDs; no cross-module physical foreign keys are introduced. A move changes lineage and emits an event while preserving stable identity when it remains in the same tenant.
- **Organization relationships:** `DepartmentBranchAssignment(TenantId, DepartmentId, BranchId)` expresses explicit coverage, validates both endpoints in the same tenant, and has a uniqueness constraint. Membership rows express a person's effective organization membership. They do not imply record access. Parent Departments do not implicitly add Branch assignments.
- **Authorization:** action permissions answer “may this principal perform this action?”; effective-dated scope grants answer “within which authorized organization references?”; membership answers “which units is this person assigned to?”; entitlement/quota answers “is this capability available and how much may be created?” The server intersects the required answers. A row with BranchId and DepartmentId needs both grants plus a valid Department-Branch assignment. A tenant admin receives no inner-scope bypass unless a tenant-bounded audited grant exists; platform support uses a separate target-specific, expiring elevation. Extend the existing `OperationalScopeGrant` and `OperationalScopeAccessResolver` for Branch/Department scope and use Branch access as the upper bound for current Site/Facility/Resource grants. Keep this distinct from `ScopeGrant` and `DataScopeService`, whose current string scopes (`own`, `own_tenant`, `hierarchy`, `all_tenants`) control permission-level tenant visibility; do not create two competing organization-grant systems.
- **Branch-scoped roles:** treat the role as a bundle of action permissions and bind each user-role assignment to an explicit tenant/Branch scope set plus an effective interval. Role assignment does not itself create grants, choose future Branches, or bypass Department grants required by a row. Grantors may assign only permissions and Branch scopes they are allowed to delegate; role editors cannot broaden their own assignment through `ScopeOverride`. Keep platform-wide role assignment distinct from tenant and Branch-scoped assignment. This makes the Enterprise blueprint's Branch-scoped role candidate compatible with the accepted independent-grant model.
- **Owner references:** mutable `OwnerId`/`AssigneeId` should identify an assigned actor and remain separate from audit `CreatedBy`. Some blueprint aggregates use typed `OwnerScopeRef` to point at a domain owner that may not be a user; preserve that typed domain reference separately, and enable `OwnerOnly` only where the entity's owner meaning is explicit.
- **Grant lifecycle:** persist who granted/revoked access, target principal, TenantId, scope type/ID, effective UTC interval, reason and audit correlation. Enforce grantor ceilings; role assignment must not let a role editor self-escalate `ScopeOverride`. Revocation denies immediately, invalid scope relationships deny on use, and cache entries expire or invalidate with grant/lineage revisions.
- **Entitlements and seeds:** seed action-permission catalogs, edition quota defaults, role templates, and development fixtures through distinct paths. Do not seed broad inner-scope access just because a tenant-superadmin role exists. Show effective limits after edition, tenant override and explicit shared pool composition. Count Branches and Departments per tenant; do not multiply Department quota by its Branch assignments unless the product explicitly introduces a separate assignment quota. Keep direct child count, depth and shared descendant pool as separate entitlement keys.

This is a candidate contract for the design review, not an implemented schema. The master blueprint supports typed scope references, scoped grants, effective dates, audit and quota reservations. The owner states there is no database or persisted production data; accordingly the accepted implementation plan targets the final greenfield schema rather than production backfill or rolling migration compatibility.

## Enterprise guardrails to design before enabling UI options

- Runtime policy must be connected end-to-end: entity contract, model mapping, query filter or explicit policy, write validation, handler/API guard, generated code and UI. A Studio choice must never imply enforcement that the generated backend does not have.
- Apply tenant fencing first and unconditionally. Validate that referenced Branch, Department, Site and Owner belong to the same tenant and that any department/branch pair is assigned.
- Evaluate allowed branch/department sets from server-side grants. Headers and UI selectors only select active context. Define whether managers receive direct grants, hierarchy grants, or both, and make revocation take effect predictably.
- Separate department membership from record assignment. An employee may belong to multiple departments and branches; model effective access as grants, not a single `CurrentUser.DepartmentId` claim.
- Quota writes need atomic enforcement under concurrent creation. Entitlement-service failures must not become unlimited features or quotas. **Accepted ADR-034–036 policy:** plan entitlement is the default; an explicit tenant cap replaces that plan cap; an explicit group-pool cap remains an independent ceiling. Tenant overrides use `Inherit`, `Limited(value >= 0)`, or `Unlimited`; zero means no capacity, and missing/invalid states fail closed. Current code still uses string values and `-1` sentinels in some quota paths, so this accepted contract is not yet implemented end-to-end. Add an inspectable effective-value explanation and atomic reservation across both tenant and pool limits.
- Partition API and browser caches by tenant and active operational scopes. Clear or re-key them on context changes.
- Audit grants, context changes, hierarchy edits, quota overrides, and denied cross-scope attempts without logging sensitive record contents.
- Test adversarial combinations across EF queries, writes, bulk jobs, search, exports, caches, and database providers. Include concurrent quota boundary tests and stale/missing-context tests.

## Recommended delivery order — canonical critical path

This is the single authoritative sequence. The later sections add design detail, current evidence, and acceptance scenarios; they are not alternate roadmaps.

1. **Contain existing authorization defects.** Fix exact target-tenant membership/delegation for hierarchy, role detail/permission/clone, creation-permission discovery, platform settings, and tenant-logo operations. Repair the six Venue paged queries that drop allowed resource IDs before count/paging. Correct Marketplace platform-only permission seeding and add handler checks. Treat subscription resume and concurrent base-plan assignment as separate tenant/entitlement integrity defects. **Exit evidence:** focused denial tests for arbitrary, sibling, ancestor, foreign role, and empty/partial resource scopes; API or repository integration tests prove filtering occurs before counts and writes.
2. **Freeze organization semantics and canonical docs.** Apply accepted ADRs: Tenant is mandatory outer wall; Branch is operational; Department is functional with explicit multi-Branch assignments that can cross BusinessUnits; no implicit child Department inheritance; membership is not access; Branch∩Department grants; OwnerId is separate from CreatedBy; Team is metadata. Update the master diagram/definition to show the accepted cardinality. **Exit evidence:** reviewed schema/API contract and decision crosswalk agree; every identifier has an owning module and same-tenant validation rule.
3. **Finalize the greenfield schema and provider migrations.** Add Department-Branch assignments, scope grants/memberships with effective windows/audit, stable organization references/lineage, quota state representation, and module-owned reservation/outbox records without cross-module physical FKs. Resolve Oracle schema drift and SQL Server/Oracle outbox ownership. Generate SQL Server, PostgreSQL, and Oracle migrations/snapshots from the finalized model before downstream APIs depend on them. **Exit evidence:** empty-schema apply and model parity per provider, same-tenant constraint/index tests, correct module schema and outbox/inbox ownership. Recheck whether any shared environment consumed old migration IDs before replacing baselines; otherwise append corrections.
4. **Implement one authoritative backend policy.** Resolve authenticated Tenant/Branch/Department/Owner grants on the server; preserve TenantId on every tenant-owned row; validate references and Department-Branch pairs; apply Branch as an upper bound to Site/Facility/resource scope; use both Branch and Department grants where both dimensions apply; enforce read, direct-ID, count/page, write, bulk, delete/restore, search, export, jobs, and privileged bypass paths. Remove role-name row-filter bypasses. **Exit evidence:** provider-backed EF/API adversarial tests prove TenantId plus each declared scope, grant expiry/revocation, no null-context widening, and consistent results across bypass/background paths.
5. **Implement entitlements, quotas, seeders, and lifecycle.** Enforce plan cap or explicit tenant override (`Inherit`/`Limited(n≥0)`/`Unlimited`), plus an independently configured aggregate group-pool ceiling; explicit Unlimited never bypasses the pool. Keep child-tenant enablement, direct-child quota, tenant-relative depth, and descendant pool as distinct controls. Add atomic reserve/commit/release/reconcile for create, delete, cascade, restore, retry, pool transfer, and downgrade; preserve existing data on downgrade and block over-cap growth. Seed permissions, plan values, and tenant overrides separately; expose effective-limit explanations. **Exit evidence:** exactly one winner at the final slot under concurrency; tests for every state, outages, restore, pool membership, transfer rejection, subscription recovery, and downgrade overflow.
6. **Integrate module consumers and expose the contract.** Declare each entity's dimensions; update APIs, background services, caches, and outbox consumers; add bilingual authorized Branch/Department administration and context UI. Update codegen/CLI to require TenantId for every inner scope, validate writes, and generate runtime tests. Remove or explicitly implement lossy options such as PublicRead. Keep Studio choices hidden/marked unsupported until the backend contracts pass. **Exit evidence:** generated-context integration tests, round-trip tests, cache invalidation on grant/lineage revisions, and end-to-end API tests.
7. **Release verification.** Run complete backend/frontend builds and tests, `scripe check`, migration status, fresh-provider migration tests, adversarial scope and concurrency suites, and deployment/recovery checks. **Exit evidence:** captured terminal output for each gate and no unresolved high-risk authorization findings. Current audit records incomplete full tests/builds, unknown migration status, no live database, and no generated-authorization integration suite.

Do not expose a scope selector or begin relying on client headers before the backend evaluator and its runtime tests pass. Provider model/migration proof belongs immediately after the schema contract and again in release verification; a late migration smoke test is too late to discover schema ownership errors.

## Known current gaps this proposal addresses

The current code has a tenant fence, tenant hierarchy, Branch/Department CRUD and seeded quota/permission concepts. Department is currently tied to one Branch. Generic Department/Owner filters are not wired into module DbContexts found by the audit; no shared branch filter was found. Existing creator attribution is used by the generic owner marker. Branch context and Studio/codegen branch policy are absent. Studio also exposes `PublicRead`, but its export/import mapping loses that policy and no backend contract implements it. The hierarchy-mode `CanAccessTenant` predicate needs correction and adversarial tests. Branch/department quota count-then-create and entitlement adapter fail-open behavior need hardening.

Blueprint alignment item: the master blueprint's section 4.3 diagram nests Department under one BusinessUnit, while accepted ADR-032 lets an explicitly assigned Department span Branches from multiple BusinessUnits. The blueprint does not define this cardinality elsewhere. Update the canonical diagram/definition or record an explicit exception before implementation so it cannot be mistaken for a same-BusinessUnit constraint. The Enterprise blueprint lists Branch-scoped roles as a Release 1 candidate; the role-assignment scope contract above is the recommended interpretation, not an implemented feature.

Evidence and limits are in `AUDIT_STATUS_v1.md`, `BACKEND_REVIEW_v1.md`, `HIERARCHY_REVIEW_v1.md`, `FRONTEND_REVIEW_v1.md` and `QA_REVIEW_v1.md`. This is targeted review evidence, not proof of every line in the monorepo.

## Accepted design constraint and remaining decisions

**Accepted by the product owner:** (1) Department membership and record authorization are separate; membership alone does not grant access to department-owned records. Role templates may intentionally provision both, but each remains independently revocable and auditable. (2) One canonical Department may serve multiple Branches through explicit assignments. A combined Branch+Department record must use an assigned pair. These decisions are recorded in ADR-012 and ADR-013 in `.agents/memory/DECISION_LEDGER.md`.

**Accepted design:** Tenant is the isolation boundary; Branch is the operational boundary; Department is a tenant-owned functional unit with explicit assignments to one or more branches. Child Departments do not inherit Branch assignments. Membership remains separate from record authorization. Tenant administrators need explicit audited inner-scope grants (ADR-025). Operational rows require BranchId; truly department-wide branchless data requires its own explicit cross-Branch grant (ADR-026). Department membership and access grants are independently effective-dated, including temporary acting grants (ADR-027). Branch grants follow the stable Branch ID across same-tenant BusinessUnit moves; the move is audited and grants no access to other Branches (ADR-028). Full-pool transfers are rejected while preserving current membership (ADR-029). Remaining design work is mainly lifecycle, reservation recovery, and enforcement detail.

## Target permission and quota semantics (proposal)

Treat three controls as independent gates: (1) the edition/tenant entitlement says whether a module and its capacity are available; (2) permission says which action the actor may perform; (3) server-resolved scope grants say which tenant, branch, department or owned records the actor may affect. The request must pass all three. A UI context or HTTP header only selects among server-authorized scopes.

For tenant trees, keep `MaxDirectChildren` and `MaxDepth` distinct. A child tenant may create further tenants only when the parent has the relevant creation permission and entitlement and both direct-child and depth caps pass. Its Branch and Department caps resolve independently from its plan or explicit tenant override; any explicitly designated group pool adds an aggregate ceiling and never replaces the per-tenant cap. Keep the child-descendant pool (which counts enrolled Tenants) distinct from any Branch/Department resource pool. Branches and Departments remain inside one tenant and must never consume the child-tenant quota.

For organization scope, define role templates at tenant, branch and department level; each assignment has an explicit target set. An actor can grant no more scope than they hold, and whether a grant applies to child tenants is a separate audited delegation. Avoid overloading `all_tenants` to mean both system-wide access and “my tenant plus descendants.” Use typed scope values and compute the final allowed tenant/branch/department sets on the server. Tenant fencing remains mandatory for every tenant-owned row.

Seeders should be idempotent but distinguish permission catalog, tenant permission pool, role templates, module entitlements and numeric quotas. The current tenant-superadmin seeder adds all non-platform permissions with hierarchy scope, which is a valid broad-admin policy only if that scope is intentional and constrained by explicit tenant-tree delegation. Future branch/department manager templates should receive explicit assignments rather than inheriting tenant-superadmin access. Show operators the effective permission sources and quota values after edition defaults, tenant overrides and shared pools are composed.

## First acceptance scenarios

1. A Tenant A user cannot read or mutate Tenant B rows even if they submit B's tenant, branch or department ID.
2. A parent-tenant user cannot enter a child tenant without an explicit delegated hierarchy grant; unrelated siblings and ancestors stay denied.
3. A branch manager for Branch A cannot access Branch B records; selecting Branch B in the UI does not add authority.
4. A central Finance user can access a Finance record only when holding both the Department grant and the matching Branch grant; each Branch/Department pair must be explicitly assigned.
5. A row carrying both BranchId and DepartmentId is rejected unless that Department is assigned to that Branch in the same tenant.
6. Owner reassignment changes owner-scope access without rewriting CreatedBy audit history; missing owner/branch/department context denies scoped access.
7. Imports, background jobs, search, exports and caches preserve the same scope rules as interactive reads and writes.
8. Two simultaneous creates at the last quota slot yield exactly one success; an entitlement-service outage never silently converts a finite or unknown limit to unlimited.

## Brainstorm priority adjustment from expanded security review

Before building the organization-scope model, close the priority authorization defects found so far: hierarchy-mode target checks; target-tenant checks on role detail/permission/clone paths; platform-global settings and tenant-logo writes; the six Venue repositories that omit allowed resource IDs before count/paging; and Marketplace platform-only actions. Add negative tests for each issue class. These are confirmed source findings in bounded call-path reviews, not an exhaustive list of every authorization defect. The filter inventory is 66 files under the normalized `SCRIPE-Backend/src/**/*.cs` search (outside Seeding/Seeder), while an earlier broader report counted 88; neither count is a semantic proof of all bypass behavior.

## Brainstorming point to react to

For the strongest enterprise organization model, keep the security axes orthogonal: Tenant is the mandatory legal/data/billing boundary; Branch is the operational/geographic axis; Department is the functional/cost-center axis; Site/Facility is the actual bookable or stocked resource; Owner is assignment to a person. Store Department once per tenant and connect it to one or more Branches through explicit assignments. A staff member can have several effective-dated memberships; that membership does not automatically grant access to every record. Records carry the business axes they need, and the backend intersects those with permissions and server-held grants.

Accepted decisions: Department membership does not grant record access; a canonical Department may serve multiple explicitly assigned Branches; and each child Department must receive its own explicit Branch assignments. Department hierarchy does not itself grant data access.

## Impact assessment for the accepted Department model

The current scalar `Department.BranchId` appears in OrganizationCore entity/configuration, CRUD command and request/response contracts, mapper, dev seeders, and SQL Server/Oracle/PostgreSQL migrations/snapshots. Team belongs to one Department; Site belongs to one Branch; HRMS still uses an untyped OrganizationUnitId. No OrganizationCore Department management UI or branch/department active-scope provider was found in the reviewed frontend. The owner states no database or persisted data exists; the final model can remove this scalar and use an explicit assignment relation without production backfill. Fresh provider migration and seed parity remain required. See `DEPARTMENT_BRANCH_IMPACT_v1.md`.

## Additional accepted design constraint (2026-10-22)

**Product owner decision:** each Department has its own explicit Branch assignments. Child Departments do not automatically inherit a parent's assignments. Any convenience action that copies assignments should be an explicit command with authorization, validation, and audit evidence; it must not change effective scope implicitly when the org tree changes.

Consequences: the Department-to-Branch assignment is authoritative per Department. A row with both BranchId and DepartmentId is valid only when that exact pair is assigned in the same tenant. Parent/child Department relationships remain useful for organization charts/reporting but do not confer data access. Tests must cover adding/removing assignments, moving a department in the tree, stale grants, and cross-tenant/cross-branch pairs.


The Department-inheritance question is resolved by the product owner: explicit per-Department Branch assignments, with no automatic inheritance. The Branch/Site/Facility/resource composition decision is accepted (ADR-014). Child-tenant delegation, pool governance/lifecycle, administrative grants, branchless Department records, effective dates, Branch moves, pool transfers, Department activation, and future-Branch grants are recorded in ADR-016 and ADR-018–031. Remaining product choices are exact edition caps and any grace duration/remediation experience for over-cap downgrades. ADR-036 also resolves quota override representation as explicit Inherit/Limited/Unlimited states; no assignment-edge cap is planned for first release. The core access and lifecycle contract is settled.

## Accepted Branch and physical-resource scope decision (2026-10-22)

The product owner selected Branch grants as the outer operational boundary, with optional narrower Site/Facility/resource grants to restrict a role further. A Branch grant covers eligible operational records throughout that Branch when no narrower restriction applies. Narrow scopes cannot expand access beyond the actor's authorized Branch set, and a selected client/request context is never authorization by itself. ADR-014 records the decision. Each module still needs an explicit scope declaration for its records and endpoint tests across list, detail, writes, bulk actions, search and export.

## Accepted child-tenant creation decision (2026-10-22)

**Product owner decision (ADR-016):** child-tenant creation is disabled unless explicitly enabled for that tenant by an entitlement and the actor has the required permission. Both the parent's maximum direct-child count and maximum hierarchy depth must pass. A child tenant does not inherit child-creation capability or cross-tenant access automatically. Branch and Department counts remain separate from child-tenant counts.

This matches the master blueprint's controlled-group policy (`SCRIPE_Ultimate_Master_Blueprint.md:284-290`): parent/child tenants are for genuine controlled groups, franchises, holdings, federations, or managed networks; they are not a substitute for branches, customers, rented venues, or programs; child authorization is not automatic.

**Current implementation status from source inspection:** Identity has `Tenancy.MaxDirectChildren` and `Tenancy.MaxDepth`, `CanCreateSubTenantAsync`, and a row lock/count inside the tenant-creation transaction. Edition seeds vary (direct-child limits include 0, 3, 5, and -1; depth limits include 0, 1, 3, and 10). `TenantQuotaService.GetEffectiveLimitAsync` treats -1 as “fall back to TenantSettings,” whose effective default can also be -1 (unlimited). The inspected feature catalog has `Tenancy.Enabled` and numeric limits, but no separate `Tenancy.AllowChildTenants` capability. Thus current code contains useful count/depth controls, but the newly accepted disabled-by-default explicit entitlement and fail-closed requirement is not yet proven and appears incomplete in the fallback/unlimited cases. The endpoint already requires `tenants.create`, and the handler checks that the selected parent is within `GetAccessibleTenantIds("tenants.create")`. The alignment gap remains: no separate child-tenant enable capability was found, and the -1 limit fallback can resolve to legacy -1/unlimited. Add an explicit `Tenancy.ChildTenants.Enabled` entitlement (or an equivalently unambiguous enabled state), keep direct-child/depth limits separate, fail closed on unknown entitlement state, and add tests for missing editions, NoOp entitlement topology, explicit zero/finite/unlimited values, unauthorized parents, and concurrent quota-edge creates.


## Child-tenant source path confirmation

TenantsController.CreateTenant is protected by PermissionRequired(tenants.create). CreateTenantCommandHandler resolves the requested/default parent, checks it against the data-scope result for tenants.create, enforces Tenancy.MaxDepth, and calls CanCreateSubTenantAsync inside the transaction. That quota service locks the parent and counts direct children. This is meaningful existing protection. However, GetEffectiveLimitAsync treats an edition value of -1 as a fallback to TenantSettings, and the fallback may itself be -1/unlimited. Therefore a missing or NoOp entitlement source is not equivalent to an explicit enablement decision. Edition seeding intentionally varies direct-child and depth caps, including unlimited direct children for an edition; configure only editions with an explicit child-tenant entitlement under ADR-016; existing customer edition assignments were not inspected.

## Security acceptance additions

9. A tenant with hierarchy scope cannot access an arbitrary, unrelated tenant ID; child permission-list results are returned only for an explicitly delegated actual descendant, and the server validates the target's lineage.
10. A parent cannot create a child tenant unless its explicit child-tenant entitlement is enabled, the actor has `tenants.create`, the target parent is within the actor's delegated scope, and the direct-child and depth caps all pass. Missing entitlement state denies; a child does not inherit the capability.

## Accepted Owner scope decision and current mismatch (2026-10-22)

**Product owner decision (ADR-017):** owner-scoped records use a separately assigned OwnerId/AssigneeId; CreatedBy remains immutable audit attribution. Reassignment is an authorized, audited operation. An unassigned owner does not match ordinary users.

**Source cross-check:** Core's `IOwnerScopedEntity` currently exposes CreatedBy, and `BaseDbContext.ApplyRowSecurityFilters` compares it directly to current user ID; `IDepartmentScopedEntity` is filtered against one DepartmentId claim with nullable equality. No department claim issuance path was found in reviewed Identity source. Studio labels OwnerOnly as `CreatedBy == CurrentUser`. Codegen and CLI emit the generic filter call, but no production module DbContext invokes it and no backend runtime test was found. Codegen supports Owner/Department modes but not Branch mode, and direct renderer probes confirm both OwnerOnly and DepartmentScoped can omit TenantId with `multiTenant:false`. These defects mean the options must stay disabled until corrected and tested. Source evidence: `SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IDataScopedEntities.cs:4-16`; `Core.Infrastructure/Database/BaseDbContext.cs:526-536,575-617`; `Core.Application/Abstractions/ICurrentUser.cs:153`; `SCRIPE-Dev-Tools/scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:889-895`; `SCRIPE-Dev-Tools/scripe-codegen/src/types.ts:176`, `validate.ts:107`, `render-feature.ts:137-140`; CLI template `scripe-cli/templates/backend/module/DbContext.cs.hbs:48`.

Acceptance tests should execute the generated EF context and prove TenantId + Branch + Department + Owner composition, fail closed on missing/unassigned scope, apply reassignment without rewriting CreatedBy, enforce explicit Department-Branch assignments, reject Department-scoped tenant entities without TenantId, and show permission revocation takes effect.

## Accepted tenant hierarchy depth semantics and current mismatch (2026-10-22)

**Product owner decision (ADR-018):** `Tenancy.MaxDepth` is measured relative to the tenant whose descendant-tree entitlement is being enforced. The immediate parent must have child-creation entitlement and permission; ancestor descendant-depth ceilings remain binding; a separate platform-wide absolute level cap protects against unbounded trees. `Tenancy.MaxDirectChildren` stays a distinct immediate-child quota.

**Current code:** `CreateTenantCommandHandler` sets `tenant.HierarchyLevel = parent.HierarchyLevel + 1`, then compares that absolute value to the immediate parent's `Tenancy.MaxDepth`. This makes plan meaning vary with the parent's existing platform depth and does not check each ancestor's own ceiling. The implementation therefore needs a relative-depth evaluation over the actual ancestor chain plus an independent platform cap.

## Resolved combined-scope policy

The product owner accepted intersection semantics (ADR-019): for a record carrying both BranchId and DepartmentId, the actor needs both grants, plus the action permission and TenantId fence. The Branch-Department pair must be explicitly assigned within the same tenant. Either grant alone is insufficient; role templates may explicitly provision both, with separate revocation and audit. Owner assignment further narrows access only where the entity declares that policy.
## Accepted optional descendant pool and current implementation gap (ADR-020)

The product owner selected an optional group-wide total-descendant cap, separate from each tenant's direct-child quota and relative depth cap. Current Entitlements has an internal `Identity.TotalTenantPool` feature and shared pool counter metadata, but `TenantQuotaService.CanCreateSubTenantAsync` enforces only direct-child count. Tenant creation increments the parent counter after create and does not call `TryReserveSlotAsync`; pool presence therefore does not prove a creation gate. Shared-pool metadata and aggregate capacity checks also need deeper-tree membership and cross-tenant concurrency review. Treat this as planned enforcement, not an implemented guarantee. Full evidence and required transaction/tests are in `ENTITLEMENT_QUOTA_REVIEW_v2.md`.

Resolved product detail: the platform designates the pool root and cap; membership is explicit; active and suspended enrolled tenants consume capacity; successful soft deletion releases it and restore reserves again; the root may delegate member changes through a dedicated permission. Full-destination transfer behavior is accepted in ADR-029: reject the transfer and preserve source membership. Implementation still needs atomic reservations and recoverable pool-transfer handling.

**Accepted transfer policy (ADR-029):** reserve capacity in the destination pool before changing membership or releasing source capacity. If the destination cannot reserve a slot, reject the transfer and leave the tenant enrolled in the source pool until an authorized capacity increase. Never create a temporary over-capacity state. The current quota path only increments per-tenant counters after child creation and has no atomic transfer or pool-level reservation. Because Identity and Entitlements can use separate databases, coordinate this with an idempotent outbox-backed reservation workflow (reserve, membership commit, release old pool; compensate destination reservation on failure), not a cross-module physical transaction or foreign key. Reconcile interrupted operations against authoritative membership and tenant lifecycle state.

### Accepted decision: group pool root and enrollment (ADR-021)
An optional total-descendant quota is owned by an explicitly designated tenant-group root and counts only explicitly enrolled tenants. Parent-child relationships alone do not enroll tenants, share capacity, or authorize access. ADR-022–024 resolve lifecycle and governance; ADR-029 resolves full-destination transfers. Pool creation and transfer still need atomic reserve/commit/release and cross-member concurrency handling. Remaining implementation policy includes recovery for interrupted reservations and the capacity increase/restore workflow.

### Accepted decision: shared-pool lifecycle (ADR-022)
Active and suspended enrolled tenants consume shared capacity. Successful soft deletion frees the slot; restoring requires an atomic reservation and may fail if the pool is full. Cascades and retries must release each descendant exactly once. ADR-023 separately resolves direct-child lifecycle: active and suspended children count, successful soft deletion releases a slot, and restore must reserve again. Current child counting still includes soft-deleted rows.

### Accepted decision: direct-child quota lifecycle (ADR-023)
Direct-child capacity counts active and suspended children. Successful soft deletion releases a slot; restore must atomically reserve before restoring and can fail at a full cap. Cascades release each parent-child edge exactly once. Current counting includes soft-deleted children and cascade deletion only decrements the top target's parent counter, both requiring implementation changes.

## Detailed requirements attached to the canonical delivery phases
This section adds detail to the single delivery order above; it is not a second sequence.

- **Phase 1:** Correct exact tenant hierarchy checks in production and test fakes, protect permission discovery for unrelated parents, validate target tenant on role and logo operations, and restrict global settings to platform authority. Include source-confirmed Venue and Marketplace issues listed in the issue register.
- **Phases 2–3:** Define ownership of Tenant, Branch, Department, assignments, memberships, grants, owner fields, and pool configuration. Keep membership, entitlement capacity, action permission, and record scope separate. Use the existing operational grant resolver as the Branch/Department foundation, with explicit tenant-bounded administrator grants and separate expiring support elevation.
- **Phase 4:** Validate same-tenant Branch/Department pairs, support multiple effective memberships rather than one Department claim, deny missing scope, preserve no-inheritance semantics, authorize owner reassignment, and cover list, direct read, writes, delete/restore, export, bulk, search, jobs, and privileged bypasses. Runtime provider tests must pass before generated policies are considered supported.
- **Phase 5:** Add child-tenant opt-in and tenant-relative depth with a platform hard cap, direct-child reservations, explicit pool enrollment, idempotent delete/cascade/restore/retry, and authoritative counter reconciliation. Preserve suspension causes so resume only recovers admins and descendants changed by that same lifecycle event. Active and suspended consume capacity; successful soft deletion releases it.
- **Phase 6:** Add audited bilingual APIs and UI for assignments/grants, keep selected Branch context non-authoritative, and extend codegen/CLI only after backend contracts and tests exist. Keep child creation and optional inner scopes disabled unless explicitly entitled and authorized.
- **Phase 7:** Exercise final provider schemas, cross-tenant denial, scope intersections, quota races, restore/downgrade and generated fixtures; then enable capabilities in a staged release with audit/reconciliation monitoring.

Frontend visibility or a generated interface does not create enforcement. Backend policy and runtime tests must precede publishing an option as supported.

### Accepted decision: pool governance (ADR-024)
Platform billing/platform authority sets the designated pool root and total-descendant cap. The root may delegate membership add/remove to an authorized group administrator with a dedicated permission. The manager may enroll only eligible tenants and cannot change root/cap or enroll itself without explicit authority. Membership changes are audited; pool membership does not grant data or child-creation authority. Implementation must separate platform pool configuration from delegated membership management and validate the manager's scope ceiling.

## Source-backed issue register for the canonical phases
The findings below feed the security-containment and quota phases above; their order here is by risk category, not a competing delivery sequence.
1. **Tenant-target authorization defects:** fix exact hierarchy membership; add target-tenant checks to role detail, role permissions, and role cloning; restrict platform-global SystemSettings to platform authority; authorize logo updates against the target tenant. These paths currently trust an action permission without checking the addressed tenant/role.
2. **Operational scope gaps inside a tenant:** apply `allowedResourceIds` in all six affected Venue paged repositories (resources, calendars, exceptions, reservations, booking requests, and holds) before total count and pagination. Add empty-set and subset integration tests. Treat selected tenant/branch UI context as a requested context only.
3. **Fail-closed security foundations:** validate role `ScopeOverride` against an allowlist and grantor ceiling; remove implicit superadmin bypasses for inner scopes unless backed by explicit grants; ensure missing Department/Branch/Owner context denies rows rather than matching nulls or broadening results.
4. **Quota and lifecycle integrity:** replace count-then-add org caps with atomic reservations; add explicit child-tenant entitlement and relative depth; implement explicit pool root, membership and dedicated governance permissions; align delete/cascade/restore counters with active+suspended/deleted lifecycle; reconcile counters from authoritative tenant records.
5. **Only then publish full scope controls:** migrate Department↔Branch to explicit assignments; add backend Branch/Department/Owner filters and request context; add generated EF integration tests; align Studio/codegen/CLI and bilingual admin screens; remove or fully specify unsupported/lossy options such as PublicRead; stage enablement after cross-tenant, intersection, revocation, and concurrency tests pass.

Do not treat `ApplyTenantFilters` coverage as proof of Branch, Department, Owner, role-target, resource-grant, or write-path enforcement.

## Accepted policy: administrative inner-scope grants (ADR-025)
Tenant administrator status does not automatically bypass Branch, Department, or Owner scope. An administrator needs explicit, auditable grants for the dimensions they manage; each grant is bounded by the tenant and does not replace the action permission. TenantId remains mandatory. Platform support uses a separate expiring, target-tenant-bound elevation with purpose/reason and immutable audit events, not a general tenant-user role. This keeps action permission, scope grant, tenant fence, and support elevation distinct.

Current source evidence for the accepted policy: `BaseDbContext.ApplyRowSecurityFilterForEntity` bypasses both owner and Department comparisons when `IsSuperAdminUser` is true (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:526-617`). `CurrentUserService.IsSuperAdmin` is true for either `SUPER_ADMIN` or `SYSTEM_SUPER_ADMIN` role (`Core.Infrastructure/Services/CurrentUserService.cs:118`). The row filter composes with previously declared filters, so this shortcut does not itself remove TenantId filters. The implementation must replace the role-label shortcut with explicit grants before row-scope filters are enabled in production.

Current Venue behavior is a separate, already-implemented policy: tenant-wide Venue scope allows an admin's targets after tenant validation; restricted Venue scope grants bypass to the protected tenant owner, `venue.scope.override`, and system-protected admins. Ordinary admins need matching Site/Facility/Resource grants. This behavior does not settle Branch/Department policy because those target kinds are absent. Focused source and test evidence is in `BRANCH_ACCESS_REVIEW_v2.md`.

## Accepted branchless Department-data rule (ADR-026)
ADR-019 settles rows that carry both BranchId and DepartmentId: both grants are required. The product owner now also decided that operational rows require BranchId. A branchless Department-scoped row is valid only when its entity policy explicitly declares department-wide data; it needs the Department grant, action permission, TenantId fence, and a separate explicit cross-Branch grant limited to that Department's current same-tenant Branch assignments. Assignment and selected client context do not imply that grant. Add tests for branch-required writes, partial Branch grants, department-wide access with/without the separate grant, assignment changes, revocation, and cross-tenant denial before enabling generated policies.

## Accepted effective-date rule (ADR-027)
Department membership and scope grants have independent UTC validity windows. Resolve them using server time with a half-open `[ValidFromUtc, ValidUntilUtc)` interval; a missing end is unbounded until revoked. Temporary acting access is an explicit grant with its own scope, actions, grantor, reason, and expiry. Membership still does not grant data access, and revocation takes effect immediately. Cache state must not outlive a grant's expiry or revocation.

## Accepted Branch-move rule (ADR-028)
Branch grants target stable Branch IDs and follow the Branch through a BusinessUnit move within the same tenant. The move needs its own permission and audit event with before/after lineage; it never grants access to other Branches by hierarchy. Cross-tenant transfer is a separate privileged operation requiring explicit revalidation and reauthorization. Any Department/Branch assignment that becomes invalid is denied immediately, and dependent caches and projections must be reconciled through idempotent outbox events.

## Existing operational grants are a partial foundation, not the Branch/Department feature

Identity's `OperationalScopeGrant` system supports Site, Facility, and Resource targets for Venue operations. It does not currently include Branch or Department targets. Grant management is tenant-bound and permission-gated, but creation records a target ID without checking that the target exists in the tenant; the resolver relies on the calling operational module's hierarchy facts at use time. The accepted model should add Branch and Department grants as independent authorization dimensions, validate the target's tenant at grant time and again at use time, enforce a grantor ceiling, and preserve Site/Facility/Resource as optional narrower grants. A valid Department↔Branch assignment proves the pair is structurally valid; it does not grant access. Reference details are in `PERMISSION_QUOTA_REAUDIT_v1.md`.

## Resolved pool governance choice (ADR-024)

The platform defines the pool root and cap. The root may delegate explicit pool-member changes to a group administrator through a dedicated permission. Pool membership alone grants no access to member data and no authority to create tenants or change the pool's commercial limits. Audit actor, pool, target member, old/new state, reason, and time; reject out-of-group membership and self-enrollment without separate authority. This resolves the pool-management question while keeping platform billing authority separate from tenant-group operations.

## Blueprint-alignment upgrade to the roadmap

The current blueprint crosswalk adds four requirements to the end-state design (`BLUEPRINT_FULL_SEARCH_v1.md`):

1. **Canonical organization references and lineage.** The master design calls for a stable `OrganizationScopeRef` carrying scope type, ID, lineage, and TenantId. No implementation was found in reviewed source. Recommendation: use strongly typed Branch/Department IDs inside their owning modules and a validated logical `OrganizationScopeRef` in cross-module contracts; avoid cross-module physical foreign keys. Resolve and validate lineage server-side, never trust client-provided ancestry.
2. **Lifecycle events and reconciliation.** Organization moves and archive operations are expected to publish events such as `OrganizationScopeChanged`, `OrgUnitMoved`, and `BranchArchived` to Identity, HRMS, Venue/Facility Operations, and Academy consumers. Add outbox-backed idempotent consumers to update assignments and grants, invalidate caches, and reconcile stale references. Same-tenant Branch grants follow the stable Branch ID under ADR-028; record before/after lineage, preserve the Branch grant without widening it to neighbors, immediately deny invalid Department/Branch pairs, and reauthorize any cross-tenant transfer.
3. **Reservation-ledger quotas.** The master quota design uses atomic reserve/commit/release and immutable decision snapshots. Branch/Department count-then-insert and the current child/pool counters do not fully meet the target. Implement separate quota resources for child tenants, Branches, and Departments, with Department counted once per tenant regardless of its explicit Branch assignments. The owner selected no assignment-edge quota for the first release; revisit only if measured capacity or abuse evidence warrants a new product decision.
4. **Release verification and role scope.** The Enterprise blueprint calls Branches, Departments, Org charts, and Branch-scoped roles Release 1 candidates requiring permissions, audit, tenant scope, localization, and tests. Current Branch/Department CRUD is a partial backend slice; Branch-scoped roles and shared organization-aware UI/context are not established. Add the user-facing workflow only after backend grants, policy, audit, and integration tests are proven.

These blueprint requirements are incorporated into the canonical delivery order above; provider migration proof is an early schema gate and is repeated at release. No separate sequence is intended here.

## Draft authorization contract for review

For a tenant-owned record, authorization should be one server-side decision with independently checked parts:

`Allow = active TenantId fence AND action permission AND every scope dimension declared by that entity's policy AND structural-reference validity.`

- `TenantId` is mandatory and comes from resolved server context; no Branch, Department, Owner, support, or system-admin exception removes it.
- A record with both `BranchId` and `DepartmentId` needs both grants and a live same-tenant Department-to-Branch assignment. Assignment proves the pair is valid; it does not create either actor grant.
- A Branch grant allows eligible operations throughout its Branch by default. A policy may require narrower Site/Facility/Resource grants; those can restrict the Branch set but never add a different Branch.
- Operational records require BranchId; a truly Department-wide, branchless record must declare that meaning in entity policy and require a separate explicit cross-Branch grant in addition to its Department grant, action permission, and TenantId fence (ADR-026).
- An OwnerOnly policy compares an explicit assigned OwnerId/AssigneeId, with an authorized, audited reassignment path. `CreatedBy` remains audit history; an unassigned OwnerId grants no ordinary user access.
- Membership, selected browser/mobile context, permission names, role labels, and generated code are inputs or display state; none substitutes for server-resolved grants. Missing or malformed scope context fails closed.
- Keep an active Branch selector separate from Site/Facility selection. The current `VenueShell` UI labels a FacilityId picker “Branch / Venue Selector”; its local selection and the calendar's FacilityId filter do not grant Branch access. A real Branch navigation context may request a Branch, but the server must validate it against the user's grants and keep any narrower Facility filter inside that Branch.
- Tenant administrators require explicit audited all-scope grants bounded by their tenant (ADR-025); platform support uses a separate expiring, target-tenant-bound elevation with purpose and audit.

The same policy must constrain query, direct-ID, count/page, write, delete/restore, search/export, bulk, background-job, and cache paths. A shared policy contract is useful only if each module supplies authoritative same-tenant reference facts; keep module-owned IDs logical across database boundaries and do not create cross-module foreign keys.

## Proposed container-level view (brainstorm, not an approved implementation)

This is the C4-style boundary proposal implied by the decisions and the repository's modular, multi-database architecture. It keeps tenant-owned organization records and operational data in their owning modules while centralizing authorization rules and keeping each module's persistence fence local.

```mermaid
flowchart LR
  User[Web or Coach App]
  API[API edge and request context]
  Auth[Identity and authorization\nPrincipal, tenant membership, action, grants]
  Org[OrganizationCore\nBusinessUnits, Branches, Departments, assignments]
  Ent[Entitlements\nCapabilities and quota reservation ledger]
  Venue[Venue module\nDB + owned outbox/inbox]
  HRMS[HRMS module\nDB + owned outbox/inbox]
  Other[Other modules\nDB + owned outbox/inbox]
  EventBus[Outbox dispatchers / event transport]
  Audit[Immutable security/audit trail]

  User -->|Requested Tenant/Branch context + action| API
  API -->|1 Authenticate actor and active tenant membership| Auth
  API -->|2 Check applicable capability/entitlement| Ent
  API -->|3 Check action permission| Auth
  API -->|4 Resolve scope grants and validate org facts| Auth
  Auth -->|Versioned contract or validated local projection| Org
  API -->|5 Evaluate policy / field rules; then domain validation| Venue
  API -->|5 Evaluate policy / field rules; then domain validation| HRMS
  API -->|5 Evaluate policy / field rules; then domain validation| Other
  Venue -->|Create/change only: reserve/commit/release| Ent
  HRMS -->|Create/change only: reserve/commit/release| Ent
  Other -->|Create/change only: reserve/commit/release| Ent
  Org -->|Owned outbox| EventBus
  Auth -->|Owned outbox| EventBus
  Ent -->|Owned outbox| EventBus
  Venue -->|Owned outbox| EventBus
  HRMS -->|Owned outbox| EventBus
  Other -->|Owned outbox| EventBus
  EventBus -->|Validated payload TenantId; explicit service scope; idempotent consumer| Venue
  EventBus -->|Validated payload TenantId; explicit service scope; idempotent consumer| HRMS
  EventBus -->|Validated payload TenantId; explicit service scope; idempotent consumer| Other
  API --> Audit
  Auth --> Audit
  Org --> Audit
  Ent --> Audit
```

The browser/mobile selection is context only. The ordered checks are: authenticate actor and active tenant membership; verify the applicable module capability/entitlement; verify action permission; resolve time-valid scope grants; evaluate ABAC/PBAC and field rules; validate the domain operation and concurrency; then commit with audit/outbox. Every tenant-owned row retains a mandatory TenantId predicate even for an explicit all-scope grant. Active grants are unioned within each dimension, then intersected across dimensions: a Branch+Department record needs the actor's Branch set to contain that Branch and the Department set to contain that Department, plus a valid same-tenant assignment. OwnerId further narrows records only for entities declaring owner scope. Parent-child tenant relationships, BusinessUnit ancestry, and child-creation authority do not grant access to another tenant's records; cross-tenant data access needs separate explicit delegation.

Each module owns its own database/schema and outbox/inbox. Dispatchers transport events; they do not provide a shared transaction. A module may validate organization references through a request-time contract or a versioned local projection, but stale/missing facts fail closed and client-provided lineage is never trusted. Background consumers use validated event TenantId and explicit service identity/scope, not request-user context. Entitlements checks applicable capabilities on reads and writes; quota reservation is a separate reserve/commit/release operation only when a resource is created or changed, and its ledger remains owned by Entitlements. If quota and domain state live in different databases, coordinate with an idempotent outbox workflow and compensation/reconciliation.

**Accepted in ADR-031:** A Branch grant covers the stable Branch IDs named when issued; new Branches are excluded. A distinct, clearly named, permission-gated, audited and independently effective-dated grant is required to include future Branches within a same-tenant boundary. BusinessUnit ancestry remains organizational/reporting structure and never implies Branch access. Keep grant sets server-resolved and versioned so revocation, effective-date expiry, Branch moves and Department assignment changes invalidate cached decisions.

## Resolver topology recommendation

Resolve Branch/Department grants synchronously through the authoritative server-side evaluator in the current modular monolith. If modules later deploy independently, use module-local, versioned projections only with a freshness/revocation mechanism that preserves fail-closed behavior. Do not put grant sets in JWTs or treat UI-selected context as authority. Accepted in ADR-034–036: Branch/Department caps come from effective plan entitlements unless an explicit tenant override replaces that cap, with no universal hardcoded cap; an explicit group pool remains an additional aggregate ceiling; tenant overrides use `Inherit`, `Limited(value >= 0)`, or `Unlimited`, and zero denies new capacity. Exact plan values remain a pricing/configuration decision; the blueprints do not supply numeric Department limits. Count Branches and Departments as separate resources and each Department once regardless of its explicitly enumerated Branch assignments. Do not add an assignment-edge cap in the first release. Downgrade behavior is constrained by master blueprint F.18: preserve data and read/history, block new creation where usage exceeds the lowered cap, disable optional pack surfaces without deleting domain data, and notify admins while auditing any override or grace. Recommend no automatic deactivation to force compliance. If grace or override is allowed, make it explicit, time-bound, permission-gated, notified and audited; the blueprint does not specify its duration or remediation UX.

## WorkManagement and grant-resolution refinements (2026-10-22)

The WorkManagement field names are especially easy to misread: `OwnerEntityId` is the task's subject (often a Venue resource), `AssignedToId` is the responsible user, and `CreatedBy` is audit attribution. Current assignment validation checks same-tenant identity, but list/detail access does not filter by assignee. Do not map these three concepts onto one `OwnerOnly` switch. Hide or clearly mark generated OwnerOnly as unsupported until the contract explicitly names the actor ownership field and production query/write enforcement exists; assignment alone should not silently become authorization.

For grant resolution, the recommended greenfield starting point is one authoritative, server-side scope evaluator in the authorization/PBAC boundary, called by the modular monolith on each request. Keep grant data out of JWTs and never let the selected tenant/branch headers act as grants. If modules later become independently deployed, add module-local, versioned projections to avoid a network lookup for every row query, but couple them to an authoritative grant revision and fail closed when the projection is stale. Asynchronous outbox delivery alone cannot guarantee immediate revocation; any split-service design must either check a current revision/short lease or define and enforce a bounded revocation window. This preserves the accepted immediate-revocation intent without prematurely introducing distributed consistency machinery into the current monolith.

Master blueprint F.18 supplies the downgrade baseline: preserve existing domain data and history, block new creation above a lowered cap, disable optional pack surfaces without deleting domain data, and notify admins while auditing any override or grace. Do not automatically deactivate tenant resources to force a downgrade. Exact grace duration, notification timing, and remediation UX remain design choices. Numeric limits remain edition entitlements; assignment-edge caps should wait for measured capacity or abuse evidence. Current code has a conditional mismatch: GracefulFreeze falls back to deactivation, and configured non-Block policies run before later validations; see DOWNGRADE_OVERFLOW_REVIEW_v1.md.

## Remaining defaults I recommend for the greenfield build

These are architecture recommendations, not additional accepted product decisions. They close the choices that do not need to block the target schema:

- **Team access:** Team membership and parent Department membership are organizational metadata only. They grant no record access and do not inherit Branch grants. Add a Team scope dimension only when a concrete module needs Team-owned data, with the same explicit grant and intersection rules.
- **Quota accounting (ADR-034–036 accepted):** Resolve Branch and Department limits from effective plan entitlements; do not hardcode a universal numeric cap. Exact plan values remain a pricing/configuration decision. Count Branches and Departments as separate resources per tenant and each Department once even when assigned to many Branches. Do not add a quota for Department-to-Branch assignment edges in the first release; measure real scale and abuse before adding one. An explicit tenant override replaces the plan cap; `Inherit` uses the plan, `Limited(value >= 0)` sets the tenant cap, and `Unlimited` explicitly removes that per-tenant cap. Zero means no capacity, and missing/malformed values fail closed. The explicitly designated group pool remains a separate aggregate ceiling that even Unlimited cannot bypass. Keep all values separately named, typed, auditable, inspectable, and atomically enforced.
- **Limit reduction:** Preserve existing data and history. Permit read, correction and deletion; block new creation that would exceed the new limit. Do not automatically deactivate an existing Branch or Department. If a commercial grace period is later required, make its duration, permissions, notices and audit explicit rather than hiding it in a generic downgrade mode.
- **Migration baseline:** Given the owner's confirmed no-database/no-data development state, finish the target schema first, then regenerate a clean initial migration and snapshot for each supported provider from that final model, including the module schema and module-owned outbox/inbox. Remove the obsolete pre-schema move history only if it has not been applied in any shared environment; if any environment has consumed it, append an explicit migration instead. This avoids carrying the current Oracle schema drift into the first usable release while preserving a safe path if the environment premise changes.
- **Ownership by module:** OrganizationCore owns Branches, Departments, their hierarchy and Department-to-Branch assignments. Identity owns authorization grants and tenant delegation. HRMS remains authoritative for employment assignments and publishes typed, effective-dated organization references; Identity may maintain a versioned projection for authorization, but membership alone never becomes a grant. Cross-module references stay logical and same-tenant validated.
- **First release boundary:** Ship tenant isolation, Branch grants and operational-row BranchId rules before enabling DepartmentScoped or OwnerOnly in Studio. Add Department grants only after assignment validity, branch-plus-department intersection and branchless department-wide policy pass backend integration tests. Add OwnerOnly only for entities with a documented mutable assignee field and reassignment guard.

This keeps the initial authorization model understandable while leaving a safe route to larger groups, shared services, temporary assignments and independently deployed modules. It also avoids promising that a Studio option is secure before generated backend behavior is proven.


## Blueprint crosswalk refresh (2026-10-22)

The independent crosswalk confirms that the blueprints support Tenant as the security/commercial boundary and Branch as an operational/access/reporting unit, not a subtenant (Master §§4.1, 4.3–4.4, §8.9, glossary §30). Department is functional and related to Branch/business unit, but neither the diagram nor entity contract makes same-BusinessUnit assignment a requirement. ADR-032 makes the accepted cardinality explicit: same-tenant multi-Branch Department assignment may cross BusinessUnits; update the diagram/definition to make that clear. Enterprise §20.5 shows SubTenant and Branch as sibling Tenant children; it does not nest SubTenants under Branches.

Master §8.2, §20.2–20.3 and §8.9 support tenant/edition scoped organization/Branch/site quotas, reservation, explicit quota semantics and preservation of data/history on downgrade. They do not specify universal numeric caps, a dedicated Department quota, override precedence or shared-pool mechanics. ADR-034–036 are accepted product decisions extending that framework, including typed Inherit/Limited/Unlimited override states. Master PermissionGrant definitions support optional scope type/id, allow/deny and effective dates, but do not define the specific Branch/Department/Owner grant semantics. OwnerId separate from CreatedBy is also a deliberate design extension. Enterprise §6.2 identifies Branches, Departments, Teams and Branch-scoped roles as Release 1 candidates; that is an intent/candidate, not implementation evidence.
