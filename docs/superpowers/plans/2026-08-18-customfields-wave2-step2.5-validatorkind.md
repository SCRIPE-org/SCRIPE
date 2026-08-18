# CustomFields Wave 2 Step 2.5 — Closed `ValidatorKind` Enum Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a closed, developer-curated `ValidatorKind` enum (13 members) with a curated preset library, server-side guardrails, and an admin picker — closing Wave 2's last unbuilt chartered item.

**Architecture:** Two narrow nullable columns on the still-live `CustomField` table (never `FieldVersion.ConfigJson`), a validator dispatch inside the existing `TextValueTypeHandler.Validate`, and an admin-form picker mirroring the shipped `valueTypeRegistry.ts` triad. Text value type only.

**Tech Stack:** .NET 10 / EF Core / CQRS (`SCRIPE-Backend`), React + TypeScript + Vitest (`SCRIPE-Frontend`).

## Required reading before any task

1. **Rulings (settled, not revisitable):** `reports/SCRIPE_CustomFields_Wave2_Step2.5_ValidatorKind_Pre_Plan_Analysis.md` — D1 storage, D2 the 13 members, D3 guardrails, D4 Text-only, D5 admin-form-only, D6 build all 13.
2. **Fact sheet (exact file:line for everything):** `reports/SCRIPE_CustomFields_Wave2_Step2.5_Plan_Ready_Fact_Sheet.md`. Each task below cites the sections it needs. **Read your cited sections; do not re-derive.**

## Global Constraints

- **Three providers.** PostgreSql is primary; SqlServer and Oracle must also work. This step contains the batch's **only** migration.
- **Never reference Claude, Anthropic, or any AI tool** in commits, code, comments, or docs.
- **Never commit secrets.** `appsettings.json` is git-ignored; never stage it.
- **Backend via the `scripe` CLI only** (`scripe build backend`, `scripe test backend`, `scripe db add-migration`, `scripe db update`). Never raw `dotnet build`/`test`. Raw `dotnet ef migrations script` is permitted **only** for read-only DDL inspection, writing output outside the repo.
- **Frontend:** `npm run build`, `npm run test` from `SCRIPE-Frontend` root. Baseline 398/398 across 69 files.
- Backend baseline at plan time: `ea937297`, clean tree, 2224 passed / 0 failed across 21 assemblies.
- Repos are submodules. Commit inside them. **Do not make superproject pointer-bump commits** — the controller does that, after comparing `git ls-tree HEAD <submodule>` against the child's real HEAD.
- Docker unavailable: `tests/API.IntegrationTests/**` must **compile** but will not run. Never imply you ran them.
- An environment auto-commit has twice committed working state unprompted. **Check `git log` before and after each of your own commits** and report anything you did not author.

---

## Rulings this plan locks (resolving the fact sheet's OQ1-OQ12)

| # | Ruling |
|---|---|
| **R1** (OQ1) | `ValidatorParam` is `HasMaxLength(4000)` — matches `Options`, and is exactly Oracle's `VARCHAR2` ceiling before the CLOB cliff. Same value as `[MaxLength(4000)]` on both request DTOs. |
| **R2** (OQ2) | `ValidatorKind` **is** editable post-creation, like `Options`. Accept on Update. |
| **R3** (OQ3) | `CustomFieldListResponse` does **not** carry it. That response deliberately omits `Options` and both placeholders; adding it forces a `fromListJson` change and buys only a list badge. |
| **R4** (OQ4) | Normalize `"" → null` at all three seams: `useCustomFieldViewModel.ts`, `InlineAddCustomFieldDialog.tsx`, and server-side before persistence. Every gate uses `IsNullOrWhiteSpace`. |
| **R5** (OQ5) | Regex timeout **100 ms**; `RegexOptions.Compiled \| CultureInvariant \| ExplicitCapture`; **explicit constructor**, not `[GeneratedRegex]`; explicitly **NOT** `NonBacktracking`. Reasoning in fact sheet §4.3 — the number is a judgment call, documented as such at the declaration site. |
| **R6** (OQ6) | Per-kind i18n keys, matching the existing one-key-per-failure-mode block. |
| **R7** (OQ7) | A malformed **stored** `ValidatorParam` at value-validation time **fails closed** (rejects the value). Must not throw. Pinned by a test. |
| **R8** (OQ8) | `OneOfList` reuses `CustomFieldOptionsParser.ParseOptions`, comparison `StringComparer.Ordinal` matching `SelectValueTypeHandler`. Amend that parser's "no new call sites" comment in the same commit. |
| **R9** (OQ9) | `PostalCode` v1 ships patterns for **EG, SA, US, GB, DE, FR, CA** — seven countries. **CORRECTED during T7:** AE was in the original ruling and was dropped. The UAE has no national postal-code system, so there is nothing to validate; a permissive placeholder would give an admin false confidence that validation was enabled. AE is now rejected at definition time with its own explanatory message rather than the generic unsupported-country one. EG and SA are included because the national-ID presets establish those as primary markets; the rest are the highest-volume formats. The definition-time gate rejects any country outside the set with an error naming the supported list, and an unsupported country must never pass silently at value time either. |
| **R10** (OQ10) | Retro-validation of already-stored values is **explicitly out of scope**. Attaching a validator to a populated Text field leaves existing invalid data in place. This is an accepted, stated deviation — record it in the ledger, not as an oversight. |
| **R11** (OQ11) | `VehiclePlate` ships a **deliberately permissive** pattern: ASCII alphanumeric plus space and hyphen, length 2-15, case-insensitive. D2 declines to specify a format and a wrong strict format is a tenant-blocking bug with no workaround. The permissiveness is commented as intentional. |
| **R12** (OQ12) | `TextValueTypeHandler` gains an `ILogger`, so fail-closed timeouts are observable. Blast radius is `DependencyInjection.cs:43` plus the ValueTypes test constructions. |

**R13 — the twin-mirror decision, resolved explicitly because both directions are traps (fact sheet TRAP 6).** The two new columns are **NOT** mirrored into `FieldDefinition`/`FieldVersion`. D1 forbids `FieldVersion.ConfigJson`, and `FieldVersion` has no validator-shaped member. This makes them the module's **first unmirrored `CustomField` columns**. Both failure modes must be named in code comments: reaching for `ConfigJson` (forbidden), and silently losing them at Step 1.5 Part B's eventual column-drop cutover (must be carried forward). Reconciliation is unaffected — it compares value rows, never definition columns — state that so no reviewer re-derives it.

---

## Task list

Twelve tasks. **T1 is the highest risk** and the only schema change.

| # | Deliverable | Repo |
|---|---|---|
| T1 | `ValidatorKind` enum, 2 columns, EF config, 3-provider migration | Backend |
| T2 | Wire surface (DTOs/commands/controller/mapping) + definition-time gates | Backend |
| T3 | Validator execution harness + `SwiftBic` as proof | Backend |
| T4 | Fixed-format presets: `Iban`, `Imei` (checksums) | Backend |
| T5 | `VehiclePlate` + the 3 national IDs | Backend |
| T6 | Non-regex presets: `NumericRange`, `LengthRange`, `OneOfList`, `WildcardContains`, `WildcardStartsWith` | Backend |
| T7 | `PostalCode` + country gate | Backend |
| T8 | `validatorKindRegistry.ts` + completeness test | Frontend |
| T9 | Frontend read path (model/mapper/entity) | Frontend |
| T10 | Admin forms + i18n | Frontend |
| T11 | Testcontainers-Postgres integration test | Backend |
| T12 | Ledger, design spec, guide closure | Super |

---

## Task 1: Storage — enum, columns, EF config, three-provider migration

**HIGHEST RISK TASK. Read fact sheet §2 in full before writing anything.**

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/ValidatorKind.cs`
- Modify: `.../CustomFields.Domain/Entities/CustomField.cs` — insert after line 40 (`Options`), before line 42 (`SortOrder`). Do **not** touch line 43's "do not redeclare IsActive" comment.
- Modify: `.../CustomFields.Infrastructure/Persistence/Configurations/CustomFieldConfiguration.cs` — after line 41, before line 43's unique-index comment.
- Generated: 6 migration files + 3 rewritten snapshots.

**Interfaces produced:** `ValidatorKind` enum with members explicitly numbered `0..12`; `CustomField.ValidatorKind` (`ValidatorKind?`) and `CustomField.ValidatorParam` (`string?`).

- [ ] **Step 1: Confirm a clean starting tree**

```bash
git status --short
```
Expected: empty. EF folds any pre-existing model drift into your migration's `Up()` as `AlterColumn`s, which would silently make it non-additive. If not clean, STOP and report.

- [ ] **Step 2: Write the enum**

Create `ValidatorKind.cs`. **Explicitly assign `0..12`** — values persist as integers, so member order is frozen forever. Order per D2: `Iban=0, EgyptianNationalId=1, SaudiNationalId=2, EmiratiNationalId=3, Imei=4, SwiftBic=5, VehiclePlate=6, PostalCode=7, NumericRange=8, LengthRange=9, OneOfList=10, WildcardContains=11, WildcardStartsWith=12`.

Doc-comment it: closed and developer-curated per D3/S-1; tenants compose, never author; the 7/6 non-parameterized/parameterized split; and that member values are persisted integers and must never be renumbered.

- [ ] **Step 3: Add the entity properties and EF config**

Entity, after line 40:
```csharp
public ValidatorKind? ValidatorKind { get; set; }
public string? ValidatorParam { get; set; }
```

Config, after line 41:
```csharp
builder.Property(e => e.ValidatorKind);                          // nullable: no IsRequired, no HasConversion
builder.Property(e => e.ValidatorParam).HasMaxLength(4000);      // R1
```

**No `HasConversion<string>()`** — the house pattern is int, verified against `ValueType` at `CustomFieldConfiguration.cs:37-38`. **`HasMaxLength(4000)` is load-bearing**, not stylistic: omitting it or exceeding 4000 makes Oracle emit `CLOB` (`DatabaseConventions.cs:153-168`) with nothing observable on the other two providers or in any test.

Comment both properties with R13: not mirrored to the twin, `ConfigJson` forbidden by D1, and must be carried forward at Step 1.5 Part B.

- [ ] **Step 4: Generate the migration for all three providers**

```bash
scripe db add-migration AddCustomFieldValidator -m CustomFields
```
Omitting `-p` is what fans out to all three.

- [ ] **Step 5: Verify all nine files exist**

Fact sheet §2.6: the CLI `process.exit(1)`s on the first failing provider **after** earlier providers' files are written, in order SqlServer → Oracle → PostgreSql. A partial generation builds clean, passes every test, and stays invisible until someone deploys to the missing provider.

Confirm 6 new files (`.cs` + `.Designer.cs` × 3) and 3 rewritten snapshots. Then verify per provider against fact sheet §2.3 — in particular Oracle must read `type: "VARCHAR2(4000)"` and **never** `"CLOB"`.

- [ ] **Step 6: Prove it is purely additive**

```bash
grep -nE "DropTable|DropColumn|AlterColumn|RenameTable|RenameColumn|CreateIndex|DropIndex" src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/*/[0-9]*_AddCustomFieldValidator.cs
```
Every hit must be inside `Down()`. Any hit in `Up()` means non-additive — STOP and report. Fact sheet §2.5 lists what would cause each.

Do **not** use migration file-count parity as a check — SqlServer legitimately has one fewer (fact sheet §2.7).

- [ ] **Step 7: Apply and test**

```bash
scripe db update -m CustomFields
scripe build backend
scripe test backend
```
Expected: PostgreSql applies cleanly, 0 build errors, suite green. State explicitly that SqlServer and Oracle were verified by **structural inspection of generated DDL only** — no engine was reachable.

- [ ] **Step 8: Commit**

```bash
git add src/Modules/CustomFields/
git commit -m "feat: add ValidatorKind and ValidatorParam columns to CustomField

Two nullable columns on the live CustomField table per ruling D1 --
deliberately not FieldVersion.ConfigJson, which would pull deferred Wave 3
config-schema work forward out of sequence. Purely additive across
PostgreSql, SqlServer and Oracle. ValidatorParam is capped at 4000 so Oracle
emits VARCHAR2 rather than CLOB."
```

---

## Task 2: Wire surface and definition-time gates

**Read fact sheet §1 T2, TRAP 2, TRAP 3, TRAP 5, TRAP 7.**

**Files:** the six positional records and controller listed in fact sheet §1 T2 (all with exact line anchors), plus a new `ValidatorKindOwnership.cs` modelled line-for-line on `SelectOptionsOwnership.cs:51-92`, its gate calls in both handlers, both locale files, and a new drift test beside `CustomFieldOptionsOwnershipDriftTests.cs`.

**Interfaces produced:** `ValidatorKindOwnership.ValidateValidator(...)` returning `Error?`, called by both Create and Update.

- [ ] **Step 1: Write the failing gate tests first**

New `tests/CustomFields.Application.Tests/Commands/CustomFieldValidatorOwnershipDriftTests.cs`. Cases:

```
Rejects_AnUndefinedValidatorKindInteger          // TRAP 2: {"validatorKind": 999}
Rejects_AValidatorOnANonTextValueType            // D4
Update_ReadsValueTypeFromTheEntity_NotTheRequest // TRAP 3 -- the load-bearing one
Rejects_AParamOnA NonParameterizedKind           // 7 kinds
Rejects_AMissingParamOnAParameterizedKind        // 6 kinds
Accepts_ANullValidatorOnAnyValueType             // clearing must always work
```

**TRAP 3 is the sharpest.** `UpdateCustomFieldCommand` carries no `ValueType`; the handler must read `entity.ValueType`. A gate written symmetrically with Create compiles and passes naive tests while checking the wrong source — and the edit form **does** send a hidden `valueType` field, so trusting the request would let an admin attach a validator to a Number field by editing a hidden input. Write that test so it fails if the request value is trusted.

- [ ] **Step 2: Run to verify they fail**

```bash
scripe test backend
```

- [ ] **Step 3: Write the shared gate helper**

One static helper, from the first commit — never three hand-copies (TRAP 7). Three gates: membership via `Enum.IsDefined` (**not** `_registry.TryGet` — there is no registry for `ValidatorKind`; precedent is `ProcessPaymobWebhookCommandHandler.cs:456`), Text-only per D4, and kind/param compatibility on the **7/6** split from fact sheet §0 C1. Use `IsNullOrWhiteSpace` throughout (TRAP 5: Oracle coerces `""` to `NULL`, so a write-time-only invariant holds on two providers and breaks on the third after a round-trip).

- [ ] **Step 4: Thread the wire surface**

All six records are positional — omissions compile-fail rather than silently dropping. Per R3, do **not** add to `CustomFieldListResponse`. Server-side, coerce `ValidatorParam` `"" → null` before persistence (R4).

- [ ] **Step 5: Add locale keys**

Four definition-time keys per R6, in **both** `en.json` and `ar.json` with real Arabic. Interpolation is `{propertyName}` resolved by reflection, **not** `string.Format` (`JsonStringLocalizer.cs:337-339`). There is no automated en/ar parity test — a missing Arabic key fails silently at runtime returning the raw key.

- [ ] **Step 6: Build, test, commit**

```bash
scripe build backend
scripe test backend
git commit -am "feat: accept and gate ValidatorKind on custom field definitions"
```

---

## Task 3: Validator execution harness + `SwiftBic`

**Read fact sheet §4 in full — the D3 premise is stale and §4.1 explains how.**

**Files:** `TextValueTypeHandler.cs` (dispatch inserted after line 57, before line 59), a new preset/harness file, both locale files, `DependencyInjection.cs:43` (R12 `ILogger`), and the handler's test file plus every `new TextValueTypeHandler(...)` construction.

- [ ] **Step 1: Read the current handler before changing it**

`TextValueTypeHandler.Validate` is **not** a no-op — the 4000-char guard shipped in the Wave 1 closure batch. **Extend, do not replace.** Dropping it reintroduces the HTTP 500 it was added to prevent.

- [ ] **Step 2: Write failing tests**

```
SwiftBic_Accepts_AValid8CharacterCode
SwiftBic_Accepts_AValid11CharacterCode
SwiftBic_Rejects_AMalformedCode                        // 422, ErrorCodes.InvalidFormat
Validate_RejectsAnUnknownValidatorKind_FailingClosed   // TRAP 2 / §4.5
Validate_StillEnforcesTheGlobal4000Cap_First           // regression on the existing guard
Validate_IsNotCalledForWhitespace                      // TRAP 9 -- documents the boundary
```

**TRAP 9:** `Validate` is gated behind `if (!handler.IsEmpty(scalar))`, and `IsEmpty` is true for whitespace. A Text field with an IBAN validator silently accepts `"   "` unless `IsRequired` is also set. Emptiness is `IsRequired`'s job — assert the real behavior, do not "fix" it here.

- [ ] **Step 3: Build the harness**

Ordering per §4.2: existing global 4000 cap first (unchanged) → per-kind length cap → exhaustive `switch` with a **rejecting `default`** (§4.5: a fall-through `default` fails open, violating S-1) → timed execution.

Pattern declaration per R5:
```csharp
private static readonly Regex SwiftBicPattern = new(
    @"^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$",
    RegexOptions.Compiled | RegexOptions.CultureInvariant | RegexOptions.ExplicitCapture,
    ValidatorMatchTimeout);
```

Fail-closed per §4.4:
```csharp
try { if (!pattern.IsMatch(text)) return Error.Validation(...); }
catch (RegexMatchTimeoutException) { _logger.LogWarning(...); return Error.Validation(...); }
```
Must be `Error.Validation` — `ErrorResponse.cs:52` maps only `ErrorType.Validation` to 422; anything else is a 500. An **uncaught** exception is also a 500: the save handler's only `catch` filters `DbUpdateException` on UNIQUE/duplicate.

**TRAP 11:** `RegexMatchTimeoutException` fires only if the timeout was passed to the **constructor**. A `CancellationToken` cannot interrupt `Regex.Match`. Verify the timeout is wired at construction.

**TRAP 10:** add a test that touches all 13 preset entries, so a pattern that fails to construct surfaces as a test failure and not as a `TypeInitializationException` — an opaque 500 on *every* custom-field save, including fields with no validator.

- [ ] **Step 4: Test, then commit**

```bash
scripe build backend
scripe test backend
git commit -am "feat: add the validator execution harness with fail-closed timeouts"
```

---

## Tasks 4-7: the preset implementations

Each follows the same shape: failing tests first → implement → per-kind length cap → locale keys in both files → `scripe test backend` → commit. **All four are additive to the T3 harness and touch no other file.** Reuse inventory is fact sheet §3 — only `OneOfList` has genuine existing code to reuse; the rest must be written, and the frontend `validation.ts` patterns are dead code on the wrong side of the security boundary (S-1).

- [ ] **Task 4 — `Iban` (ISO 13616 + mod-97, cap 34) and `Imei` (Luhn, cap 15).** Both need a checksum, not just a pattern. Test each with a real published valid example, a checksum-failing example, and a shape-failing example. No mod-97 or Luhn exists anywhere in the backend.
- [ ] **Task 5 — `VehiclePlate` (R11: deliberately permissive, ASCII alphanumeric + space/hyphen, 2-15, comment the intent) and the three national IDs** (`EgyptianNationalId` cap 14, `SaudiNationalId` cap 10, `EmiratiNationalId` cap 18). Nothing in the backend validates a national ID today — `User.NationalId` is an unvalidated `string?`.
- [ ] **Task 6 — the five non-regex presets.** `NumericRange` and `LengthRange` parse `"{min},{max}"` (either side may be empty) and use `ErrorCodes.Range` / `MaxLength`+`MinLength`. `OneOfList` reuses `CustomFieldOptionsParser.ParseOptions` with `StringComparer.Ordinal` per R8, amending that parser's "no new call sites" comment in the same commit. `WildcardContains`/`WildcardStartsWith` are plain `string.Contains`/`StartsWith` with `StringComparison.Ordinal`. **None of these five touches the regex harness.** Per R7, a malformed stored param (e.g. `"abc,def"`) fails closed and must not throw — pin it.
- [ ] **Task 7 — `PostalCode`** (cap 16) with the R9 country set (EG, SA, AE, US, GB, DE, FR, CA). Definition-time gate validates 2 ASCII letters **and** membership in the supported set, rejecting unknown countries with an error naming the supported list. There is no ISO 3166 registry in this codebase — `CountryCurrencyMap` is documented signup-UX-only and must not be repurposed as one.

---

## Tasks 8-10: frontend

- [ ] **Task 8 — `validatorKindRegistry.ts` + completeness test.** Mirror the verified triad in `valueTypeRegistry.ts` (union re-export, entry interface, `Record<Union, Entry>`, safe `getXCatalogEntry`, `ALL_X`). Member strings must be the exact C# names — `JsonStringEnumConverter` serializes by member name. Include a completeness test that fails when a member has no catalog entry, using the 6th-type probe technique that proved Step 2.2's gate real.
- [ ] **Task 9 — read path.** `CustomFieldModel.ts`, `CustomFieldMapper.ts`, `CustomField.ts`. **TRAP 12:** the constructor takes 15 positional params with optionals in a non-obvious tail order, and `fromListJson` passes bare `null, null`. **Append** new params at positions 16/17; inserting elsewhere silently misaligns adjacent `string | null | undefined` arguments TypeScript will not always catch. Must land **before** T10 — the edit form's `initialValues` reads `item.validatorKind`.
- [ ] **Task 10 — admin forms + i18n.** Both `CustomFieldListView.tsx` and `InlineAddCustomFieldDialog.tsx`, following the existing conditional-visibility mechanism so the picker appears only for Text. **TRAP 1 is the sharpest frontend trap:** a `createInitialValues` entry of `validatorKind: ""` reaches the API verbatim (`isVisible` filters rendering, never the payload) and `JsonStringEnumConverter` cannot map `""` onto a nullable enum — the request fails model binding. Per R4, normalize at both write seams; note the two files already use *different* conventions for `options` (one omits it, one sends `""`). **TRAP 8:** the guard-count pinning test asserts exact counts of `hasPlaceholder ??` and `hasOptions ??` in both files — a differently-named predicate does not trip it, but verify deliberately rather than by luck.

---

## Task 11: Testcontainers-Postgres integration test

New file under `tests/API.IntegrationTests/CustomFields/`. Proves the columns round-trip, the definition-time gates return 422, and a validator rejects a bad value end-to-end. **This is the only automated proof any of T1's DDL is real.** It must compile; it will not run here (no Docker). Say so explicitly — do not imply otherwise.

## Task 12: Ledger, design spec, guide

`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, the design spec's §8 Wave 2 row, and `guides/workspace_custom_fields_guide.md` (open ledger task #10 — **re-read immediately before editing; it is concurrently edited by other sessions**). Record R10 (no retro-validation) and R13 (first unmirrored columns) as accepted deviations, not oversights.

---

## Self-Review

**Spec coverage.** D1 storage → T1. D2's 13 members → T1 enum, T3-T7 implementations. D3 guardrails → T3. D4 Text-only → T2 gate + T3 attachment. D5 admin-form-only → T8-T10. D6 all 13 → T3-T7 collectively.

**Placeholder scan.** T1, T2 and T3 carry exact code and exact anchors. T4-T7 are deliberately specified by preset, cap and reuse verdict rather than transcribed regex — the patterns must come from each format's published specification at implementation time, and inventing them here would be guessing.

**Type consistency.** `ValidatorKind` / `ValidatorParam` named identically across enum, entity, config, all six DTOs/commands, both frontend registries, and the model. The 7/6 split is used consistently and is drawn from fact sheet §0 C1, not from the ruling doc's prose count of 5.

**Migration check.** Exactly one task (T1) generates a migration. No other task may.
