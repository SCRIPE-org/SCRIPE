# SCRIPE CustomFields Wave 3.2 — Tier B Batch 1 — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** `Email`, `Url`, `Phone`, `Percent`, `Rating`.
> **Date:** 2026-08-18 · **Verified against:** `SCRIPE-Backend` `a3dfa04a`, `SCRIPE-Frontend` `f8882c01`.
>
> **Method:** single research agent (deliberately lighter than Wave 3.1's three-lens workflow, because
> these are scalar types plugging into an architecture that is now complete and gated). Every
> load-bearing claim carries file:line.
>
> **Locked upstream, not revisited:** PD-2 — `Percent` stores **0-100**.

---

## 1. Scope check — it holds, with one real exception

Scope failed to hold in four of four prior steps checked this way (1.5, 2.3, 2.4, 3.1). This time four
of five types are genuinely "one handler class" work needing **zero new backend infrastructure**. The
exception is `Phone`, and it is a real one — see R3.

| Type | Column | New infrastructure |
|---|---|---|
| `Email` | `ValueText` | none |
| `Url` | `ValueText` | none |
| `Percent` | `ValueNumber` | none |
| `Rating` | `ValueNumber` | none |
| `Phone` | `ValueText` | **design doc asks for an 8th column — see R3** |

`ValueNumber` is `HasPrecision(18, 6)` on both tables (`EntityFieldValueConfiguration.cs:18`,
`CustomFieldValueConfiguration.cs:26-27`) — twelve integer digits of headroom. Neither `Percent`
(0-100) nor `Rating` (a small integer) comes near either bound. No precision concern.

---

## 2. Rulings

### R1 — `Email`, `Url` and `Phone` are value TYPES, not `ValidatorKind` presets. The code already decided this.

`ValidatorKindOwnership.cs:94` is an unconditional gate: a `ValidatorKind` may attach **only** to
`CustomFieldValueType.Text`. `ValidatorKind` itself is a closed 13-member enum with no Email/Url/Phone
member, and adding one would still be rejected by that gate unless the gate is widened.

Widening it is precisely what Wave 3.1's **R8 declined** for `LongText` — a far more similar case, being
also free text — on the grounds that Step 2.5's own ledger records the regex-timeout catch path as
"structurally untested and likely permanently so" once inputs are not tightly length-capped, and
re-deriving that safety argument is an S-1 security re-analysis that must not ride inside a feature
wave. That reasoning applies here with equal force.

The design doc independently agrees: §4.3's Tier B rows specify **parsers, not regex** for all three —
`MailAddress`-style RFC 5322 parsing, `Uri.TryCreate` plus a scheme check, libphonenumber-shaped
parsing — and states outright that "regex is the wrong method." That is categorically different
machinery from `ValidatorKind`'s pattern-matching model.

**Consequence:** a field cannot be both `Email`-typed and carry a `ValidatorKind` (e.g. a length cap).
That is accepted. If a tenant needs "email with extra constraints", the answer is `Text` plus a
validator kind, or a future widening decided on its own merits — not a half-feature bolted on here.

### R2 — `Rating` stores an integer 1..5, and 5 is a hardcoded handler constant

Nothing in the repo establishes a maximum, and R11 (still in force) forbids per-type config knobs while
`FieldVersion.ConfigJson` remains inert. So the ceiling is a code-owned constant, following
`MultiSelectValueTypeHandler.MaxSelections = 19`'s precedent exactly.

**5** is the ruling. It is the overwhelming industry default for a star/Likert rating, and unlike
MultiSelect's 19 there is no in-repo quantity to derive it from — so it is recorded as a product
judgment, not dressed up as arithmetic.

`Rating` must also **reject non-integers**. This is a real divergence from `NumberValueTypeHandler`,
which accepts any decimal (`NumberValueTypeHandler.cs:34-44`): `3.5` is not a valid rating. Layer an
integer-and-range check on the same `TryToDecimal` parse rather than writing a new parser.

### R3 — `Phone` stores E.164 in `ValueText` only. **No region column. No new backend dependency.**

The design doc (§4.3, storage row) asks for "`ValueText` (E.164) + separate ISO-3166 region column."
That column does not exist, and `ValueColumns.cs:9-18`'s own doc comment forecasts it ("Wave 3.2's
Phone region code") — a forward-looking design note, **not a shipped commitment.** Building it means an
eighth value column and a three-provider migration in a wave that otherwise touches zero DDL.

**Ruling: single column.** Store canonical E.164 in `ValueText`; derive the region for display from the
number itself. The frontend already does exactly this — `phone-input.tsx:176-183` calls
`RPNInput.parsePhoneNumber(value)?.country`.

Reasoning: the design doc's stated purpose for the region column is *display quality* (country flags),
not validation correctness. E.164 encodes the calling code, so region is derivable for the
overwhelming majority of numbers. The known gap is shared calling codes — NANP `+1` spans US, Canada
and many Caribbean nations — so a flag may render as the wrong country within a shared code. That is a
narrow display imperfection, not a data-integrity fault, and it does not justify an eighth column plus
a migration. **Stated explicitly so it is an accepted limitation rather than a later surprise.**

**And no new NuGet dependency.** The backend has no phone-parsing library anywhere (verified by
exhaustive grep across `src/` and every `.csproj`). Server-side validation is **structural E.164
grammar** — leading `+`, first digit 1-9, 8 to 15 digits total — implemented directly, no regex, no
library.

The asymmetry this creates must be documented at the call site: the **frontend** validates
*assignability* via libphonenumber; the **server** validates *shape*. That is deliberate
defence-in-depth, not duplication. An API caller bypassing the UI could submit a shape-valid but
unassigned number — accepted, because that is a data-quality concern rather than a security one, and
adding libphonenumber to the backend is a supply-chain decision that deserves its own review rather
than being smuggled into a value-type wave.

### R4 — `Url` allows `http` and `https`, and blocks dangerous schemes at WRITE time

This is the wave's one genuine security ruling. `formatCustomFieldValue.tsx` has never emitted a live
anchor tag; `Url` would be the first. A stored `javascript:`, `data:`, `vbscript:` or `file:` value
later rendered as `<a href>` is **stored XSS** — not hypothetical.

Validate at write time via `Uri.TryCreate` plus an explicit scheme allowlist of exactly `http` and
`https`. Reject everything else with a clean 422.

Do **not** reuse `Core.Application/Features/Webhooks/WebhookUrlPolicy.cs` as-is: it is HTTPS-only and
blocks loopback, which is correct for a webhook delivery target and wrong for a general-purpose Url
field — a tenant storing a plain `http://` company site is legitimate data. Build a CustomFields-owned
sibling, citing that policy as the structural precedent.

Render side: `<a href target="_blank" rel="noopener noreferrer">`.

### R5 — `Percent` gets its own formatter case. Do not reuse Number's, and do not pass 0-100 to `Intl.NumberFormat`

`Intl.NumberFormat(locale, { style: "percent" })` expects a **0-1 fraction** and multiplies by 100.
Passing a stored `25` renders **2500%**.

This is PD-2's storage/display disagreement reappearing at the *formatting* layer, which is exactly
what PD-2 was chosen to prevent at the storage layer. Either divide by 100 before calling
`Intl.NumberFormat`, or format the number and append `%` by hand — pick one, comment why, and pin it
with a test asserting a stored `25` displays as `25%` and never `2500%`.

### R6 — no new frontend component is needed, but every type needs two branches

`PhoneInput` (`core/ui/phone-input.tsx`) and `Slider` (`core/ui/slider.tsx`) already exist and are
mature — `PhoneInput` carries libphonenumber, flags, country search, RTL and en/ar locale tables, and
is simply not wired into the CustomFields family yet.

But `FieldConfig["type"]` already containing `"email" | "tel" | "url" | "number" | "slider"` does **not**
mean these work for free. `renderCustomFieldControl.tsx:329`'s fallback is narrower than
`GenericForm`'s: it collapses everything except a known set to `type="text"`, so `email`/`tel`/`url`
would be **silently downgraded**. And both frontend completeness gates throw on an unhandled
`fieldConfigType`, so a case is required regardless.

**Each of the five types needs one `renderCustomFieldControl.tsx` branch and one
`formatCustomFieldValue.tsx` case.** Cheap per type, not free.

`Rating` uses `fieldConfigType: "slider"` — the natural home, and already the value Task 10's own
probe used. A star-glyph control is nicer but is genuinely new component work (icon set, hover states,
a `role="radiogroup"` pattern) and is out of proportion to this batch. Read side `"3 / 5"` is
sufficient for v1.

### R7 — the `<Label htmlFor>` trap does not apply here, except possibly to Phone

That trap is specific to `GenericSelect`'s `div role="combobox"` trigger. `Email`, `Url` and `Percent`
are plain `<input>` elements; `Rating`'s Radix slider thumb is a real focusable, labelable element.

**`Phone` is the one to verify:** `PhoneInput` wraps a composite (flag select + text input) in a plain
`div`, so whether `id`/`htmlFor` binds to the actual inner input needs checking when wiring it in.
Follow the `aria-label` precedent the Select branch had to learn rather than trusting `<Label htmlFor>`.

---

## 3. Batching

Three backend tasks, not two — the split is by storage family and by parse shape, matching how every
Wave 3.1 task grouped itself:

- **B1 — `ValueText` scalar handlers with parser validation: `Email` + `Url` + `Phone`.** All three are
  plain string scalars whose `Parse` delegates to `ValueTypeParsing.ExtractScalar` **unchanged** (no
  envelope, unlike DateTime's object or MultiSelect's array — building a custom `Parse` here would be
  unnecessary and a deviation from the simpler established pattern). Phone joins this batch **only
  because R3 resolved it to a single column with no new dependency**; had either gone the other way it
  would have needed its own migration task.
- **B2 — `ValueNumber` scalar handlers with range validation: `Percent` + `Rating`.** `Parse` and
  `TryToDecimal` reused verbatim from `NumberValueTypeHandler`; `Validate` adds the range check, plus
  Rating's integer check.
- **B3 — frontend**: the five branches, five formatter cases, `PhoneInput` and `Slider` wiring, locale
  keys, and the completeness-gate probe.

Then integration tests and closure.

Every batch still needs the three-round completeness-gate dance Tasks 5/7/8 established — enum member
plus handler plus DI registration, observe the gates fire, then fill `ExpectedHasOptions`,
`ExpectedHasPlaceholder` and `KnownFieldConfigTypes`. Mechanical, but real per-type work that batching
does not eliminate.

---

## 4. Traps

1. **`ValueColumns.cs:9-18` promises Phone a region column.** It is a design note, not a commitment.
   R3 overrides it. An implementer trusting it literally will start an unnecessary migration.
2. **`renderCustomFieldControl.tsx:329` silently downgrades `email`/`tel`/`url` to `type="text"`.**
   Testing only through `GenericForm` — whose fallback handles them correctly — hides this.
3. **The frontend gates throw by design.** The first failure after adding an enum member is the
   expected "not wired yet" signal, not a bug in the new code.
4. **`Intl.NumberFormat({style:"percent"})` on a 0-100 value shows 2500%.** See R5.
5. **A stored `javascript:` URL rendered as `<a href>` is stored XSS.** First live anchor this module
   would emit; no existing sink in it to copy encoding discipline from. See R4.
6. **Do not validate Phone with a regex.** §1.1 of the design spec already corrected the whole module
   away from that (CWE-1333, Microsoft's own pattern-safety guidance). Structural parsing only.
7. **Oracle and SqlServer remain unverifiable live** — a standing limitation since Wave 3.1. Only
   relevant here if a new column appears, which R3 rules out.
8. **Reuse the `RealHandlerSender` idiom** from `ValidatorKindIntegrationTests.cs` for any
   422-through-the-real-pipeline proof; the controllers are `[Authorize][AdminOnly]` and the test
   factory does not bypass it.
