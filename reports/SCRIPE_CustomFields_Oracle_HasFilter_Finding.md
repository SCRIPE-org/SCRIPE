# SCRIPE CustomFields — Oracle `HasFilter` Finding

> **Type:** Empirical finding record, closing Wave 1 Closure item A1
> (`reports/SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md`, Tier A item A1).
>
> **Date:** 2026-08-17 · **Branch:** `scaling/wave2` · **Backend HEAD at time of reproduction:** `b6bfa193`
>
> **Method:** Reproduced by direct execution — no database engine of any kind reachable or
> required. `dotnet ef migrations script` performs offline SQL generation against the model; it
> does not open a connection.

---

## 1. The question

Two comments in `Entitlements.Infrastructure` make claims about whether Oracle's EF Core
provider supports `HasFilter(...)` (filtered/partial unique indexes). The two claims are not the
same claim, and at most one of them can be correct. This finding establishes what actually
happens, empirically, and corrects both comments to match it.

## 2. Reproduction

Command, run from `SCRIPE-Backend`:

```
dotnet ef migrations script --idempotent --context OracleCustomFieldsDbContext \
  --project src/Modules/CustomFields/CustomFields.Infrastructure \
  --startup-project src/Host/API \
  -o <scratch-path-outside-repo>/oracle-cf.sql
```

`appsettings.json` already existed under `src/Host/API` (git-ignored, untracked — confirmed via
`git check-ignore -v`, not created or committed for this task). Build succeeded, command exited
0, and the script wrote **1122 lines**, entirely offline — no Oracle instance was reachable or
running anywhere in this environment.

### 2.1 Generated DDL: both target unique indexes are unfiltered

Both indexes originate from the same migration, `20260815235130_AddFieldDefinitionVersioningEntities`:

- **`FIELD_DEFINITIONS`**, generated script line 935:
  ```
  'CREATE UNIQUE INDEX "IX_FIELD_DEFINITIONS_TENANT_ID_ENTITY_TYPE_KEY_STABLE_KEY" ON "FIELD_DEFINITIONS" ("TENANT_ID", "ENTITY_TYPE_KEY", "STABLE_KEY")'
  ```
  No `WHERE` clause anywhere in the statement (lines 928-938, the full guarded
  `EXECUTE IMMEDIATE` block).

- **`ENTITY_FIELD_VALUES`**, generated script line 865:
  ```
  'CREATE UNIQUE INDEX "IX_ENTITY_FIELD_VALUES_TENANT_ID_ENTITY_TYPE_KEY_OWNER_ENTITY_ID_FIELD_DEFINITION_ID" ON "ENTITY_FIELD_VALUES" ("TENANT_ID", "ENTITY_TYPE_KEY", "OWNER_ENTITY_ID", "FIELD_DEFINITION_ID")'
  ```
  No `WHERE` clause anywhere in the statement (lines 858-868, same shape).

Every `WHERE` token that does appear anywhere in the 1122-line script belongs to the
`__EFMigrationsHistory` idempotency existence-checks (`WHERE "MigrationId" = ...`), not to any
`CREATE INDEX` statement. There is no partial/filtered index anywhere in the generated Oracle DDL.

### 2.2 Migration source: the filter *was* authored, for Oracle, in this migration

`src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/Oracle/20260815235130_AddFieldDefinitionVersioningEntities.cs`:

- Line 279-283 (`ENTITY_FIELD_VALUES`):
  ```csharp
  migrationBuilder.CreateIndex(
      name: "IX_ENTITY_FIELD_VALUES_TENANT_ID_ENTITY_TYPE_KEY_OWNER_ENTITY_ID_FIELD_DEFINITION_ID",
      table: "ENTITY_FIELD_VALUES",
      columns: new[] { "TENANT_ID", "ENTITY_TYPE_KEY", "OWNER_ENTITY_ID", "FIELD_DEFINITION_ID" },
      unique: true,
      filter: "\"TENANT_ID\" IS NOT NULL");
  ```
- Line 306-311 (`FIELD_DEFINITIONS`):
  ```csharp
  migrationBuilder.CreateIndex(
      name: "IX_FIELD_DEFINITIONS_TENANT_ID_ENTITY_TYPE_KEY_STABLE_KEY",
      table: "FIELD_DEFINITIONS",
      columns: new[] { "TENANT_ID", "ENTITY_TYPE_KEY", "STABLE_KEY" },
      unique: true,
      filter: "\"TENANT_ID\" IS NOT NULL");
  ```

Both carry `filter: "\"TENANT_ID\" IS NOT NULL"` verbatim.

As additional corroboration (not one of the three required reproduction checks, found while
reading the same migration set): `OracleCustomFieldsDbContextModelSnapshot.cs` carries **four**
`.HasFilter("\"TENANT_ID\" IS NOT NULL")` calls (lines 200, 293, 403, 622) — the filter is present
and round-trips through the current model snapshot, not just the one historical migration file.

### 2.3 Conclusion of the reproduction

The filter is authored in C# migration source, present in the model snapshot, and **absent** from
the SQL Oracle actually executes. The EF Core Oracle provider took a `filter:`/`HasFilter(...)`
argument that was actually supplied — not omitted, not conditionally skipped in code — and
produced DDL with no trace of it. No exception, no warning surfaced in the build or script-gen
output, no partial statement. This is not "was never asked for a filter"; it is "was asked, and
silently declined."

## 3. The two comments, as they read before this finding

### 3.1 `EntitlementsDbContext.cs` (doc comment on `ApplyProviderSpecificIndexFilters`, roughly lines 105-120 before this change)

```
/// <summary>
/// Applies the "active"/"not deleted" scoping for two unique indexes whose filter text
/// cannot be a single provider-agnostic string (see remarks on GatewayPriceMappingConfiguration
/// and TenantPaymentGatewayConfiguration). Runs after DatabaseConventions has already renamed
/// columns for the active provider (PascalCase on SqlServer, snake_case on PostgreSql,
/// UPPERCASE on Oracle — see DatabaseConventions.ApplyConventions, invoked from
/// BaseDbContext.OnModelCreating before this method runs), so each branch below references
/// the column name as it actually exists for that provider.
/// Oracle intentionally gets no filter: BaseDbContext already avoids IsDeleted-based global
/// query filters because "the Oracle EF Core provider has issues with boolean handling in
/// query filters", and this module's EditionPromotionConfiguration / Identity's
/// WebhookDeliveryLogConfiguration both document that Oracle doesn't support filtered
/// indexes either. The index still exists for Oracle — it just applies to all rows,
/// including soft-deleted/inactive ones, so reusing a key after delete/deactivation on
/// Oracle requires clearing out the old row first.
/// </summary>
```

The Oracle-specific claim inside it: *"Oracle doesn't support filtered indexes either. The index
still exists for Oracle — it just applies to all rows..."*

### 3.2 `EditionPromotionConfiguration.cs` (inline comment above the `EditionId`/`PromoCode` unique index, line 51 before this change)

```
// Unique promo code per edition.
// Note: No HasFilter — cross-DB safe (Oracle doesn't support filtered indexes).
// NULL values are inherently distinct in unique indexes across all 3 providers,
// so NULL PromoCode rows won't cause constraint violations.
```

The Oracle-specific claim inside it: *"No HasFilter — cross-DB safe (Oracle doesn't support
filtered indexes)."*

### 3.3 Why these are two different claims, and why neither is precisely right

Both comments use the same surface phrase — "Oracle doesn't support filtered indexes" — but they
attach a different mechanism to it:

- §3.1 describes an *outcome*: a `HasFilter` call is attempted-and-dropped, the index still gets
  created, just unfiltered. This is close to correct on the observable outcome, but "doesn't
  support" is doing work it shouldn't: it reads as "the provider will reject or cannot process a
  filtered-index request," when the reproduction shows the opposite — the provider accepts
  `filter:` into the model without complaint (§2.2, §2.2 snapshot corroboration) and only drops it
  at DDL-generation time.
- §3.2 uses "cross-DB safe" to justify *never writing* `HasFilter` at all on this index, implying
  that calling `HasFilter` for Oracle would be unsafe (error, corrupt, or otherwise misbehave) if
  used. The reproduction shows this framing is also not right: calling `HasFilter` for Oracle is
  not unsafe, it is a silent no-op. Omitting it changes nothing observable for Oracle either way.

At most one framing ("doesn't support" as in "will refuse/error" vs. "doesn't support" as in
"accepts but silently discards") can describe the same provider behavior, and the reproduction in
§2 shows it is the second one.

## 4. Corrected statement

**Oracle's EF Core provider accepts `HasFilter(...)` into the model — it is not rejected, and it
round-trips into the model snapshot — and then silently drops it when generating DDL. It neither
emits a `WHERE` clause nor raises an error.**

This statement has now been substituted, in place of each comment's prior Oracle-specific claim,
into both `EntitlementsDbContext.cs` and `EditionPromotionConfiguration.cs`, with each comment's
surrounding non-Oracle content left intact. Both comments now also point at this report by path.

## 5. As-built consequence

On Oracle, the two unique indexes discussed in `EntitlementsDbContext.cs`
(`IX_GatewayPriceMappings_EditionPriceId_Gateway`-shaped, `IX_TenantPaymentGateways_TenantId_Gateway`-shaped)
are **unfiltered** by design — `ApplyProviderSpecificIndexFilters` never calls `HasFilter` for the
`Oracle` branch at all (there is no `else` arm for `DatabaseProvider.Oracle`, only a trailing
comment "left unfiltered — see remarks above"), so this pair was never subject to the drop
behavior; they simply were never filtered in code for Oracle in the first place.

The CustomFields pair examined in §2 (`FIELD_DEFINITIONS`, `ENTITY_FIELD_VALUES`) is a different,
sharper case: the filter **was** authored for Oracle in the migration source and **is** silently
dropped by the provider. The result is the same shape either way — **an unfiltered unique index
over a nullable `TENANT_ID` column** — but for CustomFields it happens despite the code asking for
a filter, not because the code never asked.

Practically: on Oracle, these unique indexes enforce uniqueness across **all** rows matching the
other key columns, tenant-scoped or not, deleted/inactive or not — not just the "live"/tenant-owned
subset that PostgreSql and (where filtered) SqlServer enforce.

## 6. Open question — explicitly NOT answered here

Whether Oracle's composite-unique-index NULL semantics would actually **reject** two rows that
both carry `TENANT_ID = NULL` and share the same remaining key columns (e.g. two global,
tenant-less rows both keyed on the same `(ENTITY_TYPE_KEY, STABLE_KEY)`) is **open and
unresolved**. Answering it requires a real Oracle engine to observe actual constraint-violation
behavior on `NULL` columns inside a composite unique index — something not available in this
environment (this entire finding was produced with **no database engine of any kind reachable**).

This report deliberately does not guess at an answer. Do not treat "Oracle unique indexes usually
treat NULL as distinct" as settled fact for this specific composite-key, nullable-tenant case
without verifying it against an actual Oracle instance first. An authoritative-sounding guess here
would be worse than leaving the gap recorded.

## 7. Scope note

This finding and the two comment corrections it drives touch only
`Entitlements.Infrastructure` (`EntitlementsDbContext.cs`,
`Configurations/EditionPromotionConfiguration.cs`). Nothing under
`src/Modules/CustomFields/` was modified — the CustomFields migration and snapshot files cited in
§2 were read only, to generate the reproduction evidence this report and the Entitlements comment
corrections rely on. No migration was created, modified, or applied; `dotnet ef migrations script`
is a read-only DDL-generation command and does not touch the `Migrations/` directories.
