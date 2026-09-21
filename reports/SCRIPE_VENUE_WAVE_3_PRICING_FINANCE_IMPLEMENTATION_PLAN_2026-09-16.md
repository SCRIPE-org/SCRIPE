# SCRIPE Venue Wave 3 — Pricing + Money / Finance Implementation Plan

**Status:** IN PROGRESS  
**Date:** 2026-09-16  
**Approved policy source:** `pasted-text.txt` — Wave 3 Implementation GO  
**Bounded contexts:** CatalogPricing, new Finance, RSB consumer, Party identity, Identity operational scope.

## 1. Product outcome

Deliver the first safe Venue commercial loop: price configuration → server-authoritative quote → T06 immutable booking snapshot → Finance receivable → partial/multiple manual payments → paid/outstanding → explicit refund/reversal.

## 2. Current code reality

CatalogPricing has domain/persistence, three provider tracks, repositories, an outbox registration, and a tested pure evaluator but no application/API/frontend workflow. RSB has correct booking/capacity CAS and an intentionally unbound nullable `Reservation.PriceSnapshotId`. Finance does not exist. Entitlements payment/invoice records are platform-subscription truth and are excluded.

## 3. Owning module

CatalogPricing owns offerings, effective price configuration, quotes, adjustments, tax composition, snapshots, and commercial amendment calculation. Finance owns receivables, payment/allocation/refund/receipt facts. RSB owns reservation lifecycle and capacity only.

## 4. Participating modules

RSB supplies trusted reservation/resource facts and produces committed commercial facts. Party supplies customer/payer identity through stable IDs/contracts. Identity supplies permission/effective tenant/Operational Data Scope. Facility facts remain reachable only through the existing neutral scope/resource contracts.

## 5. Scope

- Catalog application/API for minimum pricing configuration, calculation, quote, immutable snapshot, and authorized override.
- A new Finance module with invoice/receivable, payment, allocation, receipt, refund/reversal, audit/idempotency/concurrency protection.
- RSB T06 snapshot binding and commercial events; T13/T14/T15 commercial fact integration.
- Venue Booking Workspace, Booking 360, Pricing Administration, and Money views only when backed by authoritative APIs.

## 6. Out of scope

No provider card/bank processing, stored card data, public checkout, automatic cancellation fees/refunds, tax-jurisdiction engine, FX conversion, deposit thresholds, installment plans, accounting ledger, agreement billing, reports, Control Tower KPIs, or public booking.

## 7. Dependencies

Wave 1 and Wave 2 are GREEN. The existing Operational Data Scope reader/guard and RSB idempotency/CAS patterns are mandatory dependencies. The approved policy decisions D1–D7 are locked for this work package.

## 8. Architecture decisions

1. `PriceQuote` is provisional and expiring; `PriceSnapshot` is a distinct, Catalog-owned immutable commitment.
2. RSB retains only `PriceSnapshotId`, an ID-only cross-module reference with no FK/navigation/duplicate amount.
3. Quote/snapshot and Finance workflows use Core-neutral request/response contracts; no module accesses a foreign DbContext, repository, or table.
4. Confirmation remains no-payment-required by default. A future policy extension point represents `None`, `Deposit`, or `FullPayment`; it does not create thresholds or a new operational gate now.
5. T06 uses a saga/outbox posture: Catalog captures a pending-bind snapshot first; RSB performs existing hold CAS and guarded snapshot bind in its transaction; post-commit RSB commercial facts are retried by Finance idempotently. No distributed transaction is introduced.
6. Finance corrections are append-only (`InvoiceAdjustment`, `Refund`/reversal), never an edit/delete of posted money history.
7. T14/T15 create a new immutable snapshot and a Finance adjustment from the actual price delta. T13 changes no money automatically.

## 9. Domain model

CatalogPricing adds `PriceSnapshot`, `PriceSnapshotLine`, snapshot status/binding metadata, typed safe condition evaluation, and a nullable one-tax-category-to-offering assignment. Finance adds `CustomerInvoice`, `CustomerInvoiceLine`, `InvoiceAdjustment`, `Payment`, `PaymentAllocation`, `Refund`, and `Receipt`, with explicit statuses/methods and ID-only references to reservation/snapshot/payer/resource.

## 10. Aggregate invariants

- All money has explicit ISO currency and deterministic minor-unit rounding.
- A quote must be active, unexpired, tenant-owned, and match reservation payer/resource/offering/interval/quantity before snapshot capture.
- A snapshot and its lines are immutable after capture; one current snapshot can be bound to a reservation version.
- Posted invoice/payment/refund data is append-only; balances are derived from invoice total, adjustments, allocations, and refunds.
- Payment/refund values are positive, same currency as the invoice, idempotent, and cannot over-allocate/over-refund.
- Override requires dedicated permission, nonblank reason, original calculation retained, and explicit adjustment line.

## 11. Commands

Catalog: create/publish offering, map resource rental offering, create/publish price-book version, manage price entries/rules/discounts/tax assignment, calculate/expire quote, capture/bind snapshot, authorized override. Finance: issue invoice from confirmed snapshot, record manual payment, allocate payment, issue receipt, create refund/reversal, append invoice adjustment. RSB: extend T06 and T14/T15 guarded allocation updates to bind a supplied snapshot reference; publish T06/T13/T14/T15 commercial facts.

## 12. Queries

Catalog quote detail/list, snapshot detail, resource offering and pricing configuration reads. Finance invoice/receivable detail/list, payment/refund/receipt timeline, scoped booking commercial summary. RSB Booking 360 remains core booking detail and composes enrichment through neutral read contracts with graceful degradation.

## 13. APIs

Explicit DTO-based routes under `/api/v1/catalog-pricing/...` and `/api/v1/finance/...`; named actions for publish, calculate, override, record payment, refund/reverse, and issue receipt. No arbitrary state PATCH. All mutation routes accept an idempotency key where retryable.

## 14. Permissions

Use existing Catalog Pricing keys for calculation, configuration, snapshot, commercial view, and price override. Finance seeds separate narrow permissions for view, issue receivable, record payment, issue receipt, and refund/reverse. All are server-enforced and independent of `reservations.view`.

## 15. Feature gates

Require `Venue.Enabled` for Venue commercial workflows. No new entitlement quota is introduced. A future confirmation-policy feature/configuration extension remains inactive/default `None`.

## 16. Quotas

None. Booking quotas remain Entitlements-owned and untouched.

## 17. Events

RSB emits committed commercial facts after T06/T13/T14/T15; Finance materializes/adjusts through idempotent consumer handling. Catalog may emit snapshot-bound facts. The outbox payload includes correlation, tenant, reservation, resource, payer, snapshot, operation/version, and event ID; it contains no secret/payment instrument data.

## 18. Projections

Finance owns paid/outstanding/receivable status. Booking 360 and future Overview consume an authorized projection/read contract only. No duplicate editable balance is placed on Reservation. Overview remains unchanged unless a bounded Finance query can truthfully serve it.

## 19. Persistence

Each context uses its own DbContext/UoW/repositories. Same-module FKs are configured deliberately. All cross-context links are stable IDs and validated through neutral services. Finance indexes tenant/reference/idempotency and concurrency paths; no foreign database joins.

## 20. Migrations

Generate and inspect CatalogPricing snapshot/tax-assignment migrations, RSB snapshot-bind metadata only if needed, and Finance's initial schema migrations for SQL Server/PostgreSQL/Oracle. Run provider pending-model checks. No fabricated backfill: existing reservations with null snapshot remain explicitly historical/unpriced.

## 21. Backend

Implement application records/handlers/validators/mappers, neutral Core contracts, repositories, providers, controllers, structured logs, resilience/reconciliation jobs where required, and unit/integration/architecture tests. Preserve existing RSB hold-CAS ordering and failure recovery semantics.

## 22. Frontend

Add typed service/repository/domain/viewmodel layers under Venue. Booking Workspace shows authoritative quote only; Booking 360 composes commercial truth without breaking core detail if enrichment fails. Add focused Pricing Administration and Money surfaces, never generic ERP screens.

## 23. Flutter

Not applicable in this operator-web wave.

## 24. Localization / RTL

EN/AR parity for every new Venue commercial key; RTL-safe logical layout; locale currency formatting that preserves stored numeric/currency truth; LTR rendering for identifiers/references where appropriate.

## 25. Security

Trusted effective tenant, permission, encrypted public IDs, operational Site/Facility/Resource scope, protected-owner authority, auditable scope override, non-enumerating not-found behavior, and same-tenant out-of-scope IDOR tests apply to every commercial/money read and mutation.

## 26. Compliance

Audit actor, time, reason, original calculated total, adjustment, payment/refund reference/evidence metadata, and protected before/after commercial facts. Never store card/bank credentials or log sensitive payment evidence.

## 27. Observability

Structured logs carry operation, tenant, commercial/reference IDs, resource ID, actor, correlation, result, idempotency/retry outcome, safe error code, and reconciliation state. Logs never include secrets or payment instruments.

## 28. Tests

Tests-first for pricing/quote determinism, rounding/tax/conditions/override, snapshot immutability/bind races, T06 idempotency, Finance partial/multiple payment/allocation/refund/concurrency, tenant/scope/permission IDOR, T13/T14/T15 historical truth, API contracts, frontend flows/locales, provider parity, architecture and affected regressions.

## 29. Backfill / import

No automatic pricing reconstruction. Existing null-snapshot reservations are labelled historical/unpriced. A future audited import handles supplied legacy commercial records only.

## 30. Rollback / forward-fix

Additive data/model deployment. Disabling commercial UI/API does not change booking capacity truth. Reconciliation retries only idempotent unmaterialized Finance events; correction records forward-fix money facts rather than deleting them.

## 31. Acceptance

An authorized scoped operator can configure a valid price, obtain an explainable quote, confirm once with an immutable snapshot, observe a receivable, record partial/multiple manual payments, see paid/outstanding truth, and create an explicit permitted refund/reversal. Out-of-scope/tenant callers cannot discover or mutate commercial facts.

## 32. Definition of ready

Complete: repository discovery, approved D1–D7 product policy, ownership model, consistency posture, and extension boundaries.

## 33. Definition of done

The acceptance criteria, authoritative backend/frontend loops, migrations/provider parity, focused/affected gates, EN/AR/RTL, security/concurrency tests, execution evidence, focused commits, and push are complete; external Docker/browser gaps are recorded but never misrepresented.

## 34. Evidence

CatalogPricing entities/evaluator/repositories/DI/provider migrations; RSB `ConfirmReservationCommandHandler`, change handlers, `Reservation.PriceSnapshotId`; Party reader; Operational Data Scope; existing Venue Booking Workspace/Booking 360; and the approved Wave 3 policy brief inspected on 2026-09-16.

## 35. Risks

Cross-context retries, money races, and quote staleness are the main risks. They are contained by immutable snapshots, local idempotency, guarded operations, outbox retries/reconciliation, and no payment-gated confirmation by default. Provider integration/browser evidence may remain external.

## 36. Carryover

External payment provider processing, deposit thresholds/policy administration, agreement billing, automatic cancellation terms, FX, jurisdiction rules, financial reporting, and public checkout remain deferred to their owning future waves.
