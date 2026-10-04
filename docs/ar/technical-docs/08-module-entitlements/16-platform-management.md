# إدارة المنصة

عدادات حصص آمنة للتزامن مع التطبيق المجمّع، لقطات موارد التجربة، ودفتر أستاذ العمولة غير Connect لعمولات بوابة PayPal وPaymob.

تغطي إدارة المنصة البنية التحتية التشغيلية التي تحافظ على اتساق منصة SCRIPE متعددة المستأجرين عدداً: عدادات الحصص التي تمنع الإفراط في توفير الموارد، لقطات التجربة التي تتيح تطبيق التخفيض بدقة، ودفتر أستاذ العمولة الذي يتتبع إيرادات المنصة من بوابات الدفع غير Stripe Connect.

## ما هي إدارة المنصة؟

إدارة المنصة هي مجموعة كيانات النطاق المسؤولة عن تطبيق حدود موارد المستأجر (الحصص)، والتقاط حالة الموارد في بداية التجربة، وتتبع عمولات المنصة من مدفوعات بوابات PayPal وPaymob.

## كيان QuotaCounter

يتتبع QuotaCounter استخدام الموارد لكل مستأجر مع دعم اختياري للتطبيق المجمّع. يوجد صف واحد لكل مستأجر لكل نوع مورد (المسؤول، الدور، المستأجر الفرعي، مجموعة المستخدمين). يمنع نمط الحجز حالات السباق تحت طلبات الإنشاء المتزامنة.

| Field | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant this counter belongs to. |
| ResourceType | string (max 50) | Resource being tracked: "admin", "role", "subtenant", "usergroup". |
| Used | int | Number of confirmed resources (actual count after commit). |
| Reserved | int | Number of in-flight reservations (being created but not yet committed). |
| Max | int | Maximum allowed for this tenant. -1 = unlimited. |
| PoolRootTenantId | Guid? | Links to the root tenant of a pooled quota. Null = no pooling (per-tenant limit only). When set, the SUM of (Used + Reserved) across all counters sharing this root must not exceed PoolMax. |
| PoolMax | int | Maximum for the entire pool. Only meaningful on the root counter row. -1 = unlimited. |

## نمط الحجز الذري

نمط الحجز هو بروتوكول ثلاثي المراحل يمنع الإفراط في توفير الحصص حتى في ظل التزامن العالي.

```mermaid
graph TD
    A(["TryReserveSlotAsync — increment Reserved"])
    B["Create resource (e.g. new Admin)"]
    C(["Commit — increment Used, decrement Reserved"])
    D{{"Release on failure — decrement Reserved"}}
    A --> B
    B -->|"success"| C
    B -->|"failure"| D
```

> [!NOTE]
> يستخدم TryReserveSlotAsync زيادة ذرية على مستوى قاعدة البيانات للحقل Reserved. عند الفشل، الاستراتيجية fail-open للحفاظ على التوفر — يُحرر الحجز ويُسمح بالإنشاء مع تسجيل تحذير.

## أوضاع تطبيق الحصص

يدعم QuotaCounter وضعَي تطبيق يتحكم بهما PoolRootTenantId. التطبيق لكل مستأجر هو الافتراضي؛ التطبيق المجمّع يتيح مشاركة الموارد عبر هرمية المستأجر.

| Mode | Enforcement |
| --- | --- |
| Per-Tenant (PoolRootTenantId = null) | Each tenant is enforced independently: (Used + Reserved) < Max. |
| Pooled (PoolRootTenantId set) | SUM(Used + Reserved) across all rows sharing the same PoolRootTenantId must not exceed PoolMax (stored on the root's counter row). |

## كيان TrialSnapshot

يلتقط TrialSnapshot أعداد الموارد (المسؤول، الدور، المستأجر الفرعي، مجموعة المستخدمين) في اللحظة التي يبدأ فيها اشتراك التجربة. عند انتهاء التجربة، يقارن النظام الأعداد الحالية بالـ snapshot لتحديد ما إذا كان المستأجر قد وفّر موارد تتجاوز حدود الإصدار الأساسي.

| Field | Type | Description |
| --- | --- | --- |
| SubscriptionId | Guid | FK to the TenantSubscription this snapshot belongs to. |
| TenantId | Guid | The tenant this snapshot is for. |
| AdminCount | int | Number of admins at trial start. |
| RoleCount | int | Number of roles at trial start. |
| SubTenantCount | int | Number of sub-tenants at trial start. |
| UserGroupCount | int | Number of user groups at trial start. |
| CapturedAt | DateTime | UTC timestamp when the snapshot was captured. |

> [!TIP]
> يتيح TrialSnapshot فحص أمان تخفيض التجربة: إذا نما AdminCount من 2 (لقطة) إلى 8 (حالي) والإصدار بعد التجربة يسمح بـ 5 فقط، يمكن للنظام تشغيل إجراء OverflowPolicy.

## كيان CommissionLedgerEntry

يسجل CommissionLedgerEntry العمولات من مدفوعات بوابة غير Connect (PayPal, Paymob). لمدفوعات Stripe Connect، يتم تحصيل العمولات فوراً عبر application_fee_amount — هذا الكيان فقط لتدفقات البوابة التي تتطلب تحصيل عمولات مؤجلة.

| Field | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant whose user made the payment. |
| UserSubscriptionId | Guid | The UserSubscription that generated this commission. |
| PaymentTransactionId | Guid? | FK to the PaymentTransaction for this user payment. |
| CommissionInvoiceId | Guid? | FK to CommissionInvoice once invoiced. Null while Unbilled. |
| Gateway | PaymentGatewayType | Which gateway processed the payment (PayPal or Paymob). Not used for Stripe Connect — those use application_fee_amount directly. |
| GatewayTransactionId | string (max 255) | Gateway-specific transaction ID for reconciliation and deduplication. |
| GrossAmount | decimal (18,2) | Full amount paid by the user (arrived in the tenant's account). |
| CommissionRate | decimal (5,4) | Commission rate applied at the time of payment (e.g. 0.10 = 10%). |
| CommissionAmount | decimal (18,2) | Platform commission = GrossAmount × CommissionRate. |
| Currency | Currency enum | ISO 4217 currency code. Should match the tenant's billing currency. |
| Status | CommissionLedgerStatus | Lifecycle: Unbilled → Invoiced → Paid / Waived / WriteOff. |
| Notes | string? (max 1000) | Admin notes — used when waiving or writing off a commission. |

## تكامل تحليلات الإيرادات

يغذي دفتر أستاذ العمولة مباشرةً وحدة تحليلات الإيرادات للتقارير المالية على مستوى المنصة.

| Metric | Source |
| --- | --- |
| Total commission collected | SUM(CommissionLedgerEntry.CommissionAmount) WHERE Status = Paid |
| Unbilled commission exposure | SUM(CommissionLedgerEntry.CommissionAmount) WHERE Status = Unbilled |
| Tenant payout totals | TenantStripeAccount.TotalPayoutsAmount |
| Trial resource usage | TrialSnapshot compared to current QuotaCounter.Used at expiry |

## نقاط نهاية API

نقاط نهاية إدارة المنصة مقيدة بأدوار المسؤول الفائق. بيانات الحصص للقراءة فقط للمسؤولين القياسيين.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/platform/quotas` | سرد جميع عدادات الحصص (مع تصفية حسب المستأجر ونوع المورد) | JWT | `platform.view` |
| `GET` | `/api/v1/platform/quotas/{tenantId}/{resourceType}` | الحصول على عداد الحصة لمستأجر ونوع مورد محددين | JWT | `platform.view` |
| `POST` | `/api/v1/platform/quotas/reset` | إعادة ضبط عداد الحصة إلى الصفر أو إلى حد محدد | JWT | `platform.manage` |
| `GET` | `/api/v1/platform/trial-snapshots/{subscriptionId}` | الحصول على لقطة الموارد التجريبية المأخوذة عند بدء التجربة | JWT | `platform.view` |
| `GET` | `/api/v1/platform/commission-ledger` | سرد قيود دفتر العمولات (مع تصفية حسب المستأجر والبوابة والحالة) | JWT | `platform.view` |
| `PUT` | `/api/v1/platform/commission-ledger/{id}/waive` | التنازل عن قيد في دفتر العمولات مع إضافة ملاحظة المشرف | JWT | `platform.manage` |
| `GET` | `/api/v1/platform/dashboard` | الحصول على مقاييس ملخص لوحة معلومات إدارة المنصة | JWT | `platform.view` |

---

## See Also

- [Stripe Connect](../../technical-docs/08-module-entitlements)
- [الاشتراكات](../../technical-docs/08-module-entitlements)
- [محرك تحليلات الإيرادات](../../technical-docs/08-module-entitlements)
- [نظرة عامة على الاستحقاقات](../../technical-docs/08-module-entitlements)

