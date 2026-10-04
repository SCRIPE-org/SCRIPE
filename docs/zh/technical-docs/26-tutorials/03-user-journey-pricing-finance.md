# 动态定价算法与复式记账总账

用户旅程：配置费率卡、高峰加价规则、密码学签名报价单与复式记账清算体系。

将资源目录连接至动态定价算法，生成防篡改防欺诈报价单，并在复式记账总账中完成平衡清算。

> [!TIP]
> **财务数据完整性**
> 
> 严格恒等的借贷平衡原则确保所有资金往来与财务凭证具备完备的可审计性。

## 步骤 1：创建费率卡与多币种价格簿

为所有可预订资源与服务设定基础小时单价、币种账本及阶梯定价方案。

## 步骤 2：动态规则与高峰时段加价

依据时段、会员等级、提前预约窗口期与季节性需求应用条件加价规则。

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

## 步骤 3：密码学数字签名报价单

生成经 HMAC-SHA256 签名的价格凭单，在用户结账期间锁定价格以防篡改。

## 步骤 4：复式记账总账与会计科目表

将借贷凭证过账至隔离的总账科目中，系统自动运行借贷平衡校验。

## 步骤 5：发票开具、支付对账与多方分账

开具合规税务发票，关联支付网关流水并自动执行合作方分润打款批处理。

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
- [场馆层级架构与高并发预订](../../technical-docs/26-tutorials)

