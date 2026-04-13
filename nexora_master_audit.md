# 🏗️ NEXORA Master Audit — Unified Remediation Plan

> **Consolidation of ALL Previous Audits:** This document merges every finding from 8+ audit sessions into a single, de-duplicated, prioritized execution roadmap.
> 
> **Date:** 2026-04-13 | **Total Findings:** 54 unique | **Files Affected:** ~45+
> 
> **Database Targets:** SQL Server ✅ | PostgreSQL ✅ | Oracle ✅

---

## Source Documents Merged

| # | Document | Findings | Key Focus |
|---|---|---|---|
| 1 | [deep_bug_hunt_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/deep_bug_hunt_audit.md) | 14 | Line-by-line billing code review |
| 2 | [comprehensive_billing_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/comprehensive_billing_audit.md) | 23 | Multi-agent deep audit (superset of #1) |
| 3 | [audit_fix_plan.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/audit_fix_plan.md) | 23 | Detailed fix instructions for #2 |
| 4 | [final_production_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/final_production_audit.md) | 8 | E2E production readiness + Stripe CLI verification |
| 5 | [subscription_access_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/subscription_access_audit.md) | 11 | Access control pipeline gaps (GAP-A through GAP-K) |
| 6 | [subscription_flow_gaps.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/subscription_flow_gaps.md) | 4 | SSO/SAML/Refresh token flow gaps |
| 7 | [subscriptions_page_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/subscriptions_page_audit.md) | 7 | Orphaned page + locale + UX issues |
| 8 | [billing_flow_final_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/billing_flow_final_audit.md) | 1 | Skip Payment standalone assign gap |
| 9 | [edition_feature_tenant_audit.md](file:///C:/Users/User/.gemini/antigravity/brain/edf55baf-4606-4fcd-8069-6f53bd5e68d5/edition_feature_tenant_audit.md) | 12 | Edition/Feature/Tenant deep dive |

---

## Severity Distribution (54 Unique Findings)

```mermaid
pie title Finding Severity Distribution
    "🔴 Critical (7)" : 7
    "🟠 High (11)" : 11
    "🟡 Medium (20)" : 20
    "🟢 Low (13)" : 13
    "📋 Architecture (3)" : 3
```

| Severity | Count | Deploy Blocker? |
|---|---|---|
| 🔴 **Critical** | 7 | YES — Fix before ANY real payments |
| 🟠 **High** | 11 | YES — Fix before production traffic |
| 🟡 **Medium** | 20 | No — Fix in sprint cycle |
| 🟢 **Low** | 13 | No — Fix opportunistically |
| 📋 **Architecture** | 3 | No — Backlog improvements |

---

## Phase 1: 🔴 CRITICAL — Deploy Blockers (7 findings)

> [!CAUTION]
> **These MUST be fixed before accepting any real payments or enabling SSO/SAML login.** Failure to fix these means revenue loss, privilege escalation, or complete security bypass.

---

### C-01: Lifetime Checkout Crashes Stripe API
**Source:** BUG-01 (deep_bug_hunt, comprehensive_billing, audit_fix_plan)
**Severity:** 🔴 CRITICAL | **Effort:** Medium (~2 hours)

**Files:**
- [StripePaymentGateway.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Payment/StripePaymentGateway.cs#L45-L87) — Lines 47, 67-70
- [CreateCheckoutSessionCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateCheckoutSessionCommandHandler.cs#L112-L117) — Lines 112-117
- [PaymentModels.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Core/Core.Application/Abstractions/Payment/PaymentModels.cs) — Add `IsLifetime` property

**Root Cause:** `CreateCheckoutSessionAsync` hardcodes `Mode = "subscription"` and always sets `Recurring`. Lifetime editions fall to `_ => "month"` fallback. Stripe rejects subscription-mode for one-time payments → 500 error.

**Fix:**
1. Add `bool IsLifetime` to `CheckoutRequest` in `PaymentModels.cs`
2. In `StripePaymentGateway.cs`: branch `Mode = request.IsLifetime ? "payment" : "subscription"` and set `Recurring = request.IsLifetime ? null : new { Interval = ... }`
3. In `CreateCheckoutSessionCommandHandler.cs`: detect `billingCycle == BillingCycle.Lifetime`, set `IsLifetime = true`

**Cross-DB Impact:** None — pure Stripe API logic.

---

### C-02: ChangeEdition Bypasses PendingPayment — Privilege Escalation
**Source:** BUG-02 (deep_bug_hunt, comprehensive_billing, audit_fix_plan)
**Severity:** 🔴 CRITICAL | **Effort:** Small (~1 hour)

**Files:**
- [SubscriptionCommandHandlers.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SubscriptionCommandHandlers.cs#L852-L936) — Lines 858-861, 913-936

**Root Cause:** `ChangeEditionCommandHandler` always sets `Status = Active` for non-trials (line 861), then immediately publishes `SubscriptionChangedEvent` granting full permissions. The `AssignEditionCommandHandler` correctly gates with `PendingPayment` when `pricing.TotalAmount > 0`.

**Fix:**
1. Add `SkipPayment` to `ChangeEditionCommand` record
2. Apply same gating: `Status = (newPricing.TotalAmount > 0 && !request.SkipPayment) ? PendingPayment : Active`
3. Only publish `SubscriptionChangedEvent` if status is `Active` or `Trialing`

**Cross-DB Impact:** None — pure C# logic.

---

### C-03: Zero-Decimal Currency Overcharge (100x)
**Source:** BUG-03 (deep_bug_hunt, comprehensive_billing, audit_fix_plan, final_production_audit F-1)
**Severity:** 🔴 CRITICAL | **Effort:** Small (~1 hour)

**Files:**
- [CreateCheckoutSessionCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateCheckoutSessionCommandHandler.cs#L110) — Line 110
- [CreatePaymentLinkCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreatePaymentLinkCommandHandler.cs#L112) — Line 112
- **[NEW]** `Core/Core.Application/Helpers/CurrencyHelper.cs`

**Root Cause:** Both handlers blindly `* 100` for ALL currencies. JPY, KRW, VND etc. are zero-decimal — ¥1000 becomes ¥100,000.

**Fix:**
1. Create `CurrencyHelper.ToSmallestUnit(decimal amount, string currencyCode)` with `HashSet<string>` of 16 zero-decimal currencies
2. Replace `(long)(amount * 100)` with `CurrencyHelper.ToSmallestUnit(amount, currency)` in both handlers

**Cross-DB Impact:** None — pure C# logic.

---

### C-04: SSO/OIDC Login Bypasses Payment Wall Entirely
**Source:** GAP-1 (subscription_flow_gaps)
**Severity:** 🔴 CRITICAL | **Effort:** Medium (~2 hours)

**Files:**
- [OidcClientController.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Host/API/Controllers/Auth/OidcClientController.cs#L306-L316) — Lines 306-316
- [SsoCallbackView.tsx](file:///e:/Projects/NEXORA/NEXORA-Frontend/src/modules/auth/signin/src/presentation/views/SsoCallbackView.tsx#L73-L78) — Lines 73-78

**Root Cause:** Backend SSO callback returns `accessToken`, `refreshToken`, `expiresAt` but **no subscription fields**. Frontend never calls `setSubscriptionInfo()`. SSO users bypass `PaymentWallDialog` and `GracePeriodBanner` entirely.

**Fix:**
- **Backend:** Inject `ISubscriptionStatusProvider` into `OidcClientController`, query status for `admin.TenantId`, include `subscriptionStatus`, `gracePhase`, `editionName` in callback response
- **Frontend:** After SSO login, read subscription fields from response and call `setSubscriptionInfo()`

**Cross-DB Impact:** None — subscription status query uses existing repository methods.

---

### C-05: SAML Login Bypasses Payment Wall Entirely
**Source:** GAP-2 (subscription_flow_gaps)
**Severity:** 🔴 CRITICAL | **Effort:** Medium (~2 hours)

**Files:**
- SAML backend controller (SamlServerController)
- [SamlAcsCallbackView.tsx](file:///e:/Projects/NEXORA/NEXORA-Frontend/src/modules/auth/signin/src/presentation/views/SamlAcsCallbackView.tsx#L135) — Line 135

**Root Cause:** Identical to C-04. SAML callback omits subscription fields. SAML users bypass payment wall.

**Fix:** Same approach as C-04: enrich SAML callback response with subscription fields, frontend calls `setSubscriptionInfo()`.

**Cross-DB Impact:** None.

---

### C-06: AssignEdition Fires SubscriptionChangedEvent BEFORE Payment
**Source:** GAP-A (subscription_access_audit)
**Severity:** 🔴 CRITICAL | **Effort:** Small (~30 min)

**Files:**
- [SubscriptionCommandHandlers.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/SubscriptionCommandHandlers.cs#L479-L492) — Lines 479-492

**Root Cause:** When admin assigns a paid edition, subscription is created with `PendingPayment` BUT `SubscriptionChangedEvent` fires immediately → Identity syncs ALL edition permissions → tenant has full access without paying.

**Fix:** Only publish `SubscriptionChangedEvent` when status is `Active` or `Trialing`. For `PendingPayment`, skip the event entirely.

> [!NOTE]
> This is related to but distinct from C-02. C-02 is about `ChangeEdition`, C-06 is about `AssignEdition`. Both need the same gating pattern.

**Cross-DB Impact:** None.

---

### C-07: Webhook Does NOT Fire SubscriptionChangedEvent After Payment
**Source:** GAP-B (subscription_access_audit)
**Severity:** 🔴 CRITICAL | **Effort:** Small (~30 min)

**Files:**
- [ProcessStripeWebhookCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhookCommandHandler.cs#L138-L145) — Lines 138-145

**Root Cause:** When `checkout.session.completed` arrives, handler flips `PendingPayment → Active` but **never publishes `SubscriptionChangedEvent`**. If C-06 is fixed (no permissions on PendingPayment), payment won't trigger permission granting either. **Both C-06 and C-07 must be fixed together.**

**Fix:** After activating subscription in webhook `HandleCheckoutCompleted`, publish `SubscriptionChangedEvent` to trigger permission sync.

**Cross-DB Impact:** None.

---

## Phase 2: 🟠 HIGH — Fix Before Production Traffic (11 findings)

> [!WARNING]
> These cause data corruption, silent failures, or cross-database deployment blockers. Fix before scaling.

---

### H-01: `HasFilter` Uses SQL Server-Only Bracket Syntax — Blocks PostgreSQL/Oracle
**Source:** FIND-E01 (edition_feature_tenant_audit)
**Severity:** 🟠 HIGH | **Effort:** Medium (~3 hours)

**Files:**
- [EntityConfigurations.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Configurations/EntityConfigurations.cs#L176-L178) — Lines 176-178, 306, 342

**Root Cause:** Three entity configurations use SQL Server bracket syntax in `HasFilter`:
```csharp
.HasFilter("[IsDeleted] = 0");                                  // L178
.HasFilter("[IsDeleted] = 0");                                  // L306
.HasFilter("[PromoCode] IS NOT NULL AND [IsDeleted] = 0");      // L342
```
- **PostgreSQL:** `[...]` interpreted as array operation → migration fails
- **Oracle:** `[...]` is syntactically invalid

**Impact:** **BLOCKS** PostgreSQL and Oracle deployments. Existing migrations in `Migrations/PostgreSql/` and `Migrations/Oracle/` folders already contain broken SQL.

**Fix:** Remove brackets — use unquoted column names: `HasFilter("\"IsDeleted\" = 0")` for PostgreSQL or use EF Core's provider-agnostic approach. Best: use a conditional `HasFilter` per provider in a base configuration class, or use `HasQueryFilter(e => !e.IsDeleted)` (global query filter) instead of index filter.

**Cross-DB Impact:** 🔴 **Primary cross-database blocker.**

---

### H-02: `CancelStripeSubscription` Uses AsNoTracking — Silent Data Corruption
**Source:** BUG-16 (comprehensive_billing, audit_fix_plan)
**Severity:** 🟠 HIGH | **Effort:** Small (~30 min)

**Files:**
- [CancelStripeSubscriptionCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CancelStripeSubscriptionCommandHandler.cs#L50-L81) — Lines 50-51, 78-80

**Root Cause:** `GetAllForTenantAsync` returns `AsNoTracking` entities. Handler mutates Status → `SaveChangesAsync` is a **silent no-op**. Stripe cancels, but local DB stays Active.

**Fix:** Re-fetch with `_subscriptionRepo.GetByIdAsync(subscription.Id, ct)` before mutation.

**Cross-DB Impact:** None.

---

### H-03: `HandleSubscriptionDeleted` Uses AsNoTracking — Silent Data Corruption
**Source:** BUG-17 (comprehensive_billing, audit_fix_plan)
**Severity:** 🟠 HIGH | **Effort:** Small (~30 min)

**Files:**
- [ProcessStripeWebhookCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhookCommandHandler.cs#L304-L310) — Lines 304, 308-310

**Root Cause:** Same as H-02. `GetByStripeSubscriptionIdAsync` uses AsNoTracking. Mutation is silent no-op.

**Fix:** Re-fetch with `_subscriptionRepo.GetByIdAsync(subLookup.Id, ct)` before mutation.

**Cross-DB Impact:** None.

---

### H-04: Invoice Sequence Race Condition — Duplicate Invoice Numbers
**Source:** BUG-04 (deep_bug_hunt, comprehensive_billing, final_production_audit F-8)
**Severity:** 🟠 HIGH | **Effort:** Medium (~2 hours)

**Files:**
- [InvoiceRepository.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Repositories/InvoiceRepository.cs#L77-L82) — Lines 77-82

**Root Cause:** `COUNT + 1` is not atomic. Two concurrent webhooks read same count → duplicate invoice numbers.

**Fix:** Replace with `MAX(SequenceNumber) + 1`. Add `SequenceNumber` column to Invoice entity. Alternative: use database sequence.

**Cross-DB Impact:**
- **SQL Server:** `CREATE SEQUENCE InvoiceSequence; SELECT NEXT VALUE FOR InvoiceSequence;`
- **PostgreSQL:** `CREATE SEQUENCE invoice_sequence; SELECT nextval('invoice_sequence');`
- **Oracle:** `CREATE SEQUENCE INVOICE_SEQUENCE; SELECT INVOICE_SEQUENCE.NEXTVAL FROM DUAL;`
- **Best approach:** Use `MAX + 1` with `SequenceNumber` int column — works identically on all 3 providers.

---

### H-05: `HandlePaymentFailed` Has No Idempotency Guard
**Source:** BUG-05 (deep_bug_hunt, comprehensive_billing, final_production_audit F-2)
**Severity:** 🟠 HIGH | **Effort:** Small (~30 min)

**Files:**
- [ProcessStripeWebhookCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhookCommandHandler.cs#L247-L291) — Lines 247-291

**Root Cause:** Unlike `HandleCheckoutCompleted` and `HandleInvoicePaid`, this handler has NO dedup check. Stripe retries → duplicate Invoice + Transaction records.

**Fix:** Add `GetByGatewayTransactionIdAsync(verification.EventId)` check at top of handler.

**Cross-DB Impact:** None.

---

### H-06: Payment Link Gateway Crashes for Lifetime — Same Pattern as C-01
**Source:** BUG-15 (comprehensive_billing, audit_fix_plan)
**Severity:** 🟠 HIGH | **Effort:** Medium (~1 hour)

**Files:**
- [StripePaymentGateway.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Payment/StripePaymentGateway.cs#L145-L157) — Lines 149-152
- [CreatePaymentLinkCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreatePaymentLinkCommandHandler.cs#L98-L105) — Lines 98-105

**Root Cause:** `CreatePaymentLinkAsync` hardcodes `Recurring`. Lifetime maps to `"one_time"` which is NOT a valid Stripe interval. Stripe rejects → 400.

**Fix:** When `billingInterval == "one_time"`, omit `Recurring` and create a one-time price. Add `IsOneTime` bool to `PaymentLinkRequest`.

**Cross-DB Impact:** None.

---

### H-07: Webhook Does NOT Revoke Permissions on Cancellation/Failure
**Source:** GAP-C (subscription_access_audit)
**Severity:** 🟠 HIGH | **Effort:** Small (~1 hour)

**Files:**
- [ProcessStripeWebhookCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhookCommandHandler.cs) — HandleSubscriptionDeleted (L253-274), HandlePaymentFailed (L210-248)

**Root Cause:** When Stripe cancels a subscription or payment fails, the handler updates subscription status but **never re-syncs permissions**. Tenant keeps ALL permissions.

**Fix:** On cancellation → publish `SubscriptionChangedEvent` with empty features → revoke all. On payment failure → fire event → start grace period tracking.

**Cross-DB Impact:** None.

---

### H-08: Login Handler Has No Subscription Status Awareness
**Source:** GAP-D (subscription_access_audit)
**Severity:** 🟠 HIGH | **Effort:** Medium (~2 hours)

**Files:**
- [AdminLoginCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminLoginCommandHandler.cs)

**Root Cause:** Login checks `IsSuspended`, `IsActive`, `LockoutEnd` but never checks tenant's subscription status. A tenant with `Canceled`/`Expired`/`PendingPayment` subscription logs in with full permissions.

**Fix:** Inject `ISubscriptionStatusProvider`, query status after auth, include `subscriptionStatus`, `gracePhase`, `gracePeriodEndsAt` in login response.

**Cross-DB Impact:** None.

---

### H-09: `SubscriptionChangedEventHandler` Syncs Permissions Regardless of Status
**Source:** GAP-G (subscription_access_audit)
**Severity:** 🟠 HIGH | **Effort:** Small (~30 min)

**Files:**
- [SubscriptionChangedEventHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Events/SubscriptionChangedEventHandler.cs)

**Root Cause:** Handler receives event and syncs permissions without checking subscription status. If status is `PendingPayment`/`Canceled`/`Expired`, it should revoke instead of grant.

**Fix:** Check `event.SubscriptionStatus`: if revocation-worthy, revoke permissions; if `Active`/`Trialing`, grant.

**Cross-DB Impact:** None.

---

### H-10: Token Refresh Returns Stale Subscription State
**Source:** GAP-3 (subscription_flow_gaps)
**Severity:** 🟠 HIGH | **Effort:** Medium (~1.5 hours)

**Files:**
- [RefreshTokenCommandHandler.cs](file:///e:/Projects/NEXORA/NEXORA-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RefreshTokenCommandHandler.cs#L150-L154) — Lines 150-154
- [route-guard.tsx](file:///e:/Projects/NEXORA/NEXORA-Frontend/src/core/providers/route-guard.tsx#L184-L190) — Lines 184-190

**Root Cause:** Backend returns `SubscriptionStatus = null` on refresh. Frontend never updates subscription info. If tenant was `PendingPayment` and just paid → still sees PaymentWall. If `Active` and expired → still has access.

**Fix:**
- **Backend:** Inject `ISubscriptionStatusProvider` into `RefreshTokenCommandHandler`, populate subscription fields
- **Frontend:** After refresh, read fields and call `setSubscriptionInfo()`

**Cross-DB Impact:** None.

---

### H-11: Permission Cache Not Invalidated on Subscription Status Change
**Source:** GAP-F (subscription_access_audit)
**Severity:** 🟠 HIGH | **Effort:** Small (~30 min)

**Files:**
- Permission cache infrastructure

**Root Cause:** Permissions are cached from `Admin → Roles → RolePermissions`, independent of subscription. Even after cancellation, cached permissions persist until TTL.

**Fix:** Invalidate permission cache when `SubscriptionChangedEvent` fires with status change.

**Cross-DB Impact:** None — cache layer is Redis/in-memory.

---

## Phase 3: 🟡 MEDIUM — Sprint Cycle Fixes (20 findings)

---

### M-01: `CancelStripeSubscription` Does Not Revoke Permissions on Immediate Cancel
**Source:** BUG-06 (deep_bug_hunt, comprehensive_billing)
**Effort:** Small | **File:** CancelStripeSubscriptionCommandHandler.cs (L76-81)

After `SaveChangesAsync` on immediate cancel: add `_featureCache.InvalidateTenant()`, set `IsActive = false`, publish `SubscriptionChangedEvent("Canceled")`.

---

### M-02: `ConvertTrialCommand` Sets Active Without Payment Gating
**Source:** BUG-07 (deep_bug_hunt, comprehensive_billing)
**Effort:** Small | **File:** SubscriptionCommandHandlers.cs (L1184-1185)

Apply same PendingPayment gating: if `pricing.TotalAmount > 0`, set `PendingPayment` instead of `Active`.

---

### M-03: `HandleCheckoutCompleted` Does Not Set `IsActive = true`
**Source:** BUG-08 (deep_bug_hunt, comprehensive_billing)
**Effort:** Trivial | **File:** ProcessStripeWebhookCommandHandler.cs (L150-158)

Add `subscription.IsActive = true;` after `subscription.Status = SubscriptionStatus.Active;`.

---

### M-04: `HandleInvoicePaid` Fires Redundant Permission Event on Every Renewal
**Source:** BUG-09 (deep_bug_hunt, comprehensive_billing)
**Effort:** Small | **File:** ProcessStripeWebhookCommandHandler.cs (L233-238)

Track `var wasPastDue = subscription.Status == SubscriptionStatus.PastDue;` BEFORE status change. Only publish event if `wasPastDue`.

---

### M-05: Stripe `StripeConfiguration.ApiKey` Set in Constructor — Not Thread-Safe
**Source:** BUG-10 (deep_bug_hunt, comprehensive_billing)
**Effort:** Small | **File:** StripePaymentGateway.cs (L32)

Move to `Program.cs` startup or use `RequestOptions { ApiKey = ... }` per-call.

---

### M-06: Reconciliation Job `IsActive` Inconsistency
**Source:** BUG-18 (comprehensive_billing)
**Effort:** Small | **File:** SubscriptionReconciliationJob.cs

Audit all status transitions to consistently set `IsActive` in sync with `Status`.

---

### M-07: `SubscriptionChangedEvent` Missing Explicit Status on Several Publish Calls
**Source:** BUG-20 (comprehensive_billing)
**Effort:** Small | **Files:** Multiple handlers

SuspendHandler at L1457 publishes event with default `SubscriptionStatus = "Active"` when it should be `"Suspended"`. Always explicitly pass `SubscriptionStatus` parameter.

---

### M-08: Frontend Create Edition Form Missing `tierLevel` Field
**Source:** FIND-E02 (edition_feature_tenant_audit)
**Effort:** Small | **Files:** EditionsView.tsx, EditionRequests.ts

All editions created with `tierLevel: 0` — upgrade/downgrade tier logic ineffective. Add `tierLevel` number input to create form.

---

### M-09: Hardcoded English Toast Messages in Edition ViewModels
**Source:** FIND-E03 (edition_feature_tenant_audit)
**Effort:** Small | **Files:** useEditionsViewModel.ts (L39-58), useEditionDetailViewModel.ts (L219-264)

Replace all hardcoded English strings (`"Edition Created"`, `"Edition Updated"`, etc.) with `t()` translations.

---

### M-10: Fallback Edition Dropdown Limited to Current Page
**Source:** FIND-E04 (edition_feature_tenant_audit)
**Effort:** Medium | **File:** EditionsView.tsx (L120-123)

`vm.items` only contains current page (pageSize=20). Users with 50+ editions can't select fallback from other pages. Fetch unpaginated or use searchable async combobox.

---

### M-11: `FeatureRepository.NameExistsAsync` Missing `!IsDeleted` Filter
**Source:** FIND-E05 (edition_feature_tenant_audit)
**Effort:** Trivial | **File:** FeatureRepository.cs (L51-52)

Soft-deleted feature names become permanently reserved. Add `&& !e.IsDeleted` to query.

**Cross-DB Impact:** None — standard LINQ.

---

### M-12: Frontend `FeatureMapper.toCreateJson` Drops Display Names, Category, Sort Order
**Source:** FIND-E08 (edition_feature_tenant_audit)
**Effort:** Small | **File:** FeatureMapper.ts (L30-37)

Missing fields: `displayNameEn`, `displayNameAr`, `category`, `sortOrder`, `isVisibleInUI`. Features created from frontend lack metadata.

---

### M-13: Direct Apply Mutation Skips Overflow Policy When No Feature Changes
**Source:** FIND-E09 (edition_feature_tenant_audit)
**Effort:** Small | **File:** useEditionDetailViewModel.ts (L237-251)

Early return at `Object.keys(changes).length === 0` prevents overflow policy update. Move check AFTER overflow policy update.

---

### M-14: Subscription Status Badge Shows Raw Locale Key
**Source:** GAP-H (subscription_access_audit)
**Effort:** Small | **Files:** SubscriptionsView.tsx (L135-138), subscriptions locale files

`.toLowerCase()` produces `"pendingpayment"` but locale key is `"pendingPayment"`. Create status-to-key map.

---

### M-15: Free Plan Shows ALL Action Buttons (Nonsensical)
**Source:** GAP-I (subscription_access_audit)
**Effort:** Small | **Files:** SubscriptionsView.tsx (L266-358), useSubscriptionsViewModel.ts

Gate billing actions on `hasActiveSubscription && hasPaidSubscription` where `hasPaidSubscription = totalAmount > 0`.

---

### M-16: PendingPayment Subscription Has No "Generate Payment Link" Action
**Source:** GAP-J (subscription_access_audit)
**Effort:** Medium | **File:** SubscriptionsView.tsx

PendingPayment shows "Assign Edition" button (wrong). Should show: "Send Payment Link" (primary) + "Revoke Subscription".

---

### M-17: Tenants Tree View Missing PendingPayment Status
**Source:** GAP-K (subscription_access_audit)
**Effort:** Medium | **File:** TenantNodeCard.tsx (L58, L74-83)

`TenantStatus` only handles: active, suspended, canceled, expired, inactive. Add `pendingPayment` with amber/orange border + 💳 icon.

---

### M-18: Skip Payment Missing from Standalone Assign Dialog
**Source:** GAP-1 (billing_flow_final_audit)
**Effort:** Small | **Files:** SubscriptionsView.tsx, useSubscriptionsViewModel.ts, SubscriptionRequests.ts (DTO), SubscriptionsController.cs

Standalone "Assign Edition" dialog doesn't have Skip Payment toggle. Backend `AssignEditionRequest` DTO missing `SkipPayment` property. Controller doesn't pass it.

---

### M-19: Missing Locale Keys in Subscriptions (15 keys)
**Source:** Issue #3 (subscriptions_page_audit)
**Effort:** Small | **Files:** entitlements.en.ts, entitlements.ar.ts

Missing: `refundType`, `fullRefund`, `proRataRefund`, `noRefund`, `renewed`, `renewedDesc`, `converted`, `convertedDesc`, `suspendedDesc`, `resumed`, `resumedDesc`, `canceledDesc`, `resynced`, `resyncedDesc`, `pendingPayment`.

---

### M-20: Frontend `useAppStore` Missing Subscription State Fields
**Source:** GAP-D frontend (subscription_access_audit)
**Effort:** Small | **File:** useAppStore.ts

Missing: `subscriptionStatus`, `gracePhase`, `gracePeriodEndsAt` fields. Required for PaymentWallDialog and GracePeriodBanner.

---

## Phase 4: 🟢 LOW — Opportunistic Fixes (13 findings)

---

### L-01: `HandleSubscriptionDeleted` Missing `IsActive = false`
**Source:** LOW-01 (deep_bug_hunt, comprehensive_billing)
**Effort:** Trivial | Merged with H-03 fix.

### L-02: Invoice `Total` Can Go Negative
**Source:** LOW-02 | **Fix:** `Total = Math.Max(0m, subscription.TotalAmount - subscription.PromotionDiscount)`

### L-03: `GatewayResponse` Truncation Loses Failure Info
**Source:** LOW-03 | **Fix:** Increase to 4000 chars or switch to `NVARCHAR(MAX)`.

### L-04: `|| true` Dead Code in ChangeEditionHandler
**Source:** LOW-04 | **Fix:** Remove `|| true` debugging artifact at L808.

### L-05: StripeSettings Hardcoded localhost URLs
**Source:** LOW-05 | **Fix:** Add production startup validation preventing `localhost` in Stripe URLs.

### L-06: PaymentLink Uses Placeholder `Guid.NewGuid()` SubscriptionId
**Source:** LOW-06 | **Fix:** Create PendingPayment subscription first, or ensure webhook falls back to `tenantId + editionId` metadata.

### L-07: `HandleSubscriptionUpdated` is a No-Op
**Source:** LOW-07 | **Status:** Phase 5 backlog. Documented.

### L-08: `EditionPriceRepository.DeleteByEditionAsync` Uses Hard Delete
**Source:** FIND-E06 (edition_feature_tenant_audit)
**Effort:** Small | Soft-delete old prices instead of `RemoveRange`.

### L-09: Edition List Query Includes Full Features Collection (N+1 Risk)
**Source:** FIND-E10 (edition_feature_tenant_audit)
**Effort:** Small | Use `.Select()` projection for list views.

### L-10: `.ToLower()` Prevents SQL Server Index Usage
**Source:** FIND-E11 (edition_feature_tenant_audit)
**Effort:** Small | SQL Server has CI collation; `.ToLower()` is redundant. Use `EF.Functions.Like()` or conditional logic per provider.

**Cross-DB Impact:**
- **SQL Server:** Case-insensitive by default — `.ToLower()` is wasteful
- **PostgreSQL:** Case-sensitive — `.ToLower()` IS needed
- **Oracle:** Case-sensitive — `.ToLower()` IS needed

### L-11: Frontend Edition Entity `data` Property is Public
**Source:** FIND-E12 (edition_feature_tenant_audit)
**Effort:** Medium (breaking change) | Change to `private readonly data`.

### L-12: Checkout Dialog Missing Session Expiry Timer
**Source:** F-4 (final_production_audit)
**Effort:** Small | Add `expiresAt` to `CheckoutSessionResponse`, display countdown.

### L-13: PastDue Status Missing Color in UI
**Source:** F-5 (final_production_audit)
**Effort:** Trivial | Add `PastDue: "bg-orange-100 text-orange-700 ..."` to `STATUS_COLORS`.

---

## Phase 5: 📈 UX Enhancements & Future Features (Not Bugs)

| ID | Enhancement | Source | Effort |
|---|---|---|---|
| E-01 | Hardcoded currency list in Assign Dialog | F-6 (final_production_audit) | Small |
| E-02 | Missing Churn Rate + ARPU KPI cards | F-7 (final_production_audit) | Medium |
| E-03 | `customer.subscription.updated` handler (plan change sync) | F-3 / LOW-07 | Large |
| E-04 | PaymentWallDialog component | GAP-E (subscription_access_audit) | Medium |
| E-05 | GracePeriodBanner component | GAP-E (subscription_access_audit) | Medium |
| E-06 | Subscription navigation from Overview page | Fix C (subscriptions_page_audit) | Small |
| E-07 | Fix pagination NaN in subscriptions page | Fix D (subscriptions_page_audit) | Small |
| E-08 | Add permission route for `[tenantId]` page | Fix E (subscriptions_page_audit) | Trivial |
| E-09 | `MaxActiveSubscriptions` limit per edition | final_production_audit | Medium |

---

## Phase 6: 📋 Architecture Improvements

### ARCH-01: AsNoTracking Convention Documentation
Add XML doc comments to all AsNoTracking repository methods warning callers not to mutate results. Consider adding a Roslyn analyzer.

### ARCH-02: Extract `DowngradeToFallbackService`
Duplicated ~130-line fallback downgrade logic across SuspendHandler, CancelHandler, ReconciliationJob → extract shared service.

### ARCH-03: Reconciliation Job Isolation
Wrap each subscription processing in its own try-catch to prevent partial-failure cascading.

---

## Cross-Reference: Duplicate Findings (De-duplicated)

The following findings appeared in multiple audits and have been consolidated into single entries above:

| Canonical ID | Appeared In |
|---|---|
| C-01 | BUG-01 (deep_bug + comprehensive + audit_fix) |
| C-02 | BUG-02 (deep_bug + comprehensive + audit_fix) |
| C-03 | BUG-03 (deep_bug + comprehensive + audit_fix + F-1 production) |
| H-04 | BUG-04 (deep_bug + comprehensive + F-8 production) |
| H-05 | BUG-05 (deep_bug + comprehensive + F-2 production) |
| C-06 + C-07 | GAP-A + GAP-B (subscription_access_audit) |

---

## Execution Roadmap

```mermaid
gantt
    title NEXORA Audit Remediation Roadmap
    dateFormat  YYYY-MM-DD
    
    section Phase 1: Critical
    C-01 Lifetime Checkout       :crit, c1, 2026-04-14, 2h
    C-02 ChangeEdition Gating    :crit, c2, after c1, 1h
    C-03 Zero-Decimal Currency   :crit, c3, after c2, 1h
    C-04 SSO Payment Bypass      :crit, c4, after c3, 2h
    C-05 SAML Payment Bypass     :crit, c5, after c4, 2h
    C-06 AssignEdition Event     :crit, c6, after c5, 30m
    C-07 Webhook Event Post-Pay  :crit, c7, after c6, 30m
    Build Gate 1                 :milestone, after c7, 0d

    section Phase 2: High
    H-01 HasFilter Portability   :h1, after c7, 3h
    H-02 Cancel AsNoTracking     :h2, after h1, 30m
    H-03 Webhook AsNoTracking    :h3, after h2, 30m
    H-04 Invoice Sequence        :h4, after h3, 2h
    H-05 PaymentFailed Idempotency :h5, after h4, 30m
    H-06 PaymentLink Lifetime    :h6, after h5, 1h
    H-07 Revoke on Cancel        :h7, after h6, 1h
    H-08 Login Sub Status        :h8, after h7, 2h
    H-09 Event Handler Check     :h9, after h8, 30m
    H-10 Refresh Token Stale     :h10, after h9, 1.5h
    H-11 Permission Cache        :h11, after h10, 30m
    Build Gate 2                 :milestone, after h11, 0d

    section Phase 3: Medium
    Medium fixes (20 items)      :m, after h11, 3d
    Build Gate 3                 :milestone, after m, 0d

    section Phase 4: Low
    Low fixes (13 items)         :l, after m, 2d
    Final Build Gate             :milestone, after l, 0d
```

---

## Verification Plan

### After Each Phase

```bash
nexora build backend       # MUST be 0 errors
nexora build frontend      # MUST compile
nexora validate-locales    # EN/AR parity
```

### Phase 1 Verification (Critical)
1. ✅ Create Lifetime edition checkout → Stripe `mode=payment` succeeds
2. ✅ ChangeEdition Free → Paid → Status = `PendingPayment`, NOT `Active`
3. ✅ Checkout with JPY ¥1000 → Stripe shows ¥1000, NOT ¥100,000
4. ✅ SSO login → `PaymentWallDialog` appears for `PendingPayment` tenant
5. ✅ AssignEdition(paid) → NO permissions granted until payment
6. ✅ `checkout.session.completed` webhook → permissions GRANTED

### Phase 2 Verification (High)
7. ✅ PostgreSQL migration → no `[IsDeleted]` bracket syntax errors
8. ✅ Oracle migration → no bracket syntax errors
9. ✅ Immediate Stripe cancel → local DB updates (not silent no-op)
10. ✅ `customer.subscription.deleted` webhook → DB updates correctly
11. ✅ Duplicate `invoice.payment_failed` → only 1 Invoice/Transaction created
12. ✅ Login response includes `subscriptionStatus` field

### Phase 3 Verification (Medium)
13. ✅ ConvertTrial to paid → `PendingPayment`, not `Active`
14. ✅ Suspend publishes event with `SubscriptionStatus = "Suspended"`
15. ✅ Edition toast messages are localized in Arabic
16. ✅ Status badges render correct text (no raw keys)
17. ✅ PendingPayment subscription shows "Send Payment Link" button

### Phase 4 Verification (Low)
18. ✅ Backend builds with 0 errors
19. ✅ Frontend builds with 0 errors
20. ✅ Invoice totals ≥ 0 with 100% discount

---

## Estimated Total Effort

| Phase | Finding Count | Estimated Effort |
|---|---|---|
| Phase 1 (Critical) | 7 | ~10 hours |
| Phase 2 (High) | 11 | ~13 hours |
| Phase 3 (Medium) | 20 | ~12 hours |
| Phase 4 (Low) | 13 | ~6 hours |
| Phase 5 (Enhancements) | 9 | ~16 hours |
| Phase 6 (Architecture) | 3 | ~8 hours |
| **Total** | **63** | **~65 hours** |

> [!IMPORTANT]
> **Phases 1 + 2 = ~23 hours** are the minimum required to reach production readiness. Phases 3-6 can be distributed across regular sprint cycles.
