# Studio, codegen, and CLI scope-contract re-audit (2026-10-22)

This is a targeted source and test review of the current checkout. Droprompt was skipped because the configured helper script is unavailable. No application or generator source was modified. Findings distinguish template evidence from production/runtime enforcement.

## Current UI and capability claims

- scripe-codegen/src/capabilities.ts:209-217 marks security.rowFilter.ownerOrDept supported and describes automated Owner/Department row scoping in BaseDbContext. This is broader than deployed evidence: the current backend census found 0/17 concrete module DbContexts calling ApplyRowSecurityFilters, no production module entities implementing the Department/Owner markers, and no backend runtime tests for this helper. The Studio security panel therefore presents these as supported choices before a consuming module has proven enforcement.
- scripe-studio/ui/src/components/EntityBuilder/EntityConfigBuilder.tsx:882-895 exposes Row-Level Ownership choices TenantScoped, OwnerOnly, DepartmentScoped, and PublicRead; this block is not wrapped in the capability component used for enterprise toggles. The OwnerOnly label explicitly defines access as CreatedBy == CurrentUser. No Branch or Branch+Department option exists.
- scripe-studio/ui/src/lib/blueprint.ts:616-622,881-887 maps UI policies to codegen rowFilter; TenantAndOwner is presented as OwnerOnly on the UI read side, while TenantAndOwner generation relies on the separate multiTenant enterprise flag for the tenant boundary. There is no Branch scope mapping.

## Generator model and tenant-fence defect

- scripe-codegen/src/types.ts:176 and src/validate.ts:107 allow only None, TenantOnly, OwnerOnly, Department, DepartmentScoped, and TenantAndOwner. BranchScoped and BranchAndDepartment are absent from the schema, so the accepted Branch/Department intersection policy cannot currently be represented or generated.
- scripe-codegen/src/renderers/render-feature.ts:130-140 defaults multiTenant to true but permits explicit false. With multiTenant:false, rowFilter:DepartmentScoped (or Department) and no user-supplied TenantId property, both hasTenantScope and generateTenantIdProperty are false. The entity template then emits IDepartmentScopedEntity and DepartmentId but no ITenantAwareEntity/TenantId. The generated DbContext still applies both filters, but the Department-scoped entity has no TenantId for the mandatory outer tenant filter. This conflicts with the accepted tenant-under-all-scopes model and ADR-019 intersection semantics.
- scripe-cli/src/generators/backend/feature-generator.ts:252-263 repeats the same derivation and permits the same DepartmentScoped+multiTenant:false-without-TenantId combination. scripe-cli/templates/backend/feature/FeatureEntity.cs.hbs:17-33,158-170 emits the Department marker/property but conditionally omits the tenant interface/property.
- Owner generation adds IOwnerScopedEntity for OwnerOnly/TenantAndOwner but does not require an explicit reassignable OwnerId/AssigneeId field or generate assignment semantics. The generic interface/filter currently uses CreatedBy. The UI label makes that behavior visible. Both conflict with accepted ADR-017, which keeps CreatedBy immutable audit attribution and uses a separate assigned owner field.

## Generated filters and verification gap

- scripe-cli/templates/backend/module/DbContext.cs.hbs:44-48 invokes ApplyTenantFilters and ApplyRowSecurityFilters; CLI feature and codegen template output has analogous calls. The scripe-codegen/tests/golden.test.ts:313-368 case verifies a multiTenant:true + TenantAndOwner entity and only asserts generated text includes the row-filter call. It does not execute an EF query.
- scripe-cli/tests/templates.tenant-and-gating.test.ts:35-123 checks generated TenantId stamping, client DTO omission, and ApplyTenantFilters; it does not assert ApplyRowSecurityFilters, Department/Owner runtime behavior, or the forbidden multiTenant:false + DepartmentScoped combination. The codegen validator tests check enum/schema and lookup compatibility (scripe-codegen/tests/validate.test.ts:410-434), but do not require TenantId for a department/owner row policy.
- The test evidence proves template text and selected generation combinations only. It does not establish that generated modules compile with the actual Core filter contracts, that a null Department scope denies rows, that creator and assignee differ, or that tenant/department/branch scopes intersect at query time.

## Alignment recommendation

1. Treat Owner/Department support as preview/unsupported in Studio until production backend adopters and runtime tests exist; capability status should reflect tested contract coverage, not just the generic helper's existence.
2. Make tenant scope unconditional for every tenant-owned Department/Branch/Owner scoped entity. Validator and renderer should reject or repair any combination that emits Department/Owner filtering without TenantId; platform-only data should use an explicit separate policy.
3. Add first-class BranchScoped and BranchAndDepartment policies only after the backend context, explicit grant model, pair validation, and intersection filter are implemented. Keep Branch and Department membership separate from record grants.
4. Change OwnerOnly generation to require an explicit OwnerId/AssigneeId field. Never infer current owner from CreatedBy.
5. Add generated EF integration tests for cross-tenant isolation, missing-scope denial, both-grant intersection, invalid Department↔Branch pairs, owner reassignment, and deliberate administrative bypass. Text snapshot tests remain useful but are insufficient security evidence.

This review covered the named Studio/codegen/CLI scope paths and relevant tests; it was not a complete review of every generator template or a runtime generated-module test.

## Independent Studio policy round-trip follow-up (2026-10-22)

An independent read-only recheck confirms the report's main findings and identifies one additional lossy policy option. Studio's `RowOwnershipPolicy` includes `PublicRead`; `EntityConfigBuilder.tsx:915` labels it “PublicRead + Authenticated Write.” The Studio-to-codegen serializer at `scripe-studio/ui/src/lib/blueprint.ts:616-622` only emits `OwnerOnly`, `DepartmentScoped`, or `None`, so `PublicRead` serializes as no row filter. The reverse conversion at `:881-887` maps any non-owner/non-department filter to `TenantScoped`. No matching backend or generated policy contract implements public reads with authenticated writes. This option is therefore lossy and misleading on export/import and should be disabled or marked unsupported until its authorization semantics are defined and tested.

Current UI/codegen source recheck also confirms: OwnerOnly is described using CreatedBy; Studio does not capability-gate the Owner/Department selector; there is no Branch policy in UI types or codegen schema; and both code generators permit Department-scoped output without TenantId when `multiTenant:false` and no explicit TenantId is provided. The existing generator tests cover schema validation and template text rather than EF runtime authorization. No code or tests changed in this review.
