# SCRIPE Custom Fields production-closure work package

> **Status:** Design approved in chat; implementation planning and code changes are not yet approved.
>
> **Date:** 2026-08-23
>
> **Branch:** `scaling/wave2`
>
> **Supersedes for closure planning:** the narrower
> `SCRIPE_CustomFields_Inline_Authoring_and_Scope_Work_Package_2026-08-23.md`.
> That file remains historical evidence of the earlier slice and must not be read
> as a current completion certificate.

This work package records the binding Design v4 accepted after a sequential
challenger, architecture/security constraint, user-advocate, and final-arbiter
review. It is deliberately evidence-gated. A file, migration, test, or user
interface existing is not proof that Custom Fields is production-ready.

## 1. Product outcome

SCRIPE administrators can define, organize, secure, render, import, export, and
operate custom fields consistently from the standalone Custom Fields workspace
and from any host form that supports inline definition authoring.

The outcome has four non-negotiable dimensions:

1. **Authoring parity.** Inline and standalone creation use the same definition
   schema and behavior. A host may fix its own entity type; it may not silently
   remove otherwise applicable value-type configuration.
2. **Trusted scope.** Tenant-owned, platform-only, and globally inherited fields
   are distinct immutable states derived and enforced by trusted server context.
3. **Secure runtime use.** Reading or changing a definition does not imply
   authority to read or change the owner entity, its values, or any referenced
   target. Every boundary is authorized separately and fails closed.
4. **Bilingual operational truth.** English and Arabic labels, placeholders,
   option labels, group headings, validation, help, and documentation survive
   from authoring through runtime forms, exports, and support workflows.

Completion means the current supported dual-write architecture is safe,
coherent, tested, documented, and deployable through the controlled rollout in
this package. It does not mean the deferred canonical-table cutover has begun.

## 2. Current code reality

### Verified strengths

- The persisted enum contains 22 explicit members: Text, Number, Boolean, Date,
  Select, LongText, DateTime, MultiSelect, Email, Url, Phone, Percent, Rating,
  Currency, Duration, Time, Color, EntityReference, UserReference, File, Image,
  and RichText.
- The frontend catalog has specialized renderers/formatters for the 22 members,
  including Media-backed File/Image and sanitized RichText.
- The inline surface already uses the modern sheet-based form and exposes most
  of the standalone create controls.
- Entity-reference lookup distinguishes loading, empty, denied, unavailable,
  malformed, missing, and retryable results. Its cache is partitioned by tenant
  and permission inputs.
- The Custom Fields query filter is composed with the base tenant filter using
  logical AND. Static evaluation gives tenant contexts their own rows plus
  platform-owned globally available rows, while excluding foreign-tenant and
  platform-only rows.
- Focused evidence available before this work package: 83 frontend tests, seven
  docs-locale tests, and 2,059 CustomFields application tests passed. The backend
  run used existing binaries because a live Debug API process locked Host output;
  it is not rebuilt closure evidence.

### Contradicting or missing evidence

- `IsGloballyAvailable` currently defaults to true in the domain, EF
  configuration, and three published provider migrations. Tenant rows remain
  scoped because the current filter ignores the flag for non-null tenants, but
  the persisted invariant is fail-open and unproven behaviorally.
- No real configured-DbContext matrix proves that platform-only fields are
  excluded from tenant list, direct-ID, versions, visibility, history, import,
  export, and value paths.
- Several version/type lifecycle handlers authorize a source `CustomField`, then
  find its `FieldDefinition` twin by `(EntityTypeKey, Key)`. A tenant field may
  intentionally share that pair with a platform-only field, making the selected
  twin nondeterministic. The shared source/twin ID must be used instead.
- Generic EntityReference assignment can accept a platform Identity Admin that
  tenant lookup and resolution subsequently refuse to disclose. Discoverability
  is being used as a proxy for assignment authority.
- Value paths do not yet expose one named, default-deny owner access policy that
  covers reads, writes, history, export, DSR, jobs, and bulk operations.
- Field-group creation/import can derive null ownership without the same trusted
  global-scope decision used by fields. Existing tests even pin drilled-in
  SuperAdmin global-group creation.
- Nullable-tenant unique indexes and handler prechecks do not atomically enforce
  Global-versus-tenant portable-key collision rules across SQL Server,
  PostgreSQL, and Oracle.
- Runtime frontend mapping omits Arabic option labels and hardcodes English
  locale selection. Authored groups are not carried into runtime form sections.
- New browser evidence shows the EntityReference search endpoint returning a valid
  paged item (`id`, `displayName`, `secondary`, `isActive`) while the open
  picker remains on blank loading rows. Static tracing shows the response property
  names already match the option mapper, but `useEntityLookupSearch` sets its
  mount ref false in an empty-dependency effect cleanup and never re-arms it in
  setup. React StrictMode effect replay can therefore make successful `.then`
  and `.finally` callbacks look permanently stale, leaving items unset and
  `isLoading` true. A failing StrictMode integration test must prove this exact
  response-to-visible-option contract before the implementation fix.
- Standalone and inline forms independently define validators, classifications,
  options, defaults, and request normalization. Inline presentation invokes a
  repository directly rather than delegating through a presentation controller
  hook/view model.
- Permission-denied inline mounts may start auxiliary queries before returning
  null. The bilingual option row is cramped on small widths, and its externally
  committed prop-synchronization change lacks reset/echo/rerender tests.
- The operator guide and docs portal repeatedly claim 19 types and deny existing
  File/Image/RichText, import, values export, and shared-option-set capability.
  Current locale tests can pass while those semantic statements are false.
- The earlier inline/scope work-package record ends mid-evidence and treats
  field-group/import decisions as out of scope; it is not a closure artifact.

### Repository state snapshot after approval

Snapshot taken while this work package was being reviewed on 2026-08-23:

- Outer repository: `scaling/wave2`; its Frontend submodule pointer differs from
  the recorded pointer, and this work-package file is the only outer file created
  by the current step.
- Backend: clean on `scaling/wave2`.
- Frontend: `scaling/wave2` at `d30da07d`, one commit ahead of
  `origin/scaling/wave2` at `743d40c4`. Two files are currently modified outside
  this work-package step:
  `CustomFieldDetailDialog.tsx` and `CustomFieldDetailDialog.test.tsx`.

Both frontend commits and both dirty files are treated as external existing work.
They must be reviewed against their parents/current diffs, preserved, and never
accepted as verification evidence solely because they exist. This snapshot is
not a promise that the worktree will remain unchanged; every implementation task
must re-read status before editing or committing.

## 3. Owning module

CustomFields owns:

- definition scope and lifecycle;
- field groups, embedded options, shared option sets, and visibility rules;
- definition/value persistence and the current dual-write transition;
- value-type validation contracts;
- schema/value import and export behavior;
- module permissions, feature/quota enforcement, caching, audit metadata, and
  Custom Fields documentation.

No host module may own or duplicate CustomFields persistence.

## 4. Participating modules

- **Core:** authenticated user/tenant context, neutral authorization contracts,
  Result/error conventions, auditing, localization, cache, unit of work, and API
  infrastructure.
- **Identity:** platform actor and tenant membership context; scope-aware
  Identity User/Admin reference assignment and lookup policies.
- **Entity-owning modules:** neutral owner-value access-policy implementations.
  They retain authority over whether the current actor can view or mutate the
  entity that carries custom-field values.
- **Entity-reference target modules:** neutral assignment-authorizer and lookup
  implementations. They retain authority over target existence, tenant scope,
  masking, and assignability.
- **Media:** File/Image upload ownership, content type, protected access, and
  reference assignment policy.
- **Compliance:** DSR orchestration, classification/retention policy, and audit
  expectations. CustomFields participates through neutral contracts.
- **Host frontend modules:** consume the public inline authoring and runtime
  field integrations. They may pass stable entity type and record IDs only.

Cross-module interaction uses stable IDs, neutral interfaces, registries, and
module composition. No cross-module EF navigation, FK, DbContext access,
repository access, SQL join, or shared mutable entity is permitted.

## 5. Scope

This package includes:

- explicit three-state field scope and backward-compatible API transition;
- trusted platform/tenant context enforcement for all definition operations;
- corrective three-provider migrations and constraints;
- atomic provider-neutral portable-key claims and collision preflight;
- field-group scope and assignment corrections;
- owner-value and reference-assignment authorization across every read/write
  path;
- identical-ID source-to-twin descent during dual-write;
- runtime Arabic labels/options/placeholders and localized group sections;
- one shared standalone/inline authoring schema and controller flow;
- all applicable configuration for all 22 value types;
- lifecycle, import/export, maintenance, error, accessibility, and RTL states;
- stable advanced-operation UI where backend contracts pass the security matrix;
- guide, docs portal, locale tests, evidence report, support playbook, and staged
  repository history;
- rebuilt tests, SCRIPE builds, migration/concurrency verification, and final
  completion audit.

## 6. Out of scope

The following remain explicit carryover and must not be smuggled into this work
package:

- destructive removal of current dual-write source columns/tables;
- switching canonical definition/value reads away from the current authorized
  `CustomField` source;
- the deferred search projection;
- migration of embedded Select/MultiSelect option identity from English strings
  to stable IDs;
- automatic repair of real production key collisions;
- production/provider rollout actions requiring infrastructure or data not
  safely available in the local workspace.

These are not waived. Where they affect rollout, they become owned blocking
handoffs with exact evidence requirements.

## 7. Dependencies

- Current Identity/current-tenant architecture and authenticated SuperAdmin
  semantics.
- `IEntityTypeRegistry`, entity lookup registry, and module composition guards.
- Existing CustomFields repositories, dual-write bundle builder, unit of work,
  field restriction resolver, cache invalidation, audit, feature, and quota
  mechanisms.
- SQL Server, PostgreSQL, and Oracle CustomFields migration projects.
- Frontend module DI, repository/service boundary, GenericForm, shared UI
  components, query layer, permission/page gates, locale registry, and RTL shell.
- Media module composition for File/Image.
- Existing schema/value import-export services and FieldVersion lifecycle.

No new dependency may reverse Domain -> Application -> Infrastructure or make
one module's Application depend on another module's Infrastructure.

## 8. Architecture decisions

### D01 â€” Scope is explicit, immutable, and server-authorized

The wire tokens are `tenant`, `platform`, and `global`. Ownership and visibility
are separate:

| Scope | TenantId | IsGloballyAvailable | Visibility |
|---|---:|---:|---|
| Tenant | non-null | false | Owning tenant only |
| PlatformOnly | null | false | Trusted platform context only |
| Global | null | true | Platform context and every tenant |

`TenantId != null && IsGloballyAvailable == true` is invalid at application and
database levels. Scope cannot be edited. A wrong scope requires a new definition
or an explicitly designed data migration.

### D02 â€” Platform context is more than a null tenant

PlatformOnly or Global authoring requires all of:

- an authenticated actor;
- server-established no-tenant platform context;
- a trusted platform SuperAdmin;
- an explicit new `scope` value.

Missing or spoofed tenant context is not platform authority. A SuperAdmin drilled
into a tenant can create only Tenant scope.

### D03 â€” Wire compatibility fails safely

- Responses add `scope` and retain deprecated `isGlobal` during the compatibility
  window.
- New clients send `scope`.
- Legacy `isGlobal=true` maps to Global only in trusted platform context.
- Legacy false/absent maps to Tenant only in a tenant context.
- Legacy false/absent in platform context returns stable `SCOPE_REQUIRED`; it
  never silently chooses historical Global or new PlatformOnly behavior.
- Supplying inconsistent `scope` and `isGlobal` returns a stable validation
  error.
- Deprecation/removal is versioned and documented; it is not done in this slice.

### D04 â€” CustomField is the authorization root during dual-write

Every public API, handler, job, cache population, export, and background path
must select authorized source `CustomField` IDs first. Twin reads then descend by
the identical shared ID. Key-based twin re-resolution is prohibited.

Ignore-filter methods accept only an already-authorized bounded ID set or an
explicit audited maintenance context. They may not accept caller-supplied IDs as
authorization.

Scope is not duplicated onto twins in this work package. Canonical read cutover
cannot happen until the canonical model owns and enforces scope itself.

### D05 â€” Owner-value access is default deny

A neutral `ICustomFieldValueAccessPolicy` is registered exactly once per
supported owner entity-type key. An entity-owning module may register policies
for multiple keys, but each key resolves to exactly one policy. Missing or
duplicate keys fail composition. The policy evaluates an operation enum covering:

- read/list/resolve;
- create/update/delete;
- bulk read/write;
- history and usage;
- import/export;
- DSR and approved jobs.

It verifies owner existence without creating an oracle, tenant/data scope,
required view/edit/export permission, and masking. Missing or duplicate policy
registration is a composition failure. Maintenance cannot bypass value policy.

### D06 â€” Reference assignment is not picker visibility

Every referencable target type registers one neutral
`IEntityReferenceAssignmentAuthorizer`. Missing or duplicate registrations fail
closed. The authorizer checks target tenant/scope and assignment permission.
Picker/search/resolve policies remain separately responsible for discoverability
and masking and reauthorize on every read after permission changes.

### D07 â€” Portable keys use an atomic namespace aggregate

Application prechecks and nullable composite indexes are insufficient. A
provider-neutral namespace/claim aggregate serializes the cross-scope invariant
with non-null normalized keys and a numeric compare-and-swap version. Definition,
twin, namespace, and tenant claim mutate in one transaction.

### D08 â€” Key normalization is code-owned and collation-independent

Entity type and field keys use the same validation and normalization function
before every lookup/claim/import. The stored normalized form uses Unicode-invariant
lowercase after the existing ASCII key grammar; no provider collation decides
identity. Fixed test vectors include case, leading/trailing whitespace, Unicode
lookalikes, invalid punctuation, and maximum lengths.

### D09 â€” Soft deletion retains identity claims

Soft delete, archive, deactivate, and restore retain the key claim. Only an
authorized, audited hard purge may release it after lifecycle/retention checks.
Keys and scope are not renamed or converted.

### D10 â€” Groups have Tenant or Global scope only

Platform-only groups are not introduced. PlatformOnly fields are either
ungrouped or use an authorized Global group. Group compatibility is specified in
Section 10 and Appendix B.

### D11 â€” Import is preflighted and atomic

The command's trusted target scope is authoritative. Embedded scope flags are
metadata, never authorization. Dry-run produces a non-sensitive deterministic
plan. Apply revalidates the plan inside one transaction and uses the same scope,
claim, group, dual-write, and access policies as ordinary commands.

### D12 â€” Embedded option compatibility is preserved

The current English string remains the stored embedded-option identity. Once a
field has values, English rename/removal requires the explicit migration/type
change path. Arabic remains aligned presentation data with English fallback.
Shared Option Sets continue to use stable item keys. A future stable-ID migration
is carryover, not a hidden rewrite here.

### D13 â€” Sensitivity is handling metadata, not ACL

Field restriction plus owner-value policy enforce authorization. Sensitivity
drives handling/reporting expectations. Values export omits non-exportable and
restricted values; definition export reports visible metadata including the
flag.

### D14 â€” One authoring definition, explicit modes

A pure module-owned field/default/normalization factory is parameterized by
create/edit, inline/standalone, fixed/selectable entity, trusted context,
permissions, and mutable capabilities. A presentation controller hook owns
queries and mutations:

`View -> controller hook/view model -> repository -> service -> IApiService`.

Shared code does not pretend modes are identical; it makes each intentional
difference declarative and testable.

### D15 â€” Runtime localization preserves stable values

The active locale selects field/group/placeholder/option display text. Missing
Arabic falls back to English. Embedded Select/MultiSelect submits the stable
English value, not the displayed Arabic label.

### D16 â€” Completion and rollout are distinct but both gated

Local code is not called production-ready while required rebuilt tests, collision
preflight, provider migration/concurrency evidence, or runtime verification is
missing. Unavailable production actions are explicit rollout-blocking handoffs,
not â€œcompletedâ€ deferrals.

## 9. Domain model

### Existing source aggregate

`CustomField` remains the live authorization and scope source during dual-write.
Its scope state is derived, not independently mutable:

```text
TenantId != null  + IsGloballyAvailable=false => Tenant
TenantId == null  + IsGloballyAvailable=false => PlatformOnly
TenantId == null  + IsGloballyAvailable=true  => Global
```

The entity default changes to false. Command construction always assigns both
properties explicitly from the trusted scope decision.

### API/application scope

`CustomFieldScope` has stable members and wire tokens:

```text
Tenant       -> "tenant"
PlatformOnly -> "platform"
Global       -> "global"
```

The enum is not persisted as a second source of truth in this slice.

### Key namespace

`CustomFieldKeyNamespace`:

- `Id : Guid`
- `EntityTypeKeyNormalized : string(100)`
- `FieldKeyNormalized : string(100)`
- `GlobalDefinitionId : Guid?`
- `PlatformDefinitionId : Guid?`
- `TenantClaimCount : int`
- `Version : long`
- standard audit/soft-delete fields only if consistent with namespace lifecycle;
  a namespace carrying live claims cannot be soft-deleted.

Unique index: `(EntityTypeKeyNormalized, FieldKeyNormalized)` with both columns
non-null.

`CustomFieldTenantKeyClaim`:

- `Id : Guid`
- `NamespaceId : Guid`
- `TenantId : Guid`
- `DefinitionId : Guid`
- audit fields required for hard-purge evidence.

Unique indexes: `(NamespaceId, TenantId)` and `DefinitionId`. Relationships are
same-module and may use deliberate FKs without navigation requirements.

### Runtime group metadata

Value-definition responses include an optional authorized group projection:

- encrypted group ID when needed for admin operations;
- stable key;
- `LabelEn`, optional `LabelAr`;
- `SortOrder`;
- inherited/read-only marker.

No tenant identifier or inaccessible group name is exposed.

## 10. Aggregate invariants

1. Tenant-owned fields always have `IsGloballyAvailable=false`.
2. A field's scope, entity type, and stable key are immutable.
3. PlatformOnly/Global creation requires trusted platform SuperAdmin context;
   a null tenant alone is never sufficient.
4. Tenant callers can see/use only their own fields plus Global fields.
5. Platform callers can see PlatformOnly and Global fields, not tenant fields
   unless they explicitly enter an authorized tenant context.
6. Tenant callers cannot update/delete/version/type-change Global definitions.
7. Every twin used outside explicit maintenance descends by the authorized
   source ID.
8. A namespace may contain either one Global definition, or one PlatformOnly
   definition plus zero or more distinct tenant claims, or tenant claims alone.
9. Global cannot coexist with PlatformOnly or any tenant claim.
10. PlatformOnly may coexist with tenant claims but not another platform-owned
    definition.
11. A tenant may have at most one claim per normalized entity/key namespace.
12. Namespace mutation and definition/twin creation commit atomically.
13. Claim counters never become negative and equal the number of live tenant
    claim rows; reconciliation failure blocks definition writes.
14. Soft delete/archive/deactivate retain claims. Hard purge releases them only
    after authorization, retention, dependency, and audit checks.
15. Tenant fields may use an owning-tenant or Global group. Global and
    PlatformOnly fields may use a Global group or remain ungrouped.
16. Foreign, deleted, or inaccessible group assignment is rejected. Corrupt
    historical association renders ungrouped without leaking the group.
17. Reading a field never grants owner-entity value access.
18. Reading/searching a reference target never grants assignment authority.
19. Missing/duplicate owner or assignment policies fail closed and fail module
    composition where determinable at startup.
20. Imports cannot override tenant, key, scope, type, group, or authorization
    invariants.
21. Embedded English options are unique after normalization and non-blank.
22. Arabic option rows remain positionally aligned through add/remove/reorder;
    missing Arabic falls back to English.
23. Values export excludes `IsExportable=false` and restricted values;
    definition export includes authorized metadata about those fields.
24. Cache keys include tenant/platform context, scope, permissions/restrictions,
    entity type, locale where presentation is cached, and schema version.
25. Definition mutation invalidates a coherent schema version; runtime cannot
    combine old group/options metadata with a new definition.

## 11. Commands

Existing commands remain separate CQRS actions. Implementation must inventory
and route each affected command through the new policies rather than introducing
a generic mutation endpoint.

Required/affected command families:

- Create/Update/Delete/Activate/Deactivate CustomField.
- Create/Update/Delete/Reorder FieldGroup.
- Create/Update/Delete FieldVisibilityRule.
- Create/Publish/Discard FieldVersion draft.
- Change/Rollback field value type.
- Save/Update/Delete/Bulk custom-field values.
- Import schema dry-run/apply.
- Import values dry-run/apply if present in current routes.
- Hard-purge/reconciliation/repair maintenance commands.

New application services/commands:

- `ResolveCustomFieldScope` policy used by all definition/group/import paths.
- `PreflightCustomFieldKeyNamespaces` read/command returning a deterministic
  report without mutation.
- `BackfillCustomFieldKeyNamespaces` platform maintenance command that refuses
  when preflight reports unresolved collisions/orphans.
- `ReconcileCustomFieldKeyNamespaces` report and optional safe reconciliation
  limited to count/index metadata; it never chooses a winning definition.
- Definition-write fence control uses established maintenance/feature
  infrastructure; if no such infrastructure exists, add the smallest
  CustomFields-owned explicit fence rather than a process-local flag.

Commands return stable error codes for scope required/forbidden, immutable
scope/key/type, namespace conflict, claim contention, owner denied, reference
assignment denied, maintenance, stale schema/concurrency, import preflight
failed, and provider retry exhausted.

## 12. Queries

Affected reads:

- paged/all/entity-type field definitions;
- direct ID detail;
- field groups and group assignment candidates;
- field versions, history, usage, visibility rules, and type-change state;
- entity and bulk custom-field values;
- reference search and by-ID resolution;
- definition/schema/value exports;
- import dry-run and reconciliation reports;
- runtime schema/config generation;
- audit/DSR/provider maintenance reports.

Every query declares which of the following is its root:

1. filtered source CustomField;
2. owner entity through `ICustomFieldValueAccessPolicy`;
3. target entity through lookup/masking policy;
4. explicit audited platform maintenance context.

No query may use an ignore-filter twin/value lookup as its root.

## 13. APIs

### Definition request transition

Create/import request contracts add optional `scope` with exact lowercase wire
tokens. The compatibility rules in D03 are enforced in controller/application
validation and covered through the real HTTP pipeline. Payload `tenantId` is
ignored as authority or rejected if present in a contract that should not carry
it.

### Definition response

Definition responses add:

- `scope`;
- deprecated `isGlobal` during the compatibility window;
- `isInherited`/`canManage` where the frontend needs an explicit affordance;
- authorized group projection needed by runtime/admin surfaces;
- `optionsAr` in every response used to build runtime controls.

### Import API

Dry-run and apply are distinct actions. Apply accepts a plan token/hash or
idempotency key, revalidates current state, and returns counts and row-level safe
codes. It never partially commits. Reports contain correlation IDs but no field
values, secrets, hidden labels, tenant IDs outside the caller's data scope, or
target existence details.

### Maintenance API

Preflight, backfill, reconcile, write-fence status, and audited hard-purge claim
release are platform-only, SuperAdmin-rechecked, feature-gated where established,
and never exposed as ordinary tenant CRUD.

### Error behavior

Forbidden/not-found is non-oracular for inaccessible fields, groups, owners, and
targets. The UI may explain the caller's missing permission or wrong context
without confirming a hidden resource exists.

## 14. Permissions

Existing CustomFields permissions remain authoritative and must be reconciled
between backend provider, frontend constants, page permissions, menus, and docs.
Relevant existing resources/actions include:

- `custom-fields.view|create|update|delete`;
- `custom-fields.view-history|view-usage|export|publish`;
- platform maintenance actions such as `backfill`, `repair-twins`, and
  reconciliation actions;
- `custom-field-groups.view|create|update|delete|reorder`;
- `custom-field-visibility-rules.view|create|update|delete`;
- the existing CustomField Option Set permissions.

Scope does not replace permission. Global/PlatformOnly additionally require the
trusted platform SuperAdmin checks. Frontend gates are UX only.

Owner-value policy maps CustomFields value operations to the owning entity type's
permission resource. Reference assignment maps to the target module's explicit
assignment rule. Unknown mappings deny.

Any new maintenance permission must be added through the module permission
provider, frontend parity, localization, seed/update path, and positive/negative
tests. Do not reuse broad `custom-fields.update` for dangerous platform rollout
operations.

## 15. Feature gates

- Existing `CustomFields.Enabled` remains the server-side module gate.
- Host inline triggers respect the same gate and explain unavailable versus
  unauthorized without querying auxiliary data.
- Definition-write maintenance fence is orthogonal to the feature gate: reads
  remain available while writes return localized, retryable maintenance errors.
- File/Image remain composition-gated on Media. Startup fails clearly if a
  server role activates CustomFields without the required Media capability.
- Stable advanced UI is shown only when its API, permission, and feature gate are
  all available.

## 16. Quotas

- Tenant field create/update/import uses the established tenant field quota.
- PlatformOnly and Global definitions use the established platform/global quota
  policy and require SuperAdmin; they never consume an arbitrary tenant's quota.
- Import dry-run reports projected quota impact and apply rechecks atomically.
- Inline and standalone surfaces share quota error mapping and preserve host form
  state on refusal.
- Value, File/Image storage, and lookup limits retain owning-module/Media quotas.
- Namespace claims are not released merely to work around a quota.

## 17. Events

Definition changes emit or invoke the established cache/schema invalidation
contract with:

- definition ID;
- entity type key;
- effective scope without tenant leakage;
- schema version/concurrency identity;
- mutation kind and correlation ID.

No event contains custom-field values or sensitive labels unnecessarily.

Import emits one operation-level result plus bounded per-definition events only
after atomic commit. Failed/rolled-back imports do not publish success events.
Outbox behavior follows repository convention.

Hard-purge claim release and maintenance fence changes are audited operational
events. Cross-module consumers receive neutral contracts only.

## 18. Projections

No new general search projection is introduced.

Runtime schema/config projection must include:

- localized labels/placeholders/options;
- authorized group stable key/labels/order;
- field/group ordering;
- active/required/read-only state;
- reference target configuration;
- schema version used for coherent cache invalidation.

The projection groups by authorized source definitions and performs bounded
bulk twin/group loads. No N+1 query per field/version/group.

Ungrouped fields render after groups. Sort rules are deterministic:

1. group `SortOrder`;
2. group stable key ordinal;
3. ungrouped section last;
4. field `SortOrder`;
5. field key ordinal.

## 19. Persistence

### Scope

- `CustomField.IsGloballyAvailable` is required with database default false.
- Add provider-equivalent constraint:
  `TenantId IS NULL OR IsGloballyAvailable = false`.
- Command code assigns it explicitly; default is defense in depth.

### Namespace transaction protocol

1. Normalize and validate entity/key.
2. Begin the established unit-of-work transaction.
3. Load or create the unique namespace. A concurrent create loser reloads after
   the provider's unique error; retry is bounded and idempotent.
4. Compare the numeric `Version` and perform a conditional update that also
   asserts the requested scope predicate.
5. For Tenant scope, insert the unique tenant claim and increment
   `TenantClaimCount`; for hard purge, delete and decrement. Both happen in the
   same transaction.
6. Create/update source and twin rows by the same definition ID.
7. Commit once. A concurrency/serialization failure retries the whole idempotent
   operation within a bounded policy, then returns a stable conflict.

Global predicate: no `GlobalDefinitionId`, no `PlatformDefinitionId`, and
`TenantClaimCount == 0`.

PlatformOnly predicate: no `GlobalDefinitionId` and no
`PlatformDefinitionId`; tenant count is allowed.

Tenant predicate: no `GlobalDefinitionId` and no tenant claim for that tenant.

`TenantClaimCount` is constrained non-negative and reconciled against claim rows
before writes reopen. If reliable provider-neutral constraints cannot assert the
count equality, application reconciliation plus conditional mutation is
mandatory and write reopening is blocked on mismatch.

### Existing indexes

Keep or replace existing uniqueness only after the namespace is enforcing.
Do not rely on nullable-column uniqueness for platform definitions. Index changes
must preserve read performance and downgrade/forward-fix safety.

## 20. Migrations

### Additive provider migrations

Generate new migrations and snapshots for SQL Server, PostgreSQL, and Oracle.
Do not edit the already-published `AddCustomFieldScopeVisibility` migrations.

Scope correction must:

1. preserve every existing null-tenant row's flag exactly;
2. set every non-null-tenant row's flag to false;
3. change the column default to false;
4. add the tenant/flag check constraint;
5. leave no destructive Down path that erases scope intent; rollback uses a
   documented forward fix.

Namespace migration must:

1. add namespace and tenant-claim tables/indexes/constraints without enabling
   enforcement prematurely;
2. provide non-mutating preflight queries/reports;
3. abort backfill/enforcement on duplicates, Global-versus-tenant collisions,
   multiple platform-owned definitions, orphan twins, or count disagreement;
4. backfill only unambiguous rows under the definition-write fence;
5. recheck immediately before enforcement/writes reopen.

### Deployment order

```text
preflight
-> quiesce CustomFields definition writes
-> expand schema
-> backfill/reconcile namespace claims
-> re-run preflight and abort on any conflict
-> deploy code that requires claims and corrected scope
-> run health/invariant verification
-> reopen definition writes
```

Old binaries must not write between backfill and enforcing-code deployment.
Each provider needs generated upgrade-script inspection and the strongest
available smoke execution. Real-provider concurrency evidence uses independent
DbContexts/connections; InMemory or SQLite does not prove this design.

## 21. Backend

Backend implementation includes:

- explicit scope request/response mapping and shared trusted scope resolver;
- field/group/import scope validation;
- corrected domain/configuration defaults and migrations;
- namespace/claim domain, repositories, configuration, transaction service,
  preflight/backfill/reconciliation, and maintenance fence;
- identical-ID twin resolution across versions, publish/discard, type change,
  rollback, history, visibility, schema export/import, jobs, and caches;
- default-deny owner-value access policy pipeline for every value path;
- separate reference-assignment authorization registry and composition guard;
- scope-aware direct/list/export/import/value authorization;
- authorized runtime group and Arabic option metadata;
- stable errors, audit, metrics, health, and cache invalidation;
- permission/feature/quota parity and controller HTTP mapping tests.

Controllers dispatch commands/queries and map Result errors; they do not derive
tenant scope or own invariants.

## 22. Frontend

### Shared authoring architecture

Create a module-owned pure authoring factory for:

- defaults;
- field definitions and conditional visibility;
- validation metadata;
- request normalization;
- capability/mutability rules.

Create a controller hook/view model for permissions, open-state-gated auxiliary
queries, repository mutations, error mapping, and cache invalidation. The
standalone and inline views consume it. Edit mode declares immutable fields
instead of inheriting create assumptions.

The only automatic host difference is the host-owned fixed entity type unless a
mode explicitly documents another immutable field.

### Applicable authoring controls

Both create surfaces expose, when applicable:

- stable key;
- English/Arabic labels and placeholders;
- all 22 value types;
- validator kind/parameter;
- Select/MultiSelect bilingual embedded options and shared Option Set choice;
- EntityReference target type;
- field group;
- required and sort order;
- sensitivity and exportability;
- trusted scope choice/explanation for platform context.

Tenant context displays locked Tenant scope. Global inherited rows are clearly
badged/read-only. Platform context shows PlatformOnly as the safe explicit
choice and Global as an affirmative publication decision.

### Runtime forms

- carry `optionsAr`, group metadata, and schema version;
- select active locale with English fallback;
- keep English embedded-option submission identity;
- group/order deterministically;
- never flash unauthorized groups/options/references;
- clear or block a stale reference assignment after permission loss;
- preserve host form values and unsaved custom-field definition input across
  retryable errors and locale switches.

### Navigation and advanced operations

Add permission-filtered Option Sets navigation consistent with Fields, Groups,
Entity Types, and Value Types. Visibility/type-change/version UI is added only
after its backend routes pass the scope/security matrix. Safe API-only behavior
must be named honestly in docs; absence of UI is never treated as security.

## 23. Flutter

No Custom Fields definition-authoring Flutter surface is in the current
repository scope. This work package does not invent one.

If the Release 1 Coach App consumes custom-field runtime schemas later, it must
use the same authorized versioned contract and offline/security rules. That
integration is a separate consumer work package and cannot be claimed from web
tests.

## 24. Localization/RTL

- English is required for field/group/embedded-option identity labels; Arabic is
  optional and visibly falls back to English.
- Labels, placeholders, option rows, group headings, scope explanations,
  maintenance/errors, import/export results, accessibility text, and support
  guidance have EN/AR parity.
- Arabic text is native UTF-8. Do not introduce escaped or mojibake content.
- Inputs use content direction: stable keys/IDs remain LTR; Arabic prose/options
  use RTL; mixed punctuation/numbers remain readable.
- Locale switching does not lose unsaved authoring edits.
- The authoring preview and runtime form use the same fallback/ordering functions.
- Test Arabic long text, punctuation, numbers, partially translated options,
  blank middle translations, reordering, and normalized duplicate messages.
- Visually verify dialogs, sheets, tables, group headings, option editor,
  reference picker, import report, RichText, File/Image, and host forms in RTL.

## 25. Security

### Tenant/platform matrix

Use the actor/context/scope matrix in Appendix A for every critical operation.
Payload tenant identifiers never authorize. Missing tenant context for a tenant
actor is not promoted to platform context.

### Definition security

- database and application scope invariants;
- trusted scope resolver;
- namespace atomicity;
- source-root filtered descent;
- ownership checks for mutation;
- non-oracular direct-ID/key/conflict errors;
- server permission, feature, quota, and maintenance enforcement.

### Value security

`ICustomFieldValueAccessPolicy` is invoked before returning existence, schema
values, history, export, DSR data, or accepting mutations. Unknown entity types
and missing/duplicate policies deny. Jobs carry explicit scoped principals or
maintenance identities and cannot bypass value authorization.

### Reference security

Picker visibility, label resolution, and assignment are distinct decisions.
Target lookup rechecks current permission/tenant scope and applies masking.
Assignment requires target-module authorization. Tests include Identity own,
foreign tenant, and platform Admin; Media owner mismatch/type; unknown target;
permission revocation; and non-disclosing failure.

### Export/import/security logs

Exports apply field restrictions and owner scope before serialization. Formula
injection protections remain. Reports/logs omit values, secrets, hidden labels,
foreign tenant identifiers, and target existence. Audit includes actor, trusted
context, action, result/error code, definition ID where authorized, and
correlation ID.

Any cross-tenant exposure, auth/permission bypass, unauthorized reference,
owner-value bypass, claim race, or protected-media bypass is P0 and stops
dependent work.

## 26. Compliance

- Sensitivity remains a classification/handling label and is not presented as
  an ACL.
- Field restriction and owner access policy are the actual access controls.
- Values export excludes non-exportable and restricted values and reports safe
  omitted counts/reasons.
- Definition export includes authorized metadata and the exportability flag.
- DSR find/export/anonymize/erase paths apply tenant/owner policy and include
  supported typed values without leaking target names.
- File/Image DSR behavior covers Media references honestly; raw bytes remain
  Media-owned.
- Audit/retention applies to hard-purge claim release and lifecycle changes.
- Youth/athlete sensitive data is purpose-limited, masked, and not automatically
  exposed to guardians or unrelated roles.

## 27. Observability

Metrics/logs/health include, without values:

- scope create/update/delete attempts by outcome;
- scope/context denial counts;
- owner/reference authorization denials by entity type and safe reason;
- namespace claim conflict/retry/exhaustion;
- preflight collision/orphan/count totals;
- definition-write fence state;
- import dry-run/apply/rollback/idempotent replay outcomes;
- schema cache invalidation and stale-version conflicts;
- provider migration/reconciliation status;
- group degradation-to-ungrouped count;
- export omitted counts by safe category.

Health exposes only aggregate safe counts to properly authorized platform
operators. Audit views require exact permissions and provide human-readable
action/outcome/correlation identifiers. Sensitive values, option answers,
reference labels, and file names are never logged.

## 28. Tests

### Backend unit/application

- scope resolver actor/context/request compatibility table;
- illegal state and immutable scope/key/type;
- field/group/import assignment matrices;
- owner-value policy for every operation enum and fail-closed registration;
- reference assignment separate from lookup and fail-closed registration;
- identical-ID twin descent and same-key PlatformOnly/Tenant regression;
- import dry-run/apply/idempotency/rollback;
- namespace transition and bounded retry logic;
- option identity/usage restrictions;
- exportability/restriction/classification semantics;
- stable Result/error codes and controller HTTP mappings.

### Configured DbContext/integration

Seed PlatformOnly, Global, Tenant A, Tenant B, soft-deleted, and corrupt-group
fixtures. Verify list/direct/version/history/visibility/type-change/import/export/
values/jobs/cache behavior with Platform, Tenant A, Tenant B, and denied actors.

### Real provider

For every available supported provider, use independent DbContexts/connections
and real transactions for:

- Global/Global race;
- Global/Tenant race in both orders;
- PlatformOnly/Tenant allowed race;
- PlatformOnly/PlatformOnly conflict;
- same-tenant duplicate conflict;
- retry/serialization failure;
- soft-delete/restore retention and hard-purge release;
- upgrade/backfill/constraint/default scripts.

SQLite/InMemory can supplement behavior but does not prove provider atomicity.

### HTTP/security

- authentication, exact permissions, feature, quota, and maintenance;
- missing/spoofed tenant context;
- drilled SuperAdmin;
- legacy/new/conflicting scope fields;
- direct-ID/history/usage/export non-oracular denial;
- foreign owner and target assignment;
- stale cache/job/export principals;
- file response field restriction and formula safety.

### Frontend

- shared authoring parity for applicable controls and mode differences;
- all 22 types: catalog, conditional authoring, serialization, runtime control,
  formatter, edit round trip where applicable;
- EN/AR runtime labels/options/placeholders/groups and fallback;
- embedded English value preserved under Arabic display;
- group ordering/ungrouped/deleted/inaccessible behavior;
- scope/context/badge/read-only/immutable help;
- permission/feature/quota/maintenance/loading/empty/error/retry/conflict states;
- auxiliary queries only while permitted and open;
- bilingual option external reset, parent echo, arriving value, reorder alignment,
  duplicate/blank errors, mobile stacking;
- reference permission loss and stale selection;
- successful lookup response renders its `displayName`/`secondary` option and
  exits skeleton state under React StrictMode; open/close/reopen, cancellation,
  stale response, retry, and empty-result behavior remain correct;
- File/Image progress/failure/retry and RichText semantics;
- standalone plus at least one real embedded host-form integration.

### Accessibility/RTL

- full keyboard path for authoring, option sets, picker, uploads, RichText;
- non-drag reorder alternative;
- focus trap and restore;
- programmatic labels/descriptions/errors;
- live announcements for status/retry/conflict;
- no color-only state;
- screen-reader smoke in EN and AR;
- correct `lang`/`dir` and mixed LTR IDs.

### Architecture/static

- no presentation-to-service/direct HTTP bypass;
- no cross-module Infrastructure/domain coupling or DbContext/repository access;
- every referencable/owner entity type has exactly one required policy;
- no prohibited key-based twin lookup on lifecycle paths;
- permission/menu/page/locale parity;
- 22 enum/catalog/renderer/formatter/docs semantic parity.

## 29. Backfill/import

### Scope correction

Preserve null-tenant flags. Correct only tenant-owned true flags to false. Report
counts before/after by legal state without exposing tenant data.

### Namespace preflight/backfill

Preflight reports:

- normalized duplicate rows;
- Global-versus-any-tenant collisions;
- Global-versus-PlatformOnly collisions;
- multiple platform-owned definitions;
- duplicate tenant claims;
- source/twin ID mismatches and orphans;
- soft-delete/claim inconsistencies;
- proposed claim counts.

Any unresolved item blocks mutation/backfill enforcement. The tool never chooses
a winner, renames a key, changes a scope, or deletes data.

Backfill runs only under the write fence, is idempotent, uses explicit operation
IDs/correlation, and rechecks after completion.

### Schema import

- target scope is explicit and trusted;
- embedded scope is informational;
- groups follow target compatibility;
- existing rows match only within the target scope/namespace;
- only documented mutable metadata updates;
- immutable key/type/scope conflict unless a separately authorized migration is
  invoked;
- dry-run plan is deterministic and downloadable;
- apply is atomic and idempotent;
- partial/provider failure rolls back and returns safe retry guidance.

### Value import

If current value import exists, it invokes owner-value and reference-assignment
policies per bounded batch, preserves row-level safe errors, and never partially
reports success for rolled-back data. If no value import exists, docs must not
claim it; this must be verified against registered routes before editing prose.

## 30. Rollback/forward-fix

- Do not edit or remove published migrations.
- Scope correction is forward-fixed; a rollback must not restore default true or
  delete the meaning of existing flags.
- Namespace expansion can remain dormant if enforcement cannot safely open. Do
  not drop claim data after partial rollout.
- If preflight/backfill/enforcement fails, keep definition writes fenced, keep
  reads available when safe, restore the prior application only if it cannot
  bypass partially enforced data, and issue a forward fix.
- Import failure rolls back the transaction and publishes no success events.
- Cache/schema-version problems invalidate and reload; never serve a mixed
  definition.
- Hard-purge claim release cannot be automatically undone; it requires impact,
  retention, confirmation, and audit evidence before execution.
- The support playbook names owners, safe diagnostic commands, evidence to
  collect, and escalation for collision, stale client, provider failure, and
  migration abort.

## 31. Acceptance

### Scope/context

- A tenant admin sees own plus inherited Global definitions. Global rows are
  badged and read-only.
- A tenant admin never receives PlatformOnly or another tenant's definition by
  list, direct ID, version, history, usage, export, import match, cache, or job.
- A platform SuperAdmin in platform context must choose PlatformOnly or Global;
  Global includes an affirmative inheritance warning.
- A drilled platform SuperAdmin can create only Tenant scope.
- Direct URL/API mismatch returns a generic localized access/context error.
- Scope is displayed after creation but cannot be changed.

### Authoring/runtime

- Standalone and inline create show the same applicable configuration; the host
  entity is fixed inline.
- EntityReference exposes target type and secure picker behavior; a successful
  paged response renders selectable rows immediately and never remains as blank
  skeletons after the request settles.
- Select/MultiSelect support aligned EN/AR embedded options and shared Option
  Sets.
- All 22 types render, validate, serialize, format, and round-trip according to
  the type matrix.
- Arabic runtime shows translated field/placeholder/option/group labels and
  falls back to English without changing stored values.
- Authored groups become runtime headings with deterministic ordering.

### Lifecycle

- Archive/deactivate/delete/hard-purge presents an impact summary covering
  values, form bindings, imports, dependent visibility rules, submissions, and
  claim behavior.
- Blocked operations state the safe corrective route.
- Existing values remain visible/auditable according to lifecycle policy.
- A retained claim explains why a deleted key remains unavailable.
- Concurrent edits produce reload/compare/retry rather than silent overwrite.

### Import/export/operations

- Dry-run and apply show localized created/updated/skipped/conflicted counts,
  safe row codes, correlation ID, rollback outcome, and retry guidance.
- Reports are downloadable without sensitive data or hidden-resource leaks.
- Export ordering and EN/AR metadata are deterministic; omitted/masked value
  totals and safe reasons are visible.
- During quiescence, writes return a clear maintenance code and safe retry;
  reads remain available when safe.
- Authorized operators can view safe preflight/reconciliation health and follow
  the support playbook.

### Accessibility

- All authoring and runtime controls are keyboard and screen-reader usable in EN
  and AR.
- Reordering has a non-drag action.
- Focus, labels, errors, announcements, language/direction, upload progress, and
  RichText semantics meet the requirements in Section 28.

## 32. Definition of Ready

Implementation is ready only when:

- this work package is reviewed and explicitly approved by the user;
- current outer/backend/frontend status and external commit provenance are
  rechecked;
- exact affected commands/queries/routes/repositories/tests are inventoried in
  the implementation plan;
- provider migration projects and available runtime providers are identified;
- the existing tenant/platform authentication path is proven and not inferred
  from `TenantId == null` alone;
- owner and reference policy registration points are located;
- the definition-write fence mechanism is chosen from current infrastructure;
- collision preflight can run read-only;
- test/build commands and live-process constraints are recorded;
- tasks are small enough for subagent-driven implement/review/re-review loops;
- no unrelated dirty file will be overwritten or committed.

## 33. Definition of Done

Done requires all of the following:

- every in-scope design decision and invariant is implemented;
- no P0/P1 Custom Fields finding remains open;
- safe advanced APIs pass backend security even if an explicitly named UI remains
  deferred;
- all relevant automated tests pass against rebuilt code;
- required real-provider migration/concurrency evidence passes, or the goal is
  not marked complete;
- `scripe build backend` and `scripe build frontend` pass after changes;
- frontend lint/format/type/test and one final Impeccable detector pass are clean
  or have explicitly justified findings;
- strict docs/locales validation passes and semantic facts match code;
- EN/AR/RTL/accessibility runtime evidence is recorded;
- preflight/backfill/rollout/support/forward-fix procedures are executable and
  reviewed;
- Backend, Frontend functional, Frontend docs, and outer guide/report/submodule
  commits are staged clearly without unrelated work;
- the final requirement-by-requirement completion audit maps every requirement to
  authoritative evidence;
- the goal is not declared complete while a mandatory provider/production gate
  is merely assumed.

## 34. Evidence

### Current evidence baseline

| Evidence | Result | What it proves | Limitation |
|---|---|---|---|
| Focused frontend suites | 83 passed | Current catalog/inline/reference/editor behaviors covered by those files | Does not cover runtime Arabic/groups or full state matrix |
| Docs locale test | 7 passed | Current structural locale parity checks | Test currently permits/enforces stale facts |
| CustomFields application tests with `--no-build` | 2,059 passed | Existing compiled application test behavior | Not rebuilt closure evidence; no real HTTP/provider scope matrix |
| Static filter inspection | AND composition confirmed | Intended base+scope predicate shape | E2 only, not behavioral tenant-isolation proof |
| Three provider scope migrations/snapshots | Present | Static provider artifacts exist | Defaults are fail-open; no upgrade smoke yet |

### Required implementation evidence

Append exact command, commit, result, duration, provider, environment, and covered
requirements for:

- focused and full relevant backend tests on rebuilt Release output;
- configured-DbContext and HTTP security matrices;
- real-provider independent-context concurrency tests;
- generated upgrade scripts and migration smoke for SQL Server/PostgreSQL/Oracle;
- backend SCRIPE build;
- focused/module/frontend tests, lint/type/format and frontend SCRIPE build;
- Impeccable detector output and resolved/accepted findings;
- docs locale/strict/coverage/drift/sync validation;
- EN/AR/RTL/keyboard/screen-reader/runtime host-form checks;
- collision preflight/reconciliation/write-fence rehearsal;
- final git status/log and staged commit mapping.

Evidence labels follow repository governance: E1 exists, E2 static/build, E3
automated behavioral, E4 runtime/provider, E5 production. `Verified Complete`
requires at least E3 and the stronger level where this package explicitly
requires it.

## 35. Risks

| Risk | Priority | Containment |
|---|---|---|
| PlatformOnly or foreign definition leaks to tenant | P0 | DB invariant, trusted scope, filtered source root, E3 matrix |
| Unauthorized owner value read/write | P0 | Default-deny owner policy on every path, HTTP negatives |
| Cross-scope reference assignment | P0 | Separate target assignment policy and composition guard |
| Concurrent Global/Tenant collision | P0 | Namespace CAS transaction, real-provider races, fenced rollout |
| Old binary bypass during namespace rollout | P0 | Quiesced expand/backfill/enforce deployment |
| Migration reclassifies existing platform intent | P0 | Preserve every null-row flag; correct tenant rows only |
| Wrong twin selected for same key | P1 | Authorized identical-ID descent and architecture tests |
| Import bypass or partial mutation | P1 | Dry-run, atomic recheck/apply, idempotency/rollback |
| Runtime Arabic/group drift | P1 | Shared contract/projection and end-to-end EN/AR tests |
| Successful EntityReference response discarded by client liveness state | P1 | StrictMode hook/control integration test; lifecycle-safe request cancellation/settlement |
| English option rename corrupts history | P1 | Usage-aware immutability and explicit migration path |
| Cache serves mixed/foreign schema | P1 | Context/versioned keys, invalidation, stale conflict handling |
| Docs tests pass false facts | P1 | Semantic parity derived from enum/catalog/permissions/routes |
| Scope abstraction overgeneralizes create/edit | P2 | Explicit mode capability table and tests |
| Provider unavailable locally | P1 rollout | Owned blocking handoff; never claim provider parity |
| External frontend commit or dirty detail-dialog work contains regression | P2 | Review `743d40c4`, `d30da07d`, and the current dirty diff independently; add missing tests; never amend/overwrite |

## 36. Carryover

### Explicitly deferred next work

1. Canonical definition/value read cutover after scope is intrinsic in the
   canonical model and all consumers stop relying on the legacy source.
2. Destructive removal of legacy dual-write columns/tables only after parity,
   rollback, retention, and provider upgrade evidence.
3. Search projection design and backfill.
4. Stable-ID migration for embedded options, including historical-value mapping.
5. Production collision remediation performed by an authorized operator using
   the preflight report and a separately approved data plan.
6. Provider production rollout steps unavailable from the local workspace.

### Carryover is not closure

Collision detection/reporting, atomic namespace enforcement, safe local rollout
mechanics, authorization fixes, runtime Arabic/groups, shared authoring, support
playbook, and accurate docs are part of this work package and cannot be deferred.

The next major canonical-cutover plan may be identified after this package is
verified, but its implementation must not start as part of Custom Fields
production closure.

## Appendix A â€” Actor, context, scope, and operation matrix

`Allow` still requires the exact permission, feature, quota, owner policy, and
resource state. `Hide` means non-oracular not-found/forbidden behavior.

| Actor/context | Tenant field in context | Foreign tenant field | PlatformOnly | Global |
|---|---|---|---|---|
| Tenant A admin / Tenant A | Read/manage Allow | Hide | Hide | Read Allow, manage deny/read-only |
| Tenant B admin / Tenant B | Own only | Hide | Hide | Read Allow, manage deny/read-only |
| Tenant actor / missing context | Deny context | Hide | Hide | Hide until valid tenant context |
| Platform SuperAdmin / no tenant | Hidden outside explicit drill-in | Hidden | Read/manage Allow | Read/manage Allow |
| Platform SuperAdmin / drilled Tenant A | Read/manage tenant according permission | Hide | Hide | Read inherited, manage deny |
| Actor lacking permission | Hide/deny | Hide | Hide | Hide/deny |

Creation:

| Context | `scope=tenant` | `scope=platform` | `scope=global` |
|---|---|---|---|
| Tenant actor in tenant | Allow | Reject | Reject |
| SuperAdmin in tenant | Allow | Reject | Reject |
| SuperAdmin in platform | Reject | Allow | Allow with publication warning |
| Non-SuperAdmin without tenant | Reject | Reject | Reject |
| Missing/invalid auth/context | Reject | Reject | Reject |

Every operation named in Sections 11-13 and 28 expands this matrix in tests.

## Appendix B â€” Group compatibility matrix

| Field scope | No group | Tenant group same tenant | Global group | Foreign tenant group |
|---|---:|---:|---:|---:|
| Tenant | Allow | Allow | Allow read-only metadata | Reject |
| PlatformOnly | Allow | Reject | Allow | Reject |
| Global | Allow | Reject | Allow | Reject |

Deleted/inaccessible historical group association renders ungrouped, increments a
safe diagnostic, exposes no group label, and gives an authorized administrator a
repair affordance.

## Appendix C â€” Namespace transition matrix

| Current namespace | Request Global | Request PlatformOnly | Request Tenant X |
|---|---:|---:|---:|
| Empty | Allow | Allow | Allow |
| Global | Conflict | Conflict | Conflict |
| PlatformOnly, no tenant claims | Conflict | Conflict | Allow |
| PlatformOnly + tenant claims | Conflict | Conflict | Allow if X absent |
| Tenant claims only | Conflict | Allow | Allow if X absent |

All cells execute through versioned conditional namespace mutation. A stale
version retries the whole idempotent transaction or returns a stable conflict.

## Appendix D â€” Twenty-two-type verification inventory

Each applicable row must prove catalog, authoring condition, request/response
serialization, backend handler validation/storage, runtime editor, formatter,
empty/required behavior, edit round trip, EN/AR/RTL, and export/import behavior.

```text
Text, Number, Boolean, Date, Select, LongText, DateTime, MultiSelect,
Email, Url, Phone, Percent, Rating, Currency, Duration, Time, Color,
EntityReference, UserReference, File, Image, RichText
```

Type-specific proof includes validator ownership for Text; positional bilingual
options for Select/MultiSelect; UTC+IANA for DateTime; amount+currency; minutes
for Duration; canonical formats; secure assignment for references; Media owner
and MIME checks for File/Image; and sanitization/accessibility for RichText.

## Appendix E â€” Planned staged history

Exact commit boundaries may be split further by the implementation plan, but
must remain independently reviewable:

1. **Backend scope/security foundation:** scope API/policy, corrective migrations,
   identical-ID twin descent, authorization contracts/tests.
2. **Backend atomic namespace/runtime contract:** claims/preflight/fence/import,
   group/Arabic runtime projections, provider/concurrency evidence.
3. **Frontend functional closure:** shared authoring controller/schema, runtime
   localization/groups, scope/lifecycle/import states, accessibility and tests.
4. **Frontend docs portal:** EN/AR content, semantic tests, navigation and docs
   validation.
5. **Outer repository:** corrected operator guide, finished evidence/report,
   support/rollout material, and Backend/Frontend submodule pointers.

Do not amend external commits `743d40c4` or `d30da07d`. Preserve the current
`CustomFieldDetailDialog` dirty work and do not include unrelated changes in a
closure commit.

## Appendix F â€” Review and execution gates

1. User approves Design v4 in chat â€” **complete**.
2. This 36-section work package is written and committed â€” **current step**.
3. User reviews/approves this artifact â€” **required before implementation plan**.
4. Write the concrete task plan with file/test/commit boundaries.
5. Execute tasks using subagent-driven implementer -> spec reviewer -> quality
   reviewer loops, with re-review after fixes.
6. Run integration, builds, migrations, docs, runtime, and completion audit.
7. Mark the active goal complete only when every required gate has authoritative
   evidence and no required work remains.
