# 🔍 Signup + Lead-CRM Rework — Independent Code Audit

> **Auditor:** Claude (read-only). **Date:** 2026-06-13.
> **Subject:** The uncommitted code changes made by the previous (Antigravity/Gemini) agent session, which implemented large parts of its own `implementation_plan.md`.
> **Mode:** Read-only. No code was modified. Every critical finding below was verified by reading the source directly (file:line cited), not just summarized.

---

## 0. TL;DR — Is it "super perfect"?

**No.** It is a large, mostly-well-structured body of work (~55 files, ~1,870 lines across backend + frontend) with real, correctly-wired pieces — but it is **not done and not safe to ship**. Two findings are security/correctness **blockers**, and — most importantly — **three of your original complaints are still not fixed**.

| Your original complaint | Status after this rework |
|---|---|
| "Compare all features expands but shows NOTHING" | ❌ **Still broken** — table body was never added |
| "Currency should be AUTO (Egypt → EGP)" | ❌ **Not done** — still manual USD/EUR/SAR pills; `$` still hardcoded; EGP unsupported in UI |
| "You ask about the business twice" | ⚠️ **Half-fixed** — ContactSales duplicate removed, but the Discovery↔CategoryStep double-ask still fires when ≥2 categories |
| "Free is a higher tier than Starter" | ✅ Fixed (Free = tier 0, correctly lowest) |
| "Seeder has junk to delete" | ✅ Fixed (`MockCategoryEditionSeeder` deleted cleanly) |
| "4 editions per category incl. contact-sales" | ✅ Mostly — 4 tiers exist & contact-sales now visible in API, but tier **naming is wrong** (see P1-1) |

**Plus two new blockers introduced by the rework:**
- 🔴 **Lead→Tenant conversion creates a permission-less, subscription-less tenant** (backend), and the conversion UI was never built (frontend). The headline CRM feature is non-functional end-to-end.
- 🔴 **Stored HTML/XSS injection** in the new lead notification emails (public, unsanitized input → internal staff inboxes).

**Verdict:** Solid scaffolding, ~60% of the way there, but needs a correction pass before any of it is trustworthy. Detailed findings follow.

---

## 1. What the previous agent actually built

Despite both artifacts being headed *"BRAINSTORMING ONLY — No code changes,"* the agent implemented. Inventory:

### Backend (28 files; 1 deleted, 18 new)
- **Catalog/pricing:** `PublicEditionProvider` filter widened to include contact-sales editions; `EditionSeeder` tier rename; `MockCategoryEditionSeeder` **deleted** + de-registered; `CreateEdition`/`UpdateEdition` handlers gained "free-edition invariant" logic; `IEditionRepository`/`EditionRepository` gained 2 query methods.
- **Lead CRM (new):** `ConvertLeadToTenant`, `AssignLead`, `CreateLead` command dirs; `GetLeadActivity` query; `LeadActivity` entity + repo + config + **3-provider migrations**; `LeadsController` +120 lines (5 new endpoints); `SubmitContactSalesLeadCommandHandler` +195 lines (emails); permissions `leads.convert/create/assign/delete`; menu entry.
- **Cross-module bridge (new):** `ITenantProvisioner` (Core abstraction) + `TenantProvisioner` (Identity impl) so Entitlements can provision an Identity tenant without a project reference.
- **Email infra:** `IEmailSender.ForRole()` + `EmailSenderRole` enum; `SmtpEmailSender`/`DevEmailSender`/`EmailSettings` role-routing.

### Frontend (27 files; 4 new)
- **Signup:** `recommendationEngine.ts` (new), `SignupProgressBar.tsx` (new, replaces numbered stepper), dynamic per-vertical Q3 priorities, PlanCard "Recommended for you" badge, ContactSales cleanup (+phone), locale additions.
- **Lead CRM:** `LeadDetailDrawer.tsx` (new), `CreateLeadDialog.tsx` (new), `LeadsView` overhaul (stats, discovery tags, relative time, source), `PlatformLead` entity split, mappers/models/repo/service additions, locale additions.

---

## 2. 🔴 P0 — Blockers (must fix before this is usable)

### P0-1 — Lead→Tenant conversion produces a broken tenant (no edition, no permissions)
**Files:** `Identity.Infrastructure/Services/TenantProvisioner.cs:33-64`, `Entitlements/.../ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs:101-176`, `Identity.Application/.../CreateTenantCommandHandler.cs:~390` (per cross-check).

`TenantProvisioner.ProvisionAsync` dispatches **only** `CreateTenantCommand`. But in this codebase, `CreateTenantCommandHandler` deliberately does **not** assign the edition — that is a *second* `AssignEditionCommand` dispatch that lives only in `TenantsController.CreateTenant`. The new provisioner bypasses the controller, so:
- No edition is assigned → the `SubscriptionChangedEvent` permission-sync bridge never fires → the new tenant's super-admin role has **zero permissions**. The admin can log in and do nothing.
- `SubscriptionId` / `EditionAssignmentError` returned to the caller are **always null** — the carefully-resolved `encryptedEditionId` (handler lines 78-99) is passed but never acted on. `SkipPayment: true` is inert.

`ConvertedToTenantId` *is* now set (handler line 132) — so the data link works — but the tenant it points to is non-functional.

**Fix:** `TenantProvisioner` must replicate the controller's two-step saga — after `CreateTenantCommand` succeeds, dispatch `AssignEditionCommand` (with `SkipPayment: true`), and surface its `SubscriptionId`/`EditionAssignmentError`.

### P0-2 — Stored HTML / XSS injection in lead emails
**File:** `Entitlements/.../SubmitContactSalesLeadCommandHandler.cs:180-297`.

The public, anonymous contact-sales endpoint stores `Message`, `ContactName`, `CompanyName`, `Phone`, `EditionKey`, and discovery fields after only `.Trim()`. These are then interpolated **raw** into HTML email bodies — e.g. `{messageDisplay}` (= raw `lead.Message`) inside `<p>…</p>` (line 283), `{lead.ContactName}`/`{lead.CompanyName}` in table cells, and `{lead.Email}` inside a `mailto:` href (line 257). A prospect submitting `Message = "<img src=x onerror=…>"` injects arbitrary HTML into the **internal sales-team alert email**. The `CreateLeadCommandHandler` docstring even claims "Sanitize + validate inputs" — but no sanitization exists (no `HtmlEncode`/`WebUtility` anywhere in the Leads tree).

**Fix:** `System.Net.WebUtility.HtmlEncode` every interpolated user value in both email builders; enforce a max length on free-text (`Message` is currently unbounded into the email).

*(Note in the agent's favor: the emails are fire-and-forget with per-send try/catch — line 125, 145-155 — so email failure cannot roll back or break lead submission. That part is correct.)*

### P0-3 — "Compare all features" table is STILL empty (your original complaint)
**File:** `SCRIPE-Frontend/.../PlanPickerStep.tsx:310-351`.

The expander renders the heading, subtitle, and category-picker pills — then closes the `<div>`. **There is no `<table>`, no feature rows, no per-edition columns.** The rework's PlanPickerStep diff was only the 5 lines threading the `recommendedTier` prop; the comparison body was never touched. The data (`comparisonCategories`) is built in the viewmodel and returned, but nothing renders it. This is the exact bug you reported, still present.

### P0-4 — Currency is still manual; `$` still hardcoded; EGP unsupported (your explicit requirement)
**Files:** `PlanPickerStep.tsx:15` (`SUPPORTED_CURRENCIES = ["USD","EUR","SAR"]` + manual pills at :179-210), `PlanCard.tsx:220-224` (literal `` `$${price}` ``).

No auto-detection was added. The backend already returns `PricingContextResponse.recommendedCurrency` (EGP for Egypt) and the wizard VM applies it — but the manual pills let the user override and **EGP is not even in the pill list**, and `PlanCard` never receives the selected currency, so it prints `$` regardless. The currency item of your request was effectively not started.

### P0-5 — Convert-to-Tenant + Assign + Activity timeline UI never built (frontend)
**Files:** `leads/...` (entire module).

The backend exposes `POST /leads/{id}/convert-to-tenant`, `PUT /leads/{id}/assign`, and `GET /leads/{id}/activity` — but the frontend has **no** `convertToTenant`/`assign`/`getActivity` in the viewmodel, repository, service, or `entitlements.endpoints.ts`, and **no Convert button/dialog**. `LeadDetailDrawer` only *displays* `convertedAt` read-only after the fact. The most important admin action — closing a deal by converting a lead — cannot be performed from the UI. `assignedToAdminId` is mapped into the entity but never rendered. Net: the CRM is half-built; the backend's new endpoints are dead code from the UI's perspective.

---

## 3. 🟠 P1 — High (correctness / requirement mismatches)

### P1-1 — Tier naming is wrong: "Business" instead of "Ultra"
**Files:** `EditionSeeder.cs:85,130,175` (tier-2 `DisplayNameEn`).
You confirmed **Free / Pro / Ultra / Enterprise(contact-sales)**. The agent shipped **Free / Pro / Business / Enterprise** — tier-2 is named "Business," not "Ultra." (Tier-3 = "Enterprise" = contact-sales is correct.) The frontend `recommendationEngine` mirrors the wrong set (`free/pro/business/enterprise`). The seeder's header comment + completion log still say the old "Standard/Ultimate" names (now stale/misleading).

### P1-2 — Contact-sales editions misclassified as "free" in edition CRUD
**Files:** `CreateEditionCommandHandler.cs`, `UpdateEditionCommandHandler.cs`, `EditionRepository.cs` (`CountFreeEditionsByCategoryAsync`, `GetMinPaidTierLevelByCategoryAsync`).
Free-detection is `!AllowTrial && !AllowMonthly && !AllowYearly && !AllowLifetime` — which is **also true for contact-sales editions** (all billing toggles off). So if an admin creates/edits a contact-sales edition via the API: (a) the "one free edition per category" rule wrongly counts/blocks it, and (b) its `TierLevel` is silently forced *below* the paid tiers — the opposite of where "Enterprise" belongs, corrupting `OrderBy(TierLevel)` in the picker. Seeder is unaffected (it bypasses these handlers), so it only bites via admin CRUD. **Fix:** add `&& !IsContactSalesOnly` to every free/paid predicate (and prefer the domain's `Edition.IsFree` consistently).

### P1-3 — No negotiated/custom-pricing capability for the Enterprise tier (your explicit ask)
**Scope:** whole Entitlements pricing model.
Contact-sales editions correctly have **no `EditionPrice` rows**, and `priceDisplay:"custom"` only hides a number in the UI. But there is **no mechanism to set or store a negotiated price**: no admin command, no custom-amount field on assignment, no quote/invoice concept. `TenantSubscription` *does* have snapshot fields (`BaseAmount/AdjustmentAmount/TotalAmount/Currency`) and `TenantFeatureOverride` exists for per-tenant entitlements — so the bones are there — but nothing lets sales attach an agreed amount + custom limits when converting/assigning an enterprise deal. This is designed in the continuation brainstorm (companion doc), not yet built.

### P1-4 — i18n single-brace interpolation bug (visible in the new Lead-CRM UI)
**Files:** `leads.en.ts:7,67,78` (and matching `ar`), consumed in `LeadsView`/`LeadDetailDrawer`.
The `t()` engine only substitutes **`{{param}}`** (double braces). The new strings use single braces — `"{count} total"`, `"Page {page} of {total}"`, `"{edition} Edition"` — so they render **literally** with the placeholders showing. (The agent followed a couple of pre-existing buggy single-brace strings in core, but the new ones are nonetheless broken.)

### P1-5 — Convert endpoint is a privilege-escalation surface
**File:** `LeadsController.cs` (convert endpoint gated by `leads.convert` only).
`leads.convert` lets its holder create a real tenant + super-admin — strictly more powerful than `POST /tenants` (which requires `tenants.create`). A user granted only lead permissions can provision tenants. **Fix:** require `tenants.create` *and* `leads.convert`, or document as intentional.

### P1-6 — Conversion saga has no compensation (orphan-tenant risk)
**File:** `ConvertLeadToTenantCommandHandler.cs:106-162`.
Writes span two stores (Identity tenant; Entitlements lead+activity). If the final Entitlements `SaveChangesAsync` (line 162) throws *after* the tenant was created, you get a dangling tenant with the lead never marked converted, and **no rollback**. Also the conversion activity hardcodes `FromStatus = LeadStatus.Qualified` (line 153) even when converting from `New`/`Contacted` — a false audit trail.

---

## 4. 🟡 P2 — Medium / polish

- **Create-Lead dialog edition dropdown is dead:** `LeadsView` passes `availableEditions={[]}`, and the dialog only renders the picker when `length > 0` — so it never appears. The dialog also doesn't collect `businessType/teamSize/primaryPriority` though the backend accepts them.
- **`DELETE /leads/{id}` is fake:** it dispatches `UpdateLeadStatus → Closed` with a `// TODO: dedicated SoftDeleteLeadCommand`. The `leads.delete` permission overpromises; a "deleted" lead still appears in non-`Closed` queries.
- **`AssignedToAdminId` never validated** to be a real admin; activity stores the **encrypted** admin id as a string (unreadable, unjoinable).
- **`ForRole(Sales)` is dead code** — the new email-role feature is never used by the lead flow it was built for; lead emails still send from the default `From:`.
- **Fire-and-forget emails, no outbox** — consistent with existing code, but lost on crash/shutdown, no retry. Not "world-class."
- **Recommendation badge uses substring match** on edition name (`name.includes(recommendedTier)`) — fragile; `"business"` has no fallback, so if no edition name contains it the badge silently never shows.
- **Orphaned dead file:** old `SignupStepper.tsx` left in tree, no longer referenced.
- **`getPrioritiesForBusinessType`** keys on `"erp"/"factory"/"healthcare"/"medical"` — must match backend `PublicCategory` keys exactly or it silently falls back to "general." Unverified against the seed.
- **`GetLeadActivityQuery` is unpaged** — returns the full timeline (fine now, unbounded later).
- **2-query `MinAsync`** in `GetMinPaidTierLevelByCategoryAsync` (could be one round-trip).

---

## 5. ✅ What's genuinely good (credit where due)

- **`PublicEditionProvider` filter change is correct AND safe.** Both query paths updated consistently; verified end-to-end that contact-sales editions can be *displayed* but **never purchased** via self-service — `checkoutMode`/`priceDisplay` force the lead path, and `AssignEditionSelfServiceCommandHandler` rejects them twice (validation + `!IsSelfServiceEnabled`). Category "from price" correctly skips them.
- **Clean Architecture boundary respected** for the cross-module bridge: `ITenantProvisioner` in Core, impl in Identity.Infrastructure, consumed in Entitlements via DI — no Entitlements→Identity project reference. Matches the existing `IOverflowResourceDeactivator` precedent.
- **DI / migrations / permissions / DbContext wiring is complete** for the new entities — `LeadActivities` DbSet + config applied, repo registered, `ITenantProvisioner` registered, all 4 new permissions seeded, 3-provider migrations present + snapshots updated, menu entry added.
- **`MockCategoryEditionSeeder` removed cleanly** — file deleted, registration removed, no dangling refs, no coverage lost.
- **`recommendationEngine` is genuinely wired end-to-end** (Discovery → wizardData → PlanCard badge), and **`SignupProgressBar` actually renders** with the old stepper removed.
- **ContactSales dedup fix is real:** duplicate company-size radio removed in favor of `wizardData.teamSize`, phone field added, company pre-filled, `phone` threaded through the payload.
- **Lead create + status-update paths are correctly wired** (view → VM → repo → service → endpoint) and DTO-aligned.

---

## 6. Build / verification status

⚠️ **Builds were NOT run** (audit was strictly read-only and I did not want to generate artifacts). Before trusting compilation, run:
```
scripe build backend     # P1-2 logic + new commands/migrations
scripe build frontend     # entity split, new components, prop threading
scripe validate-locales   # would catch the P1-4 brace issue + parity
```
Given P1-4 (literal braces) and the substring/dead-code findings, expect the code to *compile* but *misbehave* at runtime in the noted places.

---

## 7. Prioritized fix list (supersedes the agent's `implementation_plan.md` "done" claims)

| # | Severity | Fix |
|---|---|---|
| 1 | 🔴 P0 | `TenantProvisioner`: assign the edition after tenant create (saga), or conversion yields a dead tenant |
| 2 | 🔴 P0 | `HtmlEncode` + length-cap all user input in lead email builders |
| 3 | 🔴 P0 | Render the comparison-table body in `PlanPickerStep` (your original complaint) |
| 4 | 🔴 P0 | Currency: auto-detect (country-locked), thread currency into `PlanCard`, kill the `$` hardcode, support EGP — see continuation brainstorm |
| 5 | 🔴 P0 | Build the Convert/Assign/Activity **frontend** (button → dialog → mutation → endpoint) |
| 6 | 🟠 P1 | Rename tier-2 "Business" → **"Ultra"** (seeder + engine + comments) |
| 7 | 🟠 P1 | Exclude `IsContactSalesOnly` from free/paid detection in edition CRUD + repo |
| 8 | 🟠 P1 | Design + build negotiated pricing for Enterprise (continuation brainstorm §3) |
| 9 | 🟠 P1 | Fix `{ }` → `{{ }}` in new locale strings |
| 10 | 🟠 P1 | Require `tenants.create` on convert; add compensation + fix hardcoded `FromStatus` |
| 11 | 🟡 P2 | Wire create-dialog editions, real soft-delete, admin validation, `ForRole(Sales)`, badge match, delete dead `SignupStepper.tsx` |

> Companion document: **`docs/signup-rework-CONTINUATION-BRAINSTORM-2026-06-13.md`** — design decisions for currency (auto/country-locked), Enterprise negotiated pricing + data model, the dynamic recommendation engine, and the corrected end-to-end flow, with "what the greatest platforms do" research.
