# Stripe Connect 与平台佣金

租户入驻、自定义账户、拆分付款和平台佣金管理的详细文档。

Stripe Connect 模块提供多租户计费能力。它允许租户连接他们自己的 Stripe 账户以接收其客户的付款，并支持自动平台佣金引擎来收取交易费用。

## 租户入驻工作流

租户使用自助服务 OAuth 或自定义入驻工作流接入付款中心。

### Step 1: 触发入驻

租户管理员在付款仪表板中单击“连接 Stripe”，这将发送一个命令以获取单次使用的入驻 URL。

### Step 2: Stripe 验证

租户被重定向到 Stripe 的入驻门户，以验证其业务详情、银行账户和合规性状态。

### Step 3: 账户激活

完成后，Stripe 重定向回 SCRIPE。Webhook 接收账户更新并激活租户的付款网关状态。

## 平台佣金引擎

通过基于账本的交易记账系统，动态收取租户销售的交易费用。

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## 付款中心端点

Stripe Connect 和平台佣金的端点由 StripeConnectController、TenantStripeConnectController 和 CommissionsController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | 为租户发起 Stripe Connect 入驻会话 | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | 获取租户 Connected Account 的当前状态和付款状态 | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | 获取平台佣金的全局统计数据、趋势和总计 | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | 列出系统佣金发票并提供状态筛选 | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | 豁免租户的特定佣金发票（标记为已支付） | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | 为租户佣金发票触发手动的即时扣款重试 | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)

