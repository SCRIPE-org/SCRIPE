# 🧠 Signup — Smart-Onboarding Intelligence + Localization Deep Dive

> **Auditor:** Claude (Opus 4.8). **Date:** 2026-06-13. **Mode:** read-only; every finding verified by reading the live working tree (file:line) — NOT by trusting any sub-agent summary (one sub-agent's "missing keys" list was wrong on 7 of 13 items; all claims below were personally re-verified against source).
> **Triggered by:** user-reported live bugs in the running app (screenshots): a raw locale key `signup.discovery.q3MaxReached` rendering, a dead "Business" tier name in the recommendation hint, the vertical question being asked **twice**, and "no recommendation / nothing changed."
> **Companion to:** `signup-VERIFICATION-AUDIT-2026-06-13.md` (the V1–V8 backend/correctness audit). This doc adds the **onboarding-intelligence + i18n** findings (I1–I9).

---

## 0. Direct answers to the three questions

**Q1 — "Deep review all auth localizations; any missing?"**
Yes, real gaps — but fewer/different than first reported. EN↔AR files are *structurally* close; the real problem is **keys referenced in code that don't exist in the dictionary**, plus a **code↔locale key mismatch on the recommendation hint**, plus **uncommitted locale fixes that were never rebuilt into the running app** (which is exactly why the screenshot shows a raw key). Details in §2.

**Q2 — "Is this step hardcoded? Does it depend on Q1/Q2? Is Q2 hardcoded? Is the intelligence perfect?"**
- **Q1 (vertical):** ✅ data-driven — options come from the backend category catalog.
- **Q2 (team size):** ⚠️ **hardcoded** — a static `TEAM_SIZES` array (solo/2-10/11-50/51-200/200+). Labels are locale keys, but the buckets are fixed in code. (Acceptable as a taxonomy, but it *is* hardcoded.)
- **Q3 (priorities):** ⚠️ **depends on Q1, but from hardcoded lists.** `getPrioritiesForBusinessType(Q1)` picks one of three **hardcoded** arrays (GENERAL/ERP/HEALTHCARE) by string-matching the vertical key. So Q3 *does* react to Q1 — but the option sets are client-side constants, not derived from the backend feature catalog, and the matching is fragile (`erp`/`factory`/`manufacturing`/`healthcare`/`medical` → else GENERAL).
- **The "we'll highlight our X plan" hint:** ❌ **fake, hardcoded, and broken** — see I2.
- **Is the intelligence perfect?** **No.** The *backend* scorer is genuinely real (uses Q1+Q2+Q3). But the *frontend* throws away most of it: the hint is fake, the `reasons[]` are discarded, and the double-ask makes the whole flow feel broken.

**Q3 — "Why ask the vertical again after the 3 questions, and why does nothing change?"**
Confirmed root cause in code — see **I1** (double-ask) and **I3** (discarded reasons). The vertical is genuinely asked twice and the recommendation's "why" is never shown.

---

## 1. 🔴 Intelligence-system findings

### I1 — 🔴 P0 — The vertical question is asked TWICE (the double-ask is NOT fixed)
**Files:** `useSignupWizardState.ts:122`, `SignupView.tsx:242-258`, `CategoryStep.tsx` (still present & wired), `DiscoveryStep.tsx:212` (Q1 = "What kind of business are you?").

Flow today:
1. Discovery **Q1** asks *"What kind of business are you?"* and renders the backend verticals (`DiscoveryQ1Business`) → sets `businessType` and `categoryKey`.
2. On completion: `setStep(answers.categoryCount <= 1 ? "plan" : "category")`. There are **3** categories, so `categoryCount = 3 > 1` → it **always** routes to the standalone `category` step.
3. `CategoryStep` then asks *"What type of organization are you?"* — **the same vertical question, again** (the user's screenshot 2).

This directly violates locked decision **D1** ("ask business type once; delete CategoryStep"). The fix was specced (MASTER-PLAN §2.1) but **never implemented**. This is the single most damaging UX defect in the flow.

**Fix:** in `setDiscovery`, always `setStep("plan")`; pass the Q1 `businessType` as the plan picker's `initialCategory` (already supported via `initialCategory`/`vm.selectedCategory`). Retire `CategoryStep.tsx` + the `category` case in `goBack`/`SignupView`. If Q1 was skipped (`businessType === null`), the plan picker's own "All / per-industry" tabs cover filtering — no separate step needed.

### I2 — 🟠 P1 — The recommendation HINT is fake, hardcoded, and key-mismatched
**File:** `DiscoveryStep.tsx:111-126`.

```ts
const sizeLabels = {
  solo: t("signup.discovery.hint.starter") || "Starter",
  "2-10": t("signup.discovery.hint.team") || "Team",
  "11-50": t("signup.discovery.hint.business") || "Business",   // ← "Business" isn't a real tier
  "51-200": t("signup.discovery.hint.professional") || "Professional",
  "200+": t("signup.discovery.hint.enterprise") || "Enterprise",
};
const plan = sizeLabels[teamSize ?? ""] ?? (... "Business");
return t("signup.discovery.hint.message", { plan }) || `... highlight our ${plan} plan ...`;
```

Three problems:
1. **It only reads Q2 (team size).** It ignores Q1 (vertical) and Q3 (priorities) entirely, and never calls the real backend scorer. So the "we'll highlight our X plan" promise is cosmetic and disconnected from the actual recommendation shown later.
2. **Dead tier names.** "Starter / Team / Business / Professional" are not real tiers (tiers are Free/Pro/Ultra/Enterprise). The user saw **"Business"**, which doesn't exist.
3. **Code↔locale key mismatch (live bug).** The code calls `hint.starter / hint.team / hint.business / hint.professional`. The current locale `hint` object only has `free / pro / ultra / enterprise / message` (an uncommitted edit *removed* `hint.business`). Because `t()` returns the key string on a miss (see I7), the hint now renders raw keys like `signup.discovery.hint.starter` as the plan name for most team sizes.

**Fix:** delete this fake hint, OR drive it from the *real* recommendation (`wizardData.recommendedTier` → tier display name) and align the keys. Simplest correct behavior: show the hint only after the real scorer returns, using the recommended edition's display name.

### I3 — 🟠 P1 — The recommendation `reasons[]` are computed then thrown away
**Files:** backend `SelfServiceSignupController.cs:815-849` (builds a translatable `Reasons[]`), frontend `DiscoveryStep.tsx:168-180` (consumes the call but keeps **only** `recommendedTier`; `reasons` is dropped). The `recommendation.reason.*` locale keys **do not exist** in the frontend dictionary either.

Net: the entire point of an "honest recommended badge" (design §4.4) — telling the user *why* a plan fits — is never rendered. The badge (if shown) is a bare "Recommended" with no reasoning. This is a big part of why the system "feels like nothing real."

**Fix:** thread `reasons[]` through `setDiscovery` → `wizardData` → `PlanPickerStep`/`PlanCard`; add the `recommendation.reason.*` keys to `signup.en.ts`/`signup.ar.ts`; render them under the recommended card.

### I4 — 🟡 P2 — Q3 priority options are hardcoded client-side, not catalog-derived
**File:** `discoveryConstants.ts:65-114`. Three fixed arrays (GENERAL/ERP/HEALTHCARE) selected by string-matching the vertical key. If a backend `PublicCategory` key isn't one of `erp/factory/manufacturing/healthcare/medical`, Q3 silently falls back to GENERAL. Priorities are also disconnected from the actual `EditionFeature` catalog the scorer matches against, so a user can pick a priority that no edition's features mention → it scores 0 with no feedback.

### I5 — 🟡 P2 — Backend `recommendedTier` is a fragile string dance (the V2 landmine, live)
**File:** `SelfServiceSignupController.cs:806-813` returns `"free"|"standard"|"enterprise"|"ultimate"` (mapped from `Tier` 0-3). `DiscoveryStep.tsx:174-180` then re-maps `standard→pro, enterprise→ultra, ultimate→enterprise`. It currently lines up, but it's two hand-maintained string maps mirroring the historical `Name`-key confusion (V2). Any rename desyncs the recommendation silently (`tierMap[x] ?? localTier`). Prefer returning the numeric `tierLevel` and badging by integer end-to-end.

### I6 — note — the backend scorer itself is sound (credit)
`SelfServiceSignupController.GetRecommendation` is a real weighted scorer: tier gravity by team size, priority-keyword matching against feature text + badge, vertical-match bonus, contact-sales excluded. The architecture is correct; the problems above are all in **presentation/wiring**, not the scoring.

---

## 2. 🔴 Localization findings (verified against current source)

### I7 — foundational — `t()` returns the key on a miss, so every `|| "fallback"` is dead code
**File:** `core/providers/i18n-provider.tsx` (missing-key path returns `key`). Consequence: a missing key renders its raw dotted path to the user (exactly the screenshot), and the pervasive `t("x") || "English fallback"` pattern **never** activates. Either add every key, or change the miss path to return `""` (broader behavioral change — adding keys is safer).

### I8 — 🟠 P1 — Keys referenced in code but MISSING from the current dictionary
Personally verified absent in `signup.en.ts` (and therefore rendered raw / breaking a11y labels):

| Missing key | Used at |
|---|---|
| `signup.common.loading` | spinner sr-only label — `AccountStep.tsx:246`, `WorkspaceStep.tsx:283`, `VerificationStep.tsx:113`, `ReviewStep.tsx:306`, `ContactSalesStep.tsx:383` (×5) |
| `signup.plan.included` | `FeatureComparisonTable.tsx:73` |
| `signup.plan.notIncluded` | `FeatureComparisonTable.tsx:82` |
| `signup.plan.categoryFilterLabel` | `PlanPickerStep.tsx:133` |
| `signup.plan.billingCycleLabel` | `PlanPickerStep.tsx:173` |
| `signup.discovery.hint.starter` / `.team` / `.professional` | `DiscoveryStep.tsx:115-118` (see I2; `.business` was *removed*) |
| `recommendation.reason.*` (whole family) | needed for I3 |

> ⚠️ Correction to an earlier sub-agent claim: `signup.discovery.q3MaxReached`, `q3Count`, `q3GroupLabel`, `selected`, `limitReached`, `q3ConfirmLabel`, `skipToPlansLabel`, `common.backLabel` **DO exist** — but only as **uncommitted working-tree edits** (see I9). They are NOT the missing keys; they are the *reason the screenshot looks stale*.

### I9 — 🟠 P1 — The locale fixes are uncommitted AND not rebuilt → the running app is stale
`git diff HEAD` shows `signup.en.ts` (+88) and `signup.ar.ts` (+91) with **uncommitted** additions (`q3MaxReached`, `q3Count`, the rewritten `hint` block, etc.) from a prior session (file mtime 12:14). The user's screenshots show the **committed/old** behavior because (a) the changes aren't committed and (b) the dev server wasn't restarted/rebuilt. So `signup.discovery.q3MaxReached` renders raw and the hint still says "Business" in the running app even though source has partially moved on. **Action:** finish the locale fix (I8), commit, and rebuild/restart the frontend before re-testing. Also re-verify EN↔AR parity after (the diff line counts differ: +88 vs +91).

### I10 — 🟡 P2 — EN↔AR parity should be re-confirmed post-fix
Files are close but the asymmetric diff (+88/+91) plus the manual key additions mean parity must be re-checked once I8/I9 land. (No specific orphan key confirmed yet; flagged for the fix pass, not asserted as a bug.)

---

## 3. Consolidated issue register (this deep dive)

| ID | Sev | Area | Issue | Fix locus |
|----|-----|------|-------|-----------|
| I1 | 🔴 P0 | Flow | Vertical asked twice (Discovery Q1 + CategoryStep) | `useSignupWizardState.ts:122`, retire `CategoryStep` |
| I2 | 🟠 P1 | Intelligence | Fake hint: only Q2, dead tier names, key mismatch | `DiscoveryStep.tsx:111-126` + locale |
| I3 | 🟠 P1 | Intelligence | `reasons[]` discarded; reason keys absent | `DiscoveryStep.tsx`, `PlanCard`, locale |
| I4 | 🟡 P2 | Intelligence | Q3 priorities hardcoded, fragile vertical match | `discoveryConstants.ts:108-114` |
| I5 | 🟡 P2 | Intelligence | Tier returned as fragile string maps (V2 landmine) | controller + `DiscoveryStep` tierMap |
| I7 | — | i18n infra | `t()` miss returns key → dead fallbacks | `i18n-provider.tsx` |
| I8 | 🟠 P1 | i18n | ~9 keys used in code but missing from dict | `signup.en.ts` / `signup.ar.ts` |
| I9 | 🟠 P1 | i18n/build | Locale fixes uncommitted + app not rebuilt (stale screenshot) | commit + rebuild |
| I10 | 🟡 P2 | i18n | Re-confirm EN↔AR parity after fixes | both locale files |

**Still-open items carried from `signup-VERIFICATION-AUDIT` (unchanged):** V2 tier `Name` keys (documented, not reseeded), V7 `IBillingProvider` port + online Enterprise rails (deferred by design), fake soft-delete (`DELETE→Closed`), dead `ForRole(Sales)`, `AssignedToAdminId` not validated, orphan `SignupStepper.tsx`.

**Verified-fixed (unchanged):** V1 XSS, V3 dual-gate convert, V4 saga compensation, V5 Q3 max-3 cap, V6 backend reasons[] (built — but discarded on the FE per I3), V8 EGP seeded.

---

## 4. Recommended fix order (one-pass plan)
1. **I1** — kill the double-ask (route Discovery→Plan, retire CategoryStep). *Biggest UX win.*
2. **I8 + I9** — add the missing keys (both languages), fix the `hint.*` key set, commit, rebuild. *Kills the raw-key + "Business" render.*
3. **I2 + I3** — make the hint real (or remove it) and render `reasons[]` under the recommended card (add `recommendation.reason.*` keys). *Makes the intelligence visible.*
4. **I5** — badge by numeric `tierLevel` end-to-end (remove the string maps).
5. **I4 / I10** — catalog-derive Q3 (or document the taxonomy) and re-verify parity.

> None of these are security blockers; all are correctness/UX. After (1)-(3) the smart-onboarding will actually *feel* smart: ask once, show a real recommendation with reasons, no raw keys, no phantom "Business" tier.
