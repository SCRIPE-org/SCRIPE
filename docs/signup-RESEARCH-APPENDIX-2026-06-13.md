# 📚 Signup Rework — Research & Benchmark Appendix (cited)

> **Date:** 2026-06-13. **Purpose:** the evidence base for the design decisions in `signup-FINAL-DESIGN-2026-06-13.md`. Every claim carries a source URL gathered via live web research (2024-2025).
> **Caveat:** form-conversion percentages and a few Stripe field-level params are from secondary/landing-page sources — treat exact numbers as directional and confirm Stripe parameter names against the per-endpoint API reference before coding.

---

## A. Currency localization — how the greatest platforms do it

### A.1 Auto-detect vs country-lock vs free switch
- **Stripe Adaptive Pricing** infers presentment currency from the customer's **public IP**, converts at Stripe's rate (2-4% fee shown to the customer, not the merchant), and lets the customer revert to the base currency. https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing · https://support.stripe.com/questions/adaptive-pricing
- **Shopify** geo-detects presentment currency and locks it to the Market/region; checkout pays in that same currency. https://help.shopify.com/en/manual/international/pricing · https://help.shopify.com/en/manual/markets/customizations/local-currencies
- **Google Workspace** locks currency to the **country chosen at signup** (address country immutable afterward; only a narrow USD/EUR→local switch exists). https://knowledge.workspace.google.com/admin/support/troubleshooting/selected-wrong-billing-currency
- **Microsoft** — country drives currency/tax and **cannot be changed**; workaround = new account. https://learn.microsoft.com/en-us/answers/questions/2339182/change-billing-currency-and-taxes-from-usa
- **Atlassian** — USD-locked except AUD/JPY for those countries. https://www.atlassian.com/licensing/purchase-licensing
- **Vercel** — USD only; FX handled by the card issuer. https://vercel.com/docs/plans/pro-plan/billing
- **Spotify** — currency tied to billing country; IP-vs-billing mismatch is flagged after a 14-day grace. https://support.spotify.com/us/article/country-region-settings/

### A.2 Hand-set/PPP prices vs FX of a USD base
- **Apple App Store** — hand-set price tiers across 174 storefronts / 44 currencies; "prices won't be auto-adjusted for taxes or FX." https://developer.apple.com/news/?id=dbrszv62
- **Google Play** — FX-converts a base price by default but lets you **override per country**, and a manual override **freezes** (stops auto-adjusting). https://support.google.com/googleplay/android-developer/answer/6334373
- **Netflix / Spotify** — deliberate regional/PPP pricing (e.g. Netflix ~$1.6-1.9 in Pakistan/Kenya), not FX of USD. https://familypro.io/en/which-countries-have-the-cheapest-netflix
- **Stripe Adaptive Pricing** — pure FX (not PPP), 2-4% fee. (link above)

### A.3 Override = "change country/region", not a currency dropdown
Serious billing platforms (Spotify, Microsoft, Google, Shopify) expose **country/region** which deterministically sets currency + tax + payment methods. They avoid a free-floating currency dropdown decoupled from billing country.

### A.4 Tax/fraud reasons currency binds to billing country
- Digital-services VAT/GST requires location evidence (billing-address country, IP, BIN). https://www.fonoa.com/resources/blog/global-vat-and-gst-on-digital-services
- Billing-country vs card-issuing-country (BIN) matching is a primary fraud control. https://www.binsearchlookup.com/
- Regional pricing invites VPN/PPP arbitrage that must be controlled. https://payproglobal.com/how-to/set-up-regional-pricing/
- 2025-26 enforcement: streaming services now reject mismatched foreign cards (Argentina/India/Pakistan/Turkey). https://devrunners.com/blog/music-streaming-regional-pricing-risk/

### A.5 Stripe multi-currency primitives
- **`currency_options`** on a single Price = hand-set per-currency amounts (PPP/round-number), not FX. e.g. `currency=usd unit_amount=1000`, `currency_options[eur][unit_amount]=950`. https://docs.stripe.com/payments/checkout/localize-prices/manual-currency-prices
- **Precedence rule:** Adaptive Pricing does **not** apply when the customer's currency is already defined in `currency_options` — so hand-set currencies win, FX fills the long tail. (link above)
- **Test presentment** with `test+location_FR@example.com` style emails. (link above)
- **Multi-currency settlement** — collect/pay out in 135+ currencies without forced FX on payout. https://docs.stripe.com/payouts/multicurrency-settlement

### A.6 Locale-aware formatting
- Always use `Intl.NumberFormat(locale, { style:'currency', currency })`; never concatenate symbol+amount. https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat
- Arabic locales handle symbol placement, RTL marks, and Arabic-Indic digits automatically: `ar-EG` → `‏١٬٢٣٤٫٥٠ ج.م`, `ar-SA` → `‏١٬٢٣٤٫٥٠ ر.س`. https://watranslator.com/localizing-dates-numbers-currencies-arabic-users/

**Consensus:** bind billable currency to the **verified billing country**; auto-detect presentment by geo/IP; hand-set a small strategic set via `currency_options`, FX the rest; expose override as **country/region**; render via `Intl.NumberFormat`.

---

## B. Enterprise / contact-sales tier + negotiated pricing

### B.1 Presentation & self-serve↔sales boundary
- **Datadog** — "Contact Us" instead of price, "Multi-Year/Volume discounts available," "We can customize billing plans." Annual commitment = lowest unit price; on-demand ≈ 50% premium. https://www.datadoghq.com/pricing/
- **Snowflake** — on-demand at list (no minimum) vs capacity commitments (15-45% off, **$25k annual minimum**), custom terms via sales. https://www.finout.io/blog/the-complete-guide-to-snowflake-pricing-2025 · https://select.dev/posts/snowflake-pricing
- **HubSpot** — Enterprise list price is a floor + onboarding fee; real terms negotiated by sales. https://blog.hubspot.com/sales/hubspot-sales-hub-pricing
- **Boundary is an ACV decision:** self-serve card under ~$10K ACV; sales-led (contact sales, negotiated quote, security review) above ~$25K; hybrid between. https://salesmotion.io/blog/saas-gtm-strategy-plg-sales-led · https://productled.com/blog/state-of-b2b-saas-2025-report

### B.2 Stripe primitives for negotiated deals
- **Quotes** — `draft → open(finalize) → accepted`; accept auto-creates a subscription/schedule (recurring) or draft invoice (one-off); numbered + revisioned PDF; one-off live finalize needs Invoicing Plus. https://docs.stripe.com/quotes/overview · https://docs.stripe.com/api/quotes/accept
- **Inline custom Prices (`price_data` + custom `unit_amount`)** — charge a negotiated amount with NO catalog Price. https://docs.stripe.com/api/prices · https://docs.stripe.com/payments/checkout/pay-what-you-want
- **Payment Links** — shareable link for a fixed or pay-what-you-want amount (default max $10k). https://docs.stripe.com/payment-links/create
- **Invoicing** — `collection_method=send_invoice` + `days_until_due` (net terms); invoice items by price ID or raw amount; pay by card/ACH/bank transfer/wire with auto-reconciliation by invoice number. https://docs.stripe.com/invoicing/integration · https://docs.stripe.com/invoicing/bank-transfer
- **Subscription Schedules** — up to 10 phases (ramps/step-ups), backdating for migrations. https://docs.stripe.com/billing/subscriptions/subscription-schedules · https://docs.stripe.com/billing/subscriptions/backdating

### B.3 Recommended rep flow
- **Quote path (real deals):** build Quote w/ inline `price_data` → finalize (approval gate + PDF) → customer accepts → Stripe makes subscription/schedule or draft invoice → send invoice w/ net terms for PO/wire.
- **Payment Link path (simple one-off):** link against inline custom price → share → card/ACH.
- **Pure invoice (PO/wire):** Invoicing directly.

### B.4 Data model best practice
- **Snapshot the negotiated price** on the subscription (`unit_amount`, currency, interval, `is_custom=true`, nullable `public_price_ref`); keep negotiated amounts OUT of the public catalog (Stripe uses inline `price_data` for exactly this). https://docs.stripe.com/api/prices
- **Per-customer entitlements** (seats, SSO, SLA, dedicated support, residency) in a separate table decoupled from price; provisioning reads entitlements, not price.
- **Audit trail:** quote + revisions, who set the price, approval state, accepted-at, resulting Stripe IDs; anchor on `quote.finalized`/`quote.accepted` webhooks.

### B.5 Gateway-agnostic abstraction
- **Ports & adapters / hexagonal:** a `BillingProvider` port + `StripeAdapter`; normalize provider webhooks into internal domain events. https://journal.optivem.com/p/hexagonal-architecture-ports-and-adapters · https://endgrate.com/blog/adapter-pattern-use-cases-payment-gateway-integration
- Reference: **Sleet** (one interface over Stripe/Adyen/Braintree/…). https://github.com/BoltApp/sleet
- Interface ops: `startSelfServiceCheckout()`, `createPaymentLink(amount)`, `createInvoice(terms)`, `recordManualProvision()`.

### B.6 Security/approval
- Restrict custom-price creation to sales/finance behind an **approval workflow** (Quote draft→finalize is the gate). Never expose custom prices publicly (use inline `price_data`). Invoice fraud: virtual account numbers + auto-reconciliation keep banking details private. https://docs.stripe.com/invoicing/bank-transfer

---

## C. Intelligent onboarding + plan recommendation

### C.1 Question count / placement
- Ask the one intent question that changes the first-run experience; make it optional and **after** login, not a gate. Role/use-case flows lift activation 30-50%. https://jimo.ai/blog/saas-onboarding-checklist · https://www.candu.ai/blog/the-complete-guide-to-self-service-saas-onboarding
- **Notion** asks 3 post-signup questions (use-case, team size, role) to customize. https://tearthemdown.substack.com/p/notion-onboarding

### C.2 Single vs multi-select for "what matters most" — decisive
- Unbounded multi-select produces unusable data: Notion's feature-priority checkboxes averaged **6-8 selections → useless for prioritization**. https://cleverx.com/blog/multiple-choice-questions-design-best-practices-for-surveys/
- Proven fix = **"breadth then depth"**: "select all you use" (checkboxes) + "which ONE is most essential?" (radio).
- Option sweet spot: 4-8 (up to 10-12 if grouped). (same source)
- **→ For a recommendation-driving question: capped multi-select (max 3) with a top-1 flag / rank order, NOT unbounded multi-select.**

### C.3 Static mapping vs dynamic scoring
- Rule-based scorecards capture ~80% of value under ~1,000 customers; scoring is preferred **when multiple factors compete**. https://www.pecan.ai/blog/rule-based-vs-machine-learning-ai-which-produces-better-results/ · https://www.metabase.com/community-posts/rule-based-recommendations
- A plan recommendation depends on team size + multiple priorities ⇒ **transparent weighted scorer, not ML, not a static if-then.**

### C.4 "Recommended" badge — legitimate, with FTC guardrails
- Highlighting a tier is high-impact (anchoring/decoy lifts mid-tier 10-20%). https://www.potio.cc/blog/pricing-strategies-compromise-anchoring-decoy
- FTC dark-pattern lines: no fake urgency, **no deceptive preselected defaults**, no buried fees, no disguised ads; disclose material terms clearly. https://www.ftc.gov/reports/bringing-dark-patterns-light
- 2024 FTC/ICPEN/GPEN sweep active on subscription dark patterns ⇒ cancellation/downgrade must be as easy as upgrade. https://www.ftc.gov/news-events/news/press-releases/2024/07/ftc-icpen-gpen-announce-results-review-use-dark-patterns-affecting-subscription-services-privacy
- **Safe rules:** honest "Recommended based on your answers" copy; never auto-add the recommended (esp. higher) tier at checkout; keep all tiers visible.

### C.5 Friction benchmarks
- Single-step form conversion: 1 field ≈31.9%, 3 ≈23.1%, 5 ≈17%, 7 ≈11.4%, 10+ ≈6.9%; a **"5-7 cliff."** https://www.digitalapplied.com/blog/form-conversion-rate-benchmarks-2026-data-points
- Multi-step forms convert ~14% higher than single-step at equal field count; progress bars cut abandonment. (same source) · https://www.appcues.com/blog/user-onboarding-metrics-and-kpis
- Target per-step drop-off <20%. https://uxcam.com/blog/drop-off-rates/

**Recommendations:** account creation ≤3 fields; ≤3 personalization questions on their own steps with a progress bar; Q3 = capped multi-select (max 3) + top-1 flag; backend weighted scorer `score = w1·teamSizeFit + w2·priorityCoverage`; honest recommended badge, never preselected at checkout.
