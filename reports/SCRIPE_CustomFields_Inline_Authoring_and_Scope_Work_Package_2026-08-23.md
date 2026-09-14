# Custom Fields: unified inline authoring and platform scope

## 1. Product outcome

An administrator can define a custom field from any host form with the same
definition controls as `/custom-fields`.  The host entity type is fixed by the
form.  Platform Super Admins can choose whether a platform-owned field is
inherited by every tenant (global) or is available only in platform context;
tenant administrators can create only tenant-owned fields and see their own
fields plus inherited global fields.

## 2. Current code reality

`InlineAddCustomFieldDialog` is the common trigger used by Generic CRUD and
bespoke host forms, but it has a reduced schema.  It omits the reference-target
picker, bilingual options editor, field groups, classification/export controls
and full scope explanation.  The present persistence model derives global
availability solely from `TenantId == null`; it cannot represent platform-only
definitions safely.

## 3. Owning module

CustomFields (domain, application, infrastructure and CustomFields frontend).

## 4. Participating modules

Identity provides trusted tenant and Super Admin context.  Host modules consume
the public custom-fields extension only; they do not gain a persistence coupling.

## 5. Scope

- Extract the definition-create schema shared by the standalone and inline forms.
- Render every current create-time option in the inline side sheet except the
  host-fixed entity type and server-default active state.
- Preserve type-specific visibility, reference target validation, bilingual
  options, field-group permission behaviour and EN/AR labels.
- Add an explicit persisted global-availability flag for platform-owned field
  definitions and filter platform-only definitions out of tenant reads.

## 6. Out of scope

Changing field scope after creation; changing schema import/export or field-group
and option-set scope semantics; changing host form data/value rendering.

## 7. Dependencies

The existing CustomFields entity registry, tenant context, permission provider,
entity-lookup registry, `GenericForm`, and provider migrations.

## 8. Architecture decisions

`TenantId` remains ownership: null means platform-owned.  A new
`IsGloballyAvailable` flag answers a different question: whether that
platform-owned definition is inherited by tenant contexts.  Legacy null-tenant
rows are backfilled to true, preserving their current visible behaviour.

## 9. Domain model

`CustomField.IsGloballyAvailable` is false for every tenant-owned field and may
be selected only by a platform Super Admin for platform-owned fields.

## 10. Aggregate invariants

Tenant callers cannot create global or platform-only fields.  A platform-only
field is never returned, read, updated or used by a tenant context.  Existing
global fields keep their existing tenant visibility after migration.

## 11. Commands

Extend create-field command/request only; update scope remains immutable.

## 12. Queries

Tenant-filtered definition and value queries admit tenant-owned fields and
platform-owned fields only when `IsGloballyAvailable` is true.

## 13. APIs

Create and read DTOs carry the global-availability choice/state.  The trusted
server resolves ownership from the current user, never a payload tenant ID.

## 14. Permissions

Existing `custom-fields.create` remains required.  Super Admin is rechecked
server-side before global availability is honoured.

## 15. Feature gates

Existing `CustomFields.Enabled` gate is unchanged.

## 16. Quotas

Tenant-owned fields retain the per-tenant quota.  Platform-owned definitions
retain the existing global quota treatment.

## 17. Events

No new event contract; normal definition mutation cache invalidation applies.

## 18. Projections

No new projection.  Current definition/value reads must honour the new filter.

## 19. Persistence

Add a non-null defaulted boolean to `CustomField`; configure provider-safe
defaults and preserve all legacy platform rows as global.

## 20. Migrations

Generate and inspect SQL Server, PostgreSQL and Oracle CustomFields migrations
and snapshots.  This is additive and forward-safe; rollback uses a forward fix,
not destructive column removal.

## 21. Backend

Update entity, configuration, create command/handler, DTO mapping and tenant
query policy with unit/integration coverage.

## 22. Frontend

Use one shared create-field schema in `CustomFieldListView` and
`InlineAddCustomFieldDialog`, keeping the host entity type automatic.

## 23. Flutter

Not applicable; no Flutter custom-field definition authoring exists.

## 24. Localization/RTL

Add English and Arabic copy for global versus platform-only scope and retain
the design-system select/switch components.

## 25. Security

Tenant visibility is enforced in backend data access and cannot be bypassed by
an inline form payload.  Negative tenant tests are mandatory.

## 26. Compliance

Classification and export settings become available to inline authors; their
existing semantics are unchanged.

## 27. Observability

Existing audited entity mutation remains the source of audit evidence; no log
may include custom-field values.

## 28. Tests

Component tests cover schema parity, Entity Reference target selection,
Select/MultiSelect bilingual options and scope visibility.  Backend tests cover
platform-only exclusion, global inheritance and unauthorized global requests.

## 29. Backfill/import

Migration marks pre-existing null-tenant CustomField rows globally available.
Schema import keeps its current global semantics in this slice and is explicitly
not a creator of platform-only definitions.

## 30. Rollback/forward-fix

No destructive rollback.  If a post-deploy defect occurs, forward-fix the
filter/flag and preserve migrated data.

## 31. Acceptance

Inline Entity Reference shows Target Entity Type; all type-specific controls
match `/custom-fields`; tenant screens show tenant plus global but never
platform-only fields; platform Super Admins can choose global or platform-only.

## 32. Definition of Ready

Ready: central trigger, standalone schema, backend scope limitation and
provider migration locations have been identified.

## 33. Definition of Done

All acceptance criteria are automated where possible, relevant frontend/backend
builds and tests pass, locales are in parity and migrations are inspected.

## 34. Evidence

Evidence will be appended with exact test and build results when implementation
is complete.

## 35. Risks

The tenant query filter is security-sensitive and must not accidentally hide
platform reads or surface platform-only definitions to tenants.  Provider
migration parity is required.

## 36. Carryover

This closes the observed inline-definition authoring drift.  Schema import,
field-group scope and option-set scope are deliberately retained as separate
follow-up decisions.

## Implementation record — 2026-08-23

### Decisions completed

- Platform ownership is derived from trusted `TenantId == null`; Global publication additionally
  requires `ICurrentUser.IsSuperAdmin`. A request made with an active tenant is tenant-scoped and
  cannot publish globally, including for a Super Admin.
- `CustomField.IsGloballyAvailable` distinguishes Global from Platform-only without overloading
  `TenantId`. All legacy platform rows default to Global in the three additive provider migrations.
- Tenant query filtering includes tenant-owned and Global rows only. New Global fields are rejected
  when a tenant-owned field already uses the same `(EntityTypeKey, Key)`, preventing ambiguous host
  form definitions. Existing data needs the documented production preflight/remediation before
  rollout if such a collision already exists.
- Inline authoring uses the modern value-type registry, reference-target picker, bilingual options
  editor, field group picker, classification controls and shared scope field. The host entity key is
  passed by the host and never selectable in the side panel.
- Entity lookup type caching is partitioned by active tenant and sorted permission set, preventing a
  legitimate empty response in one context from being reused in another context.

### Evidence

- `pnpm exec vitest run` for `InlineAddCustomFieldDialog`, its validator coverage and
  `useEntityLookupAvailableTypes`: **19 passed, 0 failed**.
- `dotnet test tests/CustomFields.Application.Tests/CustomFields.Application.Tests.csproj --no-restore`:
  **2,059 passed, 0 failed**. The project retains pre-existing nullable warnings in controller mapping
  tests; no new warnings were introduced by this slice.
- Inspected generated `AddCustomFieldScopeVisibility` migrations and snapshots for SQL Server,
