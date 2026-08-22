# SCRIPE CustomFields Wave 4 — EntityReference: Authorization & Delete-Propagation Ruling

> **Type:** Ruling document. **Supersedes** `SCRIPE_CustomFields_Wave4_EntityReference_Pre_Plan_Analysis.md`
> rulings **R1** (per-result read authorization) and the delete-propagation half of **row 4.5**.
> Every other ruling in that document — R2–R19 — **stands unchanged**.
>
> **Date:** 2026-08-20 · **Verified against:** `SCRIPE-Backend` `7b276d4f`.
>
> **RULING: both prerequisites the earlier document called blocking already exist in this codebase.**
> Wave 4 is not blocked on inventing an authorization architecture, and it is not blocked on inventing
> event propagation. It is blocked on **propagating two existing, live, production patterns to the
> modules that currently skip them**, plus one genuinely new contract (`IEntityLookupProvider`).
>
> That is a materially smaller and better-shaped prerequisite than "invent per-record authorization six
> times, stricter than anything this product enforces". The earlier ruling was not wrong about what it
> checked — it checked the target query handlers and the reader family, and both findings hold. It was
> wrong to conclude from them that no primitive exists, because it did not weigh `IDataScopeService`.

---

## 1. Correction to R1 — the authorization primitive exists, is live, and is already used on read paths

R1 stated: *"A target's read authorization is exactly two things: a coarse `[PermissionRequired]` MVC
filter on its controller, and the ambient EF `TenantId` query filter."* **That is true of PartyKernel
and Hrms. It is false of the product.**

### 1.1 What actually exists

| Component | What it does | Status |
|---|---|---|
| `IDataScopeService` (`Core.Application/Abstractions/IDataScopeService.cs`) | Resolves an **effective scope per permission code** — `own`, `own_tenant`, `hierarchy`, `all_tenants`, `context_tenant` — combining `Permission.DefaultScope`, `RolePermission.ScopeOverride`, **and** ad-hoc per-admin `ScopeGrant` overrides. | **Live**, registered `Core.Infrastructure/DependencyInjection.cs:158` |
| `GetAccessibleTenantIdsAsync(permissionCode, ct)` | Returns the accessible tenant-id set; `null` means all tenants. | **Live** |
| `IScopeGrantResolver` | Per-admin grant overrides, satisfied by Identity at the composition root — Core cannot reference Identity, so the abstraction lives in Core. | **Live** |
| `TenantHierarchyQueryExtensions.WithTenantHierarchy` | Applies the accessible-tenant set **to an `IQueryable`**. | **Live** |

### 1.2 It is already applied on READ paths — the template to copy

`GetAdminsQueryHandler.cs:37-49`:

```csharp
var accessibleTenantIds = await _dataScopeService.GetAccessibleTenantIdsAsync("admins.view", ct);
var result = await _adminRepository.GetPagedAsync(
    request.Page, request.PageSize, request.Search, request.IsActive,
    accessibleTenantIds, systemAdminsOnly: false, ct);
```

Permission-code driven, resolved once, **passed into the repository so it is applied in SQL**. Not a
per-result check, not N+1. The same shape appears in `GetAdminByIdQueryHandler`,
`GetAdminsByTenantIdQueryHandler`, `GetAdminRolesQueryHandler` and — importantly for Wave 4's exit gate
— `ExportAuditLogsQueryHandler`.

### 1.3 So what is the real gap

Three things, all bounded:

1. **`GetPartyPeopleQueryHandler` and `GetStaffMembersQueryHandler` never call the scope service.** The
   earlier ruling's "zero lines of authorization code" finding is correct and stands — but the fix is
   *adopt the existing call*, not *invent a policy*.
2. **No cross-module lookup contract.** `IEntityLookupProvider` has zero occurrences repo-wide. This is
   the one genuinely new piece.
3. **The reader family carries no caller context** (`IAdminReader` et al. resolve by
   `(tenantId, entityId)`). It is the wrong seam for a picker and should not be widened into one — see
   R2, which stands.

---

## 2. Correction to row 4.5 — delete propagation exists, with a transactional outbox

The earlier ruling stated that CustomFields *"subscribes to no delete event from any module today"* and
that §4.5's publish/react contract is unbuilt. **The subscription half is correct. The claim that the
contract must be built is not.**

| Component | What it does |
|---|---|
| Outbox capture in `BaseDbContext` | Events are serialized into the outbox table **inside the same `SaveChanges` transaction as the entity change** — the transactional-outbox guarantee. A delete and its event commit together or not at all. |
| `OutboxProcessorJob` (`Core.Infrastructure/Outbox/OutboxProcessor.cs`) | Polls each registered module database, publishes via `IEventBus`, batches at 50, retries to 5. Works in Single-mode (shared DB) and Multi-mode (per-module DB via `OutboxContextRegistry`). |
| `IEventBus` | Two implementations selected by configuration: `RabbitMqEventBus` (distributed) and `InProcessEventBus` (single process). |
| `IDomainEventPublisher` / `ScripeDomainEventPublisher` | The publish seam, **already consumed by Marketplace command handlers** (four sites). |
| `OutboxCleanupJob` | Retention sweep for processed messages. |

**This is an enterprise-grade at-least-once delivery pipeline and it is in production use.** Orphan
cleanup needs exactly this and nothing more. The gap is that target modules' delete handlers do not
publish, and CustomFields does not subscribe — ordinary implementation work against a proven pattern,
not an architectural decision.

**Consequence for design:** because delivery is at-least-once, the CustomFields-side handler must be
**idempotent**. Deleting an already-deleted reference must be a no-op, not an error.

---

## 3. The ruling — recommended design

**Reuse and extend. Do not introduce a parallel authorization architecture.**

### R1-A — `IEntityLookupProvider`, implemented per module, registered like `IEntityExistenceChecker`

The registration pattern is proven: `IEntityExistenceChecker` has **14 live module implementations**,
each self-registering `AddScoped<IEntityExistenceChecker, XChecker>()`. The lookup provider mirrors it
exactly.

**The target module implements its own provider and applies its OWN scoping inside it.** CustomFields
never authors an authorization rule for an entity it does not own — it asks, and the owner answers.

### R1-B — Scoping is query-level, via the existing service

Each provider resolves `GetAccessibleTenantIdsAsync(<its own permission code>, ct)` and pushes the
result into its repository query, exactly as `GetAdminsQueryHandler` does. **No per-result
authorization, no N+1.** Where a module needs finer scoping than tenant (`own`, `hierarchy`), it uses
`GetEffectiveScopeAsync` and applies it in its own query — again, inside the module that owns the rule.

### R1-C — Deny-by-default at the registry

An entity type with **no registered provider is refused**, not passed through unscoped. This is the
deliberate opposite of `IEntityExistenceRegistry`, which fails open — and that difference must be
stated in the registry's own doc comment, because the two live side by side and the wrong one is easy
to copy.

### R1-D — Ids: opaque on the wire, real `Guid` in storage

Forced rather than preferred. Ids are AES-GCM encrypted with a **fresh random nonce per call**
(`IdEncryptionService.cs:216-223`), so the same record yields different ciphertext on every response —
a ciphertext cannot be stored in a `Guid` column and cannot be compared for equality. Therefore:
decrypt at the trusted application boundary, validate the reference, tenant and authorization, persist
the `Guid`, and re-encrypt on read. This confirms Q-N in the superseded document.

### R1-E — The save-handler carve-out stands (R14 unchanged)

`IValueTypeHandler` is synchronous with no services and no `CancellationToken`. EntityReference's write
path is async I/O plus authorization and cannot be expressed in it. The carve-out belongs in
`SaveEntityCustomFieldValuesCommandHandler`, where `_idEncryption` and `_currentUser` already live —
and this openly breaks Wave 2's "adding a type touches exactly one backend class" exit gate, which must
be stated in the plan rather than discovered mid-wave.

### R4.5-A — Publish on delete via the existing outbox; subscribe idempotently

Target modules' delete handlers publish a delete event through `IDomainEventPublisher`; CustomFields
subscribes and reconciles. Because the outbox is at-least-once, the handler must be idempotent by
construction.

---

## 4. What remains genuinely open

1. **Scope semantics beyond tenant.** `DataScope.Own` means `CreatedBy == CurrentUserId`. Whether a
   picker honours `own` — i.e. whether a user with `own` scope on `party-people` may reference another
   user's party — is a **product decision**, not a technical one. It must be answered before a provider
   is written, because it changes each provider's query.
2. **R4 stands: the two authorization paths already diverge on `PlatformOnly`.** "Reuse the target's
   policy" is ambiguous while a target has two policies. That divergence should be resolved first.
3. **R3 stands: in-process providers strip HTTP-layer controls** the browser-driven path gets free —
   rate limiting and the input-sanitization middleware. Accepted deliberately or mitigated explicitly;
   not ignored.
4. **P-7 stands: there is no authorization test harness.** The API integration tests construct
   controllers directly with a `TestCurrentUser` whose `HasPermission` returns `true` unconditionally,
   so "tested, not asserted" has no subject. This is now the **largest** remaining prerequisite for
   Wave 4's exit gate, having overtaken the two corrected here.

---

## 5. Effect on the programme

Wave 4 moves from **BLOCKED on missing architecture** to **BLOCKED on a bounded prerequisite package**:
adopt an existing scope call in two modules, add one lookup contract with a deny-by-default registry,
publish delete events from target modules, and build the authorization test harness P-7 names.

**P-1 in `SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` should be rewritten
accordingly.** Its current text — *"Building this means inventing per-result authorization six times,
in modules CustomFields does not own, stricter than anything this product enforces on any read path
today"* — overstates the work, because `GetAdminsQueryHandler` and `ExportAuditLogsQueryHandler` are
counter-examples to "anything this product enforces on any read path today".

---

## Closure — 2026-08-22

**This ruling has been implemented.** Recorded here rather than in a new document, because a ruling
that predicted the shape of its own fix should carry the outcome.

Shipped in `SCRIPE-Backend` `ccb5707b`. The ruling's central correction to R1 was right: no
authorization architecture had to be invented. `IDataScopeService` was already live with eighty
consumers, including two query handlers inside CustomFields itself and every list handler in Identity,
and `EntityLookupRegistry` simply never called it. The fix is that call, plus the plumbing to apply
its answer.

### What was built

- `EntityLookupScope` — a value type with two factories, platform-wide and per-tenant-set. A scope
  with no accessible tenants is **unrepresentable**: the factory throws on an empty set, which forces
  the registry to refuse such a caller rather than serve an empty picker that reads as "no results".
  Whether platform rows are visible is **derived** from whether the scope restricts tenants at all,
  never stored, so the two facts cannot disagree.
- `EntityLookupRow` — a provider now returns each row with its owning tenant as a **required
  positional value**, so a new provider cannot compile without deciding it, and every careless answer
  makes the registry drop the row. Carelessness therefore yields an empty picker, never a leak.
- Scope resolution added to the one shared gate sequence, so the paged and single-record paths cannot
  diverge — the property that sequence already existed to hold.

### Scope-to-constraint mapping, and one refusal

`own_tenant`, `hierarchy` and `context_tenant` narrow to their tenant set and exclude platform rows;
`all_tenants` for a platform principal is unrestricted and sees platform rows; `all_tenants` for a
tenant admin with an override is capped to their own hierarchy by the scope service itself.

`own` is **refused**. It means "records I created", and nothing on this seam can express it — no
provider repository accepts a creator predicate, and for the record types a picker points at, a person
or an admin, "the ones I created" is not a coherent product question. The tempting fallback of
treating it as `own_tenant` hands over the entire tenant, which is strictly wider than what was
granted, so it fails closed.

### A second defect this ruling did not name

The ruling correctly identified the missing scope call. It did not identify that the same seam leaked
**platform-owned rows to every tenant**. The ambient filter is `TenantId == null || TenantId ==
CurrentTenantId`, with its own comment recording that null-tenant rows are visible to all as
system-global data. Two of the three shipped referenceable types — `StaffMember` and `PartyPerson` —
have a nullable `TenantId`, so a platform-level person was offered in every tenant's picker.
`User.TenantId` is non-nullable and was unaffected.

The user ruled on 2026-08-22, product-wide: everything is tenant-guarded, platform rows belong to
platform admins, and nobody may assign an admin outside their own tenant.

**That ruling carries a trap worth stating for the next reader.** On *configuration* — field
definitions, option sets, and the vendored ISO reference data — a null tenant means "inherited by
every tenant", and tenants must keep reading those. Only *records* get the exclusion. Applying the
guard in the ambient filter instead of in the lookup seam would have stripped every tenant of its
shared configuration, which is a worse outcome than the leak it fixes.

### Verification

Thirteen guards mutated one at a time; thirteen caught, none survived. Thirty-four tests added, all
denial-direction or tenancy, including that a platform row and a nonexistent row fail identically in
**both code and message** — a different message is as good an existence oracle as a different code.

### Wave 4.2 builds on this

The three remaining providers named in design-spec §8 — `identity.admin`, `organization.team`,
`organization.branch` — are built on this seam rather than beside it. All three have a nullable
`TenantId`, so all three would have carried the same leak had they been added first.

### Still open, and deliberately not fixed here

- `GetAvailableTypes` does not consult scope, so an `own`-scoped caller sees a type listed and is then
  refused on search. It discloses nothing beyond the caller's own permission set, and making it
  scope-aware costs a grant lookup per type per page load.
- `IDataScopeService` has no caching, and resolves a permission lookup plus a grant lookup on every
  call. All eighty of its consumers pay that. A per-request cache belongs in the core.
