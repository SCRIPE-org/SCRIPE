# Audit package consistency challenge — 2026-10-22

Status: bounded documentation and source cross-check; no application source changed. This review checks current accepted ADRs and selected report claims, not every audit artifact or source line.

## Corrections made

1. **Greenfield Department schema rollout:** ADR-013 in `.agents/memory/DECISION_LEDGER.md` and the Department sections in `BACKEND_REVIEW_v1.md` and `ORGCORE_CRUD_REVIEW_v1.md` still said the one-to-many Department.BranchId model required a compatibility/backfill migration. This contradicted the owner's explicit no-database/no-data premise and `DEPARTMENT_BRANCH_IMPACT_v1.md`, which already recommends the final assignment relation in the fresh schema. Updated those statements: build the final Department-to-Branch relation through the normal provider migration chain; no production backfill or rolling compatibility is needed under the stated premise. Fresh migration/snapshot correctness remains required.
2. **OwnerOnly state wording:** the brainstorm's WorkManagement addendum said to “keep generated OwnerOnly unavailable,” which could sound like the current UI already hides it. Current UI evidence in `FRONTEND_SCOPE_REAUDIT_v1.md` and `FRONTEND_REVIEW_v1.md` shows OwnerOnly is presently visible and selectable. Reworded the recommendation to hide or clearly mark it unsupported until actor ownership is explicit and enforced.

## Source cross-check

- The WorkManagement entity source says `OwnerEntityTypeKey` and `OwnerEntityId` reference the host domain entity the task is about, while `AssignedToId` references an Identity actor (`SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Domain/Entities/WorkItem.cs:9-12,27-40`). The development seeder maps `OwnerId` to `OwnerEntityId` and `AssigneeId` to `AssignedToId` (`SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Infrastructure/Persistence/Seeding/WorkManagementDevDataSeeder.cs:35-37,94-113`). The current brainstorm/coverage addenda accurately distinguish these fields from `CreatedBy`.
- ADR-017 says owner-scoped authorization must use an explicit owner/assignee field and preserve `CreatedBy` as audit attribution. The code's generic `IOwnerScopedEntity` still compares `CreatedBy`, and Studio labels OwnerOnly as `CreatedBy == CurrentUser`; existing reports correctly describe this as a design/runtime mismatch.
- ADR-013 (many-to-many Department↔Branch), ADR-015 (no implicit child-Department assignment inheritance), ADR-017 (owner vs creator), and ADR-031 (future Branch coverage needs a separate grant) are mutually consistent with the updated brainstorm and coverage baseline. Some dated historical notes retain earlier alternatives, but those are labeled as historical/superseded and should not be read as current policy.

## Remaining caution

The package intentionally keeps product decisions distinct from implementation state. In particular, accepted ADRs are not evidence that row grants, quotas, lifecycle commands, frontend controls, provider migrations, or runtime tests already implement those rules. The current audit remains bounded; cross-cutting exports/jobs/caches/event recovery and full runtime verification are still incomplete.
