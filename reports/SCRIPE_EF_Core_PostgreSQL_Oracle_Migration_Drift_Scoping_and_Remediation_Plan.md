# SCRIPE — EF Core PostgreSQL/Oracle Migration Drift: Scoping & Remediation Plan

> Status: scoping and plan complete, evidence-verified (E4 — direct tool execution against every module). No rename migration has been generated, committed, or applied to any database as part of this report. No live Postgres/Oracle database was touched (none appears to exist yet for this app — see §5).
>
> Trigger: discovered while fixing an unrelated TOCTOU race in `ProcessPayoutCommandHandler` (Marketplace), branch `scaling/wave2`, commit `6b34a04f`. Scope was widened repo-wide per the standing instruction to spot-check all modules before deciding a fix.
>
> Governance: per `AGENTS.md` §23 (Migration Governance) and §18.1 (P0: "migration data loss" stops dependent work). This report classifies severity per finding; nothing here is executed against a real database.

---

## 1. Executive Summary

**All 16 backend modules** have PostgreSQL and Oracle EF Core migrations that have drifted from the live C# model. The drift falls into three independent categories with different risk profiles:

| Finding | Scope | Shape | Data-loss risk if regenerated blindly |
|---|---|---|---|
| **A. Naming-convention catch-up** | All 16 modules × {PostgreSql, Oracle} | Pure rename: `RenameTable`/`RenameColumn`/`RenameIndex` + constraint drop/re-add (`DropPrimaryKey`/`AddPrimaryKey`, `DropForeignKey`/`AddForeignKey`) | **None** — metadata-only operations, no `DropColumn`/`DropTable` of populated data anywhere in this category |
| **B. Pending entity renames never migrated (any provider)** | 2 known tables: `Identity.TenantDomains→TenantDomain`, `FacilityOperations.FacilityResourceUsageTypes→FacilityResourceUsageType` | Auto-scaffolds as `DropTable`+`CreateTable` (EF can't infer the rename) | **Real if auto-applied as scaffolded** — needs hand-edit to `RenameTable`, or confirmation the table is empty |
| **C. `DatabaseConventions` double-conversion bug (Core.Infrastructure)** | 1 known occurrence: `FacilityOperations.FacilityResourceProfile.OperatingPolicy` (owned type, table-split) | Oracle: silently splits one table into two with a garbled name (`F_A_C_I_L_I_T_Y__R_E_S_O_U_R_C_E__P_R_O_F_I_L_E_S`). Postgres: harmless (idempotent on lowercase input) | **Real structural corruption on Oracle** — must fix the code before regenerating any Oracle migration for a module with a table-split owned type |

SqlServer (the active provider per `appsettings.json`/`.Development.json` — no `Database:Provider` override present, default fallback applies) is clean except for Finding B's two tables, which are pending for **all three providers**, not just Postgres/Oracle.

**A separate, unrelated P0 finding surfaced during this audit is reported directly in chat, not in this document** — a real production database password was found committed to git history (now removed from tracking, but still recoverable from history on the pushed remote). See the chat response and the spawned follow-up task for full detail; it has no bearing on the migration work below and is tracked independently.

---

## 2. Method

For each of the 16 modules × {PostgreSql, Oracle}, plus spot-checks on SqlServer:

1. `scripe db add-migration ZZZDriftProbe -m <Module> -p <Provider>` — generates a throwaway migration from the live model against the committed snapshot. This is a **design-time-only** operation (EF builds the model and diffs it against the on-disk snapshot); the module's `BaseXxxDbContextFactory` falls back to a syntactically-valid but unreachable dummy connection string (`Host=localhost;Database=dummy` / Oracle dummy / etc.) when no real one is configured, so **no live database connection is required or attempted** for the `add` step.
2. Inspected the generated migration's `Up()`/`Down()` operations (classified by operation type via `migrationBuilder.<Op>` grep counts; anomalies read in full).
3. `scripe db remove-migration -m <Module> -p <Provider>` to revert (auto-`--force`d for Postgres/Oracle since SqlServer is the detected active provider, so no DB connectivity is needed for the revert either). Verified `git status --short` clean after every module; the sweep script force-reverted via `git checkout`/`git clean` in the handful of cases where `migrations remove` left a whitespace-level snapshot diff.
4. For the two SqlServer-affecting anomalies (Finding B/C), used `git checkout`/`git clean` directly instead of `scripe db remove-migration`, since SqlServer being the *active* provider means the CLI's remove path skips `--force` and tries a real DB connectivity check that isn't available here.

No migration was left in the working tree; no `scripe db update` / `dotnet ef database update` was run against anything.

---

## 3. Finding A — Systemic PostgreSQL/Oracle naming-convention drift

### 3.1 Root cause

`src/Core/Core.Infrastructure/Database/DatabaseConventions.cs` computes table/column names per-provider:

```csharp
DatabaseProvider.Oracle     => ToSnakeCase(name).ToUpperInvariant(),  // e.g. TENANT_ID
DatabaseProvider.PostgreSql => ToSnakeCase(name),                     // e.g. tenant_id
_ (SqlServer)               => ToPascalCase(name),                    // no-op unless name has '_'
```

Commit `b25faa30` (2026-07-29, "enforce EF Core dynamic multi-provider naming conventions and TPT support") changed **Oracle's** conversion from a bare `name.ToUpperInvariant()` (e.g. `TENANTID`) to `ToSnakeCase(name).ToUpperInvariant()` (e.g. `TENANT_ID`). PostgreSQL's conversion (`ToSnakeCase`) is unchanged as far back as the earliest inspected commit (`1a083af9`, 2026-05-16) — Postgres columns were already snake_case at generation time; only **table names** (and their dependent index/constraint names, which embed the table name) lag, because every module's Postgres/Oracle migration set was generated exactly once (per-module, between 2026-02-22 and 2026-07-14 — see table below) and never regenerated since. Developers only run `scripe db update` against the SqlServer-default local DB day-to-day, so nothing forces a Postgres/Oracle regeneration.

Confirmed via direct probe (not inference): today's unrelated `AddDeveloperPayoutConcurrencyStamp` migration (commit `6b34a04f`) added a column to the still-PascalCase `"DeveloperPayouts"` table for Postgres — i.e. the drift was silently sitting there through today's own commit, untouched, because that commit only added one column and didn't attempt a full regeneration.

### 3.2 Evidence — operation counts per module × provider

All entries below are **pure rename/constraint-rebuild operations** (no `DropColumn`, no `DropTable` of a populated entity) *except* FacilityOperations, which is covered separately in Findings B/C.

| Module | PostgreSql ops | Oracle ops |
|---|---|---|
| Analytics | 12 RenameIndex, 4 RenameTable, 4 DropPK, 4 AddPK | +68 RenameColumn |
| Communication | 12 RenameIndex, 10 RenameTable, 10 DropPK/AddPK, 4 DropFK/AddFK | +176 RenameColumn |
| Compliance | 36 RenameIndex, 22 RenameTable, 22 DropPK/AddPK, 18 DropFK/AddFK | +350 RenameColumn |
| CustomFields | 4 RenameIndex, 2 RenameTable, 2 DropPK/AddPK | +30 RenameColumn |
| Entitlements | 392 RenameIndex, 100 RenameTable, 100 DropPK/AddPK, 74 DropFK/AddFK | +1732 RenameColumn (largest by far) |
| **FacilityOperations** | *(see Findings B/C — not pure-rename)* | *(see Findings B/C)* |
| Hrms | 14 RenameTable, 14 RenameIndex, 14 DropPK/AddPK | +176 RenameColumn |
| Identity | 6 RenameIndex, 2 RenameTable, 2 DropPK, 2 DropFK/AddFK *(plus Finding B — see below)* | +1414 RenameColumn, 108 DropFK/AddFK, 74 RenameTable/DropPK/AddPK |
| Integrations | 34 RenameIndex, 14 RenameTable, 14 DropPK/AddPK, 8 DropFK/AddFK | +190 RenameColumn |
| Marketplace | 12 RenameIndex, 13 RenameTable, 13 DropPK/AddPK, 12 DropFK/AddFK | +300 RenameColumn, 26 RenameTable/DropPK/AddPK, 24 DropFK/AddFK |
| Media | 14 RenameIndex, 8 RenameTable, 8 DropPK/AddPK, 6 DropFK/AddFK | +88 RenameColumn |
| OrganizationCore | 26 RenameIndex, 14 DropFK/AddFK, 12 RenameTable, 12 DropPK/AddPK | +130 RenameColumn |
| PartyKernel | 30 RenameIndex, 16 DropFK/AddFK, 14 RenameTable, 14 DropPK/AddPK | +176 RenameColumn, 2 AlterColumn *(cosmetic — `DECIMAL(18, 2)` vs `DECIMAL(18,2)` string-format-only, verified harmless)* |
| Plugins | 42 RenameIndex, 16 RenameTable, 16 DropPK/DropFK/AddPK/AddFK | +236 RenameColumn |
| ResourceSchedulingBooking | 6 RenameIndex, 2 RenameTable, 2 DropPK/DropFK/AddPK/AddFK | +34 RenameColumn |
| WorkManagement | 4 RenameIndex, 2 RenameTable, 2 DropPK/AddPK | +28 RenameColumn |

SqlServer spot-check (Marketplace, Entitlements, Identity*, WorkManagement): clean (empty migration generated) except Identity, which has Finding B's `TenantDomains→TenantDomain` pending on **all three** providers.

### 3.3 Severity

**P2** (per `AGENTS.md` §7.3 — required before the owning wave exits, not a Release-1 blocker today, and not P0/P1 since no live Postgres/Oracle database exists yet for this app to be at risk — see §5). All operations are constraint-and-name-level; `RenameTable`/`RenameColumn`/`RenameIndex` are catalog-only operations on both Postgres and Oracle (no data movement), and the accompanying `Drop`+`Add` of primary keys/foreign keys rebuilds the constraint (and its backing index) under the new name — real work against a populated table, but not data-destructive. On an **empty or not-yet-provisioned** database this is a non-event; on a **populated** one it needs a maintenance window sized to the largest table's PK/FK rebuild (Entitlements is the outlier by volume).

---

## 4. Finding B — Pending entity renames never migrated for *any* provider

Two tables have been renamed in C# (pluralized → singular DbSet/table, unrelated to the naming-convention issue) since their last migration, and **no provider** — including the actively-used SqlServer — has a migration for it yet:

| Module | Old table | New table | First seen missing |
|---|---|---|---|
| Identity | `TenantDomains` | `TenantDomain` | confirmed on SqlServer too |
| FacilityOperations | `FacilityResourceUsageTypes` | `FacilityResourceUsageType` | confirmed on SqlServer too |

Because EF's rename-heuristic can't always match a plural-to-singular pair automatically, the auto-scaffolded migration for both is a `DropTable`(old) + `CreateTable`(new) pair — **columns match 1:1 in both cases** (verified by reading the full generated SQL: same column names/types, e.g. `Id`/`Code`/`Label`/`FacilityResourceProfileId`), so this is safe to hand-convert to a data-preserving `RenameTable` once someone confirms it's intentional. This is a **normal pending-migration gap**, not related to the Postgres/Oracle convention drift — it would show up identically if someone ran `scripe db add-migration` for SqlServer today.

**Severity: P2.** Not data-destructive if hand-edited to `RenameTable` before being applied anywhere; would be silently data-destructive if the auto-scaffolded `DropTable`/`CreateTable` were ever applied as-is to a database with rows in either table.

---

## 5. Finding C — `DatabaseConventions` double-conversion bug (Oracle-specific structural risk)

### 5.1 Mechanism

`DatabaseConventions.ApplyConventions` iterates `modelBuilder.Model.GetEntityTypes()` and calls `entityType.SetTableName(ConvertTableName(entityType.GetTableName(), provider))` for **every** entity type, including owned types that share their owner's table via table-splitting (`OwnsOne`/`OwnsMany` without an explicit separate `.ToTable(...)`). `FacilityResourceProfileConfiguration.cs` configures exactly this:

```csharp
builder.OwnsOne(e => e.OperatingPolicy, op => {
    op.Property(x => x.TimeZoneId).HasColumnName("OperatingPolicy_TimeZoneId")...
    // no .ToTable(...) — same-table by design
});
```

The b25faa30 TPT guard (`if (baseTableName == null || baseTableName != tableName)`) only checks CLR-inheritance `BaseType`, which is `null` for owned types — so it does **not** protect this case. When the loop reaches the owned `OperatingPolicy` entity type *after* its owner (`FacilityResourceProfile`) has already been renamed, `GetTableName()` for the table-split dependent reflects the owner's **already-converted** name, and conversion is applied a second time:

- **PostgreSQL**: `ToSnakeCase` is idempotent on an already-lowercase-with-underscores string, so re-applying it is a no-op — the bug is real but silently harmless. Confirmed directly: the Postgres probe produced exactly one `CreateTable` (for Finding B's `facility_resource_usage_type`), nothing for `OperatingPolicy`.
- **Oracle**: `ToSnakeCase(...).ToUpperInvariant()` is **not** idempotent — re-running `ToSnakeCase` on an already all-uppercase string inserts an underscore before every single letter. Confirmed directly: the Oracle probe scaffolds `DropColumn` × 6 (the `OperatingPolicy_*` columns) from `FacilityResourceProfiles` and `CreateTable(name: "F_A_C_I_L_I_T_Y__R_E_S_O_U_R_C_E__P_R_O_F_I_L_E_S", ...)` — a **second, garbled-named table** holding just those 6 columns, linked back via a shared-PK foreign key. This is a genuine **structural split of one table into two**, not a cosmetic naming issue.

### 5.2 Blast radius

Across all 16 modules, this is the **only** occurrence of an owned type using table-splitting that this sweep found (every other module's drift was pure rename — no `CreateTable`/`DropTable`/`DropColumn` appeared anywhere else). It is Oracle-only in its visible effect today. It would recur for any *future* owned-type-with-table-splitting added to any module, on Oracle, until fixed.

### 5.3 Severity and recommendation

**P1 — code bug, not just migration drift.** Regenerating FacilityOperations' Oracle migration today, before this is fixed, would bake the table-split corruption into the new migration. Recommend, as a separate reviewed change (not done in this session):

- Track table names already converted in the current `ApplyConventions` pass (e.g. a `HashSet<string>` keyed by the *pre-conversion* name, or group entity types by `GetTableName()` and convert once per distinct pre-image) instead of converting unconditionally per entity type.
- Regression-check: repo-wide `grep -rn "OwnsOne\|OwnsMany"` across all `*.Infrastructure/Persistence/Configurations/` to confirm `FacilityResourceProfile.OperatingPolicy` really is the only table-splitting case today, and add it to whatever test suite exercises Oracle migrations so this doesn't silently reappear.
- This fix must land **before** Finding A/B's Oracle remediation touches FacilityOperations specifically; it doesn't block any other module.

---

## 6. Remediation Plan

Sequenced, safe, per the governance in `AGENTS.md` §23 (Migration Governance) and CLAUDE.md §10 (P0 stop rule — Finding C is treated as a contained P1, not a P0, since it hasn't been applied anywhere).

### Step 0 — Confirm whether any real Postgres/Oracle database exists for this app yet

`appsettings.json` / `.Development.json` / `.Production.json` have no `Database:Provider` override (falls back to `SqlServer`); `appsettings.Production.json`'s only real connection string on record is the SQL Server one. No CI workflow provisions a Postgres or Oracle service container. **This strongly suggests no live Postgres/Oracle database has been provisioned for this app yet** — multi-provider support is prepared-for but likely unexercised in any real environment. This changes the remediation from "careful production rename with maintenance window" to "regenerate cleanly against likely-empty/non-existent databases" — **but this should be explicitly confirmed with whoever owns deployment before proceeding**, not assumed, since a wrong assumption here is exactly the "migration data loss" P0 scenario.

### Step 1 — Fix Finding C first (code)

Fix the `DatabaseConventions.ApplyConventions` double-conversion bug for table-split owned types (§5.3). Verify with a fresh FacilityOperations/Oracle probe that `OperatingPolicy` no longer splits into a second table. This is a `Core.Infrastructure` change — rebuild/retest every module's migrations after, since it's shared code (a regenerated snapshot for **any** module touched after this fix will reflect it; modules not touched won't, until they're next regenerated).

### Step 2 — Regenerate Finding B's two pending renames, hand-edited to preserve data

For `Identity.TenantDomains→TenantDomain` and `FacilityOperations.FacilityResourceUsageTypes→FacilityResourceUsageType`, across **all three providers**:
1. `scripe db add-migration RenameTenantDomainsToSingular -m Identity` (all providers) / equivalent for FacilityOperations.
2. Hand-edit each generated migration: replace the scaffolded `DropTable`+`CreateTable` pair with `migrationBuilder.RenameTable(name: "<Old>", newName: "<New>")` (and the matching PK/index/FK renames EF already scaffolds correctly elsewhere in the same file) — confirmed safe since columns match 1:1.
3. Confirm with whoever owns each environment whether these tables currently hold rows anywhere before this ships, regardless of Step 0's answer for Postgres/Oracle specifically (SqlServer *is* actively used).

### Step 3 — Regenerate the naming-convention catch-up (Finding A), per module, Postgres then Oracle

For each of the 16 modules, in isolation (one module at a time, not a giant combined migration):
1. `scripe db add-migration SnakeCaseNamingConventionCatchup -m <Module> -p PostgreSql`, then `-p Oracle`.
2. Inspect the generated migration — confirm it is **still** pure rename/constraint-rebuild (no unexpected `DropColumn`/`DropTable` beyond what Steps 1–2 already handled). If FacilityOperations still shows the Oracle split after Step 1, stop — Step 1 didn't fully land.
3. Do **not** run `scripe db update` against any database with real data without: a fresh backup, a restored-copy rehearsal, and (if the database is populated) a maintenance window sized for Entitlements' scale (100 tables/74 FKs on Postgres, 1732 column renames on Oracle — likely still fast since these are catalog operations, but rehearse first rather than assume).
4. Commit each module's rename migration as its own reviewable commit (`AGENTS.md` §25.3 — cohesive, not mixed with unrelated changes), same discipline already shown in today's `AddDeveloperPayoutConcurrencyStamp` commit.

### Step 4 — Verify

- `scripe db update -m <Module> -p PostgreSql` / `-p Oracle` against a disposable/local instance of each, from a copy of whatever data exists (or a fresh empty DB if Step 0 confirms none exists), then re-run the app's module-specific integration tests against it.
- Re-run a clean-migration check (`AGENTS.md` §21.3 "clean migration" / "upgrade migration") — a fresh empty database should reach current schema via the full migration history without manual intervention, for both Postgres and Oracle, for every module.
- Record evidence in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` per module+provider as each is completed.

### What this session deliberately did *not* do

No migration was generated and kept; no `git commit`; no `scripe db update`; no connection to any real Postgres/Oracle instance (none was found to exist). This is scope + plan only, per the explicit instruction that triggered this audit.

---

## 7. Per-module quick-reference (for whoever picks up Step 3)

Ownership per `AGENTS.md` §5. All 16 modules confirmed affected by Finding A. Only FacilityOperations additionally needs Steps 1–2 before its Oracle migration can be safely regenerated; only Identity additionally needs Step 2 (not Step 1) for its one pending rename.

```
Analytics, Communication, Compliance, CustomFields, Entitlements, Hrms,
Integrations, Marketplace, Media, OrganizationCore, PartyKernel, Plugins,
ResourceSchedulingBooking, WorkManagement   → Finding A only

Identity                                     → Finding A + Finding B (TenantDomains)

FacilityOperations                           → Finding A + Finding B (FacilityResourceUsageType)
                                                + Finding C (fix prerequisite for its Oracle migration)
```
