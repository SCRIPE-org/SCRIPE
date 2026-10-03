# Криптографические Котировки и Оплата

Пломбирование цен HMAC-SHA256, проверка подлинности при оплате и срок действия 15 минут.

Котировки фиксируют рассчитанную стоимость на время оплаты, исключая подмену сумм на клиенте.

> [!TIP]
> **Криптографическая Пломба Цены**
> 
> Каждая котировка подписывается HMAC-SHA256 с привязкой к ресурсу, времени и ключу тенанта.

## Криптографические Печати HMAC-SHA256

Цифровая подпись гарантирует защиту рассчитанных цен от изменений в браузере.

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

## Передача на Платежный Шлюз

Шлюз проверяет подпись и временную метку перед списанием средств с карты.

## API Котировок Стоимости

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | Расчет стоимости бронирования по активным правилам | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | Запрос котировки цен по идентификатору | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [Каталог и интеллектуальное ценообразование](../../technical-docs/06-module-catalog-pricing)
- [Тарифные Карты и Мультивалютные Книги](../../technical-docs/06-module-catalog-pricing)
- [Рабочее Место Бронирования и 2-Фазные Блокировки](../../technical-docs/05-module-venue)

