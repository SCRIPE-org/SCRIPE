# رحلة التسعير والمالية

دليل متقدم في تكوين مصفوفات الأسعار الديناميكية ومعالجة بوابات الدفع وقيود القيد المزدوج.

تابع العمليات المالية بدءاً من حساب تعريفات الأسعار حسب الطلب وصولاً إلى التسوية عبر دليل الحسابات متعدد العملات.

> [!TIP]
> **ضمان القيد المزدوج**
> 
> تفرض كل معاملة في دفتر الأستاذ بشكل صارم تطابق المدين مع الدائن دون أي أخطاء في التقريب.

## الخطوة 1: قواعد الأسعار الديناميكية وتكوين ساعات الذروة

ضع مضاعفات ساعات الذروة وجداول الرسوم الإضافية لعطلات نهاية الأسبوع ومستويات خصم الأعضاء.

## الخطوة 2: الدفع وإنشاء نية الدفع

ابدأ جلسات دفع آمنة عبر Stripe أو Fawry أو HyperPay مع التحقق من التوقيع التشفيري.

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

## الخطوة 3: استقبال خطافات الويب وتأكيد المعاملة

عالج خطافات الويب غير المتزامنة لمزودي الدفع بشكل متكرر وآمن باستخدام نمط outbox المعاملاتي.

## الخطوة 4: ترحيل قيود دفتر الأستاذ بالقيد المزدوج

قم بترحيل قيود اليومية المدينة والدائنة المتوازنة تلقائياً إلى حسابات الإيرادات والضرائب والذمم المدينة.

## الخطوة 5: الفوترة الآلية والامتثال لضريبة القيمة المضافة

أصدر فواتير ضريبية إلكترونية متوافقة مع هيئة الزكاة والضريبة والجمارك مع ملخصات QR المشفرة وتتبع التدقيق.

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
- [رحلة حجز المواقع والملاعب](../../technical-docs/27-tutorials/tut-user-journeys)

