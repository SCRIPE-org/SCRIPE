# Tenant, Branch and Department model — brainstorm options

Status: living brainstorm, updated 2026-10-22. Product decisions accepted so far are recorded as ADR-012–024 in `.agents/memory/DECISION_LEDGER.md`; the sections below distinguish those decisions from implementation recommendations and remaining policy questions.

## Product meaning

- **Tenant** is the legal/customer workspace and the hard data-isolation and billing boundary. A child tenant is an independently governed workspace with explicit delegation; it is not a branch.
- **Branch** is an operational site/location inside one tenant. It can have its own operating hours, staff assignments, inventory, cash, bookings and local managers.
- **Department** is a functional unit or cost center such as Finance, HR, Kitchen or Front Desk. It may serve one branch or several. It should not be forced to mean “the department physically inside one branch.”
- **Owner** is an explicitly assigned responsible user when reassignment matters. `CreatedBy` remains immutable audit attribution and should not silently double as ownership.

The current structure has `BusinessUnit.ParentBusinessUnitId` for nested operating divisions, `Branch.BusinessUnitId`, and `Site.BranchId`; Branch has no parent Branch. For regional managers, use explicit allowed-branch grants initially. If SCRIPE later needs reusable regions/branch groups, define that as a first-class scope group with explicit inheritance semantics instead of making a Branch a child tenant or assuming an undocumented BusinessUnit-to-Branch permission cascade.

## Three relationship choices

1. **Department belongs to one Branch** — matches today's required `Department.BranchId`; simple UI and straightforward local reporting. It duplicates Finance/HR across branches, makes group reporting and central functional teams awkward, and can misrepresent a department that serves multiple sites. Current nested departments can point to parents in another branch, so even the current simple rule is not consistently enforced.
2. **Department is tenant-wide** — one Finance/HR record can cover all branches, with access managed independently. It supports shared services but cannot express that a department only operates at selected branches without adding another relationship. Operational records may also need both a branch and a department.
3. **Tenant-wide Department plus explicit Department-to-Branch assignments (recommended)** — one canonical Finance/HR department can serve selected branches, or all branches, while local departments can be assigned to one. This supports central and regional organizations without making Department a subtenant. It costs more in UI, authorization and reporting complexity and needs explicit rules for unassigned departments and parent/child department coverage.

## Proposed scope model

```text
TenantId (required isolation predicate)
  AND authorized BranchId (when the record is branch-operational)
  AND authorized DepartmentId (when the record is department-owned)
  AND authorized OwnerId (when the record is personally assigned)
```

Each dimension is optional per entity, but every declared dimension must be enforced on reads and writes. A selected branch or tenant context is a request to operate in that context, never proof of authorization. Missing, invalid, stale or unassigned scope should deny access. Cross-tenant delegation should use the existing explicit child-tenant policy; it must not be represented by BranchId or DepartmentId.

`DepartmentBranchAssignment` should be a tenant-owned relationship with uniqueness and same-tenant validation on both ends. Department hierarchy should be tenant-local. A child department should inherit branch coverage only if that rule is explicitly selected; otherwise coverage should be explicit. A record that has both BranchId and DepartmentId must be valid for that department's branch assignment. HRMS should model staff's typed, effective-dated Department/Branch assignments; its current free-text `OrganizationUnitId` accepts any OrganizationCore unit type, and `StaffMember` itself has no direct `DepartmentId`.

Use the actual operational boundary consistently: if Site is the schedulable/stocked venue boundary and Branch groups Sites, decide whether records scope to SiteId, BranchId, or both. Avoid adding BranchId mechanically to every module. Central policy evaluation should compose with `TenantId`, while the persisted entity keeps the dimension needed for business queries and reporting.

## Enterprise guardrails to design before enabling UI options

- Runtime policy must be connected end-to-end: entity contract, model mapping, query filter or explicit policy, write validation, handler/API guard, generated code and UI. A Studio choice must never imply enforcement that the generated backend does not have.
- Apply tenant fencing first and unconditionally. Validate that referenced Branch, Department, Site and Owner belong to the same tenant and that any department/branch pair is assigned.
- Evaluate allowed branch/department sets from server-side grants. Headers and UI selectors only select active context. Define whether managers receive direct grants, hierarchy grants, or both, and make revocation take effect predictably.
- Separate department membership from record assignment. An employee may belong to multiple departments and branches; model effective access as grants, not a single `CurrentUser.DepartmentId` claim.
- Quota writes need atomic enforcement under concurrent creation. Entitlement-service failures must not become unlimited features or quotas. Seeded edition defaults and per-tenant overrides need one documented precedence rule and an inspectable effective-value view.
- Partition API and browser caches by tenant and active operational scopes. Clear or re-key them on context changes.
- Audit grants, context changes, hierarchy edits, quota overrides, and denied cross-scope attempts without logging sensitive record contents.
- Test adversarial combinations across EF queries, writes, bulk jobs, search, exports, caches, and database providers. Include concurrent quota boundary tests and stale/missing-context tests.

## Recommended delivery order

1. **Contain the confirmed tenant-hierarchy authorization defect.** Make `CanAccessTenant(target)` prove exact tenant membership or explicit descendant delegation; do not treat hierarchy mode as blanket access. Add tests using unrelated sibling, ancestor and arbitrary tenant IDs, including the `creation-permissions` endpoint and each scope-resolver consumer.
2. **Approve the organization contract.** Define Tenant, BusinessUnit, Branch, Site, Department, Team and Owner relationships; choose whether Branch or Site is the operational dimension per module; approve explicit Department-to-Branch assignments and the parent-department coverage rule. Define a typed OrganizationScopeRef (type, ID, lineage, tenant) and migrate the HRMS free-text unit reference to a typed relationship.
3. **Implement server-side scope evaluation.** Keep TenantId mandatory for tenant data. Resolve allowed tenant/branch/department sets from authenticated server-side grants. Add entity-specific scope declarations, query enforcement and write validation; reject mismatched department/branch pairs and missing, stale or unassigned contexts. Treat a single DepartmentId claim as insufficient if staff can belong to multiple units.
4. **Make entitlements reliable.** Keep roles/permissions separate from plan quotas: permissions say which action is allowed; tenant/branch/department grants say where; entitlements limit how many resources the plan may create. Use atomic reservations for branch/department quotas, consistent seed/override precedence, auditable effective limits, and deny or use bounded signed cache on entitlement-service outage.
5. **Wire the generated and user-facing contracts.** Studio should display only scopes whose backend runtime exists. Codegen and CLI templates should generate tenant + scope interfaces, enforcement registration, validators, and tests as one unit. Add branch/department selection with authorized choices, clear active-scope indicators, and cache keys partitioned by tenant and selected scopes.
6. **Roll out and prove compatibility.** Inventory existing records, backfill/validate tenant and scope values, preserve TenantScoped as the default, gate new policies behind explicit rollout, run SQL Server/Oracle/PostgreSQL migration and adversarial integration suites, then document permission, quota, audit and downgrade behavior.

Do not start phase 3 by trusting UI headers, and do not enable new Studio options before phase 5 has a passing generated-backend test proving the selected policy is enforced.

## Known current gaps this proposal addresses

The current code has a tenant fence, tenant hierarchy, Branch/Department CRUD and seeded quota/permission concepts. Department is currently tied to one Branch. Generic Department/Owner filters are not wired into module DbContexts found by the audit; no shared branch filter was found. Existing creator attribution is used by the generic owner marker. Branch context and Studio/codegen branch policy are absent. The hierarchy-mode `CanAccessTenant` predicate needs correction and adversarial tests. Branch/department quota count-then-create and entitlement adapter fail-open behavior need hardening.

Evidence and limits are in `AUDIT_STATUS_v1.md`, `BACKEND_REVIEW_v1.md`, `HIERARCHY_REVIEW_v1.md`, `FRONTEND_REVIEW_v1.md` and `QA_REVIEW_v1.md`. This is targeted review evidence, not proof of every line in the monorepo.

## Accepted design constraint and remaining decisions

**Accepted by the product owner:** (1) Department membership and record authorization are separate; membership alone does not grant access to department-owned records. Role templates may intentionally provision both, but each remains independently revocable and auditable. (2) One canonical Department may serve multiple Branches through explicit assignments. A combined Branch+Department record must use an assigned pair. These decisions are recorded in ADR-012 and ADR-013 in `.agents/memory/DECISION_LEDGER.md`.

**Accepted design:** Tenant is the isolation boundary; Branch is the operational boundary; Department is a tenant-owned functional unit with explicit assignments to one or more branches. Child Departments do not inherit Branch assignments. Membership remains separate from record authorization. Tenant administrators need explicit audited inner-scope grants (ADR-025). Operational rows require BranchId; truly department-wide branchless data requires its own explicit cross-Branch grant (ADR-026). Department membership and access grants are independently effective-dated, including temporary acting grants (ADR-027). Remaining design work is mainly lifecycle, transfer/recovery, and enforcement detail.

## Target permission and quota semantics (proposal)

Treat three controls as independent gates: (1) the edition/tenant entitlement says whether a module and its capacity are available; (2) permission says which action the actor may perform; (3) server-resolved scope grants say which tenant, branch, department or owned records the actor may affect. The request must pass all three. A UI context or HTTP header only selects among server-authorized scopes.

For tenant trees, keep `MaxDirectChildren` and `MaxDepth` distinct. If the product sells a shared network-wide tenant pool, add a separately named total-descendant/shared-pool limit rather than redefining direct-child count. A child tenant may create further tenants only when the parent has the relevant creation permission and entitlement and both direct-child and depth caps pass. Its branch/department limits are its own by default; an explicitly configured shared pool may replace that default. Branches and departments remain inside one tenant and must never consume the child-tenant quota.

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

Before building the organization-scope model, close the two confirmed tenant-boundary paths: the hierarchy-mode target check and tenant-level authorization on platform-global settings/logo writes. Add endpoint tests proving tenant roles cannot alter platform defaults or another tenant's branding. The filter inventory is 66 files under the normalized `SCRIPE-Backend/src/**/*.cs` search (outside Seeding/Seeder), while an earlier broader report counted 88; treat the normalized specialist classification as the scoped inventory and avoid presenting either count as a full semantic proof of all bypass behavior.

## Brainstorming point to react to

For the strongest enterprise organization model, keep the security axes orthogonal: Tenant is the mandatory legal/data/billing boundary; Branch is the operational/geographic axis; Department is the functional/cost-center axis; Site/Facility is the actual bookable or stocked resource; Owner is assignment to a person. Store Department once per tenant and connect it to one or more Branches through explicit assignments. A staff member can have several effective-dated memberships; that membership does not automatically grant access to every record. Records carry the business axes they need, and the backend intersects those with permissions and server-held grants.

Accepted decisions: Department membership does not grant record access; a canonical Department may serve multiple explicitly assigned Branches; and each child Department must receive its own explicit Branch assignments. Department hierarchy does not itself grant data access.

## Impact assessment for the accepted Department model

The current scalar `Department.BranchId` appears in OrganizationCore entity/configuration, CRUD command and request/response contracts, mapper, dev seeders, and SQL Server/Oracle/PostgreSQL migrations/snapshots. Team belongs to one Department; Site belongs to one Branch; HRMS still uses an untyped OrganizationUnitId. No OrganizationCore Department management UI or branch/department active-scope provider was found in the reviewed frontend. The expand/backfill/dual-read-or-write/contract plan and its test sequence are in `DEPARTMENT_BRANCH_IMPACT_v1.md`.

## Additional accepted design constraint (2026-10-22)

**Product owner decision:** each Department has its own explicit Branch assignments. Child Departments do not automatically inherit a parent's assignments. Any convenience action that copies assignments should be an explicit command with authorization, validation, and audit evidence; it must not change effective scope implicitly when the org tree changes.

Consequences: the Department-to-Branch assignment is authoritative per Department. A row with both BranchId and DepartmentId is valid only when that exact pair is assigned in the same tenant. Parent/child Department relationships remain useful for organization charts/reporting but do not confer data access. Tests must cover adding/removing assignments, moving a department in the tree, stale grants, and cross-tenant/cross-branch pairs.


The Department-inheritance question is resolved by the product owner: explicit per-Department Branch assignments, with no automatic inheritance. The Branch/Site/Facility/resource composition decision is accepted (ADR-014). Child-tenant delegation and quota policy are recorded in ADR-016 and ADR-018–024; the remaining design discussion is authorization edge behavior and operational lifecycle.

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

**Source cross-check:** Core's `IOwnerScopedEntity` currently exposes CreatedBy, and `BaseDbContext.ApplyRowSecurityFilters` compares it directly to current user ID; `IDepartmentScopedEntity` is filtered against one DepartmentId claim with nullable equality. No department claim issuance path was found in reviewed Identity source. Studio labels OwnerOnly as `CreatedBy == CurrentUser`. Codegen and CLI emit the generic filter call, but no production module DbContext invokes it and no backend runtime test was found. Codegen supports Owner/Department modes but not Branch mode, and can render DepartmentScoped with multiTenant false (omitting TenantId). These defects mean the options must stay disabled until corrected and tested. Source evidence: `SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IDataScopedEntities.cs:4-16`; `Core.Infrastructure/Database/BaseDbContext.cs:526-536,575-617`; `Core.Application/Abstractions/ICurrentUser.cs:153`; `SCRIPE-Dev-Tools/scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:889-895`; `SCRIPE-Dev-Tools/scripe-codegen/src/types.ts:176`, `validate.ts:107`, `render-feature.ts:137-140`; CLI template `scripe-cli/templates/backend/module/DbContext.cs.hbs:48`.

Acceptance tests should execute the generated EF context and prove TenantId + Branch + Department + Owner composition, fail closed on missing/unassigned scope, apply reassignment without rewriting CreatedBy, enforce explicit Department-Branch assignments, reject Department-scoped tenant entities without TenantId, and show permission revocation takes effect.

## Accepted tenant hierarchy depth semantics and current mismatch (2026-10-22)

**Product owner decision (ADR-018):** `Tenancy.MaxDepth` is measured relative to the tenant whose descendant-tree entitlement is being enforced. The immediate parent must have child-creation entitlement and permission; ancestor descendant-depth ceilings remain binding; a separate platform-wide absolute level cap protects against unbounded trees. `Tenancy.MaxDirectChildren` stays a distinct immediate-child quota.

**Current code:** `CreateTenantCommandHandler` sets `tenant.HierarchyLevel = parent.HierarchyLevel + 1`, then compares that absolute value to the immediate parent's `Tenancy.MaxDepth`. This makes plan meaning vary with the parent's existing platform depth and does not check each ancestor's own ceiling. The implementation therefore needs a relative-depth evaluation over the actual ancestor chain plus an independent platform cap.

## Resolved combined-scope policy

The product owner accepted intersection semantics (ADR-019): for a record carrying both BranchId and DepartmentId, the actor needs both grants, plus the action permission and TenantId fence. The Branch-Department pair must be explicitly assigned within the same tenant. Either grant alone is insufficient; role templates may explicitly provision both, with separate revocation and audit. Owner assignment further narrows access only where the entity declares that policy.
## Accepted optional descendant pool and current implementation gap (ADR-020)

The product owner selected an optional group-wide total-descendant cap, separate from each tenant's direct-child quota and relative depth cap. Current Entitlements has an internal `Identity.TotalTenantPool` feature and shared pool counter metadata, but `TenantQuotaService.CanCreateSubTenantAsync` enforces only direct-child count. Tenant creation increments the parent counter after create and does not call `TryReserveSlotAsync`; pool presence therefore does not prove a creation gate. Shared-pool metadata and aggregate capacity checks also need deeper-tree membership and cross-tenant concurrency review. Treat this as planned enforcement, not an implemented guarantee. Full evidence and required transaction/tests are in `ENTITLEMENT_QUOTA_REVIEW_v2.md`.

Resolved product detail: the platform designates the pool root and cap; membership is explicit; active and suspended enrolled tenants consume capacity; successful soft deletion releases it and restore reserves again; the root may delegate member changes through a dedicated permission. These policies are in ADR-021–024. Implementation still needs atomic reservations and defined pool-transfer/recovery behavior.

### Accepted decision: group pool root and enrollment (ADR-021)
An optional total-descendant quota is owned by an explicitly designated tenant-group root and counts only explicitly enrolled tenants. Parent-child relationships alone do not enroll tenants, share capacity, or authorize access. ADR-022–024 resolve lifecycle and governance: active/suspended tenants consume capacity, successful soft deletion releases it, restore reserves again, the platform sets the root/cap, and the root may delegate member changes. Pool creation still needs atomic reserve/commit/release and cross-member concurrency handling. Remaining implementation policy includes transfer behavior when reservations are outstanding and the capacity increase/restore workflow.

### Accepted decision: shared-pool lifecycle (ADR-022)
Active and suspended enrolled tenants consume shared capacity. Successful soft deletion frees the slot; restoring requires an atomic reservation and may fail if the pool is full. Cascades and retries must release each descendant exactly once. ADR-023 separately resolves direct-child lifecycle: active and suspended children count, successful soft deletion releases a slot, and restore must reserve again. Current child counting still includes soft-deleted rows.

### Accepted decision: direct-child quota lifecycle (ADR-023)
Direct-child capacity counts active and suspended children. Successful soft deletion releases a slot; restore must atomically reserve before restoring and can fail at a full cap. Cascades release each parent-child edge exactly once. Current counting includes soft-deleted children and cascade deletion only decrements the top target's parent counter, both requiring implementation changes.

## Recommended implementation sequence after the accepted design decisions
These are sequencing recommendations for the next implementation phase, not additional product decisions. Keep codegen/Studio policies hidden or visibly marked preview until a production backend context and runtime authorization tests enforce them.

1. **Close security defects first.** Correct exact tenant hierarchy membership checks in `CurrentUserService` and test fakes; protect permission discovery for unrelated parents; restrict global SystemSettings writes to platform authority; authorize tenant-logo target access. Preserve TenantId as the mandatory outer fence in every case.
2. **Specify contracts and ownership boundaries.** Define explicit tenant-owned Branches, tenant-owned Departments, Department↔Branch assignments, actor Branch and Department memberships, independent action grants, explicit owner/assignee fields, pool root/member enrollment, and tenant lifecycle status. Keep membership, entitlement capacity, action permission, and record scope as separate checks.
3. **Implement authoritative backend enforcement.** Add validated request context, same-tenant pair validation, Branch AND Department scope composition, owner reassignment authorization, deny-on-missing scope, no implicit Department inheritance, and explicit tenant-bounded administrative grants with separate expiring platform-support elevation. Ensure list, direct read, write, export, bulk, search, background job, and cache paths share one policy service/query boundary. Add runtime provider tests before enabling generated policies.
4. **Repair organization and quota lifecycle.** Migrate OrganizationCore from Department.BranchId scalar to explicit many-to-many assignments. Add explicit tenant child-creation entitlement, tenant-relative depth plus platform hard ceiling, direct-child reservations, explicit pool membership, and atomic pool-level reservations. Make delete, cascade, restore, rollback, and retries idempotent and reconcile counters from authoritative rows; active+suspended consume capacity and successful soft deletion releases it.
5. **Align APIs, UI, code generation, and seeds.** Expose branch/dept memberships and grants with bilingual UI and audited administration; prevent selected branch UI context from acting as authority. Extend codegen/CLI schemas and templates only after backend contracts and tests exist; enforce TenantId whenever an entity is multi-tenant and reject unsupported combinations. Seed permissions, feature entitlements, and quotas independently; default child creation and optional scopes off unless explicitly granted.
6. **Roll out with evidence.** Test SQL Server, PostgreSQL, and Oracle migration/query compatibility; prove cross-tenant denial and scope intersections with runtime integration tests; run concurrency tests at final direct/shared quota slots; exercise generated entity output; then enable capabilities by staged feature flags and monitor audit/reconciliation results.

The most important sequencing constraint is that frontend visibility or a generated interface does not create security enforcement. Backend policy and runtime tests must precede publishing an option as supported.

### Accepted decision: pool governance (ADR-024)
Platform billing/platform authority sets the designated pool root and total-descendant cap. The root may delegate membership add/remove to an authorized group administrator with a dedicated permission. The manager may enroll only eligible tenants and cannot change root/cap or enroll itself without explicit authority. Membership changes are audited; pool membership does not grant data or child-creation authority. Implementation must separate platform pool configuration from delegated membership management and validate the manager's scope ceiling.

## Updated remediation order from the latest source audits
1. **Tenant-target authorization defects:** fix exact hierarchy membership; add target-tenant checks to role detail, role permissions, and role cloning; restrict platform-global SystemSettings to platform authority; authorize logo updates against the target tenant. These paths currently trust an action permission without checking the addressed tenant/role.
2. **Operational scope gaps inside a tenant:** apply `allowedResourceIds` in BookingHold repository queries before count and pagination; review similarly constrained repository arguments for dropped filters. Treat selected tenant/branch UI context as a requested context only.
3. **Fail-closed security foundations:** validate role `ScopeOverride` against an allowlist and grantor ceiling; remove implicit superadmin bypasses for inner scopes unless backed by explicit grants; ensure missing Department/Branch/Owner context denies rows rather than matching nulls or broadening results.
4. **Quota and lifecycle integrity:** replace count-then-add org caps with atomic reservations; add explicit child-tenant entitlement and relative depth; implement explicit pool root, membership and dedicated governance permissions; align delete/cascade/restore counters with active+suspended/deleted lifecycle; reconcile counters from authoritative tenant records.
5. **Only then publish full scope controls:** migrate Department↔Branch to explicit assignments; add backend Branch/Department/Owner filters and request context; add generated EF integration tests; align Studio/codegen/CLI and bilingual admin screens; stage enablement after cross-tenant, intersection, revocation, and concurrency tests pass.

The sequence prioritizes known target-authorization and same-tenant scope defects ahead of new hierarchy features. Do not treat `ApplyTenantFilters` coverage as proof of Branch, Department, Owner, role-target, resource-grant, or write-path enforcement.

## Accepted policy: administrative inner-scope grants (ADR-025)
Tenant administrator status does not automatically bypass Branch, Department, or Owner scope. An administrator needs explicit, auditable grants for the dimensions they manage; each grant is bounded by the tenant and does not replace the action permission. TenantId remains mandatory. Platform support uses a separate expiring, target-tenant-bound elevation with purpose/reason and immutable audit events, not a general tenant-user role. This keeps action permission, scope grant, tenant fence, and support elevation distinct.

Current source evidence for the accepted policy: `BaseDbContext.ApplyRowSecurityFilterForEntity` bypasses both owner and Department comparisons when `IsSuperAdminUser` is true (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:526-617`). `CurrentUserService.IsSuperAdmin` is true for either `SUPER_ADMIN` or `SYSTEM_SUPER_ADMIN` role (`Core.Infrastructure/Services/CurrentUserService.cs:118`). The row filter composes with previously declared filters, so this shortcut does not itself remove TenantId filters. The implementation must replace the role-label shortcut with explicit grants before row-scope filters are enabled in production.

Current Venue behavior is a separate, already-implemented policy: tenant-wide Venue scope allows an admin's targets after tenant validation; restricted Venue scope grants bypass to the protected tenant owner, `venue.scope.override`, and system-protected admins. Ordinary admins need matching Site/Facility/Resource grants. This behavior does not settle Branch/Department policy because those target kinds are absent. Focused source and test evidence is in `BRANCH_ACCESS_REVIEW_v2.md`.

## Accepted branchless Department-data rule (ADR-026)
ADR-019 settles rows that carry both BranchId and DepartmentId: both grants are required. The product owner now also decided that operational rows require BranchId. A branchless Department-scoped row is valid only when its entity policy explicitly declares department-wide data; it needs the Department grant, action permission, TenantId fence, and a separate explicit cross-Branch grant limited to that Department's current same-tenant Branch assignments. Assignment and selected client context do not imply that grant. Add tests for branch-required writes, partial Branch grants, department-wide access with/without the separate grant, assignment changes, revocation, and cross-tenant denial before enabling generated policies.

## Accepted effective-date rule (ADR-027)
Department membership and scope grants have independent UTC validity windows. Resolve them using server time with a half-open `[ValidFromUtc, ValidUntilUtc)` interval; a missing end is unbounded until revoked. Temporary acting access is an explicit grant with its own scope, actions, grantor, reason, and expiry. Membership still does not grant data access, and revocation takes effect immediately. Cache state must not outlive a grant's expiry or revocation.

## Existing operational grants are a partial foundation, not the Branch/Department feature

Identity's `OperationalScopeGrant` system supports Site, Facility, and Resource targets for Venue operations. It does not currently include Branch or Department targets. Grant management is tenant-bound and permission-gated, but creation records a target ID without checking that the target exists in the tenant; the resolver relies on the calling operational module's hierarchy facts at use time. The accepted model should add Branch and Department grants as independent authorization dimensions, validate the target's tenant at grant time and again at use time, enforce a grantor ceiling, and preserve Site/Facility/Resource as optional narrower grants. A valid Department↔Branch assignment proves the pair is structurally valid; it does not grant access. Reference details are in `PERMISSION_QUOTA_REAUDIT_v1.md`.

## Resolved pool governance choice (ADR-024)

The platform defines the pool root and cap. The root may delegate explicit pool-member changes to a group administrator through a dedicated permission. Pool membership alone grants no access to member data and no authority to create tenants or change the pool's commercial limits. Audit actor, pool, target member, old/new state, reason, and time; reject out-of-group membership and self-enrollment without separate authority. This resolves the pool-management question while keeping platform billing authority separate from tenant-group operations.

## Blueprint-alignment upgrade to the roadmap

The current blueprint crosswalk adds four requirements to the end-state design (`BLUEPRINT_FULL_SEARCH_v1.md`):

1. **Canonical organization references and lineage.** The master design calls for a stable `OrganizationScopeRef` carrying scope type, ID, lineage, and TenantId. No implementation was found in reviewed source. Recommendation: use strongly typed Branch/Department IDs inside their owning modules and a validated logical `OrganizationScopeRef` in cross-module contracts; avoid cross-module physical foreign keys. Resolve and validate lineage server-side, never trust client-provided ancestry.
2. **Lifecycle events and reconciliation.** Organization moves and archive operations are expected to publish events such as `OrganizationScopeChanged`, `OrgUnitMoved`, and `BranchArchived` to Identity, HRMS, Venue/Facility Operations, and Academy consumers. Add outbox-backed idempotent consumers to update assignments and grants, invalidate caches, and reconcile stale references. A move must not silently broaden access; model the transition, audit before/after lineage, and define whether existing grants follow the object or its former path.
3. **Reservation-ledger quotas.** The master quota design uses atomic reserve/commit/release and immutable decision snapshots. Branch/Department count-then-insert and the current child/pool counters do not fully meet the target. Implement separate quota resources for tenants, branches, departments, and any Department-to-Branch assignment capacity, then decide whether assignments are counted at all; avoid charging a Department once per Branch by default.
4. **Release verification and role scope.** The Enterprise blueprint calls Branches, Departments, Org charts, and Branch-scoped roles Release 1 candidates requiring permissions, audit, tenant scope, localization, and tests. Current Branch/Department CRUD is a partial backend slice; Branch-scoped roles and shared organization-aware UI/context are not established. Add the user-facing workflow only after backend grants, policy, audit, and integration tests are proven.

Recommended sequence: (A) close tenant-target and query-scope authorization defects; (B) define typed organization references, Branch/Department assignment and move/archive semantics, and grant lifecycle; (C) implement database ownership checks, the common authorization evaluator, outbox events, cache/version handling, and reservation-ledger quotas; (D) create provider migrations and backfill the current scalar Department.BranchId; (E) add admin workflows, role templates, Studio/codegen/CLI contracts, mobile synchronization, and bilingual UI; (F) prove the behavior with adversarial API/EF tests, concurrency and lifecycle tests, three-provider schema tests, and deployment verification before enabling capabilities.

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
