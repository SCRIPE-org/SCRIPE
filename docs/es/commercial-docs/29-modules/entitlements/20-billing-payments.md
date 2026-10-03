# Facturación y Pagos

Facturación con tecnología de Stripe con pago de autoservicio, facturación automatizada, cobro en 4 etapas, soporte multidivisa y analítica de ingresos.

### 💳 Pago de Autoservicio

Los inquilinos se suscriben y pagan al instante a través del checkout alojado en Stripe, sin pasos manuales.

### 📄 Facturación Automatizada

Cada pago genera una factura numerada y descargable con partidas y detalles fiscales.

### 🔁 Gestión Inteligente de Cobro

Recuperación de pagos fallidos en 4 etapas con correos graduados, periodos de gracia y respaldo automático.

### 📊 Panel de Ingresos

MRR, ARR, tasa de abandono y puntuación de salud de la plataforma en tiempo real a partir de sus datos de facturación.

### 🌍 Multidivisa

28 monedas admitidas por Stripe con gestión integrada de decimales especiales.

### 🔗 Enlaces de Pago

¿Ventas corporativas? Genere enlaces de pago de Stripe para acuerdos personalizados sin sesión de pago.

## Tres Modos de Pago

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## Gestión Automatizada de Facturas

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## Recuperación de Cobros en 4 Etapas

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## Analítica de Ingresos

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## Opciones de Exportación

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [Resumen de Derechos](../../commercial-docs/29-modules/entitlements)
- [Gestión de Suscripciones](../../commercial-docs/29-modules/entitlements)

