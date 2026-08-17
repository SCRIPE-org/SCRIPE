# SCRIPE CustomFields Wave 2 Step 2.1 — `IValueTypeHandler` + Registry — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in
this program. Scoped to Wave 2 Step 2.1 (backend handler registry) only — Steps 2.2–2.5
(frontend registry, config schema, unknown-type fallback, closed `ValidatorKind`) are out of
scope for this document and this plan; each gets its own pre-plan analysis when its turn
comes, per this program's own established practice of not planning multiple steps ahead
from documents alone.

**Predecessor state:** Wave 1 (Steps 1.1–1.4, plus Step 1.5 Part A) is functionally complete
for what this sandbox can execute — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.
Step 1.5 Part B (the actual schema-drop migration) remains genuinely blocked on operational
prerequisites (production row counts, a real flag-rollout soak period, Docker-capable
integration-test execution) this program cannot satisfy autonomously.

Research for this document was gathered via a Workflow (three independent research agents
plus a synthesis pass, all on opus) on 2026-08-17, each with file:line citations verified
directly against `SCRIPE-Backend/src` and `SCRIPE-Frontend/src`. Raw research transcripts
are not preserved as separate artifacts, per this program's established precedent — this
ruling document is the durable record.

---

## 1. The central question this document resolves: does Wave 2 depend on Step 1.5 Part B?

**No — confirmed by the research from three independent angles, and this is the load-bearing
finding of this whole document.** The dependency runs Part B → definition read cutover →
flag rollout; Wave 2 Step 2.1 consumes none of those outputs. Wave 2 is behavior/architecture
work over the EXISTING storage (the legacy `CustomField`/`CustomFieldValue` shape), not a
schema change — landing it before Part B is strictly safer, not riskier, since it doesn't
widen the surface Part B eventually has to drop.

**This independence is conditional on one explicit ruling, not automatic** — see D30 below.
Two of the specced `IValueTypeHandler` members (`Validate`'s Select-legality gate, and
`ConfigSchema`) have a real, live choice between reading from the LEGACY shape
(`CustomField.Options`, zero new dependency) or the NEW shape (`FieldOption`/
`FieldVersion.ConfigJson`, which would silently manufacture a Part B dependency that
does not otherwise exist, since reading from `FieldOption` for a legality decision is
functionally identical to Part B's own §2 item 5, "definition read cutover"). This document
rules the legacy-shape reading is correct for Step 2.1, explicitly, so this doesn't get
decided by accident mid-implementation.

**One genuine procedural tension, recorded but not resolved by this document**: the design
doc's own Wave 1 exit gate ("zero reconciliation drift over a full window... rollback
verified at each of 1.1–1.4") has not formally passed — "over a full window" is precisely
the kind of real-time operational soak Part B needs. The ledger's own closing line for Step
1.5 Part A is a newer, more specific ruling that supersedes this and names Wave 2 as the
next executable checkpoint — this document defers to that ruling rather than re-litigating
it, but records the tension explicitly rather than silently overriding it.

---

## 2. Scope corrections against the design doc's own one-line table entry

The design doc's Wave 2 table (§8) says Step 2.1 is `IValueTypeHandler` + registry, porting
"the existing 5 types" onto it. Two corrections, both already-established facts from this
program's own history, not new findings:

- **The frontend count is 8 ternary chains, not 7** — the design doc's own §8 text still says
  "7" in Step 2.2's description; Wave 0's final whole-branch review already corrected this to
  8 (all 8 files named, repo-search-verified as exhaustive). This document notes it now so
  Step 2.1's own interface design accounts for what 2.2 will actually need to consume, even
  though fixing the 8 chains themselves is Step 2.2's job, not this document's.
- **Two more items were parked into "Wave 2" by Wave 0's own plan, not listed in §8's
  table**: the duplicated hardcoded 5-entry value-type option list in
  `CustomFieldListView.tsx`/`InlineAddCustomFieldDialog.tsx` (Wave 0 landed a
  string-matching parity test as an interim stopgap, explicitly naming "the
  `IValueTypeHandler` registry" as the real fix), and an uncached triple definition-metadata
  fetch in `GenericCrudView` (Wave 0 landed a characterization test specifically so Wave 2
  has a concrete before/after baseline). Both belong to Step 2.2 (frontend), not 2.1, but
  are recorded here so they aren't lost between now and then.

---

## 3. The as-built dispatch surface (why a handler registry is the right fix, not a redesign)

18 dispatch sites found across 9 backend files, ALL inside the CustomFields module (a
repo-wide grep for the module's own value columns outside `src/Modules/CustomFields/`
returned zero hits — the blast radius is genuinely one module). Roughly 250 lines of
per-type code, an estimated 60–70% of it duplication rather than distinct logic. The
specced `IValueTypeHandler` interface (design doc §4.2) maps cleanly onto what already
exists:

- **`Project(StoredValue, FieldVersion) → object?`** ← `CustomFieldScalarExtractor.cs:16-25`
  (already extracted once, by hand, during Step 1.4 — the codebase has already discovered
  this exact seam once). Its `_ => null` fallback arm is today's already-existing
  unknown-type behavior (Step 2.4 makes it visible instead of silent).
- **`Validate(StoredValue, FieldVersion) → Result`** ← `SaveEntityCustomFieldValuesCommandHandler
  .AssignScalar` (`:350-428`), the single largest dispatch site (~78 lines). Per-type shape is
  already uniform (try-convert → localized `Error.Validation` on failure → write one column
  on success) — this regularity is exactly what makes porting it a near-zero-behavior-change
  operation, not a redesign.
- **`Parse(JsonElement, FieldVersion) → Result<StoredValue>`** ← `ExtractScalar` +
  `TryToDecimal`/`TryToBoolean`/`TryToDate` (`:437-506`) — written type-agnostic today but
  each maps 1:1 to exactly one value type (e.g. `TryToDate`'s `AssumeUniversal` policy is
  Date's own concern, not the module's). These should move INTO their owning handler, not
  stay as shared statics a future type would have to reach across for logic that isn't
  really general-purpose.
- **`ConfigSchema`** — deferred to Step 2.3 per this document's own ruling below (D30); no
  as-built counterpart exists today (`CustomField` has no config column at all).
- **`Descriptor`** — genuinely new surface, no as-built counterpart anywhere in the backend
  (no catalog endpoint exists; the frontend currently hardcodes all type-presentation
  metadata). This is real new work, not a port, and its only consumer is Step 2.2.

**The single highest-leverage duplication found**: "Select has options, the other four must
not" is encoded independently at **7 separate sites**, with **3 verbatim-duplicate pairs**
among them. Collapsing these 7 sites onto one handler-owned rule is Step 2.1's single most
valuable mechanical outcome.

**CORRECTION (2026-08-17, post Task 9 review):** this document originally claimed a
"confirmed, already-live drift" between `CreateCustomFieldCommandHandler.ValidateOptions`
and `UpdateCustomFieldCommandHandler`'s inline duplicate — that `Create`'s check "was
hardened for localization at some point" while `Update`'s "was never updated to match."
**This claim was wrong.** Task 9's opus review independently verified, three ways
(direct diff of both blocks at the pre-Task-9 commit; `git log -S` on the shared
localization key returning exactly the commit that created both plus Task 9's own commit,
with no intermediate state; `git log -L` on `Create.ValidateOptions` showing a single
commit against `/dev/null`) that both blocks were born together, byte-behaviorally
identical, in one commit — there was never an intermediate divergence for one to fall
behind on. Task 9 still correctly collapsed both onto one shared method (a legitimate DRY
improvement, and it closes the *risk* of future drift now that only one copy exists to
maintain), but it did not fix an existing bug because there wasn't one. Record this as a
correctly-identified planning error, per this program's own practice of documenting stale
assumptions rather than leaving them uncorrected.

**A second, separate duplication family**: the Select→`FieldOption`-resolution rule (matching
a submitted label against a Select field's option set) is independently re-implemented
**4 times** — in the live dual-write (`SaveEntityCustomFieldValuesCommandHandler:256-297`),
in the historical backfill (`BackfillEntityFieldValuesCommandHandler:248-273`, whose own
comment explicitly says it mirrors the Save handler's tie-break by hand), and twice more via
the shared `FieldDefinitionBundleBuilder.BuildOptions` call sites (Create and Update
handlers). A handler-owned `Write()` operation collapses this too.

---

## 4. Design rulings for Step 2.1

**D30 — the Select handler's legality gate and any config-shaped behavior reads from the
LEGACY shape (`CustomField.Options` via the existing `CustomFieldOptionsParser`), never from
`FieldOption` or `FieldVersion.ConfigJson`, for the duration of this step.** This is the
ruling that keeps §1's independence-from-Part-B claim true rather than aspirational.
Reaching for `FieldOption` for a legality decision is functionally identical to Part B's own
prerequisite item 5 (definition read cutover) — Step 2.1 must not manufacture that
dependency by accident. `ConfigSchema` is explicitly deferred to Step 2.3 for the same
reason: `CustomField` has no config column today, and adding server-side config validation
without a live config source to validate against would be premature.

**D31 — the handler lookup is keyed by the VERSION-STAMPED `ValueType`
(`FieldVersion.ValueType`), not the definition's current `CustomField.ValueType`, wherever a
`FieldVersion` is genuinely in scope — but the live write/validate path continues to operate
against `CustomField` as its primary source, since `ValueType` is immutable post-creation and
the two can never disagree today.** `ReconcileEntityFieldValuesQueryHandler` already
established this convention (it reads `ValueType` off `FieldVersion`, the only site in the
module that does, specifically because a historical value must remain interpretable against
the schema it was captured under even after a newer version supersedes it). Step 2.1's
handler contract should support being keyed either way — by `CustomFieldValueType` directly
for the live write path, or via a `FieldVersion` for historical/read-side consumers — since
both are real, already-established needs in this module, not a hypothetical.

**D32 — the handler contract gains one member beyond the design doc's own sketch:
`IsEmpty(StoredValue value) : bool`.** The current required-ness check (`IsBlank`,
`SaveEntityCustomFieldValuesCommandHandler.cs:508-515`) is deliberately NOT type-dispatched
today (a correct fix from an earlier wave), and is correct only because all 5 current value
types are scalars where "null or whitespace" is a universally right answer. `MultiSelect`
(Wave 3.1, already on the roadmap) breaks this assumption — a handler contract that doesn't
expose `IsEmpty` per type now will need a breaking interface change later. Adding it now,
even though all 5 initial implementations will be one identical line, costs nothing and
avoids a future breaking change to every handler.

**D33 — `CustomFieldOptionsParser` (currently an `internal static` shared helper) is absorbed
into the Select handler, not left as a module-level utility a future type could accidentally
reach for.** Its own doc comment already says it's Select's private business — this is
already the module's own stated intent, D33 just makes porting it explicit rather than
leaving it as an oversight risk during the port.

**D34 — the port of the 5 existing types must extend, not silently narrow, every place in
the module that currently enumerates `CustomFieldValueType` exhaustively.** Specifically:
`ReconcileEntityFieldValuesQueryHandler`'s Select/non-Select mutual-exclusivity logic was
reviewed and approved on the explicit basis that "all 5 `CustomFieldValueType` members are
accounted for, no orphan type" (per the Step 1.4 ledger record) — if Step 2.1's port
introduces the registry as the sole source of truth for "what are the known types," this
reconcile logic (and the dual-write, and the historical backfill) must consume that same
registry rather than keep an independent hardcoded 5-case switch that could silently drift
from it. This is a real regression risk specific to a "port the existing behavior onto a new
abstraction" task — the port must not just work for today's 5 types, it must make the NEXT
type's addition (Step 2.1's own exit-gate promise, tested with `Email`) actually only touch
"one backend class," which requires every currently-hardcoded 5-case switch in the module to
go through the registry, not just the ones Step 2.1 happens to touch first.

**D35 — blank-but-non-null submissions now uniformly clear the value, for all 5 types,
instead of the old per-type-inconsistent behavior. This is a deliberate, ruled, SHIP
decision, not a bug — discovered and adjudicated during Task 7's implementation, not
planned in advance.** Task 7's rewire gates every write on `handler.IsEmpty(scalar)` before
calling `handler.Validate(scalar, definition)`, uniformly across all 5 types — required to
fix a real bug where `SelectValueTypeHandler.Validate(null, ...)` would otherwise reject a
legitimate clear-the-field submission. Side effect: a non-required field submitted as `""`
(empty string, not null/omitted) used to behave inconsistently per type — Text stored the
literal empty string; Select/Number/Boolean/Date returned an HTTP 400 validation error,
which (in a multi-field save) preserved the entire save as all-or-nothing. After Task 7, all
5 types now clear the value to `null` on both `CustomFieldValue` and `EntityFieldValue`,
same as an explicit `null`/omitted submission.

Ruled safe to ship (opus final-review verdict, Task 7 fix round 1, both original and
re-review confirmed independently): (1) all 3 real frontend write paths already normalize
`"" → null` before the request ever reaches this handler — `generic-crud-view.tsx:612-626`
carries a comment naming this exact backend quirk as the reason, so the old
inconsistent-400 behavior was already unreachable from any real client; (2) the old
behavior was already provider-inconsistent — Oracle (a supported EF provider for this
module) coerces `''` to `NULL` at the database layer regardless of what the application
layer thought it was storing; (3) the endpoint is `[Authorize][AdminOnly]`, not
end-user-reachable with an untrusted payload. No existing test asserted the old behavior
either way. Two pinning tests were added (Text-clears-to-null, Select-clears-instead-of-400)
and independently mutation-tested by the re-reviewer (temporarily reverted the gate,
confirmed both tests fail with the exact old-behavior messages, restored) — see
`SCRIPE-Backend/.superpowers/sdd/2026-08-17-customfields-wave2-step2.1-valuetypehandler/task-7-review.md`
and `task-7-fixround1-review.md` for the full trace. **Do not revert this behavior in a
later step without re-deriving why it was ruled safe.**

---

## 5. Known-parked defect this step will land on top of — CLOSED during Task 8 (2026-08-17)

**`ValueOptionId` resolution has no `Status` filter** in `SaveEntityCustomFieldValuesCommandHandler`
and `BackfillEntityFieldValuesCommandHandler` — correct only by an undocumented
`SortOrder`-based tie-break accident, now that Step 1.5 Part A routinely produces
`Deactivated` `FieldOption` rows. Originally flagged and spun out to a separate background
task, `task_917ba4dc`. **That background session landed independently (commit `63a50c0d`,
"fix: filter deactivated field options from select value resolution") while Task 8 of this
plan was in flight** — it added `.Where(o => o.Status == FieldOptionStatus.Active)` to the
`ValueOptionId` resolution in both files, plus the previously-missing
`customFields.backfill.forbiddenNotSuperAdmin` localization key. Confirmed compatible with
this plan: it touches the exact `ValueOptionId` resolution block Task 7 confirmed stayed
"handler-external, byte-identical logic," so it applies cleanly on top of Task 7's rewire;
branch still builds and tests green with it included (verified directly, not assumed).
**Task 10 (Backfill/Reconcile rewire) must preserve this `Status == Active` filter** when it
touches `BackfillEntityFieldValuesCommandHandler` — this is no longer a "known gap to carry
forward unchanged," it is now fixed behavior that must not regress.

---

## 6. What this document does NOT resolve

- The exact shape of `Descriptor` (presentation metadata: name, icon, group, i18n key) — it
  has zero as-built counterpart, and its only real consumer is Step 2.2 (frontend), which
  hasn't been planned yet. Step 2.1's plan should define the member on the interface (so the
  contract is complete and Step 2.2 isn't blocked later) but does not need to populate it
  with real values beyond what the 5 existing types trivially need.

  **DEVIATION (recorded post-implementation, 2026-08-17, from Step 2.1's final whole-branch
  review):** this bullet's own instruction — define `Descriptor` on the interface now — was
  silently dropped when the implementation plan transcribed `IValueTypeHandler`'s member
  list (the plan's Task 1 lists `Type`/`Parse`/`IsEmpty`/`Validate`/`Write`/`Project` only).
  No per-task review caught this, because each reviewed the delivered code against the
  PLAN's own text, not against this governing document — the plan itself was the thing with
  the gap. **Ruling: do not retrofit `Descriptor` now.** Its shape is still genuinely
  unknown (this section's own point), and adding an unpopulated/placeholder member ahead of
  actually needing it risks guessing the wrong shape. The cost of adding it correctly later
  is small and well-understood — one property per existing `IValueTypeHandler`
  implementation (5 one-line additions in the already-established `ValueTypes/` folder) plus
  the interface member itself, no schema/DB impact. **Step 2.2's own pre-plan analysis must
  start from the TRUE current contract** (6 members, no `Descriptor`) and treat adding it as
  part of Step 2.2's own scope, not assume it already exists.
- Whether Step 2.1 should also touch `Host/API/Extensions/ServiceExtensions.cs`'s global
  `JsonStringEnumConverter` wire-encoding choice for Step 2.4's later version-negotiation
  need — noted by the research as relevant context (an unknown type NAME fails model binding
  on deserialize, differently from an unknown int would) but is explicitly Step 2.4's
  problem, not 2.1's.
- Real production/staging data characteristics (D10) — remains genuinely unmeasured since
  Step 1.2, and Step 2.1's own scope (a behavior refactor with no schema change) does not
  depend on it.
