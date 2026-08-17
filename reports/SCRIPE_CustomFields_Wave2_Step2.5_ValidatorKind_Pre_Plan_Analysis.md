# SCRIPE CustomFields Wave 2 Step 2.5 — Closed `ValidatorKind` Enum — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in
this program. Scoped to Wave 2 Step 2.5 only. Steps 2.1/2.2 are **COMPLETE**; 2.3a/2.4's
"fallback" half are **COMPLETE**; 2.3b and 2.4's "version negotiation" half are **explicitly
deferred** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.

**Research:** gathered via a Workflow (2 parallel opus research agents + synthesis) on
2026-08-17, targeting both `SCRIPE-Backend` and `SCRIPE-Frontend`, cross-referenced against the
design doc's own §1.1, D3, S-1, and §4.3.

---

## 1. This step is genuinely different from 2.3/2.4 — real, precisely-specified scope, not a wrong premise

Unlike Steps 2.3 and 2.4 (both corrected because the design doc's framing assumed something
that either didn't exist or was already done), Step 2.5's scope holds up on inspection:

- The design doc names `ValidatorKind` exactly once as a work item (§8, line 659) but defines
  it precisely in 3 other places that all agree: **D3** (§1, line 30) states the closed-enum
  decision as an explicit correction to earlier advice; **§1.1** (lines 38-56) gives the full
  causal rationale — a previously-recommended "tenant raw regex + runtime guards (`NonBacktracking`
  + length cap + timeout)" feature is retracted on a direct Microsoft Learn citation that
  `NonBacktracking` and timeouts protect against malicious *input*, not malicious *patterns*, so
  they were never real security controls for a tenant-authored pattern in the first place;
  **§4.3** (lines 293-299) gives the complete, exact preset list; **S-1** (§6, line 574) restates
  the rule as the security gate: *"Closed ValidatorKind enum. No tenant raw regex. Platform
  patterns are reviewed code. MaxLength enforced before regex; per-call timeout; timeout ⇒ fail
  closed."*
- **The exact 10-item preset list, verbatim from §4.3**: `IBAN` (ISO 13616 + mod-97 checksum) ·
  `EG/SA/AE national ID` · `IMEI` (Luhn) · `SWIFT/BIC` · `vehicle plate` · `postal code by
  country` · `numeric range` · `length range` · `one-of-list` · `wildcard contains/startsWith`.
  The last two are the doc's own stated substitute for tenant regex — a restricted syntax
  translated to a pattern internally, not free-form.
- **No live security gap exists to close** — confirmed by exhaustive grep on both tiers: no
  tenant/admin anywhere can type a raw regex today; no entity has a `Pattern`-shaped column;
  the only regex usage anywhere in the backend is developer-owned constants applied to data
  (webhook event keys, manifest XSS/SQLi scanning, slug validation), never a tenant-supplied
  pattern string. **This is not a correction-worthy finding** — §1.1 is the design doc itself
  admitting its own earlier advice was bad and stating the fix pre-emptively, before the unsafe
  feature ever reached a tenant. The "problem" is real in the sense that it forecloses a
  specific bad idea already written into an earlier version of the same design doc and already
  locked in as D3/S-1 — it just has no live exploit path today because the bad idea was never
  built. That is a legitimate reason to plan and build the SAFE version now, not evidence the
  step is stale.
- Both sides are fully greenfield (`ValidatorKind` has zero occurrences anywhere in either
  repo), but the codebase already has the exact architectural pattern this step needs to
  follow: `valueTypeRegistry.ts`'s own `ClosedUnion` + `ALL_X: readonly ClosedUnion[]` +
  `X_CATALOG: Record<ClosedUnion, Metadata>` triad (the same shape Steps 2.1/2.2 already built
  and this program already knows works) — that file's own doc comment cites 3 more precedents
  of this exact shape elsewhere in the codebase, confirming it's genuine house convention, not
  a one-off.

**Ruling: Step 2.5 proceeds to a real implementation plan, unlike 2.3/2.4's doc-only closures.**
The one genuine open risk (§2 below) needs a first-class ruling before any plan is written, the
same way D30 preceded Step 2.1's plan and D3 preceded Step 2.3's closure — but the underlying
scope itself is sound.

---

## 2. The one real open risk: storage location, and why it must NOT reach for `FieldVersion.ConfigJson`

At least 5 of the 10 presets are not fixed-format checks — `postal code by country`, `numeric
range`, `length range`, `one-of-list`, `wildcard contains/startsWith` all need a
tenant-SUPPLIED PARAMETER at field-definition time (which country; min/max; the list itself;
the substring) even though the *pattern logic itself* stays code-owned. That parameter is
exactly the shape of thing the design doc's own D2 assigns to `FieldVersion.ConfigJson` — the
column Step 2.3's own research found is completely inert (one write site unconditionally nulls
it, zero reads anywhere) and whose real implementation (2.3b) was explicitly deferred until
"Wave 3 introduces a type with a genuine config need."

**Ruling D1 (storage location): do NOT build against `FieldVersion.ConfigJson`. Follow D30's
already-established precedent instead — a narrow, purpose-built nullable column on the
still-live `CustomField` table, mirroring how `Options` already works for Select.**

Reasoning: this is the structurally identical situation D30 (Step 2.1) already ruled on for
Select's own options list — the program's own established preference, when a value type needs
a small amount of per-definition configuration, is a narrow purpose-built column on the
already-live `CustomField` table, not reaching into `FieldVersion`'s not-yet-general surface.
A single new nullable `ValidatorKind` enum column plus a single new nullable string
`ValidatorParam` column (interpreted differently per-kind, the same way `Options` is one string
column interpreted specially by Select) can carry all 10 presets — the 5 non-parameterized
presets simply leave `ValidatorParam` null. This sidesteps the config-schema dependency
entirely: **Step 2.5 does NOT trigger 2.3b, does NOT pull Wave 3 work forward out of sequence,
and does NOT need to resolve JSON-Schema tooling questions at all** — a single string parameter
column is not "a config schema," it's the exact same narrow-column pattern this module already
uses successfully for Select.

**Ruling D2 (per-preset parameter shape) — resolved precisely, closing the doc's own
underspecification:**

| Preset | Parameter (`ValidatorParam`) | Shape |
|---|---|---|
| `IBAN` | none | fixed, code-owned regex + mod-97 checksum |
| `EG/SA/AE national ID` | none — country is baked into the choice itself, i.e. this becomes 3 separate `ValidatorKind` members (`EgyptianNationalId`/`SaudiNationalId`/`EmiratiNationalId`), not one member with a country parameter | fixed per member |
| `IMEI` | none | fixed, code-owned regex + Luhn checksum |
| `SWIFT/BIC` | none | fixed, code-owned regex |
| `VehiclePlate` | none for the initial build — the doc doesn't specify per-jurisdiction formats and inventing one would be guessing; ship a single reasonable format now, revisit if a real tenant need surfaces | fixed |
| `PostalCode` | `ValidatorParam` = ISO 3166-1 alpha-2 country code | parameterized |
| `NumericRange` | `ValidatorParam` = `"{min},{max}"` (either side may be empty for open-ended) | parameterized |
| `LengthRange` | `ValidatorParam` = `"{min},{max}"` (same shape as above) | parameterized |
| `OneOfList` | `ValidatorParam` = newline-delimited list, mirroring `CustomField.Options`'s own existing wire convention exactly (same parser can likely be reused/adapted) | parameterized |
| `WildcardContainsStartsWith` | `ValidatorParam` = the literal substring plus a 1-char mode flag (contains vs. startsWith), or two separate members (`WildcardContains`/`WildcardStartsWith`) each taking a bare substring — simpler, avoids inventing a mini-syntax; **ruling: 2 separate members**, matching the national-ID precedent above of preferring more enum members over parameter-encoded variants where the doc doesn't force otherwise | parameterized |

This yields a **closed enum of 13 real members** (10 doc-named concepts, with national-ID and
wildcard each splitting into their natural sub-variants) — still a small, fully closed,
developer-curated set, matching D3/S-1's intent exactly.

**Ruling D3 (security guardrail infrastructure — must be built regardless of storage
decision):** S-1 requires MaxLength-before-regex and a per-call timeout with fail-closed
behavior, even for these code-owned patterns. None of this exists today (`Validate` is
currently a no-op for Text). This is real, new `Validate`-path infrastructure Step 2.5 must
build: a length pre-check before any regex ever runs (cheap, avoids pathological input reaching
a regex engine at all), and a wrapped, time-boxed regex execution that treats a timeout as a
validation FAILURE (fail closed), not a silent pass. This is genuinely new code, not
config-shaped — it belongs directly in whichever handler ends up owning `ValidatorKind`
dispatch.

**Ruling D4 (interface attachment point):** `ValidatorKind` attaches to `Text` only for this
step (the design doc's own Tier E entry explicitly rejects a first-class "Pattern" value type,
framing this as "a sub-configuration of a scalar type, presumably Text/LongText" — `LongText`
doesn't exist yet per Wave 3's own rollout table, so scope this to `Text` alone now, extend to
`LongText` naturally whenever that type ships). `TextValueTypeHandler.Validate` (currently a
no-op, `scalar?.ToString()`) is where the check attaches — this does NOT require a new
`IValueTypeHandler` interface member, since `Validate` already takes the full `CustomField
definition` and can read the 2 new columns (D1) directly from it, the same way
`SelectValueTypeHandler.Validate` already reads `definition.Options`.

**Ruling D5 (frontend surface — admin-time only for this step, not end-user entry-time):**
`generic-form.tsx`'s already-present `pattern`/`minLength`/`maxLength` HTML5 passthroughs are a
real, existing mechanism this step COULD eventually feed for end-user value-entry forms — but
that is a separate UI surface with separate consumers (the 8 value-edit sites Step 2.2 already
built) and separate risk (client-side HTML5 pattern validation is advisory only, never a
substitute for the server-side check D3 builds). **Scope this step to the ADMIN's
field-definition-creation form only** (`InlineAddCustomFieldDialog.tsx`/`CustomFieldListView.tsx`
picking a `ValidatorKind` when creating/editing a Text field, following the exact
`ALL_VALUE_TYPES`/`VALUE_TYPE_CATALOG` triad pattern already established) — wiring the chosen
kind into end-user-facing client-side hints (D5's own `pattern`/`minLength`/`maxLength`
passthrough) is real, valuable, but separable follow-up work, not required for this step's own
exit gate (server-side rejection is the actual security boundary per S-1; client-side hints are
UX polish).

**Ruling D6 (build the full 13-member set now, not a minimal subset):** given D1 already
resolves the config-schema dependency risk (the single biggest reason to consider descoping),
and given all 13 members are developer-owned code with no tenant-data risk, there's no reason
to withhold the parameterized ones — they're no more complex to ship than the fixed ones once
D1's 2-column storage decision is made. Build all 13 in this step, not a "fixed-format only"
first slice.

---

## 3. What this document does NOT resolve

- The exact regex/checksum implementations for each of the 5 fixed-format presets (IBAN
  mod-97, IMEI Luhn, SWIFT/BIC format, the 3 national-ID formats, the vehicle-plate format) —
  real implementation-plan work, grounded in each format's real published specification, not
  invented here.
- Whether/when to also wire `ValidatorKind` into the end-user-facing `pattern`/`minLength`/
  `maxLength` client-side hints (D5's own noted follow-up).
- The exact timeout duration and length-cap values for D3's guardrail infrastructure — should
  be grounded in real research on comparable systems' own defaults, done at plan-writing time.
- Whether `UpdateCustomFieldCommandHandler`'s own definition-edit path needs the same D3
  guardrails wired symmetrically with Create (very likely yes, since editing a field's
  `ValidatorKind`/`ValidatorParam` is a real, expected admin action) — the implementation plan's
  own task breakdown should cover both, not just Create.

---

## 4. Closing status

**This document is a ruling record — the real implementation plan (task-by-task, following
this program's own `writing-plans` discipline) is the next artifact, not yet written.**
Consistent with this program's own established pattern of never planning multiple steps ahead
from documents alone, and given the real design risk (§2) needed resolving before any task
could be safely scoped, this document's job — resolving D1-D6 — is now complete. The next
action is writing the task-by-task implementation plan grounded in these rulings.
