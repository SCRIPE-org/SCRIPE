# SCRIPE CustomFields Wave 2 Step 2.3 — Per-Type Config JSON Schema — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in
this program. Scoped to Wave 2 Step 2.3 only. Steps 2.1 (backend `IValueTypeHandler`) and 2.2
(frontend registry) are **COMPLETE and verified** — see
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.

**Research:** gathered via a Workflow (2 parallel opus research agents + synthesis) on
2026-08-17, targeting both `SCRIPE-Backend` and `SCRIPE-Frontend`. Every finding below carries
file:line citations verified directly against source.

---

## 1. The central finding: this step, as literally scoped, is not currently executable

The design doc's Wave 2 row for Step 2.3 reads: *"Per-type config JSON Schema (code-owned) +
server-side config validation."* This phrasing reads as if config data already exists and
merely needs a schema and validator attached. Research found the opposite on every axis:

- **`FieldVersion.ConfigJson` is a real, provisioned column on all 3 providers** (`nvarchar(max)`
  SqlServer, `text` PostgreSql, `CLOB` Oracle, since Step 1.1) — but it has exactly ONE runtime
  write site (`FieldDefinitionBundleBuilder.cs:89`), which writes the literal `ConfigJson =
  null` unconditionally on every mint, backfill or live. **It is never read anywhere in the
  codebase.** It is a placeholder column with no producer and no consumer, not wiring-ready
  plumbing.
- **No config data is producible.** `CreateCustomFieldCommand`/`UpdateCustomFieldCommand`
  (`CustomFieldCommands.cs:12-54`) have no config/configJson parameter at all — there is
  literally no way today for any caller to get a config payload as far as that column.
- **No live type needs one.** All 5 handlers (Text/Number/Boolean/Date/Select) ignore config
  entirely. `NumberValueTypeHandler.Validate` is explicitly parse-only, no min/max/scale,
  matching the design doc's own admission. Select's only config-like need (its option list) is
  served by the legacy `CustomField.Options` string, deliberately NOT `FieldOption`/`ConfigJson`
  (D30) — this is a real, separate, already-solved concern, not evidence of an unmet config need.
- **No JSON-Schema tooling exists on either tier.** Backend: zero `JsonSchema`/`NJsonSchema`/
  `JSchema` hits repo-wide; the only validation library present (FluentValidation) is unused by
  CustomFields and isn't a JSON-Schema library anyway. Frontend: zero `@rjsf`/`ajv`/`jsonforms`/
  `uniforms` in `package.json` or source.
- **The design doc's own interface sketch (§4.2) types `ConfigSchema` as `JsonSchema
  ConfigSchema { get; }` — but `JsonSchema` is not a real type anywhere in this codebase.** That
  line is illustrative, not a literal contract already partially built toward.
- **Every config knob that would justify a schema — Number precision/min/max, Percent range,
  Currency allow-list, Rating max-stars, Duration format — exists only as prose in the design
  doc's Tier A/B catalog (§4.3), attached to types that aren't implemented yet.**

**Ruling: Step 2.3, as its one-line design-doc description scopes it, is Wave-3-facing
groundwork, not a Wave-2 functional need.** This is the same shape of correction Step 1.5
required (Part B split out once research showed the scope wasn't real yet) and Step 2.2
required (its "7 chains/4 forms" framing corrected against real source before planning). Forcing
it into a full implementation now would mean inventing a subsystem (library/representation
decision, hypothetical schemas for non-existent types, new DTO/command/mapper/wire surface, new
UI) to serve zero real callers — exactly the premature-build risk this program has consistently
avoided elsewhere (D30's own refusal to build the `FieldOption`/`ConfigJson` read path before
it's needed is the closest direct precedent).

---

## 2. The split: 2.3a (decision record, execute now) / 2.3b (deferred implementation)

Mirroring Step 1.5's Part A/Part B split exactly:

- **Step 2.3a — a decision record, not code.** Resolves the real open design questions this
  document CAN answer now, so that whenever Wave 3 introduces the first type with a genuine
  config need, that work starts from settled decisions instead of a blank slate. This is what
  this document itself executes, below (§3).
- **Step 2.3b — implementation — remains explicitly deferred, not started, not planned.**
  Building the schema representation, the validator, the DTO/command/persistence wiring, and any
  UI is real, non-trivial work that should happen against a GENUINE requirement (Wave 3's actual
  first config-needing type), not against the Tier A/B catalog's hypothetical guesses. Building
  it now risks getting the shape wrong and having to redo it once a real type's real needs are
  known — the same reasoning that kept Step 1.5 Part B correctly unscheduled.

---

## 3. Step 2.3a's actual decision record

**D1 — What does "code-owned JSON Schema" concretely mean in C# terms? Ruling: NOT a literal
JSON Schema document interpreted by a third-party library. A code-owned C# validation function
per type, mirroring the handler pattern this module already uses.**

Reasoning: "code-owned" (D2 in the design doc, S-9 in its security table) already means the
schema is developer-authored, never tenant-editable, never accepted from a request body. Given
that, there is no reason to represent it as DATA (a JSON Schema document) that then needs a
runtime interpreter — a plain C# function IS the schema, exactly the same philosophy this
module already uses for `IValueTypeHandler.Validate` (a code-owned, per-type validation
function, not a generic data-driven rule engine). This also sidesteps a real security landmine
the design doc's own S-9 rule already flags: off-the-shelf JSON-Schema libraries' DEFAULT
behavior is unsafe for this codebase's stated constraints (`format` assertions must be disabled;
`pattern` must be treated as non-ECMA-262-safe on .NET) — adopting one would mean immediately
having to fight its defaults rather than starting from a safe baseline. A hand-rolled, code-owned
validator starts safe by construction. This mirrors the frontend's own D5 ruling (Wave 2 Step
2.2) choosing a hand-rolled ordinal-comparison validator over pulling in a generic library for
Select's option-membership check — same discipline, same reasoning, applied here at the design
level ahead of any implementation.

**D2 — Where does config validation belong on `IValueTypeHandler`? Ruling: a genuine 8th
interface member when 2.3b is actually implemented, not an external/registry-keyed pattern.**

Reasoning: this directly resolves an already-open, already-flagged precedent — Step 2.1's own
final review found `SelectOptionsOwnership.OwnsOptions` (a concrete-type test,
`handler is SelectValueTypeHandler`, done from OUTSIDE the handler) was fragile and explicitly
recommended promoting it "to a contract member... for Step 2.2/2.3" (ledger, Wave 2 Step 2.1
section, M-1). That promotion never happened — Step 2.2 didn't touch it (out of its own scope),
and it's still an external type-check today. Ruling: when 2.3b is implemented, config validation
should land as a real interface member (something like `Result ValidateConfig(string?
configJson)`, exact signature TBD at implementation time), matching how `Descriptor` was added
as a genuine 8th member in Step 2.2 rather than a side-table — keeping the interface the
single, complete contract surface for "everything a value type owns," consistent with this
module's own established direction. **2.3b's own implementation should also resolve the
`OwnsOptions` promotion at the same time**, since both are the same class of "external
type-testing should become a real interface member" fix, and doing them separately would touch
the same handler files twice for the same underlying reason.

**D3 — Does `FieldVersion.ConfigJson` remain a safe foundation to build 2.3b against? Ruling:
NOT assumed safe just because the column exists — must be re-checked against Part B's real
activation state at the time 2.3b is actually attempted, not decided now.**

Reasoning: this is a direct structural analog to D30 (Step 2.1), which kept Select's legality
gate on the legacy `CustomField.Options` string specifically to avoid manufacturing a dependency
on `FieldVersion`'s not-yet-general read path. Confirmed still true today: all 7 real
`IValueTypeHandler` members take `CustomField`, never `FieldVersion` — the same boundary D30
established is still intact. If 2.3b's eventual implementation reads/writes config through
`FieldVersion.ConfigJson`, it needs either a new `FieldVersion`-carrying interface member (a
signature change rippling across every handler) or a parallel `FieldVersion`-read path built
solely for config — duplicating exactly the kind of not-yet-general dependency D30 was built to
keep out. The write side is equally unresolved: `FieldDefinitionBundleBuilder.cs:89`
unconditionally nulls this column on every mint today; making it carry real data means touching
the `FieldVersion` write path itself, which sits inside whatever activation boundary currently
governs how "live" `FieldVersion` is allowed to be as a general surface — and that boundary may
have shifted by the time 2.3b is actually scheduled (e.g. if Part B ever gets unblocked). **Do
not treat "the column already exists" as evidence it's safe to build against** — re-derive this
from the ledger's real state at 2.3b's own start, the same way this document re-derived D30's
continued validity now rather than assuming it.

---

## 4. What this document does NOT resolve (explicitly deferred to 2.3b, at 2.3b's own start)

- The exact C# shape of the code-owned validation function (return type, error-reporting
  convention, whether it's synchronous).
- Whether ANY config schema gets built before Wave 3's first real config-needing type ships, or
  whether 2.3b's own trigger IS that type's own implementation (i.e., 2.3b may never be its own
  standalone step — it may simply be absorbed into whichever Wave 3 step first needs it,
  decided at that time, not now).
- The `OwnsOptions` promotion's exact mechanics (D2 above states it should happen alongside
  2.3b, not what the new member's exact name/signature should be).
- Any UI work for authoring/displaying config (Wave 3's own concern, once a real type needs it).

---

## 5. Closing status

**Step 2.3a (this document) is complete.** It resolves D1-D3 as a decision record — no code
changes, matching how Step 1.5 Part B's own non-execution was documented rather than silently
skipped. **Step 2.3b remains explicitly not started, not planned, deferred until Wave 3
introduces a type with a genuine config need** — at which point that step's own pre-plan
analysis should treat D1-D3 above as settled inputs, not open questions, and should explicitly
re-verify D3 against the ledger's state at that time before assuming `FieldVersion.ConfigJson`
is usable.
