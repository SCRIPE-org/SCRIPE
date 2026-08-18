I have verified every load-bearing claim against source. Writing the ruling document.

# SCRIPE CustomFields Wave 4 — Entity Reference — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** Wave 4 rows 4.1–4.7 — `IEntityLookupProvider` contract + registry · providers for the first target set · `EntityReference` + `UserReference` · picker UI on `GenericSelect` · delete behavior + C09 orphan cleanup · inline create as a listbox row · dedicated authorization test suite.
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `bee36309`, `SCRIPE-Frontend` `9d24323b`.
>
> **RULING: Wave 4 must not proceed as specified.** The third consecutive blocked wave, and the eighth consecutive step whose scope did not hold.
>
> **The loud statement first, because every other finding follows from it. The authorization primitive this wave's exit gate depends on does not exist — not in CustomFields, and not in the target modules either.** D6/D7 and §4.5 requirement 1 say `SearchAsync` and `ResolveAsync` must *"re-run the target entity's own read authorization, per result."* **There is nothing to re-run.** A target's read authorization is exactly two things: a coarse `[PermissionRequired("<resource>.view")]` MVC filter on its controller, and the ambient EF `TenantId` query filter. `GetStaffMembersQueryHandler.cs:13-45` contains zero lines of authorization code — its constructor takes `IStaffMemberRepository` and `IMapper` and nothing else. `GetPartyPeopleQueryHandler.cs:13-43` is identical. **Per-result read authorization is not something Wave 4 reuses. It is something Wave 4 would have to invent — six times, correctly, inside modules CustomFields does not own — and it would be stricter than anything this product enforces on any read path today.** That is a prerequisite, not a task.
>
> Wave 3.4 was blocked on two missing security components. Wave 3.5 was blocked on a data model that was never designed. **Wave 4 is blocked on a missing security abstraction *and* a handler contract that structurally cannot express its own write path.** Three consecutive prerequisite walls is a signal about §8's wave ordering, not about these three rows.

---

## 1. Scope check

### 1.1 Row by row

| Row | Work | Verdict |
|---|---|---|
| **4.1** | `IEntityLookupProvider` contract + registry | **Buildable as a shape, blocked as a security component.** The interface can be typed in an hour. Its `SearchAsync`/`ResolveAsync` semantics cannot be written until the per-result authorization question (R1) is answered, because the answer changes the signature. |
| **4.2** | Providers for six named targets | **BLOCKED on target-list failure + six hand-written authorization stacks.** Two of six fail §4.5's own matrix. The other four each require reproducing their module's controller-level gate in-process, and the four disagree on what their own read policy *is*. |
| **4.3** | `EntityReference` + `UserReference`, depth-1 | **BLOCKED — structurally.** `IValueTypeHandler.Validate` is synchronous with no services, no `CancellationToken`, no caller context (`IValueTypeHandler.cs:56`). EntityReference's write path is async I/O plus authorization. It cannot be expressed in this contract. Also needs per-definition config, which the module has declined to build three waves running. |
| **4.4** | Picker UI on `GenericSelect` per §5.3 | **Bigger than it looks — a shared-primitive rebuild, not a wiring task.** `GenericSelect` meets roughly half of §5.3's ten requirements, and the gaps are structural (ARIA focus model, paging, third empty state, tombstones). It also inherits a fix for an already-shipped bug in another module's UI. |
| **4.5** | Delete behavior + C09 orphan cleanup | **BLOCKED on an unbuilt contract.** §4.5 says *"target modules publish a domain/integration event on delete, and CustomFields reacts."* `DeleteStaffMemberCommandHandler.cs:33-54` publishes nothing — it is `_repository.Delete(entity)` then `SaveChangesAsync`. Grep for `IEventBus`/`EntityDeleted`/`OwnerDeleted`/`Purge` across `src/Modules/CustomFields` returns **zero matches**: CustomFields subscribes to no delete event from any module today. `Restrict` additionally inverts the dependency direction §4.5 just established. |
| **4.6** | Inline create as a listbox row, opt-in per provider | **Least-specified row; recommend deferral.** No creatable picker exists anywhere in the frontend. §9 Q4 (rollback) is open *and* may be unanswerable inside CustomFields — see R16. It is separable from the exit gate, which names search, resolve, definition creation and export, not create. |
| **4.7** | Dedicated authorization test suite | **Buildable only after a harness that does not exist is built first.** The API integration tests never exercise the ASP.NET authorization pipeline; they construct controllers directly with a `TestCurrentUser` whose `HasPermission` returns `true` unconditionally. |

**Three of seven rows are outright blocked (4.3, 4.5, and 4.2's target list). One (4.1) is blocked on a decision. Two (4.4, 4.7) are materially larger than their one-line rows. One (4.6) should be split out.**

### 1.2 The exit gate names four paths; one of them does not exist

> *"a user without the target's read permission cannot enumerate a single target record through any path — search, resolve, definition creation, or export. Tested, not asserted."*

| Path | Exists today? |
|---|---|
| search | No — `IEntityLookupProvider` has **zero occurrences** anywhere in `SCRIPE-Backend`, `src/` and `tests/` both. Q1's finding N1 is unchanged at `bee36309`. |
| resolve | No — same. The only by-ids batch in the backend is `IEntityExistenceRegistry.ExistsBatchAsync` (`IEntityExistenceRegistry.cs:31-32`), which returns `IReadOnlySet<Guid>` — existence only, no labels. |
| definition creation | **Exists, and is an open escalation path today** — see R5. |
| **export** | **Does not exist at all.** There is no export code in `src/Modules/CustomFields` (grep for `Export`/`Xlsx`/`Csv` returns only `FieldDefinitionBundleBuilder.cs`, `FieldDefinition.cs` and `FieldSensitivity.cs` — no implementation). `IExportService.cs:9-45` is audit-report specific: every method takes `AuditExportData`. XLSX export is **Wave 6.4** (design spec `:691`). |

**The gate as written is untestable on one of its four axes at Wave 4.** Either the gate drops "export" and Wave 6.4 inherits it, or Wave 4 pulls Wave 6.4's export forward. Say which; do not leave an implementer to discover that a quarter of the exit gate has no subject.

### 1.3 Where Wave 4 starts from

Not from a partial implementation. From nothing, on its central abstraction — and the nearest sibling is unsafe to extend:

- `IEntityLookupProvider` — **NOT FOUND**, repo-wide.
- `IEntityExistenceChecker` — 14 module implementations (`Marketplace`, `Identity`, `Integrations`, `Entitlements`, `Communication`, `Hrms`, `OrganizationCore`, `PartyKernel`, `Plugins`, `ResourceSchedulingBooking`, `Compliance`, `FacilityOperations`, `Media`, `WorkManagement`). A mature, copyable registration pattern — **and it performs no authorization whatsoever.**
- No cross-module "can this caller read this record" abstraction exists in `Core.Application/Abstractions`. The reader family resolves by `(tenantId, entityId)` alone: `IAdminReader.cs:23` is `Task<Result<AdminSummary>> GetByIdAsync(Guid tenantId, Guid adminId, CancellationToken ct = default)`. No caller, no permission code, no `ICurrentUser`, no search/list/paging method. Its doc comment (`:11-20`) describes tenant scoping and enumeration-safety only, never permission.

---

## 2. The authorization rulings — this wave's defining section

### R1 — "Re-run the target's own read authorization, per result" has no referent. Decide what it means before 4.1 types the interface.

The target modules have no per-record read policy to re-run, and the four surviving targets do not even agree on what their *resource-level* policy is:

| Target | Its actual read authorization | Evidence |
|---|---|---|
| `hrms.staff-member` | Controller attribute + ambient tenant filter. Nothing else. | `StaffMembersController.cs:37` `[PermissionRequired("staff-members.view")]`; `GetStaffMembersQueryHandler.cs:19-25` (ctor: repository + mapper only) |
| `party.person` | Controller attribute + ambient tenant filter. Nothing else. | `PartyPeopleController.cs:38`; `GetPartyPeopleQueryHandler.cs:19-25` |
| `identity.admin` | Controller attribute **plus a per-row data scope** | `AdminsController.cs:135`; `GetAdminsQueryHandler.cs:11` (*"returns admins based on user's data scope"*), `:17` injects `IDataScopeService`, `:37` `GetAccessibleTenantIdsAsync` |
| `identity.user` | Controller attribute + ambient filter | `UsersController.cs:54` |

**A provider that merely asserts `<resource>.view` matches `party.person`'s real policy exactly but is *weaker* than `identity.admin`'s.** There is no single rule that is correct for all four.

Three candidate definitions, materially different in cost:

1. **Resource-level `ICurrentUser.HasPermission("<resource>.view")`, once per search.** Matches CustomFields' existing value-read gate exactly (`GetEntityCustomFieldValuesQueryHandler.cs:98`). Cheap, precedented, honest for `party.person` and `hrms.staff-member`. **But it is per-request, not per-result, so it does not literally satisfy D7** — and it is strictly weaker than `identity.admin`'s own endpoint.
2. **Resource permission plus `IDataScopeService` scope filtering** (`own` / `own_tenant` / `hierarchy` / `all_tenants`). Real per-result filtering, and it matches `identity.admin`. **But `IDataScopeService` has zero occurrences in `src/Modules/Hrms` and zero in `src/Modules/PartyKernel`** — adopting it would be new behavior in modules that have never had it, decided by a CustomFields wave on their behalf.
3. **Genuine per-record read policies.** Do not exist anywhere in the product.

**Ruling: this is a decision, not an implementation detail, and it must be made before 4.1 writes the interface — the interface shape differs in each case.** My recommendation is (1) with the wording of D7 corrected to match, plus a per-provider override for targets that already enforce more (i.e. `identity.admin` calls `IDataScopeService` inside its own provider). Pretending (3) is what "re-run" meant, and then shipping (1), is the failure mode to avoid: the exit gate would pass against a test suite written to the weaker rule.

### R2 — `IEntityExistenceRegistry` must NOT be the foundation for the picker. It is existence-only and it fails open.

`IEntityExistenceRegistry.cs:11-33` takes a key, an id, an optional tenant id and a `CancellationToken`. **No caller. No permission. No `ICurrentUser`.** The 14 checkers implement it by calling their own repository:

- `HrmsEntityExistenceChecker.cs:39` — `"hrms.staff-member" => await staffMembers.GetByIdAsync(entityId, ct) is not null`.
- Its class doc (`:6-13`) states the model explicitly: *"the explicit `tenantId` parameter is accepted for interface consistency but the ambient filter already does the real enforcement."*

And the dispatch contract is documented as **fail-open by default**: `IEntityExistenceRegistry.cs:39-41` — *"this returns false (not an error) for an unknown key or a registered key with no checker wired up yet, so a caller can choose to fail open/closed as its own policy."* Returning `false` is safe for an existence gate. For a lookup gate whose whole job is to deny, a silent `false`-for-unwired is the wrong default shape to inherit.

**Concretely: a `ResolveAsync` built on this registry would confirm the existence of any staff-member id in the caller's tenant to a caller holding only `custom-fields.view`.** That is an OWASP API1:2023 oracle over person-shaped data — `CLAUDE.md` §10's named P0 class. **Build `IEntityLookupProvider` as a new contract that takes authorization as a first-class input; do not extend `IEntityExistenceChecker`.**

### R3 — In-process providers strip three HTTP-layer controls that the browser-driven picker gets for free. State this before choosing the design.

`PermissionRequiredAttribute` is an ASP.NET authorization policy evaluated by the MVC pipeline (`PermissionAuthorizationHandler.cs:20-80`). **It never runs for an in-process call.** An `IEntityLookupProvider` resolving `IStaffMemberRepository` bypasses it entirely — exactly as `HrmsEntityExistenceChecker.cs:39` already does today.

Three controls are lost, not one:

1. **The permission filter.** Must be hand-reproduced in every provider. Six times. Correctly.
2. **Field-level security.** `FieldProjectionMiddleware.cs:197-221` derives the restricted-field resource from the URL path segment after the version (`segments[i + 2]`). A picker served from `/api/v1/custom-fields/...` resolves resource `"custom-fields"`, never `"staffmembers"`. **Staff-member field restrictions would not apply to picker labels.**
3. **Rate limiting.** `[EnableRateLimiting("per-user")]` is per-controller: `CustomFieldsController.cs:25`, `CustomFieldValuesController.cs:30`, `StaffMembersController.cs:23`, `PartyPeopleController.cs:24`. A picker on the CustomFields controller **does not consume the target's own budget**, making it a *faster* enumeration surface than the target's own list endpoint.

The alternative — the picker calls the target's own HTTP endpoints from the browser — inherits all three for free. **That is exactly what the one shipped picker in this codebase already does** (R14). §4.5 assumes the in-process design without addressing that it strips three controls the shipped design keeps. That trade must be made deliberately.

### R4 — The two authorization paths already diverge on `PlatformOnly`, and `identity.theme` is the live instance.

`PermissionAuthorizationHandler.cs:69-73` refuses a `PlatformOnly` permission when the caller carries a `tenantId` claim — a deliberate defense-in-depth re-check against stale grants, documented in place. **`CurrentUserService.HasPermission` (`:212`) has no equivalent**: it is a flat `_cachedPermissions.Contains(permission)` against `IAdminPermissionCache`, with no scope enforcement, no target id, no per-record predicate.

`themes.view` is declared `PlatformOnly: true` (`IdentityPermissionProvider.cs:714-724`, the flag at `:723`). So a tenant-scoped admin carrying a stale `themes.view` grant **passes CustomFields' in-handler gate and would be denied on Identity's own `ThemesController`.** And because `LoginTheme` has no `TenantId` at all (`LoginTheme.cs:11` — `AuditableEntity<Guid>`, grep for `TenantId` in that file returns nothing), gate 3 would then confirm the existence of any theme row *globally*.

Pre-existing and low-blast-radius today, because `EntityFieldValue` rows are themselves tenant-filtered. **But it is the exact gate a reference picker would copy.** Fix the divergence, or document that provider authorization must go through a shared helper that carries the `PlatformOnly` re-check.

### R5 — Definition creation is an open escalation path *today*, before EntityReference exists.

§4.5 requirement 3: *"A field definition may only target an entity type the defining admin can currently read. Otherwise definition-creation itself becomes the escalation path."*

**Not implemented.** `CreateCustomFieldCommandHandler` performs exactly three gates:
- `:69` — `_entityTypes.IsRegistered(request.EntityTypeKey)` (membership only)
- `:92` — `_registry.TryGet(request.ValueType, ...)` (value type is handled)
- `:105` — `request.IsGlobal && !_currentUser.IsSuperAdmin`

There is **no `entityType.PermissionResource` check anywhere in the handler.** The route gate is `custom-fields.create` alone (`CustomFieldsController.cs:89-90`, class-level `[AdminOnly]` at `:24`).

**Any holder of `custom-fields.create` can define a field against any registered entity type, including ones they cannot read.** Today the consequence is bounded — the *values* endpoints re-gate on the owner resource (`GetEntityCustomFieldValuesQueryHandler.cs:98`). The moment that key becomes a reference **target**, definition creation is itself an enumeration lever, and the exit gate names it as one of the four paths that must be closed. **This gap is already the right shape; Wave 4 does not create it, it weaponizes it.**

### R6 — The entity-types endpoint is an unfiltered registry dump.

`GetEntityTypesQueryHandler.cs:14` injects only `IEntityTypeRegistry`. `:25-32` is `_registry.GetAll().Select(...)` — no `ICurrentUser`, no permission filter, no entitlement filter, no tenant filter. Behind `custom-fields.view` alone (`CustomFieldsController.cs:38-39`).

This leaks the full cross-module entity-type inventory — keys, owning modules, display names, screen wiring — to any admin holding one permission. **Metadata, not records, so it is not itself the BOLA the exit gate names.** But §4.6 requires *"filtered server-side, never client-side"*, and §4.5 requires entitlement-gated targets. **This handler is where Wave 4's `RequiredFeature`/`RequiredPermission` filter must land.** Shipping the picker over an unfiltered catalog lets a tenant without HRMS learn that `hrms.staff-member` is targetable.

### R7 — Entitlement gating would make the picker stricter than the target's own endpoints. That is a decision, not a copy.

§4.5 requirement 4 and S-14 want `RequiredFeature` on the provider. HRMS gates **writes** on `Hrms.Enabled` via `IRequireFeature` — 7 command files carry it (`StaffMemberCommands.cs`, `StaffCompetencyCommands.cs`, `StaffAvailabilityCommands.cs`, `StaffAssignmentCommands.cs`, `QualificationCommands.cs`, `EmploymentRecordCommands.cs`, `CertificationCommands.cs`). **Zero HRMS query files implement `IRequireFeature`.**

So: enforce the feature and the picker is stricter than HRMS's own read endpoints; do not enforce it and an unentitled tenant can enumerate staff, contradicting S-14. **There is no "copy the existing behavior" option here.** Pick one and record it.

### R8 — "Tested, not asserted" has no harness. Building one is a prerequisite step, not part of 4.7.

- `TestWebApplicationFactory.cs` does **no auth wiring at all** — grep for `Authentication`/`Authorization`/`Jwt`/`Permission` returns nothing. It swaps DbContexts onto Testcontainers Postgres and stops there.
- The CustomFields API integration tests construct controllers directly with a hand-written double: `CurrencyDurationTimeColorIntegrationTests.cs:675` `private sealed class TestCurrentUser(...) : ICurrentUser`, with `IsSuperAdmin => true` at `:681` and **`public bool HasPermission(string permission) => true;` at `:694`.**
- Real forbidden-path coverage exists, but only at unit level against a mocked `ICurrentUser`: `GetEntityCustomFieldValuesQueryHandlerTests.cs:96` `Handle_ShouldReturnForbidden_WhenCallerLacksOwnerResourcePermission` and `:240` `Handle_ShouldReturnForbidden_WithoutCheckingExistence_WhenPermissionDeniedEvenWithOwnerId`; twin at `GetBulkEntityCustomFieldValuesQueryHandlerTests.cs:98`.

**A unit test with a mocked boolean cannot prove "cannot enumerate through any path."** It proves the one branch it exercises. An authenticated, permission-varying integration harness has to exist first. That harness benefits the whole repository and appears nowhere in Wave 4's seven rows.

---

## 3. Storage rulings

### R9 — EntityReference needs two new columns on two tables across three providers, and the first `Guid` in the value tables.

`ValueColumns.cs:12-14` forecast this by name: the bundled shape exists because *"at least 3 later waves each add another (Wave 3.2's Phone region code and Currency currency code, Wave 3.4's File/Image media reference, **Wave 4's EntityReference target pair**)."* The word "pair" is correct. §4.5's storage block (design spec `:353-357`) is `ValueGuid Guid?` plus `TargetEntityTypeKey string?`.

**None of the eight existing columns can carry the target id.** `ValueColumnWriter` (`ValueColumns.cs:48-56`) is `Action<string?>`, `Action<decimal?>`, `Action<bool?>`, `Action<DateTime?>`, `Action<DateOnly?>`, `Action<string?>`, `Action<string?>`, `Action<string?>`. `ValueColumnReader` (`:69-77`) mirrors it. `EntityFieldValue.cs:40-73` confirms the same eight CLR types on the entity, plus `ValueOptionId` at `:76` (an **in-module** FK to `FieldOption`, legal because same DbContext). **`ValueGuid` would be the first `Guid`-typed member of the writer/reader bundle.**

Both tables are required, because the read cutover is flag-gated and off by default (`GetEntityCustomFieldValuesQueryHandler.cs:160`, `useCutover = _cutoverOptions.Value.Enabled ...`), leaving `CustomFieldValue` the live read source.

**Precedent, exactly one wave old and half the size:** `Migrations/PostgreSql/20260818200141_AddCurrencyValueTypeColumn.cs:13-25` adds one column to `entity_field_values` and `custom_field_values`, with twins at `Migrations/Oracle/20260818200128_AddCurrencyValueTypeColumn.cs` and `Migrations/SqlServer/20260818200114_AddCurrencyValueTypeColumn.cs`. Wave 4 is that, doubled.

**Widening blast radius is mechanical but wide, by design.** 19 test files reference `ValueColumnWriter`/`ValueColumnReader` (the whole `tests/CustomFields.Application.Tests/ValueTypes/` folder) and every positional construction needs a 9th and 10th argument. That is the contract working: `ValueColumns.cs:20-24` requires every property to be a required positional parameter *"so a call site that omits a column fails to COMPILE instead of silently leaving that column unhandled."* Production sites are only six (`SaveEntityCustomFieldValuesCommandHandler.cs:276`, `:305`; `GetEntityCustomFieldValuesQueryHandler.cs` and `GetBulkEntityCustomFieldValuesQueryHandler.cs` Project sites).

### R10 — Two downstream sites do NOT fail to compile, and both are already stale. Fix reconciliation as a prerequisite.

- **Reconciliation.** `ReconcileEntityFieldValuesQueryHandler.cs:292-298` — `scalarsMatch` compares seven columns, ending at `source.ValueLongText == target.ValueLongText`. **Grep for `ValueCurrencyCode` in that file returns zero hits.** Wave 3.3's column was never added. The file's own doc comment at `:46-49` already records this class of miss as "Gap A" — *"`scalarsMatch` only ever compared the original four columns"* — and it has now recurred. **This is a live dual-write drift blind spot today, independent of Wave 4.** Wave 4 would extend it by two more columns.
- **Backfill.** `BackfillEntityFieldValuesCommandHandler.cs:285-288` copies `ValueText`, `ValueNumber`, `ValueBoolean`, `ValueDate` — **the original four only.**

**Ruling: fix reconciliation's `ValueCurrencyCode` gap before Wave 4 adds two columns to the same comparison.** It is a small, isolated fix, and it is dishonest to widen a comparison that is already under-reporting.

### R11 — `TargetEntityTypeKey` on the value row is right, and the codebase already has the correct precedent — but not the one Q1 named.

Two shapes exist in this repo, and they are not equivalent:

**Discriminated (correct, copy this):**
- `WorkItem.cs:34` `OwnerEntityTypeKey` + `:37` `OwnerEntityId`, doc at `:29-36`: *"validated against IEntityTypeRegistry"*, *"no cross-module FK"*.
- `AnalyticsEvent.cs:43` `SubjectEntityTypeKey` + `:46` `SubjectEntityId`.
- CustomFields' own host-side pair: `EntityFieldValue.cs:26` `EntityTypeKey` + `:29` `OwnerEntityId`.

**Undiscriminated (the weakness Q1's N2 named):**
- `StaffMember.cs:21` — a bare `Guid? IdentityUserId`, doc at `:14-20`: *"Optional stable link to an Identity **Admin or User** aggregate"*, with the kind never persisted.
- `Party.cs:16-17` — `LinkedAdminId` and `LinkedUserId`, two columns for two known types, which does not generalise to N targets.

**The write-validation precedent is `CreateWorkItemCommandHandler.cs:94` (registry check → `Error.Validation(InvalidFormat)`) then `:106` (`_entityExistence.ExistsAsync(key, id, _currentUser.EffectiveTenantId, ct)` → `Error.NotFound`) — fail-closed, distinct error per gate.** Note what it does *not* have: any authorization gate. It is a tenant-scoped existence check, nothing more. Copy its shape; do not copy its sufficiency.

**On denormalisation:** storing `TargetEntityTypeKey` on the value row when the definition also carries it creates two sources for one fact. That is acceptable — it makes the pair self-describing and survivable across a definition retype, which is the WorkItem/AnalyticsEvent shape — **but state the tie-break rule.** My recommendation: the **value row's** key is authoritative for resolution (it describes what was actually stored); the **definition's** key is authoritative for what may be stored next. Write that down rather than leaving it to whichever code path runs first.

### R12 — `UserReference` is a constrained `EntityReference`, needs no separate storage, and must pin one key per field.

The spec is explicit (design spec `:257-261`): `UserReference` is *"a constrained `EntityReference` targeting `identity.user` / `identity.admin`."* §4.5's storage block is stated once, for `EntityReference`, with no `UserReference` variant. **No separate columns.**

**But the moment a single field's target domain admits both keys, `UserReference` reproduces `StaffMember.IdentityUserId`'s exact defect.** Resolution degenerates to try-Admin-then-fall-back-to-User — which is a live, running pattern in this codebase (`CreateWorkItemCommandHandler.cs:124` does precisely that for `AssignedToId`, and its comment at `:115-122` cites HRMS and PartyKernel as precedent). The frontend already re-derives the kind at search time and then throws it away: `StaffMemberService.ts:111`/`:121` tag results `kind: "admin"` / `kind: "user"`, and the viewmodel maps to `{value, label}` only.

**Ruling: the persisted `TargetEntityTypeKey` is authoritative, not a hint, and a `UserReference` field's config pins exactly one key.** If the product genuinely needs "either kind," that is a two-key domain with the key persisted per value — never a bare `Guid` resolved by fallback.

### R13 — EntityReference forces the config decision that Waves 3.1, 3.2 and 3.3 each declined. There is no knob-less version of this type.

§4.5 requires three definition-side values — `targetEntityTypeKey`, `deleteBehavior`, optional `filterScope` — and **at least `targetEntityTypeKey` is load-bearing for security**: §4.5 requirement 3 says a definition may only target an entity type the defining admin can read, which is unenforceable if the definition does not record its target. `CreateCustomFieldRequest.cs` has no target field of any kind.

The two available homes, and there is no third:

| Option | Cost |
|---|---|
| **Activate `FieldVersion.ConfigJson`** | Reverses D1 and revives deferred Step 2.3b. The column is provisioned-but-inert: `FieldVersion.cs:47` declares it, `FieldDefinitionBundleBuilder.cs:89` is the **sole write site** (`ConfigJson = null,` unconditionally), and there are **zero reads** anywhere in `src/`. Wave 3.1's R11 recorded 2.3b as *"deferred with no owner"*; Wave 3.3's R2 declined it again. Design spec `:657` says 2.3b was deferred *"until Wave 3 introduces a type with a genuine config need"* — **EntityReference is that type, so Wave 4 pulls 2.3b forward as a prerequisite either way.** |
| **New nullable `CustomField` columns** (Step 2.5's `ValidatorKind` precedent) | Makes these the module's **second and third unmirrored `CustomField` columns.** `CustomField.cs:42-53` states the debt in its own doc: *"Deliberately NOT mirrored onto FieldDefinition/FieldVersion... This is the module's first unmirrored CustomField column pair; it must be carried forward explicitly if/when Step 1.5 Part B drops these columns."* Wave 3.1's R11 warned that adding more compounds it — and the dual-write is still live with no config column on the legacy table, so a per-definition target key cannot be dual-written at all. |

**Recommendation: activate `ConfigJson` for real, as its own step, before 4.3.** The `ValidatorKind` route was correct for one narrow knob; it is the wrong answer for three, and the Step 1.5 Part B carry-forward risk ("the entire validator feature silently disappears the day that cutover ships") should not be tripled. But this is a D1 reversal and must be recorded as one, not slipped in.

### R14 — `IValueTypeHandler` cannot express EntityReference's write path. This is the largest structural finding after R1.

`IValueTypeHandler.cs:56`:

```csharp
Result<object?> Validate(object? scalar, CustomField definition);
```

**Synchronous. No `CancellationToken`. No services. No tenant or caller context.** EntityReference's write validation is inherently async I/O — prove the target exists *and* re-run its read authorization (§4.5 requirement 1). It cannot be written inside this contract.

There is also a wire-format problem underneath it. Ids cross this API AES-GCM encrypted with a **fresh random nonce per call** (`IdEncryptionService.cs:216-219` — *"Each encryption generates a random nonce for semantic security"*; `RandomNumberGenerator.Fill(nonce)` at `:223`), so the same record yields a different ciphertext every response. A ciphertext cannot be stored in a `Guid` column, cannot be compared for equality, and **the handler cannot decrypt one** — `SaveEntityCustomFieldValuesCommandHandler.cs:90` decrypts the *owner* id via `_idEncryption.TryDecrypt`, but `IValueTypeHandler` receives no such service.

Three ways out, all costly:

- **(a) Make `Validate` async** — touches all 17 handlers plus 19 test files.
- **(b) Carve EntityReference out handler-externally**, in `SaveEntityCustomFieldValuesCommandHandler` alongside Select/MultiSelect. **Precedented:** `:308-320` states *"Select's ValueOptionId resolution and MultiSelect's child-row resolution are intentionally NOT part of `IValueTypeHandler.Write` (R9.2)"*, and `IValueTypeHandler.cs:66-68` repeats it.
- **(c) A reference pre-pass** before the definition loop.

**Whichever is chosen, Wave 2's exit gate stops being true for this type** — design spec `:660`, *"adding a type touches exactly one backend class... one registration."* **Say that openly in the plan rather than discovering it mid-wave.** My recommendation is (b): it is the established escape hatch, it keeps 16 handlers untouched, and it puts the async authorization call where `_idEncryption` and `_currentUser` already live.

---

## 4. The corrected worked example

### 4.1 What Q1 settled, and what it left unapplied

`SCRIPE_CustomFields_Wave4_Q1_HRMS_Admin_StaffMember_Finding.md` closed §9 Q1: HRMS already owns Admin↔StaffMember via `StaffMember.IdentityUserId` (`StaffMember.cs:21`), validated on write, schema-hardened, UI-surfaced, and architecturally sanctioned. **An `EntityReference` for that pair would be a second, independently-writable source of truth for a fact HRMS already validates.**

**Wave 4's premise survives. Its illustrative pair does not.** And the correction has **not been applied to the spec text**: §4.5's allowed source→target matrix still ends with *"Your specific example — link an Admin to a Staff Member from the Admin create form — is legitimate under all of these: `identity.admin` → `hrms.staff-member`"* (`:437`), and the entire inline-create discussion (`:441-457`) is built around *"a Staff Member has HRMS onboarding fields — start date, probation, documents — that don't fit a listbox row."* **Any Wave 4 step transcribing those passages as written reintroduces the defect Q1 ruled out.**

### 4.2 Which of the six targets actually survive

| Target | Registered | Tenant-scoped | `hasFrontendScreen` | `.view` permission enforced | Verdict |
|---|---|---|---|---|---|
| `hrms.staff-member` | `CoreEntityTypeCatalog.cs:44` | `StaffMember.cs:12` | **true** (default) | `StaffMembersController.cs:37` | **PASSES** |
| `party.person` | `CoreEntityTypeCatalog.cs:36` | `PartyPerson.cs:11` | **true** (default) | `PartyPeopleController.cs:38` | **PASSES — but see 4.4** |
| `identity.user` | `IdentityEntityTypeCatalog.cs:9` | ambient | **true** (default) | `UsersController.cs:54` | **PASSES** |
| `identity.admin` | `IdentityEntityTypeCatalog.cs:21` | ambient (nullable for super admins) | **true** (default) | `AdminsController.cs:135` | **PASSES** |
| `organization.branch` | `CoreEntityTypeCatalog.cs:29` | `Branch.cs` | **FALSE** | `BranchesController.cs:38` | **FAILS §4.5's own matrix** |
| `organization.team` | `CoreEntityTypeCatalog.cs:32` | `Team.cs` | **FALSE** | `TeamsController.cs:38` | **FAILS §4.5's own matrix** |

§4.5's first matrix rule is *"Target must be a registered entity type with `hasFrontendScreen: true`."* **Two of six named targets are disqualified by the spec's own gate.** And this is not registry drift that a flag flip fixes: `CoreEntityTypeCatalog.cs:22-26` says *"`hasFrontendScreen: false` — **OrganizationCore has no frontend module at all yet**"*, and `ls src/modules/` on the frontend confirms it — `admin, analytics, billing, custom-fields, hrms, marketplace, media, party-kernel, plugins, shared, venue, work-management`. **No organization module.**

**Correcting the spec's own drift evidence while we are here:** §4.5 and §5.5 both cite `entitlements.tenant-plan-promotion` as the type that *"claims a screen it does not have."* That is **stale** — `EntitlementsEntityTypeCatalog.cs:27` now registers it with `hasFrontendScreen: false`. The general conclusion ("provider registration is the real gate") may still be right, but it now rests on the absence of a CI check rather than on the cited instance. **That absence is confirmed: grep for `HasFrontendScreen` across `tests/` returns zero assertions.**

### 4.3 The recommended replacement pair

Q1 named the legitimate source shapes: *"sources that do not already own an identity link — a Booking, a WorkItem, a Course."* None of those is currently a Wave 4.2 target, and Wave 4.2's list contains no such source at all. So the pair has to be constructed from what exists.

**Ruling: use `work-management.work-item` → `hrms.staff-member` as the illustrative pair.**

Why it is the right choice:

- **The source is real and already discriminated.** `WorkItem.cs:34-37` already stores `(OwnerEntityTypeKey, OwnerEntityId)` — the exact D6 soft pair — validated against `IEntityTypeRegistry` with an existence check (`CreateWorkItemCommandHandler.cs:94`, `:106`). The illustration then teaches the shape the codebase already blesses.
- **It does not duplicate an existing relationship.** WorkManagement owns no staff link. `WorkItem.AssignedToId` (`:40`) points at an Identity actor, not a StaffMember — different fact.
- **The frontend module exists** (`src/modules/work-management`), so the picker has somewhere to render.
- **It exercises the hard parts honestly**: cross-module, entitlement-gated target (`Hrms.Enabled`), a target with a real `.view` permission, and a genuine "which staff member is this task about" business need that a listbox row can express.

**Second choice if a person-shaped target is required for the youth-data control to be demonstrated: `work-management.work-item` → `party.person`** — but only with 4.4's dedicated projection in place (see 4.4 below), never over the existing list DTO.

**Do not use `identity.user` or `identity.admin` as the illustrative *target*** — that re-opens Q1's N2 undiscriminated-kind question inside the example itself.

### 4.4 The P0 that the obvious choice would create

`party.person` is in Wave 4.2's first target set, is person-shaped, and **its only existing list DTO already returns youth data**: `PartyPersonListResponse.cs:6-12` is `(string Id, string FirstName, string LastName, DateTime? DateOfBirth, bool IsMinor)`, backed by `PartyPerson.cs:19-20`.

**The one shipped picker in this codebase reuses target list endpoints verbatim** (`StaffMemberService.ts:96-103` calls `/v1/Admins` and `/v1/Users` with `{search, page: 1, pageSize: 10}`). If 4.2 follows that precedent for `party.person`, **the picker hands `DateOfBirth` and `IsMinor` to every consumer on day one.** S-14 and S-7 both.

**Ruling: `EntityRef` is projected by the provider from the minimum fields, never from a reuse of the target's list DTO.** `EntityRef(Id, Label, Secondary, AvatarUrl, State)` is deliberately flat for this reason. Write that as an acceptance criterion on 4.2, not as guidance.

### 4.5 Every spec passage that needs restating

| Passage | Line(s) | What is wrong | Restate as |
|---|---|---|---|
| §4.5 allowed source→target matrix, closing example | `:437` | *"link an Admin to a Staff Member from the Admin create form… `identity.admin` → `hrms.staff-member`"* — the pair Q1 ruled out | `work-management.work-item` → `hrms.staff-member` |
| §4.5 matrix rule 1 | `:429-431` | Cites `entitlements.tenant-plan-promotion` as live drift; it is now `hasFrontendScreen: false` | Keep the conclusion, replace the evidence with "no CI check asserts this flag — zero assertions in `tests/`" |
| §4.5 inline-create rationale | `:443-451` | Built entirely on *"a Staff Member has HRMS onboarding fields… that don't fit a listbox row"* — same dead pair | Rewrite around a target whose minimal-create is honest (e.g. a WorkItem tag/category) or drop the worked example with 4.6 |
| §4.5 requirement 1 | `:414-416` | *"re-run the target entity's own read authorization, per result"* — no referent exists | Restate per R1's chosen definition, explicitly |
| §4.5 storage block | `:353-357` | Correct as written; but silent on the definition-vs-value tie-break | Add R11's authority rule |
| §4.5 delete behavior | `:452-457` region | *"target modules publish a domain/integration event on delete"* — none do | Restate as a prerequisite contract with named owners, or drop `SetNull`/`Restrict` from Wave 4 |
| §4.6 / §5.5 registry-drift claim | `:479-481`, `:565` | Same stale `tenant-plan-promotion` citation | Same correction |
| §8 Wave 4 target list | `:677` | Includes `organization.team`, `organization.branch` | Four targets, or state the flag exception explicitly |
| §8 Wave 4 exit gate | `:679` | Names "export", which does not exist | Three paths at Wave 4; export moves to 6.4's gate |
| §9 Q5 | `:701` | Correct, but enforced only by prose comments | Add "enforce structurally in the provider registry" |

---

## 5. UI/UX

### R15 — `GenericSelect` meets roughly half of §5.3, and the gaps are structural, not cosmetic.

§5.3's cited lines still resolve at `9d24323b`: `searchType: "server"` and `onServerSearch` (`generic-select.tsx:42-43`), `debounceMs` (`:45`), `allowClear` (`:148`), `loading` (`:149`), reachable declaratively via `FieldConfig.type: "server-select"` (`generic-form.tsx:117`, implemented branch at `:680-721`). The spec calls it *"the right foundation"* and that is defensible. What it does not say is how much is missing.

| §5.3 requirement | Status |
|---|---|
| APG combobox with `aria-activedescendant`, DOM focus staying on the combobox | **NO — wrong focus model.** The trigger is a `role="combobox"` `<div>`; the search input lives **inside** the popover as a cmdk `CommandInput` (`select-panel.tsx:142` `<Command>`, `:157` `<CommandInput>`, `:172` `<CommandList>`). DOM focus physically moves into the popup on open. This is the same focus-model split D8 forbids for dialogs. |
| Full APG keyboard contract (Tab / Down / Escape / Enter / Alt+Down / Alt+Up) | Partial — Alt+Down/Alt+Up not present |
| ~200 ms debounce, >300 ms harmful | **NO — 300 ms in three places.** `generic-select.tsx:138` (`debounceMs = 300`), plus explicit `debounceMs: 300` at `StaffMemberListView.tsx:98` and `:146` |
| Three empty states (query-too-short, no-results, not-yet-typed) | **NO — two.** `select-panel.tsx:100-106` branches on `hasQuery` alone: `SearchX` + `noResultsText` vs `Inbox` + `emptyText`. No query-too-short state. |
| GDS-shaped API (`minLength`, `source`, `autoselect`, `confirmOnBlur`, `displayMenu`) | **NO** — none present |
| Tombstone rendering, Atlassian's three states | **NO** — no tombstone concept |
| Paging | **NO.** The contract is `onServerSearch?: (query: string) => Promise<GenericSelectOption[]>` (`generic-select.tsx:43`, `use-select-options.ts:23`) — no page, no size, no total. §4.5's `PagedResult<EntityRef>` cannot reach the UI without widening a shared core signature. |
| Error / retry / empty affordances | **Props exist, declarative path drops them.** `generic-select.tsx:77-80` declares `error?: string \| null`, `onRetry?`, `emptyText?`, wired at `:321-324`. **`generic-form.tsx:680-721` passes none of them**, and `FieldConfig` declares none (it carries `onServerSearch` at `:155` and `debounceMs` at `:157`, nothing more). |
| `EntityRef`'s `Secondary` / `AvatarUrl` / `State` | **Flattened away.** `generic-form.tsx:704-708`: `const results = await field.onServerSearch!(query); return results.map((r) => ({ value: r.value, label: r.label }));` — description, icon and disabled are discarded even though `GenericSelectOption` supports them. |

**The ARIA fix is a shared-primitive rebuild.** `GenericSelect` is the single select used across roughly forty call sites, and `select-panel.tsx`'s own focus plumbing carries a documented history of breaking keyboard operation across all of them when changed. **A high-blast-radius core change is hiding inside a one-line wave row.**

### R16 — 4.4 inherits a bug fix in another module's UI. Budget for it.

Depth-1 resolution is not additive polish. The shipped StaffMember picker is **already broken** for want of it:

1. Ids rotate — AES-GCM with a fresh nonce per call (`IdEncryptionService.cs:216-223`), so the same record's ciphertext differs on every response.
2. The edit form seeds the picker with the row's ciphertext (`StaffMemberListView.tsx` `editInitialValues` passes `item.identityUserId`).
3. `use-select-options.ts:171-176` misses in `allOptionsMap` — a fresh ciphertext can never equal one from another response — and falls back to `({ value: val, label: val })`, **rendering the raw ciphertext as the visible label.**
4. The preload that would repair it is neutered: `use-select-options.ts:220-223` calls `runServerSearch("")`, and `StaffMemberService.ts:89` short-circuits with `if (!query || query.trim().length < 2) return [];`.

`ResolveAsync` is the mechanism that fixes this. **4.4 therefore carries a defect repair in HRMS's UI, not just a new control.**

### R17 — Inline create (D8) has no primitive here, and the only "create an option" surface in the codebase is the exact thing D8 forbids.

Grep across `src/core/` and `src/modules/` for `createOption|allowCreate|creatable|onCreate|"Create new"` returns only the onboarding-questions CRUD chain, whose surface is **`OptionsEditorDialog.tsx` — a dialog.** That is the same file §5.2 cites as the option-editor precedent, and D8 rules out its shape for a picker verbatim, quoting APG: *"dialogs do not support `aria-activedescendant` so DOM focus moves into the dialog from the combobox."*

Structurally the listbox could host a create row — `select-panel.tsx:172` renders an arbitrary node into `CommandList`, and `select-option-row.tsx` is a thin `CommandItem` wrapper. **But the no-results branch is a terminal `EmptyState` with no children slot** (`select-panel.tsx:100-106`), and that is exactly where §4.5 places the create row (*"positioned in the no-results state"*).

### R18 — The label trap is already solved in this component. Verify, do not re-solve. And the Slider gap is already fixed.

Two traps the controller flagged, both checked:

- **`<Label htmlFor>` is inert against a `div role="combobox"` — and `GenericSelect` already knows it.** `generic-select.tsx:82-98` is an eighteen-line doc comment on `aria-label` stating it precisely: *"that element is a `<div>`, not a labelable HTML element… a sibling `<label htmlFor>` pointing at its `id` computes NO accessible name for it (HTML restricts `for` association to the labelable-element set; per ARIA, `role="combobox"` is Name From: author, not Name From: contents)."* It records that Wave 2 Step 2.2's finding T1 traced 5 of 8 custom-field consumer sites relying on the broken pattern. **`generic-form.tsx:682` already passes `aria-label={field.label ?? field.name}` on the server-select branch.** So the trap is pre-solved *on this path* — but any Wave 4 control that bypasses `GenericForm` must pass `aria-label` or `aria-labelledby` itself, and `:67`'s `id` doc comment (*"Lands on the `role="combobox"` element so `<Label htmlFor>` binds to it"*) is misleading if read alone.
- **The Slider `aria-label` gap Wave 3.2 found is fixed** (`core/ui/slider.tsx`, recorded in Wave 3.3's trap 5). **Do not re-fix it.**

### R19 — The error channel is the §4.5 requirement 2 failure, and it is already shipped.

§4.5 requirement 2 demands an explicit, localized *"you don't have access to this list"* — *"not an empty picker and not a 403 with no explanation."*

**The shipped picker does exactly the forbidden thing.** `StaffMemberService.ts:84` says so in its own doc: *"Either call can 403 for a caller without `admins.view`/`users.view` — that branch degrades to an empty list rather than failing the whole search."* `:96` is `Promise.allSettled`; `:106-123` map only `fulfilled` results and yield `[]` otherwise. **A permission failure and an empty directory are indistinguishable.**

And the spec's claim that *"today `useCustomFieldsFormFields` captures the error and no consumer renders it"* is **still true.** The hook declares `error: Error \| null` (`customFieldsExtension.tsx:191`), sets it (`:203`, `:218`), returns it (`:228`), and its own comment at `:201-202` says *"surfacing it in the UI is a follow-up, but it is no longer swallowed."* `generic-crud-view.tsx` reads `.fieldConfigs` (`:601`, `:654`, `:661`) and `.refetch()` (`:1131`, `:1164`, `:1205`, `:1225`) — **and never `.error`.**

**So the localized denial message needs new plumbing through three layers**: `FieldConfig` gains `error`/`onRetry`/`emptyText`, `generic-form.tsx:680-721` forwards them, and the consumer renders the hook's error. None of that is in a Wave 4 row today.

---

## 6. Open questions, each with a recommendation

| # | Question | Recommendation |
|---|---|---|
| **Q-A** | What does "re-run the target's own read authorization, per result" mean, given no target has a per-record policy? | **Resource-level `HasPermission("<resource>.view")` per search, plus a per-provider override where the target already enforces more (`identity.admin` → `IDataScopeService`). Amend D7's wording to match.** Decide before 4.1 types the interface. |
| **Q-B** | In-process `IEntityLookupProvider`, or the browser calling the target's own endpoints? | **In-process provider, but only with the three lost controls explicitly re-added** (permission check in the provider; a documented decision that FLS does not apply to `EntityRef`'s four fields, which is defensible precisely because they are minimal; and a picker-specific rate-limit policy). If those three cannot be funded, use the HTTP path — it is already shipped and already correct on authorization. |
| **Q-C** | Enforce the target's `RequiredFeature` when the target's own reads do not? | **Yes, enforce it.** S-14 is a named P0 class and a picker is a broader surface than a module's own screen. Record explicitly that the picker is stricter than HRMS's read endpoints, and file the asymmetry against HRMS. |
| **Q-D** | Where does `targetEntityTypeKey` live — `ConfigJson` or new `CustomField` columns? | **Activate `ConfigJson` as its own prerequisite step (Wave 2 Step 2.3b).** Three knobs is past the point where the `ValidatorKind` workaround is honest, and the dual-write has no config column to mirror into. This is a D1 reversal; record it as one. |
| **Q-E** | Do `organization.team` / `organization.branch` stay in 4.2? | **Drop both from Wave 4.2.** `hasFrontendScreen: false` is *accurate*, not drift — there is no OrganizationCore frontend module. Four targets. Revisit when those screens ship. |
| **Q-F** | Which pair replaces Admin↔StaffMember? | **`work-management.work-item` → `hrms.staff-member`** — see §4.3. |
| **Q-G** | What is the deletion-event contract, and does `Restrict` invert the dependency direction? | **Ship `Ignore` + tombstone only in Wave 4.** The event bus exists (`Core.Application/Events/IEventBus.cs`, `InProcessEventBus`, `RabbitMqEventBus`, `OutboxProcessor`) but no target publishes on delete (`DeleteStaffMemberCommandHandler.cs:33-54`) and CustomFields subscribes to nothing (zero matches for `IEventBus`/`EntityDeleted`/`OwnerDeleted`/`Purge` in `src/Modules/CustomFields`). **And yes — `Restrict` inverts the direction §4.5 just established**, because it requires the target module to consult CustomFields before deleting its own record. Defer `SetNull` and `Restrict` to a step that owns the event contract. C09 orphan cleanup becomes a periodic sweep, not an event handler. |
| **Q-H** | How is the RC15 exclusion (`identity.theme`, `marketplace.applisting`) enforced? | **Structurally, in the provider registry, with a test.** Today it is prose in two doc comments — `IdentityEntityExistenceChecker.cs:27-35` (which names *"design doc §4.5, Wave 4"* and warns *"a reference picker must not be allowed to target an entity type with no tenant scoping"*) and `MarketplaceEntityExistenceChecker.cs:19-23` (identical warning). Both are correct and both are unenforceable comments. Confirmed live: `LoginTheme.cs:11` has no `TenantId` member at all; `AppListing.cs:9,15` is owned indirectly via `DeveloperProfileId`. **The registry must refuse to register a provider for an entity type whose backing entity is not tenant-scoped, and a test must assert the refusal.** Neither is in the 4.2 target list, so this is a guard, not a breach. |
| **Q-I** | §9 Q4 — inline-create rollback | **The honest answer is that it cannot be solved inside CustomFields, so do not attempt it in Wave 4.** The inline create is the *target* module's command against the target's own DbContext; the host create is a different module's command against a different one. There is no cross-module unit of work — CustomFields has only `ICustomFieldsUnitOfWork` (`CreateCustomFieldCommandHandler.cs:25`) — and `AGENTS.md` §6.1 forbids the shared transaction that would make rollback atomic. Compensation means a **delete** command on the target, requiring the target's DELETE permission — **a third permission the source form has no basis to assert**, which is the same objection §4.5 already raises against the source deciding write permissions. That leaves "explicitly reported orphan," which needs a UX and an operator cleanup path that do not exist. **Recommendation: defer 4.6 entirely.** |
| **Q-J** | Does 4.7 need a harness first, and is that harness Wave 4's scope? | **Yes, and it is its own prerequisite step.** See R8. It is repo-wide infrastructure and should not be smuggled into a value-type wave's last row. |
| **Q-K** | Is reconciliation's missing `ValueCurrencyCode` a Wave 4 prerequisite or recorded debt? | **Prerequisite.** It is a live blind spot today (R10) and Wave 4 doubles the columns it fails to compare. Small fix; do it first. |
| **Q-L** | Does 4.4 carry the StaffMember edit-form ciphertext-label fix? | **Yes.** `ResolveAsync` is the mechanism (R16). Budget it explicitly rather than letting it surface as an unplanned cross-module change. |
| **Q-M** | Is `UserReference` one type with a two-key domain, or two constrained types? | **One type; the field's config pins exactly one key; the persisted `TargetEntityTypeKey` is authoritative** (R12). Two-key-with-fallback reproduces Q1's N2 defect. |
| **Q-N** | What is `targetId`'s wire representation? | **Encrypted string on the wire, decrypted to a `Guid` before it reaches storage** — matching every other id in this API. Decryption happens in the save handler's carve-out (R14 option b), never inside a pure handler. |
| **Q-O** | Does the picker widen the shared `GenericSelect` contract, or get a dedicated control? | **Widen the shared contract.** A dedicated control contradicts §5.3's own foundation call and forks the ARIA model a second time. But cost it as a core-primitive change across ~40 call sites, in its own task, not as a line item under 4.4. |

---

## 7. Traps

1. **`IEntityExistenceChecker` looks like the obvious base for the provider. It is the wrong one.** 14 mature implementations, a clean registration pattern, an existing batched form — and **zero authorization**, plus a documented fail-open-on-unwired-key dispatch (`IEntityExistenceRegistry.cs:39-41`). An implementer who extends it ships a BOLA oracle that reviews cleanly against every existing pattern in the module.
2. **`ValueColumnWriter`/`Reader` fail to compile if you forget a column — but reconciliation and backfill do not.** 19 test files will scream. `ReconcileEntityFieldValuesQueryHandler.cs:292-298` and `BackfillEntityFieldValuesCommandHandler.cs:285-288` will stay silent, exactly as they did for Wave 3.3's `ValueCurrencyCode` (zero hits in the reconcile file today).
3. **`"server-select"` already exists in `FieldConfig`'s union AND in a real implemented branch** (`generic-form.tsx:117`, `:680-721`) — unlike Wave 3.3's `"time"`/`"color"` traps, this one is genuine. **But `renderCustomFieldControl.tsx` has no `server-select` branch.** Its 14 explicit `fc.type ===` branches (`:133`, `:149`, `:185`, `:252`, `:275`, `:295`, `:319`, `:345`, `:379`, `:428`, `:466`, `:486`, `:530`, `:566`) contain no picker, and an unmatched type falls through to a bare text input at `:597`. 8-9 consumer sites call that renderer **directly**, bypassing `GenericForm`. A catalog entry alone renders EntityReference as a text box on those sites.
4. **`FieldVersion.ConfigJson` looks available.** It is a column on all three providers with EF configuration and no length cap. It is inert: one write site nulls it (`FieldDefinitionBundleBuilder.cs:89`), zero reads in `src/`, and `CustomFieldConfiguration.cs:45` plus `CustomField.cs:44` both state *"ConfigJson is forbidden by D1."*
5. **Exactly one hardcoded numeric gate exists in the frontend value-type tests, and Wave 4 moves it.** `formatCustomFieldValue.test.tsx:573-574` — `it("has exactly 17 known value types to cover")` / `expect(ALL_VALUE_TYPES).toHaveLength(17)`. Two new types make it 19. **Every other frontend gate is derivation-driven and self-corrects** (`valueTypeRegistry.test.ts` compares two sorted collections; the format completeness gate is `it.each(ALL_VALUE_TYPES)` with a `default: throw` naming the missing type). **The backend gate needs no edit at all** — `ValueTypeHandlerDescriptorTests.cs:353` is a `[Theory]` over `Enum.GetValues<CustomFieldValueType>()`.
6. **Adjacent hardcoded counts belong to the validator registry and must NOT be touched**: `validatorKindRegistry.test.ts:47-48` (13, 13). Leave them.
7. **`<Label htmlFor>` is inert against `div role="combobox"` — but `generic-select.tsx:82-98` already documents and solves it, and `generic-form.tsx:682` already passes `aria-label`.** Verify; do not re-solve. Its sibling `id` doc at `:67` reads as though `htmlFor` works — that line is the actual trap.
8. **The Slider `aria-label` gap is fixed.** Wave 3.2's finding; Wave 3.3's trap 5. Do not re-fix.
9. **`identity.theme`'s exclusion exists only as a comment**, in two files, both of which name Wave 4 explicitly and neither of which enforces anything.
10. **The seven-file frontend widening set still holds** (wire-name union in `CustomFieldValueModel.ts`, `valueTypeRegistry.ts`, `formatCustomFieldValue.tsx`, `renderCustomFieldControl.tsx`, `custom-field.en.ts`, `custom-field.ar.ts`, `customFieldsExtension.tsx`, plus `generic-form.tsx` as an eighth when a new `FieldConfig` type string is needed). Wave 4 needs no new union member — but it needs everything else, twice, for two types.
11. **The 300 ms debounce lives in three places, and the shared default affects every server-select in the product.** `generic-select.tsx:138`, `StaffMemberListView.tsx:98`, `:146`.

---

## 8. Batching

**Wave 4 as written is seven rows. What it actually is: four prerequisite steps that are not in the wave, then five build tasks, with one row deferred out.**

### Prerequisites — none of these is a Wave 4 row today

| # | Prerequisite | Why it cannot ride inside a Wave 4 task |
|---|---|---|
| **P0** | **Decide R1** — what per-result authorization means. | The `IEntityLookupProvider` signature differs in each of the three candidate answers. Writing 4.1 first locks in an answer by accident. |
| **P1** | **Build the authenticated, permission-varying integration harness.** | `TestWebApplicationFactory.cs` does no auth wiring; `TestCurrentUser.HasPermission => true` (`CurrencyDurationTimeColorIntegrationTests.cs:694`). Without this, "tested, not asserted" is unachievable and 4.7 is a unit-test suite pretending to be an authorization proof. Repo-wide value. |
| **P2** | **Activate per-definition config (Wave 2 Step 2.3b), or rule the `CustomField`-column alternative.** | `targetEntityTypeKey` is an input to a security check. A knob-less EntityReference is not a reduced version of the type; it is an unenforceable one. |
| **P3** | **Fix reconciliation's `ValueCurrencyCode` gap.** | Small, isolated, and it is dishonest to widen a comparison that already under-reports. |

### Build sequence

| Task | Content | Notes |
|---|---|---|
| **T1** | `IEntityLookupProvider` + registry + the shared authorization helper (carrying R4's `PlatformOnly` re-check) + registry-level refusal of non-tenant-scoped targets (Q-H) | 4.1, with the security component that 4.1 silently assumed |
| **T2** | Provider for **one** target — `hrms.staff-member` — end to end, with its authorization tests written **in the same task** | Prove the shape once before multiplying it |
| **T3** | Remaining three providers: `party.person` (with the dedicated `EntityRef` projection, §4.4 — never the list DTO), `identity.user`, `identity.admin` (with its `IDataScopeService` override) | 4.2, reduced from six to four |
| **T4** | Storage + types: `ValueGuid` + `TargetEntityTypeKey` on both tables across three providers; `ValueColumnWriter`/`Reader` widening; the 19 mechanical test updates; the save-handler carve-out (R14b); `EntityReference` and `UserReference` handlers; reconciliation and backfill extended for the two new columns | 4.3, plus the two silent downstream sites |
| **T5** | Backend filtering of `GetEntityTypesQueryHandler` by target permission + entitlement (R6), and the §4.5 requirement 3 gate on `CreateCustomFieldCommandHandler` (R5) | **Not a row in Wave 4 at all**, yet it is one of the exit gate's four named paths |
| **T6** | Frontend: `FieldConfig` gains `error`/`onRetry`/`emptyText`; `generic-form.tsx` forwards them and stops flattening to `{value,label}`; consumer renders the hook's error; paging in `onServerSearch`; third empty state; `minLength`; debounce 300 → 200 in all three places | 4.4's plumbing half — a core-primitive change |
| **T7** | Frontend: the APG focus-model correction on `GenericSelect`, tombstone rendering, depth-1 resolve wiring, and the StaffMember ciphertext-label repair | 4.4's hard half. **Highest blast radius in the wave** — ~40 call sites |
| **T8** | `Ignore` + tombstone only; C09 as a periodic orphan sweep; dangling references surfaced in admin config | 4.5, reduced. `SetNull`/`Restrict` deferred with Q-G |
| **T9** | Exit-gate sweep, operator guide, ledger and design-spec closure with every restatement from §4.5 of this document applied | Standard closure |

**Deferred out of Wave 4: row 4.6 (inline create).** No primitive, no rollback ruling, D8 rules out the only existing surface, and it is absent from the exit gate. Split it into its own step behind Q-I.

### On 4.7 — the direct answer

**4.7 must not come last, and it must not exist as a single row.**

Three reasons, all evidenced:

1. **The gate is per-target, not generic.** `identity.admin` enforces a per-row data scope (`GetAdminsQueryHandler.cs:17`, `:37`); `party.person` enforces nothing beyond the ambient filter and the endpoint permission (`GetPartyPeopleQueryHandler.cs:19-25`). *"Cannot enumerate a single target record"* needs a per-target definition of "authorized" before it can be tested. One suite written against one generic rule would pass while being wrong for two of four targets.
2. **A suite written after four providers exist tests what was built, not what was required.** The existing forbidden-path tests (`GetEntityCustomFieldValuesQueryHandlerTests.cs:96`, `:240`) are the right instinct at the wrong scale — they were written alongside their handler, which is exactly why they are precise.
3. **It has a hard prerequisite (P1) that is nowhere in the wave.**

**Ruling: the authorization suite is written per-path, inside the task that builds that path** — T2 carries staff-member's, T3 carries one per remaining provider against that provider's actual policy, T5 carries definition-creation's and the catalog-filter's. **What remains as a distinct final task is the adversarial cross-path sweep**: one deliberately under-permissioned caller, driven through every reachable route, asserting a uniform denial. That is a half-day against a harness that exists — and worth nothing against one that does not.

---

## 9. What would have to change for Wave 4 to proceed

| Change | Nature | Owner |
|---|---|---|
| **A decided, written definition of per-result read authorization** (R1, Q-A) | Product/security decision | User |
| **An authenticated, permission-varying integration harness** (R8, P1) | Repo-wide test infrastructure | Backend |
| **Per-definition config activated** (R13, Q-D) — a D1 reversal, recorded as one | Deferred Wave 2 work pulled forward | Backend |
| **`IValueTypeHandler` escape hatch chosen and recorded** (R14) — accepting that Wave 2's one-class-one-registration exit gate no longer holds for this type | Architecture decision | Backend |
| **Target list reduced to four** (§4.2, Q-E) | Spec correction | Doc |
| **Illustrative pair replaced and ten spec passages restated** (§4.5) | Spec correction | Doc |
| **Exit gate's "export" axis moved to Wave 6.4** (§1.2) | Spec correction | Doc |
| **Delete-behavior event contract owned, or `SetNull`/`Restrict` deferred** (Q-G) | Cross-module contract | Backend + target module owners |
| **Reconciliation's `ValueCurrencyCode` gap closed** (R10, P3) | Small fix, pre-existing debt | Backend |
| **RC15 exclusion enforced in code, not comments** (Q-H) | Small fix | Backend |

**Three consecutive blocked waves is the finding, and it is not a finding about these three rows.** 3.4, 3.5 and 4 each fail in the same shape: a row sized as "add a type" turns out to require a security component, a data model, or an abstraction that the module does not own and no prior wave built. §8's wave table sequences *deliverables* correctly and sequences *prerequisites* not at all — every prerequisite has been discovered by the pre-plan that tripped over it. **Before Wave 5 is planned, §8 should be re-derived once with a prerequisite column, so the next wall is found in a table rather than in a ruling document.**