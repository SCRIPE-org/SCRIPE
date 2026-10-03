# Биллинг и Платежи

Биллинг на базе Stripe с самообслуживанием при оформлении заказа, автоматическим выставлением счетов, 4-этапным урегулированием задолженности, поддержкой нескольких валют и аналитикой доходов.

### 💳 Оформление заказа в режиме самообслуживания

Арендаторы подписываются и платят мгновенно через оформление заказа на Stripe без ручных операций со счетами.

### 📄 Автоматическое выставление счетов

Каждый платеж формирует пронумерованный счет для скачивания с позициями и налоговыми реквизитами.

### 🔁 Умное урегулирование задолженности

4-этапное восстановление неудачных платежей с поэтапными письмами, льготными периодами и автопереходом.

### 📊 Панель мониторинга доходов

MRR, ARR, коэффициент оттока и оценка здоровья платформы в реальном времени на основе данных биллинга.

### 🌍 Мультивалютность

28 валют, поддерживаемых Stripe, со встроенной обработкой валют без десятичных знаков.

### 🔗 Платежные ссылки

Корпоративные продажи? Создавайте платежные ссылки Stripe для индивидуальных сделок без сеанса оформления заказа.

## Три режима оформления заказа

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## Автоматизированное управление счетами

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## 4-этапное урегулирование задолженности

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## Аналитика доходов

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## Параметры экспорта

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [Обзор прав доступа](../../commercial-docs/29-modules/entitlements)
- [Управление подписками](../../commercial-docs/29-modules/entitlements)

