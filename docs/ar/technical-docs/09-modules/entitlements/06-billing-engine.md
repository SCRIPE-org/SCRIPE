# محرك الفوترة

معالجة المدفوعات متعددة البوابات مع دعم Stripe وPayPal وPaymob مع الدفع الذاتي وروابط الدفع وبوابة العملاء ومزامنة الحالة عبر Webhooks.

يدير محرك الفوترة دورة حياة الاشتراكات في SCRIPE من خلال بنية دفع مستقلة عن المزود. يدعم ثلاث بوابات دفع (Stripe وPayPal وPaymob) وثلاثة أنماط اشتراك: الخدمة الذاتية (المستأجر يختار خطة ويدفع عبر البوابة المحددة)، والتواصل مع المبيعات (المدير ينشئ رابط دفع للصفقات المؤسسية)، والتعيين اليدوي (المدير يعين خطة بدون دفع). تتم مزامنة جميع أحداث الدفع عبر Webhooks الخاصة بكل بوابة.

## تجريد IPaymentGateway

نظام الدفع مبني على واجهة IPaymentGateway في Core.Application مع IPaymentGatewayResolver الذي يختار المزود المناسب ديناميكياً لكل مستأجر. ثلاثة تطبيقات نشطة: StripePaymentGateway (عالمي، متكرر، بوابة فوترة)، PayPalPaymentGateway (دولي، يعتمد على OAuth2)، وPaymobPaymentGateway (منطقة الشرق الأوسط وشمال أفريقيا، ترميز البطاقات). تُسجل البوابات كخدمات DI مفتاحية وتُحل في وقت التشغيل.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## ثلاثة أنماط اشتراك

كل عملية تهيئة مستأجر تتبع أحد المسارات الثلاثة. يتم اختيار النمط بناءً على ما إذا كان الإصدار يحتوي على IsSelfServiceEnabled أو IsContactSalesOnly.

### الخدمة الذاتية (آلي)

يختار المستأجر إصداراً ودورة فوترة في لوحة الإدارة. يحدد SCRIPE بوابة الدفع المناسبة (عبر تجاوز المستأجر أو الافتراضي العام)، وينشئ جلسة دفع، ويعين حالة الاشتراك إلى PendingPayment، ويعيد توجيه المستأجر إلى صفحة الدفع المستضافة. عند نجاح الدفع، يُفعّل SCRIPE الاشتراك تلقائياً عبر Webhook.

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B(["POST /billing/checkout-session"])
    C(["Stripe Checkout Session created"])
    D{{"TenantSubscription → PendingPayment"}}
    E["Tenant redirected to Stripe Checkout"]
    F(["checkout.session.completed webhook"])
    G["HMAC signature verified"]
    H(["TenantSubscription → Active ✅"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### التواصل مع المبيعات (بمساعدة المدير)

للصفقات المؤسسية أو المخصصة السعر، ينشئ المدير اشتراكاً مع رابط دفع عبر البوابة المحددة. ينشئ SCRIPE رابط دفع قابل لإعادة الاستخدام يرسله المدير للعميل. نفس تدفق Webhook يُفعّل الاشتراك بمجرد الدفع.

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B(["POST /billing/payment-link"])
    C(["Stripe Payment Link created"])
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F(["Same webhook flow as self-service"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### التعيين اليدوي (تخطي الدفع)

للشركاء أو الحسابات الداخلية أو الفترات التجريبية المجانية، يعين المدير الإصدار مباشرة. لا يحدث أي تفاعل مع البوابة — يتم تعيين الاشتراك كـ Active فوراً. استخدم هذا للإصدارات المجانية أو المستأجرين الداخليين أو الصفقات المتفاوض عليها يدوياً.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## معالجات Webhook

لكل بوابة نقطة نهاية Webhook خاصة بها مع تحقق توقيع خاص بالمزود. Stripe يستخدم HMAC-SHA256 في POST /api/stripe-webhooks، PayPal يستخدم تحقق توقيع الإرسال في POST /api/paypal-webhooks، وPaymob يستخدم HMAC-SHA512 في POST /api/paymob-webhooks. جميع المعالجات ترسل إلى أوامر AstraFlow mediator للمعالجة.

| Event Type | Handler Action |
| --- | --- |
| [checkout.session.completed] | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
| [customer.subscription.updated] | Sync status (active/past_due/canceled/unpaid) |
| [customer.subscription.deleted] | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> جميع معالجات Webhook متكررة آمنة — معالجة نفس الحدث مرتين ليس لها آثار جانبية. يتم فحص معرفات معاملات البوابة قبل إنشاء سجلات جديدة. هذا يحمي من ضمان التسليم مرة واحدة على الأقل من جميع المزودين.

## العمليات المتكررة الآمنة

جميع معالجات Webhook متكررة آمنة — معالجة نفس الحدث مرتين ليس لها آثار جانبية. يتم فحص معرفات معاملات البوابة قبل إنشاء سجلات جديدة. هذا يحمي من ضمان التسليم مرة واحدة على الأقل من جميع المزودين.

## التكوين

كل بوابة مُكوّنة في appsettings.json تحت قسمها الخاص (Stripe وPayPal وPaymob). قسم PaymentGateways يتحكم في البوابات المُفعّلة والافتراضي العام وما إذا كان يمكن للمستأجرين تجاوز اختيار البوابة. استخدم مفاتيح Sandbox/Test للتطوير.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://admin.scripe.org/billing/success",
    "CancelUrl": "https://admin.scripe.org/billing/cancel"
  }
}
```

## بوابة الفوترة (Stripe فقط)

بمجرد أن يكون لدى المستأجر اشتراك Stripe نشط، يمكنه إدارة الفوترة عبر بوابة عملاء Stripe المستضافة. هذه الميزة حصرية لـ Stripe — اشتراكات PayPal وPaymob تعرض إرشادات إدارة خاصة بالبوابة بدلاً من ذلك. واجهة المستخدم تخفي زر البوابة تلقائياً للبوابات غير Stripe.

## حقول الخدمة الذاتية للإصدار

حقلان في كيان الإصدار يتحكمان في نمط الدفع المتاح: IsSelfServiceEnabled (المستأجر يمكنه الدفع بدون الاتصال بالمبيعات) وIsContactSalesOnly (زر الدفع يعرض 'تواصل مع المبيعات' ويُفعّل تدفق رابط الدفع بدلاً من ذلك).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## معالجة العملات ذات الصفر العشري

يتضمن SCRIPE أداة CurrencyHelper التي تحول المبالغ بشكل صحيح للعملات ذات الصفر العشري (JPY وKWD وBHD وغيرها). العملات العادية (USD وEUR وSAR وغيرها) تُضرب في 100 للتحويل إلى أصغر وحدة. العملات ذات الصفر العشري تُمرر كما هي. ينطبق هذا عبر جميع البوابات.

## نقاط النهاية API

يوفر BillingController خمس نقاط نهاية تحت /api/v1/billing، بالإضافة إلى إدارة البوابات في /api/v1/payment-gateways:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | إنشاء جلسة دفع عبر بوابة الدفع المحددة (يدعم معامل GatewayOverride) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | إنشاء رابط دفع عبر البوابة المحددة (تدفق التواصل مع المبيعات) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | إنشاء جلسة بوابة عملاء Stripe (Stripe فقط، يُرجع خطأ للبوابات الأخرى) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | إلغاء اشتراك البوابة (يحدد البوابة الصحيحة من حقل PaymentGateway في الاشتراك) | JWT | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | لوحة الإيرادات (MRR وARR والتسرب والاتجاهات — مجمعة عبر جميع البوابات) | JWT | `billing.view` |
| `POST` | `/api/stripe-webhooks` | [Stripe webhook receiver — no auth, HMAC-verified] | HMAC | -- |

---

## See Also

- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [نظام خطافات الويب (Webhook)](../../technical-docs/03-features)

