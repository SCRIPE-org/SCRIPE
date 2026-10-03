# عروض الأسعار المشفرة وتأكيد الدفع

أختام الأسعار المشفرة HMAC-SHA256، التحقق عند الدفع لمنع التلاعب، وصلاحية لمدة 15 دقيقة.

تثبت عروض الأسعار التكاليف المحسوبة أثناء عملية الدفع، مما يمنع تلاعب الأسعار عبر التشفير الرقمي.

> [!TIP]
> **أختام الأسعار المشفرة**
> 
> ينتج كل عرض سعر توقيع HMAC-SHA256 يربط السعر، المورد، الطابع الزمني، ومفتاح المستأجر.

## أختام الأسعار المشفرة بـ HMAC-SHA256

يتم ختم كل عرض سعر بتوقيع رقمي يمنع أي تعديل محلي على التكاليف المحتسبة.

<!-- src/Modules/CatalogPricing/CatalogPricing.Domain/Entities/PriceQuote.cs -->
```csharp
public sealed class PriceQuote : TenantAggregateRoot
{
    public Guid QuotationReferenceId { get; private set; }
    public decimal SubtotalAmount { get; private set; }
    public decimal DiscountAmount { get; private set; }
    public decimal TaxAmount { get; private set; }
    public decimal FinalAmount { get; private set; }
    public string Currency { get; private set; } = "USD";
    public DateTimeOffset ExpiresAtUtc { get; private set; }
    public string CryptographicSignature { get; private set; } = string.Empty;

    public bool IsValidAt(DateTimeOffset timestamp) =>
        timestamp <= ExpiresAtUtc && !IsConsumed;
}
```

## تسليم التحقق إلى بوابة الدفع

تتحقق بوابة الدفع من صحة التوقيع والوقت قبل خصم الرسوم من بطاقة العميل.

## واجهات برمجة عروض الأسعار

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | احتساب عرض السعر مع تطبيق القواعد الديناميكية | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | استرجاع بيانات عرض سعر قائم بواسطة المعرف | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [الكتالوج ومحرك التسعير الذكي](../../technical-docs/06-module-catalog-pricing)
- [بطاقات الأسعار ودفاتر العملات المتعددة](../../technical-docs/06-module-catalog-pricing)
- [مساحة عمل الحجز والأقفال المرحلية](../../technical-docs/05-module-venue)

