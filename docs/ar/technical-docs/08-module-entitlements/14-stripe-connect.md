# Stripe Connect

تقسيم مدفوعات السوق عبر Stripe Connect Express — حسابات المستأجرين، سلسلة حل معدل العمولة، إدخالات دفتر الأستاذ، فوترة العمولات، استرداد الترقيات، والتنبيهات التشغيلية.

يتيح Stripe Connect نموذج تقسيم مدفوعات السوق في SCRIPE. عندما يعالج مستأجر مدفوعة مستخدم، تقوم المنصة تلقائياً بخصم عمولة عبر application_fee_amount من Stripe وتوجيه الصافي إلى حساب Stripe Express الخاص بالمستأجر.

## ما هو Stripe Connect؟

Stripe Connect هو بنية تحتية للمدفوعات متعددة الأطراف من Stripe. في SCRIPE، يدعم سوق B2B2C: يبيع المستأجرون الخطط لمستخدميهم، ويوجه Stripe المدفوعات، ويخصم محرك عمولات SCRIPE رسوم المنصة تلقائياً.

## بنية تقسيم المدفوعات

كل مدفوعة مستخدم تتدفق عبر Stripe، الذي يقسمها فوراً بين المستأجر والمنصة بناءً على معدل العمولة المحدد.

```mermaid
graph TD
    A["End Customer pays"]
    B(["Stripe collects total charge"])
    C{{"application_fee_amount deducted (commission)"}}
    D(["Net amount → Tenant's Stripe Express account"])
    E(["Platform holds commission in balance"])
    F["CommissionLedgerEntry created"]
    A --> B
    B --> C
    C --> D
    C --> E
    E --> F
```

## كيان TenantStripeAccount

يوجد صف TenantStripeAccount واحد لكل مستأجر. يتتبع معرف حساب Stripe، دورة حياة الإعداد، إمكانية الرسوم/المدفوعات، تجاوز معدل العمولة، وإحصائيات المدفوعات التراكمية.

| Field | Type | Description |
| --- | --- | --- |
| TenantId | Guid | FK to the tenant. Unique — one Stripe account per tenant. |
| StripeAccountId | string (max 255) | Stripe Connect account ID (acct_xxx). |
| AccountType | StripeAccountType enum | Express (recommended, Stripe-hosted dashboard) or Standard (full Stripe dashboard). |
| OnboardingStatus | ConnectOnboardingStatus enum | Lifecycle: NotStarted → Pending → Restricted → Complete. |
| ChargesEnabled | bool | Whether the account can accept charges (set by Stripe webhook). |
| PayoutsEnabled | bool | Whether the account can receive payouts (set by Stripe webhook). |
| OnboardingCompletedAt | DateTime? | When onboarding was fully completed (ChargesEnabled + PayoutsEnabled = true). |
| DisabledReason | string? (max 1000) | Reason if Stripe has restricted or disabled the account. |
| DefaultCurrency | string? (max 3) | Default currency for this Connect account (e.g. "usd"). |
| Country | string? (max 2) | Country code of the Connect account (e.g. "US", "GB"). |
| CommissionRate | decimal? (5,4) | Per-tenant commission rate override (0.00–1.00). Null = use edition or global default. |
| PayoutDelayDays | int | Payout delay in days. Default 7 (industry standard for fraud protection). |
| LastPayoutAt | DateTime? | When the last payout was sent to this tenant's bank account. |
| TotalPayoutsAmount | decimal (18,2) | Lifetime total payouts amount sent to this tenant. |
| TotalPayoutsCount | int | Lifetime total number of payouts sent. |
| IsFullyOnboarded | bool (computed) | True if Status = Complete AND ChargesEnabled AND PayoutsEnabled. Not persisted. |

## دورة حياة حالة الإعداد

تمر حسابات المستأجرين بعملية التحقق من الهوية KYC المُدارة من Stripe قبل أن تتمكن من قبول الرسوم أو استلام المدفوعات.

| Status | Meaning |
| --- | --- |
| NotStarted (0) | Tenant has not started Stripe Connect onboarding. |
| Pending (1) | Onboarding link generated; awaiting Stripe KYC/identity verification. |
| Restricted (2) | Partial onboarding — Stripe requires additional documents or information. |
| Complete (3) | Fully verified — ChargesEnabled and PayoutsEnabled are both true. |

## سلسلة حل معدل العمولة

يتم حل معدل العمولة الفعلي من الأكثر تحديداً إلى الأكثر عمومية. تفوز أول قيمة غير فارغة في السلسلة.

```mermaid
graph TD
    A(["TenantStripeAccount.CommissionRate (per-tenant override)"])
    %% A: تجاوز لكل مستأجر — يحدده مسؤول المنصة في لوحة إدارة Stripe Connect.
    B(["Edition.ConnectCommissionRate (per-edition rate)"])
    %% B: معدل لكل إصدار — مكوَّن على كيان Edition عبر حقل ConnectCommissionRate.
    C{{"ConnectPlatformSettings.GlobalCommissionRate (platform default)"}}
    %% C: إعداد افتراضي على مستوى المنصة — مخزن في صف النمط الفردي ConnectPlatformSettings.
    D["0.10 hardcoded fallback (only if singleton row missing)"]
    %% D: احتياطي مُشفر — 10% — يُستخدم فقط إذا كان صف النمط الفردي مفقوداً.
    A -->|"if null →"| B
    B -->|"if null →"| C
    C -->|"if missing →"| D
```

## ConnectPlatformSettings (نمط فردي)

يخزن صف واحد (المعرف: 00000001-0000-0000-0000-000000000001) الإعدادات الافتراضية للمنصة. الوصول دائماً عبر ConnectPlatformSettings.SingletonId.

> [!NOTE]
> يستخدم ConnectPlatformSettings نمط النمط الفردي: يوجد دائماً صف واحد بالضبط، يُعرَّف بثابت SingletonId المعروف. تعرض واجهة المسؤول هذا كنموذج إعدادات قابل للتعديل.

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| GlobalCommissionRate | decimal (5,4) | 0.10 | Platform-wide default commission rate (0–50%). Applied when no tenant override exists. |
| DefaultPayoutDelayDays | int | 7 | Default payout delay in days for newly created Connect accounts. Stripe minimum is 2. |
| ConnectEnabled | bool | true | Master switch — disables Stripe Connect platform-wide when set to false. |
| CommissionInvoiceThresholdAmount | decimal (10,2) | 50.00 | USD threshold triggering a mid-month commission invoice. Set 0 to disable threshold billing (monthly-only mode). |
| CommissionInvoiceGraceDays | int | 7 | Grace period (days) before an overdue commission invoice triggers tenant suspension. |

## دفتر الأستاذ والفوترة

ثلاثة كيانات تشكل نظام محاسبة العمولات. لمدفوعات Stripe Connect، يتم تحصيل العمولات فوراً. للبوابات غير Connect، يتم تتبعها في CommissionLedgerEntry وفوترتها شهرياً أو عند الحد.

| Entity | Purpose |
| --- | --- |
| CommissionLedgerEntry | One row per payment. Stores TenantId, GrossAmount, CommissionAmount, CommissionRate, CommissionStatus, PaymentGatewayType, and GatewayTransactionId. |
| CommissionInvoice | Monthly (or threshold-triggered) invoice for non-Connect gateway commissions. Format: CINV-{YYYY}-{NNNNN}. Statuses: Draft → Finalized → Paid / Overdue. |
| ConnectPlatformSettings | Singleton row storing platform-wide defaults. Always accessed via ConnectPlatformSettings.SingletonId. |

## مشغلات فاتورة العمولة

يتم إنشاء صفوف CommissionInvoice بواحد من ثلاثة مشغلات، قابلة للتكوين في ConnectPlatformSettings.

| Trigger | When |
| --- | --- |
| Monthly (0) | Scheduled 1st-of-month rollup via background job. |
| Threshold (1) | Unbilled commission exceeded CommissionInvoiceThresholdAmount (e.g. $50). |
| Manual (2) | Super admin manually triggered invoice generation from the admin panel. |

## استرداد الترقيات (تطبيق FirstTimeOnly)

يسجل PromotionRedemption كل استخدام لرمز ترقية عند تفعيل التسجيل. لأن SCRIPE ينشئ Stripe Customer جديد لكل تسجيل، تخزن SCRIPE تجزئة SHA-256 لبريد المشترك الإلكتروني لتطبيق ترقيات FirstTimeOnly محلياً.

| Field | Type | Description |
| --- | --- | --- |
| PromotionId | Guid | FK to the EditionPromotion that was redeemed. |
| TenantId | Guid | The tenant that redeemed the promotion at activation time. |
| EmailHash | string (64) | SHA-256 hex-encoded lowercase hash of the subscriber's email. Never stores raw email — used for FirstTimeOnly checks. |
| RedeemedAt | DateTime | UTC timestamp when the promotion was redeemed at checkout. |

> [!NOTE]
> يتم الحذف الصارم لصفوف PromotionRedemption بعد 12 شهراً. لا تُخزن عناوين البريد الإلكتروني الخام — فقط تجزئة SHA-256 بالتنسيق السداسي العشري.

## التنبيهات التشغيلية

OperationalAlert هو جدول للرسائل الميتة للأحداث التي تتطلب مراجعة بشرية. كل تنبيه يطلق أيضاً بريداً إلكترونياً للعمليات عبر صندوق الصادر.

| Alert Type | Trigger Condition |
| --- | --- |
| WebhookDeadLetter | A Stripe webhook event was permanently unprocessable after all retries. |
| StaleSessionCompleted | A non-current checkout session completed (possible duplicate payment). |
| PromoFirstTimeViolation | FirstTimeOnly promo redeemed by an email address with a prior redemption. |
| PermissionSyncFailed | SubscriptionChangedEvent permission sync failed after all retries. |
| PromoSyncFailed | Stripe promo code sync failed after all retries. |
| ReaperSkippedPaidSignup | Reaper found a completed Stripe session but skipped it — handed to sweep job. |

| Field | Type | Description |
| --- | --- | --- |
| Type | string (max 100) | Alert type identifier for admin panel filtering and runbook lookup. |
| Severity | int | 1 = Info, 2 = Warning, 3 = Error, 4 = Critical. |
| Title | string (max 300) | Short human-readable title for the alert list view. |
| Detail | string? (max 2000) | Detailed description including context identifiers. |
| RecommendedAction | string? (max 1000) | Actionable runbook text shown inline in the admin panel (U17). |
| PayloadJson | string? | Raw JSON payload for debugging (e.g. full Stripe event body). Null when not applicable. |
| Status | AlertStatus enum | Open (1), Acknowledged (2), Resolved (3). |
| CreatedAt | DateTime | UTC timestamp when the alert was created. |
| ResolvedAt | DateTime? | UTC timestamp when the alert was resolved. Null = not yet resolved. |
| ResolvedBy | string? (max 256) | Username or admin ID of who resolved the alert. |

## التكوين

يتطلب Stripe Connect مفتاحَي سر للـ webhook: مفتاح webhook القياسي لأحداث اشتراك SaaS، ومفتاح Connect webhook لأحداث مستوى الحساب.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_live_...",
    "PublishableKey": "pk_live_...",
    "WebhookSecret": "whsec_...",
    "ConnectWebhookSecret": "whsec_connect_..."
  }
}
```

## نقاط نهاية API

نقاط نهاية إدارة Connect مقيدة بأدوار المسؤول الفائق. روابط الإعداد الموجهة للمستأجر تتولد لكل مستأجر وتكون للاستخدام مرة واحدة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/connect/accounts` | تسجيل حساب Stripe Connect Express جديد لمستأجر | JWT | `connect.manage` |
| `GET` | `/api/v1/connect/accounts/{tenantId}` | الحصول على حالة حساب Stripe وتفاصيل التهيئة للمستأجر | JWT | `connect.view` |
| `POST` | `/api/v1/connect/accounts/{tenantId}/onboarding-link` | إنشاء رابط تهيئة Stripe Connect للاستخدام مرة واحدة للمستأجر | JWT | `connect.manage` |
| `GET` | `/api/v1/connect/commission-ledger` | سرد قيود دفتر حسابات العمولات (مع تصفية حسب المستأجر والحالة والبوابة) | JWT | `connect.view` |
| `GET` | `/api/v1/connect/commission-invoices` | سرد فواتير العمولات (مع تصفية حسب المستأجر والحالة والمشغل) | JWT | `connect.view` |
| `POST` | `/api/v1/connect/commission-invoices/generate` | تشغيل توليد فاتورة عمولة يدوياً لمستأجر | JWT | `connect.manage` |
| `GET` | `/api/v1/connect/settings` | الحصول على كائن الإعدادات الفردي ConnectPlatformSettings | JWT | `connect.manage` |
| `PUT` | `/api/v1/connect/settings` | تحديث إعدادات Stripe Connect على مستوى المنصة | JWT | `connect.manage` |
| `GET` | `/api/v1/connect/alerts` | سرد كافة التنبيهات التشغيلية (مع تصفية حسب النوع والحالة والخطورة) | JWT | `connect.view` |
| `PUT` | `/api/v1/connect/alerts/{id}/resolve` | تأكيد أو معالجة تنبيه تشغيلي مع إضافة ملاحظة حل | JWT | `connect.manage` |

---

## See Also

- [محرك الفوترة](../../technical-docs/08-module-entitlements)
- [الاشتراكات](../../technical-docs/08-module-entitlements)
- [إدارة المنصة](../../technical-docs/08-module-entitlements)
- [نظام خطافات الويب (Webhook)](../../technical-docs/14-module-integrations)

