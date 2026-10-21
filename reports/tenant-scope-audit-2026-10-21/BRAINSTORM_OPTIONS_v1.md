# Tenant, Branch and Department model — brainstorm options

Status: proposal for discussion; no architecture decision has been approved.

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

## Decision still needed

Recommended direction: option 3, with Tenant as the isolation boundary, Branch as the operational boundary, and Department as a tenant-wide functional unit linked to one or more branches. Before a formal specification, confirm whether department hierarchy should automatically inherit branch coverage or require explicit assignments. The conservative default is explicit assignment and fail-closed access.

## Target permission and quota semantics (proposal)

Treat three controls as independent gates: (1) the edition/tenant entitlement says whether a module and its capacity are available; (2) permission says which action the actor may perform; (3) server-resolved scope grants say which tenant, branch, department or owned records the actor may affect. The request must pass all three. A UI context or HTTP header only selects among server-authorized scopes.

For tenant trees, keep `MaxDirectChildren` and `MaxDepth` distinct. If the product sells a shared network-wide tenant pool, add a separately named total-descendant/shared-pool limit rather than redefining direct-child count. A child tenant may create further tenants only when the parent has the relevant creation permission and entitlement and both direct-child and depth caps pass. Its branch/department limits are its own by default; an explicitly configured shared pool may replace that default. Branches and departments remain inside one tenant and must never consume the child-tenant quota.

For organization scope, define role templates at tenant, branch and department level; each assignment has an explicit target set. An actor can grant no more scope than they hold, and whether a grant applies to child tenants is a separate audited delegation. Avoid overloading `all_tenants` to mean both system-wide access and “my tenant plus descendants.” Use typed scope values and compute the final allowed tenant/branch/department sets on the server. Tenant fencing remains mandatory for every tenant-owned row.

Seeders should be idempotent but distinguish permission catalog, tenant permission pool, role templates, module entitlements and numeric quotas. The current tenant-superadmin seeder adds all non-platform permissions with hierarchy scope, which is a valid broad-admin policy only if that scope is intentional and constrained by explicit tenant-tree delegation. Future branch/department manager templates should receive explicit assignments rather than inheriting tenant-superadmin access. Show operators the effective permission sources and quota values after edition defaults, tenant overrides and shared pools are composed.

## First acceptance scenarios

1. A Tenant A user cannot read or mutate Tenant B rows even if they submit B's tenant, branch or department ID.
2. A parent-tenant user cannot enter a child tenant without an explicit delegated hierarchy grant; unrelated siblings and ancestors stay denied.
3. A branch manager for Branch A cannot access Branch B records; selecting Branch B in the UI does not add authority.
4. A central Finance user can access the Finance department's records across only its explicitly assigned branches; a branch-local department cannot cross its assignment.
5. A row carrying both BranchId and DepartmentId is rejected unless that Department is assigned to that Branch in the same tenant.
6. Owner reassignment changes owner-scope access without rewriting CreatedBy audit history; missing owner/branch/department context denies scoped access.
7. Imports, background jobs, search, exports and caches preserve the same scope rules as interactive reads and writes.
8. Two simultaneous creates at the last quota slot yield exactly one success; an entitlement-service outage never silently converts a finite or unknown limit to unlimited.

## Brainstorm priority adjustment from expanded security review

Before building the organization-scope model, close the two confirmed tenant-boundary paths: the hierarchy-mode target check and tenant-level authorization on platform-global settings/logo writes. Add endpoint tests proving tenant roles cannot alter platform defaults or another tenant's branding. The filter inventory is 66 files under the normalized `SCRIPE-Backend/src/**/*.cs` search (outside Seeding/Seeder), while an earlier broader report counted 88; treat the normalized specialist classification as the scoped inventory and avoid presenting either count as a full semantic proof of all bypass behavior.
