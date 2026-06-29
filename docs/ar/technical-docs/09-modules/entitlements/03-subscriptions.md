# الاشتراكات

ربط الوحدة بالإصدار مع إدارة دورة حياة كاملة، تسعير متعدد العملات، عروض ترويجية، تجارب، تخفيضات، سلوك انتهاء الصلاحية، وتصدير تحليلات متقدم.

تربط الاشتراكات الوحدات بالإصدارات (الخطط). لكل وحدة اشتراك أساسي يحدد إصداره، واختيارياً اشتراكات إضافية للقدرات الإضافية. يتعامل نظام الاشتراكات مع دورة الحياة الكاملة — مع دعم مدمج للتسعير متعدد العملات وتتبع الخصومات الترويجية.

## كيان الاشتراك

يربط TenantSubscription الوحدة بإصدار مع تتبع دورة الحياة. يدعم أنواع وحالات اشتراك متعددة.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| Type | enum | Base (primary), Trial, or AddOn |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for indefinite) |
| TrialEndsAt | DateTime? | When the trial period expires |
| GracePeriodEndsAt | DateTime? | Grace period end after trial/payment failure |
| ExpiryBehavior | enum | What happens on expiry: Fallback, Suspend, Downgrade |
| DowngradedFromEditionId | Guid? | If this is a fallback/downgrade subscription, the original edition ID |
| SuspensionReason | string? | Human-readable reason for suspension (e.g. 'Late payment') |
| Currency | enum | Billing currency for this subscription (USD, EUR, etc.) |
| BaseAmount | decimal | Edition base price locked at subscription time |
| TotalAmount | decimal | Final billed amount after adjustments |
| IsCustomPrice | bool | True if an admin set a custom negotiated price |
| PaymentGateway | enum | Which payment gateway manages this subscription (Stripe, PayPal, Paymob, Manual) |
| GatewaySubscriptionId | string? | Gateway subscription ID (e.g., Stripe sub_xxx) |
| GatewayCheckoutSessionId | string? | The hosted checkout session ID expected to pay for this subscription |
| ConcurrencyStamp | Guid | Optimistic concurrency stamp to prevent race conditions |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## دورة حياة الحالة

تنتقل الاشتراكات عبر سلسلة من الحالات خلال دورة حياتها:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## أنواع الاشتراكات

لكل اشتراك نوع يحدد دورة الفوترة وسلوكه:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## سلوك انتهاء الصلاحية

عندما ينتهي اشتراك، يحدد إعداد ExpiryBehavior ما يحدث بعد ذلك:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Subscription Operations

The subscription module supports a comprehensive set of lifecycle operations. Each operation transitions the subscription to a new state with full audit tracking.

### Assign Subscription

Create a new subscription linking a tenant to an edition. If the tenant already has an active subscription, the previous one is automatically cancelled. Supports optional currency, promo code, and expiry behavior parameters.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Upgrade & Downgrade

Tenants can move between editions. Upgrades apply immediately with the new edition's features taking effect right away. Downgrades check the OverflowPolicy first to handle resources that exceed new limits.

> [!WARNING]
> عند التخفيض، تحدد سياسة تجاوز الحدود للإصدار المستهدف ما يحدث للموارد التي تتجاوز الحدود الجديدة.

### تحليل تأثير التخفيض

قبل تغيير إصدار الوحدة، استخدم نقطة نهاية تأثير التخفيض لمعاينة الموارد التي ستتجاوز الحدود.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Trial Conversion

Trial subscriptions have a TrialEndDate. When a trial is upgraded to a paid plan, IsTrialConverted is set to true and the subscription transitions to the new type. If the trial expires without conversion, ExpiryBehavior determines what happens next.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## التجديد — نمط الصف الجديد (B2)

تُنشئ التجديدات صفاً جديداً في TenantSubscription بدلاً من الكتابة فوق السجل القائم (نمط Stripe). يتم تعليم الاشتراك القديم بحالة منتهي الصلاحية (IsActive=false)، بينما يُنشأ صف جديد بمعرّف جديد وتاريخ بدء جديد وتسعير مُعاد حسابه وتفاصيل العروض المنقولة. هذا يحفظ مسار تدقيق إيرادات كامل لكل دورة فوترة.

### مسار تدقيق الإيرادات

تُنتج كل دورة فوترة صفاً غير قابل للتغيير في قاعدة البيانات مع تسعير ثابت وقت التجديد. يتيح ذلك تقارير مالية دقيقة: اتجاهات MRR، تحليل الاشتراكات الملغاة حسب الفترة، وتتبع الاستردادات لكل دورة.

## تتبع انتهاء العرض الترويجي (A1)

عند تطبيق عرض ترويجي بمدة DurationDays > 0، يحسب النظام طابعاً زمنياً لـ PromotionExpiresAt. عند كل تجديد، يتحقق المعالج مما إذا كان UtcNow > PromotionExpiresAt — إذا انتهى العرض، يُزال الخصم ولا يُنقل إلى صف الاشتراك الجديد.

## التزامن التفاؤلي (E1)

يحتوي كل TenantSubscription على ConcurrencyStamp (Guid) مع [ConcurrencyCheck]. يُحدَّث الطابع عند كل عملية كتابة. يمنع ذلك حالات التسابق — مثل إلغاء متزامن + مهمة تسوية — عبر طرح DbUpdateConcurrencyException عند حدوث تصادم.

## التحقق من المدخلات (G1)

تمتلك جميع أوامر الاشتراك الثمانية مدققات FluentValidation مخصصة. تستخدم المدققات ILocalizer لرسائل خطأ مترجمة (EN + AR). تشمل القواعد: لا يمكن التجديد كتجريبي، مبالغ استرداد موجبة، حدود طول النصوص.

## التكامل عبر الوحدات (H1)

تنشر أحداث دورة حياة الاشتراك أحداث نطاق تستهلكها وحدة الهوية. عند تعليق اشتراك، يتم تعطيل جميع مسؤولي الوحدة مع DeactivationReason='SubscriptionSuspended'. عند الاستئناف، يُعاد تفعيل المسؤولين المعطلين بسبب التعليق فقط.

> [!TIP]
> ثلاثة أسباب للتعطيل: 'يدوي' (لا يُعاد تفعيله تلقائياً)، 'SubscriptionSuspended' (يُعاد تفعيله عند الاستئناف)، 'SubscriptionExpired' (يُعطَّل عند انتهاء الصلاحية).

## نقاط نهاية API

يقدم وحدة تحكم الاشتراكات 13 نقطة نهاية تغطي دورة حياة الاشتراك الكاملة:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | List all subscriptions (paginated, filterable by status/type/tenant) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Get subscription details by ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Create a new subscription (assign tenant to edition with currency/promo) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Upgrade to a higher edition | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Downgrade to a lower edition (checks OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Preview downgrade impact before executing | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Suspend subscription (block tenant access) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Resume a suspended subscription | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Cancel subscription permanently | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Renew an expiring subscription | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Get the active subscription for a specific tenant | JWT | `subscriptions.view` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الإصدارات](../../technical-docs/09-modules/entitlements)
- [تجاوزات الميزات](../../technical-docs/09-modules/entitlements)

