# Facturation et Paiements

Facturation propulsée par Stripe avec paiement en libre-service, facturation automatisée, relance en 4 étapes, support multidevise et analytique des revenus.

### 💳 Paiement en Libre-Service

Les locataires s'abonnent et paient instantanément via le paiement hébergé Stripe — aucune étape manuelle.

### 📄 Facturation Automatisée

Chaque paiement génère une facture numérotée et téléchargeable avec détails des postes et taxes.

### 🔁 Relance Intelligente

Récupération des paiements échoués en 4 étapes avec e-mails gradués, périodes de grâce et repli automatique.

### 📊 Tableau de Bord des Revenus

MRR, ARR, taux d'attrition et score de santé de la plateforme en temps réel depuis vos données de facturation.

### 🌍 Multidevise

28 devises prises en charge par Stripe avec gestion intégrée des décimales spéciales.

### 🔗 Liens de Paiement

Ventes d'entreprise ? Générez des liens de paiement Stripe pour des accords sur mesure sans session de paiement.

## Trois Modes de Paiement

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## Gestion Automatisée des Factures

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## Récupération des Relances en 4 Étapes

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## Analytique des Revenus

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## Options d'Exportation

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [Aperçu des Droits (Entitlements)](../../commercial-docs/29-modules/entitlements)
- [Gestion des Abonnements](../../commercial-docs/29-modules/entitlements)

