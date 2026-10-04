# التسعير الديناميكي والمحاسبة بالقيد المزدوج

رحلة المستخدم لتكوين بطاقات الأسعار، رسوم الذروة، عروض الأسعار المشفرة، وتسويات دفتر الأستاذ المتوازن.

اربط عناصر الكتالوج بخوارزميات التسعير الديناميكي، أنشئ عروض أسعار مقاومة للتلاعب، وسوّ الحسابات بدفتر أستاذ متوازن.

> [!TIP]
> **النزاهة المالية الصارمة**
> 
> تطابق المدين والدائن الحسابي يضمن الامتثال الكامل والتدقيق الشامل لجميع المعاملات المالية.

## الخطوة 1: إنشاء بطاقات الأسعار ودفاتر متعددة العملات

تحديد الأسعار الأساسية بالساعة ودفاتر العملات وهياكل الفئات للموارد والخدمات.

## الخطوة 2: القواعد الديناميكية ورسوم أوقات الذروة

تطبيق قواعد تسعير شرطية بناءً على الوقت، فئة العميل، نافذة الحجز، والطلب الموسمي.

<!-- Rate Card Definition (POST /api/v1/pricing/rate-cards) -->
```json
{
  "name": "Standard Prime-Time Rate Card",
  "resourceKind": "Court.Tennis",
  "baseHourlyRate": 75.00,
  "currency": "USD",
  "modifiers": [
    {
      "name": "Peak Evening Surcharge",
      "type": "Percentage",
      "value": 25.0,
      "conditions": {
        "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "startTime": "18:00",
        "endTime": "22:00"
      }
    },
    {
      "name": "Member Tier Discount",
      "type": "Percentage",
      "value": -15.0,
      "conditions": {
        "customerTier": "GoldMember"
      }
    }
  ]
}
```

## الخطوة 3: عروض الأسعار المشفرة وتأكيد الدفع

إنشاء عروض أسعار موقعة بتشفير HMAC-SHA256 تمنع تلاعب الأسعار أثناء عملية الدفع.

## الخطوة 4: دفتر الأستاذ العام وشجرة الحسابات

ترحيل قيود المدين والدائن في حسابات معزولة مع فحوصات التوازن التلقائية.

## الخطوة 5: الفواتير، المدفوعات، وتسويات الأطراف المتعددة

إصدار فواتير ضريبية معتمدة، تحصيل المدفوعات، وتنفيذ تقسيم الإيرادات الآلي للشركاء.

<!-- Double-Entry Transaction Balance Sheet -->
```text
Transaction: TX-2026-8812 (Reservation Confirmation)
├── Debit:  Accounts Receivable (Asset 1100)        $93.75
└── Credit: Venue Booking Revenue (Revenue 4100)    $85.23
└── Credit: Sales Tax Payable (Liability 2200)       $8.52
─────────────────────────────────────────────────────────────
SUM DEBITS = $93.75 | SUM CREDITS = $93.75 (BALANCED: OK)
```

---

## See Also

- [الكتالوج ومحرك التسعير الذكي](../../technical-docs/06-module-catalog-pricing)
- [المالية وتسويات المدفوعات](../../technical-docs/07-module-finance)
- [هرمية المرافق والحجوزات المتزامنة](../../technical-docs/26-tutorials)

