# 密码学签名报价单与结账锁定

HMAC-SHA256 数字价格封签、防篡改结账防刷校验以及 15 分钟失效锁定。

报价单在支付结账流程中精准锁定应收金额，从密码学机制上彻底杜绝前端篡改价格漏洞。

> [!TIP]
> **密码学数字防伪价格封印**
> 
> 每笔结算报价单均生成 HMAC-SHA256 签名，严格绑定价格、资源、时间戳与租户密钥。

## HMAC-SHA256 价格凭证封印

对每笔计算费用附加防伪数字签名，杜绝浏览器端篡改金额。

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

## 支付网关前置凭据校验

支付系统扣款前必须核实数字签名与时间窗口未被破坏。

## 价格凭单 API 服务端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/pricing/quotes/calculate` | 结合激活的动态定价规则计算报价明细 | Bearer JWT | `pricing.quotes.calculate` |
| `GET` | `/api/v1/pricing/quotes/{id}` | 通过唯一凭证号调阅已签发的价格报价单 | Bearer JWT | `pricing.quotes.view` |

---

## See Also

- [商品目录与智能动态定价引擎](../../technical-docs/06-module-catalog-pricing)
- [费率卡与多币种价格簿](../../technical-docs/06-module-catalog-pricing)
- [预订工作台与两阶段并发锁定](../../technical-docs/05-module-venue)

