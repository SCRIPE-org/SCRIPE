# Abrechnung & Zahlungen

Stripe-basierte Abrechnung mit Self-Service-Checkout, automatisierter Rechnungsstellung, 4-stufigem Mahnwesen, Multi-Währungs-Support und Umsatzanalysen.

### 💳 Self-Service-Checkout

Mandanten abonnieren und zahlen sofort über den von Stripe gehosteten Checkout – ohne manuelle Rechnungsschritte.

### 📄 Automatisierte Rechnungsstellung

Jede Zahlung generiert eine nummerierte, herunterladbare Rechnung mit Einzelposten und Steuerdetails.

### 🔁 Intelligentes Mahnwesen

4-stufige Wiederherstellung fehlgeschlagener Zahlungen mit gestaffelten E-Mails, Nachfristen und automatischem Fallback.

### 📊 Umsatz-Dashboard

Echtzeit-MRR, ARR, Abwanderungsrate und Plattform-Gesundheitswert aus Ihren Abrechnungsdaten.

### 🌍 Mehrwährungsfähig

28 von Stripe unterstützte Währungen mit integrierter Null- und Dreidezimalstellen-Verarbeitung.

### 🔗 Zahlungslinks

Enterprise-Vertrieb? Generieren Sie Stripe-Zahlungslinks für individuelle Abschlüsse ohne Checkout-Sitzung.

## Drei Checkout-Modi

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## Automatisierte Rechnungsverwaltung

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## 4-stufige Mahnwesen-Wiederherstellung

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## Umsatzanalysen

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## Exportoptionen

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/29-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/29-modules/entitlements)

