# SCRIPE CustomFields Wave 3.3 — Tier B Batch 2 — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** `Currency`, `Duration`, `Time`, `Color`.
> **Date:** 2026-08-18 · **Verified against:** `SCRIPE-Backend` `319bd102`, `SCRIPE-Frontend` `a8899100`.
>
> **Headline: the scope does not hold, for the fifth consecutive step.** The design spec's Currency
> storage guidance is contradicted by this codebase's own billing code, and `Time` is a materially
> larger item than its one-line row implies — because `TimeOnly` is **already shipped and already
> broken on Oracle** in another module.

---

## 1. Scope check

| Type | Column | Migration? |
|---|---|---|
| `Currency` | `ValueNumber` + a new `ValueCurrencyCode` | **Yes** — one short nullable string column |
| `Duration` | `ValueNumber` | No |
| `Time` | `ValueText` (see R3 — deliberately **not** `TimeOnly`) | No |
| `Color` | `ValueText` | No |

---

## 2. Rulings

### R1 — `Currency` stores a `decimal` amount, not minor units. Follow the codebase, not §4.3.

The design spec (`Value_Type_System_Design.md:248`) says "minor-units integer + currency code. Never
float." **The first half is contradicted by real, load-bearing code in this repo**, including live
payment paths:

- `Entitlements.Domain/Entities/EditionPrice.cs:26-35` — `decimal Amount` with `decimal(18,2)`.
- `CommissionChargeAttempt`, `CommissionLedgerEntry`, `PaymentTransaction`, `Invoice`,
  `InvoiceLineItem` — every one stores `decimal`.
- `CatalogPricing.Domain/PricingEngine/CurrencyPrecision.cs:1-18` states the policy explicitly:
  *"decimal + explicit ISO currency, deterministic rounding"*, and names the repo's twice-repeated
  `MidpointRounding.AwayFromZero` convention precisely to prevent a second, inconsistent monetary rule.
- `Core.Application/Helpers/CurrencyHelper.cs:53-66` converts **to** minor units only at the Stripe
  API boundary. The domain never stores them.

**Ruling: `ValueNumber` (already `decimal(18,6)`) for the amount.** "Never float" is honoured —
`decimal` is not a float. Introducing minor-units storage here would create a second monetary
convention in a codebase that deliberately has one, and every aggregation or comparison across
CustomFields and billing data would then need to know which rule applied where.

### R2 — `Currency` gets a new `ValueCurrencyCode` column. This is the wave's only migration, and it is small.

Unlike `Phone` (Wave 3.2 R3), the unit **cannot** be derived — a stored `100.00` is meaningless
without it. The alternatives were costed and rejected:

- **Reusing `ValueTimeZoneId`** — semantic abuse with a real failure mode: that column is validated by
  `TimeZoneContext.Create` in the DateTime handler and is covered by reconciliation's `scalarsMatch`,
  so a currency code stored there would need type-aware branching in the comparison to avoid
  misreporting drift.
- **Encoding both in `ValueText`** (`"USD 100.00"`) — does not break reconciliation (raw `==` compares
  strings fine) but destroys sortability and aggregation, and forces a parse step that a real
  `decimal` column gives for free.
- **Per-definition currency in `FieldVersion.ConfigJson`** — that column remains inert
  (`FieldDefinitionBundleBuilder.cs:89` writes `null` unconditionally) and R11 still forbids per-type
  config knobs. Would require reopening 2.3b, which every prior wave has declined.

**Shape:** nullable `string`, `HasMaxLength(3)` — ISO 4217 codes are always three characters, so this
is tighter than `ValueTimeZoneId`'s 100 and renders `VARCHAR2(3)` on Oracle via the existing
`ApplyStringConversion` path. Additive `ADD COLUMN` on two tables across three providers.

**Correcting the controller's own framing:** this is *not* a repeat of Wave 3.1's riskiest task. That
risk came from an FK cascade graph (SQL Server error 1785, which bit twice) and Oracle's missing
`DateOnly` support. A plain nullable short string has neither. Verify it as carefully, but do not
budget for it as if it were the same shape.

**Validation is shape-only:** exactly three uppercase ASCII letters, following
`CurrencyPrecision.ValidateCurrencyCode` (`:63-73`) and matching Wave 3.2's Phone precedent of
structural validation over exhaustive lists.

**Do NOT use `CountryCurrencyMap`** (`:1-70`) as a registry — it is country→currency, documented
signup-UX-only, ~30 entries, and falls back to USD for unknown input. Same trap R9 already found for
PostalCode. **And do not use `Core.Domain.Enums.Currency`** (`:7-53`) — only 15 members, doc-scoped to
"supported currencies for subscription pricing". A tenant's own currency field may legitimately hold
any of ~180 ISO codes. **No authoritative full ISO 4217 membership list exists in this repo** — say so
rather than inventing one.

### R3 — `Time` stores canonical `HH:mm:ss` text in `ValueText`. Explicitly NOT `TimeOnly`.

**The finding that drives this:** `TimeOnly` is already shipped in
`FacilityOperations.Domain/Entities/OperatingPolicy.cs:17,19` and maps as:

| Provider | Column |
|---|---|
| PostgreSql | `time without time zone` |
| SqlServer | `time` |
| **Oracle** | **`NVARCHAR2(48)` — a lexical string** |

Confirmed from real DDL (`Oracle/20260727190110_AddFacilityOperationsEntities.cs:83-84`), not
inferred. `DatabaseConventions.cs` has branches for `bool`, `Guid`, `DateTime` and `DateOnly`
(Wave 3.1's fix) but **none for `TimeOnly`**.

Using `TimeOnly` would therefore require a new `ApplyTimeOnlyConversion` in `DatabaseConventions.cs` —
a Core file outside this module. And that change would alter how `OperatingPolicy`'s **already-shipped
Oracle columns** map, turning a documentation-only cross-module note (as with Wave 3.1's
`ApiKeyDailyStats`) into a **non-additive change against a live table**. That is a materially worse
version of the drift Wave 3.1 accepted, and it does not belong inside a value-type wave.

**So: store the time as text.** Rationale beyond avoiding the Core change:
- Oracle stores `TimeOnly` as a string *anyway*. Text is what that provider gets either way.
- Zero-padded `HH:mm:ss` sorts correctly lexically, so ordering is preserved.
- No new column, no migration, no cross-module blast radius.
- The design spec itself hedges here (`:254`, "`ValueText` or `time`") — this is not a spec violation.

Validate structurally: exactly `HH:mm:ss`, 24-hour, zero-padded, with real range checks (hours 0-23,
minutes and seconds 0-59). Reject anything else with a clean 422. Store canonically so two clients
submitting `9:05:00` and `09:05:00` cannot produce two different stored strings.

**Record separately, do not fix here:** `OperatingPolicy`'s Oracle `TimeOnly` columns are a real
pre-existing defect belonging to FacilityOperations' owner. A lexical `NVARCHAR2(48)` will not compare
or sort as a time on that provider. Surfaced, not adopted.

### R4 — `Duration` stores minutes in `ValueNumber`. Follow house convention, not the spec's letter.

§4.3 says "ISO 8601 duration" with seconds storage. Two facts against it:

1. **No ISO 8601 duration parser exists anywhere in the backend** — exhaustive grep for
   `XmlConvert.ToTimeSpan` and duration-pattern tokens returns zero hits. Building one is new,
   unprecedented work.
2. **The codebase's repeated convention for duration-shaped data is `int` minutes**, in two unrelated
   modules and both in the booking/scheduling domain the spec itself cites as Duration's motivating
   use case: `FacilityOperations.Domain/Entities/OperatingPolicy.cs:22-25`
   (`SetupBufferMinutes`, `CleanupBufferMinutes`) and
   `CatalogPricing.Domain/Entities/ResourceRentalOffering.cs:25,28`
   (`MinDurationMinutes`, `MaxDurationMinutes`).

**Ruling: minutes, stored in `ValueNumber`.** `decimal` allows sub-minute precision where a tenant
needs it (1.5 = 90 seconds) without forcing everyone to think in seconds. Reuse
`NumberValueTypeHandler`'s `TryToDecimal`, per the Percent/Rating precedent. Reject negatives.
Document the unit explicitly at the handler and in the operator guide — a bare number whose unit is
implicit is exactly the ambiguity PD-2 was decided to avoid for Percent.

### R5 — `Color` stores a hex string in `ValueText`

Validate `^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$` — a fixed, anchored, short, code-owned pattern, which
§1.1's regex correction explicitly permits (what it forbids is *tenant-authored* patterns). Store
canonically (decide upper or lower case and normalise) so the same colour cannot persist two ways.

Frontend: `core/ui/rich-text-editor/ColorPickerField.tsx` is a real, mature, accessible picker —
20-swatch grid, hex entry, proper `aria-labelledby` (so it is **pre-solved** for the label trap). But
it is coupled to the rich-text-editor's i18n namespace, so reusing it as-is would leak editor-specific
locale keys into CustomFields. Parameterise its keys or generalise the component. Note
`FieldConfig["type"]` already declares `"color"` but nothing branches on it — it falls through to a
bare native `<input type="color">`, which has no hex entry and no presets.

### R6 — `"time"` in the FieldConfig union is a trap, not a shortcut

`FieldConfig["type"]` declares `"time"` (`generic-form.tsx:109`) and `GenericForm` routes it to
`DatePicker` with an `as any` cast (`:876-878`) — but `DatePicker`'s own `type` prop is
`"date" | "datetime-local"` only (`date-picker.tsx:41`), with no `"time"` branch anywhere in its
logic. So `fieldConfigType: "time"` would compile, pass the string allowlist gate, and render through
an untested, effectively-undefined path.

This is the same declared-but-unimplemented shape as Wave 3.2's email/tel/url trap. Build a real time
control or reuse the `<input type="time">` currently embedded un-exported in `custom-calendar.tsx:948-953`
— and if reusing it, export it properly rather than duplicating.

---

## 3. Batching

- **Backend A — `Currency`**: the only DDL task. New column, EF config, three-provider migration,
  handler.
- **Backend B — `Duration` + `Time` + `Color`**: all reuse existing columns, zero new DDL. Grouped by
  "no migration", the way Wave 3.2 grouped Percent+Rating.
- **Frontend C**: four branches, four formatter cases, catalog entries, the `ColorPickerField`
  generalisation, and a real time control per R6.
- Then integration coverage and closure.

---

## 4. Traps

1. **`formatCustomFieldValue.test.tsx:448` hardcodes `toHaveLength(13)`** and must become 17. The other
   frontend gates are `it.each`-driven and self-correct; this one does not.
2. **`KnownFieldConfigTypes`** currently lists twelve entries and has **no `"color"`** — a Color handler
   fails that gate until a line is added. Working as designed.
3. **`FieldConfig["type"]`'s `"time"` and `"color"` members are declared but unimplemented** — see R6.
   Declared-in-the-union does not mean renders-correctly.
4. **No full ISO 4217 list and no ISO 8601 duration parser exist in-repo.** Both would be new,
   unprecedented work if the plan insists on spec-literal implementations rather than the house
   conventions R1/R4 adopt.
5. **The `Slider` `aria-label` gap is already fixed** (`core/ui/slider.tsx:32,53`, Wave 3.2's finding) —
   do not re-fix it.
6. **`ColorPickerField` already solves the label trap itself** via `aria-labelledby`; it does not rely
   on `<Label htmlFor>`. Verify rather than re-solve.
