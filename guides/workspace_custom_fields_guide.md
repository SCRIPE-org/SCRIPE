# Custom Fields — Operator & QA Guide

> **Audience: the person testing or operating this feature, not the agent building it.**
> This guide describes current, verified behavior only — what CustomFields does today, where
> it shows up, and how to test it by hand. It replaces the previous version of this file, which
> was a chronological build log (useful for the agents that wrote it, not for QA). That history
> — every bug found and fixed, every wave of screens wired up — is preserved in git history for
> this file and in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`. If you need "why does this
> work this way," the ledger and the dated reports in `reports/` are the place to look; this
> file only answers "what happens when I do X."
>
> **Current as of 2026-08-18** (Wave 3.1 — `LongText`, `Date` as a true calendar date, `DateTime`
> with a per-value timezone, and `MultiSelect`). Every claim below was checked against the real
> source at that date; nothing here is carried forward on trust. Where a claim below predates this
> date and wasn't re-checked for this rewrite, it says so.
>
> **The backend module currently defines more value types than this guide documents.** Wave 3.2
> (`Email`, `Url`, `Phone`, `Percent`, `Rating`) has already landed on the backend as of this
> date, but has no frontend yet — there is no edit control, no read-side formatting, and no way
> to define a field of one of those types from the admin UI. This guide deliberately covers only
> the nine types a QA tester or operator can actually reach end to end through the product today:
> the original five (Text, Number, Boolean, Date, Select) plus this wave's four. Do not test or
> report against the Wave 3.2 names until a future revision of this guide says they're reachable.

---

## 1. What this is

A tenant admin defines a custom field once — e.g. "Nationality", a Text field, targeting
`party.person`. From then on, every Party People create/edit form automatically shows a
"Nationality" input, with no code change. Filling it in and saving persists the value against
that specific record; opening the record again later shows the value.

From inside a form that supports custom fields, a permission-gated **"+ Add custom field"**
link opens a small dialog to create a new field definition on the spot, pre-filled with "this
form's entity type," without losing what's already been typed elsewhere in the form.

As of Wave 2 Step 2.5, a Text field can also have a **validator** attached — one of 13 built-in
format checks (IBAN, national ID formats, postal codes, numeric ranges, etc.) — so a bad value
gets rejected with a specific error instead of silently being saved.

## 2. Where it lives

- **Admin screen:** Administration workspace → **CustomFields** group → route `/custom-fields`.
- **Backend module:** `SCRIPE-Backend/src/Modules/CustomFields/`.
- **Frontend module:** `SCRIPE-Frontend/src/modules/custom-fields/`.
- **Core integration point:** `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` — the
  typed extension interface every value-entry screen goes through.

## 3. The nine value types

Every custom field has exactly one value type, chosen when the field is defined and never
changed afterward. Each type stores into its own column(s) on
`CustomFieldValue`/`EntityFieldValue` and is validated differently. The first five have been
stable since before Wave 3.1; the last four (`LongText`, `Date`'s new storage, `DateTime`,
`MultiSelect`) shipped in Wave 3.1 and are covered in more detail in §3.1 below the table.

| Type | Storage column(s) | What's checked on save | Notes |
|---|---|---|---|
| **Text** | `ValueText` (max 4000 chars) | Length ≤ 4000 always. If a validator is attached (§5), the value must also pass it. | The only type that can carry a validator. |
| **Number** | `ValueNumber` (`decimal(18,6)`) | Must parse as a number — a JSON number, or a numeric string. | No minimum, maximum, precision, or scale is enforced — any real number is accepted as-is. |
| **Boolean** | `ValueBoolean` | Must parse via .NET's strict `bool.TryParse`. | Accepts `true`/`false` (and `"true"`/`"false"`, case-insensitive as text). Does **not** accept `"1"`/`"0"`/`"yes"`/`"no"`/`"on"`/`"off"` — those all fail as an invalid Boolean value. |
| **Date** | `ValueDateOnly` | Must parse as a date (invariant culture). | **Changed in Wave 3.1** — Date used to be a UTC timestamp stored in `ValueDate`; it is now a true calendar date with no time component. See §3.1 for what that changed and a bug it fixed. |
| **Select** | `ValueText` | The submitted value must exactly match one of the field's configured Options (§4). | Comparison is case-sensitive (ordinal) after trimming both sides. |
| **LongText** | `ValueLongText` (no DB-level cap — PostgreSql `text` / SqlServer `nvarchar(max)` / Oracle `CLOB`) | Length ≤ 10,000 characters. | **New in Wave 3.1.** A genuinely separate, unbounded-storage sibling of Text, not a taller Text box over the same 4000-char column. Cannot carry a validator (§5 is Text-only). |
| **DateTime** | `ValueDate` (the instant) + `ValueTimeZoneId` (an IANA zone id), written and read together | Must supply a parseable instant, **and** a recognized IANA timezone id once either piece is present. | **New in Wave 3.1.** The zone is required, not optional — see §3.1. |
| **MultiSelect** | `ValueText` (selected labels, newline-joined, in selection order) plus one child row per selection in `EntityFieldValueOption` | Each submitted label must be one of the field's configured Options (§4, same format Select uses); at most 19 selections; no repeated selections. | **New in Wave 3.1.** The only type backed by more than the shared scalar columns — see §3.1. |

### Required-ness and empty values

Every field has an **Required** toggle. The same emptiness rule applies to all nine types: a
value counts as **empty** if it's missing from the request entirely, or — for a string —
if it's `null` or made up only of whitespace. `MultiSelect` additionally treats an explicitly
submitted empty array (`[]`) as empty, the same way a blank scalar means "no value" for every
other type. `DateTime` treats a value as empty only when **both** the instant and the zone are
missing — see §3.1 for why a half-filled `DateTime` is deliberately *not* treated as empty.

- **Required + empty → rejected.** HTTP 422, `VALIDATION_REQUIRED`, message *"The '{key}' field
  is required."*
- **Not required + empty → accepted, stored as cleared.** The field's stored value (whichever
  column(s) that type uses) is nulled out, but the row itself is kept (not deleted), so history
  isn't lost.

**Important interaction with validators (see also §9, Known limitations):** the emptiness check
happens *before* any type-specific or validator check ever runs. So a Text field with a
validator attached, that is **not** marked Required, silently accepts a whitespace-only value
(e.g. a single space) with no validator error at all — the value is simply treated as "cleared."
The validator only ever runs against a value that actually has non-whitespace content.

### 3.1 The four Wave 3.1 types, in detail

**`LongText` — an unbounded-storage sibling of Text.** Renders as a real multi-line textarea
(not Text's single-line input). The only check on save is the 10,000-character app-level cap,
enforced in code before the value ever reaches the database — there is no database-level
`MAXLENGTH`, so without this check an over-long value would reach the database and surface as an
unhelpful 500 on at least one provider instead of a clean 422. Cannot carry a `ValidatorKind`
(§5's validators remain Text-only; this was a deliberate wave-3.1 scope call, not an oversight).

- **How to test by hand:** define a LongText field, save a value well over 4000 characters (Text's
  own cap) but under 10,000 — confirm it saves and round-trips in full, unlike Text which would
  reject it. Then try a value over 10,000 characters.
- **What a failure looks like:** HTTP 422, `errorCode: "VALIDATION_MAX_LENGTH"`, message
  `'{key}' must not exceed 10000 characters.`

**`Date` — now a true calendar date, not a UTC timestamp.** Before Wave 3.1, Date stored a full
UTC `DateTime` in `ValueDate` — technically capable of carrying a time component that had no
meaning for a "date" field. Wave 3.1 gave Date its own column, `ValueDateOnly`, holding only a
calendar date. Existing rows written before this change are read via a fallback (`ValueDateOnly`
if present, otherwise the calendar date derived from the old `ValueDate` residue) so no historical
value became unreadable; a one-shot operator command exists to move old rows onto the new column
for real (not yet covered as its own runbook section — see the ledger's Wave 3.1 entry if you need
to run it). **A real display bug existed before this wave's own fix and is now fixed:** because
the new storage serializes as a bare `"2026-08-18"` string with no time component, the pre-fix
frontend read path (`new Date("2026-08-18")` interpreted as UTC midnight, then rendered in the
viewer's own local time zone) showed the **day before** the actual stored date for every viewer
west of UTC. If you ever see a Date value display one day earlier than what was entered, for a
tester located west of UTC (the Americas, for example), that is a regression of this exact bug —
report it; it should not reproduce against current code.

- **How to test by hand:** as a tester in a timezone west of UTC (or with your OS/browser
  timezone temporarily set to one, e.g. `America/Los_Angeles`), save a Date value, reopen the
  record, and confirm the displayed date matches exactly what you entered — not one day earlier.
- **What a failure looks like:** an unparsable submitted value gets HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' expects a date.` A display-only
  day-shift (value saves and re-fetches correctly via a raw API call, but the UI shows the wrong
  day) is the historical bug described above, not a save-side rejection.

**`DateTime` — an instant paired with a required timezone.** Wire shape is an object,
`{ "value": <instant>, "timeZoneId": <IANA id> }`, not a bare scalar the way every other type's
value is — this is deliberate: a raw UTC timestamp with no zone would be indistinguishable from
the old pre-Wave-3.1 Date behavior, defeating the reason DateTime exists as its own type. The zone
is required as soon as *either* piece is submitted — an instant with no zone, or a zone with no
instant, is rejected loudly rather than silently accepted or silently dropped. The admin UI
represents the zone as a disclosure next to the entered instant (e.g. "Zone: Africa/Cairo") with a
"Change" link that reveals a real, searchable timezone picker on demand, rather than asking for
the zone up front on every entry.

- **How to test by hand:** save a DateTime value, confirm both the instant and its zone are shown
  on reopen exactly as entered (not silently reinterpreted in your own browser's timezone). Use
  the picker's "Change" link to pick a different real IANA zone (e.g. search "Cairo" or "Tokyo")
  and confirm it applies. Via a raw API call, try submitting an instant with a missing or blank
  `timeZoneId`, and separately a nonsense `timeZoneId` like `"Not/AZone"`.
- **What a failure looks like:** an unparsable instant is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' expects a date and time.` A missing
  zone (once an instant is present) is HTTP 422, `errorCode: "VALIDATION_INVALID_TIMEZONE"`,
  message `A timezone id is required.` An unrecognized zone id is the same error code with message
  `'{timeZoneId}' is not a recognized IANA timezone id.`

**`MultiSelect` — the module's first type that stores more than one selection.** Reuses Select's
own Options string and picker (§4) — the same list of allowed values, just multi-selectable — so
defining a MultiSelect field looks identical to defining a Select field except for the Value Type
choice itself. Renders as a multi-select combobox: pick as many options as you like (up to a hard
ceiling of **19**, both prevented in the UI — once at 19, every unselected option becomes
unpickable — and communicated via a live "N of 19 selected" counter near the field). Selecting the
same option twice is rejected as a duplicate, not silently collapsed to one. Selection order is
preserved end to end (what you pick first stays first, both on the trigger and on reopening the
record).

- **How to test by hand:** define a MultiSelect field with options `Red`, `Green`, `Blue`,
  `Yellow`. Select a few in a specific, non-alphabetical order (e.g. Blue, then Red), save, and
  confirm reopening the record shows them back in the exact order you picked them, not
  re-sorted. Remove one selection and confirm the remaining ones keep their relative order. Try
  selecting past 19 total options (you will need a field with 20+ configured options to reach
  this) and confirm the 20th option is genuinely unpickable, not merely visually discouraged.
- **What a failure looks like:** exceeding 19 selections (only reachable via a raw API call once
  the UI's own ceiling is confirmed to block it) is HTTP 422, `errorCode: "VALIDATION_MAX_LENGTH"`,
  message `'{key}' allows at most 19 selected options.` A label that isn't one of the field's
  configured options is HTTP 422, `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{value}' is
  not one of the allowed options for '{key}'.` A repeated selection in the same submission is
  HTTP 422, `errorCode: "VALIDATION_UNIQUE"`, message `'{value}' was selected more than once for
  '{key}'.`

## 4. Select field options

A Select field's allowed values live in one newline-delimited string on the field definition
(`Options` — one option per line, e.g. `Small\nMedium\nLarge`). Blank lines are dropped and
each line is trimmed before comparison, on both the read side (what options the picker offers)
and the write side (validating a submitted value) — the same parser backs both, so they can
never disagree.

There is no separate id, color, or per-option Arabic translation yet — the option string *is*
the stored value, so renaming an option changes what every existing record with that value
displays. (A structured option model with stable ids is planned but not built — see the design
spec, §4.4.)

**`MultiSelect` (§3.1, new in Wave 3.1) authors and offers its Options identically** — the same
newline-delimited string, the same admin editor, the same parser. The only difference is that a
MultiSelect *value* can hold more than one of those options at once (up to 19), where a Select
value holds exactly one.

## 5. Text-field validators — the 13 `ValidatorKind` presets

A validator is an **optional**, extra format check you can attach to a Text field — and only a
Text field — at definition time. There is no free-text/regex entry anywhere in the product: you
pick one of 13 closed, developer-built presets from a dropdown. This is deliberate (see the
design spec §1.1) — tenant-authored regex is a real security risk (ReDoS), so the set is fixed
and curated instead.

Two separate points enforce this, and QA should know both exist:

1. **Definition time** — when you save the field definition (create or edit), attaching an
   invalid validator/parameter combination is rejected immediately (e.g. attaching a validator
   to a non-Text field, or leaving a required parameter blank).
2. **Value time** — every time someone saves a value into that field, the validator runs again
   against the submitted text.

**Ordering, if you're chasing down an unexpected error:** the global 4000-character Text cap
always runs first, then (only if a validator is attached) that validator's own length cap — if
it has one — runs, then the validator's actual check.

### 5.1 The 7 fixed-format validators (no parameter)

These validate a specific external format and never take a parameter — attaching a parameter to
one of these is itself rejected at definition time.

| Validator | Admin label | Checks | Max length | Valid example | Invalid example |
|---|---|---|---|---|---|
| `Iban` | IBAN | ISO 13616 shape + a real mod-97 (ISO 7064) checksum | 34 | `DE89370400440532013000` | `DE88370400440532013000` (right shape, wrong check digit) |
| `Imei` | IMEI | 15 digits + a real Luhn checksum | 15 | `490154203237518` | `490154203237519` (wrong check digit) |
| `SwiftBic` | SWIFT / BIC Code | ISO 9362 shape — 8 or 11 characters, upper-case only | 11 | `DEUTDEFF` or `DEUTDEFF500` | `1EUTDEFF` (digit where a letter is required) |
| `VehiclePlate` | Vehicle Plate Number | 2–15 characters, letters/digits/space/hyphen, case-insensitive — **deliberately permissive, no country-specific format** | 15 | `ABC 1234` | anything outside 2–15 chars, or containing a character other than letters/digits/space/hyphen |
| `EgyptianNationalId` | Egyptian National ID | 14 digits: century marker + calendar-plausible YYMMDD + 7 more digits — **structure only, no checksum** (Egypt has never published one) | 14 | `29005150112345` | wrong length, or an impossible month/day (e.g. day `32`) |
| `SaudiNationalId` | Saudi National ID | 10 digits, first digit `1` (citizen) or `2` (Iqama/resident), + a real, confirmed Luhn-family checksum | 10 | `1234567897` | `1234567890` (right shape, wrong check digit) |
| `EmiratiNationalId` | Emirati ID (UAE) | `784-YYYY-XXXXXXX-C` (hyphens optional) — **structure only, no checksum** (UAE has never published one) | 18 | `784-1990-1234567-8` or `784199012345678` | wrong length or wrong `784` prefix |

Two of these (Egyptian and Emirati national ID) deliberately do **not** check the trailing digit
— no government-published algorithm exists for either, and every community guess found during
research disagreed with the others. Shipping a wrong guess would reject real, valid IDs, which
is worse than not checking it at all. This is a stated, accepted gap, not an oversight — see §6.

### 5.2 The 6 parameterized validators

These require a non-blank **Validator Parameter** value on the field definition — leaving it
blank is rejected at definition time, and so is supplying one for a validator that doesn't take
one.

| Validator | Admin label | Parameter format | Checks |
|---|---|---|---|
| `PostalCode` | Postal Code | One of **7** fixed country codes, chosen from a dropdown (§5.3) | Submitted value matches that country's real postal-code format |
| `NumericRange` | Numeric Range | `{min},{max}` — e.g. `1,100`. Either side may be left blank for an open-ended bound. | Submitted value parses as a number and falls inside the range |
| `LengthRange` | Length Range | `{min},{max}` **character counts** — e.g. `2,50`. Either side may be blank. | Submitted text's character length falls inside the range |
| `OneOfList` | One of a List | One allowed value per line — same newline format as Select's Options (§4) | Submitted text exactly matches one line, case-sensitive |
| `WildcardContains` | Contains Text | Any literal text | Submitted text contains that text, case-sensitive |
| `WildcardStartsWith` | Starts With Text | Any literal text | Submitted text starts with that text, case-sensitive |

### 5.3 PostalCode in detail — seven countries, and why AE isn't one

PostalCode ships real, cited formats for exactly seven countries. The country picker (a
dropdown, not free text) only ever offers these seven:

| Country code | Country | Format | Valid example |
|---|---|---|---|
| `EG` | Egypt | exactly 5 digits | `11511` |
| `SA` | Saudi Arabia | 5 digits, optionally `-` + 4-digit extension | `12345` or `12345-6789` |
| `US` | United States | 5-digit ZIP, optionally `-` + 4-digit ZIP+4 | `90210` or `90210-1234` |
| `GB` | United Kingdom | standard UK postcode shape (both cases accepted) | `SW1A 1AA` |
| `DE` | Germany | exactly 5 digits (leading zero allowed) | `10115` |
| `FR` | France | exactly 5 digits | `75001` |
| `CA` | Canada | `A1A 1A1` shape, with Canada Post's real letter exclusions | `K1A 0B1` |

**`AE` (United Arab Emirates) is deliberately not supported**, and this is a considered decision,
not a missing entry: the UAE has no national postal-code system at all, so there is no real
format to validate against, loose or strict. Trying to attach PostalCode with parameter `AE` (or
`ae`) is rejected **at definition time** with its own explanatory message —
*"The UAE has no national postal-code system, so PostalCode has nothing to validate against
'AE'. Leave this field without a validator instead."* — distinct from the generic "unsupported
country" message you'd get for a typo like `XX`. The country dropdown itself never offers AE as
a choice, so reaching this message from the UI requires typing it into a raw API call, or
inheriting a value saved before this rule existed.

### 5.4 What a validator failure looks like

Every validator rejection is an **HTTP 422**, never a 500 — that's the thing to check first if
something looks broken. The response body follows the app's standard error shape:

```json
{
  "statusCode": 422,
  "errorCode": "VALIDATION_INVALID_FORMAT",
  "message": "'shirt_size' is not a valid IBAN.",
  "errors": null
}
```

If you ever see a **500** from saving a custom-field value — instead of a 422 with a message
like the ones below — that is a real bug and should be reported; every validator is written to
fail closed with a 422, never to throw.

Machine-readable `errorCode` per failure type:

| `errorCode` | When it fires |
|---|---|
| `VALIDATION_REQUIRED` | Field is Required and the submitted value is empty/whitespace-only |
| `VALIDATION_INVALID_FORMAT` | Most validator failures — the value doesn't match the required shape, checksum, or list; also fires for `OneOfList`/`WildcardContains`/`WildcardStartsWith` failures and for PostalCode |
| `VALIDATION_RANGE` | `NumericRange` — value out of bounds, or the field's own stored range is malformed |
| `VALIDATION_MAX_LENGTH` | Global 4000-char Text cap; a validator's own per-kind length cap; `LengthRange` value too long (or the field's own stored range is malformed) |
| `VALIDATION_MIN_LENGTH` | `LengthRange` value too short |

Exact `message` text per validator (English; Arabic equivalents exist in the same locale file),
useful for confirming you hit the *right* failure and not a coincidentally-similar one:

| Validator | Failure message |
|---|---|
| `Iban` | `'{key}' is not a valid IBAN.` |
| `Imei` | `'{key}' is not a valid IMEI.` |
| `SwiftBic` | `'{key}' is not a valid SWIFT/BIC code.` |
| `VehiclePlate` | `'{key}' is not a valid vehicle plate.` |
| `EgyptianNationalId` | `'{key}' is not a valid Egyptian National ID.` |
| `SaudiNationalId` | `'{key}' is not a valid Saudi National ID.` |
| `EmiratiNationalId` | `'{key}' is not a valid Emirates ID.` |
| `PostalCode` | `'{key}' is not a valid postal code for the configured country.` |
| `NumericRange` | `'{key}' must be a number within the allowed range.` |
| `LengthRange` (too long) | `'{key}' must not exceed {max} characters.` |
| `LengthRange` (too short) | `'{key}' must be at least {min} characters.` |
| `OneOfList` | `'{key}' is not one of the allowed values.` |
| `WildcardContains` | `'{key}' does not contain the required text.` |
| `WildcardStartsWith` | `'{key}' does not start with the required text.` |

`{key}` is the field's own machine key (e.g. `shirt_size`), not its display label.

**Definition-time rejection messages** (what you see trying to *attach* a bad validator/param
combination, before any value is ever saved):

| Situation | Message |
|---|---|
| Attaching any validator to a non-Text field | `A validator can only be attached to a Text field, not '{valueType}'.` |
| A parameterized kind (§5.2) with no parameter | `'{validatorKind}' requires a parameter.` |
| A fixed-format kind (§5.1) with a parameter supplied anyway | `'{validatorKind}' does not accept a parameter.` |
| PostalCode with an unsupported country (e.g. `XX`) | `'{country}' is not a supported PostalCode country. Supported countries: EG, SA, US, GB, DE, FR, CA.` |
| PostalCode with `AE` specifically | `The UAE has no national postal-code system, so PostalCode has nothing to validate against 'AE'. Leave this field without a validator instead.` |

## 6. Where custom fields appear

Three places, in practice:

1. **The admin definitions screen** (`/custom-fields`) — where fields are created, edited,
   deactivated, and deleted, and where a validator gets attached (§5). This is also the only
   place, other than #2 below, where the validator picker itself ever renders — value-entry
   screens (#3-style) just show a plain input; they never expose "which validator is this."
2. **The inline "+ Add custom field" dialog** — gated behind the `custom-fields.create`
   permission, this appears at the end of the "Custom Fields" section on every screen that
   supports custom fields (see #3). It opens a small dialog with the same fields as the main
   definitions form (including the validator picker, for a Text field), minus the entity-type
   dropdown — that's fixed to whatever screen you're already on. On save, the dialog closes and
   the new field appears immediately in the still-open form, ready to fill in.
3. **Value-entry screens** — any screen for an entity type that has custom fields defined shows
   a "Custom Fields" section inside its create/edit form. Two different wiring shapes exist:
   - **Most screens wire automatically.** A screen's developer sets one config line
     (`entityTypeKey` on the screen's `CrudConfig`) and the shared `GenericCrudView` component
     picks up custom fields — including rendering them as extra table columns — with no other
     custom-fields-specific code in that screen.
   - **8 screens predate that generic mechanism and hand-roll their own "Custom Fields" section**
     against the same underlying extension point, because their create/edit UI isn't
     `GenericCrudView`'s modal (a bespoke dialog or a full-page form instead):
     Webhooks, Data Subject Requests (create-only, by design — a submitted DSR moves through a
     review workflow, never a general edit), Message Templates, Tenant Plans, Tenant Feature
     Definitions, Plugin Definitions, Leads, and Themes.

*(Which exact ~20 generic screens are currently wired — Party People, Staff Members, and so on
— was last fully audited 2026-08-14 and wasn't re-verified for this rewrite; if you need the
full current inventory, check the `CrudConfig` for `entityTypeKey` across
`SCRIPE-Frontend/src/modules/**` directly, or the coverage-wave entries in
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.)*

## 7. How to define a field, step by step

1. Sign in as a tenant admin (or Super Admin — see the scope note below).
2. Go to `/custom-fields`, click **Add**.
3. Fill in: Entity Type (e.g. `party.person`), Key (lowercase, `^[a-z][a-z0-9_]*$`), Label
   (English required, Arabic optional), Value Type (one of the nine in §3), Required toggle,
   Sort Order.
   - If Value Type is **Select** or **MultiSelect**, an Options box appears — one option per
     line, identical format for both (§4).
   - If Value Type is **Text**, a **Validator** dropdown appears (§5), defaulting to "No
     validator." Choosing one of the 6 parameterized kinds reveals a **Validator Parameter**
     input right below it (a country dropdown for PostalCode, free text for the other five).
     `LongText`, `Date`, `DateTime`, and `MultiSelect` never show the Validator dropdown —
     validators remain Text-only (§5, §9).
4. Save. A 422 here means the definition itself was rejected — check the message against §5.4's
   definition-time table if a validator was involved, or the general field-validation rules
   otherwise (duplicate key, missing required field, etc.).

**Scope note:** a tenant admin's field is tenant-scoped by default. A Super Admin with no
tenant selected creates a **global** definition instead (inherited by every tenant) — the form
shows a "Global (all tenants)" switch when that applies. This part of the feature predates Step
2.5 and wasn't re-verified for this rewrite beyond confirming the permission/route facts below
still match source.

**Permissions:** `custom-fields.view` / `.create` / `.update` / `.delete`, plus the tenant's
`CustomFields.Access` edition feature and a `CustomFields.Fields.MaxPerTenant` quota (Free
edition ships `0` fields — the feature is plan-gated). Global definitions skip the per-tenant
quota check entirely.

## 8. How to test — step by step

### 8.1 Basic value round-trip (any type)

- [ ] Define a Text field (no validator) on `party.person`, e.g. key `nationality`.
- [ ] Open a Party People record, confirm the "Nationality" input appears, empty.
- [ ] Fill it in, save. Confirm no error and the record saves.
- [ ] Reopen the record. Confirm the value you entered is shown.
- [ ] Change it, save, reopen — confirm it updated.
- [ ] Clear it (empty the input), save, reopen — confirm it's genuinely empty now, not still
      showing the old value and not erroring.

### 8.2 Required-ness

- [ ] Mark the field Required. Try saving the record with the field left blank.
- [ ] **Expect:** 422, `VALIDATION_REQUIRED`, *"The '{key}' field is required."*
- [ ] Try saving with the field containing only spaces.
- [ ] **Expect:** the same 422 — whitespace-only counts as empty for every type.
- [ ] Unmark Required. Save the same blank value again.
- [ ] **Expect:** success — the field saves as cleared, no error.

### 8.3 Select options

- [ ] Define a Select field with options `Small`, `Medium`, `Large` (one per line).
- [ ] On a record, confirm the field renders as a dropdown with exactly those three choices.
- [ ] Save one of them. Confirm it round-trips on reopen.
- [ ] If you can submit a raw API call: try a value not in the list (or the right value with
      extra leading/trailing spaces submitted — the server trims before comparing, so this
      should still succeed) and a genuinely wrong value like `Extra-Large`.
- [ ] **Expect the wrong value to fail:** 422, `VALIDATION_INVALID_FORMAT`.

### 8.4 Attaching a validator (definition time)

- [ ] Try attaching any validator (e.g. `Iban`) to a **Number** field.
- [ ] **Expect:** 422 at definition-save time, *"A validator can only be attached to a Text
      field, not 'Number'."* The Validator dropdown shouldn't even be visible in the UI for a
      non-Text field, but confirm the server rejects it too (defense in depth).
- [ ] On a Text field, select `NumericRange` and leave the Validator Parameter blank, try to
      save.
- [ ] **Expect:** 422, *"'NumericRange' requires a parameter."*
- [ ] On a Text field, select `Iban` (a fixed-format kind) and try to also fill in a Validator
      Parameter, try to save.
- [ ] **Expect:** 422, *"'Iban' does not accept a parameter."*
- [ ] Select `PostalCode`, try the parameter `XX` via a raw API call (the UI's own dropdown
      won't offer this).
- [ ] **Expect:** 422, naming the 7 supported countries.
- [ ] Try `AE`.
- [ ] **Expect:** 422, the UAE-specific explanatory message (§5.3) — a **different** message
      from the `XX` case, not the generic one.

### 8.5 Validating values against an attached validator

Define a Text field with a validator attached, then use these vectors — all independently
verified (real published examples where one exists) — to confirm both the accept and reject
paths:

| Validator | Param | Valid value | Invalid value | Invalid reason |
|---|---|---|---|---|
| `Iban` | — | `DE89370400440532013000` | `DE88370400440532013000` | right shape, wrong checksum |
| `Imei` | — | `490154203237518` | `490154203237519` | right shape, wrong checksum |
| `SwiftBic` | — | `DEUTDEFF` | `1EUTDEFF` | wrong shape |
| `VehiclePlate` | — | `ABC 1234` | `!!invalid!!` | disallowed characters |
| `SaudiNationalId` | — | `1234567897` | `1234567890` | right shape, wrong checksum |
| `PostalCode` | `EG` | `11511` | `1151` | wrong digit count |
| `PostalCode` | `CA` | `K1A 0B1` | `D1A 0B1` | `D` is excluded from every position |
| `NumericRange` | `1,100` | `50` | `150` | out of range |
| `LengthRange` | `2,50` | `hello` | `a` | shorter than minimum |
| `OneOfList` | `red\nblue\ngreen` | `blue` | `Blue` | comparison is case-sensitive |
| `WildcardContains` | `@example.com` | `user@example.com` | `user@other.com` | doesn't contain the text |
| `WildcardStartsWith` | `INV-` | `INV-00123` | `PO-00123` | doesn't start with the text |

For each row: save the valid value, confirm success; save the invalid value, confirm a 422 with
the message from §5.4's table (not a 500, and not a generic/unrelated message).

### 8.6 Inline "+ Add custom field"

- [ ] On a screen with no custom fields defined yet for its entity type, confirm no "Custom
      Fields" section appears at all.
- [ ] Click **+ Add custom field**. Confirm the entity type is shown as fixed context (not an
      editable dropdown).
- [ ] Create a Text field with a validator attached, save.
- [ ] Confirm the dialog closes and the new field appears immediately in the same, still-open
      form, empty.
- [ ] As a user **without** `custom-fields.create`, confirm the trigger doesn't appear at all,
      while the Custom Fields section itself (filling in *existing* fields) still works.

### 8.7 One of the 8 hand-rolled forms

- [ ] Pick one of Webhooks / DSR Requests / Message Templates / Tenant Plans / Tenant Feature
      Definitions / Plugin Definitions / Leads / Themes and repeat 8.1–8.2 there, to confirm the
      hand-rolled wiring behaves the same as the generic path.

### 8.8 LongText

- [ ] Define a LongText field. Save a value around 5,000 characters (over Text's 4000 cap, under
      LongText's own 10,000). **Expect:** saves and round-trips in full.
- [ ] Try a value over 10,000 characters. **Expect:** 422, `VALIDATION_MAX_LENGTH`, *"'{key}' must
      not exceed 10000 characters."* — not a 500, and the text you typed should still be visible
      in the field afterward (not silently truncated or cleared).
- [ ] Confirm the field renders as a real multi-line textarea, not a single-line input.
- [ ] Confirm no Validator dropdown appears for this field (§9 — validators are Text-only).

### 8.9 Date — the true-calendar-date behavior and the historical day-shift bug

- [ ] Define a Date field. Save a value, reopen the record, confirm the exact date you entered is
      shown — do this from at least one machine/browser whose local timezone is west of UTC (e.g.
      set it to `America/Los_Angeles` temporarily) as well as one at or east of UTC. **Expect:**
      the same date in both cases. If the west-of-UTC case shows the day *before* what you
      entered, that is the historical bug described in §3.1 — it should not reproduce; report it
      if it does.
- [ ] Submit a genuinely unparsable value via a raw API call. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{key}' expects a date."*

### 8.10 DateTime + timezone

- [ ] Define a DateTime field. Save an instant, confirm the picker requires (or defaults) a
      timezone alongside it — you should never be able to save an instant with no zone at all
      through the UI.
- [ ] Reopen the record. Confirm both the instant and its zone are displayed, and that the zone
      shown is the one you actually picked, not silently reinterpreted in your own browser's
      local timezone.
- [ ] Use the "Change" link to open the timezone picker, search for a real zone (e.g. "Cairo" or
      "Tokyo"), select it, save, and confirm it applies.
- [ ] Via a raw API call, submit an instant with `timeZoneId` omitted or blank. **Expect:** 422,
      `VALIDATION_INVALID_TIMEZONE`, *"A timezone id is required."*
- [ ] Via a raw API call, submit a nonsense `timeZoneId` (e.g. `"Not/AZone"`). **Expect:** 422,
      `VALIDATION_INVALID_TIMEZONE`, *"'{timeZoneId}' is not a recognized IANA timezone id."*

### 8.11 MultiSelect

- [ ] Define a MultiSelect field with options `Red`, `Green`, `Blue`, `Yellow` (one per line,
      same box as Select).
- [ ] On a record, select Blue then Red (a non-alphabetical, non-definition order). Save, reopen,
      confirm they still show Blue-then-Red, not re-sorted.
- [ ] Remove one selection from a 3+ selection, confirm the remaining ones keep their original
      relative order.
- [ ] Confirm the "N of 19 selected" counter is visible and updates as you select/deselect.
- [ ] Configure 20+ options on the field, select 19, and confirm every remaining option becomes
      genuinely unpickable in the UI (not merely styled differently) — clicking one should do
      nothing.
- [ ] Via a raw API call, submit 20 valid, distinct labels for the same field. **Expect:** 422,
      `VALIDATION_MAX_LENGTH`, *"'{key}' allows at most 19 selected options."*
- [ ] Via a raw API call, submit a label that isn't one of the field's options. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{value}' is not one of the allowed options for '{key}'."*
- [ ] Via a raw API call, submit the same valid label twice in one request. **Expect:** 422,
      `VALIDATION_UNIQUE`, *"'{value}' was selected more than once for '{key}'."*

## 9. Known limitations — stated honestly

- **No retro-validation of existing values.** Attaching a validator to a Text field that
  already has saved values does **not** check those existing values. They stay exactly as they
  are — including values that would now fail the new validator — until someone opens that
  record, re-enters the value, and saves it again. There is exactly one place value-validation
  runs (the save path), and nothing re-walks historical data when a validator is newly attached
  or changed.
- **Validators are Text-only.** There is no way to attach a format check to a Number, Boolean,
  Date, Select, LongText, DateTime, or MultiSelect field. The Validator dropdown itself is only
  ever shown for a Text field.
- **The admin definitions list cannot be filtered or searched by validator kind.** The only way
  to see which validator a field has is to open its own edit form — there's no "show me every
  field using IBAN" view or filter anywhere in the admin UI.
- **Whitespace-only values skip validation entirely, unless the field is also Required.** As
  described in §3, a value that is `null` or all-whitespace is treated as "empty" before any
  validator ever runs. On a field that isn't Required, submitting `"   "` (spaces) saves the
  field as cleared with no validator error — even if a strict validator like `Iban` is attached.
  Only a **Required** field forces that same whitespace-only submission to fail (with the
  generic "field is required" error, not a validator-specific one).
- **MultiSelect's stored read-order is selection order, not the admin's configured option
  order.** If you select "Blue" then "Red" on a field whose Options box lists Red before Blue,
  the value reads back as Blue-then-Red every time (§3.1/§8.11) — this is by design (it's what
  makes selection-order round-tripping work at all), but it means a table column showing a
  MultiSelect value is *not* guaranteed to list selections in the same order the admin authored
  the option list, which can look surprising the first time you notice it.
- **LongText has no client-side pre-submit check against its own 10,000-character cap.** The
  on-screen counter turns red past the limit and an actual save still correctly gets a 422 — but
  unlike MultiSelect (which blocks a 20th selection in the UI itself), LongText will let you keep
  typing past the cap and only reject the save server-side.
- **The MultiSelect ceiling (19) and the LongText cap (10,000) are fixed, code-owned constants,
  not per-field configuration.** There is no admin-facing way to raise or lower either number for
  a specific field.

## 10. Technical reference (for the next person modifying this)

**Value entity:** `CustomFieldValue`
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs`) — and
its Wave 1 dual-write twin, `EntityFieldValue`. As of Wave 3.1, **seven** typed columns, not four:
`ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate` (original) plus `ValueDateOnly` (`Date`),
`ValueTimeZoneId` (`DateTime`, paired with `ValueDate`), and `ValueLongText` (`LongText`). Each
row populates exactly the column(s) its own value type owns and nulls the rest, though — as a
narrow, non-user-facing note for anyone touching this code — only the four Wave-3.1-and-later
handlers explicitly null the three new columns on write; the five pre-existing handlers simply
never touch them, which is harmless in practice because a given field's value type never changes.
Attached to any record via `EntityTypeKey` + `OwnerEntityId` (no foreign key), unique per
`(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)` — this index was deliberately kept even
for `MultiSelect` (design spec ruling R2, Wave 3.1); `MultiSelect`'s multiplicity lives entirely
in a separate child table (below), not in extra rows here. `ValidatorKind`/`ValidatorParam`
(Wave 2 Step 2.5) live on the **definition** entity, `CustomField`, not on the value row.

**MultiSelect's child table:** `EntityFieldValueOption`
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/`) — one row per selected
option, `Cascade`-deleted with its parent `EntityFieldValue`, `NoAction`-linked to the selected
`FieldOption`. Carries its own `TenantId` (mirrored from the parent, required so the app's
reflection-based tenant filter actually applies to it), `SortOrder` (selection order, not
`FieldOption`'s admin-authored order), and `OptionLabelSnapshot` (a text fallback, the same role
`ValueText` already plays for Select). `CustomFieldValue` has no equivalent child table — the
child rows exist only on the `EntityFieldValue` side; `MultiSelect`'s dual-write parity for the
legacy side is carried entirely by `ValueText`'s newline-joined label list.

**Value-type dispatch:** `IValueTypeHandler`
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/ValueTypes/`) — one
implementation per value type: the original five (`TextValueTypeHandler`,
`NumberValueTypeHandler`, `BooleanValueTypeHandler`, `DateValueTypeHandler`,
`SelectValueTypeHandler`) plus Wave 3.1's four (`LongTextValueTypeHandler`,
`DateTimeValueTypeHandler`, `MultiSelectValueTypeHandler`, and `DateValueTypeHandler` itself,
rewritten in place rather than replaced). All resolved through a registry, checked at startup
against `Enum.GetValues<CustomFieldValueType>()` for completeness (Wave 3.1) so a type with no
handler, no DI registration, or no `Descriptor` fails a real test instead of only a runtime 422.
The `ValidatorKind` dispatch (§5) lives entirely inside `TextValueTypeHandler.Validate`/
`RunValidator` plus the pattern/checksum table in `ValidatorPresets.cs` — every other handler,
including all four Wave 3.1 ones, is untouched by validators.

**DateTime's and MultiSelect's non-scalar wire shapes:** unlike every other type, `DateTime`'s
`Parse` does not delegate to the shared scalar-extraction helper — its payload is a JSON object
(`{ value, timeZoneId }`), returned internally as a `DateTimeZoneInput`/`DateTimeZoneValue` pair.
`MultiSelect`'s `Parse` likewise does not delegate — its payload is a JSON array of strings. Both
deliberately opted out of the shared helper (which fails closed on objects/arrays by design) with
their own hand-written, fail-closed parsing, rather than widening that helper for two callers.

**Read-side day-shift fix (frontend):**
`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/formatCustomFieldValue.tsx`,
the `case "Date"` branch — parses a bare `"yyyy-MM-dd"` string into a **local** `Date` via the
3-argument constructor (never the 1-argument ISO-string constructor, which parses as UTC midnight
and previously caused the day-shift bug described in §3.1). `case "DateTime"` and
`case "MultiSelect"` are separate, real branches in the same file (chips for MultiSelect, an
explicit resolved-zone render for DateTime via `core/utils/timezone.ts`'s `formatInTimeZone`) —
this file remains a hand-maintained switch, not catalog-driven, a structural choice carried
forward from Wave 2.

**Edit-side controls (frontend), one file each:**
`LongTextCustomFieldControl.tsx`, `DateTimeCustomFieldControl.tsx` (+ a new, reusable
`TimezonePicker.tsx`, sourced from the runtime's own `Intl.supportedValuesOf("timeZone")`), and
`MultiSelectCustomFieldControl.tsx` (`MULTI_SELECT_MAX_SELECTIONS = 19`), all under
`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/`. `Date`
itself has no new control file — it reuses the pre-existing `DatePicker` dispatch, only the
read-side formatter and the control's `placeholder` (for its accessible name) changed.

**Definition-time validator gate:** `ValidatorKindOwnership.ValidateValidator`
(`CustomFields.Application/ValueTypes/ValidatorKindOwnership.cs`) — the one function both
`CreateCustomFieldCommandHandler` and `UpdateCustomFieldCommandHandler` call. Update always reads
`ValueType` off the already-loaded entity, never off the request — `UpdateCustomFieldRequest`
carries no `ValueType` field at all, specifically so there's nothing for a malicious or buggy
client to lie about.

**API — definitions:** `CustomFieldsController`, base route `api/v1/custom-fields`,
`[AdminOnly]` + per-action `[PermissionRequired("custom-fields.{view|create|update|delete}")]`.

**API — values:** `CustomFieldValuesController`, base route `api/v1/custom-fields/values`,
`[AdminOnly]` (the handlers separately check the specific entity type's own `.view`/`.update`
permission resource at request time):

| Method | Route | Purpose |
|---|---|---|
| GET | `/{entityTypeKey}` | Active definitions for that entity type, values unset — the create-form shape |
| GET | `/{entityTypeKey}/{ownerId}` | Definitions merged with one record's stored values — the edit-form shape |
| PUT | `/{entityTypeKey}/{ownerId}` | Full-replace save of one record's values |
| POST | `/{entityTypeKey}/bulk` | Definitions + values for up to 100 owner ids at once — backs table-column rendering |

A `PUT` save is a **full replace**: every active field's current value is sent every time; a
field you clear is stored as cleared (row kept, not deleted); a field you never touch keeps its
existing value.

**Frontend integration:** `src/core/crud/customFieldsExtension.tsx` defines the extension-point
interface `GenericCrudView` depends on without ever importing the CustomFields module directly.
The CustomFields module implements it and self-registers via a side-effect import wired into
`src/app/layout.tsx` → `AppProvider`. `CrudConfig.entityTypeKey?: string` is the one line a
screen sets to opt in.

**Value-type catalog (frontend):**
`src/modules/custom-fields/custom-fields/custom-field/src/presentation/valueTypeRegistry.ts` —
`ALL_VALUE_TYPES` (all 9 names, in the same order as the backend `CustomFieldValueType` enum) and
`VALUE_TYPE_CATALOG` (per-type badge variant, whether it has a placeholder/options, and its
`FieldConfigType` — `"textarea"` for LongText, `"datetime"` for DateTime, `"multi-select"` for
MultiSelect, `"date"` for Date, unchanged). Both `renderCustomFieldControl.tsx` (edit dispatch)
and `formatCustomFieldValue.tsx` (read-side formatting, hand-maintained switch, see above) carry
their own throwing completeness gates in their test files — a value type present in the catalog
but missing a real dispatch branch fails a real, named test, not a silent fallback.

**Validator catalog (frontend):**
`src/modules/custom-fields/custom-fields/custom-field/src/presentation/validatorKindRegistry.ts`
— `ALL_VALIDATOR_KINDS` (the 13 members, in enum order) and `VALIDATOR_KIND_CATALOG` (per-kind
label key, whether it takes a parameter, its hint key, and — PostalCode only — its supported
country list). The admin picker (`CustomFieldListView.tsx` / `InlineAddCustomFieldDialog.tsx`)
is entirely catalog-driven — the 6 parameter fields are generated by filtering this catalog, not
hand-written once per kind, so the frontend's offered options can't silently drift from the
backend's actual gate.

**A structural note for anyone touching the schema next:** `ValidatorKind`/`ValidatorParam` are
the **first** two columns on `CustomField` that are *not* mirrored into the newer
`FieldDefinition`/`FieldVersion` tables the module is gradually migrating toward (every other
`CustomField` column has a twin there). Whoever eventually implements the column-drop cutover
described in the design spec's Wave 1 Step 1.5 Part B must carry these two forward explicitly,
or the validator feature silently disappears in that cutover. See
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s Wave 2 Step 2.5 entry (ruling R13) for the full
reasoning.

**Design of record:** `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (architecture,
all wave-by-wave decisions), `reports/SCRIPE_CustomFields_Wave2_Step2.5_ValidatorKind_Pre_Plan_Analysis.md`
(the validator feature's own rulings, R1–R13), and
`reports/SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` (this wave's own rulings, R1–R11,
including why `MultiSelect`'s unique-index question was decided the way it was) for exactly what
was built, why, and what remains open. Full commit-by-commit record, every accepted deviation, and
every open follow-up from this wave: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s "Wave 3.1 —
Tier A Completion" section.
