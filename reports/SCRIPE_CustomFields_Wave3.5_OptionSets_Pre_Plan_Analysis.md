# SCRIPE CustomFields Wave 3.5 — Platform Option Sets — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** platform Option Sets — ISO 3166, ISO 4217, BCP 47, IANA tz — "delivered as selects, not as types".
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `bee36309`, `SCRIPE-Frontend` `9d24323b`.
>
> **RULING: Wave 3.5 must not proceed as specified.** The second consecutive blocked wave, and the
> seventh consecutive step whose scope did not hold — but blocked on a different axis from 3.4.
> **3.4 needs two security components. 3.5 needs a data model that was never designed.**

---

## 1. The load-bearing finding — `FieldOption` cannot be a "set"

`FieldOption.FieldVersionId` is a **required FK to exactly one `FieldVersion`**
(`FieldOption.cs:24-25`), and `FieldOptionConfiguration.cs:29` enforces
`HasIndex(o => new { o.FieldVersionId, o.Key }).IsUnique()`. A grep for `OptionSet` across both
repositories returns **zero real hits** — the four backend matches are substring hits inside unrelated
Entitlements test names.

So the concept §4.4 promises — *"A field either binds to an Option Set or declares inline options…
binding is by id, so a set-level rename propagates"* — **does not exist as schema.** What exists is the
mechanism for one field to own one private list.

`SelectOptionsOwnership.cs:62-89` and `OptionResolution.cs:1-85` — the code Select and MultiSelect
actually use — both operate purely over one field's own candidate list. There is no code path anywhere
that resolves options shared across fields.

**Building the real thing requires a new entity above `FieldOption`** (a `FieldOptionSet` that options
belong to) **plus a nullable `FieldVersion.OptionSetId`** for a Select/MultiSelect version to bind to.
That is schema design work, not a seeding task, and it is not what a Wave 3 "catalog expansion" row
describes.

**Corollary worth stating** (research trap 6): "country" and "nationality" are named as two separate
deliverables off the *same* ISO 3166 list. Under today's per-field-private schema, shipping both means
**duplicating the entire country list twice** — defeating the rename-propagation promise that is the
whole reason Option Sets exist as a concept.

## 2. `Ownership` scoping never shipped, and a platform set needs it

§4.4 distinguishes *"Platform-owned — read-only to tenants"* from *"Tenant-owned"*. The
`SystemOwned`/`PlatformOwned`/`TenantOwned` scoping was **deliberately deferred in Wave 1.1** (recorded
at design-spec `:643`) and has **not shipped in any wave since** — grep returns zero hits in
CustomFields.

What exists is the coarse `TenantId == null` binary, which is real and proven end-to-end
(`CustomField.cs:8-9`, `FieldDefinition.cs:19`, `FieldVersion.cs:22`, `FieldOption.cs:20`, enforced at
`CreateCustomFieldCommandHandler.cs:99-117` against `IsSuperAdmin`, filtered by
`BaseDbContext.cs:277`). But `null`-tenant means *"inherited by every tenant"* — it does **not** mean
*"read-only to tenants"*. There is no ownership check on any option-editing path today.

## 3. Three of four standards have no authoritative in-repo source

| Standard | What exists | Verdict |
|---|---|---|
| **IANA tz** | `TimeZoneContext.cs:24-42` validates one id at a time via the runtime. `TimezonePicker.tsx:85-87` enumerates ~400 ids via `Intl.supportedValuesOf`. | Clean precedent — **but frontend only.** No server-side enumeration exists anywhere (`GetSystemTimeZones` returns zero hits). |
| **ISO 3166** | `CountryCurrencyMap.cs` — ~30 entries, doc-scoped signup-UX-only, USD fallback. `react-phone-number-input`'s bundled locale JSON — ~240 real entries, bilingual, but a frontend npm UI asset. | **NOT ESTABLISHED.** Confirms Wave 3.2's R9. |
| **ISO 4217** | `Currency.cs` — 15 members, *"supported currencies for subscription pricing"*. `CurrencyPrecision.cs:29-37` — 21 codes classified for minor-unit digits, explicitly not a membership list. | **NOT ESTABLISHED.** Confirms Wave 3.3's R2. |
| **BCP 47** | `i18n-provider.tsx:20` — `type Language = "ar" \| "en"`. That is the entire footprint. | **NOT ESTABLISHED, and the weakest of the four** — no partial data *and* no enumerable runtime source. |

Two prior waves independently hit the ISO 3166 and ISO 4217 gaps and **explicitly declined to fill
them**, falling back to shape-only validation. This wave was where they would be filled — and the
source data still has to come from somewhere that does not exist yet.

## 4. §9 Q6 is still open, and the mechanism it depends on is unbuilt

The question — *when a standard drops an entry, does the option deactivate or delete?* — remains
unresolved at design-spec `:702`. The **states** exist (`FieldOptionStatus`: Active / Deactivated /
Deleted), but that enum's own doc comment says the `Deleted` path requires *"an explicit remap-or-blank
choice on every value currently referencing it — that remap workflow is later-wave admin-surface work,
**not built in this wave**."* It still is not built.

**A sharp trap found here (research trap 2):** `EntityFieldValueConfiguration.cs:78-81` sets
`ValueOptionId`'s FK to `DeleteBehavior.ClientSetNull`, which *reads* like protection against option
deletion. It is not — `FieldOptionStatus.Deleted` is a **soft** delete (`IsDeleted = true`, row
retained), so `ClientSetNull` never fires. A soft-deleted option leaves every referencing
`EntityFieldValue.ValueOptionId` pointing at a flagged row with no cleanup. An implementer trusting
that FK comment would wrongly conclude the dangling-reference problem is already solved.

Mitigating, and worth knowing: Select already stores the label text alongside the id (D12,
`SelectValueTypeHandler.Write:69-75`), and MultiSelect generalised this as `OptionLabelSnapshot`. So a
stored value's **display** already survives a rename or deactivation. What is unresolved is
selectability and validity when the underlying standard drops an entry.

## 5. What the spec actually commits to

§7's table lists "Option Sets" as a page backed by `FieldOption` with no distinct entity, and §8 puts
*"5.1 Option-set editor per §5.2"* in **Wave 5** — two waves after this one. So the sequencing the spec
itself commits to is: **3.5 delivers data, Wave 5 builds the editor.** What it does not address is
whether an admin can see or manage these sets at all before Wave 5 — that should be stated explicitly
in any plan rather than left implied.

Note also that Wave 3's own exit gate (*"every type has server-side validation, a read component, an
export representation, and a security review against §6"*) is written for **types**, and 3.5 adds no
type. The gate does not parse against this row — the first sign it was slotted into the wrong table.

## 6. What would have to change for 3.5 to proceed

| Prerequisite | Nature | Why it cannot ride inside 3.5 |
|---|---|---|
| **A shared option-set entity** — `FieldOptionSet` + `FieldVersion.OptionSetId` | New schema, three-provider migration | This is the feature, not a precondition of it. A "catalog expansion" row cannot contain a new aggregate. |
| **`Ownership` scoping**, or a narrower "platform sets are read-only to tenants" enforcement | Deferred since Wave 1.1 | Without it, a tenant admin can edit platform reference data. |
| **A source for ISO 3166 / 4217 / BCP 47** | Dependency or curation decision | Three separate sourcing decisions, each with an update cadence. Two prior waves declined to make them. |
| **§9 Q6 policy + the remap-or-blank workflow** | Product decision + unbuilt admin work | The enum's own doc comment defers the workflow to a later wave. |

**Recommended reshape:** split into (a) a foundation step building the shared option-set entity and
ownership enforcement, (b) a data step per standard once sourcing is decided, and (c) the editor, which
Wave 5 already owns. None of these is a Tier-B-catalog row.

## 7. Traps

1. **`FieldOption`'s doc comment makes this look shovel-ready.** It says it "replaces the flat
   newline-delimited Options string" — true, but as a *per-field* replacement. An implementer reading
   §4.4's prose without checking the FK shape discovers mid-build that the schema cannot express it.
2. **`ClientSetNull` does not protect against `FieldOptionStatus.Deleted`** — see §4.
3. **`react-phone-number-input`'s country data is a frontend npm UI asset**, never read
   programmatically by anything but the phone control. Coupling a backend seeder to its internal JSON
   shape is not a sanctioned pattern anywhere in this codebase.
4. **`Currency.cs` looks extensible to ~180 members but is not** — it is scoped to subscription
   pricing and feeds live billing paths. Extending it would be a semantic collision, not a free win.
5. **`CustomFieldsModuleSeeder` exists but is a no-op** (`:29-35` only applies migrations). A plan
   assuming seeding "just happens" because the class exists will find it does nothing.
6. **Neither existing seeding pattern handles upsert-on-drift.** `SeedIfEmptyAsync` no-ops when any row
   exists — wrong for data that must update when a standard changes. The ops-command pattern is
   re-runnable but has no lineage/version key either. That machinery is new work regardless.
