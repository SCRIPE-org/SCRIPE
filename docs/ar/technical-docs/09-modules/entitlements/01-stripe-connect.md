# ربط Stripe والعمولات

وثائق مفصلة لتأهيل المستأجرين، والحسابات المخصصة، وتقسيم المدفوعات، وإدارة عمولات المنصة.

توفر وحدة Stripe Connect إمكانية الفوترة متعددة المستأجرين. وهي تمكن مستأجري المنصة من ربط حسابات Stripe الخاصة بهم لتلقي المدفوعات من عملائهم. كما تدعم محرك عمولات منصة مؤتمت لجمع الرسوم على معاملات المستأجرين.

## سير عمل تأهيل المستأجرين

يتأهل المستأجرون إلى مركز الدفع باستخدام تدفق تأهيل الخدمة الذاتية OAuth أو Custom.

### Step 1: إطلاق التأهيل

ينقر مدير المستأجر على 'ربط Stripe' في لوحة التحكم، مما يرسل أمراً لاسترداد رابط تأهيل صالح لمرة واحدة.

### Step 2: التحقق من Stripe

يتم توجيه المستأجر إلى بوابة تأهيل Stripe للتحقق من تفاصيل أعماله وحساباته البنكية وحالة الامتثال.

### Step 3: تفعيل الحساب

عند الاكتمال، يعيد Stripe التوجيه إلى SCRIPE. يلتقط معالج أحداث الويب تحديثات الحساب ويفعل حالة بوابة دفع المستأجر.

## محرك عمولات المنصة

جمع رسوم المعاملات على مبيعات المستأجر ديناميكياً من خلال نظام محاسبة يعتمد على دفتر الأستاذ المالي.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## نقاط نهاية مركز الدفع

يتم إدارة نقاط النهاية لربط Stripe وعمولات المنصة بواسطة StripeConnectController و TenantStripeConnectController و CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | بدء جلسة تأهيل Stripe Connect للمستأجر | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | استرجاع حالة حساب المستأجر المتصل الحالية وحالة عوائده المالية | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | الحصول على الإحصاءات العامة والاتجاهات والإجماليات لعمولات المنصة | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | قائمة فواتير عمولات النظام مع فلاتر الحالة | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | الإعفاء عن فاتورة عمولة مستأجر معينة (تُعلم كمدفوعة) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | إطلاق محاولة خصم يدوية فورية لفاتورة عمولة المستأجر | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [محرك الفوترة](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

