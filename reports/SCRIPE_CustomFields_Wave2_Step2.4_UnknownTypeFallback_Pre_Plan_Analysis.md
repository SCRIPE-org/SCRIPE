# SCRIPE CustomFields Wave 2 Step 2.4 — Unknown-Type Fallback + API Version Negotiation — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in
this program. Scoped to Wave 2 Step 2.4 only. Steps 2.1, 2.2 are **COMPLETE and verified**;
2.3a is **COMPLETE** (decision record; 2.3b deferred to Wave 3) — see
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`.

**Research:** gathered via a Workflow (2 parallel opus research agents + synthesis) on
2026-08-17, targeting both `SCRIPE-Backend` and `SCRIPE-Frontend`, cross-referenced against
this program's own ledger records for Steps 2.1/2.2's final whole-branch reviews.

---

## 1. The central finding: both halves of this step's one-line framing are stale or non-executable — for different reasons than Step 2.3, but the same underlying pattern

The design doc's Wave 2 row for Step 2.4 reads: *"Unknown-type fallback on every consumer +
API version negotiation | Not started."* Research found:

**Half 1 ("unknown-type fallback on every consumer") is factually stale — it is effectively
already complete.** This is not a scope-narrowing correction like Step 2.2's; it is a
"this already happened, the tracking status just never got updated" correction. Steps 2.1
and 2.2's own final whole-branch reviews independently found and fixed exactly this bug
class, as a byproduct of their own exit-gate scrutiny, not because anyone was executing a
"Step 2.4" plan:

- Backend: zero production call sites use the throwing `IValueTypeHandlerRegistry.Get()` —
  every real consumer uses `TryGet` or the derived non-throwing `OwnsOptions`. A module-wide
  grep for surviving hardcoded switches on `CustomFieldValueType` returns zero live matches
  (independently reproduced by this step's own research, confirming Step 2.1's own final
  grep sweep still holds). The write path's `unsupportedType` fallback (Step 2.1 Task 7's fix
  round) and the read paths' fail-open-to-null fallback (Step 2.1 Task 8's fix round) are
  both real, shipped, ledger-verified fixes.
- Frontend: Step 2.2's final whole-branch review's own I1/I2/I3 findings ARE this exact bug
  class — I1 was the one unguarded catalog lookup that would crash all 8 consumer sites for
  an unmapped type (fixed); I2 made the completeness gates genuinely discriminating for a
  hypothetical unmapped type (fixed, mutation-proven twice by two different reviewers); I3
  wired the previously-dead Select validation into all 9 real save flows (fixed).

**Half 2 ("API version negotiation") is not a CustomFields-module concern at all.** The
phrase appears exactly once in the entire design doc, with zero elaboration anywhere else —
confirmed by an exhaustive grep for every plausible related term. Investigating what it could
concretely mean found:

- Backend: URL-segment API versioning (`Asp.Versioning`) is already wired app-wide
  (`ServiceExtensions.cs:72-84`), and all 3 CustomFields controllers already carry
  `[ApiVersion("1.0")]` identically to ~119 other controllers backend-wide — this is standing
  house convention CustomFields already follows, not something this step needs to introduce.
  But no second API version has EVER shipped anywhere in this backend (zero `ApiVersion("2.0")`
  or later, zero `MapToApiVersion`, zero `Deprecated = true` hits) — there is no live scenario
  for actual negotiation LOGIC (as opposed to bare version-tagging) to exercise, because
  nothing has ever needed to negotiate.
- Frontend: strictly greenfield. The entire central HTTP client (`api.service.ts`, all 757
  lines) was read in full — no version-related header exists anywhere. The only "version"
  concept is a hardcoded path constant (`V1 = "/v1"`) baked into every endpoint URL at compile
  time — not negotiation in any sense.

**This is the direct structural parallel to Step 2.3's finding** (config schema depending on
app-wide JSON-Schema tooling that doesn't exist at the module level) — except here it's
starker: Half 2 is either a no-op (backend infrastructure already exists and CustomFields
already uses it identically to every other module) or a from-scratch, cross-cutting,
platform-level build (frontend has zero foundation to extend) — neither of which a single
feature-module wave step can own or execute in isolation.

**Ruling: Step 2.4, as written, has no remaining full-sized deliverable in either half.** This
is a sharper case than Steps 1.5/2.2/2.3's own corrections — those needed a scope split or a
reframing; this one needs a formal "close out what's already done, defer what isn't a module
concern" treatment.

---

## 2. What genuinely remains — a small, real punch list (not a multi-task plan)

Cross-referencing the research against the ledger's own already-tracked deferred items found
4 concrete, small, already-identified items — none newly discovered as surprises, all either
already-logged deferrals or natural extensions of already-shipped fix rounds:

**Ruling D1 — fix now (real, defense-in-depth gap at definition-write, never covered by
Steps 2.1/2.2's own scope):** `CreateCustomFieldCommandHandler.cs` never confirms
`request.ValueType` is a genuinely registered handler before persisting a new
`CustomField`/`FieldDefinition`/`FieldVersion` — only `OwnsOptions` is checked, which
silently returns `false` for an unmapped type and lets a bogus `ValueType` through if the
caller sends no `Options`. `CreateCustomFieldRequest.cs` has no `[EnumDataType]`-equivalent
guard. Whether this is reachable via a raw out-of-range numeric `valueType` in a real HTTP
request was flagged by research as inferred from documented System.Text.Json enum-converter
behavior, not observed end-to-end — **the implementation task must confirm this end-to-end
(a real request against a real running instance, or a real integration test) before deciding
the fix's exact shape**, not assume the inference is correct. Add a registered-type check
(`TryGet`, matching the pattern every other real consumer already uses) to `Create`'s
handler, with a clean validation error on a miss — small, single-file, matching this
program's own established `TryGet`-not-`Get` discipline everywhere else in the module.

**Ruling D2 — fix now (a real, structural, already-flagged scope boundary from Step 2.2's own
ledger, and squarely THIS step's actual subject matter):** `formatCustomFieldValue.tsx`'s
read-side format switch is structurally decoupled from `VALUE_TYPE_CATALOG` — unlike the
render side (hardened by Step 2.2's own I2 fix), nothing would catch a future 6th type
missing its own formatter case; its `default` arm silently returns `String(value)` for both
legitimate fallback AND genuinely-unrecognized types indistinguishably. Step 2.2's own ledger
(line 961) explicitly called this "a genuine, structural scope boundary" outside THAT task's
own scope (a test-sweep task shouldn't unilaterally redesign a formatter) — but it is squarely
Step 2.4's own subject matter ("unknown-type fallback on every consumer"). Apply the same I2
completeness-test-hardening technique (add a hypothetical unmapped type as a probe, confirm
the new test fails loudly) to this file specifically.

**Ruling D3 — fix now (cheap, closes the structural root cause of I1, prevents a whole class
of future repeats):** `VALUE_TYPE_CATALOG: Record<CustomFieldValueTypeName, ...>`'s typing is
a latent trap — it types as total over the 5 known members even though nothing guarantees
real wire data is actually a member of that union, so any FUTURE consumer indexing it without
an explicit `?.` guard reproduces I1 exactly, and TypeScript gives no warning. Harden this
with a safe-lookup helper (e.g. `getValueTypeCatalogEntry(type: string): ValueTypeCatalogEntry
| undefined`) that every consumer should prefer over direct indexing — this doesn't need to
retrofit every existing call site in this step (that would be scope creep beyond "unknown-type
fallback"), but the helper should exist and the 2-3 most-exposed direct-indexing call sites
(confirmed safe today, per research, since they iterate the compile-time `ALL_VALUE_TYPES`
array rather than wire data) should be noted for whoever next touches this file.

**Ruling D4 — leave deferred, do not touch (an already-made, still-valid decision):**
`SaveEntityCustomFieldValuesCommandHandler.cs`'s write-path blast radius (an unmapped type on
ANY definition fails the entire save, even for untouched fields) — ledger item M-2, explicitly
logged at the end of Step 2.1 as "non-blocking, revisit whenever this file is next touched."
Nothing in this step's own real scope requires touching that file, and re-litigating an
already-made, already-reasoned deferral without new cause would be churn, not progress. Leave
it exactly as the ledger already has it.

**Ruling D5 — leave deferred (trivial, genuinely blocked on a future event, not on this
step):** the I1 regression test's hardcoded `"Email"` probe literal — cosmetic, only breaks
once Wave 3 actually ships a real `Email` type, at which point whoever does that work will
need to touch this test file anyway for real reasons. Fixing it now buys nothing.

**Ruling D6 — Half 2 (API version negotiation): explicitly deferred/redirected, not
this-step's-job to resolve on its own authority.** Whether "API version negotiation" means
anything real at all (the design doc gives no elaboration to recover) is a design-doc-owner
question, not something inferable from code. If it's ever answered as "yes, real work is
needed," that work is platform-level infrastructure (analogous to Step 2.3's app-wide
JSON-Schema tooling dependency), not a CustomFields-module deliverable — it should be
redirected to whatever tracks platform/infrastructure work in this program, not planned as
part of this module's own wave.

---

## 3. What this document does NOT resolve

- Whether "API version negotiation" refers to anything real — genuinely a design-doc-owner
  question this document cannot answer from code alone.
- The exact end-to-end reachability of Gap B (D1) — the implementation task itself must
  confirm this, not assume the inferred System.Text.Json behavior is correct.
- Whether `formatCustomFieldValue.tsx`'s hardening (D2) should ALSO retrofit existing call
  sites to use the new safe-lookup pattern (D3) — left to the implementer's own judgment at
  execution time, given both are small enough to co-locate sensibly if convenient.

---

## 4. Closing status

**Step 2.4's "unknown-type fallback" half is substantively CLOSED** — Steps 2.1/2.2 already
did the real work, this document formalizes that closure rather than re-planning already-done
work, and scopes the small genuine remainder (D1-D3, 3 small tasks) as a focused cleanup, not
a multi-task implementation plan. **Step 2.4's "API version negotiation" half is explicitly
deferred/redirected (D6)**, not started, not this module's own scope to resolve unilaterally
— matching how Step 2.3's own 2.3b was deferred pending a genuine future trigger, not executed
against a guess.
