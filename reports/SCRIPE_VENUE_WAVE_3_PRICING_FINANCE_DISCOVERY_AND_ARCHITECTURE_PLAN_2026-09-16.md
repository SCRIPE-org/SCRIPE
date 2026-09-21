# SCRIPE Venue Wave 3 — Pricing + Money / Finance Foundation

**Status:** IN PROGRESS — discovery and product-policy gate. No Wave 3 product code has been changed.  
**Date:** 2026-09-16  
**Product:** SCRIPE Venue  
**Target bounded contexts:** Catalog & Pricing; new Finance context; Resource Scheduling & Booking (RSB) as a consumer only.

## 1. Product outcome

An authorized, operationally scoped Venue operator can price a resource booking from an authoritative offering, give the customer an expiring quote with an explanation, confirm against an immutable price snapshot, issue a receivable, record an auditable manual payment, and view the resulting balance and receipt without making RSB the owner of commercial or money truth.

This wave establishes the minimum safe commercial foundation. It does not make an unverified payment gateway, a public checkout, agreement billing, recurring invoicing, or revenue reporting appear prematurely.

## 2. Evidence classification

- **EXISTING TRUTH** — implemented repository behavior verified by source inspection.
- **ARCHITECTURAL CONSEQUENCE** — the safe implementation consequence of existing truth and the approved master blueprint.
- **PRODUCT POLICY DECISION REQUIRED** — a real business rule that cannot be invented by an engineering implementation.

## 3. Existing repository truth

### Catalog & Pricing

**EXISTING TRUTH** — `CatalogPricing` is a registered backend module with its own multi-provider DbContext, repositories, provider migrations, unit of work, soft-delete job, outbox registration, module/permission providers, and a Venue workspace registration. It is not yet an operator product surface:

- `CatalogPricing.Application` has an empty DI registration: no commands, handlers, queries, validators, or API controllers.
- The frontend has no Catalog/Pricing, quote, invoice, payment, receipt, refund, or finance Venue submodule, route, endpoint mapping, or commercial card.
- Domain/persistence already hold `CatalogItem`, `Offering`, `ResourceRentalOffering`, `PriceBook`, `PriceBookVersion`, `PriceEntry`, `PricingRule`, `CustomerAgreementRate`, `DiscountRule`, `TaxCategory`, `PriceQuote`, and `PriceQuoteLine`.
- `ResourceRentalOffering.ResourceId` is correctly a bare RSB resource ID, not a cross-module FK. It is the correct existing bridge from a bookable resource to a sellable offering.
- The pure `PricingEvaluator` is deterministic and tested. It resolves: customer agreement rate first; then a condition-eligible pricing rule; then an effective price-book entry; then eligible discounts. It never silently prices an unpriceable request at zero. Currency validation and final minor-unit rounding are already explicit.
- Candidate condition matching is intentionally supplied by the caller. `PricingRule.ConditionJson` has no schema or evaluator. Tax categories exist as rates only; no offering-to-tax selection or tax calculation exists.
- `PriceQuote` and its lines persist a quote number, priced interval, currency, subtotal, discounts, tax, rounding, total, status, and expiry. They are not calculated, expired, attached to a reservation, or exposed by an application/API workflow today.

### Booking and Party

**EXISTING TRUTH** — RSB owns reservation lifecycle, holds, availability, capacity, idempotency, conflict safety, and status history. It does not calculate price, issue an invoice, collect payment, or process a refund.

- A reservation already holds separate `CustomerPartyId`, `BookerPartyId`, and `PayerPartyId`; `CreateBookingDraftCommandHandler` validates each through the neutral `IPartyReader` contract. Party remains the authoritative business identity.
- `Reservation.PriceSnapshotId` is an existing nullable, deliberately unwired cross-module ID slot with no FK. `ConfirmReservationCommand` explicitly leaves it null because no `PriceSnapshot` aggregate exists.
- Confirmation is a hold-CAS-first operation with RSB status history and idempotency. Cancellation, reschedule, and resource-change commands are similarly idempotent RSB/capacity operations. They contain no finance mutation.
- The existing cancellation path releases capacity/hold quota and records T13. The existing reschedule/resource-change paths transfer capacity atomically and record lifecycle history. Neither may become a silent payment, invoice, credit, or refund mutation.

### Money and platform billing

**EXISTING TRUTH** — there is no `Finance` backend module, DbContext, migration set, controller surface, domain aggregate, or Venue frontend module in this repository. Finance therefore cannot be described as partially implemented.

**EXISTING TRUTH** — Entitlements has subscription invoices, payment transactions, gateways, Stripe/Paymob-related controllers, and tenant gateway setup, but its documented boundary is SCRIPE platform subscription/edition/commission billing. It is not tenant-customer Venue receivable truth and must not be reused as such.

## 4. Reusable foundations

| Foundation | Reuse in Wave 3 | Classification |
|---|---|---|
| `PricingEvaluator`, candidate records, `CurrencyPrecision`, `EffectiveWindow` | Use as the deterministic calculation core behind an application-level quote calculator. Never query from the pure engine. | EXISTING TRUTH |
| Catalog Pricing entities, repositories, three-provider migrations, UoW, outbox registration | Add the missing application/API workflow rather than duplicate catalog tables in RSB or Finance. | ARCHITECTURAL CONSEQUENCE |
| `ResourceRentalOffering` | Resolve a resource's sellable offering by stable resource ID and tenant context. | EXISTING TRUTH |
| RSB `Reservation.PriceSnapshotId` | Bind a new Catalog-owned immutable snapshot using this ID-only contract; retain no cross-module FK. | ARCHITECTURAL CONSEQUENCE |
| RSB CAS, capacity transfer, status history, idempotency records, scope guard | Preserve the existing RSB linearization points; call commercial services through contracts only. | EXISTING TRUTH |
| Party reader and customer/booker/payer IDs | Use Payer Party as the Finance counterparty and retain Customer/Booker as booking facts. | ARCHITECTURAL CONSEQUENCE |
| Shared frontend Venue DI, permission gates, query/repository/service flow, EN/AR locales | Add commercial screens through the established Venue module shape, not direct HTTP or generic CRUD. | EXISTING TRUTH |
| Existing Entitlements payment/gateway code | Do **not** reuse as Venue money truth. A later neutral gateway/integration adapter may be evaluated separately. | ARCHITECTURAL CONSEQUENCE |

## 5. Material gaps

| Gap | Why it matters | Classification |
|---|---|---|
| No CatalogPricing application/API workflow | Persisted pricing data and the pure evaluator cannot price a live booking. | EXISTING TRUTH |
| No defined condition schema/evaluator | Time-band, site, resource, and eligibility conditions cannot be safely inferred from arbitrary JSON. | EXISTING TRUTH |
| No tax assignment/calculation | `TaxCategory` is a rate catalogue, not an applicable tax determination. | EXISTING TRUTH |
| No immutable `PriceSnapshot` aggregate | A `PriceQuote` is provisional commercial evidence; it is not the immutable booking commitment required by the release plan. | EXISTING TRUTH |
| RSB snapshot slot is always null | Booking detail cannot prove what price was agreed at confirmation. | EXISTING TRUTH |
| No Finance context | No invoice, payment, payment allocation, receipt, credit note, refund, balance, or receivable state exists for a Venue customer. | EXISTING TRUTH |
| No commercial operator UI | Booking Workspace and Booking 360 cannot price, invoice, collect, or show money truth. | EXISTING TRUTH |
| Confirmation/payment coupling is unspecified | Engineering cannot decide whether a hold/confirmation requires no payment, deposit, or full payment. | PRODUCT POLICY DECISION REQUIRED |

## 6. Ownership contract

| Fact or action | Owner | Other context role | Classification |
|---|---|---|---|
| Resource, time, availability, hold, capacity, reservation lifecycle | RSB | Catalog/Finance consume stable reservation/resource facts through contracts/events. | EXISTING TRUTH |
| Offering, rate selection, discounts, tax calculation, quote, immutable price snapshot | Catalog & Pricing | RSB retains only `PriceSnapshotId`; Finance references snapshot/invoice facts. | ARCHITECTURAL CONSEQUENCE |
| Customer, booker, payer identity | Party | RSB and Finance retain encrypted/stable IDs only. | EXISTING TRUTH |
| Invoice, balance, payment, allocation, receipt, credit, refund | Finance | RSB receives only a defined commercial-status contract/event, never Finance tables. | ARCHITECTURAL CONSEQUENCE |
| SCRIPE platform plans, subscription payments, quotas, feature gates | Entitlements | It gates capability; it never owns Venue customer money. | EXISTING TRUTH |
| Facility/site/resource operational scope | Identity scope decision plus Facility/RSB facts | Catalog and Finance ask a neutral scope/booking-reference contract; neither reads foreign persistence. | ARCHITECTURAL CONSEQUENCE |

## 7. Minimum Pricing kernel

### Required application capabilities

1. Author and publish rental offerings and effective-dated price books/versions.
2. Map a published rental offering to a schedulable resource through `ResourceRentalOffering`.
3. Resolve the candidates for a `PricingRequest` from Catalog persistence, including party agreement rates and effective dates.
4. Use a typed, versioned condition evaluator. Wave 3 must start with only conditions it can prove from the request (for example resource ID and UTC interval); arbitrary JSON must not be interpreted by ad hoc code.
5. Calculate and persist an expiring `PriceQuote` with transparent lines and a calculation trace suitable for audit.
6. Calculate tax only after an explicit offering/tax-selection policy exists.
7. Capture a separate immutable `PriceSnapshot` plus immutable snapshot lines. A snapshot copies all commercial inputs and outputs needed to reproduce the agreed total; it never rereads mutable price books, rules, tax, or agreement rates.

### Snapshot boundary

**ARCHITECTURAL CONSEQUENCE** — retain `PriceQuote` as a provisional, expiring calculation and introduce a distinct Catalog-owned `PriceSnapshot`. The snapshot must include, at minimum, tenant, reservation ID, resource ID, offering ID, payer party ID, requested UTC interval, quantity, currency, precision/rounding rule, subtotal, discount, tax, total, selected rule/version IDs, tax basis, immutable lines, actor/correlation, and capture instant.

**ARCHITECTURAL CONSEQUENCE** — `Reservation.PriceSnapshotId` is the cross-module link. There must be no Catalog-to-RSB FK, RSB navigation, direct DbContext access, or duplicated total on `Reservation`.

**PRODUCT POLICY DECISION REQUIRED** — choose the price-lock moment and expiry semantics: quote creation, hold creation, confirmation, or an approved amendment. The recommended baseline is: a quote is provisional; a snapshot is captured immediately before the existing RSB confirmation transaction; confirmation binds it with the existing RSB lifecycle operation; a failed RSB confirmation leaves only an unbound snapshot/quote with no money effect.

## 8. Quote and snapshot lifecycle

| Stage | Source of truth / action | Safety rule | Classification |
|---|---|---|---|
| Availability preview | RSB availability only | Availability does not imply a price or hold. | EXISTING TRUTH |
| Quote calculation | Catalog application maps trusted booking facts into `PricingRequest` and persists `PriceQuote`/lines | Quote is explicit, traceable, time-bounded, and never creates capacity or quota reservation. | ARCHITECTURAL CONSEQUENCE |
| Hold | RSB only | A hold is capacity/quota truth, not a commercial promise. A quote may be associated by ID only after policy permits it. | EXISTING TRUTH |
| Confirmation | Existing RSB hold CAS remains the capacity linearization point | Bind an already captured immutable Catalog snapshot in the guarded RSB update; never replace it silently. | ARCHITECTURAL CONSEQUENCE |
| Amendment | Catalog creates a new quote/snapshot; Finance records a separate adjustment if money was already issued or paid | Old snapshot stays immutable and auditable. | ARCHITECTURAL CONSEQUENCE |
| Expiry | Catalog expires unbound active quotes/snapshots according to policy | Expiry never releases a hold or cancels a reservation by itself. | ARCHITECTURAL CONSEQUENCE |

## 9. Minimum Finance kernel

**ARCHITECTURAL CONSEQUENCE** — create a dedicated Finance module with its own Domain/Application/Infrastructure projects, DbContext, repositories, permissions, feature provider, multi-provider migrations, outbox, and neutral contracts. Its initial aggregates should be:

- `CustomerInvoice` and immutable/controlled `CustomerInvoiceLine` referencing a Catalog snapshot and RSB reservation by stable ID;
- `Payment` as an immutable recorded financial event with method, currency, amount, payer party, external/manual reference, evidence reference, verification state, actor, correlation, and idempotency key;
- `PaymentAllocation` to prevent a payment or partial payment from being ambiguously applied to multiple invoices;
- `Receipt` issued from a recorded/verified payment, never as an editable booking field;
- `CreditNote` and `Refund` readiness structures, even if actual refund execution is deferred to a later provider-enabled phase.

**ARCHITECTURAL CONSEQUENCE** — use corrections (credit note, reversal, refund, or additional invoice) rather than editing a posted invoice or recorded payment. Finance must calculate an invoice balance from allocations/corrections, not a mutable Boolean on Reservation.

**PRODUCT POLICY DECISION REQUIRED** — choose the actual initial invoice issuance trigger: confirmation, post-confirmation operator action, or deposit requirement. The system must not introduce a `PendingPayment` booking status or block confirmation until this policy is approved.

## 10. Manual payment handling

**ARCHITECTURAL CONSEQUENCE** — Wave 3 is manual-payment-first. The operator records a payment into Finance with a server idempotency key and a duplicate-reference rule; Finance validates tenant, currency, payer, invoice balance, permitted overpayment behavior, operational scope of the underlying booking, and actor permission before it creates the payment/allocation/receipt.

**ARCHITECTURAL CONSEQUENCE** — the first release may support cash, bank transfer, and terminal/card-reference entry only as declared manual methods. It must never capture card details or mark a payment verified merely because an operator clicked a booking action.

**PRODUCT POLICY DECISION REQUIRED** — approve the initial manual methods, required evidence/reference fields, treatment of partial/overpayments, and whether a supervisor must verify a bank-transfer record before it affects receivable status.

External provider initiation and callbacks are a later Integrations/gateway slice. Existing Entitlements Stripe/Paymob and subscription payment records remain excluded.

## 11. Cancellation, reschedule, and resource-change commercial behavior

| RSB action | What is true today | Required commercial behavior | Decision status |
|---|---|---|---|
| Cancel (T13) | RSB safely changes lifecycle, releases capacity, records history, and may release quota. | Catalog evaluates cancellation terms against the immutable snapshot; Finance creates an invoice adjustment, credit, refund request, or no change. No automatic refund by RSB. | PRODUCT POLICY DECISION REQUIRED for fee/refund rules and authorization |
| Reschedule (T14) | RSB atomically changes allocation/time and records history. | Requote changed commercial inputs; retain the original snapshot; create an additional charge/credit only through Finance. | PRODUCT POLICY DECISION REQUIRED for price protection and fee policy |
| Resource change (T15) | RSB atomically transfers capacity and records history. | Same amendment pattern as reschedule; price can differ only under an explicit price-protection/override policy. | PRODUCT POLICY DECISION REQUIRED |

**ARCHITECTURAL CONSEQUENCE** — RSB emits/returns commercial facts after its own committed lifecycle transition. Catalog and Finance process those through neutral contracts or outbox/inbox messages with correlation and idempotency. Neither the Booking handler nor a Finance handler may write into the other context's DbContext.

## 12. Permissions and operational scope

### Existing permissions

**EXISTING TRUTH** — Catalog Pricing already seeds narrow permissions including `catalog-pricing.calculate-quote.view`, `apply-contract-rate.manage`, `apply-discount-tax.manage`, `snapshot-price.manage`, `override-price.manage`, and `view-commercials.view`. They are not yet enforced because the corresponding workflows do not exist.

### Required enforcement matrix

| Operation | Server authorization | Scope requirement |
|---|---|---|
| View/calculate quote | Catalog quote/view-commercial permission | Resolve the referenced RSB resource and require operational scope before exposing commercial detail. |
| Configure offering/rate/tax | Catalog management permission | Tenant-wide commercial authority or a separately approved scoped pricing-admin policy; do not infer from a role name. |
| Capture snapshot | Catalog snapshot permission invoked by the controlled confirmation workflow | Same resource scope as the reservation, verified from a neutral RSB contract. |
| View invoice/balance/receipt | New Finance view permission plus `catalog-pricing.view-commercials.view` where detailed price data is shown | Underlying reservation resource scope, with no finance record enumeration outside it. |
| Record manual payment / allocate payment | New narrow Finance record-payment permission | Underlying reservation resource scope plus finance permission. |
| Issue credit/refund or override price | Separate sensitive Finance/Catalog permission, reason, before/after audit, optional approval gate | Underlying reservation resource scope and all required finance authority. |

**PRODUCT POLICY DECISION REQUIRED** — determine whether finance managers are tenant-wide by explicit grant, whether a restricted site operator may record payments for their scoped resources, and which financial operations need dual approval. The implementation must use permissions plus Operational Data Scope, never role-name checks.

## 13. Audit, idempotency, concurrency, and integration

**ARCHITECTURAL CONSEQUENCE** — every quote calculation, snapshot capture, invoice issuance, payment recording/allocation, receipt issuance, correction, and cancellation/reschedule adjustment needs actor, tenant, payer, resource/reservation reference, reason where sensitive, before/after commercial summary, correlation ID, and safe structured logs.

**ARCHITECTURAL CONSEQUENCE** — retryable commands require idempotency records local to their owning context. A manual payment must have both a client operation/idempotency key and a tenant-scoped duplicate external/manual reference policy. Replaying must return the original payment/receipt result without a second allocation.

**ARCHITECTURAL CONSEQUENCE** — Finance needs optimistic concurrency/guarded transitions for invoice balance and payment allocation. Catalog must use a guarded bind so two confirmations/amendments cannot attach two price snapshots to the same reservation version. RSB's existing hold CAS remains the allocation linearization point.

**ARCHITECTURAL CONSEQUENCE** — use each module's own outbox/inbox or neutral application contract for cross-context aftermath. There is no distributed transaction across Catalog, Finance, and RSB; recovery states must be observable and reconcileable.

## 14. Required commands, queries, and APIs

These are the planned minimum surface, not implemented endpoints.

| Context | Commands | Queries / APIs |
|---|---|---|
| Catalog & Pricing | Create/publish offering; create/publish price-book version; manage price entry/rule/discount/tax assignment; calculate quote; expire quote; capture snapshot; approved price override | Resource offering lookup; quote detail/list; price explanation; snapshot detail; explicit `/api/v1/catalog-pricing/...` resources and named actions |
| Finance | Issue invoice from snapshot; record/verify manual payment; allocate payment; issue receipt; create credit note/refund request; record correction | Invoice detail/list, receivable balance, payment/receipt detail, customer/reservation commercial timeline under `/api/v1/finance/...` |
| RSB | Controlled confirmation/amendment contract that binds only a valid immutable snapshot ID | Existing reservation/Booking 360 read remains scheduling truth; it may compose commercial summaries from a neutral Finance/Catalog read contract |

All write APIs require encrypted external IDs, trusted effective tenant context, permission, scope, validation, idempotency where retryable, explicit conflict mapping, and DTOs rather than aggregates.

## 15. Operator frontend scope

**ARCHITECTURAL CONSEQUENCE** — extend existing operator journeys rather than create a generic finance CRUD workspace:

1. **Booking Workspace:** after resource/time/customer/payer selection, show an explicit quote panel with loading, unpriceable, expired, currency, permission-denied, and conflict states. It cannot claim the booking is paid or reserved before backend truth exists.
2. **Booking 360:** add a commercial timeline/card only after authoritative quote/snapshot/invoice/payment APIs exist. Show snapshot, invoice state, balance, payment/receipt links, and correction status; do not duplicate financial totals as editable local state.
3. **Commercial setup:** a focused Offering/Price Book authoring surface with effective-date and publish-state protection, not a generic table for time-based rules.
4. **Finance desk:** scoped invoice detail and record-manual-payment flow with a receipt result and explicit stale/conflict/error states.

Every new surface needs EN/AR parity, RTL-safe logical layout, permission-based UX gating, accessibility labels, loading/empty/error/forbidden/conflict states, and repository/service/DI layering. Frontend permission checks remain advisory; backend checks are authoritative.

## 16. Migrations, provider parity, and backfill

**ARCHITECTURAL CONSEQUENCE** — Wave 3 requires a new Finance DbContext and three provider migration tracks (SQL Server, PostgreSQL, Oracle). Catalog requires migrations for immutable snapshot storage and any typed-condition/tax-assignment model. Existing RSB `PriceSnapshotId` needs no FK and likely no structural migration merely to bind a Catalog snapshot ID.

**ARCHITECTURAL CONSEQUENCE** — existing reservations with null `PriceSnapshotId` must remain historically unpriced; do not fabricate totals from current price books. New invoices/payments are created only for facts the system can prove. A historical migration/import is a separately auditable work package if legacy commercial records are supplied.

Provider checks must inspect generated migrations, model snapshots, unique/index/check constraints, and pending-model-change commands for every affected provider. There is no accepted evidence shortcut for a provider merely because a folder exists.

## 17. Test strategy

- Pure pricing: precedence, effective-date boundaries, currency mismatch, rounding, discounts, unpriceable outcome, typed conditions, tax inclusive/exclusive behavior, and trace determinism.
- Catalog application/API: tenant isolation, Party/resource validation through neutral contracts, scope denial/non-enumeration, quote expiry, immutable snapshot, idempotent capture, price override audit, and concurrent bind conflict.
- Finance application/API: invoice from snapshot, immutable posted documents, payment duplicate/replay, allocation and balance concurrency, partial payment, denied/out-of-scope guessed ID, receipt issuance, correction instead of mutation, and safe provider callback rejection when that future slice begins.
- RSB integration: confirmation does not compromise hold CAS/capacity/quota behavior; snapshot-binding failure is recoverable/observable; cancellation/reschedule/resource change never silently mutate finance; approved commercial aftermath is idempotent.
- Frontend: endpoint contracts, quote/payment forms, EN/AR key parity, RTL, permission/feature gates, unpriceable/expired/denied/conflict/network states, and no fake totals.
- Regression: affected CatalogPricing, RSB, Party contracts, Identity scope, Facility Operations, architecture, provider model, backend build, frontend typecheck/lint/build, and browser evidence where executable.

## 18. Dependencies and deliberate deferrals

| Item | Position |
|---|---|
| Wave 4 Agreements | Depends on stable offerings, snapshots, invoice/payment contracts, and explicit recurring/agreement billing policy. It must remain commercially distinct from reservation series. |
| Wave 5 reports | Depends on posted Finance data and defined revenue/collection/refund measures. No revenue dashboard before Finance source truth exists. |
| Wave 6 Control Tower | May compose attention/commercial projection only after Wave 3 sources are authoritative. |
| Wave 7 public booking | Depends on safe quote/payment semantics and a separate public/internal authorization boundary. |
| External gateway, webhook callbacks, public checkout, installment plans, recurring billing, payout/accounting integration, taxation jurisdiction automation, FX conversion, chargebacks | Deferred. No current authoritative implementation supports them. |

## 19. Recommended implementation sequence after decisions

1. Lock the decisions in the final decision list and produce the Wave 3 implementation work package.
2. Build Catalog application/API first: offerings, effective-dated price books, typed conditions, calculate quote, immutable snapshot, and source-truth tests.
3. Add the narrowly scoped Booking Workspace quote experience and Booking 360 snapshot read only after those APIs exist.
4. Create the Finance module and provider migrations; implement invoice, manual payment, allocation, receipt, and correction readiness.
5. Integrate controlled snapshot binding with RSB confirmation without changing its capacity linearization point.
6. Add explicit cancellation/reschedule/resource-change commercial assessments after the approved policy is encoded.
7. Verify focused and affected regressions, provider parity, frontend gates, browser EN/AR/RTL evidence, then make a focused Wave 3 commit.

## 20. Definition of done

Wave 3 is GREEN only when:

- Catalog calculation, quote expiry, tax application, and immutable snapshots are authoritative and tested;
- RSB stores only the snapshot reference and continues to own all allocation/lifecycle truth;
- Finance owns invoices, payments, allocations, receipts, balances, corrections, and audit history in its own context;
- manual payment is idempotent, scoped, non-enumerating, auditable, and cannot produce duplicate money movement;
- cancellation, reschedule, and resource change follow an explicit approved commercial policy without silent coupling;
- Entitlements platform billing is untouched as Venue money truth;
- no cross-module DbContext/repository/SQL relationship exists;
- all three provider migration/model checks and required automated gates are green or external evidence gaps are explicitly recorded;
- the operator UI has authoritative backend support, EN/AR/RTL coverage, and real loading/error/conflict/permission states.

# DECISIONS REQUIRED BEFORE IMPLEMENTATION

1. **Confirmation/payment rule:** Is a Venue reservation confirmed with no payment requirement, a required deposit, or required full payment? If deposit/full payment applies, at which precise lifecycle point does it expire or release the hold?
2. **Price-lock rule:** Is the commercial price locked at quote, hold, confirmation, or only through an approved amendment? How long is a quote valid, and does a price change during a valid quote get honoured?
3. **Currency and tax policy:** Is a tenant single-currency for Wave 3, or can one booking use multiple currencies/FX? Which tax regime, tax-inclusive/exclusive rule, and tax rounding policy applies to Venue bookings?
4. **Discount/override governance:** Which discounts are automatically eligible, which need an operator override, what maximum override authority exists, and which actions need a recorded reason and second approval?
5. **Manual payment policy:** Which methods are allowed initially; which reference/evidence is mandatory; who can verify a transfer; and how are partial payments, overpayments, and unapplied credit handled?
6. **Change/refund policy:** For cancellation, reschedule, and resource change, what are the fee, price-protection, credit, and refund rules, including who may authorize exceptions?
7. **Finance access policy:** May a restricted site/resource operator record/view money for only their scoped bookings, and which finance roles/actions are tenant-wide by explicit grant?
