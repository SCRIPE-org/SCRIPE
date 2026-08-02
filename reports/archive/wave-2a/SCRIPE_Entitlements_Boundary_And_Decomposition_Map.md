> **RECOVERED HISTORICAL EVIDENCE**
>
> Not current implementation authority.
> Current code and the current Wave 2B authority stack take precedence.
>
> Recovered from `cb5f962^:reports/SCRIPE_Entitlements_Boundary_And_Decomposition_Map.md` on 2026-07-27 (deleted by commit `cb5f962`).
> The Docker-based `NO-GO` verdict in this archive is **historical**; Wave 2B status is governed by
> decision D-06 (`DEFERRED ENVIRONMENT VALIDATION`), not by this file.

---

﻿# SCRIPE Entitlements Boundary And Decomposition Map

## Current Entitlements Reality

Entitlements is still broad. It contains platform feature gating, editions, tenant subscriptions, quotas, signup/onboarding support, platform billing, platform sales leads, tenant plan-like objects, tenant payment gateway configuration, Stripe Connect-like tenant payment objects, commissions, commission invoices, ledger entries, analytics snapshots, and onboarding questions/content/rules.

Phase 0 does not split it. Splitting now would create migration risk and API churn before CRM, Catalog, and Finance modules exist. Phase 0 fences the boundary and documents what must not be reused as the final business foundation.

## Classification

| Concept | Current location | Phase 0 decision | Future target |
|---|---|---|---|
| Feature | Entitlements | KEEP_IN_ENTITLEMENTS | Entitlements |
| Edition | Entitlements | KEEP_IN_ENTITLEMENTS | Entitlements/platform packaging |
| TenantSubscription | Entitlements | KEEP_IN_ENTITLEMENTS for SCRIPE platform billing | Entitlements/Billing boundary remains platform-only |
| TenantFeatureOverride / Feature cache / QuotaCounter | Entitlements | KEEP_IN_ENTITLEMENTS | Entitlements |
| Invoice / InvoiceLineItem | Entitlements | FENCE_NOW | Platform Billing only; do not reuse for tenant customer Finance Lite |
| PaymentTransaction / Gateway logs | Entitlements | FENCE_NOW | Platform Billing/Payments extraction later if needed |
| PlatformLead | Entitlements | FENCE_NOW | MOVE_TO_PLATFORM_SALES or CRM when created |
| LeadActivity | Entitlements | FENCE_NOW | MOVE_TO_PLATFORM_SALES or CRM when created |
| LeadCommunicationLog | Entitlements | FENCE_NOW | MOVE_TO_PLATFORM_SALES or Communication when created |
| TenantPlan | Entitlements | FENCE_NOW | MOVE_TO_CATALOG_LATER if it becomes tenant-facing products/services/plans |
| TenantPlanFeature | Entitlements | FENCE_NOW | MOVE_TO_CATALOG_LATER |
| TenantPlanPrice | Entitlements | FENCE_NOW | MOVE_TO_CATALOG_LATER / FINANCE_LATER depending on product decision |
| TenantPlanPromotion | Entitlements | FENCE_NOW | MOVE_TO_PLATFORM_GROWTH_LATER or Catalog/Finance later |
| TenantFeatureDefinition | Entitlements | FENCE_NOW | Catalog or Entitlements extension, needs product decision |
| UserSubscription | Entitlements | FENCE_NOW | MOVE_TO_FINANCE_LATER if tenant bills end users |
| TenantPaymentGateway | Entitlements | FENCE_NOW | MOVE_TO_PAYMENTS_LATER / Finance Lite later |
| TenantStripeAccount | Entitlements | FENCE_NOW | MOVE_TO_PAYMENTS_LATER |
| PlatformCommission | Entitlements | FENCE_NOW | Platform Billing/Marketplace Finance later |
| CommissionInvoice | Entitlements | FENCE_NOW | Platform Billing/Marketplace Finance later |
| CommissionLedgerEntry | Entitlements | FENCE_NOW | Platform Billing/Marketplace Finance later |
| AnalyticsSnapshot | Entitlements | FENCE_NOW | MOVE_TO_ANALYTICS_LATER |
| Signup onboarding questions/content/rules | Entitlements | DO_NOT_TOUCH_NOW | Could move to Growth/Signup module later |

## What Stays Forever In Entitlements

- Feature definitions for platform capability gates.
- Editions or packages that describe SCRIPE platform access.
- Tenant subscription to SCRIPE platform editions.
- Quota counters and tenant feature overrides.
- FeatureCheckBehavior integration.
- Cache invalidation for feature changes.

## What Must Not Be Reused As Tenant Business Foundation

- Entitlements `Invoice` must not become tenant customer invoice.
- Entitlements `PaymentTransaction` must not become tenant customer receipt/refund ledger.
- `TenantPlan` must not become the final Product/Service Catalog without a deliberate extraction.
- `UserSubscription` must not define tenant customer subscription architecture until Finance/Catalog boundaries exist.
- `PlatformLead` must not become tenant CRM lead/account/contact.
- Commission entities must not become general finance ledger.

## Future CRM Extraction Map

When CRM is built:
- Move or copy model concepts from `PlatformLead`, `LeadActivity`, and `LeadCommunicationLog` only as design inspiration.
- Do not migrate SCRIPE platform leads into tenant CRM tables unless product decides platform sales should be tenant-visible, which is unlikely.
- New CRM should own Account, Contact, Lead, Opportunity/Deal, Activity, Note, Assignment, PipelineStage, ConversionFlow.
- Keep platform sales leads separate from tenant CRM data.

## Future Catalog Extraction Map

When Catalog is built:
- Re-evaluate `TenantPlan`, `TenantPlanFeature`, `TenantPlanPrice`, `TenantPlanPromotion`, and `TenantFeatureDefinition`.
- Decide whether these are SCRIPE platform pricing constructs, tenant product/service plan constructs, or both.
- If tenant-facing, create Catalog-owned Product, Service, Package, Plan, Price, AddOn, Promotion, Availability.
- Avoid letting Entitlements names become public tenant catalog terminology.

## Future Finance Extraction Map

When Finance Lite is built:
- Create tenant-owned Invoice, InvoiceLine, Receipt, Payment, Refund, Balance, Tax, Discount, CustomerBillingProfile, PaymentMethod.
- Platform billing entities in Entitlements can be referenced as a source of lessons, not reused as tenant customer finance tables.
- TenantPaymentGateway/TenantStripeAccount need product decision: tenant customer payment collection vs SCRIPE platform commission collection.

## Migration Risks

- Existing Entitlements tables mix platform billing, signup growth, and tenant-business-looking concepts.
- Renaming now would cause API and migration churn without replacement modules ready.
- Later extraction must provide compatibility views or migration scripts if current APIs are already consumed.
- Public API names containing tenant plans/user subscriptions may confuse product teams and customers.

## API Naming Risks

- `TenantPlan` sounds like tenant's customer-facing plan, but may be platform packaging or temporary tenant-business scaffolding.
- `UserSubscription` sounds like tenant customer subscription, which belongs in Finance/Catalog if sold as business billing.
- `Invoice` is ambiguous. It should be documented as platform invoice until Finance Lite exists.
- `PaymentGateway` and `TenantPaymentGateway` need boundary decisions before production tenant-billing launch.

## Recommended Sequencing

1. Fence now - completed in Phase 0 through tests/docs/comments.
2. Build Organization/CRM first only after product answers customer/tenant/user relationship questions.
3. Build Catalog before tenant Finance Lite if tenants will sell plans/services/products.
4. Build Finance Lite with clean tenant-customer billing entities.
5. Extract Entitlements concepts only after destination modules exist and API migration strategy is written.

## Split Now Or Later

Decision: fence now, extract later.

Reason: Entitlements is too broad, but immediate splitting would create more risk than value. The project needs stable runtime truth and a clear Phase 1 module boundary first.
