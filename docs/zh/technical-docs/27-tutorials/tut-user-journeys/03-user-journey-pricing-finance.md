# 定价与财务旅程

配置动态高峰定价矩阵、支付网关处理和复式记账总账的深度大师班教程。

追踪从基于需求的费率计算到多币种会计科目核算的完整财务运营过程。

> [!TIP]
> **复式记账保证**
> 
> 总账中的每笔交易均严格强制借贷平衡，杜绝浮点舍入误差。

## 步骤 1：动态费率规则与高峰配置

建立高峰时段乘数、周末附加费表以及会员折扣层级规则。

## 步骤 2：结账与支付意图创建

通过 Stripe、Fawry 或 HyperPay 发起安全支付会话，并附带加密签名验证。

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

## 步骤 3：Webhook 接收与交易确认

利用事务发件箱（Outbox）模式幂等处理来自支付服务商的异步 Webhook。

## 步骤 4：复式记账总账凭证过账

自动将平衡的借贷日记账条目过账到收入、税金和应收账款账户。

## 步骤 5：自动化开票与增值税合规

开具符合合规标准的电子税务发票，内置加密二维码摘要并附带完整审计追踪。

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

- [商品目录与智能动态定价引擎](../../technical-docs/06-module-catalog-pricing)
- [财务结算与多渠道对账](../../technical-docs/07-module-finance)
- [场馆预约旅程](../../technical-docs/27-tutorials/tut-user-journeys)

