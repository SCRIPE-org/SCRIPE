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
> **Current as of 2026-08-21.** This revision adds Wave 6's admin-surface rows — definition
> history (§8.25), usage and impact with a delete that refuses to destroy data (§8.26), definition
> export to a spreadsheet (§8.27), group stable keys and schema export (§8.28), and the two
> classification flags (§8.29). Value-type coverage is unchanged at seventeen; nothing below about
> the types themselves has moved.
>
> **Read §11 before concluding a value type is missing.** Five further types are designed and now
> unblocked but not built, and one thing that looks buildable — shared option sets — has its
> database in place and no UI at all.
>
> **Previously current as of 2026-08-19** (Wave 3.3 Tier B batch 2 — `Currency`, `Duration`, `Time`, `Color`
> — layered on top of Wave 3.2's `Email`/`Url`/`Phone`/`Percent`/`Rating`, and Wave 3.1's
> `LongText`, `Date` as a true calendar date, `DateTime` with a per-value timezone, and
> `MultiSelect`). Every claim below was checked against the real source at that date; nothing here
> is carried forward on trust. Where a claim below predates this date and wasn't re-checked for
> this rewrite, it says so.
>
> **All seventeen value types are now reachable end to end.** Wave 3.3's four types have both a
> backend handler and, as of this revision, a real edit control, read-side formatter, and admin
> definition support — a tenant admin can define a `Currency`/`Duration`/`Time`/`Color` field and a
> QA tester can exercise the full save/reopen loop through the product UI, not just via raw API
> calls. See §3.3 for the four types in detail. Two of this wave's rulings are worth knowing before
> you test: **`Currency` stores a plain decimal amount, not minor units** (§3.3), and **`Duration`
> stores plain **minutes**, not seconds** (§3.3) — both are deliberate departures from the design
> spec's own literal wording, made on evidence from this codebase's own conventions, not
> oversights.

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
- **Value Types catalog:** route `/custom-fields/value-types`, reached from a link in the
  `/custom-fields` page header. Read-only reference; see §8.21. There is no sidebar entry for it —
  sidebar navigation is backend-seeded and this page was deliberately not added to that seed.
- **Backend module:** `SCRIPE-Backend/src/Modules/CustomFields/`.
- **Frontend module:** `SCRIPE-Frontend/src/modules/custom-fields/`.
- **Core integration point:** `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` — the
  typed extension interface every value-entry screen goes through.

## 3. The seventeen value types

Every custom field has exactly one value type, chosen when the field is defined and never
changed afterward. Each type stores into its own column(s) on
`CustomFieldValue`/`EntityFieldValue` and is validated differently. The first five have been
stable since before Wave 3.1; the next four (`LongText`, `Date`'s new storage, `DateTime`,
`MultiSelect`) shipped in Wave 3.1 and are covered in §3.1; five more (`Email`, `Url`,
`Phone`, `Percent`, `Rating`) shipped in Wave 3.2 and are covered in §3.2; the last four
(`Currency`, `Duration`, `Time`, `Color`) shipped in Wave 3.3 and are covered in §3.3.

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
| **Email** | `ValueText` | Length ≤ 4000, then must parse as a structural email address (`MailAddress`, no regex). | **New in Wave 3.2.** Cannot carry a validator (§5 is Text-only) — see §3.2. |
| **Url** | `ValueText` | Length ≤ 4000, then must be an absolute URI whose scheme is exactly `http` or `https`. | **New in Wave 3.2.** The module's first live rendered `<a href>` — see §3.2's security note. |
| **Phone** | `ValueText` | Must match E.164 **shape**: leading `+`, first digit 1-9, 8–15 digits total. | **New in Wave 3.2.** Shape only, not real-number assignability — see §3.2. |
| **Percent** | `ValueNumber` (`decimal(18,6)`) | Must parse as a number, and fall between 0 and 100 inclusive. Decimals allowed. | **New in Wave 3.2.** Stores the typed number as-is (25 stores as `25`, not `0.25`) — see §3.2. |
| **Rating** | `ValueNumber` (`decimal(18,6)`) | Must parse as a **whole number** from 1 to 5 inclusive. | **New in Wave 3.2.** `0` is rejected, not treated as "unrated" — see §3.2. |
| **Currency** | `ValueNumber` (`decimal(18,6)`, the amount) + `ValueCurrencyCode` (new column, max 3 chars, the code) | Both pieces required together: amount must parse as a number, code must be exactly 3 uppercase ASCII letters. | **New in Wave 3.3.** Stores the amount as a plain decimal, **not minor units** — see §3.3. |
| **Duration** | `ValueNumber` (`decimal(18,6)`) | Must parse as a number, and must not be negative. | **New in Wave 3.3.** The unit is **minutes**, always — see §3.3. |
| **Time** | `ValueText` | Must be exactly `HH:mm:ss` (un-padded input is accepted and normalised), 24-hour, hours 0-23 / minutes 0-59 / seconds 0-59. | **New in Wave 3.3.** Text, not `TimeOnly` — see §3.3 for why. |
| **Color** | `ValueText` | Must match `^#([0-9a-fA-F]{3}\|[0-9a-fA-F]{6})$` — a 3- or 6-digit hex color. | **New in Wave 3.3.** Stored lowercase; `#abc` and `#aabbcc` are distinct, valid, unmerged shapes — see §3.3. |

### Required-ness and empty values

Every field has an **Required** toggle. The same emptiness rule applies to all seventeen types: a
value counts as **empty** if it's missing from the request entirely, or — for a string —
if it's `null` or made up only of whitespace. `MultiSelect` additionally treats an explicitly
submitted empty array (`[]`) as empty, the same way a blank scalar means "no value" for every
other type. `DateTime` treats a value as empty only when **both** the instant and the zone are
missing — see §3.1 for why a half-filled `DateTime` is deliberately *not* treated as empty.
**`Rating` treats an explicitly submitted `0` as a real, non-empty value, not as "unrated"** —
only a genuinely missing/blank submission counts as empty; a `0` reaches the same range check a
`6` would and is rejected. See §3.2 for why. **`Currency` treats a value as empty only when
**both** the amount and the currency code are missing** — the same DateTime-style pairing rule,
for the same reason: an amount with no code (or a code with no amount) is a genuinely invalid,
non-empty submission, not "nothing to save," and must reach validation and fail there with a real
error rather than being silently treated as cleared. See §3.3.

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

### 3.2 The five Wave 3.2 types, in detail

None of these five can carry a `ValidatorKind` (§5) — validators remain Text-only, a deliberate
scope call this wave (the same one Wave 3.1 already made for `LongText`), not an oversight. A
tenant that wants "an email address plus extra constraints" needs a Text field with a validator
attached instead.

**`Email` — a real address, structurally parsed, not regex-matched.** Renders as a native
`type="email"` input. Checked in this order: length ≤ 4000 characters (a defensive guard against
the shared `ValueText` column's own cap — this is not a meaningful real-world limit, since no
real email address gets remotely close to it), then structural parsing via .NET's own
`MailAddress` constructor plus an exact-match check on `.Address`. That second check is what
rejects a display-name wrapper like `"Display Name <valid@example.com>"` — `MailAddress` parses
that successfully, but a plain Email field has no concept of a display name to keep, so it's
rejected rather than silently stripped. Stored exactly as typed after trimming — no lowercasing,
so `User.Name+Tag@Example.COM` round-trips byte-identical. On read, renders as a real
`mailto:` link.

- **How to test by hand:** define an Email field, save a normal mixed-case address, reopen, and
  confirm it's shown as a clickable `mailto:` link with the exact case you typed. Try a
  malformed string, and separately a display-name-wrapped address like
  `"Test User <test@example.com>"`.
- **What a failure looks like:** a malformed or display-name-wrapped value is HTTP 422,
  `errorCode: "VALIDATION_INVALID_EMAIL"`, message `'{key}' is not a valid email address.` An
  over-4000-character value is HTTP 422, `errorCode: "VALIDATION_MAX_LENGTH"`, message
  `'{key}' must not exceed 4000 characters.`

**`Url` — this module's first live rendered link, and its one real security ruling this wave.**
Renders as a native `type="url"` input. Checked in this order: length ≤ 4000 characters (same
defensive guard as Email), then must parse as an absolute URI (`Uri.TryCreate`, `UriKind.Absolute`
— a bare host like `example.com` with no scheme is rejected, not guessed at), then its scheme must
be **exactly `http` or `https`** — every other scheme (`javascript:`, `data:`, `vbscript:`,
`file:`, `ftp:`, `mailto:`, anything else) is rejected. This is a real security boundary, not a
style preference: on read, a Url value is rendered as a real `<a href target="_blank"
rel="noopener noreferrer">` anchor — the module's first live anchor tag — and a stored
`javascript:` value opened as a link would be stored XSS. `http://` (not just `https://`) is
deliberately allowed: a tenant storing a plain company site or an internal
`http://localhost:3000` during setup is legitimate data, not a webhook delivery target (this is
why the check is its own CustomFields-owned allowlist, not a reuse of the webhook module's
HTTPS-only/loopback-blocking policy). As defence in depth, the **read side also re-checks the
scheme** before rendering a clickable link — so even a row written before this wave's own
validation existed can never render as a live `javascript:`/`data:`/etc. anchor; it shows as
plain, inert text instead.
- **How to test by hand:** define a Url field, save `http://example.com` and separately
  `https://example.com`, confirm both round-trip and render as clickable links opening in a new
  tab. Via a raw API call, try `javascript:alert(1)`, `data:text/html,x`, `ftp://example.com`, and
  a bare host with no scheme like `example.com`.
- **What a failure looks like:** any disallowed scheme or unparsable value is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' must be an http or https URL.` An
  over-4000-character value is HTTP 422, `errorCode: "VALIDATION_MAX_LENGTH"`, message
  `'{key}' must not exceed 4000 characters.`

**`Phone` — E.164 shape on the server, real-number assignability on the client, deliberately
different checks.** Wires in the existing, mature `PhoneInput` component (country flags, country
search, RTL support) for the first time. Stored as canonical E.164 (e.g. `+201234567890`) in
`ValueText`, with **no separate region/country column** — the region is derived from the number
itself for display (both by the frontend's own `PhoneInput` and, on read, by reformatting through
`libphonenumber-js` for a human-friendly international display). The **known, accepted gap**: a
handful of calling codes are shared by more than one country (NANP `+1` spans the US, Canada, and
several Caribbean nations), so the displayed flag can occasionally show the wrong country within
that shared code — a narrow display imperfection, not a data-integrity problem.
The **server only validates shape** — structural E.164 grammar (leading `+`, first digit 1-9, 8 to
15 digits total), no phone-parsing library, no regex. The **frontend additionally validates real
assignability** via `libphonenumber-js` — whether the specific digits are actually assignable
within the selected country's real numbering plan. This asymmetry is deliberate, not an oversight:
a value like `+10000000000` is shape-valid (11 digits, starts with a non-zero digit) but is not a
real, assignable NANP number — the UI's own picker won't let you construct that value, but a raw
API call bypassing the UI can still save it, and the server will accept it. That's treated as an
accepted data-quality gap, not a security issue.
- **How to test by hand:** define a Phone field, use the picker to search for a country (e.g.
  "Egypt"), enter a real-looking number, save, reopen — confirm it displays reformatted in
  international style (e.g. `+20 123 456 7890`), not the bare stored string. Via a raw API call,
  try a value missing the leading `+`, one with a leading `0` right after the `+`, one with an
  embedded letter, one with only 7 digits, and one with 18 digits.
- **What a failure looks like:** any shape violation is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' is not a valid phone number.` There
  is no length-cap error distinct from the shape check — E.164 grammar itself caps a valid value
  at 16 characters, well under the shared column's own limit.

**`Percent` — stores exactly the number you type, 0 to 100, not a 0-1 fraction.** Renders as a
plain numeric input (it reuses Number's own input surface — there is no separate "percent" input
type in the product). Checked: must parse as a number, and must fall between 0 and 100 inclusive.
Decimals are allowed and preserved exactly (`33.5` stays `33.5`, up to six decimal places) — unlike
Rating, a percentage is meaningful as a fraction of a point. **The storage convention matters for
anyone reading raw data or building an export**: a field showing "25%" to a user is stored as the
number `25`, never as `0.25`. On read, it displays as the plain number with a hand-appended `%`
sign (e.g. `25%`, `33.5%`) — never via a fraction-based percent formatter, specifically to avoid a
`25` being misread as `2500%`.
- **How to test by hand:** define a Percent field, save `25`, reopen, confirm it displays as
  `25%` (not `2500%` or `0.25%`). Save a fractional value like `33.5`, confirm it round-trips and
  displays as `33.5%`. Try `0` and `100` (both valid, the inclusive boundary).
- **What a failure looks like:** a non-numeric value is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' expects a number.` A value outside
  0–100 (e.g. `150` or `-5`) is HTTP 422, `errorCode: "VALIDATION_RANGE"`, message
  `'{key}' must be between 0 and 100.`

**`Rating` — a whole number from 1 to 5, and `0` is invalid, not "unrated."** Renders as a
draggable slider (min 1, max 5, step 1) — there is no star-glyph control in this version; the read
side simply shows `"N / 5"` (e.g. `"3 / 5"`). "Unrated" means the field was left genuinely empty
(never touched, or explicitly cleared) — an explicitly submitted `0` is a real, non-empty value
that fails the 1–5 range check exactly like a `6` would, with the same error. Fractional values
are also rejected (`3.5` is not a valid rating) — this is a real difference from Number, which
allows any decimal. **A known, display-only limitation**: because a slider always needs a real
number to position its thumb, an untouched Rating field visually shows the thumb sitting at
position 1 — that does **not** mean the field has been saved as `1`; nothing is submitted until
you actually drag the slider, so an untouched field still saves as empty.
- **How to test by hand:** define a Rating field. On a fresh record, confirm the slider shows at
  its leftmost (1) position but the field is not yet considered filled — save without touching it
  and confirm it saves as empty, not as `1`. Drag to select `4`, save, reopen, confirm `4` is
  shown. Via a raw API call, try submitting `0`, `3.5`, and `6`.
- **What a failure looks like:** a non-numeric value is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' expects a number.` `0`, any
  fractional value, or any value outside 1–5 is HTTP 422, `errorCode: "VALIDATION_RANGE"`,
  message `'{key}' must be a whole number from 1 to 5.`

### 3.3 The four Wave 3.3 types, in detail

None of these four can carry a `ValidatorKind` (§5) — validators remain Text-only, the same
scope call every prior wave has made. Two of these rulings deliberately depart from the design
spec's own literal wording (§4.3) — not from an oversight, but because this codebase's own
existing, load-bearing conventions contradicted the spec's sketch. Both departures are called out
explicitly below; see `reports/SCRIPE_CustomFields_Wave3.3_TierB2_Pre_Plan_Analysis.md` (R1–R6)
for the full evidence trail.

**`Currency` — an amount and its ISO 4217 code, required together, and the amount is stored as a
plain decimal, NOT minor units.** Renders as two independent native inputs side by side inside one
labelled group: an amount input (`type="number"`) and a 3-character currency-code input
(`type="text"`, auto-uppercased and letter-filtered as you type — the backend rejects lowercase
outright, it does not coerce it). **Storage matters here**: the design spec's own §4.3 says
"minor-units integer" (the way Stripe represents `$1.00` as `100`), but this codebase's own
billing code (`EditionPrice`, `PaymentTransaction`, `Invoice`, the commission ledger entities)
uniformly stores plain `decimal` amounts, and `CatalogPricing.Domain`'s own pricing engine states
that convention outright. Currency follows that convention: a field showing `100.50` is stored as
exactly `100.50`, never `10050`. Minor units exist only at the Stripe API boundary elsewhere in
the app, never in a custom field's own storage. The currency code is shape-validated only —
exactly three uppercase ASCII letters — against no authoritative ISO 4217 list (none exists
in-repo), so a well-formed but unassigned code like `ZZZ` is accepted. **Both pieces are required
together, not independently**: an amount with no code (or a code with no amount) is rejected, not
treated as "half-saved" — a visible hint under the two inputs states this, and the save flow
checks it client-side before ever calling the API, in addition to the server's own 422. On read,
displays via `Intl.NumberFormat` with `currencyDisplay: "code"` (e.g. showing the ISO code rather
than a symbol, so `EUR` and `USD` never look ambiguous), falling back to `"{code} {amount}"` if
the stored code isn't a currency `Intl` recognizes (e.g. `ZZZ`).
- **How to test by hand:** define a Currency field, save an amount and a code together (e.g.
  `100.50` / `USD`), reopen, confirm both round-trip and the amount displays with the currency
  code, not a symbol. Try typing a lowercase code (e.g. `usd`) — confirm the input itself forces
  it to uppercase as you type. Via a raw API call, submit an amount with no code, and separately a
  code with no amount.
- **What a failure looks like:** submitting only one of the two pieces (via a raw API call, or by
  bypassing the client-side hint) is HTTP 422 either way, `errorCode: "VALIDATION_INVALID_FORMAT"`
  — a non-numeric or missing amount gives `'{key}' expects a numeric amount.`; a missing, too-long,
  too-short, or lowercase code gives `'{key}' must have a valid 3-letter ISO 4217 currency code.`
  The client-side check (before any API call) shows `'{field}' needs both an amount and a currency
  code.`

**`Duration` — a plain number, and the unit is MINUTES, always.** Renders as a number input
(minimum `0`) with a real, visible "minutes" label next to it — never a bare unlabelled number.
**This is the one detail to get right when testing or reading raw data**: the design spec's own
§4.3 sketch called for an ISO 8601 duration string in seconds, but no ISO 8601 duration parser
exists anywhere in this backend, and the codebase's own repeated convention for duration-shaped
data — in the exact booking/scheduling modules the spec itself names as Duration's motivating use
case — is a plain integer count of minutes. A stored `90` means **90 minutes**, not 90 seconds.
Decimals are allowed for sub-minute precision (`1.5` means 90 seconds) and are preserved exactly.
Negative values are rejected; `0` is accepted (a legitimate "no buffer/no duration"); there is no
upper bound.
- **How to test by hand:** define a Duration field, save `90`, reopen, confirm it displays as
  `90 minutes`. Save a fractional value like `1.5`, confirm it round-trips exactly (not rounded to
  `2`). Save `0`, confirm it's accepted.
- **What a failure looks like:** a non-numeric value is HTTP 422,
  `errorCode: "VALIDATION_INVALID_FORMAT"`, message `'{key}' expects a number of minutes.` A
  negative value (e.g. `-5`) is HTTP 422, `errorCode: "VALIDATION_RANGE"`, message
  `'{key}' must not be negative.`

**`Time` — a 24-hour clock time, stored as canonical `HH:mm:ss` text, not a database time type.**
Renders as a native `<input type="time">` with its seconds field enabled, so what you type
round-trips exactly, seconds included. Stored as zero-padded text (e.g. `"09:05:00"`), not a
`TimeOnly`/`time` database column — this is a deliberate storage choice (§4.3 itself left the
column shape open, "`ValueText` or `time`"), made partly because this codebase already has a
`TimeOnly` column shipped elsewhere (FacilityOperations' `OperatingPolicy.OpensAt`/`ClosesAt`)
that maps to a **lexical string** on Oracle rather than a real time type — see the note at the end
of this section. Text avoids repeating that same gap for a brand-new column. Submitting an
un-padded time (e.g. `9:5:0` via a raw API call) is **accepted and normalised** to the padded
canonical form before storage — it is never rejected for being un-padded, and two submissions of
the same time in different digit widths always converge on the identical stored string. On read,
the stored text is parsed and rendered through the browser's own locale-aware time formatter
(e.g. a 12-hour "9:05:00 AM" for an en-US reader), not shown as the raw `24:00`-style string.
- **How to test by hand:** define a Time field, save `14:30:00` via the picker, reopen, confirm it
  round-trips and displays in your locale's own time format. Via a raw API call, submit `9:5:0`
  (un-padded) and confirm the value actually stored is `09:05:00`.
- **What a failure looks like:** any value that isn't exactly 3 `:`-separated 1-2-digit components
  with hours 0-23 / minutes 0-59 / seconds 0-59 is HTTP 422, `errorCode: "VALIDATION_INVALID_FORMAT"`,
  message `'{key}' must be a valid 24-hour time in HH:mm:ss format.` This includes an out-of-range
  component (`"24:00:00"`, `"12:60:00"`, `"12:00:60"`) and non-time text.

**`Color` — a hex color, stored lowercase, via the same picker the rich-text editor uses.**
Renders through `core/ui/rich-text-editor/ColorPickerField.tsx` — a 20-swatch grid plus a custom
hex-entry field — reused here rather than the product building a second color picker; its
translations are now CustomFields' own, not the editor's borrowed ones. Accepts either a 3-digit
shorthand (`#abc`) or a full 6-digit hex value (`#aabbcc`); both are legal, and — this is a real,
deliberate limitation, not a bug — **the two shapes are never unified**: saving `#abc` keeps it
stored as `#abc`, it is not expanded to `#aabbcc`, even though a renderer treats them as the same
color. What *is* guaranteed is that the same submitted value can't persist two ways: case is
normalised to lowercase on save, so `#AABBCC` and `#aabbcc` both store as `#aabbcc`. On read,
shows a small color swatch next to the raw hex text.
- **How to test by hand:** define a Color field, pick a swatch or type a custom hex value like
  `#AABBCC`, save, reopen, confirm it displays lowercase (`#aabbcc`) with a matching-color swatch.
  Save a 3-digit shorthand like `#abc` separately, confirm it stays `#abc` (not expanded to
  `#aabbcc`).
- **What a failure looks like:** any value that isn't `#` followed by exactly 3 or exactly 6 hex
  digits is HTTP 422, `errorCode: "VALIDATION_INVALID_FORMAT"`, message
  `'{key}' must be a valid hex color, e.g. #RRGGBB or #RGB.`

**A cross-module finding surfaced by building `Time`, not fixed by this wave**:
`FacilityOperations.Domain.Entities.OperatingPolicy`'s `OpensAt`/`ClosesAt` columns are a real
.NET `TimeOnly`, but — because a Core file (`DatabaseConventions.cs`) has no `TimeOnly` mapping
branch — they persist as a **plain lexical string** (`NVARCHAR2(48)`) on Oracle, confirmed
directly from that module's own generated migration DDL. A lexical string will not sort or
compare correctly as a time on that provider. This is FacilityOperations' own pre-existing gap,
not something Custom Fields' `Time` type touches or fixes — it's recorded here because it's the
reason `Time` deliberately stores text instead of trying to adopt `TimeOnly` itself (adding the
missing mapping branch would have altered how that already-shipped, live table is read).

## 4. Select field options

A Select field's allowed values live in one newline-delimited string on the field definition
(`Options` — one option per line, e.g. `Small\nMedium\nLarge`). Blank lines are dropped and
each line is trimmed before comparison, on both the read side (what options the picker offers)
and the write side (validating a submitted value) — the same parser backs both, so they can
never disagree.

There is no separate id, color, or per-option Arabic translation yet — the option string *is*
the stored value, so renaming an option changes what every existing record with that value
displays.

**Status correction (2026-08-21).** The structured option model this used to describe as "planned"
is now partly real: `FieldOption` rows with stable keys, colours, icons and a three-state lifecycle
exist and back the value save path. What an operator sees on the definition form is still the
newline-delimited string described above, so nothing in your testing changes. Separately, **shared
option sets** — one "Countries" list reused by many fields — now have a complete database schema and
no user interface whatsoever; see §11.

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
   (English required, Arabic optional), Value Type (one of the seventeen in §3), Required toggle,
   Sort Order.
   - If Value Type is **Select** or **MultiSelect**, an Options box appears — one option per
     line, identical format for both (§4).
   - If Value Type is **Text**, a **Validator** dropdown appears (§5), defaulting to "No
     validator." Choosing one of the 6 parameterized kinds reveals a **Validator Parameter**
     input right below it (a country dropdown for PostalCode, free text for the other five).
     `LongText`, `Date`, `DateTime`, `MultiSelect`, `Email`, `Url`, `Phone`, `Percent`, `Rating`,
     `Currency`, `Duration`, `Time`, and `Color` never show the Validator dropdown — validators
     remain Text-only (§5, §9).
   - Two **classification** controls also appear: **Sensitivity** (defaults to `None`) and
     **Exportable** (defaults to **on**). Neither changes who can see a value today — see §8.29 for
     what they do and do not do.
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
- [ ] Click **+ Add custom field**. Confirm it opens as a **side panel**, not a centered dialog —
      this changed in Wave 5. Confirm the host form behind it stays visible, is not dimmed into
      unreachability, and that you can still scroll and read it.
- [ ] Confirm the entity type is shown as fixed context (not an editable dropdown).
- [ ] Confirm there is exactly **one** close button and **one** scroll container on screen, not
      two of each. Two of either is the nested-modal defect returning.
- [ ] Open the Value Type dropdown inside the panel and confirm it renders on top of the panel and
      is clickable. A dropdown that opens behind the panel, or that closes the moment you click an
      option, means focus containment has regressed.
- [ ] Tab through the panel and confirm focus reaches every control in it, then confirm Escape
      closes the panel and returns focus sensibly to the host form.
- [ ] Create a Text field with a validator attached, save.
- [ ] Confirm the panel closes and the new field appears immediately in the same, still-open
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

### 8.12 Email

- [ ] Define an Email field. Save `User.Name+Tag@Example.COM` (mixed case), reopen, confirm it
      displays exactly as typed (no lowercasing) and renders as a clickable `mailto:` link.
- [ ] Via a raw API call, submit a malformed string (e.g. `not-an-email`). **Expect:** 422,
      `VALIDATION_INVALID_EMAIL`, *"'{key}' is not a valid email address."*
- [ ] Via a raw API call, submit a display-name-wrapped address (e.g.
      `"Test User <test@example.com>"`). **Expect:** the same 422/`VALIDATION_INVALID_EMAIL` — this
      confirms the display-name wrapper is rejected, not silently stripped down to the bare address.
- [ ] Confirm no Validator dropdown appears for this field (§9 — validators are Text-only).

### 8.13 Url

- [ ] Define a Url field. Save `http://example.com`, reopen, confirm it round-trips exactly and
      renders as a clickable link that opens in a new tab. Repeat with `https://example.com` —
      both schemes must succeed.
- [ ] Via a raw API call, try each of: `javascript:alert(1)`, `data:text/html,x`,
      `vbscript:msgbox(1)`, `file:///etc/passwd`, `ftp://example.com`, `mailto:test@example.com`,
      and a bare host with no scheme (`example.com`). **Expect:** every one of these rejected with
      422, `VALIDATION_INVALID_FORMAT`, *"'{key}' must be an http or https URL."*
- [ ] Confirm no Validator dropdown appears for this field.

### 8.14 Phone

- [ ] Define a Phone field. Use the country picker to search for a country, enter a real-looking
      local number, save, reopen — confirm it displays reformatted in international style (e.g.
      `+20 123 456 7890`), not the bare E.164 string.
- [ ] Via a raw API call, try each of: a number missing the leading `+`, one with a leading `0`
      right after the `+`, one with an embedded letter, one with only 7 digits, and one with 18
      digits. **Expect:** every one rejected with 422, `VALIDATION_INVALID_FORMAT`,
      *"'{key}' is not a valid phone number."*
- [ ] (Optional, documents the accepted R3 gap — not a bug) Via a raw API call, submit
      `+10000000000`. **Expect:** this succeeds — it's shape-valid E.164 even though it isn't a
      real, assignable number; the UI's own picker can't construct this value, only a raw API call
      can.
- [ ] Confirm no Validator dropdown appears for this field.

### 8.15 Percent

- [ ] Define a Percent field. Save `25`, reopen, confirm it displays as `25%` — specifically
      **not** `2500%` or `0.25%`.
- [ ] Save a fractional value like `33.5`, confirm it round-trips and displays as `33.5%`.
- [ ] Save the boundary values `0` and `100` — both should succeed.
- [ ] Via a raw API call, submit `150` and separately `-5`. **Expect:** both rejected with 422,
      `VALIDATION_RANGE`, *"'{key}' must be between 0 and 100."*
- [ ] Via a raw API call, submit a non-numeric string. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{key}' expects a number."*
- [ ] Confirm no Validator dropdown appears for this field.

### 8.16 Rating

- [ ] Define a Rating field. On a fresh record, confirm the slider renders at its leftmost (1)
      position by default. Save the record **without** touching the slider, reopen, and confirm the
      field reads back as empty/unset, not as `1`.
- [ ] Drag the slider to `4`, save, reopen, confirm `4` is shown (as `"4 / 5"` on any read-only/
      table display).
- [ ] Via a raw API call, submit `"0"` (as a string, to exercise the same parse path a UI submit
      would). **Expect:** 422, `VALIDATION_RANGE`, *"'{key}' must be a whole number from 1 to 5."*
      This confirms `0` is a real rejection, not treated as "unrated."
- [ ] Via a raw API call, submit `"3.5"` and separately `"6"`. **Expect:** both rejected with the
      same 422/`VALIDATION_RANGE` message as the `0` case.
- [ ] Via a raw API call, submit an explicit JSON `null`. **Expect:** this succeeds — an explicit
      null is treated as "unrated," distinct from a submitted `0`.
- [ ] Confirm no Validator dropdown appears for this field.

### 8.17 Currency

- [ ] Define a Currency field. Enter an amount (e.g. `100.50`) and a code (e.g. `usd`, lowercase)
      in the code input — confirm the input itself forces it to uppercase as you type, so what
      ends up in the box is `USD`.
- [ ] Save, reopen, confirm the amount and code both round-trip, and the display shows the amount
      with the currency code (e.g. `USD 100.50`), not a `$` symbol.
- [ ] Via a raw API call, submit an amount with `currencyCode` omitted/null. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{key}' must have a valid 3-letter ISO 4217 currency code."*
- [ ] Via a raw API call, submit a `currencyCode` with `amount` omitted/null. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{key}' expects a numeric amount."*
- [ ] Via a raw API call, submit a well-formed but unassigned code like `"ZZZ"` with a valid
      amount. **Expect:** this succeeds — shape-only validation, no ISO 4217 membership list
      exists in this codebase to check against.
- [ ] Via the UI, clear both the amount and the code back to blank and save. **Expect:** this
      succeeds — a fully-blank pair is a genuinely empty (cleared) value, not a validation error.
- [ ] Confirm no Validator dropdown appears for this field.

### 8.18 Duration

- [ ] Define a Duration field. Save `90`, reopen, confirm it displays as `90 minutes` — not a bare
      `90` and not `90 seconds`.
- [ ] Save a fractional value like `1.5`, confirm it round-trips exactly (not rounded to `1` or
      `2`) — this is 90 seconds' worth of precision inside a minutes-denominated field.
- [ ] Save `0`, confirm it's accepted (a legitimate "no duration/no buffer" value).
- [ ] Via a raw API call, submit `-5`. **Expect:** 422, `VALIDATION_RANGE`,
      *"'{key}' must not be negative."*
- [ ] Via a raw API call, submit a non-numeric string. **Expect:** 422,
      `VALIDATION_INVALID_FORMAT`, *"'{key}' expects a number of minutes."*
- [ ] Confirm no Validator dropdown appears for this field.

### 8.19 Time

- [ ] Define a Time field. Using the native time picker, set a value with seconds (e.g.
      `14:30:45`), save, reopen, confirm it round-trips including the seconds and displays in your
      browser locale's own time format.
- [ ] Via a raw API call, submit an un-padded value like `"9:5:0"`. **Expect:** this succeeds, and
      the value actually stored (check via a raw read, not the formatted display) is the
      zero-padded `"09:05:00"`.
- [ ] Via a raw API call, submit `"24:00:00"`, `"12:60:00"`, `"12:00:60"`, and `"not-a-time"` (one
      at a time). **Expect:** every one rejected with 422, `VALIDATION_INVALID_FORMAT`,
      *"'{key}' must be a valid 24-hour time in HH:mm:ss format."*
- [ ] Confirm no Validator dropdown appears for this field.

### 8.20 Color

- [ ] Define a Color field. Pick a swatch from the picker, save, reopen, confirm the swatch color
      and hex text both round-trip and a matching-color swatch renders next to the hex text on any
      read-only/table display.
- [ ] Type a custom uppercase hex value like `#AABBCC` into the picker's hex entry, save, reopen,
      confirm it's stored and displayed **lowercase** (`#aabbcc`).
- [ ] Type a 3-digit shorthand like `#abc`, save, reopen, confirm it stays `#abc` — it is **not**
      expanded to `#aabbcc`, even though both represent the same visual color.
- [ ] Via a raw API call, submit `"not-a-color"`, `"123456"` (missing `#`), `"#12345"` (5 hex
      digits — an illegal length), and `"#gggggg"` (correct length, non-hex characters). **Expect:**
      every one rejected with 422, `VALIDATION_INVALID_FORMAT`,
      *"'{key}' must be a valid hex color, e.g. #RRGGBB or #RGB."*
- [ ] Confirm no Validator dropdown appears for this field.

### 8.21 Value Types catalog page

A read-only reference table listing all seventeen value types, at `/custom-fields/value-types`.
It is documentation, not configuration — nothing on it can be edited, and there is no create,
edit or delete affordance anywhere on the page. Use it to answer "what types exist and what does
each one do" without opening a field definition form.

- [ ] Reach it from the link in the `/custom-fields` page header. Confirm all **seventeen** types
      are listed.
- [ ] For each row, confirm it shows the type's label, a description of what it is for, and
      whether it takes a placeholder, owns an options list, and supports a validator.
- [ ] Confirm the only row showing validator support is **Text** — that is the Text-only boundary
      described in §9, and this page is where an operator would first notice it.
- [ ] Confirm there is **no entitlement or plan-lock column.** Its absence is deliberate: the
      design spec described one, but the underlying `Availability`/`RequiredFeature` descriptor
      fields were never implemented on either side, so there is no real data behind it. A test
      pins the omission specifically so it cannot be re-added later showing fabricated values. If
      you see such a column, that is a regression, not a feature.
- [ ] As a user **without** the custom-fields view permission, confirm the page is not reachable —
      it is gated behind the same permission as its parent route.
- [ ] Switch to Arabic and confirm every label and description is translated, and the table reads
      right-to-left.

### 8.22 Field Groups

Field groups let you gather one entity type's custom fields so they render together in an order you
set by hand. The screen is at `/custom-fields/field-groups`, reached from the link in the
`/custom-fields` page header. Groups belong to exactly **one** entity type, so nothing is listed
until you pick one.

**Permission, and why it matters here.** The whole feature is gated on a permission that did not
exist before this wave: `custom-field-groups.view` to see groups, plus `.create`, `.update`,
`.delete` and a separate `.reorder`. An existing role holding every `custom-fields` permission does
**not** automatically hold these — they must be granted. That is why an admin without them sees no
"Manage field groups" link and no group picker on the field definition form at all, rather than an
error.

- [ ] Pick an entity type. Confirm nothing is listed before you do, and that the empty state
      explains why.
- [ ] Create a group with an English label, an Arabic label and an order number. Confirm it appears
      in the list.
- [ ] Open a custom field definition for the **same** entity type. Confirm a "Field Group" picker
      appears, that your new group is in it, and that the list also offers a **"no group"** entry.
- [ ] Assign the field to the group, save, reopen. Confirm the assignment stuck.
- [ ] Now pick **"no group"** and save. Confirm the assignment is cleared. This is the only way to
      ungroup a field — there is no other unset control.
- [ ] Change the entity type on a *create* form after choosing a group. Confirm the group choice is
      cleared: a group from one entity type is never valid for another.
- [ ] Reorder with the **Move up / Move down buttons only**, never dragging. Confirm the order
      changes and persists. The buttons are not a convenience — a keyboard user has no drag gesture,
      and this is the wave's accessibility gate.
- [ ] Then confirm dragging a row also works, and lands the row in the same order.
- [ ] Start editing a group, then delete that same group from its row while the edit panel is open.
      Confirm the panel closes and **no new group is created**. (Before this was fixed, saving at
      that point created a brand-new group under an "Edit Field Group" heading.)
- [ ] Delete a group that has fields in it. Confirm the confirmation says the fields are **not**
      deleted, then confirm afterwards that they still exist and are simply ungrouped.
- [ ] As a Super Admin with no tenant selected, confirm a notice explains that groups created there
      are global, and that the scope switch appears on create but never on edit.
- [ ] As a tenant admin, confirm a global group shows a "Global" badge and offers **no** edit,
      delete or move controls — the server would refuse them.
- [ ] As an admin **without** `custom-field-groups.view`, confirm there is no "Manage field groups"
      link and no group picker on the definition form, and that editing a field which already has a
      group and saving **keeps** that group rather than clearing it.
- [ ] Switch to Arabic and confirm every label, toast and confirmation is translated.

### 8.23 Entity Types registry

A read-only list of every entity type custom fields can attach to, at
`/custom-fields/entity-types`, reached from the `/custom-fields` page header. Like the Value Types
catalog it is documentation, not configuration.

- [ ] Confirm each row shows the entity type's display name, its key, the module that owns it, and
      then **two separate screen columns plus a status**. The two are not a duplicate: one is what
      the backend *claims* about this app, the other is what this app actually has. The status column
      says whether they agree, and "Out of Sync" on any row is a real defect to report — a field
      pointed at an entity type nobody can render, or a screen the backend does not know exists.
- [ ] Cross-check one entity type marked as having **no** screen: confirm you cannot find a UI screen
      for it, and that the field-definition form's entity-type dropdown lists it after the
      screen-backed ones with an "API only" suffix. Fields on those types are reachable through the
      API but have nowhere to render.
- [ ] As a user **without** the custom-fields view permission, confirm the page is not reachable.
- [ ] Switch to Arabic and confirm the display names and column headers are translated.

### 8.24 Field-level security on custom fields

A role or user group can mark specific field names as **restricted**, and those fields are then
hidden from the people holding it. Until recently this covered only a screen's built-in fields —
custom fields were exempt, so a field an admin had deliberately restricted was still readable
through the custom-field value API. That is now closed on the server.

**Where it is configured.** Two places, and they **add together** — a group restriction never
overrides or reduces a role restriction:

- per role: the restricted-fields list on a permission, in the role's permission dialog;
- per user group: the group's own restrictions.

Restrictions are keyed by **permission resource** (`employees`, `party-people`), not by entity
type — the same resource that already guards the record itself. Field names are typed by hand, and
matching is **case-insensitive**, so `Salary`, `salary` and `SALARY` are the same field.

**What an admin holding a restriction now sees.** Nothing at all for that field: the entry is
omitted from the record form and from the table, rather than shown blank. An omitted field is
indistinguishable from one that was never defined — deliberate, and the same thing the mechanism
already did for built-in fields.

**What happens if they save the record anyway.** The value survives. This is the part worth
understanding, because the obvious implementation destroys data: the save request replaces every
custom-field value at once, so a field missing from the request normally means "clear it". A
restricted field is missing from the request for a completely different reason — the person was
never sent it. The server now tells those two cases apart and leaves a restricted field's stored
value untouched. An admin without permission to see a value can no longer erase it by editing the
record around it.

**What happens if they try to write it explicitly.** The whole request is rejected, and nothing is
saved — not even the fields they were allowed to change. Rejecting rather than quietly dropping the
one field is deliberate: a partial save reported as a success is the harder failure to notice. The
rejection also fires when the submitted value happens to equal the stored one, so nobody can probe
a hidden value by testing which submissions are accepted.

**Required and restricted are now mutually exclusive.** A required field can never be satisfied by
someone who is not allowed to supply it, so the combination is refused at configuration time — in
both directions, whichever you try first:

- restricting a field that is currently required is refused, naming the field;
- marking a field required while any role or group restricts it is refused, naming the field.

**The platform system administrator is exempt** and always sees every field. That is the same
exemption the built-in mechanism already makes, not a new one.

- [ ] As a Super Admin, define a custom field on an entity type and set a value on a record.
- [ ] Restrict that field's key on a role, then sign in as someone holding only that role.
      Confirm the field is **absent** from the record form — not present-and-empty.
- [ ] Save that record as the restricted admin, changing some other field. Then check as a Super
      Admin that the restricted field's value is **still there**. This is the case that used to
      destroy data.
- [ ] As the restricted admin, try to write that field directly through the API. Confirm a 403,
      confirm the message names the field, and confirm no other field in the same request was
      saved either.
- [ ] Mark a custom field required, then try to restrict it. Confirm the refusal names the field.
- [ ] The reverse: restrict a field, then try to mark it required. Confirm the same refusal —
      doing the two operations in the other order must not get around it.
- [ ] Put the same field key in a **user group's** restrictions instead of a role's, and confirm
      it behaves identically. The two sources union.
- [ ] Type the field key in a different case (`Salary` vs `salary`) and confirm it still applies.
- [ ] Confirm the platform system administrator still sees the field.
- [ ] Switch to Arabic and confirm the refusal and rejection messages are translated.

### 8.25 Field definition history (Wave 6 row 6.6)

Open a field's row menu on `/custom-fields` and pick **History**. A dialog lists what has happened
to that field's *definition* — created, updated, deactivated, reactivated, deleted, restored,
purged — newest first, with who and when.

**What to test:**

1. Create a field. Open History. You see exactly one **Created** entry.
2. Edit its label. Reopen History. You now see **Updated** above **Created**.
3. Delete the field, then open History from a view that still lists it. You see **Deleted**.
4. As a tenant admin, open History on a **platform-owned** (global) field. You are refused —
   platform field history is Super Admin only.

**What this deliberately does NOT show, and why it matters when you test it.** History covers the
definition only — never the values people entered. Five definition-side entity types are on an
explicit allowlist; the three value-bearing types (`EntityFieldValue`, `EntityFieldValueOption`,
`CustomFieldValue`) are excluded by name. That exclusion is a security boundary, not a gap: showing
them would turn this dialog into a plaintext export of everybody's field values, bypassing
field-level security (§8.24) and every visibility rule. So "who changed Ahmed's nationality" is not
answerable here and is not meant to be.

**If History shows a "module unavailable" message** rather than entries, the audit reader is not
composed into the running host. That is a deployment shape, not a bug in the field.

### 8.26 Usage & impact, and delete that refuses to destroy data (Wave 6 row 6.3)

The same row menu has **Usage**. It reports how many values exist for that field, broken down by
entity type, and whether deleting it would destroy data.

**What to test:**

1. Create a field, fill it in on two records, open **Usage**. It reports 2.
2. Try to **Delete** that field. The delete is **refused** with a conflict, and the dialog explains
   what would be lost. This is the point of the row — a field with values cannot be deleted by
   accident.
3. Confirm the destructive delete from within the dialog. Now it goes through.
4. Create a field, add no values, delete it. No warning, no extra step.

**Read the warning, not the number.** The "this will destroy data" line comes from the server's own
verdict, never from the count on screen. A field can show 0 in your tenant and still warn, because a
**platform-owned** field is measured across every tenant that inherited it — an admin looking at
their own empty tenant is not seeing the whole picture, and the warning is what tells them.

### 8.27 Exporting field definitions to a spreadsheet (Wave 6 row 6.4)

The `/custom-fields` page header has an **Export** action. It downloads an `.xlsx` of the field
**definitions** you can see — 18 columns: keys, labels, value type, required, scope, validator,
options, classification, timestamps.

**What to test:**

1. Export with several fields defined. Open the file. One row per field, headers on row 1.
2. Create a field whose label starts with `=`, e.g. `=SUM(A1)`. Export and reopen. The cell shows
   the literal text and is **not** a formula. Same for a label starting with `+`, `-`, `@`, or a
   tab followed by `=`. This is the spreadsheet-injection defence and it is categorical — every
   cell is written as text, never as a formula.
3. Export as a caller whose role restricts some fields (§8.24). Those columns are absent from the
   file, not blanked. Field-level security applies to the export exactly as it does on screen.

**Two limits worth knowing.** The export is **definitions, not values** — it will never contain
anybody's data. And past **10,000** definitions the export **refuses** rather than silently giving
you a truncated file.

### 8.28 Group stable keys and schema export (Wave 6 row 6.5)

Field groups (§8.22) now carry a **Stable Key** — a lowercase machine name (`^[a-z][a-z0-9_]*$`),
unique per entity type, set once when the group is created and **read-only thereafter**.

**What to test:**

1. Create a group. The form requires a Stable Key. Type `Contact_Details`; it lowercases as you
   type and the field refuses characters outside the grammar.
2. Edit that group. The Stable Key is visible but greyed out. You cannot change it.
3. Try creating a second group on the same entity type with the same stable key. Refused.

**Why it is immutable, and why you should not expect an "edit" button.** A schema export names a
group by this key, so a rename would silently turn a future re-import from an update into a create
against a bundle that already shipped. Being able to *see* it matters — you need it to correlate an
exported bundle with the group it refers to — so it is shown rather than hidden.

**Schema export exists; schema import does not.** The backend can produce a portable bundle of an
entity type's groups and definitions. There is no UI for it yet, and nothing reads a bundle back in.
Do not test round-tripping — the return half is not built.

**One migration caveat for anyone running this against an existing database.** Groups that existed
before this change carry an empty stable key until a backfill command is run, and the unique index
that would enforce the key is deliberately still switched off until that has happened everywhere.
Until then, uniqueness rests on the application check alone.

### 8.29 Field classification — Sensitivity and Exportable (ruling R10)

A field definition carries two classification flags:

- **Sensitivity** — defaults to `None`.
- **Exportable** — defaults to **on**.

**Test that the default is on**, and understand why it matters: a field created before this existed,
or created without touching the toggle, must still appear in an export. A default of *off* would have
produced exports that silently lost columns, which is precisely the defect this default prevents.

**Honest limit:** these two flags are *stored and round-tripped* today. Sensitivity does not yet
change who can see a value — field-level security (§8.24) is a separate, working mechanism and is
unrelated to this flag. Treat Sensitivity as a label an operator can set and report on, not as an
access control.

## 9. Known limitations — stated honestly

- **No retro-validation of existing values.** Attaching a validator to a Text field that
  already has saved values does **not** check those existing values. They stay exactly as they
  are — including values that would now fail the new validator — until someone opens that
  record, re-enters the value, and saves it again. There is exactly one place value-validation
  runs (the save path), and nothing re-walks historical data when a validator is newly attached
  or changed.
- **Validators are Text-only.** There is no way to attach a format check to a Number, Boolean,
  Date, Select, LongText, DateTime, MultiSelect, Email, Url, Phone, Percent, Rating, Currency,
  Duration, Time, or Color field. The Validator dropdown itself is only ever shown for a Text
  field. This is a deliberate scope boundary, not a gap to be closed casually: widening it was
  considered and declined in Wave 3.1 (for `LongText`) and Wave 3.2 (for `Email`/`Url`/`Phone`) on
  the same grounds — the module's regex-based `ValidatorKind` timeout safety argument would need
  re-deriving for a differently-shaped input, and that re-analysis must not ride inside a feature
  wave. If a tenant needs "email with extra constraints," the answer today is a Text field with a
  validator attached.
- **`Phone` only validates shape, not real-world assignability.** The server checks E.164 grammar
  only (leading `+`, 8–15 digits); it does not check whether the specific digits are actually
  assigned to a real subscriber. The frontend's own picker additionally checks assignability via
  `libphonenumber-js`, so this gap is only reachable via a raw API call bypassing the UI — an
  accepted data-quality limitation (§3.2), not a security issue.
- **`Phone`'s displayed country flag can be wrong for numbers on a shared calling code.** NANP
  `+1` is shared by the US, Canada, and several Caribbean nations — since there is no separate
  region column (§3.2), the flag shown is derived from the number itself and can pick the wrong
  country within a shared code. A narrow display imperfection, not a data problem — the stored
  E.164 value itself is unaffected.
- **`Rating`'s untouched/empty state visually shows the slider at position 1.** This is a Radix
  Slider limitation, not a data bug: a slider always needs a real number to position its thumb, so
  an untouched field is rendered at its minimum (1) even though nothing has been saved yet. The
  field still saves as genuinely empty until the user actually drags the slider — see §3.2/§8.16.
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
- **`Currency` accepts any well-formed but unassigned 3-letter code.** Validation is shape-only —
  exactly three uppercase ASCII letters — because no authoritative full ISO 4217 membership list
  exists anywhere in this repo (§3.3/§8.17). A code like `"ZZZ"` is accepted the same as `"USD"`.
  Two existing in-repo currency lists were deliberately **not** used to close this gap: one is
  country→currency signup UX data with a USD fallback for unknown input, and the other is a
  15-member enum scoped to subscription pricing only — neither is a real ISO 4217 registry, and a
  tenant's own Currency field may legitimately need any of the roughly 180 real codes.
- **`Duration` has no upper bound.** Only negative values are rejected; there is no maximum minute
  count a field can hold, and no per-field way to configure one (§3.3/§8.18).
- **`Color`'s 3-digit shorthand and 6-digit full form are never unified.** `#abc` and `#aabbcc`
  can both be saved, are both valid, and both persist exactly as submitted — even though a
  renderer treats them as the same color (§3.3/§8.20). Only case is normalised (always lowercase);
  shape is not.
- **A real, pre-existing defect in a different module, surfaced while building `Time`, not caused
  or fixed by it:** FacilityOperations' `OperatingPolicy.OpensAt`/`ClosesAt` are a real .NET
  `TimeOnly` in code, but persist as a plain lexical string (`NVARCHAR2(48)`) on Oracle — confirmed
  from that module's own generated migration DDL — because the shared `DatabaseConventions.cs` has
  no `TimeOnly` mapping branch. A lexical string will not sort or compare correctly as a time on
  that Oracle table. This is why Custom Fields' own `Time` type stores canonical text rather than
  adopting `TimeOnly` (adding the missing mapping branch would have altered how that already-
  shipped, live table is read) — but the underlying FacilityOperations gap itself remains open,
  owned by that module, not this one (§3.3).
- **The host record forms themselves are still dialogs.** Wave 5 moved *custom-field authoring*
  out of a nested modal and into a side panel (§8.6), which is what removed the "two dialogs, two
  close buttons, two scroll containers" defect. It did **not** move the surrounding entity Add/Edit
  forms — roughly thirty generic CRUD screens plus Webhooks, Tenant Feature Definitions, Leads and
  Themes — off dialogs onto routed pages. Those remain non-modal dialogs. That wider migration is
  a separately-scoped change across modules that mostly have nothing to do with custom fields, and
  it was deliberately not smuggled into this one.
- **Validators still have no browsable reference page.** Field groups now have a full admin screen
  (§8.22) and entity types have a read-only registry (§8.23), but to see which validators exist you
  still have to open a Text field's definition form and read the dropdown (§5).
- **Reordering field groups has a ceiling of 100 per entity type.** One reorder request carries the
  whole reorderable set and the server rejects more than 100 items outright, so past that point no
  group can be moved at all. The screen says so rather than failing generically, but the ceiling is
  real (§8.22).
- **A tenant admin cannot position a global group among their own.** Reorder is all-or-nothing and
  rejects any group the caller does not own, so a tenant's reorder covers only their own groups.
  They are renumbered from zero, which can collide with a global group's own order value; the server
  breaks the tie on the English label. The visible effect is that moving your group to the top can
  land it *below* a global group and look like nothing happened (§8.22).
- **Definition history does not cover values, and never will through this dialog.** The five
  definition-side entity types are on an explicit allowlist and the three value-bearing types are
  excluded by name (§8.25). This is a deliberate security boundary — including them would make the
  history page a plaintext export of every field value, bypassing field-level security and every
  visibility rule.
- **`Sensitivity` is a label, not an access control.** It is stored and round-tripped, and it changes
  nothing about who can read a value (§8.29). Field-level security (§8.24) is the mechanism that
  actually restricts fields, and the two are unconnected today.
- **Schema export has no import.** The backend produces a portable bundle of an entity type's groups
  and definitions; nothing reads one back, and there is no UI for either half (§8.28). Round-tripping
  is not testable because the return path does not exist.
- **A field group's stable key cannot be changed after creation, by anyone.** Not an oversight — a
  rename would turn a future re-import from an update into a create against a bundle already shipped
  (§8.28). If a key is wrong, the group has to be recreated.
- **Group stable-key uniqueness rests on the application check alone in any existing database.** The
  unique index is deliberately still switched off until the backfill command has run in every
  environment, because pre-existing rows carry an empty key and the index would reject the second one
  (§8.28).
- **Definition export refuses past 10,000 definitions instead of truncating.** A deliberate choice —
  a silently truncated export is worse than no export, because it looks complete (§8.27).
- **The definition export contains no values.** It is a definitions export. There is no
  values export anywhere in the product yet (§8.27).

## 10. Technical reference (for the next person modifying this)

**Value entity:** `CustomFieldValue`
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs`) — and
its Wave 1 dual-write twin, `EntityFieldValue`. As of Wave 3.1, **seven** typed columns, not four:
`ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate` (original) plus `ValueDateOnly` (`Date`),
`ValueTimeZoneId` (`DateTime`, paired with `ValueDate`), and `ValueLongText` (`LongText`). **Wave
3.2 added no columns at all** — `Email`/`Url`/`Phone` reuse the original `ValueText` column and
`Percent`/`Rating` reuse the original `ValueNumber` column, so the seven-column count was unchanged
by that wave; the design spec's own `ValueColumns.cs` doc comment had forecast an eighth column
for Phone's region code, but that was overridden (design spec ruling R3, Wave 3.2) in favor of
deriving the region from the E.164 number itself for display, at the cost of an accepted narrow
display gap for shared calling codes (see §3.2/§9). **Wave 3.3 adds the eighth column**, and it's
the one Wave 3.2 declined: a new nullable `ValueCurrencyCode` (`HasMaxLength(3)`) on both tables,
for `Currency`'s ISO 4217 code — this time the unit genuinely cannot be derived after the fact the
way Phone's region can, so the migration was worth it (design spec ruling R2, Wave 3.3). `Duration`,
`Time`, and `Color` add no columns — they reuse `ValueNumber`/`ValueText`/`ValueText` respectively.
Each row populates exactly the column(s) its own value type owns and nulls the rest, though — as a
narrow, non-user-facing note for anyone touching this code — only the seven Wave-3.1-and-later
handlers explicitly null the columns they don't own on write (Wave 3.3's `Duration`/`Time`/`Color`
handlers additionally null the new `ValueCurrencyCode` column, since it exists by the time they
were written; Percent/Phone, written before it existed, leave it untouched); the five pre-existing
handlers simply never touch the newer columns at all, which is harmless in practice because a
given field's value type never changes. Attached to any record via `EntityTypeKey` + `OwnerEntityId`
(no foreign key), unique per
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
`SelectValueTypeHandler`), Wave 3.1's four (`LongTextValueTypeHandler`,
`DateTimeValueTypeHandler`, `MultiSelectValueTypeHandler`, and `DateValueTypeHandler` itself,
rewritten in place rather than replaced), Wave 3.2's five (`EmailValueTypeHandler`,
`UrlValueTypeHandler`, `PhoneValueTypeHandler`, `PercentValueTypeHandler`,
`RatingValueTypeHandler` — enum values `Email = 8`, `Url = 9`, `Phone = 10`, `Percent = 11`,
`Rating = 12`), and Wave 3.3's four (`CurrencyValueTypeHandler`, `DurationValueTypeHandler`,
`TimeValueTypeHandler`, `ColorValueTypeHandler` — enum values `Currency = 13`, `Duration = 14`,
`Time = 15`, `Color = 16`). All resolved through a registry, checked at startup against
`Enum.GetValues<CustomFieldValueType>()` for completeness (Wave 3.1) so a type with no handler, no
DI registration, or no `Descriptor` fails a real test instead of only a runtime 422. The
`ValidatorKind` dispatch (§5) lives entirely inside `TextValueTypeHandler.Validate`/
`RunValidator` plus the pattern/checksum table in `ValidatorPresets.cs` — every other handler,
including all thirteen Wave 3.1/3.2/3.3 ones, is untouched by validators.

**Wave 3.2's `Email`/`Url`/`Phone` handlers all check the shared `ValueText` column's 4000-char
cap themselves, before their own structural parse.** `Percent`/`Rating` reuse
`NumberValueTypeHandler`'s own `TryToDecimal` parsing logic, duplicated (not shared) into each new
handler's own file — a deliberate, recorded process cost (task file-ownership boundaries across
this wave's batches), not an oversight; flagged for a future consolidation pass. Neither `Percent`
nor `Rating` has its own length cap — `ValueNumber`'s `decimal(18,6)` precision has no realistic
overflow risk for a 0-100 or 1-5 value.

**Wave 3.3's `CurrencyValueTypeHandler`/`DurationValueTypeHandler` duplicate the same
`TryToDecimal` logic a fourth and fifth time**, for the identical file-ownership reason —
`NumberValueTypeHandler.cs` sits outside each task's own scope, so a new shared helper would
itself be new infrastructure outside that scope. `TimeValueTypeHandler`/`ColorValueTypeHandler`
both hand-roll their own bounded, non-regex structural parse (`TryParseCanonical`/`TryNormalize`),
matching Phone/Email's own established precedent for a code-owned check this simple — R5
explicitly notes that a fixed, anchored, code-owned regex *would* have been permitted for Color,
but the hand-rolled form was chosen anyway purely for consistency. `CurrencyValueTypeHandler` is
the module's second two-piece value type after `DateTime` — its `Parse` does not delegate to the
shared scalar-extraction helper (see the next paragraph) because a `{ amount, currencyCode }`
value has no single-scalar wire shape; its `IsEmpty` mirrors `DateTimeValueTypeHandler.IsEmpty`
exactly (empty only when *both* pieces are absent).

**DateTime's, MultiSelect's, and Currency's non-scalar wire shapes:** unlike every other type,
`DateTime`'s `Parse` does not delegate to the shared scalar-extraction helper — its payload is a
JSON object (`{ value, timeZoneId }`), returned internally as a `DateTimeZoneInput`/
`DateTimeZoneValue` pair. `MultiSelect`'s `Parse` likewise does not delegate — its payload is a
JSON array of strings. `Currency` (Wave 3.3) is the third: its payload is `{ amount,
currencyCode }`, returned internally as a `CurrencyInput`/`CurrencyValue` pair, structured after
`DateTime`'s own two-piece precedent rather than any single-column scalar handler. All three
deliberately opted out of the shared helper (which fails closed on objects/arrays by design) with
their own hand-written, fail-closed parsing, rather than widening that helper for three callers.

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

**Wave 3.2's five new types needed no new control files at all** — each is a branch directly
inside `renderCustomFieldControl.tsx` (`fc.type === "email"`/`"url"`/`"tel"`), reusing existing
primitives: `Email`/`Url` are plain `<Input type="email"|"url">`, `Phone` wires the existing,
mature `core/ui/phone-input.tsx` (libphonenumber, flags, country search, RTL) into CustomFields
for the first time, `Percent` gets **no branch at all** (its `fieldConfigType` is `"number"`, so
it falls through to the shared numeric `Input` branch Number already exercises), and `Rating`
reuses `core/ui/slider.tsx` directly (min 1 / max 5 / step 1, `RATING_MIN`/`RATING_MAX` exported
from `valueTypeRegistry.ts`). `formatCustomFieldValue.tsx` gained five new read-side cases:
`Email` renders a `mailto:` link; `Url` renders a live `<a href target="_blank"
rel="noopener noreferrer">` only when the stored value's scheme re-checks as `http:`/`https:` at
render time (an inert plain-text fallback otherwise — the client-side half of R4's defence in
depth, protecting rows written before the backend's own write-time allowlist existed); `Phone`
reformats the stored E.164 string via `libphonenumber-js`'s `formatInternational()` (already a
dependency of `phone-input.tsx`, not newly added), falling back to the raw string if it doesn't
parse; `Percent` hand-appends `%` via `toLocaleString` rather than `Intl.NumberFormat`'s
`style: "percent"` (which expects a 0-1 fraction and would render a stored `25` as `2500%` — see
`PercentValueTypeHandler`'s own doc comment and R5); `Rating` renders `"N / 5"` using the same
`RATING_MAX` constant the edit-side Slider branch uses, so the two can never drift to different
ceilings.

**Two real, pre-existing accessibility bugs were found and fixed while wiring Wave 3.2's frontend
(both in the same commit that added the five branches above, not a separate fix):**
1. `renderCustomFieldControl.tsx`'s `<Label>` text for the Select/Date branches already fell back
   to `fc.name` when a field had no `label`, but the Email/Url/Phone branches initially did not —
   fixed to `{fc.label ?? fc.name}` for all three, matching the existing pattern.
2. `core/ui/slider.tsx` — the shared Slider primitive underlying every Slider in the app, not just
   Rating's — never forwarded an `aria-label` prop to its Radix `Thumb` (the actual
   `role="slider"` element a screen reader focuses); `id`/`<Label htmlFor>` lands on the Root
   `<span>` instead and never gives the Thumb a real name, so every Slider consumer in the product
   had no real per-instance accessible name before this fix. Corrected at the shared component
   (destructuring `aria-label` off props and forwarding it explicitly to `Thumb`), closing the gap
   for every consumer at once, backward-compatible for any consumer that doesn't pass one. Covered
   by a new `core/ui/__tests__/slider.test.tsx`.

**Wave 3.3's frontend controls, one file each for Currency and Duration, no new file for Time or
Color:** `CurrencyCustomFieldControl.tsx` and `DurationCustomFieldControl.tsx`, both under
`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/`. Both
needed a real component (not one more inline branch) because `renderCustomFieldControl.tsx` is
deliberately hookless and each needs `useI18n()` — Currency for its always-visible pairing hint,
Duration for its localized "minutes" unit label. Both are dispatched via genuinely new
`FieldConfig["type"]` members (`"currency"`, `"duration"`) rather than the backend's own reused
`"number"` `FieldConfigType` — that backend string is never transmitted over the wire
(`EntityCustomFieldValueData` carries only `valueType`), so reusing it on the frontend would have
made both types indistinguishable from Number/Percent inside the shared dispatcher and made
rendering the paired code control (Currency) or the unit annotation (Duration) structurally
impossible. `Time` needed no dedicated component: a small inline branch in
`renderCustomFieldControl.tsx` renders a real `<input type="time" step={1}>` via the shared
`Input` primitive — `step={1}` is required so the native control's own seconds field is enabled
and the value round-trips the canonical `HH:mm:ss` shape the handler stores (without it, native
time inputs silently drop seconds). `Color` also needed no dedicated component: it reuses
`core/ui/rich-text-editor/ColorPickerField.tsx` directly, generalised via a new, optional
`i18nKeyPrefix` prop (default: the component's original `"editorBlocks.color"` namespace, so both
pre-existing callers are unchanged) so CustomFields' own translations resolve instead of leaking
the rich-text editor's locale keys; a real `disabled` prop was also added (missing entirely
before), so CustomFields' `isViewMode` contract genuinely blocks interaction. `formatCustomFieldValue.tsx`
gained four more read-side cases: `Currency` via `Intl.NumberFormat({ style: "currency",
currencyDisplay: "code" })` (falling back to `"{code} {amount}"` if the stored code isn't one
`Intl` recognizes); `Duration` appends the same localized unit label the edit-side control uses;
`Time` parses the stored `HH:mm:ss` text into local date components (never a UTC-anchored
`new Date(string)`, the same day-shift-avoiding discipline the `Date` case already established)
and renders via `Intl.DateTimeFormat({ timeStyle: "medium" })`; `Color` shows a small swatch
(`aria-hidden`, backed by the raw hex as its `background-color`) next to the raw hex text.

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
`ALL_VALUE_TYPES` (all 17 names, in the same order as the backend `CustomFieldValueType` enum) and
`VALUE_TYPE_CATALOG` (per-type badge variant, whether it has a placeholder/options, and its
`FieldConfigType` — `"textarea"` for LongText, `"datetime"` for DateTime, `"multi-select"` for
MultiSelect, `"date"` for Date, unchanged; Wave 3.2 adds `"email"`/`"url"`/`"tel"` for
Email/Url/Phone, `"number"` reused for Percent, `"slider"` reused for Rating; Wave 3.3 adds
genuinely new `"currency"` and `"duration"` entries — deliberately distinct from the backend's own
reused `"number"` `FieldConfigType` for both, since that backend string never crosses the wire and
reuse here would collapse Currency/Duration into indistinguishable Number-shaped fields inside this
dispatcher — plus `"time"` and `"color"`, which reuse `FieldConfig["type"]` union members that
already existed before this wave, previously unimplemented). `RATING_MIN`/`RATING_MAX` (1/5) also
live in this file, shared by the edit-side Slider branch and the read-side `"N / 5"` formatter so
they can never disagree. Both `renderCustomFieldControl.tsx` (edit dispatch) and
`formatCustomFieldValue.tsx` (read-side formatting, hand-maintained switch, see above) carry their
own throwing completeness gates in their test files — a value type present in the catalog but
missing a real dispatch branch fails a real, named test, not a silent fallback.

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
(the validator feature's own rulings, R1–R13),
`reports/SCRIPE_CustomFields_Wave3.1_TierA_Pre_Plan_Analysis.md` (Wave 3.1's own rulings, R1–R11,
including why `MultiSelect`'s unique-index question was decided the way it was),
`reports/SCRIPE_CustomFields_Wave3.2_TierB1_Pre_Plan_Analysis.md` (Wave 3.2's own rulings, R1–R7 —
why Email/Url/Phone are value types and not `ValidatorKind` presets, why Phone got a single column
with no new dependency, and the Url scheme-allowlist security ruling), and
`reports/SCRIPE_CustomFields_Wave3.3_TierB2_Pre_Plan_Analysis.md` (Wave 3.3's own rulings, R1–R6 —
why Currency stores a decimal, not minor units; why Time stores text, not `TimeOnly`, and the
`OperatingPolicy`/Oracle cross-module finding that drove that call; why Duration stores minutes,
not an ISO 8601 duration string) for exactly what was built, why, and what remains open. Full
commit-by-commit record, every accepted deviation, and every open follow-up:
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s "Wave 3.1 — Tier A Completion," "Wave 3.2 — Tier B
Batch 1," and "Wave 3.3 — Tier B Batch 2" sections.

---

## 11. What is built and what is not — as of 2026-08-21

This section exists so you can tell "I cannot find it" from "it is not there." Everything above
describes verified behaviour; this is the map around it.

### 11.1 Value types

**Seventeen work end to end** (§3): `Text`, `Number`, `Boolean`, `Date`, `Select`, `LongText`,
`DateTime`, `MultiSelect`, `Email`, `Url`, `Phone`, `Percent`, `Rating`, `Currency`, `Duration`,
`Time`, `Color`.

**Five are designed, now unblocked, and not built.** Each was blocked on a piece of shared
infrastructure rather than on its own difficulty, and as of 2026-08-21 all four of those blockers are
in place — so these are ordinary build work now, not research:

| Type | Was blocked on | Status of the blocker |
|---|---|---|
| `RichText` | No server-side HTML sanitizer, and a global filter that stripped all markup from every request body | **Cleared.** An allowlist sanitizer now exists with a profile reserved for rich text. |
| `File`, `Image` | Media had no owning-record reference at all, so any file was reachable by anyone who could view any media in the tenant | **Cleared.** Media retrieval is now authorized through the owning record. |
| `EntityReference`, `UserReference` | No way to ask another module for an authorized, paged list of its own records | **Cleared.** A cross-module lookup seam now exists, covering every registered entity type. |

If you are testing and one of these five is absent from the Value Type dropdown, that is expected.

### 11.2 Shared option sets — schema without a surface

A "Countries" list defined once and reused by many fields is **half built, and the visible half is
the missing one.** Three tables, their migrations on all three database providers, and the logic that
copies a set's items onto a field all exist and are tested. There is **no admin screen, no API
endpoint, and no way for an operator to create or bind a set.**

So: nothing to test yet, and nothing an operator can do with it. Four decisions are already locked in
and worth knowing when the UI does arrive, because they will shape what you see:

- A field binds to a **specific version** of a set, not to the set. Publishing a new version does
  **not** move fields already bound to the old one — an admin rebinds explicitly. This is what keeps
  values recorded against the old list still meaningful.
- Each bound field gets its **own copy** of the options, never a shared row set.
- One field may hold **both** set-owned options and its own hand-authored extras.
- Binding a set whose option key collides with one of your own hand-authored keys is **refused**,
  naming the clash, rather than silently overwriting either side.

### 11.3 Things that look like gaps and are decisions

- **No values export.** The spreadsheet export is definitions only (§8.27).
- **No schema import.** Export exists, import does not (§8.28).
- **Validators are Text-only** (§5, §9), declined twice on stated grounds.
- **Definition history excludes values** (§8.25), a security boundary.
- **`Sensitivity` does not restrict access** (§8.29).

### 11.4 The one product-wide caveat worth carrying

Every authorization claim in this guide — permissions, tenant scoping, field-level security, platform
versus tenant ownership — rests on handler-level evidence. The API integration suites construct
controllers with a test user whose permission check returns true unconditionally, so **no integration
test in any module currently proves an authorization behaviour.** The guards are real and unit-tested;
what is missing is end-to-end proof through the HTTP stack. Treat authorization findings from manual
testing as genuinely informative rather than redundant, because right now manual testing is the only
end-to-end check there is.
