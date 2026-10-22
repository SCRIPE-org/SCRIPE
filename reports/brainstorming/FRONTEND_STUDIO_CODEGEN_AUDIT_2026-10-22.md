# Studio, Codegen, CLI and Frontend Scope Audit (2026-10-22)

This is a bounded, read-only source re-audit of the Studio policy selector, its blueprint conversion, codegen/CLI contracts, and frontend scope context. It compares those paths with accepted decisions in `.agents/memory/DECISION_LEDGER.md`. It does not prove deployed/runtime authorization or review every frontend file.

## Findings

### 1. Studio exposes these choices now; it is not hidden

`SCRIPE-Dev-Tools/scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:1164-1179` renders the Row-Level Ownership selector with `TenantScoped`, `OwnerOnly (CreatedBy == CurrentUser)`, `DepartmentScoped`, and `PublicRead`. This selector is outside the `Capability` wrapper used for the enterprise toggle grid at `:1132-1158`; there is no capability gate around the row-policy selector. The Studio type and default are in `scripe-studio/ui/src/lib/blueprint.ts:127-137,189-195`; default policy is `TenantScoped`.

The UI's OwnerOnly label is inconsistent with ADR-017: the accepted policy requires an assigned `OwnerId`/`AssigneeId`, while `CreatedBy` remains immutable audit attribution (`.agents/memory/DECISION_LEDGER.md:116-122`). The current option should not be described as implemented OwnerOnly authorization.

### 2. Studio serializes only a partial policy contract

The conversion from Studio draft to generator blueprint maps `TenantScoped` and `PublicRead` to `rowFilter: "None"`, maps OwnerOnly to `OwnerOnly`, and DepartmentScoped to `DepartmentScoped` (`scripe-studio/ui/src/lib/blueprint.ts:619-625,727-734`). It separately serializes `multiTenant` from the enterprise toggle (`:735-743`). The reverse mapping maps `TenantAndOwner` to OwnerOnly and department variants to DepartmentScoped, but all other row filters—including `None`—back to TenantScoped (`:890-896,943-950`).

Consequences:

- `PublicRead` is accepted by the UI type/control but has no corresponding generated `rowFilter` policy; its distinction is lost on serialization. With `multiTenant` still true, generated entity tenancy may remain tenant-scoped, so the UI label does not establish public-read behavior.
- Studio keeps the tenant toggle independent of DepartmentScoped/OwnerOnly. The default is true, but users can turn it off. No Studio-side cross-field rule is visible in the inspected conversion path to require TenantId for those policies.
- There is no Studio choice for BranchScoped or BranchAndDepartment; these are also absent from the codegen rowFilter union/schema (`scripe-codegen/src/validate.ts:101-111`, `schema/blueprint.v1.json:410-414`).

### 3. Direct codegen/CLI contracts can omit the mandatory tenant fence

`render-feature.ts:200-210` computes `hasTenantScope` from multiTenant, an explicit TenantId property, or only `TenantOnly`/`TenantAndOwner`; generated TenantId is added for multiTenant or those two row filters. Consequently, `DepartmentScoped` or `OwnerOnly` combined with `multiTenant:false` and no explicit TenantId property can emit a scoped marker/entity without `TenantId`/`ITenantAwareEntity`. The CLI renderer repeats the same condition at `scripe-cli/src/generators/backend/feature-generator.ts:329-333`, and its entity template emits the marker/property according to those inputs at `scripe-cli/templates/backend/feature/FeatureEntity.cs.hbs:18-34,179-192`.

The contract currently permits the combination: the security schema validates the rowFilter enum and enterprise schema validates `multiTenant` independently (`scripe-codegen/src/validate.ts:101-125`; JSON schema `:410-414`). A prior no-write render probe recorded in `CODEGEN_CLI_REAUDIT_v1.md:42` confirmed DepartmentScoped and OwnerOnly output without TenantId when `multiTenant:false`. This is generated-output evidence, not an EF query/runtime test. It conflicts with the accepted invariant that TenantId is mandatory and cannot be bypassed by an inner scope (ADR-019, ADR-025 and ADR-026, especially `.agents/memory/DECISION_LEDGER.md:132-138,180-186,188-194`).

The generated module DbContext template does include both filter calls (`scripe-cli/templates/backend/module/DbContext.cs.hbs:43-49`). That proves only a call is generated, not that an entity lacking TenantId is fenced or that a scoped query works. Existing production adoption and runtime test coverage are separately audited in `FRONTEND_REVIEW_v1.md` and backend reports.

### 4. Department write generation is incomplete; Branch policy is absent

The CLI entity template injects nullable `DepartmentId` for Department policies (`FeatureEntity.cs.hbs:32-34,190-192`), but the prior focused generator trace found that generated Create factories/handlers do not bind or validate that scope and Update does not validate it (`CODEGEN_CLI_REAUDIT_v1.md:46`). A marker/property alone does not enforce assignment or authorization.

No `BranchScoped` or `BranchAndDepartment` contract was found in the inspected Studio type/control, generator schema/validator, or codegen/CLI renderer paths. Accepted decisions require Branch plus Department intersection for combined records (ADR-019), explicit same-tenant Department↔Branch assignments (ADR-013/014/032), and branch-required operational records unless a department-wide policy and separate grant are explicit (ADR-026). These decisions cannot currently be expressed in this generic Studio/codegen policy contract.

### 5. Production frontend has no Branch/Department authorization context

The earlier frontend source census is recorded in `FRONTEND_SCOPE_REAUDIT_v1.md:13-17`: searches of `SCRIPE-Frontend/src` found existing `Site.BranchId` representation but no selected Branch context, allowed-branch membership state, Department model/context, Department selector, or OrganizationCore Branch/Department administration module. This means a browser UI currently cannot manage the accepted separate Branch and Department grants or communicate an active operational Branch context. A client context would be a request hint only; backend authorization must remain authoritative.

This finding is scoped to `SCRIPE-Frontend/src` and the searched Studio/codegen paths. It does not rule out module-specific server-side checks, database row-level security, or external identity claims; those require independent backend/provider evidence.

## Test evidence and limits

- `scripe-codegen/tests/validate.test.ts:261-305` covers a DepartmentScoped Studio draft round-trip and asserts that blueprint validation returns no errors. It does not test the forbidden combination `multiTenant:false` + DepartmentScoped.
- `scripe-codegen/tests/golden.test.ts:355-374` asserts that generated output includes owner marker text and a DbContext `ApplyRowSecurityFilters` call. This is template text checking, not a database/provider authorization test.
- Search of `scripe-codegen/tests`, `scripe-cli/tests`, and Studio component tests found no BranchScoped test and no row-scope query/filter integration test. The CLI parity test at `scripe-cli/tests/codegen-parity.test.ts:174-183` covers TenantAndOwner serialization parity, not branch/department runtime access.
- No test was run as part of this read-only re-audit. Prior package test results are documented in `QA_REVIEW_v1.md`; passing codegen unit tests would establish contract/renderer behavior only, not production authorization.

## Recommended disposition

Keep the current user-facing DepartmentScoped/OwnerOnly choices unavailable (or explicitly marked not enforced) until the backend implements accepted grant semantics and integration tests. Before enabling them, require TenantId for every tenant-owned entity, replace CreatedBy ownership with an explicit owner field, generate validated scope-aware writes, and define Branch + Department intersection and department-wide policy metadata. Remove or implement PublicRead semantics so Studio cannot silently serialize it as `None`. Add Branch policies only after grant resolution, revocation, backend enforcement, and client administration/context contracts exist.
