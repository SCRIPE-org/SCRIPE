# بوابة المطور

DeveloperProfile وAppSubmission وDeveloperPayout — الكيانات الثلاثة التي تُشغّل الجانب الخاص بالمطور في سوق SCRIPE.

تغطي بوابة المطور كل شيء من تسجيل حساب المطور إلى نشر التطبيقات وتلقي مدفوعات تقاسم الإيرادات. تعمل ثلاثة كيانات معاً: DeveloperProfile (الهوية وتفاصيل الدفع)، AppSubmission (خط أنابيب مراجعة الإصدارات)، وDeveloperPayout (سجلات التسوية).

## كيان DeveloperProfile

يمثل مطوراً (مستأجراً) مسجلاً لنشر التطبيقات على السوق. يمكن لكل مستأجر امتلاك ملف مطور واحد فقط. يتطلب التحقق من قِبل مسؤولي المنصة قبل أن يتمكن المطور من نشر التطبيقات المدفوعة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant that owns this developer profile |
| DeveloperName | string | Public display name of the developer / organization |
| Website | string | Developer's website URL for branding and verification |
| SupportEmail | string | Email address for support inquiries from app users |
| Bio | string | Developer biography / description shown on the developer page |
| IsVerified | bool | Whether the developer has been verified by platform admins |
| StripeConnectAccountId | string | Stripe Connect account ID for receiving marketplace payouts |

> [!NOTE]
> يربط StripeConnectAccountId أرباح المطور في السوق بحسابه في Stripe Connect. تُحوَّل المدفوعات عبر Stripe's Connect Transfers API. يجب أن تكون IsVerified صحيحة قبل قبول القوائم المدفوعة.

## كيان AppSubmission

يمثل إرسال إصدار لقائمة تطبيق لمراجعة السوق. يمر كل إرسال عبر دورة حياة: Submitted → InAutomatedScan → InManualReview → Approved/Rejected. تؤدي الإرساليات المعتمدة فقط إلى نشر القائمة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing this submission belongs to |
| PluginVersionId | Guid | FK to the specific plugin version being submitted for review |
| Status | SubmissionStatus | Current status in the review pipeline (Submitted, InAutomatedScan, InManualReview, Approved, Rejected) |
| SubmittedAt | DateTime | UTC timestamp when the developer submitted this version for review |
| ReviewedAt | DateTime? | UTC timestamp when an admin completed the review (null if still pending) |

## كيان DeveloperPayout

يسجل دفعة تقاسم إيرادات للمطور لفترة محددة. تُحسب المدفوعات من عمولات الشراء وتُحوَّل إلى حساب Stripe Connect الخاص بالمطور.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| DeveloperProfileId | Guid | FK to the developer receiving this payout |
| Amount | decimal | Total payout amount after platform commission deduction |
| Currency | string | ISO 4217 currency code (e.g. "USD") |
| PeriodStart | DateTime | Start date of the payout period (inclusive) |
| PeriodEnd | DateTime | End date of the payout period (inclusive) |
| Status | PayoutStatus | Current payout status (Pending, Processing, Paid, Failed) |
| StripeTransferId | string | Stripe Transfer ID for reconciliation (empty until transfer is initiated) |

## تدفق إعداد المطور

التدفق الشامل من إنشاء الملف إلى تلقي أول دفعة.

```mermaid
graph TD
    register["Register Developer Profile"]
    verify{{"Admin Verification"}}
    stripe(["Connect Stripe Account"])
    publish(["Publish App Listing"])
    submit{{"Submit for Review"}}
    approved(["Listing Approved"])
    payout(["Receive Payout"])
    register -->|"profile created"| verify
    verify -->|"verified"| stripe
    stripe -->|"account connected"| publish
    publish -->|"version ready"| submit
    submit -->|"review passes"| approved
    approved -->|"sales accumulated"| payout
```

---

## See Also

- [نظرة عامة على السوق](../../technical-docs/20-module-marketplace)
- [قوائم التطبيقات والصور](../../technical-docs/20-module-marketplace)
- [مشتريات التطبيقات والتحليلات](../../technical-docs/20-module-marketplace)

