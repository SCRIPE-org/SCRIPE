# Studio, codegen and frontend review — preliminary

Status: parent-agent targeted source review plus independent blueprint/backend cross-check. Earlier frontend worker hit its usage limit; no full UI audit is claimed.

## Findings

1. **Studio visibly offers the department and owner row policies.** `scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:874-889` exposes `TenantScoped`, `OwnerOnly`, `DepartmentScoped`, and `PublicRead`. The control has no capability wrapper in the inspected select. `scripe-codegen/src/capabilities.ts:209-216` also marks `security.rowFilter.ownerOrDept` supported. This contradicts the earlier conversation's description that the options are currently hidden and contradicts any assumption they are fully enforced.

2. **Studio policy values map into the generator's rowFilter schema.** `ui/src/lib/blueprint.ts:603-608` maps `OwnerOnly` and `DepartmentScoped` into generator policies; reverse mapping at `:822-827` also maps `TenantAndOwner` to OwnerOnly and Department variants to DepartmentScoped. CLI schema accepts `None`, `TenantOnly`, `OwnerOnly`, `Department`, `DepartmentScoped`, `TenantAndOwner` (`scripe-codegen/src/validate.ts:107`; schema at `schema/blueprint.v1.json:412`). There is no `BranchScoped` or `BranchAndDepartment` option in inspected capability/type/schema/UI paths.

3. **Generated scope markers have a DbContext filter hook, but production adoption and behavior remain unproven.** `scripe-cli/templates/backend/module/DbContext.cs.hbs` and the current `scripe-codegen` generated module template both call `ApplyRowSecurityFilters(modelBuilder)`. The feature entity template emits `IOwnerScopedEntity`/`IDepartmentScopedEntity` and `DepartmentId`; the renderer maps the Studio row policy (`scripe-codegen/src/renderers/render-feature.ts`). Correction to the earlier report: a generated DbContext is intended to invoke the generic filter. No existing production module context or entity adopter was found in backend source, and the reviewed tests do not prove generated tenant-plus-department/owner filters against a database. The renderer defaults multi-tenancy on, but an explicit `multiTenant: false` with an OwnerOnly/DepartmentScoped row filter can generate no TenantId, so validation should forbid that combination for tenant-owned data. The filter's nullable DepartmentId equality also matches unassigned rows when no department claim is present.

4. **The generator's TenantId behavior is independently configurable.** Studio defaults `multiTenant` to true (`blueprint.ts:169,718`) and writes it into the generated entity spec, so the normal Studio path emits TenantId for DepartmentScoped/OwnerOnly. Direct codegen accepts `multiTenant:false`; with DepartmentScoped/OwnerOnly this setting generates a scoped marker without TenantId because those row policies do not imply `hasTenantScope` in `render-feature.ts:102-115`. Validation does not reject that combination. For tenant-owned records this can remove the tenant wall in generated output, so the generator should reject it or require an explicit tenant context decision.

5. **No generic branch policy is present in inspected Studio/generator contracts.** Branch operational scope is represented in current OrganizationCore (and operational modules have module-specific guards), but generated entities have no `IBranchScopedEntity` or `BranchAndDepartment` mode in the searched Studio, schema, codegen and CLI template paths.
6. **HRMS staff assignment UI is not type-aware.** The staff-assignment form asks the user to enter an organization-unit ID as free text (`modules/hrms/hrms/staff-assignment/locales/staff-assignment.en.ts`). Its backend accepts any OrganizationCore entity type for that ID, so the frontend cannot communicate whether the assignment means Department, Branch or another unit. This is a data-integrity/modeling gap, even though the backend validates the referenced ID exists within the tenant.

## Coverage manifest

Fully inspected: `scripe-codegen/src/capabilities.ts` security capability region; `scripe-codegen/src/validate.ts` rowFilter contract; `scripe-codegen/src/types.ts` rowFilter type occurrence; `scripe-codegen/src/renderers/render-feature.ts` rowFilter mapping; `scripe-cli/templates/backend/feature/FeatureEntity.cs.hbs` marker/property areas; `scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx` row ownership control; `scripe-studio/ui/src/lib/blueprint.ts` row ownership conversion.

Search-only: other template families/generators, CRUD views, branch/department API clients, locale parity, persisted schema migrations, end-to-end tests. Tenant context switching/cache behavior was traced in source; no live Studio browser interaction or generated fixture was executed. No source history attribution is available because submodule Git metadata is inaccessible.

## Current-state answer

Studio option is visible. Codegen recognizes DepartmentScoped/OwnerOnly and its generated DbContext calls the generic filter; a golden test checks that template call. Existing production backend contexts/entities do not use these markers, and the generated policy behavior has no integration test in the reviewed suite. The filter is creator-based for OwnerOnly and nullable-equality for DepartmentScoped. TenantOnly remains broadly wired into existing module contexts.

## Follow-up: tenant and branch context

`TenantContextProvider` was inspected directly. It gates tenant switching with `tenants.drill_down`, stores the selected tenant in session storage, applies `X-Tenant-Context`, clears navigation caches, invalidates TanStack Query, and reloads the page on enter/exit. Backend middleware separately checks the requested tenant is a descendant of the caller, so this UI behavior is not the authorization boundary.

Search of shared frontend/core found no shared branch context provider or `X-Branch-Id` header. A Venue site DTO carries `branchId`; operations calendar selects facilities/resources. That is module-specific resource selection, not proof of a shared branch security context. Full module-by-module cache, background, export and branch query review remains pending. No frontend build/tests have run yet.

`pnpm --dir SCRIPE-Dev-Tools/scripe-codegen test --reporter=dot` passed 20 tests in 2 files. `validate.test.ts` accepts `DepartmentScoped`; the test corpus has no BranchScoped case. These tests validate codegen contracts only and do not verify emitted backend query filters.
