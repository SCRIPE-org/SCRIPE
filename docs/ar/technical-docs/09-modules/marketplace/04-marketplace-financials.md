# المالية والعمولات

معالجة مشتريات متجر التطبيقات، وحساب الأرصدة، وعوائد المطورين المادية.

يتتبع النظام الفرعي المالي مشتريات التطبيقات، ويدير أرصدة المطورين، ويجمع عمولات المنصة، ويجدول العوائد المادية.

## نقاط النهاية المالية

يتم التعامل مع مالية متجر التطبيقات بواسطة AppFinancialsController والمهام الخلفية المؤتمتة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | استرجاع رصيد المطور، وإجمالي الأرباح، والرصيد غير المدفوع | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | قائمة سجل العوائد المادية للمطور المسجل | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | إطلاق طلب سحب مالي يدوي للأرباح غير المدفوعة | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | نقطة نهاية المدير لتشغيل معالجة العوائد المادية على دفعات | AdminOnly | `marketplace.financials.process_payouts` |

## سير عمل معالجة العوائد المادية

تقوم معالجة العوائد بتصفية الأرباح بشكل آمن وسلس.

### Step 1: تسجيل المعاملات

عندما يشتري مستأجر تطبيقاً، يتم إنشاء سجل معاملة. يتم تقسيم عمولة المنصة ويضاف المتبقي إلى رصيد المطور.

### Step 2: تجميع العوائد

يتم تشغيل مهمة PayoutBatchJob المجدولة لجمع جميع طلبات السحب المعتمدة ودمجها في دفعة تسوية واحدة.

### Step 3: تسوية الحسابات

يتم معالجة المدفوعات عبر Stripe Connect، حيث تُنقل الأرصدة إلى الحساب البنكي للمطور، ويُعاد ضبط الرصيد غير المدفوع.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)

