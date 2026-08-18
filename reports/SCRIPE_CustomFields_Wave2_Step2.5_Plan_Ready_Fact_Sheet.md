# SCRIPE CustomFields Wave 2 Step 2.5 — Plan-Ready Fact Sheet

> **Type:** Research artifact supporting the Step 2.5 implementation plan. Subordinate to
> `reports/SCRIPE_CustomFields_Wave2_Step2.5_ValidatorKind_Pre_Plan_Analysis.md`, whose
> rulings D1-D6 are settled and are NOT revisited here.
>
> **Date:** 2026-08-18 · **Verified against:** `SCRIPE-Backend` HEAD `ea937297` (clean tree)
> and the `SCRIPE-Frontend` working tree.
>
> **Method:** Workflow fan-out, 3 parallel opus research lenses (storage/migration,
> Validate-path guardrails, presets/frontend) then a max-effort synthesis that re-read every
> load-bearing citation rather than trusting its own inputs.
>
> **The synthesis corrected three errors in its own input research** — see section 0. The
> most consequential: the parameterized split is 7 non-parameterized / 6 parameterized, not
> 5/8. A definition-time gate written from the wrong split would reject the correct
> null-param state of VehiclePlate and the three national IDs.

---

# PLAN-READY FACT SHEET — CustomFields Wave 2 Step 2.5 (ValidatorKind + preset library)

Verified against `SCRIPE-Backend` HEAD `ea937297` (branch `scaling/wave2`, clean tree) and `SCRIPE-Frontend` working tree, 2026-08-18. Every line reference below was re-read from source during this pass, not carried over from the input research.

---

## 0. THREE CORRECTIONS TO THE INPUT RESEARCH — read these before planning

**C1. The parameterized/non-parameterized split is 7/6, not 5/8.** The input research's planning note says "the 5 non-parameterized kinds must reject a non-null ValidatorParam, and the 8 parameterized kinds must require one." That inverts and mis-derives D2. The actual ruling table at `reports/SCRIPE_CustomFields_Wave2_Step2.5_ValidatorKind_Pre_Plan_Analysis.md:92-103`:

| # | Member | ValidatorParam |
|---|---|---|
| 1 | `Iban` | none |
| 2 | `EgyptianNationalId` | none |
| 3 | `SaudiNationalId` | none |
| 4 | `EmiratiNationalId` | none |
| 5 | `Imei` | none |
| 6 | `SwiftBic` | none |
| 7 | `VehiclePlate` | none |
| 8 | `PostalCode` | ISO 3166-1 alpha-2 |
| 9 | `NumericRange` | `"{min},{max}"` |
| 10 | `LengthRange` | `"{min},{max}"` |
| 11 | `OneOfList` | newline-delimited list |
| 12 | `WildcardContains` | bare substring |
| 13 | `WildcardStartsWith` | bare substring |

**7 non-parameterized, 6 parameterized.** The "5" in the ruling doc's §2 prose (line 63) counts *doc-named concepts*, not enum members. A gate written to "5 must reject a param" would reject `VehiclePlate`'s and the national IDs' correct null-param state or, worse, demand a param for two kinds that have none.

**C2. Backend `ar.json` is genuinely translated Arabic — NOT a byte-identical English copy.** The input research's `presets-frontend` lens asserts it is untranslated English. `diff en.json ar.json` returns a full-file difference; every value is Arabic (e.g. `ar.json:34` = `"'{key}' يجب ألا يتجاوز {max} حرف."`). A plan written from that false claim would either write English into `ar.json` or schedule an out-of-scope "translation fix" for a file that is already correct. **Both `en.json` and `ar.json` need real Arabic for every new key.**

**C3. `UpdateCustomFieldRequest` is at lines 9-18, not 30-39.** The `storage-migration` lens cites `UpdateCustomFieldRequest.cs:30-39`; the file is 18 lines long. Correct anchors are in §1 T2 below.

---

## 1. TASK DECOMPOSITION

Ordered. Each task states deliverable, exact files, and the independent-rejection axis that justifies it being its own task.

### T1 — Storage: enum, entity, EF config, three-provider migration ⚠️ **HIGHEST RISK**

**Delivers:** `ValidatorKind` enum, two nullable columns on `CustomField`, six migration files + three rewritten snapshots.

**Files:**
- NEW `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Enums/ValidatorKind.cs`
- EDIT `.../CustomFields.Domain/Entities/CustomField.cs` — insert after line 40 (`public string? Options`), before line 42 (`SortOrder`). Do **not** touch line 43's "do not redeclare IsActive" comment.
- EDIT `.../CustomFields.Infrastructure/Persistence/Configurations/CustomFieldConfiguration.cs` — insert after line 41 (`.HasMaxLength(4000)` for Options), before line 43's unique-index comment.
- GENERATED: 6 files + 3 snapshots under `.../CustomFields.Infrastructure/Migrations/{PostgreSql,SqlServer,Oracle}/`

**Why its own task:** the migration is mechanically generated *from* the entity + config in the same breath. Splitting them commits a model/snapshot divergence that silently poisons the next unrelated `add-migration` in this module. Conversely nothing downstream compiles without the enum. A reviewer rejects this as one unit (wrong `HasMaxLength`, missing provider, non-additive `Up()`).

**Highest risk because:** it is the batch's only schema change; **two of three providers receive zero automated coverage** (`tests/CustomFields.Application.Tests/TestSupport/CustomFieldsTestDbContextFactory.cs:9-31` runs EF InMemory; `tests/API.IntegrationTests/CustomFields/*` runs Testcontainers Postgres only); the Oracle CLOB cliff (`Core.Infrastructure/Database/DatabaseConventions.cs:159-161`) fires **silently** on both other providers; and a wrong column type requires a second, non-additive migration to repair. Full detail in §2.

---

### T2 — Backend write path: wire surface + definition-time gates (one unit)

**Delivers:** admin can set/clear a validator on a Text field, and *only* legally.

**Files (all positional records / hand-written constructions — omissions compile-fail, they do not silently drop):**
- `.../CustomFields.Application/DTOs/CreateCustomFieldRequest.cs:9-21`
- `.../DTOs/UpdateCustomFieldRequest.cs:9-18`
- `.../DTOs/CustomFieldResponse.cs:8-23`
- `.../DTOs/CustomFieldListResponse.cs:8-21` *(decision — see OQ3; today it omits Options **and** both placeholders)*
- `.../Commands/CustomFieldCommands.cs:12-34` (Create), `:40-54` (Update)
- `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsController.cs:99-111` (Create), `:134-144` (Update)
- `.../Mapping/CustomFieldMappingRule.cs:40-54` (CustomFieldResponse), `:59-70` (CustomFieldListResponse)
- NEW `.../CustomFields.Application/ValueTypes/ValidatorKindOwnership.cs` — static extension on `IValueTypeHandlerRegistry`, returning `Error?`, modelled line-for-line on `SelectOptionsOwnership.cs:51-92`
- EDIT `.../Commands/CreateCustomFieldCommandHandler.cs` — new gate call beside line 137; persistence beside line 167
- EDIT `.../Commands/UpdateCustomFieldCommandHandler.cs` — new gate call beside line 88; persistence beside line 105
- `.../CustomFields.Application/Resources/en.json` + `ar.json` (both, real Arabic)
- NEW `tests/CustomFields.Application.Tests/Commands/CustomFieldValidatorOwnershipDriftTests.cs`, sibling to the existing `CustomFieldOptionsOwnershipDriftTests.cs`

**Three gates, all in the one helper:**
1. **Membership** — `Enum.IsDefined`. The Step 2.4 D1 precedent at `CreateCustomFieldCommandHandler.cs:92-97` is `_registry.TryGet(...)`, which does **not** transfer: there is no registry for `ValidatorKind`. In-repo `Enum.IsDefined` precedent exists at `Entitlements.../ProcessPaymobWebhookCommandHandler.cs:456` and `Identity.../ResumeSignupSessionQueryHandler.cs:54`.
2. **Text-only (D4)** — reject a kind on Number/Boolean/Date/Select. Create reads `request.ValueType` (`:137`); **Update must read `entity.ValueType`** (`:88`, `:105`) — `UpdateCustomFieldCommand` carries no ValueType at all (`CustomFieldCommands.cs:40-49`).
3. **Kind/param compatibility** — the 7 no-param kinds reject a non-blank param; the 6 param kinds require one plus per-kind shape validation. Use `string.IsNullOrWhiteSpace`, exactly as `SelectOptionsOwnership.cs:79` does.

**Why one task:** DTOs without gates is a shippable-looking half-open door (an admin could attach a validator to a Number field for one commit). A reviewer rejects or approves "validators can now be configured, safely" as a unit.

---

### T3 — Validator execution harness inside `TextValueTypeHandler.Validate` (+ `SwiftBic` as proof)

**Delivers:** the D3 guardrail — ordering, timed regex, fail-closed, exhaustive dispatch — proven end-to-end by exactly one preset that needs no checksum and no jurisdiction judgment.

**Files:**
- EDIT `.../CustomFields.Application/ValueTypes/TextValueTypeHandler.cs` — dispatch inserted **after** line 57 (the existing `MaxTextLength` rejection) and **before** line 59 (`return text;`)
- NEW `.../CustomFields.Application/ValueTypes/ValidatorPresets.cs` (or equivalent) — the pattern table + timed-execution helper
- `Resources/en.json` + `ar.json` — generic-failure and timeout keys
- EDIT `tests/CustomFields.Application.Tests/ValueTypes/TextValueTypeHandlerTests.cs`

**Why its own task:** the harness is rejectable on axes entirely independent of any format's correctness — timeout value, `Compiled` vs `NonBacktracking`, whether the `switch` default rejects, whether the timeout is wired at construction. Shipping it with one hard-spec preset (ISO 9362, pure regex) makes those axes reviewable in isolation. Detail in §4.

---

### T4 — Checksum presets: `Iban`, `Imei`

ISO 13616 mod-97 and Luhn. Both hand-written — `CustomFields.Application.csproj:15-23` references only `CustomFields.Domain`, `Core.Application`, `Microsoft.EntityFrameworkCore` 10.0.0. **Why separate:** a reviewer can reject "your mod-97 is wrong" without touching the harness or the jurisdiction presets. Each needs its published spec cited in the code comment.

### T5 — Jurisdiction presets: `EgyptianNationalId`, `SaudiNationalId`, `EmiratiNationalId`, `VehiclePlate`

**Why separate from T4:** these are the four members most likely to draw "that format is wrong for my country" review rejection, and `VehiclePlate` is explicitly a judgment call, not a spec (`Pre_Plan_Analysis.md:98` — "the doc doesn't specify per-jurisdiction formats and inventing one would be guessing"). Grouping them isolates the contestable set.

### T6 — Param-shape presets: `NumericRange`, `LengthRange`, `OneOfList`, `WildcardContains`, `WildcardStartsWith`

**Why separate:** these share one concern the fixed-format presets do not have — parsing `ValidatorParam` at *value-validation* time, and deciding what happens when a stored param is malformed (OQ7). **Note: none of these five needs a regex at all** — numeric parse, length compare, list membership, `string.Contains`/`StartsWith` with `StringComparison.Ordinal`. They should bypass the T3 timeout harness entirely; say so explicitly or an implementer will route them through it.

### T7 — `PostalCode` + country handling

**Why separate:** it is the only preset with a missing dependency. There is **no ISO 3166 registry in the codebase**: `Core.Application/Helpers/CountryCurrencyMap.cs:5-12` is a ~40-entry map documented as signup-UX-only, and `GeoIpApplicationHelper.cs:42-47` is a private 2-letter shape check. `src/Core/Core.Domain/Enums/` has no Country type. A reviewer can reject the country-coverage decision without rejecting any other preset.

### T8 — Frontend catalog: `validatorKindRegistry.ts` + completeness test

**Files:** NEW `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/validatorKindRegistry.ts` and `validatorKindRegistry.test.ts`. Mirror the verified triad in `valueTypeRegistry.ts` — union re-export (`:38`/`:40`), entry interface (`:49-71`), `Record<Union, Entry>` (`:97-133`), `getXCatalogEntry(type: string): Entry | undefined` (`:149-151`), `ALL_X: readonly Union[]` (`:158-164`). Member strings must be the exact C# names (`JsonStringEnumConverter`, `ServiceExtensions.cs:57`).

### T9 — Frontend read path (edit-form prefill)

**Files:** `.../custom-field/src/data/models/CustomFieldModel.ts` — `CustomFieldJson:36-51`, ctor `:96-112` (**15 positional params**, optionals at the tail), `fromJson:117-135`, `fromListJson:142-158` (passes only 13 args, so new tail params default `undefined` — correct), `toJson:163-180`; `.../data/mappers/CustomFieldMapper.ts`; `.../domain/entities/CustomField.ts`. **Before T10** — the edit form's `initialValues` reads `item.validatorKind`.

### T10 — Frontend admin forms + i18n

**Files:** `.../presentation/views/CustomFieldListView.tsx` — createFields after `:245`, editFields after `:335`, `createInitialValues:353-369`, `editInitialValues:370-381`, useMemo deps `:414-425`; `.../custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx` — fields after `:111`, `initialValues:146-153`, deps `:127`; the **two write seams** `.../presentation/viewmodels/useCustomFieldViewModel.ts:45-52` and `InlineAddCustomFieldDialog.tsx:156` (empty-string normalization — see TRAP 1); locales `.../custom-field/locales/custom-field.en.ts` (blocks at `:14-28`, `:31-39`, new block near `:53-60`) and `custom-field.ar.ts`.

### T11 — Testcontainers-Postgres integration test

NEW file under `tests/API.IntegrationTests/CustomFields/`. Proves the columns round-trip, the gates return 422, and a validator rejects a bad value end-to-end. **Why separate:** it is the only automated proof that any of the DDL is real.

### T12 — Docs + ledger + design-spec closure

`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, the design spec, `guides/workspace_custom_fields_guide.md` (open ledger task #10; **re-read immediately before editing — concurrently edited**), `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/modules/custom-fields/custom-fields-overview.ts`.

---

## 2. THE MIGRATION TASK (T1) IN DETAIL

### 2.1 Exact source edits

`CustomField.cs`, after line 40:
```
public ValidatorKind? ValidatorKind { get; set; }
public string? ValidatorParam { get; set; }
```

`CustomFieldConfiguration.cs`, after line 41:
```
builder.Property(e => e.ValidatorKind);                       // nullable — NO .IsRequired(), NO HasConversion
builder.Property(e => e.ValidatorParam).HasMaxLength(N);      // N MUST be explicit and <= 4000
```

`ValidatorKind` gets **no** `HasConversion<string>()` — house pattern is int. Verified: `CustomFieldConfiguration.cs:37-38` configures `ValueType` with bare `.IsRequired()` and the three snapshots render it as `integer` / `int` / `NUMBER(10)` (`{Provider}CustomFieldsDbContextModelSnapshot.cs:190-192` in each folder). Enum member values **must be explicitly assigned `0..12`** — they are persisted as integers, so member order is frozen forever.

### 2.2 Exact command

```
scripe db add-migration AddCustomFieldValidator -m CustomFields
```

Omitting `-p` is what fans out. Verified: `SCRIPE-Dev-Tools/scripe-cli/src/registrars/database.ts:14-22` (arg `<name>`, `requiredOption -m/--module`, optional `-p`, `-e`); `src/commands/db.ts:10` `const PROVIDERS = ["SqlServer", "Oracle", "PostgreSql"]`, `:16-24` `resolveProviders` returns all when `-p` is absent, `:41-49` per-provider `dotnet ef migrations add <name> --project <Module>.Infrastructure --startup-project <Host/API> --context {Provider}CustomFieldsDbContext --output-dir Migrations/{Provider}`.

Apply (local Postgres is what is actually reachable, per ledger row W1-9a):
```
scripe db update -m CustomFields
```
(`registrars/database.ts:33-46`; `--confirm` required only for Production.)

### 2.3 Exact expected output — 9 files touched

6 new (`.cs` + `.Designer.cs` × 3) plus 3 rewritten `{Provider}CustomFieldsDbContextModelSnapshot.cs`.

Verbatim shape, from `AddCustomFieldPlaceholders` (read in full during this pass). **Columns are emitted alphabetically** — `placeholder_ar` precedes `placeholder_en` in all three files, so expect `validator_kind` before `validator_param`.

**PostgreSql** (`Migrations/PostgreSql/<ts>_AddCustomFieldValidator.cs`), mirroring `20260814140828_AddCustomFieldPlaceholders.cs:13-25`:
```
AddColumn<int>   (name: "validator_kind",  table: "custom_fields", type: "integer",                    nullable: true);
AddColumn<string>(name: "validator_param", table: "custom_fields", type: "character varying(N)", maxLength: N, nullable: true);
```
**SqlServer**, mirroring `20260814140803_AddCustomFieldPlaceholders.cs:13-25`:
```
AddColumn<int>   (name: "ValidatorKind",  table: "CustomFields", type: "int",           nullable: true);
AddColumn<string>(name: "ValidatorParam", table: "CustomFields", type: "nvarchar(N)", maxLength: N, nullable: true);
```
**Oracle**, mirroring `20260814140816_AddCustomFieldPlaceholders.cs:13-25`:
```
AddColumn<int>   (name: "VALIDATOR_KIND",  table: "CUSTOM_FIELDS", type: "NUMBER(10)",   nullable: true);
AddColumn<string>(name: "VALIDATOR_PARAM", table: "CUSTOM_FIELDS", type: "VARCHAR2(N)", maxLength: N, nullable: true);
```

Names are machine-generated, never hand-authored: `Core.Infrastructure/Database/DatabaseConventions.cs:107-115` (`Oracle => ToSnakeCase().ToUpperInvariant()`, `PostgreSql => ToSnakeCase()`, `_ => ToPascalCase()`), `ToSnakeCase` at `:170-180`.

Nullable-int → provider-type mapping confirmed against a real cross-module precedent: `Entitlements.../Oracle/OracleEntitlementsDbContextModelSnapshot.cs:2082-2084` renders `Property<int?>("FromStatus")` as `NUMBER(10)`; PostgreSql `:2082-2084` → `integer`; SqlServer `:2083-2085` → `int`. The `AddColumn<int>(..., nullable: true)` migration shape (no `maxLength`, no `defaultValue`) is at `Entitlements.../Oracle/20260611235035_AddStripeColumnsAndPromoRework.cs:23-25`.

Expected snapshot delta in each of the 3 files: two new `b.Property<...>` blocks inside the `CustomField` entity block, alongside the existing `Options` block at `:167-170`.

### 2.4 What to verify, per provider

**All three:** exact column name in the provider's dialect (above); `nullable: true` on both; `Down()` is exactly two `DropColumn` calls; the snapshot's `CustomField` block gained both properties.

**PostgreSql only** — the one provider with executable proof: run `scripe db update -m CustomFields`, then confirm the columns exist and round-trip via the T11 integration test.

**SqlServer** — verify `nvarchar(N)` with `N <= 4000` (above 4000 you want `nvarchar(max)`, which is *not* what `HasMaxLength` produces and would signal a config error).

**Oracle** — the load-bearing check: `type: "VARCHAR2(N)"`, **never `"CLOB"`**. `DatabaseConventions.cs:153-168`: `if (maxLength == null || maxLength > 4000) SetColumnType("CLOB"); else SetColumnType($"VARCHAR2({maxLength})")`. A missing or >4000 `HasMaxLength` produces a CLOB on Oracle *and nothing observable on the other two providers or in any test*. This cliff has already fired once in this exact module by design — `FieldVersionConfiguration.cs:18-20` documents `ConfigJson` as deliberately unbounded, rendering CLOB / `text` / `nvarchar(max)`.

### 2.5 What makes it purely additive — and what would break that

**Additive iff:** every `Up()` contains only `AddColumn` calls; both columns are `nullable: true`; neither carries a `defaultValue`; no `AlterColumn`, `DropColumn`, `DropTable`, `RenameColumn`, `RenameTable`, `CreateIndex`, or `DropIndex` appears anywhere in `Up()`; and the only `DropColumn` calls in the file are inside `Down()`.

**Concrete verification step for the plan (this is the discipline ledger row W1-9a used):** grep each of the three migration `.cs` files for `DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|CreateIndex|DropIndex` and confirm every hit is inside `Down()`.

**What would make it NON-additive — a reviewer should check for each:**
- `.IsRequired()` on either property → EF emits a `defaultValue`, rewriting every existing row.
- Adding either column to the existing unique index (`CustomFieldConfiguration.cs:45-46`) → `DropIndex` + `CreateIndex` in `Up()`.
- Any unrelated model drift already sitting in the tree → EF folds it into this migration's `Up()` as `AlterColumn`s. **Confirm `git status` on `SCRIPE-Backend` is clean before generating** (it is, at `ea937297`).
- Naming the enum property something that collides with an existing column after snake-casing.
- A CLOB on Oracle: not non-additive on its own, but unfixable additively — Oracle cannot `ALTER` VARCHAR2↔CLOB in place, so repairing it needs a create/copy/drop/rename sequence.

### 2.6 Partial-generation hazard

`db.ts:58-61` calls `process.exit(1)` on the first provider that fails, **after** earlier providers' files are already written. Iteration order is SqlServer → Oracle → PostgreSql. A partial commit builds clean and passes every test (tests touch Postgres only) and stays invisible until someone deploys to the missing provider. **Explicitly verify all 3 pairs + all 3 snapshot diffs exist before committing.**

### 2.7 Do not "fix" the apparent folder asymmetry

Verified by directory listing: PostgreSql and Oracle each hold 6 migrations (13 files), SqlServer holds 5 (11 files) — SqlServer has no `SnakeCaseNamingConventionCatchup` because it is natively PascalCase. Per-provider timestamps for the same logical migration also differ (`AddFieldDefinitionIsActive`: SqlServer `20260816193851`, Oracle `20260816193903`, PostgreSql `20260816193914`). Neither is drift; `reports/SCRIPE_CustomFields_Wave1_Closure_Feasibility_Ruling.md:212` records that file-count parity fails permanently here. **Do not use file-count parity as the verification gate.**

---

## 3. REUSE INVENTORY — all 13 presets

Backend `Regex` count inside `src/Modules/CustomFields` and `tests/CustomFields.Application.Tests`: **zero** (grep, `obj/`/`bin/` excluded). This step introduces the module's first regex.

| # | Preset | Reuse verdict |
|---|---|---|
| 1 | `Iban` | **No existing implementation.** No mod-97 anywhere in the backend. `SCRIPE-Frontend/src/core/common/validation.ts:140` has a shape-only `IBAN` pattern with no checksum, and it is dead code (module has 3 importers — `core/hooks/use-validation.ts:9`, `modules/shared/auth/core/domain/entities/Auth.ts:11`, `.../use-login-viewmodel.ts:8` — none imports `iban()`). Cite as a style reference at most. |
| 2 | `EgyptianNationalId` | **No existing implementation.** Nothing in the backend validates a national ID. `Identity.Domain/Entities/User.cs:25` stores `NationalId` as a bare `string?`, configured `HasMaxLength(50)` at `Identity.Infrastructure/.../UserConfiguration.cs:30`, with no format check. |
| 3 | `SaudiNationalId` | **No existing implementation.** Same as above. |
| 4 | `EmiratiNationalId` | **No existing implementation.** Same as above. |
| 5 | `Imei` | **No existing implementation.** No Luhn anywhere in either repo (grep `luhn` — zero hits, case-insensitive). |
| 6 | `SwiftBic` | **No backend implementation.** One frontend pattern worth citing: `validation.ts:139` `SWIFT_CODE: /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/` — structurally correct per ISO 9362, but TypeScript, dead, and on the wrong side of the security boundary (S-1: server-side is the boundary). |
| 7 | `VehiclePlate` | **No existing implementation.** Zero hits for `vehiclePlate`/`licensePlate` in either repo. D2 explicitly declines to specify a format. |
| 8 | `PostalCode` | **No existing implementation, and no country registry to parameterize against.** Only two country artifacts exist: `Core.Application/Helpers/CountryCurrencyMap.cs:13` (~40-entry alpha-2→Currency dict, doc-commented at `:5-12` as signup-UX-only, `Resolve()` at `:64-69` falls back to USD) and the private shape check `GeoIpApplicationHelper.cs:42-47` (`code.Length != 2 … code.All(char.IsLetter)`). `src/Core/Core.Domain/Enums/` has no Country type. Frontend `validation.ts:88` `POSTAL_CODE` is generic `/^[A-Za-z0-9\s-]{3,10}$/`; `:86-87` have US/CA zip patterns. |
| 9 | `NumericRange` | **No existing implementation.** `ErrorCodes.Range = "VALIDATION_RANGE"` exists (`Core.Application/Localization/ErrorCodes.cs:85`); nothing else. Needs no regex. |
| 10 | `LengthRange` | **No existing implementation**, but reuse the *shape* of the one length check that exists: `TextValueTypeHandler.cs:51-57` (`ErrorCodes.MaxLength` + `customFields.values.textTooLong` with `{key}`/`{max}`). `ErrorCodes.MinLength` at `:82`. Needs no regex. |
| 11 | `OneOfList` | **GENUINE REUSE — the only one in the 13.** `CustomFields.Application/Helpers/CustomFieldOptionsParser.cs:27-28`: `(options ?? string.Empty).Split('\n', StringSplitOptions.RemoveEmptyEntries \| StringSplitOptions.TrimEntries)`. Matching convention from `SelectValueTypeHandler.cs:57-59`: `.Trim()` the submitted value, then `!allowed.Contains(text, StringComparer.Ordinal)` — case-**sensitive** by deliberate design (comment at `:52-56`). Caveat: the parser is `internal static` and its doc comment at `:13-14` says "Do not add new call sites outside those two seams" — amend it in the same commit. Needs no regex. |
| 12 | `WildcardContains` | **No existing implementation** — and needs none beyond `string.Contains(param, StringComparison.Ordinal)`. No regex. |
| 13 | `WildcardStartsWith` | **No existing implementation** — `string.StartsWith(param, StringComparison.Ordinal)`. No regex. |

**Net:** only **8 of 13** plausibly need a regex (1–8); presets 9–13 should not touch the T3 harness at all. One real code reuse (`OneOfList`). One usable reference pattern (`SwiftBic`).

---

## 4. THE GUARDRAIL DESIGN (D3 / S-1)

### 4.1 What already exists — the D3 premise is stale

The ruling doc says at `:112` and `:123` that "`Validate` is currently a no-op for Text (`scalar?.ToString()`)." **That is false at HEAD.** `TextValueTypeHandler.cs:47-60` reads:

```csharp
var text = scalar?.ToString();
if (text is not null && text.Length > MaxTextLength)
{
    return Error.Validation(ErrorCodes.MaxLength,
        _l["customFields.values.textTooLong", new { key = definition.Key, max = MaxTextLength }]);
}
return text;
```
with `private const int MaxTextLength = 4000;` at `:62` (declared **below** the method, and `private` — not visible to any other class).

So **D3's "MaxLength before regex" already half-exists.** The plan must say "extend, do not replace." Dropping this check reintroduces the HTTP 500 it was added to prevent — its own doc comment at `:33-37` explains the caller only catches UNIQUE/duplicate.

### 4.2 Required ordering inside `Validate`

1. Existing global 4000 cap (`:51-57`) — stays **first**, unchanged.
2. Per-kind length cap from the preset table — **before** any pattern runs.
3. Kind dispatch (exhaustive `switch` expression, explicit rejecting `default`).
4. Timed pattern/checksum execution; timeout ⇒ `Error.Validation`.

New code goes **below line 57, above line 59**.

**Per-kind caps, grounded in the format specs themselves** (this is the whole point of the pre-check — a 4000-char input must never reach an 11-char anchored pattern): IBAN 34 (ISO 13616 maximum), SWIFT/BIC 11 (ISO 9362), IMEI 15, EG national ID 14, SA national ID 10, AE Emirates ID 18 with separators, PostalCode 16 (widest national format). `VehiclePlate` cap: **NOT ESTABLISHED** — D2 declines to specify a format, so the cap is a judgment call bundled with T5. Presets 9–13 need no cap beyond the `ValidatorParam` column length.

### 4.3 Timeout — there is no house pattern. This is verified, not assumed.

Grep over `SCRIPE-Backend/src` + `/tests`, `obj/`/`bin/` excluded: **zero** hits for `NonBacktracking`, `MatchTimeout`, `RegexMatchTimeoutException`, `REGEX_DEFAULT_MATCH_TIMEOUT`, and **zero** hits for `new Regex(`. Every regex in the codebase runs with `Regex.InfiniteMatchTimeout`.

Two house patterns exist, neither with a timeout:
- **Target-typed static field (~14 sites):** `private static readonly Regex EventKeyPattern = new(@"^[a-z][a-z0-9._]{1,99}$", RegexOptions.Compiled);` — `Core.Application/Features/Webhooks/Validators/WebhookValidators.cs:21` and `:57`; also `Marketplace.Infrastructure/Services/ManifestSecurityScanner.cs:21,25,29,33`, `Communication.Infrastructure/Services/SmtpEmailSender.cs:208-218`, `Core.Application/Emails/ScripeEmailTheme.cs:315,318`, `Entitlements.../TenantBrandedEmailTheme.cs:73,76`.
- **Source-generated (6 sites):** `[GeneratedRegex(...)]` — `Host/API/Extensions/SlugifyParameterTransformer.cs:29`, `Identity.../CheckSubdomainAvailabilityQueryHandler.cs:147`, `Identity.../DashboardThemeJsonValidator.cs:170`, `Entitlements.../UserSubscriptionPaymentEmailHandler.cs:639,642,645`. None supplies `MatchTimeoutMilliseconds`.

**Proposal, with reasoning:**

```csharp
private static readonly Regex SwiftBicPattern = new(
    @"^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$",
    RegexOptions.Compiled | RegexOptions.CultureInvariant | RegexOptions.ExplicitCapture,
    ValidatorMatchTimeout);
```

- **Explicit constructor, not `[GeneratedRegex]`.** The attribute *does* accept `MatchTimeoutMilliseconds`, but all 6 in-repo uses omit it. A `[GeneratedRegex]` written from house habit ships the guardrail as a silent no-op. The explicit third argument makes the timeout visible and unmissable at the declaration site.
- **`RegexOptions.Compiled`: follow the house (14 sites use it).** These are `static readonly`, long-lived, and hit on every save. Compiled does not defeat `matchTimeout`.
- **Do NOT use `RegexOptions.NonBacktracking`.** It forbids lookarounds and backreferences; several published IBAN/plate/postal patterns use them. An incompatible pattern throws `ArgumentException` at static-field initialization, which surfaces as a `TypeInitializationException` on first resolution of `TextValueTypeHandler` — an opaque HTTP 500 on *every* custom-field save, not a validation error. The ruling doc's own §1.1 (`:22-25`) already records that `NonBacktracking` was never a real control here anyway.
- **`CultureInvariant`** because these are ASCII format checks; **`ExplicitCapture`** because no pattern needs numbered groups.
- **Timeout value.** No in-repo precedent, and the ruling doc `:160-161` defers the number to plan time. Grounded recommendation: **100 ms**. Justification from this system's own constraints, not from an external benchmark — after step 2 of the ordering, every input reaching a pattern is ≤34 characters against an anchored, developer-owned pattern, so real match time is microseconds; 100 ms is three-plus orders of magnitude of headroom; and since `Validate` runs once per populated field inside one synchronous save loop (`SaveEntityCustomFieldValuesCommandHandler.cs:239-261`), the pathological worst case across a many-field record stays sub-second. Flag the exact number as OQ5 — it is a judgment call, and I will not present it as a repo fact.

### 4.4 Fail-closed

```csharp
try { if (!pattern.IsMatch(text)) return Error.Validation(...); }
catch (RegexMatchTimeoutException) { /* log Warning */ return Error.Validation(...); }
```

- Must be `Error.Validation`, not `Error.Problem`: `Core.Application/Common/ErrorResponse.cs:52` maps `ErrorType.Validation => 422`; anything else lands on 500. Chain: handler `return validated.Error;` (`SaveEntityCustomFieldValuesCommandHandler.cs:258`) → `CustomFieldValuesController.cs:110` `this.ErrorResult(result.Error)` → `Host/API/Extensions/ErrorResultExtensions.cs:27-31` → `ErrorResponse.FromError`.
- An **uncaught** exception is not a 422: the only `catch` in the save handler wraps `await _unitOfWork.SaveChangesAsync(ct);` alone (`:347-354`) and filters on `DbUpdateException` with UNIQUE/duplicate in the inner message. Anything from the validation loop escapes to the global handler as a 500.
- **Logging costs a constructor change.** `TextValueTypeHandler`'s only ctor is `public TextValueTypeHandler(ILocalizer localizer) => _l = localizer;` (`:14-16`). Adding `ILogger` changes `DependencyInjection.cs:43` and every `new(_localizer)` in `tests/CustomFields.Application.Tests/ValueTypes/*.cs`. The module's precedent for "expected but noteworthy" is `LogWarning` (`SaveEntityCustomFieldValuesCommandHandler.cs:375-378`).

### 4.5 Exhaustive dispatch with a rejecting default

`ServiceExtensions.cs:57` registers `new JsonStringEnumConverter()` with **no arguments**, so `AllowIntegerValues` defaults true. A `switch` with no `default`, or a `default` that falls through to "no validator applied," **fails open** — directly violating S-1. The `default` arm must return `Error.Validation`.

### 4.6 Error codes and i18n

No new `ErrorCodes` member is needed. Available (`Core.Application/Localization/ErrorCodes.cs`): `ValidationFailed:73`, `Required:76`, `MaxLength:79`, `MinLength:82`, `Range:85`, `InvalidFormat:91`. Use `InvalidFormat` for pattern/checksum failure and timeout, `Range` for `NumericRange`, `MaxLength`/`MinLength` for `LengthRange`.

New keys go under `customFields.values.*` in **both** `Resources/en.json` and `Resources/ar.json` (both currently 40 lines, keys aligned line-for-line at `:25-38`). Convention: lowerCamelCase leaf, quote the key as `'{key}'`, end with a period. Interpolation is `{propertyName}` replaced by reflection over an anonymous object, case-insensitively — `Core.Infrastructure/Localization/JsonStringLocalizer.cs:337-339` — **not** `string.Format`. Nested JSON is flattened to dot keys at load (`JsonStringLocalizer.cs:275-293`). There is **no automated en/ar key-parity test** (`tests/API.IntegrationTests/LocalizationTests.cs:136-142` only exercises the loader against a temp FakeModule), so a missing Arabic key fails silently at runtime, returning the raw key as the message.

---

## 5. OPEN QUESTIONS — resolve before writing the plan

**OQ1 — `ValidatorParam` `HasMaxLength(N)`.** *Recommend 4000.* It matches `Options` (`CustomFieldConfiguration.cs:41`), which is the same shape of data for `OneOfList`, and 4000 is exactly the Oracle `VARCHAR2` ceiling before the CLOB cliff. A smaller cap silently truncates the OneOfList use case. Whatever is chosen must also be the `[MaxLength(N)]` on both request DTOs. Caveat to state in the plan: on Oracle, 4000 is *bytes*, not characters (§6 TRAP 4).

**OQ2 — Is `ValidatorKind` editable post-creation?** *Recommend yes* — accept it on `UpdateCustomFieldRequest`/`UpdateCustomFieldCommand`. The ruling doc's own §3 (`:162-165`) says "very likely yes," and the in-module precedent is that `Options` is editable while `ValueType` is not.

**OQ3 — Does `CustomFieldListResponse` carry `validatorKind`?** *Recommend no.* It already omits `Options` **and** both placeholders (`CustomFieldListResponse.cs:8-21`), and `CustomFieldModel.fromListJson:142-158` passes literal `null, null` for `options`/`modifiedAt` with the doc comment at `:137-141` calling the list response "deliberately form-population-free." Adding it forces a `fromListJson` change and buys only a list badge. Decide explicitly — it is a fork, not an oversight.

**OQ4 — Empty-string handling on the wire.** *This is the sharpest one — recommend normalizing at three points.* See TRAP 1; a `validatorKind: ""` is not merely ugly, it is a deserialization failure. Normalize `"" → null`/omit at `useCustomFieldViewModel.ts:45-52` and `InlineAddCustomFieldDialog.tsx:156`; and server-side coerce `ValidatorParam` `""` → `null` before persistence, using `IsNullOrWhiteSpace` in every param gate (as `SelectOptionsOwnership.cs:79` already does).

**OQ5 — Timeout value and RegexOptions.** *Recommend 100 ms, `Compiled | CultureInvariant | ExplicitCapture`, explicit constructor, explicitly NOT `NonBacktracking`.* Reasoning in §4.3. The number itself is a judgment call, not a repo fact.

**OQ6 — i18n key granularity.** *Recommend per-kind keys.* The existing block uses one key per failure mode (`selectInvalidOption`, `numberExpected`, `textTooLong`, `booleanExpected`, `dateExpected`). Budget ≈13 value-time keys + 1 timeout key + ~4 definition-time keys (`unsupportedValidatorKind`, `validatorKindNotAllowed`, `validatorParamRequired`, `validatorParamNotAllowed`) × 2 files.

**OQ7 — Behavior on a malformed *stored* `ValidatorParam` at value-validation time** (e.g. `"abc,def"` for `NumericRange`, from a direct DB edit or an older admin build). *Recommend fail-closed* — reject the value, per S-1 — and pin it with a test. The alternative (treat as no validator) fails open. Must not throw: an exception here is a 500 (§4.4).

**OQ8 — May `OneOfList` call `CustomFieldOptionsParser.ParseOptions`?** *Recommend yes*, and amend the prohibition comment at `CustomFieldOptionsParser.cs:13-14` in the same commit to name the new seam. It is `internal static` in `CustomFields.Application.Helpers`, and `SelectValueTypeHandler.cs:3,58` is the existing in-assembly caller, so the access works. Also decide `OneOfList`'s comparison: *recommend `StringComparer.Ordinal`*, matching `SelectValueTypeHandler.cs:57-59`'s deliberate case-sensitivity — diverging creates a visible inconsistency between two near-identical features in one module.

**OQ9 — `PostalCode` country coverage.** *Recommend:* validate at **definition time** that the param is 2 ASCII letters (mirroring `GeoIpApplicationHelper.cs:42-47`) **and** is a country the preset table actually has a pattern for; reject unknown countries there with a clear error. Do **not** let an unknown country pass silently at value time — that fails open. Which countries ship in v1 is **NOT ESTABLISHED** by any source; it needs an explicit decision.

**OQ10 — Retro-validation of existing values.** `Validate` has exactly **one** production call site (`SaveEntityCustomFieldValuesCommandHandler.cs:255`, confirmed by solution-wide grep). Nothing re-validates history. Attaching a validator to an already-populated Text field silently leaves invalid data in place. *Recommend explicitly out of scope*, stated in the plan text so it is an accepted deviation rather than an oversight.

**OQ11 — `VehiclePlate` format.** **NOT ESTABLISHED.** D2 (`:98`) says "ship a single reasonable format now." *Recommend a deliberately permissive pattern* (alphanumeric plus space/hyphen, length-capped) with a comment saying so — a wrong strict format is a tenant-blocking bug with no workaround.

**OQ12 — Does `TextValueTypeHandler` gain an `ILogger`?** *Recommend yes* if fail-closed timeouts are to be observable. Blast radius: `DependencyInjection.cs:43` plus every `CreateHandler() => new(_localizer)` in the ValueTypes test folder.

---

## 6. TRAPS

**TRAP 1 — `validatorKind: ""` will not 422; it will 400, and the normalization you think exists does not apply here.** The `"" → null` coercion at `generic-crud-view.tsx:625` applies **only** to namespaced custom-field *values*; its own comment at `:623-624` reads "Deliberately NOT applied to entityData below: the screen's own fields keep whatever they submit today." The admin definition form's fields go through `entityData`. Meanwhile `generic-form.tsx:378` builds `submitData` from the **entire** `formData` spread — `isVisible` only filters rendering (`:550`) and the required check (`:351`), never the payload. So a `createInitialValues` entry of `validatorKind: ""` reaches the API verbatim, and `JsonStringEnumConverter` cannot map `""` onto a `ValidatorKind?` (it is neither JSON `null` nor a member name) — the request fails model binding. `options: ""` survives today only because `Options` is `string?`. *(The exact status code from this repo's model-binding pipeline is **NOT ESTABLISHED** — I did not run the API. The deserialization failure itself is certain from the converter's contract.)* Note `InlineAddCustomFieldDialog.tsx:146-153` sidesteps this for `options` by **omitting** it from `initialValues`, while `CustomFieldListView.tsx:361` includes `options: ""` — two different existing conventions in the same feature.

**TRAP 2 — Out-of-range enum integers deserialize cleanly and, with a nullable enum, fail open.** `ServiceExtensions.cs:57` registers `new JsonStringEnumConverter()` with no arguments ⇒ `AllowIntegerValues = true`. `CreateCustomFieldCommandHandler.cs:76-91` documents this from a real end-to-end investigation. `{"validatorKind": 999}` reaches the handler untouched. `999` is neither null nor a valid member, so a `switch` without a rejecting `default` silently applies **no** validator. The Step 2.4 guard is **not** a template here: it is `_registry.TryGet(...)` (`:92-97`), and no registry exists for `ValidatorKind`. Use `Enum.IsDefined` (precedent: `ProcessPaymobWebhookCommandHandler.cs:456`, `ResumeSignupSessionQueryHandler.cs:54`).

**TRAP 3 — Update reads the entity, Create reads the request.** `UpdateCustomFieldCommand` has no `ValueType` (`CustomFieldCommands.cs:40-49`); the handler reads `entity.ValueType` at `:88` and `:105`. A Text-only gate written symmetrically with Create (`:137`, `request.ValueType`) compiles and passes unit tests while checking the wrong source. Worse: the **edit form does** carry `valueType` as a hidden field (`CustomFieldListView.tsx:291`) purely for client-side `isVisible`, so trusting a request-supplied ValueType on Update would let an admin attach a validator to a Number field by editing the hidden input. `SelectOptionsOwnership.cs:32-42` records that this exact Create/Update asymmetry already bit this module once.

**TRAP 4 — Oracle `VARCHAR2(N)` is N *bytes*, not N characters.** `TextValueTypeHandler.cs:38-45` documents that `NLS_LENGTH_SEMANTICS=CHAR` is set nowhere in this codebase, so Arabic text trips `ORA-12899` well below N characters. Any C#-side length check on `ValidatorParam` is a character count and is therefore **not** a sufficient database guard on Oracle. An Arabic `OneOfList` inherits this defect directly.

**TRAP 5 — Oracle coerces `''` to `NULL` on write.** A `ValidatorParam` submitted as `""` persists as `""` on PostgreSql/SqlServer but as `NULL` on Oracle. A "parameterized kind must have a param" invariant checked only at write time holds on two providers and is violated on the third after a round-trip. There is **no** empty-string normalization anywhere in the CustomFields backend write path (`CreateCustomFieldCommandHandler.cs:167` and `UpdateCustomFieldCommandHandler.cs:105` pass `request.Options` through verbatim). Normalize `"" → null` server-side and use `IsNullOrWhiteSpace` in every gate.

**TRAP 6 — The twin dual-write trap, in both directions.** Every other `CustomField`-declared column is mirrored into the `FieldDefinition`/`FieldVersion` twin (`FieldDefinitionBundleBuilder.cs:58-99`; Update mirror at `UpdateCustomFieldCommandHandler.cs:113-121`, `:136-138`, `:159-214`; repair at `RepairFieldDefinitionTwinsCommandHandler.cs:150-208`). An implementer pattern-matching on that will reach for `FieldVersion.ConfigJson` — **exactly what D1 forbids**, and it is unconditionally set to `null` at `FieldDefinitionBundleBuilder.cs:89`. `FieldVersion.cs:19-66` has no validator-shaped member at all. The opposite failure is quieter: correctly skipping the mirror makes these the module's **first unmirrored `CustomField` columns**, and Step 1.5 Part B's eventual column-drop cutover will lose them unless someone carries them forward. **Name both failure modes in the plan text; do not merely resolve them.** Reconciliation is unaffected either way — `ReconcileEntityFieldValuesQueryHandler.cs:168-170`, `:333-350` compares value rows, never definition columns — say so, so a reviewer does not re-derive it.

**TRAP 7 — Do not hand-copy the gate a third time.** `SelectOptionsOwnership.cs:8-49` documents collapsing seven duplicated `== CustomFieldValueType.Select` sites into one helper, backed by the pinning test `tests/CustomFields.Application.Tests/Commands/CustomFieldOptionsOwnershipDriftTests.cs`. A validator gate would need Create, Update, and (if ever mirrored) Repair. Extract to one static helper **from the first commit**, with its own drift test.

**TRAP 8 — The frontend guard-count pinning test, stated precisely.** `CustomFieldListView.unsetValueTypeVisibility.test.ts:95-115` reads the **real source text** of both admin form files and asserts exact counts: 4 `hasPlaceholder` + 2 `hasOptions` in `CustomFieldListView.tsx`; 2 + 1 in `InlineAddCustomFieldDialog.tsx`. The regexes are literally `/hasPlaceholder\s*\?\?\s*(\w+)/g` and `/hasOptions\s*\?\?\s*(\w+)/g`, so a differently-named predicate (e.g. `?.fieldConfigType === "text"`, or a new `hasValidator` flag) does **not** trip it. Only reusing those two exact names immediately followed by `??` breaks the counts. This is narrower than the input research implied — but verify it deliberately rather than by luck.

**TRAP 9 — `Validate` is never called for empty or whitespace values.** `SaveEntityCustomFieldValuesCommandHandler.cs:253` gates the call behind `if (!handler.IsEmpty(scalar))`, and `TextValueTypeHandler.IsEmpty` (`:30-31`) returns true for `null` **and** any all-whitespace string. A Text field with an IBAN validator silently accepts `"   "` unless `IsRequired` is also set. Any test asserting "blank fails the IBAN validator" will fail. Emptiness is `IsRequired`'s job — state it.

**TRAP 10 — A throwing `static readonly Regex` is a 500 on every save, not a validation error.** If a pattern fails to construct (bad syntax, or a lookaround under `NonBacktracking`), the `ArgumentException` surfaces as `TypeInitializationException` on first touch of `TextValueTypeHandler` — inside a Scoped DI resolution, i.e. an opaque 500 on *every* custom-field save, including fields with no validator. Add a startup or unit test that touches all 13 preset entries.

**TRAP 11 — Fail-closed is easy to get backwards.** `RegexMatchTimeoutException` is thrown **only** if the timeout was passed to the `Regex` **constructor** (or to a static overload). A `Regex` built without it ignores any ambient cancellation entirely; a `CancellationToken` cannot interrupt a running `Regex.Match`. Verify the timeout is actually wired at construction, not assumed.

**TRAP 12 — Positional records and a 15-argument constructor.** All six backend DTOs/commands are positional records. `CustomFieldModel`'s constructor (`CustomFieldModel.ts:96-112`) takes 15 positional params with optionals in a non-obvious tail order (`labelAr`, `options`, `modifiedAt`, `isGlobal`, `placeholderEn`, `placeholderAr`), and `fromJson:117-135` passes a literal `undefined` in the `isGlobal` slot while `fromListJson:142-158` passes bare `null, null`. **Append** new params at the tail (positions 16/17); inserting anywhere else silently misaligns adjacent `string | null | undefined` arguments that TypeScript will not always catch.

**TRAP 13 — Scoped, not Singleton.** `DependencyInjection.cs:23-39` documents that all five handlers are `AddScoped` specifically because they inject the Scoped `ILocalizer`; Singleton would be a captive-dependency bug that pins the first request's language for the app's lifetime. Any new collaborator (preset table, clock, options) must not break this.

**TRAP 14 — Fail-closed timeouts are indistinguishable from malformed input to the client.** Both return 422 with a validation message. If a preset ever times out on legitimate input, the tenant gets a permanently unsaveable field and a misleading message, with no server-side signal. Pair the fail-closed return with a `LogWarning` — the module's established pattern for "expected but noteworthy" is `SaveEntityCustomFieldValuesCommandHandler.cs:375-378`.

**TRAP 15 — Neither new column is searchable.** `CustomFields.Domain/Specifications/CustomFieldSearchSpec.cs:18-23` matches only `Key`, `LabelEn`, `LabelAr`, `EntityTypeKey`. If anyone expects to filter the admin list by validator, that is unbuilt work.

---

## 7. EXPLICIT NON-ESTABLISHED ITEMS

- The HTTP status code this repo's model-binding pipeline returns for a `""`→nullable-enum deserialization failure (the failure itself is certain; the code is not — I did not run the API).
- The `VehiclePlate` format. D2 declines to specify one.
- Which countries `PostalCode` ships patterns for in v1.
- Any externally-benchmarked regex timeout default. The 100 ms recommendation is derived from this system's own input caps and call pattern, not from a cited comparable system; the ruling doc (`:160-161`) asks for external grounding that this pass did not perform.
- Whether Oracle or SqlServer DDL for this migration is correct beyond structural inspection of the generated files — no automated path exists to prove it. Precedent for a real cross-provider DDL failure invisible to the other two: ledger row 508 records SQL Server error 1785 (multiple cascade paths) on `AddFieldDefinitionVersioningEntities`.