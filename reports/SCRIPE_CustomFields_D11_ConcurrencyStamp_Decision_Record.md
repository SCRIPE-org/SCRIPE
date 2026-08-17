# CustomFields — Decision Record: Why the Concurrency Stamp Is Not Rotated

> **Type:** Decision record (Wave 1 Closure, Batch 1, Task 5 / ruling item A7).
> **Scope:** All seven `.IsConcurrencyToken()`-configured entities in `src/Modules/CustomFields`,
> not only `EntityFieldValue`.
> **Verified against:** `SCRIPE-Backend` source, branch `scaling/wave2`. Every claim below carries a
> file:line citation confirmed by direct read, not inferred from an earlier report.
> **Read this before "fixing" the concurrency stamp.** The obvious fix — make
> `ConcurrencyStamp` regenerate on update, the way `IsConcurrencyToken()` normally implies it
> should — is a production incident waiting to ship. This record is why.

---

## 1. The observation

Seven CustomFields entities are configured `.IsConcurrencyToken()`, and none of them ever
regenerates the stamp on update. Confirmed by grep — exactly seven configuration sites, one per
entity, each a single `.IsConcurrencyToken()` call:

| Entity | Configuration site |
|---|---|
| `EntityFieldValue` | `CustomFields.Infrastructure/Persistence/Configurations/EntityFieldValueConfiguration.cs:20` |
| `FieldDefinition` | `CustomFields.Infrastructure/Persistence/Configurations/FieldDefinitionConfiguration.cs:22` |
| `FieldOption` | `CustomFields.Infrastructure/Persistence/Configurations/FieldOptionConfiguration.cs:20` |
| `FieldVisibilityRule` | `CustomFields.Infrastructure/Persistence/Configurations/FieldVisibilityRuleConfiguration.cs:17` |
| `ExtensibleEntityType` | `CustomFields.Infrastructure/Persistence/Configurations/ExtensibleEntityTypeConfiguration.cs:19` |
| `FieldGroup` | `CustomFields.Infrastructure/Persistence/Configurations/FieldGroupConfiguration.cs:17` |
| `FieldVersion` | `CustomFields.Infrastructure/Persistence/Configurations/FieldVersionConfiguration.cs:22` |

Every one of the seven `ConcurrencyStamp` properties is assigned `Guid.NewGuid()` exactly once,
at construction, and never again:

- Domain-entity property default initializers (fire once per `new Entity()`, i.e. at insert):
  `FieldVisibilityRule.cs:37`, `ExtensibleEntityType.cs:41`, `EntityFieldValue.cs:50`,
  `FieldGroup.cs:35`, `FieldDefinition.cs:70`, `FieldOption.cs:45`, `FieldVersion.cs:62`.
- Explicit object-initializer assignments, all inside `new Entity { ... }` construction on an
  insert-only path: `FieldDefinitionBundleBuilder.cs:75` (`FieldDefinition`), `:97`
  (`FieldVersion`), `:144` (`FieldOption`, inside `BuildOptions`);
  `SaveEntityCustomFieldValuesCommandHandler.cs:290` (`EntityFieldValue`, inside
  `efv ??= new EntityFieldValue { ... }`, which only executes when `efvIsNew` is true);
  `BackfillEntityFieldValuesCommandHandler.cs:249` (`EntityFieldValue`, backfill insert).

Nothing else in the module touches `ConcurrencyStamp`. Repo-wide, `DbUpdateConcurrencyException`
is caught in 14 non-log source files (Marketplace, ResourceSchedulingBooking, Identity,
Entitlements, Compliance, plus `docs/TECHNICAL_REFERENCE.md`) — `CustomFields` is absent from
that list. The shared audit interceptor doesn't touch it either:
`BaseDbContext.HandleAuditableEntities` (`Core.Infrastructure/Database/BaseDbContext.cs:393-431`)
only ever writes `CreatedAt/CreatedBy`, `ModifiedAt/ModifiedBy`, and the soft-delete fields —
confirmed by direct read, no `ConcurrencyStamp` line anywhere in that method.

**Net effect:** because the stamp never changes after insert, EF's generated
`UPDATE ... WHERE "ConcurrencyStamp" = @original` always matches the row that is still there
(nothing else could have changed the stamp), so `DbUpdateConcurrencyException` can never fire —
on any of the three providers. The token is configured but inert. That looks exactly like a bug.

---

## 2. This is deliberate

This was ruled on explicitly, not missed. From
`reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md:125-136`:

> **D11 — `EntityFieldValue.ConcurrencyStamp` is NOT regenerated on dual-write update.**
> The token stays inert during Step 1.3, exactly as it is today (confirmed: nothing anywhere
> regenerates it on update; `BaseDbContext.HandleAuditableEntities` only touches audit/soft-delete
> fields — `BaseDbContext.cs:393-431`). Regenerating it would give two concurrent saves of the same
> owner record a real `DbUpdateConcurrencyException` on the loser — which, because both writes
> share one `SaveChangesAsync` (C1), would ALSO roll back the `CustomFieldValue` half that would
> have succeeded before this step, turning a currently-successful save into a 500 for every tenant
> with concurrent editors. Step 1.3's contract is "the new table never drifts from the old one" —
> introducing a concurrency semantic the old table doesn't have is itself drift. Concurrency
> control belongs at Step 1.4 cutover, when `EntityFieldValue` actually becomes the source of
> truth. Add a code comment at the assignment site stating this is deliberate, naming Step 1.4/1.6
> as where it gets armed, so a future reader doesn't "fix" it into an incident.

That code comment shipped exactly as D11 asked. `SaveEntityCustomFieldValuesCommandHandler.cs:290`:

```csharp
ConcurrencyStamp = Guid.NewGuid(), // D11: set once, never regenerated on update
```

## 3. Correction to D11's own framing

D11's text, above, is scoped entirely to `EntityFieldValue` — it was written for Step 1.3's
dual-write and only reasons about the one table that step touched. Read against the rest of the
module today, that scoping is now too narrow: **non-rotation is universal, not a one-off
carve-out.** All seven CustomFields entities carry the identical pattern (§1) — one insert-time
assignment, zero reassignment sites, for the same underlying reason (see §4 below, which applies
to all seven, not just the dual-write table). This record supersedes D11's framing on that one
point while leaving its conclusion — do not rotate — fully intact and, if anything, strengthened
by the wider evidence.

## 4. Three independent reasons rotating it now would be wrong

**1. It targets the wrong row.** `CustomField` — the legacy definition entity
`UpdateCustomFieldCommandHandler` actually edits, and the row two concurrent admins actually
contend over — has **no `ConcurrencyStamp` property at all**. Confirmed by reading
`CustomFields.Domain/Entities/CustomField.cs` in full: `TenantId`, `EntityTypeKey`, `Key`,
`LabelEn/Ar`, `PlaceholderEn/Ar`, `ValueType`, `IsRequired`, `Options`, `SortOrder` — no stamp
field, no `IsConcurrencyToken()` configuration exists for it because there is nothing to
configure. Definition reads still come off this table today (`UpdateCustomFieldCommandHandler.cs`
resolves `entity` via `ICustomFieldRepository`, not `IFieldDefinitionRepository`, for every field
it returns to the caller). Arming the `FieldDefinition` twin's token protects a shadow copy of a
row that is not the one being read or fought over.

**2. Reads of the entities that *would* need to grow a rotation are a mix of tracked and
detached, and the detached half fails a different — and worse — way than genuine contention.**
This is a refinement of the reasoning D11 itself gestured at, and it needs stating precisely
because the two failure modes are not interchangeable:

- `FieldVersion` and `FieldOption` are fetched **detached**, via `AsNoTrackingIgnoreFilters()`
  (`FieldVersionRepository.cs:20`, `FieldOptionRepository.cs:20`), then explicitly re-attached
  with `.Update()` in `UpdateCustomFieldCommandHandler.cs:138` (`publishedVersion`), `:177`
  (`live` option), and `:209` (`deactivated` option). For an entity that was never tracked,
  `DbSet.Update()` seeds EF's "original value" shadow copy from the entity's **current**
  in-memory property values at the moment of attach — there is no other source for it. If a
  rotation were added at the mutation site (setting `ConcurrencyStamp = Guid.NewGuid()` on the
  POCO before `.Update()` runs), the generated `WHERE "ConcurrencyStamp" = @value` would carry
  the **new** guid, which the database row — still holding the old one — can never match. The
  update matches zero rows and throws **unconditionally, on every save**, not only contended
  ones.
- `CustomField` (`entity`), `FieldDefinition` (`twin`), `EntityFieldValue` (`efv`, on an existing
  row), and `CustomFieldValue` (`row`, on an existing row) do **not** have this problem. They are
  fetched **tracked**: `entity`/`twin` via the base `Repository<TEntity,TId>.GetByIdAsync`
  (`Core.Infrastructure/Persistence/Repositories/Repository.cs:29-32`, no `.AsNoTracking()` in
  that overload — neither `CustomFieldRepository` nor `FieldDefinitionRepository` overrides it);
  `efv`/`row` via `EntityFieldValueRepository.GetByOwnerAsync` / `CustomFieldValueRepository.GetByOwnerAsync`,
  both built on `AsQueryable()` (`EntityFieldValueRepository.cs:21`,
  `CustomFieldValueRepository.cs:25`), which is also not `AsNoTracking`. Confirmed by the absence
  of any `.Update()` call for an existing row of either type anywhere in
  `SaveEntityCustomFieldValuesCommandHandler.cs` — only `AddAsync` for the new-row branch
  (`:272`, `:342`) — meaning the existing-row mutations are picked up by EF's live change tracker,
  not by re-attachment. A rotation on one of *these* four would behave as genuine optimistic
  concurrency: it fails only when a real second writer changed the row in between, exactly the
  mechanism D11's own text describes ("a real `DbUpdateConcurrencyException` on the loser"). It
  would not fail unconditionally.

  The distinction matters for anyone reading this record before touching the code: the two
  entities central to the D11/dual-write and cutover discussion — `EntityFieldValue` and
  `FieldDefinition` — sit in the **tracked** half, not the detached half. Their danger is reasons
  1 and 3, not an unconditional-failure mechanism. The detached, unconditional-failure trap
  (`FieldVersion`, `FieldOption`) is real, but it is a *different* landmine from the one D11 was
  written about, and a future "fix" that rotates the twin's stamp without reasoning through both
  mechanisms could walk into either one.

**3. Both halves share one `SaveChangesAsync`.** Confirmed: the dual-write in
`SaveEntityCustomFieldValuesCommandHandler.cs` commits `CustomFieldValue` and `EntityFieldValue`
together in a single `await _unitOfWork.SaveChangesAsync(ct)` call (`:349` onward), with no
separate scope or explicit transaction (Global Constraint C1). A twin-row conflict on the
`EntityFieldValue`/`FieldDefinition` side — whether from genuine contention (reason 2's tracked
case) or an unconditional detached-reattach failure (reason 2's other case) — would throw before
that single `SaveChangesAsync` completes, rolling back the `CustomFieldValue` write that would
otherwise have succeeded on its own. That converts a working admin edit into an HTTP 500 for
every tenant with concurrent editors, on a table (`CustomFieldValue`/`CustomField`) that isn't
even the one carrying the stamp being armed.

## 5. When it should be revisited

Not before the definition-side read cutover — i.e., as part of or after **Step 1.5 Part B**, the
step where `CustomField`/`CustomFieldValue` stop being what reads and writes actually go through
and `FieldDefinition`/`EntityFieldValue` become the real source of truth. Arming the stamp only
makes sense once the row it protects is the row that matters. Rotating it earlier protects a
shadow copy while leaving the live row — `CustomField`, permanently unstamped — exactly as
exposed to lost updates as it is today.

## 6. See also

`reports/SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md`, §3 ("NOT CLOSABLE"), row
"Rotate `ConcurrencyStamp` + add conflict catch" — the ruling this record expands on.
