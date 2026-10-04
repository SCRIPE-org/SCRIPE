# مشتريات التطبيقات والتحليلات

AppPricing وAppPurchase وAppInstallCount — الكيانات الثلاثة التي تتعامل مع نماذج التسعير وسجلات المعاملات ولقطات مقاييس التثبيت اليومية.

تشكّل المشتريات والتحليلات العمود الفقري التجاري للسوق. يُحدد AppPricing كيفية تحقيق الدخل من التطبيق؛ يسجل AppPurchase كل معاملة؛ ويوفر AppInstallCount لقطات يومية للوحات بيانات المطورين.

## كيان AppPricing

يُعرّف تهيئة التسعير لقائمة تطبيق. يوجد سجل AppPricing واحد لكل قائمة (علاقة واحد-لواحد). يدعم ستة نماذج تسعير.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing this pricing belongs to |
| Model | PricingModel | The pricing model (Free, PaidOnce, Subscription, Freemium, PerSeat, UsageBased) |
| Price | decimal | Base price in the specified currency (0 for free apps) |
| Currency | string | ISO 4217 currency code for the price (e.g. "USD") |
| TrialDays | int | Number of trial days before payment is required (0 = no trial) |

> [!NOTE]
> خيارات PricingModel: Free (السعر=0، لا يلزم شراء)، PaidOnce (دفعة واحدة، وصول دائم)، Subscription (فوترة متكررة)، Freemium (مستوى مجاني + ترقيات مدفوعة)، PerSeat (السعر × عدد المسؤولين)، UsageBased (مُقاس عبر Stripe Meters).

## كيان AppPurchase

يسجل معاملة شراء عندما يشتري مستأجر تطبيقاً مدفوعاً أو يثبته. يتتبع المبلغ المدفوع والعملة وحالة المعاملة للتقارير المالية وحسابات مدفوعات المطور.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the purchased app listing |
| TenantId | Guid | Tenant that made the purchase |
| PurchaseDate | DateTime | UTC date and time when the purchase was completed |
| AmountPaid | decimal | Total amount charged (after any discounts or trials) |
| Currency | string | ISO 4217 currency code (e.g. "USD", "EUR") |
| Status | string | Payment status (Completed, Refunded, Pending) |

## كيان AppInstallCount

لقطة يومية لمقاييس التثبيت لقائمة تطبيق. تُستخدم من قِبل لوحة التحليلات لعرض مخططات اتجاه التثبيت وحساب معدلات النمو بمرور الوقت.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing being tracked |
| Date | DateTime | The date this snapshot represents (UTC, time component = 00:00:00) |
| NetInstalls | int | Net new installs on this date (installs minus uninstalls) |
| TotalActiveInstalls | int | Total number of active installations as of end-of-day |

> [!TIP]
> تُنشأ سجلات AppInstallCount بواسطة مهمة خلفية ليلية تحسب NetInstalls (التثبيتات - إلغاء التثبيتات) وTotalActiveInstalls من بيانات AppPurchase وتثبيت المكون لكل قائمة.

## تدفق الشراء

التدفق الشامل من تصفح الكتالوج إلى تثبيت المكون وتحديث التحليلات.

```mermaid
graph LR
    browse["Browse Catalog"]
    trial(["Start Trial"])
    checkout{{"Checkout"}}
    paid(["Purchase Recorded"])
    install(["Plugin Installed"])
    count["Install Count Updated"]
    browse -->|"free trial"| trial
    browse -->|"paid app"| checkout
    trial -->|"trial expires"| checkout
    checkout -->|"payment success"| paid
    paid -->|"triggers install"| install
    install -->|"daily snapshot"| count
```

---

## See Also

- [نظرة عامة على السوق](../../technical-docs/20-module-marketplace)
- [بوابة المطور](../../technical-docs/20-module-marketplace)
- [قوائم التطبيقات والصور](../../technical-docs/20-module-marketplace)

