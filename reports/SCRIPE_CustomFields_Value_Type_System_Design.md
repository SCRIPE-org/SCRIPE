# SCRIPE CustomFields — Value Type System Design

> **Type:** Design specification (design-of-record for the CustomFields module rebuild)
> **Date:** 2026-08-15
> **Branch at authoring:** `scaling/wave2`
> **Status:** Draft for approval. Not yet implemented.
> **Authority:** Subordinate to `AGENTS.md` and `SCRIPE_Ultimate_Master_Blueprint.md` §8.12 + Appendix A.12.

---

## 0. Scope

Rebuild the CustomFields module from its current 5-type slice to the architecture the master blueprint already specifies, and expand the value-type catalog with entity references, per-type configuration, structured options, and the supporting admin surfaces.

Four areas, all in scope:

1. Value-type catalog + per-type validation and configuration
2. Entity-reference value types (cross-module, no FK)
3. Select-option model and its editor UX
4. New pages under the Custom Fields menu group

---

## 1. Decisions locked

| # | Decision | Rationale |
|---|---|---|
| D1 | **`ValueType` is a closed, code-owned enum.** Tenants compose; tenants never author type behavior. | 19/19 surveyed platforms are closed to end-user admins. Blueprint §8.12 "Explicitly does not own → Executable arbitrary code". |
| D2 | **Per-type configuration is tenant-owned and validated against a code-owned JSON Schema per type.** All dynamism lives here. | Blueprint §8.12 prohibits "Undocumented JSON blobs" — a documented, schema-validated config blob is the compliant form. |
| D3 | **Validator kinds are a closed enum, not free regex.** See §1.1 — this is a correction. | Microsoft: .NET "does not offer protection against untrusted *patterns*". |
| D4 | **Rewrite to the blueprint 9-entity model first**, expand-contract, then add types on top. | User decision. Structured below so each step is independently reversible. |
| D5 | **Options are `{id, labelEn, labelAr, color, order, status}` and values store the option `id`.** | The single clearest anti-pattern in the survey: Smartsheet is the only platform storing by label, and is the only one with a documented data-integrity failure on rename. |
| D6 | **Entity references are soft `(targetEntityTypeKey, targetId)` pairs. No FK, no navigation, no join.** | `AGENTS.md` §6.1 "Cross-Module Architecture — Inviolable". |
| D7 | **Entity picker re-runs the target's own read authorization per result.** | OWASP API1:2023 (BOLA). Blueprint §8.12 prohibits "Cross-tenant lookup access". |
| D8 | **Inline create from a picker is an option row inside the listbox, never a dialog.** | WAI-ARIA APG: dialogs do not support `aria-activedescendant`, so a dialog changes the focus model mid-interaction. |
| D9 | **Wave 0 stabilization blocks all new work.** | Four confirmed defects, two of which break custom fields on shipped screens. |

### 1.1 Correction to an earlier recommendation

I previously told you a raw-regex escape hatch would be safe under `RegexOptions.NonBacktracking` + length cap + match timeout + platform approval. **Two of those three technical controls are not security controls.** Microsoft Learn, verbatim:

> "The .NET regular expression engine does not offer protection against untrusted *patterns*, and applications should not create regular expression patterns from untrusted user-provided values."
>
> "NonBacktracking mode doesn't change this assumption: it guards against expensive *input*, not against actively malicious *patterns*."
>
> "Time-out values are not intended as a security boundary against malicious *patterns*."

— https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-regex

**Revised rule.** Validator kinds are a closed enum implemented by developer-authored patterns (§4.4). The curated preset library you approved stands unchanged — those are code-owned regexes. What is removed is *tenant-authored raw regex under any combination of runtime guards*. If a platform operator needs a novel pattern, it enters as reviewed, deployed code, not as a row in a table.

Microsoft's own prescribed substitute, which we adopt for the one case that genuinely needs tenant flexibility:

> "Support a restricted search syntax (such as simple wildcards or substring matching) that you translate into a regex pattern internally."

Secondary constraints that still apply to our *own* patterns: enforce `MaxLength` **before** the regex runs (breaks CWE-1333's third precondition, the cheapest one to break); set a per-call timeout; treat `RegexMatchTimeoutException` as a **validation failure, fail closed** — never as "no match". Note `NonBacktracking` forbids atomic groups, backreferences, balancing groups, conditionals, lookarounds and `\G`, so any lookahead-based rule throws at `Regex` construction — catch that at definition-save time, not at value-validation time.

---

## 2. As-built baseline

Verified by direct read. Paths repo-relative.

### 2.1 What exists

**Five value types.** `CustomFields.Domain/Enums/CustomFieldValueType.cs:11-15` — `Text=0, Number=1, Boolean=2, Date=3, Select=4`. Persisted as `integer`.

**Two entities.** `CustomField` (definition) and `CustomFieldValue`. The blueprint specifies nine.

**Values in four typed columns**, not jsonb: `ValueText nvarchar(4000)`, `ValueNumber decimal(18,6)`, `ValueBoolean`, `ValueDate timestamptz`. Exactly one populated per row. Clearing nulls all four and retains the row.

**Options as one flat string.** `CustomField.Options nvarchar(4000)`, newline-delimited, parsed by `CustomFieldOptionsParser.ParseOptions`. No option id, no per-option length cap, no count cap, no Arabic. **The option label *is* the stored value** (`customFieldsCrudIntegration.tsx:33` maps `value === label`).

**Entity types: a runtime registry of 55 keys** from 13 `IEntityTypeCatalog` implementations, `IEntityTypeRegistry.cs` / `EntityTypeRegistry.cs`, populated in `PostBuildInitialization.cs:33`. 21 carry `hasFrontendScreen: false`. Frontend holds no duplicate list — it fetches `GET /api/v1/custom-fields/entity-types`.

**Tenant isolation is a real EF global query filter.** `BaseDbContext.ApplyTenantFilters` installs `TenantId == null || TenantId == CurrentTenantId`. No `IgnoreQueryFilters` anywhere in the module. Platform ownership is expressed solely as `TenantId == null`, gated at `CreateCustomFieldCommandHandler.cs:65` by `_currentUser.IsSuperAdmin`.

**Authorization is asymmetric by design.** Definitions use static `[PermissionRequired("custom-fields.*")]`. Values carry **no** attribute and resolve `{entityType.PermissionResource}.view|.update` in-handler from the owner entity.

### 2.2 Server-side validation, per type, as it actually runs

Single site: `SaveEntityCustomFieldValuesCommandHandler.AssignScalar` (`:188`), switch at `:200-257`.

| Type | What runs |
|---|---|
| Text | **Nothing.** `row.ValueText = scalar.ToString()` |
| Select | Ordinal option membership. Stored options are trimmed; the **submitted** value is not — `" Medium"` fails against `"Medium"` |
| Number | Parse only. No min/max/scale |
| Boolean | `bool.TryParse` only — rejects `"1"`, `"0"`, `"yes"`, `"on"` |
| Date | Parse → UTC. No range, no format restriction |
| unknown | `default:` → `Error.Validation` — rejects, does not pass through |

No FluentValidation in the module. No reserved-key list. No max-option-count. No per-option length cap. No server-side max-length on a submitted value.

### 2.3 Confirmed defects (Wave 0 input)

| ID | Defect | Evidence | Severity |
|---|---|---|---|
| **W0-1** | **Add Administrator loses custom field values after showing a success toast.** `create` fires `success()` then returns `{} as Admin` with no `id`; the hook has no `deferSuccessEffects`; the view then throws on the missing id. Sequence: admin created → green toast → throw → modal stays open with a raw English developer string → values discarded. | `useAdminsViewModel.ts:98-111`, `:127`; `generic-crud-view.tsx:1108-1121` | High — data loss with contradictory UI, on the demoed screen |
| **W0-2** | **Bulk values read starts up to 100 concurrent EF operations on one scoped DbContext.** `Task.WhenAll` over per-id `ExistsAsync`; all ids for one entity type resolve to the same scoped checker over the same request `DbContext`. `EnableThreadSafetyChecks` is not disabled anywhere. `IEntityExistenceRegistry` has no batched overload. | `GetBulkEntityCustomFieldValuesQueryHandler.cs:103-105` | High — expected `InvalidOperationException` on any list with ≥2 rows |
| **W0-3** | **Definitions API emits `valueType` as a string; the frontend types it as `number`.** `JsonStringEnumConverter` is registered globally; `AppJsonContext` contains no CustomFields DTO. Admin list badge falls back to `"secondary"` and renders the untranslated raw `"Text"`; `String(item.valueType)` breaks the placeholder-suppression set on edit. | `ServiceExtensions.cs:57`; `CustomFieldModel.ts:42, :61, :99` | **Blocking** — every added type is born mislabeled until fixed |
| **W0-4** | **Required-ness passes on empty string.** Check is `scalar is null`; `ExtractScalar` returns `""` as a non-null scalar. | `SaveEntityCustomFieldValuesCommandHandler.cs:141` | Medium |

Recon-confidence, **not** re-verified — must be confirmed before Wave 0 closes:

- Options textarea has no `isVisible` guard on the **edit** form (create form has one), so editing a non-Select field shows an editable Options box that then 422s on submit.
- Existence gate does not tenant-isolate `identity.theme` and `marketplace.applisting` — neither entity has a `TenantId` column.
- `entitlements.tenant-plan-promotion` is registered with the default `hasFrontendScreen: true` but is wired to no screen, so it is grouped under "Available on a screen" and shows no warning.
- Seven bespoke screens re-implement a 4-branch chain over `FieldConfig.type` instead of using the shared mapper. *Verified during the Wave 0 final whole-branch review (not re-verified as recon-only above): the actual count is 8, not seven — `TemplateFormView.tsx`, `SubmitDsrModal.tsx`, `SaveAsThemeModal.tsx`, `WebhookFormCustomFieldsSection.tsx`, `CreateLeadCustomFieldsSection.tsx`, `TenantPlanStepCustomFields.tsx`, `FeatureDefinitionFormView.tsx`, and `DefinitionFormCustomFieldsSection.tsx` each contain the identical `fc.type === "switch"` / `"select"` / `"date"` branch chain (a repo-wide search for `fc.type === "switch"` in `SCRIPE-Frontend/src` returns exactly these 8 files, no more, no fewer); the fix is still correctly scoped to Wave 2, not this report.*
- Frontend issues three identical definition GETs per `GenericCrudView` mount with no cache (custom-fields path uses raw `useState`/`useEffect` while the rest of the app uses react-query).

---

## 3. Why the catalog stays closed — the evidence

Surveyed 19 platforms: Salesforce, HubSpot, Zoho, Dataverse, Airtable, Notion, Monday, ClickUp, Baserow, NocoDB, Smartsheet, Directus, Strapi, Contentful, Sanity, Payload, Odoo, Jira, ServiceNow.

| | Count |
|---|---|
| **Closed to end-user admins — no UI path to author a new value type** | **19 / 19** |
| Developer-extensible via type-alias registry (new *named* type on an existing primitive) | 2 — Strapi, Jira Forge |
| Developer-extensible via composition in code | 3 — Sanity, Payload, Directus |
| Genuinely open storage-level registry | **1 — Baserow** |

Baserow is the only real counterexample, and it does not survive inspection as a product feature: adding a type requires a Django model class extending `Field`, a `FieldType` subclass, `get_model_field()`, `get_serializer_field()`, `prepare_value_for_db()`, registration in the backend registry, **plus** Vue components for grid view, row-edit and the config form registered in the web-frontend registry. That is a fork-level capability for self-hosters, not something a tenant admin can use.

The two closest to what you originally described:

- **Jira Forge `jira:customFieldType`** — the two-tier model: a developer registers a type template, then "Jira administrators create new custom fields based on that type". But: *"Each field type has to be based on a predefined data type"* — one of `string, number, user, group, object, datetime, date`. The backing primitive is mandatory.
- **Strapi custom fields** — explicit ceiling, verbatim: *"Custom fields cannot add new data types to Strapi."*

**Post-creation type change is near-universally forbidden**, which independently supports a stable catalog. Dataverse: *"Once a column is saved, you can't change the data type except for converting text columns to autonumber columns."* Jira: *"Once you create a field, you can't change its type."* Salesforce gates it behind a separate lossy flow.

**Conclusion:** the closed catalog is not a compromise. It is what every platform that solved this problem converged on. The two-tier Jira model is what we implement internally — §4.2.

---

## 4. Target architecture

### 4.1 Domain model

Blueprint §8.12 aggregate catalogue, mapped to what exists:

| Blueprint entity | Status | Notes |
|---|---|---|
| `ExtensibleEntityType` | Partial — exists as the in-memory `IEntityTypeRegistry` | Needs persistence for allowed scopes and lifecycle hooks |
| `FieldDefinition` | Exists as `CustomField` | Rename; add `Status`, `RowVersion`, `Sensitivity`, `IsSearchable`, `IsExportable` |
| `FieldVersion` | **Missing** | Immutable published schema. Required so historical values stay interpretable |
| `FieldGroup` | **Missing** | Ordered UI grouping per entity type, localized |
| `FieldOption` | **Missing** | Replaces the newline string. **The highest-value single change in this spec** |
| `FieldVisibilityRule` | **Missing** | Role/permission/context visibility, priority-ordered |
| `EntityFieldValue` | Exists as `CustomFieldValue` | Add `ValueGuid`, `ValueOptionId`, `TargetEntityTypeKey`, `ValueJson` |
| `FieldSearchProjection` | **Missing** | Denormalized indexed representation for filter/sort |
| `FieldMigrationJob` | **Missing** | Makes type change possible at all |

Appendix A.12 additionally mandates, on every mutable aggregate: `RowVersion` optimistic concurrency, `CorrelationId`, and a `Status` lifecycle of Draft / Published / Deprecated / Archived. None exists today.

**Migration approach — expand-contract, not big-bang.** Each step ships independently and is reversible:

1. **Expand** — add the new tables alongside the existing two. Nothing reads them yet. **Shipped as
   7 brand-new tables with zero column additions to `CustomField`/`CustomFieldValue`** — narrower
   than this line originally specified ("nullable columns alongside the existing two tables"); see
   the correction note below §4.1's table.
2. **Backfill** — populate `FieldDefinition` + `FieldVersion` + `FieldOption` from every live
   `CustomField` row, across all five value types (not Select-only — an entity type carries mixed
   value types and Step 4 cuts over per entity type, so a partial backfill would break every
   non-Select field on the first flipped type). **Values are explicitly out of this step** — see the
   correction note.
3. **Dual-write + value backfill** — copy every live `CustomFieldValue` into `EntityFieldValue`
   (resolving `ValueOptionId` for Select by trim-then-ordinal label match against the now-backfilled
   `FieldOption` rows, logging every unmatched value) **in the same unit that turns on dual-write**,
   so there is no interval where the new value table exists but has already gone stale against live
   writes. Reads still come from the old shape. Add a reconciliation check.
4. **Cutover** — reads switch to the new shape, per entity type, behind a flag.
5. **Contract** — drop `Options` and the legacy columns after a full retention window with zero reconciliation drift.

**Correction against this section's original text, made during Step 1.2's pre-plan analysis
(2026-08-16):** the original wording above assumed `EntityFieldValue`'s `ValueOptionId` (line 152's
table) would be added as a nullable column to the *existing* `CustomFieldValue` row, making step 2 a
single-column write. Step 1.1 instead shipped `EntityFieldValue` as an entirely new table with zero
rows, so step 2 as originally worded is not executable — "write `ValueOptionId` on existing Select
values" has no row to write it on. Full analysis, hazards (H1–H10), and rulings (D1–D10) recorded in
`reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md`. The steps above reflect the
ruled split: definitions-only in step 2 (low-volume, zero drift risk since nothing reads these tables
yet), full value materialization folded into step 3 as one atomic unit with dual-write (eliminating
the drift window a standalone value-backfill-then-later-dual-write sequence would otherwise open).

Migrations are 3 providers (SqlServer / PostgreSql / Oracle). `ValueText` is capped at 4000 specifically because that width is proven on Oracle — any wider type (rich text, JSON) needs an Oracle-safe design, not a widened column.

### 4.2 The value-type contract

Mirror the convergent registration contract that every surveyed platform with a real extension point asks for. Six things, developer-supplied, code-owned:

```csharp
public interface IValueTypeHandler
{
    CustomFieldValueType Type { get; }          // 1. identity
    ValueStorageKind Storage { get; }           // 2. backing primitive — mandatory
    ValueTypeDescriptor Descriptor { get; }     // 3. presentation metadata: name, icon, group, i18n key
    JsonSchema ConfigSchema { get; }            // 6a. per-type config schema (code-owned)

    Result<StoredValue> Parse(JsonElement input, FieldVersion version);   // parser
    Result Validate(StoredValue value, FieldVersion version);            // 6b. validator
    object? Project(StoredValue value, FieldVersion version);            // read-mode projection
}
```

Frontend counterpart, registered against the same `Type` key: an **edit component** and a **read/display component**. The read path is the axis where platforms diverge and where teams get burned — Directus ships a separate `defineDisplay` extension type, Jira has `view.resource` or a declarative formatter, Sanity has `preview`, Payload has `Cell`, and **Strapi has none**, which is why Strapi custom fields fall back to the raw primitive in list views. We ship both halves or we do not ship the type.

Two extras worth copying from Jira and Sanity:
- A **parser** distinct from the validator (`edit.parser.expression` in Jira) — this is what makes paste and CSV import work.
- A **`renderDefault` escape hatch** (Sanity) so a custom component wraps the built-in rather than reimplementing it.

**This kills GAP-9.** Today a value-type change must be applied in at least six hand-synced places: the backend enum + `AssignScalar` switch, both read projections, `VALUE_TYPE_TO_FIELD_TYPE`, the read-mode switch, two deliberately-duplicated admin forms, and seven bespoke per-screen ternary chains. With a handler registry, a new type is one backend class + two frontend components + one registration.

**Unknown-type handling must be explicit.** Today: write rejects, read returns `null`, and the frontend falls through to `String(raw)` — so a type deployed to the backend before the frontend ships renders as a raw string in tables and produces a `FieldConfig` with `type: undefined` that renders as a plain text input. Required: every consumer has a declared unknown-type fallback that renders a visibly-degraded read-only chip and blocks editing, plus a version-negotiation header so the API can omit types the client cannot render.

### 4.3 The catalog

Prevalence counts are out of the 19 surveyed platforms.

#### Tier A — core (ship in the rewrite)

| Type | Prev. | Storage | Validation | Config knobs |
|---|---|---|---|---|
| `Text` | 19/19 | `ValueText`, explicit max | Length bounds only. **Never** character-class allow-lists — they reject legitimate names | maxLength, required, unique, default, placeholder |
| `LongText` | 18/19 | `ValueText` (Oracle-safe cap) | Length only | maxLength, rows |
| `Number` | 19/19 | `ValueNumber decimal(p,s)` | Scale + precision + domain range | precision, scale, min, max, separator |
| `Boolean` | 17/19 | `ValueBoolean` | Accept `true/false/1/0/yes/no/on/off` — current strictness is a papercut | defaultValue, labels |
| `Date` | 19/19 | **true `DATE`, not a timestamp** | Calendar-aware parse rejecting `2025-02-30` | min, max, defaultToday, displayFormat |
| `DateTime` | 19/19 | UTC instant **plus** IANA zone id in a separate column | RFC 3339 parse + zone id in tzdb | behavior: userLocal \| dateOnly \| tzIndependent |
| `Select` | 16/19 | `ValueOptionId` (Guid) | Option membership by **id**, and option must be `Active` | optionSetId or inline options, allowInactive |
| `MultiSelect` | ~15/19 | child table `EntityFieldValueOption` | Per-option membership + min/max count | minSelected, maxSelected |

**Two storage rules in that table are non-obvious and load-bearing:**

*A calendar date is not an instant.* Birthdays, contract dates and invoice dates stored as `timestamptz` shift by a day at a zone boundary. `Date` gets a real `DATE` column.

*A future datetime is not a UTC instant either.* Bookings and recurring sessions must store local wall time + IANA zone id and resolve at read, because a tzdata change moves the correct instant. This matters directly for SCRIPE — Facility Booking and Academy scheduling are Release 1 scope. RFC 9557: a bare offset "makes no claims about the UTC offset of other related timestamps". Storing `+02:00` and calling it the timezone is the common wrong answer.

#### Tier B — high value for SCRIPE

| Type | Prev. | Standard | Storage | Validation |
|---|---|---|---|---|
| `Email` | ~12/19 | RFC 5322 | `ValueText` | Parse + normalize. **Regex is the wrong method** — use a parser |
| `Phone` | ~10/19 | **E.164** | `ValueText` (E.164) + separate ISO-3166 region column | `libphonenumber` — regex is the wrong method |
| `Url` | ~12/19 | RFC 3986 | `ValueText` | Parse + **scheme allow-list** (see §6, SSRF/XSS) |
| `Currency` | ~10/19 | **ISO 4217** | **minor-units integer** + currency code. **Never float** | Code in ISO 4217; amount range |
| `Percent` | ~8/19 | — | `ValueNumber` | Range; decide and document 0–1 vs 0–100 once |
| `File` / `Image` | 16/19 | — | Media module reference id | Type + size; served via authorizing endpoint |
| `RichText` | ~14/19 | — | `ValueText` / `ValueJson` | **Allow-list sanitization, not encoding** — see §6 E-4 |
| `Rating` | ~6/19 | — | `ValueNumber` | 1..max integer |
| `Duration` | ~6/19 | ISO 8601 duration | `ValueNumber` (seconds) | Format + range |
| `Time` | ~6/19 | ISO 8601 | `ValueText` or `time` | Wall-clock, no date |
| `Color` | 2/19 as a type | — | `ValueText` hex | Hex parse. Note the real surface is **per-option color on selects**, not a standalone type |

#### Tier C — reference types (§4.5)

| Type | Prev. | Notes |
|---|---|---|
| `EntityReference` | 16/19 | The hard one. Full design in §4.5 |
| `UserReference` | 15/19 | A constrained `EntityReference` targeting `identity.user` / `identity.admin` |

#### Tier D — the ones your examples asked for, and what the survey actually says

You asked for nationality-as-flag-picker and phone-with-country-flag. The survey's answer is blunt:

| Type | Prevalence as a first-class type |
|---|---|
| Country / nationality | **0 / 19** (Monday alone has a `country` column — 1/19) |
| Postal code | **0 / 19** — everyone uses plain text |
| Language / locale | 1 / 19 (Dataverse, as an LCID) |
| Timezone | 1 / 19 (Dataverse) |
| IP / MAC / IBAN / credit-card PAN | **0 / 19** |
| Person name | **0 / 19** — everyone uses text |

**Nobody ships nationality as a value type.** They ship it as a `Select` backed by a shared, platform-owned option set. That is the correct model for us too, and it comes free once `FieldOption` and Option Sets exist (§4.4): ship platform-owned option sets for ISO 3166 countries, ISO 4217 currencies, BCP 47 locales and IANA timezones, marked read-only to tenants. The flag is a per-option icon, which the option model already carries.

So: **no `Country` value type.** A `Select` bound to the platform `iso-3166-countries` option set. One less type in the catalog, same user-visible result, and it localizes for free because options are already bilingual.

`Phone` **is** worth a real type, because E.164 + region is genuinely a two-column storage shape that a select cannot express — and `PhoneInput` already exists at `core/ui/phone-input.tsx:28-36` with `libphonenumber-js`, flags and en/ar locales. It is simply not wired into `GenericForm` yet.

#### Tier E — deliberately excluded

| Type | Why not |
|---|---|
| `Formula` / `Rollup` / `Lookup-mirror` | Computed fields are a second product. Odoo blocks them from admin authoring outright: "Computed fields can not be added via `ir.model.fields`". Revisit only after `FieldSearchProjection` exists |
| `CreditCardPan`, `Iban`, `NationalId` as types | **Sensitivity is a flag on the definition, not a type** — see §6 E-15. PCI: CVV/track/PIN must never be stored after authorization, even encrypted |
| `Password` / `Secret` | 3/19. A custom-field table is the wrong home for secrets |
| `Button`, `Progress`, `Vote`, `Signature`, `Barcode` | No SCRIPE use case identified. Cheap to add later via the handler contract |
| Tenant-authored regex `Pattern` | §1.1 |

#### The pattern preset library

The approved curated presets, as code-owned patterns behind a closed `ValidatorKind` enum:

`IBAN` (ISO 13616 + mod-97 checksum) · `EG/SA/AE national ID` · `IMEI` (Luhn) · `SWIFT/BIC` · `vehicle plate` · `postal code by country` · `numeric range` · `length range` · `one-of-list` · `wildcard contains/startsWith`

The last two are Microsoft's prescribed substitute for tenant regex: a restricted syntax translated to a pattern internally.

### 4.4 Options and Option Sets

**The ruling, from the survey:** model options as `{id, label, color, order, active}` and store cell values **by id from day one**. Airtable, Notion, Monday, ClickUp and Baserow all do. Smartsheet is the only platform storing by string label — and is the only one with a documented data-integrity failure, where renaming strands existing cell values and each historical row must be corrected by hand.

**SCRIPE is currently on the Smartsheet side of that line.** Option value === option label (`customFieldsCrudIntegration.tsx:33`). This is the single highest-value change in the spec: it unblocks Arabic option labels, per-option color, reordering, rename-without-data-loss, and deprecation — none of which are possible while the display string *is* the persisted value.

**`FieldOption`:**

```
Id            Guid       stable, never reused
FieldVersionId Guid      intra-module FK
Key           string     machine key, immutable
LabelEn       string
LabelAr       string?
Color         string?    palette token, decorative only
IconKey       string?    ← this is how flags work for country option sets
SortOrder     int
Status        enum       Active | Deactivated | Deleted
```

**Three-state lifecycle**, copying Salesforce, the only vendor with a fully documented model:

- **Active** — offered to new records.
- **Deactivated** — *"Active values appear as an option in a picklist, while inactive values don't, but they're not entirely removed from your org."* Invisible to new records, preserved and rendered on existing ones. Reactivatable. Monday goes further and forbids hard-deleting an in-use label at all.
- **Deleted** — requires an explicit choice: *"Replace value on records with blank value"*, or remap to another option. Salesforce prompts for a remap on its special picklists; we require it whenever the option is in use.

**Option Sets** (reusable, cross-field) answer both "we retype the same list on every field" and the Tier-D country/currency/locale/timezone problem. Two ownerships:

- **Platform-owned** — ISO 3166, ISO 4217, BCP 47, IANA tz. Read-only to tenants, versioned with the standard.
- **Tenant-owned** — the tenant's own reusable lists.

A field either binds to an Option Set or declares inline options. Binding is by id, so a set-level rename propagates.

### 4.5 Entity reference

The hardest part, and the one with a real security trap.

#### The architectural constraint, verbatim

`AGENTS.md` §6.1 "Cross-Module Architecture — Inviolable":

> - no EF navigation properties;
> - no database foreign keys;
> - no direct DbContext access;
> - no direct repository access;
> - no direct SQL joins;
> - no `Include()` across contexts;

And §6's readiness test: *"Would this code still work if the other module's tables moved to another database? If no, redesign the cross-module dependency."*

So: **an entity reference cannot be a foreign key.** It is a stable id plus the target's entity-type key, exactly as `CustomFieldValue.OwnerEntityId` already is, and every read of the target — existence, display label, search — goes through a neutral per-module contract.

#### Storage

```
ValueGuid              Guid?     the target id
TargetEntityTypeKey    string?   which registry key it points at
```

On the definition side, `FieldVersion.Config` carries `targetEntityTypeKey`, `deleteBehavior`, and optional `filterScope`.

**No FK. No cascade. Referential integrity is not available** — dangling references must be tolerated by design.

#### The provider contract

`IEntityExistenceChecker` already exists but its only operation is by-id `ExistsAsync` — no list, no search, no paging, no label projection. A new sibling contract, implemented per module, registered in the shared kernel:

```csharp
public interface IEntityLookupProvider
{
    string EntityTypeKey { get; }
    string RequiredPermission { get; }        // e.g. "staff-members.view"
    string? RequiredFeature { get; }          // entitlement gate
    bool CanCreateInline { get; }

    Task<PagedResult<EntityRef>> SearchAsync(string query, int page, int size, CancellationToken ct);
    Task<IReadOnlyList<EntityRef>> ResolveAsync(IReadOnlyList<Guid> ids, CancellationToken ct);
}

public sealed record EntityRef(Guid Id, string Label, string? Secondary, string? AvatarUrl, EntityRefState State);
public enum EntityRefState { Active, Inactive, Deleted }
```

Dependency direction is inverted: CustomFields depends on the abstraction; target modules implement it. No cross-module FK, no cross-module EF, and the multi-database test passes.

#### Depth-1 rule — kills recursion structurally

`EntityRef` is flat: id, label, one secondary line, an avatar. **A reference never resolves the target's own custom fields.** Depth is 1, always. This removes the recursive-render problem at the design level rather than guarding it at runtime.

#### Self-reference

Two questions people conflate:

- **Can entity X have a reference field targeting X?** (an admin field "reports to" pointing at another admin) — **Yes.** Salesforce ships a `Hierarchy` type specifically for this; Airtable, NocoDB, Notion, Baserow and Dataverse all support self-linking. Notion documents that "A relation from a database to itself works a little differently" and can split into two named properties.
- **Can a row point at itself?** — **No**, rejected on write. Meaningless in every case identified.
- **Cycles** — only matter if we add hierarchy semantics (`parent`, `reportsTo`). If we do, cycle detection on write is required. Not in this spec's scope; the `EntityReference` type as specified has no hierarchy semantics.

#### Delete behavior

Only two of nineteen platforms expose configurable referential integrity — and every platform that does not has documented downstream breakage or an undocumented gap. Copy the Salesforce shape, per field:

| Behavior | Meaning |
|---|---|
| `SetNull` (**default**) | Salesforce: "If the lookup record is deleted, the lookup field is cleared" |
| `Restrict` | "Prevents the record from being deleted if it's in a lookup relationship" |
| `Ignore` | Value retained; renders as a tombstone (§5.3) |

`Cascade` is **excluded**: it would mean CustomFields deleting another module's records, which violates blueprint §8.12 "Explicitly does not own → Ownership of target entities".

Since there is no FK to enforce this, target modules publish a domain/integration event on delete, and CustomFields reacts. Between the event and its handling, values may dangle — hence `Ignore` + tombstone as the always-correct read-path behavior. Blueprint capability **C09 "Clean orphan references"** already anticipates exactly this and is the reconciliation job.

#### The security rule

**This is the P0 in the whole feature.** The picker searches another module's records. If it filters only by tenant + entity type, a low-privilege user can enumerate records they cannot otherwise read — a facility-desk user enumerating a full youth-athlete roster, for instance. That is OWASP API1:2023 (BOLA), and youth-data exposure is a named P0 in `CLAUDE.md` §10.

Required:

1. **`SearchAsync` and `ResolveAsync` both re-run the target entity's own read authorization**, per result — not a tenant + type filter, and not a client-side filter.
2. The picker requires `RequiredPermission` **in addition to** the host entity's write permission. A user who can edit a Person but cannot view Staff Members gets an explicit, localized "you don't have access to this list" — not an empty picker and not a 403 with no explanation. Today `useCustomFieldsFormFields` captures the error and **no consumer renders it**; that must be fixed as part of this.
3. **A field definition may only target an entity type the defining admin can currently read.** Otherwise definition-creation itself becomes the escalation path.
4. `RequiredFeature` gates targets behind entitlements, so a tenant without the HRMS module cannot reference staff at all.
5. **Never rely on view/filter scoping as an access control.** Airtable documents its own scope option as non-enforcing: "This option doesn't prevent records in other views from being linked."
6. Authorization tests for the picker endpoint specifically, maintained as a suite.

**Pre-existing gap this exposes:** the existence gate is already not tenant-isolating for every entity type — `identity.theme` (`LoginTheme`) is a shared marketplace catalog row with no `TenantId`, and `AppListing` likewise. For those keys the gate verifies existence but not ownership. Reference types must not be allowed to target any entity type lacking tenant scoping until that is resolved.

#### Allowed source → target matrix

Not every pair is legitimate. Rules:

- Target must be a registered entity type with `hasFrontendScreen: true` **and** a registered `IEntityLookupProvider`. Registry drift (`entitlements.tenant-plan-promotion` claims a screen it does not have) means `hasFrontendScreen` alone is not trustworthy — provider registration is the real gate.
- Target must be tenant-scoped.
- Target module must be entitled for the tenant.
- Platform-scoped entity types cannot be targeted from tenant-scoped sources, or the reference crosses the tenant boundary.
- Self-targeting allowed; self-row rejected.

Your specific example — **link an Admin to a Staff Member from the Admin create form** — is legitimate under all of these: `identity.admin` → `hrms.staff-member`, both tenant-scoped, both screen-wired, gated on `staff-members.view` + the HRMS entitlement.

Note the blueprint's own risk register lists **"Admin equals StaffMember"** as an anti-pattern (§8.11). A *reference* between them is fine; *conflating* them is not. The custom field must remain a link, never an identity merge, and must not become a second source of truth for a relationship HRMS already owns. Before building it, confirm whether HRMS already models Admin↔StaffMember — if it does, the custom field is the wrong mechanism and the right answer is to surface the existing HRMS relationship on the Admin form.

#### Inline create — controllable per target, not a blanket global switch

**The question this answers: can inline-create be on everywhere automatically, or must each consuming form configure it?** Neither, precisely — the mechanism (picker UI, listbox "create new" row, D8) is uniform and identical everywhere a reference field appears. What varies is a single flag the *target* module sets once: `CanCreateInline` on its `IEntityLookupProvider`. A consuming form (Admin create, say) never decides whether it can create a Staff Member inline — HRMS decides that once, in its own provider registration, and every field that ever references `hrms.staff-member` inherits it automatically. Control lives at the target, not at each page that happens to reference it.

Why it can't just default to "on" everywhere: targets differ in how much a one-row inline create can honestly capture (a Branch might be two fields; a Staff Member has HRMS onboarding fields — start date, probation, documents — that don't fit a listbox row), and inline-create requires the target module's own **write** permission, which is a per-module fact the source form has no business asserting on the target's behalf.

You chose pick-existing **plus** inline create. Constraint, from WAI-ARIA APG:

> "Unlike other combobox popups, dialogs do not support `aria-activedescendant` so DOM focus moves into the dialog from the combobox."

A dialog changes the focus model mid-interaction: `aria-haspopup` must change to `dialog`, DOM focus physically moves in, and on close it must return to the input with the new record selected. So:

- **Inline create is an option row inside the listbox**, positioned in the no-results state (NN/g: on zero results, restate the query, keep it editable, offer a forward path).
- It creates via the target module's own command with the target module's **write** permission checked — `CanCreateInline` on the provider, opt-in per module.
- **Only a minimal record** (the fields the provider declares as required-for-creation). Anything richer is a link out to the target module's own form.
- Host create + inline create must not leave a half-created pair. If the host create then fails, the inline-created record is either rolled back or explicitly reported. Decide per module; document per provider.

### 4.6 Scoping — platform vs tenant

Today: one boolean `IsGlobal`, meaning `TenantId == null`, gated on `IsSuperAdmin`. Insufficient for what you asked.

Add to the value-type descriptor:

```csharp
ValueTypeAvailability Availability   // PlatformOnly | TenantAllowed | Both
string? RequiredFeature              // entitlement key
string? RequiredPermission
```

The type picker returns only types the caller may actually use — filtered server-side, never client-side. A tenant admin never sees a `PlatformOnly` type; a platform operator sees everything.

Add to `FieldDefinition`:

```csharp
FieldOwnership Ownership   // SystemOwned | PlatformOwned | TenantOwned
```

`SystemOwned` definitions are platform-seeded, undeletable and unrenamable by tenants; the tenant may set values only. This is what makes platform-shipped standard fields possible.

**Definition CRUD and value write get separate permissions.** Defining a field is a schema change with tenant-wide blast radius — changing a validation rule, changing visibility, deleting an option that strips values from records. OWASP API5:2023 (BFLA): *"The enforcement mechanism(s) should deny all access by default, requiring explicit grants to specific roles."* The blueprint already separates them: capability C02 (create field/group) vs C04 (set/clear value), with distinct permission families.

---

## 5. UX specification

### 5.1 Type picker

- **Not a flat `<select>`.** GOV.UK: *"The select component should only be used as a last resort in public-facing services because research shows that some users find selects very difficult to use."* With 25–40 types it is disqualifying.
- **Grouped listbox with in-picker search.** Grouping is documented at Monday (Essentials / Super useful / Team power-ups / …), NocoDB (Text-based / Numerical / Date & time / Select-based / Link-based / …), ClickUp, HubSpot (Text input / Choosing options / Values / Other) and Directus. *Do not cite Airtable or Notion as precedent* — Airtable documents its types alphabetically and Notion as a single flat table; their live-UI grouping is unverified.
- **Icon + one-line description per type**, per Polaris: *"A Listbox is a vertical list of interactive options, with room for icons, descriptions, and other elements."*
- **`role="group"` with an accessible name** per group; group headings are not focusable; arrow navigation traverses all options uniformly.
- **Type selection is a discrete gated step** before type-specific config appears (Salesforce's wizard shape: choose type → Next → name/format → visibility → Save).
- **Cap progressive disclosure at two levels.** NN/g: *"designs that go beyond 2 disclosure levels typically have low usability."* Level 1 = type + universal settings. Level 2 = type-specific config. **Do not nest a level 3** — which means the option editor cannot live inside the type-config disclosure. It gets its own surface.

### 5.2 Option editor

**Your original question: is a one-per-line textarea the best UX for Select options? No.** It is the Smartsheet pattern, and Smartsheet is the only surveyed platform with a documented data-integrity failure on rename. Every other select-capable platform uses a repeatable-row editor.

Required:

- **Repeatable-row editor.** Add-option affordance appending a row; per-row label (en/ar), color, icon, delete.
- **Clickable move-up / move-down buttons alongside any drag handle.** WCAG 2.2 SC 2.5.7 (Level AA): *"All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging."* And the trap that catches most teams — keyboard equivalence alone does **not** satisfy it: *"Achieving keyboard equivalence for a dragging operation does not automatically meet this success criterion, unless that equivalent keyboard operation also provides controls that can be clicked or tapped with a pointer."* All five drag implementations found in the survey (Airtable, Notion, Baserow, NocoDB, Monday) fail this in their documentation.
- **Reorder per the APG rearrangeable listbox:** `Alt+Up` / `Alt+Down`, announced via `aria-keyshortcuts` on the buttons, **focus stays on the moved option** so consecutive moves work, action buttons grouped in a toolbar for one tab stop.
- **Fixed Remove-button position per row.** MOJ: *"Do not change the button position, as this may make it harder for zoom users to use the component."* Visually-hidden per-row text so screen reader users know which row they are editing.
- **Do not inherit the MOJ error-duplication defect** — using Add while errors are unaddressed duplicates those errors into the new fieldset, failing WCAG 3.3.1 / 3.3.3. Block add, or clear inherited errors.
- **Warn on unsaved rows**, or persist per row. MOJ documents that rows *"are only saved when the user submits the page (so they'll lose the data if they refresh or close the page)"*.
- **Color is decoration, never meaning.** WCAG 1.4.1. The label always renders beside the chip; every palette color carries a text name so it is announceable.
- **Deactivate, don't delete, an in-use option**; deleting one demands an explicit remap-or-blank choice.

A per-option en/ar precedent already exists in the codebase: `OptionsEditorDialog.tsx:35, :48, :110` (onboarding questions) already does per-option CRUD with `value, labelEn, labelAr, sublabelEn, sublabelAr, iconKey, sortOrder` and move up/down. That is close to the required shape and should be generalized rather than rebuilt.

**Which types get bilingual labels, and how that's configured at field-creation time.** Only types that are fundamentally "pick from a finite set" — `Select`, `MultiSelect`, and any future set-shaped type — carry `FieldOption{LabelEn, LabelAr, ...}`. `Text`/`Number`/every non-enumerable type never gets an options editor at all, because there is no finite value set to attach a translation pair to; this isn't a toggle, it's simply what that type's config schema does or doesn't ask for (§4.2 — the per-type config schema is what makes the create-time editor differ per type in the first place). The bilingual option-row editor described below **is** the Select/MultiSelect config editor; there is no separate "bilingual mode."

A type that wants labeled bilingual config without being a picklist — e.g. a hypothetical future "Boolean with custom wording" (Active/Inactive instead of Yes/No) — would **not** reuse `FieldOption`, since it isn't a list: it would declare its own fixed pair, `TrueLabelEn/TrueLabelAr/FalseLabelEn/FalseLabelAr`, in Boolean's own config schema. Same principle (each closed type's schema owns whatever bilingual fields it needs), different shape depending on whether the type is a set or a fixed pair. No such type is in the Tier A-D catalog above; noted here only so Wave 2/3 doesn't have to re-derive the distinction if it comes up.

`[GAP]` No source found on reordering at scale (40+ options) — no guidance on move-to-position inputs, drag-with-autoscroll accessibility, or whether an alphabetical-sort toggle should replace manual order. Flagged as an open design question, not silently decided.

### 5.3 Entity picker

- **APG combobox pattern.** `role="combobox"` on the input, `aria-controls` → popup, `aria-expanded`, `aria-autocomplete`; and critically: *"When a descendant of a listbox, grid, or tree popup is focused, DOM focus remains on the combobox and the combobox has `aria-activedescendant` set."*
- **Full APG keyboard contract.** Tab in the page sequence; Down Arrow into the popup; Escape dismisses; Enter accepts; optional `Alt+Down` shows the popup without moving focus, `Alt+Up` returns focus.
- **Debounce ~200 ms; treat >300 ms as harmful.** Algolia is the only vendor doc found with a number. Fit debounce + network inside NN/g's 1.0 s "limit for the user's flow of thought to stay uninterrupted"; show a loading row rather than an empty popup while in flight. `[GAP]` **No design system prescribes a debounce value** — do not cite one as if it did.
- Debounce also protects the screen-reader announcement, not just the server: rapid typing plus live regions is a documented failure mode on VoiceOver and JAWS.
- **Three distinct empty states**, each with visible text and a live-region announcement: query-too-short, no-results, not-yet-typed. GDS separates all three by design.
- **Model the API on GDS accessible-autocomplete:** `minLength`, `source` (async callback), `autoselect`, `confirmOnBlur`, `displayMenu`.
- **Tombstone rendering for deleted or deactivated targets** — never blank, never a raw id. Atlassian's three visually distinct states: active; deactivated (normal name and avatar plus a tag on hover); deleted (grey avatar, name replaced by a generic label, personal information removed, id still queryable).
- **Surface dangling references in admin config, not at runtime** — a validation pass over config that references records or options, so an admin sees the break before a user hits it.

`GenericSelect` already exists at `core/crud/components/generic-select.tsx:10, :27, :43, :101` with `searchType: "server"`, `onServerSearch`, `debounceMs` (300), `allowClear`, `loading`, and is reachable declaratively via `FieldConfig.type: "server-select"`. It is the right foundation. Its default 300 ms sits exactly on the harmful boundary and should be reduced to ~200 ms for this use.

### 5.4 The container problem

Your screenshot shows *Add custom field — Administrators* opened on top of *Add Administrators*: two dialogs, two close buttons, two scroll containers, an inner scrollbar inside an outer one. In code, the outer `GenericModal` uses `modal={false}` with a hand-rolled scrim while the inner uses Radix default `modal={true}` at the same z-index steps, with **no stack manager and no portal container override** — ordering is DOM insertion order alone.

**Be precise about why this is wrong.** Nested modals are ARIA-*conformant* — APG explicitly says a dialog may overlay "another dialog window" and demonstrates it. It is a **design-system prohibition**, not a WCAG violation, and claiming otherwise would be wrong.

Carbon, verbatim:

> "One modal should never trigger another modal. If the first modal task is dependent on a confirmation modal to approve then that first task should not be performed in a modal."

**Read the second sentence.** It relocates the *parent* task, not just the child. Polaris is structurally incapable of nesting at all — static z-indexes mean the parent stays interactive behind the child. Material's full-screen dialog exists specifically to "minimize the appearance of stacked sheets of material".

Carbon also gives the sizing rule that decides this for us:

> "A modal can be used where a small subset of fields are editable. **If enough fields are editable to require scrolling, use a side-panel or full-page edit dialog instead.**"

The Add Administrator form already scrolls, already hosts a custom-fields section, and will host entity pickers with their own popups. It is past the modal threshold **before** we add anything.

**Ruling:**

1. **Add/Edit for entities with custom fields moves out of a modal** — side panel where main-view context helps, full page otherwise. NN/g: *"if it requires multiple steps to begin with, it probably justifies dedicating a full page to it."*
2. **Field definition authoring is its own route**, not a dialog launched from a record form. Creating a schema object while creating a record is two different mental tasks at two different blast radii.
3. **Inline create in a picker is a listbox row, never a dialog** (§4.5).
4. If nesting ever becomes genuinely unavoidable, it must meet the APG dialog contract exactly: `role="dialog"`, `aria-modal="true"`, accessible name via `aria-labelledby`, focus moves in on open, focus returns to the invoker on close, Tab cycles within, **Escape closes exactly one level**, parent inert.

**Admin tools have documented latitude** that public-service guidance does not grant — MoJ Forms, explicitly an admin interface for professionals, accepts modal dialogues that "allow answering one or several questions using a very short form". That latitude covers a short form. It does not cover a scrolling form that launches a second dialog.

### 5.5 The screenless entity-type warning

Screenshot 2 shows a ~9-line paragraph listing 22 unwired entity types inside the form. Replace it:

- **Filter by default.** Unwired types are not offered unless the admin opts into an "API-only" view.
- **Badge individually** where they are shown, not as prose.
- **Derive `hasFrontendScreen`, don't hand-maintain it.** It is currently a hand-written literal per `registry.Register(...)` call with no CI check, and it has already drifted — `entitlements.tenant-plan-promotion` claims a screen it does not have. A reference picker keyed off this flag would inherit the lie.

---

## 6. Security requirements

Every item is a gate, not a recommendation.

| ID | Risk | Reference | Requirement |
|---|---|---|---|
| S-1 | Tenant-authored regex → ReDoS | CWE-1333; MS best-practices-regex | Closed `ValidatorKind` enum. No tenant raw regex. Platform patterns are reviewed code. MaxLength enforced **before** regex; per-call timeout; timeout ⇒ **fail closed** |
| S-2 | Stored XSS across multiple sinks | OWASP XSS / A03:2021 | Encode **at each sink on output**, never once on write. Same value renders in HTML body, `title` attribute, JS grid blob and filter querystring — four different encodings. Never place a value directly in a script, an HTML comment, CSS, or an event handler |
| S-3 | RichText bypasses encoding by design | OWASP | **Allow-list sanitization, not encoding.** Server-side sanitizer on the write path — a client-only sanitizer with an unsanitized API path is no control. Do not modify content after sanitizing. Patch the sanitizer on a schedule |
| S-4 | CSV / formula injection in exports | CWE-1236; WSTG-INPV-21 | **Export XLSX**, where cell type is explicit and a text cell is never a formula. Neutralization is a fallback: the character set is seven ASCII **plus full-width variants**, and prefix-checking alone is insufficient — `foo","=cmd\|'/c calc'!A1` escapes it via the field separator. Excel also reactivates neutralized formulas on save-and-reopen. Blueprint capability C08 puts exports in scope |
| S-5 | Mass assignment via the dynamic dictionary | CWE-915; OWASP API3:2023 | Server-side allow-list derived per request from definitions the caller is entitled to. Validate key exists **for this tenant**, is not system-managed, and the caller holds its write permission. **Reject unknown keys — do not silently drop** (already correct today; preserve it) |
| S-6 | Partial-update wipes unsent values | MS model-binding docs | Typed envelope DTO, never bind onto an EF entity. **Document replace-all vs merge-by-key explicitly** and test the omitted-key case. Today it is replace-all over all active definitions — keep it, but state it in the API contract |
| S-7 | Picker as a BOLA enumeration oracle | OWASP API1:2023 | §4.5. Re-run target read policy per result; minimum fields; dedicated authorization test suite. `[GAP]` no vendor/OWASP doc addresses custom-field pickers specifically — this is OWASP definitions applied by analysis |
| S-8 | Definition CRUD permissioned as value write | OWASP API5:2023 | Separate permissions. Deny by default. Guard against method-swap and URL guessing |
| S-9 | Tenant-supplied JSON Schema | Ajv security; JSON Schema spec | **Schemas are developer-authored only.** Also: `pattern` "SHOULD be ECMA-262" and **.NET regex is not ECMA-262 by default**, so a browser-authored pattern can behave differently server-side. `format` is an annotation, not validation — assertion "MUST be disabled by default"; never rely on `"format": "email"` for security |
| S-10 | Covert channel via a unique constraint | PG docs | If a `unique` knob is added — and four surveyed platforms ship one — **every uniqueness constraint on tenant data must include `tenant_id` in the key.** PG: "Referential integrity checks… always bypass row security." Otherwise tenant A confirms tenant B's values via a unique-violation error |
| S-11 | Storage-shape perf becoming an availability incident | PG docs | Typed columns for queryable attributes plus one jsonb for the open tail. **btree expression indexes** on fields actually filtered or sorted — GIN cannot serve `ORDER BY` or range scans, so a sortable paginated grid needs btree. Reserve GIN for ad-hoc containment. Note GIN does **not** accelerate `->>`. Bound JSON size and nesting depth before parsing |
| S-12 | Sensitive values in the generic column | PCI DSS Req. 3; GDPR | **Sensitivity is a flag on the definition, not a type** (`Sensitivity` on `FieldDefinition`, per blueprint) driving encryption, masking, log exclusion and export exclusion. Precedent: Zoho `crypt`, Dataverse column security, HubSpot Sensitive Data. PAN: store a token + (brand, last four, expiry) — never the PAN; **CVV/track/PIN must never be stored after authorization, even encrypted** |
| S-13 | URL / File as SSRF and malware vectors | OWASP A10; CWE-918 | Scheme allow-list on every URL value — note `javascript:` contains no angle brackets and passes the existing `InputSanitizationMiddleware` untouched. Re-validate after every redirect; range-check resolved IPs before any server-side fetch. Serve uploads through an authorizing endpoint with `Content-Disposition: attachment`, non-executable content type, storage outside the webroot |
| S-14 | Youth-data exposure via reference pickers | `CLAUDE.md` §10 | Named P0. Reference types targeting person-shaped entities require the target's read permission **and** its entitlement, enforced at the provider |

**Existing middleware is not sufficient and must not be treated as the control.** `InputSanitizationMiddleware` **strips** `<[^>]*>` rather than encoding; it skips bodies over 1 MiB and non-JSON content types; and in-process callers dispatching `SaveEntityCustomFieldValuesCommand` directly bypass it entirely — a bypass the command's own doc comment already contemplates.

**Out of scope but flagged:** SCRIPE relies on EF global query filters, not Postgres RLS, for tenant isolation. If RLS is ever added, two documented traps apply: table owners bypass RLS unless `ALTER TABLE … FORCE ROW LEVEL SECURITY` is set (the most common misconfiguration — policies look correct and do nothing), and tenant context must be set with `SET LOCAL` inside the query's transaction, never `SET`, or it survives on a pooled connection into the next request. That is a module-wide architecture decision, not a CustomFields one.

---

## 7. New pages under the Custom Fields menu group

Not invented — this is the blueprint's own entity catalogue, plus the operational surfaces those entities imply.

| Page | Backing entity | Purpose |
|---|---|---|
| **Field Definitions** | `FieldDefinition` | Exists. Gains status, sensitivity, ownership |
| **Field Groups & Layout** | `FieldGroup` | Ordered, localized grouping per entity type. What makes a 20-field form usable |
| **Option Sets** | `FieldOption` | Reusable lists. Platform-owned (ISO 3166 / 4217 / BCP 47 / IANA tz) and tenant-owned |
| **Visibility Rules** | `FieldVisibilityRule` | Role / permission / context visibility, priority-ordered |
| **Value Types catalog** | — | **Read-only.** Browse available types, what each is for, which are entitlement-locked. This is the "dynamic types page" you wanted, in its safe form |
| **Entity Types registry** | `ExtensibleEntityType` | Which types accept custom fields, which are screen-wired, which are reference-targetable. Replaces the wall-of-text warning |
| **Usage & Impact** | projection | Where is this field used, how many values, what breaks if I delete it. Gates deletion |
| **Migrations** | `FieldMigrationJob` | Type changes, option remaps, deprecations. Status, failures, rollback |
| **Schema Import / Export** | — | Move field config between tenants and sandbox→prod |
| **Change history** | audit | Definition-level audit. `CustomFieldsDbContext` explicitly does not implement `IAuditDbContext` today |
| **Data quality** | projection | Fill rate; values that became invalid after a rule tightened |

---

## 8. Waves

Each wave has an exit gate. No wave starts before the prior gate passes.

### Wave 0 — Stabilization (blocking)

| Step | Work |
|---|---|
| 0.1 | **W0-3** — settle the `valueType` wire encoding on one representation and fix the frontend definitions layer (`CustomFieldModel.ts`, `CustomField.ts`, `CustomFieldMapper.ts`, both duplicated admin forms). Blocks everything downstream |
| 0.2 | **W0-1** — migrate `useAdminsViewModel` to `deferSuccessEffects: true` + `return { id }`. Audit all 8 screens with `entityTypeKey` for the same defect |
| 0.3 | **W0-2** — add a batched `ExistsAsync(IEnumerable<Guid>)` to `IEntityExistenceRegistry`; implement per module; remove the `Task.WhenAll` fan-out |
| 0.4 | **W0-4** — required-ness rejects empty and whitespace-only strings |
| 0.5 | Verify and fix the five recon-confidence findings in §2.3 |
| 0.6 | Trim submitted values before Select membership; make membership case-insensitive or explicitly document ordinal |

**Exit gate:** all four confirmed defects have a regression test; the five recon findings are each either fixed or documented as not-a-defect with evidence; `scripe build` green; custom fields save correctly on the Admins screen end to end.

### Wave 1 — Domain rewrite to blueprint shape

| Step | Work | Status |
|---|---|---|
| 1.1 | Expand: `FieldDefinition` (+`Status`, `Sensitivity`, `CorrelationId`, optional `FieldGroupId`), `FieldVersion` (+`Status`, `ConfigJson`, `CorrelationId`), `FieldOption`, `FieldGroup`, `FieldVisibilityRule`, `EntityFieldValue` (+`FieldVersionId`, `ValueOptionId`), `ExtensibleEntityType`. Additive across all 3 providers. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 1 Step 1.1" section, for the full commit record |
| 1.2 | Backfill (definitions only): one `FieldDefinition` + `FieldVersion` + `FieldOption` set per live `CustomField`, all 5 value types, `Status=Published`/backdated. **Values explicitly excluded from this step** — see the §4.1 correction note and `reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md` for the full ruling (D1–D10). **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 1 Step 1.2 — Backfill (Definitions)" section, for the full commit record |
| 1.3 | Historical value backfill (`EntityFieldValue`, all 5 types, Select resolves `ValueOptionId` by label match, unmatched labels keep `ValueText` — no value ever dropped) **+ live dual-write on `SaveEntityCustomFieldValuesCommandHandler`/`CreateCustomFieldCommandHandler` + reconciliation check, one deploy** — ordering guarantee (no drift window) shipped as one unit; historical copy and live dual-write use different delivery mechanisms sized to their very different volume profiles. Full ruling (D11–D17, hard constraints C1–C6): `reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md`. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 1 Step 1.3 — Dual-Write + Value Backfill" section, for the full commit record |
| 1.4 | Cutover reads per entity type behind a flag: value SCALAR only (definitions/labels/options-list stay on `CustomField` — `UpdateCustomFieldCommandHandler` edits still don't propagate to the new schema, a separate open gap), fail-closed config kill switch (`CustomFieldsCutoverOptions.Enabled`, default off) required in addition to the per-tenant-per-entity-type `IFeatureChecker` flag after a real fail-open gap was found and fixed mid-step, one canary entity type (`communication.message-template`) live at range end. Full ruling (D18–D24, hard constraints C7–C13): `reports/SCRIPE_CustomFields_Wave1_Step1.4_ReadCutover_Pre_Plan_Analysis.md`. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 1 Step 1.4 — Cutover Reads Per Entity Type Behind a Flag" section, for the full commit record |
| 1.5 | **Split into Part A and Part B** during its own pre-plan analysis, once research showed the one-line "drop `Options` after a retention window" framing assumed prerequisite work that didn't exist yet (definition-side dual-write, drop-readiness ops tooling) — see `reports/SCRIPE_CustomFields_Wave1_Step1.5_Contract_Pre_Plan_Analysis.md`. **Part A — Definition-side dual-write & drop-readiness infrastructure** (D25–D29): `UpdateCustomFieldCommandHandler` now mirrors every definition edit into `FieldDefinition`/`FieldVersion`/`FieldOption` (a real production-breaking bug in the Options-reconcile logic found and fixed across 2 review rounds — see the ledger), plus a `FieldDefinition.IsActive` correctness fix and 2 new one-shot ops commands (orphan-twin sweep, existing-twin repair-sync). **Part A COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 1 Step 1.5 Part A — Definition-Side Dual-Write & Drop-Readiness Infrastructure" section, for the full commit record. **Part B — the actual contract/drop migration — remains not started, not planned**, explicitly gated behind operational prerequisites (real production row counts, a full flag rollout across all 55 entity types with a real soak period, a defined "clean" reconciliation criterion, Docker-capable execution of the still-never-run integration test suites) that require production access this program's sandbox does not have. |
| 1.6 | Draft/Published/Deprecated/Archived lifecycle + optimistic concurrency **enforcement** (the columns and enums exist as of 1.1; no command handler enforces a transition yet — that lands with whichever step first adds a Publish/Deprecate/Archive handler). Deferred, tracked here rather than as a separate step |

**Correction against this table's original sketch, made during Step 1.1's actual design:** `RowVersion` was implemented as an app-managed `Guid ConcurrencyStamp` + `.IsConcurrencyToken()`, not the `byte[] RowVersion` `[Timestamp]` pattern the sketch implied — see §1 Decisions Locked and the Wave 1 plan's Global Constraints for the evidence (the only entity using `[Timestamp]` in this codebase, `SignupSession`, has no confirmed working value-generator on PostgreSql/Oracle; the `Guid ConcurrencyStamp` pattern is the one with a proven, working `DbUpdateConcurrencyException` catch on all 3 providers). `Ownership` (§4.6's `SystemOwned`/`PlatformOwned`/`TenantOwned` scoping) and the values-side `ValueGuid`/`TargetEntityTypeKey`/`ValueJson` columns were deliberately deferred, not added in 1.1 — none of them are needed until a later wave actually adds an entity-reference or JSON-config-bearing value type (Wave 3+), and adding unused columns now would be guessing at a shape not yet designed. Same reasoning as the already-documented exclusion of `FieldSearchProjection`/`FieldMigrationJob` from this step.

**Known dependency for Wave 3.1 (`MultiSelect`), flagged during Step 1.1's final review, not yet costed into that wave's plan:** `EntityFieldValue`'s unique index is `(TenantId, EntityTypeKey, OwnerEntityId, FieldDefinitionId)` and `ValueOptionId` is a single scalar `Guid?` — this permits exactly one value row per (owner, definition), which is correct for every Tier A-C type in §4.3 but is incompatible with `MultiSelect` storing more than one selected option per value. By the time Wave 3.1 is reached, Step 1.2 (Backfill) will have populated this table with production values, making the schema change materially more expensive than it would be today. Wave 3.1's plan must explicitly choose one of: relax the unique index and add a child value-option table (the structurally clean option), or give `MultiSelect` its own separate table entirely. Not a Step 1.1 defect — the 1:1 shape is the right call for Backfill simplicity — but a cost that must be planned for, not discovered.

**Two real defects found and fixed during Step 1.1 (both closed before completion, full detail in the progress ledger):** SQL Server's "multiple cascade paths" restriction (error 1785 — any 2+ paths carrying `CASCADE`, `SET NULL`, or `SET DEFAULT` converging on the same table are rejected at DDL time) was violated twice by the initial `EntityFieldValue` foreign-key design, in two structurally identical but independently-discovered instances: once via a direct `FieldDefinitionId` Cascade competing with the indirect `FieldVersionId → FieldVersion → FieldDefinition` Cascade path (found in Task 8's own review), and once via `ValueOptionId`'s `SetNull` competing with the indirect `FieldVersionId → FieldVersion → FieldOption` Cascade path (found only once all 7 entities were visible together in the final whole-branch review — no single task's review could see both halves, since the two FKs were added in different tasks). Both are now `NoAction`/`ClientSetNull` respectively — EF Core's own idioms for exactly this class of conflict, with real-world cascade-delete behavior unchanged (deletion still propagates transitively via the surviving `FieldVersion` cascade path in both cases). PostgreSql and Oracle do not enforce this SQL Server-specific DDL restriction, which is why local apply-testing against PostgreSql alone did not surface either instance — a reminder that "applied cleanly against one provider" is not equivalent to "valid on all three" for schema-level constraints that are provider-specific by nature.

**Exit gate:** zero reconciliation drift over a full window; every existing definition and value round-trips identically; rollback verified at each of 1.1–1.4; migrations generated and applied on all 3 providers. **1.1's slice of this gate is met**: purely additive (verified — zero changes to `CustomField`/`CustomFieldValue` across the full migration diff), migrations generated and applied on all 3 providers (SqlServer/Oracle verified by structural inspection of the generated DDL; PostgreSql additionally verified by a real `scripe db update` against a live database). The full gate (reconciliation drift, round-trip identity) doesn't apply yet — nothing reads or writes the new tables until Step 1.2.

### Wave 2 — Value-type handler contract

| Step | Work | Status |
|---|---|---|
| 2.1 | `IValueTypeHandler` + registry; port the existing 5 types onto it. Backend only — the interface is `Type`/`Parse`/`IsEmpty`/`Validate`/`Write`/`Project` (6 members; `Descriptor` was ruled-in by this step's own pre-plan analysis but dropped when the plan transcribed the interface, caught by the final whole-branch review, deliberately NOT retrofitted — see §6 of `reports/SCRIPE_CustomFields_Wave2_Step2.1_ValueTypeHandler_Pre_Plan_Analysis.md` for the full ruling; Step 2.2 must add it as part of its own scope). All 9 originally-catalogued dispatch-site files (plus a 10th found during implementation, `RepairFieldDefinitionTwinsCommandHandler`) now resolve type-specific behavior purely through the registry, confirmed by a module-wide grep at final HEAD showing zero remaining hardcoded `CustomFieldValueType`/`== Select` switches outside the 5 handlers' own identity properties. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 2 Step 2.1 — `IValueTypeHandler` + Registry" section, for the full commit record |
| 2.2 | Frontend handler registry: edit component + **read component** per type; collapse the real duplication inventory found during this step's own pre-plan analysis (17 files, ~19 dispatch sites — corrected from this table's own original "7 chains/4 forms" undercount, see `reports/SCRIPE_CustomFields_Wave2_Step2.2_FrontendRegistry_Pre_Plan_Analysis.md` §1). Also added `Descriptor` to the backend interface (deferred by 2.1) as a byte-verified 1:1 mirror of this step's own `VALUE_TYPE_CATALOG`. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 2 Step 2.2 — Frontend Value-Type Registry" section, for the full commit record. Exit gate proven for real, not just asserted: the final whole-branch review added a hypothetical 6th type as a probe and confirmed both dispatch tables now fail loudly on a missing branch (previously vacuous). One structural exception carried forward: `formatCustomFieldValue.tsx`'s read-side formatter isn't itself catalog-driven — a real 6th type still needs one manual case there. |
| 2.3 | Per-type config JSON Schema (code-owned) + server-side config validation. **Corrected 2026-08-17**: research found this framing not currently executable — no config data exists, is producible, or is consumed by any live type; zero JSON-Schema tooling on either tier; `FieldVersion.ConfigJson` is a provisioned-but-inert column (single write site nulls it unconditionally, zero reads anywhere). Split into **2.3a — a decision record** (D1-D3: code-owned means a hand-rolled C# validator not a JSON-Schema library; a future 8th `IValueTypeHandler` member alongside resolving the still-open `OwnsOptions` promotion; `FieldVersion.ConfigJson` not assumed safe, re-check against D30's boundary at implementation time) — **COMPLETE**, see `reports/SCRIPE_CustomFields_Wave2_Step2.3_ConfigSchema_Pre_Plan_Analysis.md`. **2.3b — the actual implementation — deferred until Wave 3 introduces a type with a genuine config need**, not started, not planned; may not even be its own standalone step. | 2.3a complete; 2.3b deferred |
| 2.4 | Unknown-type fallback on every consumer + API version negotiation. **Corrected 2026-08-17**: research found this row's "Not started" status factually stale for half its scope — Steps 2.1/2.2's own final reviews already closed "unknown-type fallback" as a byproduct of their own exit-gate work (module-wide grep confirms zero surviving hardcoded switches). The small genuine remainder closed directly: `CreateCustomFieldCommandHandler` now rejects an unregistered `ValueType` (a confirmed-reachable gap, not hypothetical — `JsonStringEnumConverter`'s default `AllowIntegerValues: true` let a raw numeric bypass through); `formatCustomFieldValue.tsx`'s completeness gate confirmed already hardened; a `getValueTypeCatalogEntry` safe-lookup helper added. "API version negotiation" is not a module-level concern — backend versioning infrastructure already exists app-wide with no live negotiation scenario to build against; frontend has none to extend — **deferred/redirected pending a design-doc-owner scoping decision**, not this module's own authority to resolve. See `reports/SCRIPE_CustomFields_Wave2_Step2.4_UnknownTypeFallback_Pre_Plan_Analysis.md`. | Fallback half: complete. Version-negotiation half: deferred |
| 2.5 | Closed `ValidatorKind` enum + the curated preset library. 13-member enum (7 fixed-format, 6 parameterized), two nullable `CustomField` columns across all 3 providers, definition-time gate (`ValidatorKindOwnership`) + value-time dispatch (`TextValueTypeHandler`), admin-form picker driven by one shared frontend catalog (`validatorKindRegistry.ts`). R9's PostalCode country set corrected mid-step from 8 to 7 (AE dropped — the UAE has no national postal-code system; see the ledger). **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 2 Step 2.5 — Closed `ValidatorKind` Enum + Curated Preset Library" section, for the full commit record, accepted deviations (R10 no retro-validation, R13 the first unmirrored `CustomField` columns, the structurally-untested regex-timeout path, TRAP 15 unbuilt), and verification. Operator-facing detail (all 13 presets, test vectors, known limitations): `guides/workspace_custom_fields_guide.md`. | Complete |

**Exit gate:** adding a type touches exactly one backend class, two frontend components, one registration. Proven by adding `Email` as the test case. **Step 2.1's own half of this gate (one backend class, one registration) verified structurally by the final whole-branch review** — walked all 10 dispatch-site files and confirmed a hypothetical 6th type needs zero hand-edits to any of them; a type that also owns Select-shaped options additionally needs one line in `SelectOptionsOwnership.cs`. The frontend half (`Email` as the actual test case, two components) is Step 2.2's job, not yet attempted.

### Wave 3 — Catalog expansion

| Step | Work | Status |
|---|---|---|
| 3.1 | Tier A completion — `LongText` (its own unbounded column: PostgreSql `text` / SqlServer `nvarchar(max)` / Oracle `CLOB`, 10,000-char app-level cap), `Date` corrected from a UTC timestamp to a true calendar date (own `ValueDateOnly` column + a re-runnable data-move command for pre-existing rows), `DateTime` with a required per-value IANA zone id (`ValueDate` + `ValueTimeZoneId`, paired), and `MultiSelect` (the module's first one-to-many value type — a new `EntityFieldValueOption` child table carries the multiplicity; the parent `EntityFieldValue` row stays exactly 1:1 per (owner, definition), ruling R2, per PD-3 as actually decided — see below). Pre-plan analysis (R1–R11) corrected the design spec's own one-line sketch on four points before any code was written: Date-as-true-date is not additive (`ValueDate` is live and dual-written); Date and DateTime cannot share `ValueDate`; MultiSelect was rejected at two separate points (definition-time via `SelectOptionsOwnership`'s concrete-class check, value-time via `ValueTypeParsing.ExtractScalar`'s fail-closed array handling) before any handler could run; and no enum-driven backend completeness gate existed at all (built first, ahead of the four types, per R10). **R2 narrowed PD-3**: the child-table shape was delivered in full; `EntityFieldValue`'s unique index was deliberately kept unrelaxed (not required by a child-table design, and relaxing it would have permanently Blocked `RowSetParity`, the gate Step 1.5 Part B's irreversible migration depends on). Reconciliation (`ReconcileEntityFieldValuesQueryHandler`) extended from 4 to all 7 scalar columns plus two new gated MultiSelect child-row conditions (label-sequence and tenant-mirror drift). A real, user-visible day-shift display bug (Date rendering the prior calendar day for every viewer west of UTC) was found and fixed on the frontend read path, pinned by tests that flip the process timezone. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 3.1 — Tier A Completion" section, for the full commit record, the four scope corrections, the R2/PD-3 account, a vacuous-guard instance caught and fixed mid-wave, and every accepted deviation and open item. Operator-facing detail (all four types, how to test them, known limitations): `guides/workspace_custom_fields_guide.md`. |
| 3.2 | Tier B batch 1 (`Email`, `Url`, `Phone`, `Percent`, `Rating`). Pre-plan analysis (R1–R7) settled one real design fork before any code was written: `Email`/`Url`/`Phone` are value TYPES, not `ValidatorKind` presets — `ValidatorKindOwnership.cs:94` hard-gates validators to Text only, and 3.1's own R8 had already declined to widen that gate for `LongText` on the grounds that re-deriving the regex-timeout safety argument for a different input shape is a security re-analysis that must not ride inside a feature wave; the same reasoning applies here (**R1**). All five types reuse the two existing scalar columns (`ValueText` for Email/Url/Phone, `ValueNumber` for Percent/Rating) — zero new DDL, in contrast to 3.1. The design spec's own `ValueColumns.cs` doc comment had forecast an eighth column for Phone's ISO-3166 region — **R3 overrode that**: Phone stores canonical E.164 in `ValueText` only, region derived for display, with the accepted limitation that shared calling codes (NANP `+1`) can show the wrong flag; the server validates E.164 shape with a hand-rolled bounded scan (no library, no regex), the frontend separately validates real-number assignability via libphonenumber — a deliberate asymmetry, not duplication. **R4 is the wave's one genuine security ruling**: Url is the module's first value type whose read path renders a live `<a href>`; the backend allowlists exactly `http`/`https` at write time via a CustomFields-owned check (deliberately not reusing the HTTPS-only, loopback-blocking `WebhookUrlPolicy`), and the frontend separately re-checks the scheme at read time so rows written before the write-time allowlist existed can never render as a live `javascript:`/`data:`/etc. anchor. **R5's trap was avoided outright**: `Intl.NumberFormat({style:"percent"})` expects a 0-1 fraction and would render a stored `25` as `2500%`; the frontend never called that API, hand-formatting instead and pinning a test that `25` displays as `"25%"`, never `"2500%"`. **R7 was wrong, and its correction reached beyond this wave's own five types**: the pre-plan claimed Rating's Radix slider thumb was already a labelable element, so `<Label htmlFor>` would suffice; the frontend task verified rather than accepted this and found `core/ui/slider.tsx` never forwarded `aria-label` to the Thumb at all — every Slider consumer in the app, not just Rating's, had no real per-instance accessible name — and fixed it at the shared primitive. Two further incidental bugs found and fixed: a missing `fc.label ?? fc.name` fallback on the Email/Url/Phone `<Label>` text, and Rating's empty-state display (a Radix Slider always needs a numeric thumb position, so an untouched field visually sits at 1 without having actually been submitted — display-only, not a data-correctness gap). **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 3.2 — Tier B Batch 1" section, for the full commit record, every ruling, and every accepted deviation (`TryToDecimal` now duplicated three times across file-ownership boundaries; Email/Url carry a defensive 4000-char guard Phone does not need; Oracle/SqlServer remain structural-inspection-only). Operator-facing detail (all five types, how to test them, known limitations): `guides/workspace_custom_fields_guide.md`. |
| 3.3 | Tier B batch 2 (`Currency`, `Duration`, `Time`, `Color`). Pre-plan analysis (R1–R6) overrode this table's own §4.3 sketch on evidence, twice, before any code was written. **R1**: Currency stores a plain `decimal` amount in `ValueNumber`, not the "minor-units integer" this table's §4.3 called for — this codebase's own load-bearing billing code (`EditionPrice`, `PaymentTransaction`, `Invoice`, the commission entities, and `CatalogPricing.Domain.PricingEngine.CurrencyPrecision`'s stated policy) uniformly stores `decimal`; minor units appear only at the Stripe API boundary. **R2**: Currency's ISO 4217 code gets a new nullable `ValueCurrencyCode` column (`HasMaxLength(3)`) — this wave's only migration — because, unlike Phone's region (3.2's own R3), a currency code cannot be derived from the amount after the fact. **R3, the wave's most consequential ruling**: Time stores canonical zero-padded `HH:mm:ss` text in `ValueText`, deliberately NOT `TimeOnly` — `TimeOnly` is already shipped on `FacilityOperations.Domain.Entities.OperatingPolicy.OpensAt`/`ClosesAt` and already maps to a lexical `NVARCHAR2(48)` string on Oracle (confirmed from real DDL), because `DatabaseConventions.cs` has no `TimeOnly` branch; adding one would be a non-additive change against that already-shipped, live Oracle table. A real, pre-existing cross-module defect was found and recorded (not fixed): `OperatingPolicy`'s Oracle `TimeOnly` columns will not sort or compare as times on that provider. **R4**: Duration stores MINUTES (not seconds, not an ISO 8601 duration string, contra §4.3) in `ValueNumber` — no ISO 8601 duration parser exists anywhere in this backend, and the codebase's own repeated convention for duration-shaped data (`OperatingPolicy`'s and `ResourceRentalOffering`'s own `*Minutes` fields, in the exact booking/scheduling domain §4.3 cites) is minutes. **R5**: Color stores a lowercase hex string in `ValueText`; `#abc`/`#aabbcc` remain two distinct legal shapes, never unified. **R6**: `"time"` in `FieldConfig["type"]` was a real, already-declared-but-mis-routed union member (`DatePicker`'s own `as any` cast has no `"time"` branch) — Frontend built a real `<input type="time" step={1}>` instead of falling into that trap. **COMPLETE** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 3.3 — Tier B Batch 2" section, for the full commit record, every ruling, the cross-module `OperatingPolicy`/Oracle finding, and every accepted deviation (Duration has no upper bound; shape-valid-but-unassigned currency codes such as `"ZZZ"` are accepted; Color's shorthand/full-form duality is preserved, not unified; `TryToDecimal` now duplicated a fourth and fifth time; Oracle/SqlServer remain structural-inspection-only). Operator-facing detail (all four types, how to test them, known limitations): `guides/workspace_custom_fields_guide.md`. |
| 3.4 | Tier B batch 3 (`File`, `Image`, `RichText` — each with its §6 control) | Not started |
| 3.5 | Platform Option Sets (ISO 3166 / 4217 / BCP 47 / IANA tz) delivering country, nationality, currency, locale and timezone **as selects, not as types** | Not started |

**Exit gate:** every type has server-side validation, a read component, an export representation, and a security review against §6.

### Wave 4 — Entity reference

4.1 `IEntityLookupProvider` contract + registry · 4.2 providers for the first target set (`hrms.staff-member`, `party.person`, `identity.user`, `identity.admin`, `organization.team`, `organization.branch`) · 4.3 `EntityReference` + `UserReference` types, depth-1 · 4.4 picker UI on `GenericSelect` per §5.3 · 4.5 delete behavior + C09 orphan-cleanup job · 4.6 inline create as a listbox row, opt-in per provider · 4.7 **dedicated authorization test suite**

**Exit gate:** a user without the target's read permission cannot enumerate a single target record through any path — search, resolve, definition creation, or export. Tested, not asserted.

### Wave 5 — Admin surfaces

5.1 Option-set editor per §5.2 · 5.2 Field Groups & Layout · 5.3 Visibility Rules · 5.4 Value Types catalog (read-only) · 5.5 Entity Types registry page + derived `hasFrontendScreen` with a CI check · 5.6 **container migration** — Add/Edit off modals per §5.4

**Exit gate:** WCAG 2.2 AA on the option editor and the picker, including SC 2.5.7; no nested modals remain in any custom-fields flow.

### Wave 6 — Projections, migration, export

6.1 `FieldSearchProjection` + btree expression indexes · 6.2 `FieldMigrationJob` — type change, option remap, deprecation, rollback · 6.3 Usage & Impact + gated deletion · 6.4 XLSX export with sensitivity masking (C08) · 6.5 schema import/export · 6.6 definition audit trail

**Exit gate:** a field's type can be changed on a table with real data, with a rollback that restores the prior state exactly.

---

## 9. Open questions

1. **CLOSED — Does HRMS already model Admin ↔ StaffMember? YES.** `StaffMember.IdentityUserId` is an explicit, tenant-scoped, revocable, write-validated, UI-surfaced soft link (Identity actor by stable id, no cross-module FK — exactly the shape `AGENTS.md` §6.1 requires). Verdict: the custom field is the wrong mechanism for **this specific pair** (blueprint §8.11 risk register: "Admin equals StaffMember") — it would create a second, independently-writable copy of a fact HRMS already owns and validates, diverging on first use. Wave 4's *premise* (`EntityReference` as a capability) survives untouched; its *worked example* does not — the design spec's own §4.5/§8 passages that use Admin↔StaffMember as the illustrative pair (the allowed source→target matrix, the inline-create discussion) need a different example pair before Wave 4 implements them as written. `EntityReference` fields targeting `hrms.staff-member` from sources that do **not** already own an identity link (a Booking, a WorkItem, a Course) are unaffected. Three new findings surfaced by this investigation, each needing its own decision before Wave 4.1/4.2: `IEntityLookupProvider` does not exist yet (expected, it's 4.1's deliverable); `StaffMember.IdentityUserId` is an undiscriminated `Guid?` with no persisted Admin-vs-User kind; the reverse lookup (Admin → its linked StaffMember) has no index and undefined cardinality. Full finding, evidence, and the three follow-on questions: `reports/SCRIPE_CustomFields_Wave4_Q1_HRMS_Admin_StaffMember_Finding.md`.
2. **Reordering at scale (40+ options)** — `[GAP]` no source found on move-to-position inputs, drag-with-autoscroll accessibility, or whether an alphabetical-sort toggle should replace manual order.
3. **DECIDED — Percent representation: store 0–100.** User decision, 2026-08-18 (see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Product decisions — user, 2026-08-18," PD-2). A user typing `25` stores `25` — storage and display agree, no conversion layer, and XLSX export cannot silently differ from the UI by a factor of 100. Wave 3.2's `Percent` handler implements this directly; nothing further blocked on this question.
4. **Inline-create rollback** — per-provider decision on what happens when the host create fails after an inline create succeeded.
5. **`identity.theme` / `marketplace.applisting` tenant scoping** — these have no `TenantId`. Reference types must not target them until resolved.
6. **Option-set versioning against standards drift** — ISO 3166 changes. Does a country removal deactivate or delete?

---

## 10. Evidence index

Repo: `CustomFieldValueType.cs:11-15` · `CustomField.cs:16-43` · `CustomFieldValue.cs:15-32` · `SaveEntityCustomFieldValuesCommandHandler.cs:141, :188, :200-257` · `GetBulkEntityCustomFieldValuesQueryHandler.cs:103-105` · `CreateCustomFieldCommandHandler.cs:65, :77` · `IEntityTypeRegistry.cs:11-42` · `BaseDbContext.cs:277-347` · `ServiceExtensions.cs:57` · `AppJsonContext.cs:23-52` · `InputSanitizationMiddleware.cs:52-53` · `CustomFieldModel.ts:42, :61, :99` · `customFieldsCrudIntegration.tsx:15-21, :33` · `customFieldsExtension.tsx:209-238` · `generic-crud-view.tsx:1108-1121` · `useAdminsViewModel.ts:98-111` · `generic-select.tsx:10, :27, :43, :101` · `phone-input.tsx:28-36` · `OptionsEditorDialog.tsx:35, :48, :110`

Authority: `AGENTS.md:409-421, :423-437, :459-469` · `CLAUDE.md` §9, §10 · `SCRIPE_Ultimate_Master_Blueprint.md:3494-3523, :3525-3537, :3539-3551, :13303-13375`

External: OWASP API Security Top 10 2023 (API1, API3, API5) · OWASP XSS Prevention Cheat Sheet · OWASP CSV Injection · CWE-915, CWE-1236, CWE-1333 · Microsoft .NET regex best practices · WCAG 2.2 SC 2.5.7, 1.4.1, 3.3.1, 3.3.3 · WAI-ARIA APG (combobox, dialog, rearrangeable listbox, grouped listbox) · Carbon, Polaris, Material, GOV.UK, MOJ, NN/g · RFC 3339, RFC 9557, RFC 5322, RFC 3986 · ISO 3166-1, ISO 4217, ISO 8601, ISO 13616 · E.164 · PCI DSS Req. 3 · PostgreSQL RLS and JSON indexing docs
