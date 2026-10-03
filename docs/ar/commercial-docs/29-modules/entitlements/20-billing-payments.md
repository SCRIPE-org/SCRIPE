# الفواتير والمدفوعات

فوترة مدعومة من Stripe مع دفع بالخدمة الذاتية وفواتير آلية واسترداد الدفع على 4 مراحل ودعم متعدد العملات وتحليلات الإيرادات.

### 💳 الدفع بالخدمة الذاتية

يشترك المستأجرون ويدفعون فوراً عبر دفع Stripe المستضاف دون خطوات فواتير يدوية.

### 📄 إصدار فواتير آلي

تُنشئ كل عملية دفع فاتورة مرقمة وقابلة للتنزيل تتضمن بنود وتفاصيل الضرائب.

### 🔁 المطالبات الذكية

استرداد المدفوعات الفاشلة على 4 مراحل مع رسائل بريد متدرجة وفترات سماح وتراجع تلقائي.

### 📊 لوحة تحكم الإيرادات

معدل الإيرادات الشهرية والسنوية المتكررة ومعدل التسرب ومؤشر صحة المنصة المباشر من بيانات الفوترة.

### 🌍 متعدد العملات

28 عملة مدعومة من Stripe مع معالجة الأصفار العشرية المدمجة.

### 🔗 روابط الدفع

مبيعات المؤسسات؟ أنشئ روابط دفع Stripe للصفقات المخصصة دون الحاجة لجلسة سداد.

## ثلاثة أوضاع للدفع

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## إدارة الفواتير الآلية

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## استرداد الدفع على 4 مراحل

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## تحليلات الإيرادات

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## خيارات التصدير

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [نظرة عامة على الصلاحيات](../../commercial-docs/29-modules/entitlements)
- [إدارة الاشتراكات](../../commercial-docs/29-modules/entitlements)

