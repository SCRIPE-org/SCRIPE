# Blueprint scope cross-check — 2026-10-22

Read-only, section-bounded crosswalk against the accepted Tenant/Branch/Department/Owner decisions. This is not a line-by-line review of either blueprint or the repository.

## Findings

- **Tenant and Branch:** The master blueprint (§4.1–4.4, §8.9, glossary §30) treats Tenant as the independently governed data/commercial boundary and Branch as an operational subdivision, not a subtenant. The Enterprise diagram places SubTenant and Branch as sibling children under a Tenant. Child access and child creation are not automatic; the accepted disabled-by-default child-creation rule is a stricter product policy that fits the controlled-group model.
- **Department cardinality:** The master blueprint’s §4.3 diagram places Department beneath BusinessUnit, while §8.9 and Appendix A.9.6 describe a “Branch/business unit” relationship without requiring exactly one parent or a same-BusinessUnit constraint. ADR-032’s explicit many-to-many Branch assignments across BusinessUnits within one Tenant therefore resolve an underspecified relationship; they do not implement a cardinality that the blueprint already specified.
- **Canonical-document follow-up:** Update the master organization diagram/schema and terminology to show a functional Department with explicit Branch assignments, including the accepted cross-BusinessUnit case. Otherwise readers may infer that each Department belongs to a single BusinessUnit/Branch. This is a documentation alignment task; it does not alter the accepted design.
- **Teams and ownership:** Team is an organizational/work group in the inspected contracts; metadata-only membership is compatible, but the blueprint does not prescribe Team authorization semantics. The blueprint supplies `OwnerScopeRef` as a typed domain pointer, not the accepted reassignable user `OwnerId`. Keep it distinct from both user ownership and immutable audit `CreatedBy`.
- **Quotas and security grants:** The master blueprint (§8.2, §20.2–20.3) supports tenant/edition quotas and reservation, explicit units/counting/reserve/commit/release and downgrade behavior, but gives no universal Branch/Department numeric cap, tenant override precedence, or shared-pool semantics. Its scoped/effective-dated PermissionGrant references support the direction but do not define the accepted Branch∩Department grant algorithm, future-Branch grant, or special branchless department-wide grant. ADR-034–038 and ADR-014–031 are accepted product decisions/extensions, not existing implementation guarantees or verbatim blueprint requirements.
- **Enterprise release wording:** Enterprise §6.2 lists Branches, Departments, and Branch-scoped roles as Release 1 candidates requiring permission, audit, tenant scope, localization, and tests. A candidate list is not evidence those controls exist. Enterprise §12’s TenantId/BranchId requirements reinforce keeping the tenant fence mandatory.

## Recommended order

1. Canonicalize organization relationships in the blueprints and schema vocabulary.
2. Specify the typed scope reference/grant contract, including delegation ceilings, effective dates, expiry, revocation, audit, and cache invalidation.
3. Contain existing tenant/ID authorization and resource-scope defects before expanding role capabilities.
4. Build one server-side evaluator that covers reads, writes, paging/counts, bulk operations, search, exports, jobs, and generated paths.
5. Implement typed entitlements and atomic reserve/commit/release for plan caps, tenant overrides, and explicit pools, including downgrade, deletion, and restoration.
6. Expose Studio/frontend policies only after generated backend/runtime tests prove tenant fencing and scope intersections.
7. Validate clean SQL Server, Oracle, and PostgreSQL migration baselines and adversarial/provider tests.

## Evidence boundary

Sections inspected: master §4.1–4.4, §8.2, §8.9, §20.2–20.3, Appendix A.9 and Appendix I scope references; Enterprise §6.2, §12, §18.2, §20.5, §29.5–29.6. This cross-check did not inspect either blueprint end to end, every module contract, or every source line. See `FRONTEND_STUDIO_CODEGEN_AUDIT_2026-10-22.md` for an independent current Studio/codegen audit and `AUDIT_STATUS_v1.md` for the full audit caveat.
