# SCRIPE — Field-Level Security write-path fix: implementation plan

> **Date:** 2026-08-27
> **Status:** PLAN, not approved for implementation. First pass, not adversarially reviewed.
> **Builds on:** `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md` (the P0, §1–§9) and its §10
> (the 2026-08-27 write-handler audit of 70 additional handlers).
> **Authority:** `CLAUDE.md` §10 (P0 stop rule), the finding's own §7 classification
> (permission bypass), the handoff's §12 rule that a shared security boundary gets its own
> scoped review rather than riding inside a feature session.

---

## 1. What this plan is for

The finding established that no write path checks field restrictions at all, and the audit
established the real shape of the problem: of 72 write handlers checked across every module
(70 today, 2 in the original finding), roughly 60 are **unconditional-assign** — they overwrite
every request field with no null check — which is a *more* exposed shape than
`UpdateAdminCommandHandler`, the one handler the original finding worked through in detail. Two
named targets carry outsized risk: `ConfigureTenantGatewayCommandHandler` (payment-gateway
secrets) and `SetEditionPrices` (full delete-and-rebuild of pricing).

This plan turns that into a buildable sequence. It is **not** a locked spec — Section 7 lists the
decisions that need a ruling before implementation starts, the same way the CustomFields
production-closure package (`SCRIPE_CustomFields_Production_Closure_Work_Package_2026-08-23.md`)
went through a design review before its 36 sections were treated as binding.

---

## 2. Why one mechanism won't cover every handler

The finding's own §8.1 already rules out a middleware-only guard: P-7 established that no
integration test in this repo exercises the ASP.NET pipeline, so a middleware check would be
exactly as unprovable as everything else that lesson warns about. A MediatR pipeline behavior,
reachable by a plain unit test, is the right layer — but a *generic* behavior needs a reliable way
to answer "does this command touch a restricted field," and the audit shows why that answer isn't
uniform:

- **Nullable/optional properties** (`UpdateAdminCommandHandler`, `UpdateApiKeyCommandHandler`'s
  patch-safe fields, `UpdateEdition`'s ~15 `.HasValue`/`!=null` fields) already carry a clean
  "was this sent" signal. A generic behavior can reflect over these today.
- **Non-nullable properties on unconditional-assign handlers** (the ~60-handler majority) carry
  no such signal. `UpdateTeamCommandHandler(string Name)` gives a pipeline behavior no way to
  distinguish "the caller means to change Name" from "the DTO required *something* here." Solving
  this generically means either rewriting every affected command to optional/patch shape (correct,
  but a large behavior change to ~60 handlers) or accepting a coarser rule for this tier: reject
  the whole command if the resource has *any* restricted field the DTO could write, full stop, no
  partial credit. That's blunt, but it's honest about what the code shape actually supports today,
  and it's the same "reject, don't silently strip" posture the finding already recommends (§8.4).

So this plan is two tiers, not one mechanism pretending to be generic.

---

## 3. Tier 1 — the pipeline behavior, for patch-safe handlers

**Scope:** every handler already using `!= null` / `.HasValue` per field —
`UpdateAdminCommandHandler`, `UpdateApiKeyCommandHandler`'s five patch-safe fields,
`UpdateEdition`, `UpdateEditionPromotion`, the two Marketplace payout handlers.

**Mechanism:**

1. Add a resource-scoped accessor on top of the existing `ICurrentUser.RestrictedFields`
   (`ICurrentUser.cs:130`) — something like `IRestrictedFieldsResolver.GetForResource(string
   resource) -> IReadOnlySet<string>` — so a behavior or handler can ask "what's restricted for
   *this* resource" without re-deriving the dictionary lookup everywhere.
2. Unify resource derivation first (finding §8.6). Today `RestrictedFieldsAuthorizationFilter`
   reads a `[Resource]` attribute or the controller name; `FieldProjectionMiddleware` parses the
   URL path. Pick the `[Resource]` attribute as canonical — it's explicit, already used by the
   authorization filter, and doesn't break if a route is ever nested or renamed. Add a marker
   (e.g. `IHasResource` on the command, populated by the controller from the same attribute) so
   the pipeline behavior gets the resource without re-parsing anything.
3. `FieldRestrictionEnforcementBehavior<TRequest, TResponse>` runs before the handler. For each
   public property on `TRequest` whose CLR name (or `[JsonPropertyName]`) matches a restricted
   field name for the resolved resource, and whose value is non-null/non-default (i.e. the caller
   is actively sending something for it): reject with 403, naming the resource, never the field's
   value (finding §8.4's wording).
4. Same behavior, same pass, closes the `""`-not-`null` gap `UpdateAdminCommandHandler` has today
   (finding §4a) — an empty string is "non-default" too.

**What this does not fix:** the ~60 unconditional-assign handlers, and full-replace surfaces
(`SaveEntityCustomFieldValuesCommandHandler`'s omission-clears shape, `TenantPlan.Features/Prices`,
`SetEditionPrices`, `UpdateAnswerOptionConditions`). Those need Tier 2's "absent because restricted"
handling (finding §8.3) — preserve the stored value, never clear it, and skip the required-field
check when a stored value already exists — which is a different code path per surface, not
something the generic behavior can do without knowing what "the stored value" is for that specific
field on that specific entity.

**Test shape:** unit tests driving the behavior directly, per handler, with the field granted and
withheld — the same pattern `AuthorizationGates.Tests` already uses for authority refusals. Mutation
test each new guard before calling it real, per the handoff's own repeated lesson (§11): "nine
vacuous or decorative guards have been found this way in this programme."

---

## 4. Tier 2 — the unconditional-assign majority

This is the real work, and it's where the audit (finding §10) earns its keep: every handler is
already classified, so this is a checklist, not a re-investigation.

**Per-handler shape (recommended default):** don't attempt the generic behavior here — add an
explicit guard at the top of `Handle`, right after the entity loads and before any field is
touched:

```csharp
var restricted = _restrictedFields.GetForResource("teams"); // or whatever the resource key is
if (restricted.Count > 0)
    return Error.Forbidden(ErrorCodes.FieldRestricted, _l["entity.fieldRestricted"]);
```

Coarse — it refuses the whole write if *anything* on the resource is restricted, not just the
field actually in play — but it's correct, it's honest about the DTO shape, and it's a one-line
addition per handler rather than a signature change. **This is exactly the kind of design call that
belongs in Section 7, not decided here silently:** the alternative is converting each handler's DTO
to nullable/optional properties (matches Tier 1's precision, but is a real behavior change to ~60
public request contracts, and duplicates the effort P-4/P-5 already spent getting patch semantics
right on `UpdateAdminCommandHandler`).

**Staged rollout, by the audit's own severity read — highest first:**

1. **`ConfigureTenantGatewayCommandHandler`** (Entitlements/Billing) — payment-gateway secrets.
   Ships alone, first, regardless of what else is scoped, given the blast radius if wrong.
2. **`SetEditionPrices`** (Entitlements/Editions) and the other Entitlements FR handlers
   (`TenantPlan.Features/Prices`) — financial full-replace surfaces need the "absent because
   restricted, preserve don't clear" treatment from §8.3, not just the coarse guard.
3. **PartyKernel + Hrms** (14 handlers) — PII (`DateOfBirth`, `IsMinor`, `TaxId`, employment
   records). No sub-collection complexity, straightforward coarse-guard candidates.
4. **OrganizationCore, WorkManagement, FacilityOperations, ResourceSchedulingBooking, Media,
   Compliance, Marketplace, Plugins** (remaining ~35 handlers) — lower individual severity, same
   mechanical treatment.
5. **`Integrations/UpdateApiKeyCommandHandler.IpWhitelist`** — fix this regardless of FLS
   scheduling. It resets toward "allow all" on any update omitting it, which is a live
   access-control bug independent of field restriction. Small, isolated, no reason to wait.
6. **`Core.Application`'s `UpdateMessageTemplateCommandHandler`** — needs its own read first; it
   wasn't in scope for any of today's five audit agents because it doesn't live under a module's
   `Commands/` folder. Confirm its shape before scheduling it into a tier.

**Config-time validation (finding §8.5), do once, not per-handler:** a required field must not be
restrictable. Add the check where restrictions are configured (`SetGroupRestrictionsCommandHandler`
and wherever `RolePermission.RestrictedFieldsJson` is written), checked against each resource's
required-field set. This needs the required-field set to be discoverable per resource — worth
confirming it already exists somewhere (validators, DTO annotations) rather than inventing a new
registry.

---

## 5. Frontend — separate package, not bundled here

Finding §6 and §8.7: restricted fields are stripped from table columns but still render as empty
form controls on create/edit, which is how §4a's `""`-erasure becomes reachable from an ordinary
user clearing a field they can't even see is restricted. Fixing this is a **cross-repo, frontend
-only** change (`generic-crud-view.tsx`'s `createFields`/`editFields`, not just its column filter)
and doesn't block the backend tiers above — the backend fix is the actual security boundary; the
frontend fix is defense in depth and UX honesty. Scope it as its own follow-up once Tier 1 ships,
so there's a real API contract (the 403 shape from §3) for the frontend to react to.

---

## 6. What "done" looks like

Per `CLAUDE.md` §16, this only gets called complete when it's verified, not when it compiles:

- Tier 1 behavior ships with mutation-tested guards on every patch-safe handler it covers.
- Every Tier 2 handler in the staged rollout has its guard, and the guard is proven the same
  way — grant/withhold, reverted-and-confirmed-red per the handoff's §11 verification lesson.
- The two full-replace financial surfaces implement "preserve, don't clear" rather than the
  coarse guard, since a payment/pricing surface refusing outright on any restriction might be the
  wrong tradeoff there — worth a product call, not just an engineering default (see §7).
- Config-time validation rejects a required+restricted combination.
- `IpWhitelist`'s independent bug is fixed and tested regardless of the rest of this plan's pace.
- `scripe build backend` and `scripe test backend` both green; state what the run does and does
  not cover, the same honest way every ledger entry in this programme already does.

---

## 7. Decisions this plan needs before implementation starts

1. **Tier 2 mechanism: coarse per-handler guard, or convert ~60 handlers to patch/optional
   semantics?** The coarse guard ships faster and touches less; the conversion is more correct and
   more consistent with how `UpdateAdminCommandHandler` already works, but is a real behavior
   change to ~60 public request contracts and their callers (including whatever frontend forms
   submit to them today, which mostly assume full-replace).
2. **Reject vs. strip, confirmed for real this time.** The finding recommends reject (§8.4) and
   this plan assumes it throughout, but it's a genuine API behavior change or new failure mode for
   every client of every affected endpoint — confirm before Tier 1 ships, not after.
3. **Financial full-replace surfaces** (`SetEditionPrices`, `TenantPlan.Features/Prices`): does
   "preserve the restricted price row, apply everything else" match what Billing/Entitlements
   actually wants, or is an outright refusal safer there specifically? This is a product-risk call,
   not an engineering one.
4. **Whether to fix `ConfigureTenantGatewayCommandHandler` as a standalone P0 patch immediately**,
   ahead of the rest of this plan, given it writes live payment credentials unconditionally
   regardless of whether FLS is even configured against it today.
