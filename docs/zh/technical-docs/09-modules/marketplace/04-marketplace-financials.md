# 应用市场财务

应用市场购买处理、余额计算和开发者付款。

财务子系统跟踪应用购买、管理开发者余额、收取平台佣金并安排付款。

## 财务端点

应用市场财务由 AppFinancialsController 和自动后台任务处理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | 获取开发者余额、总收益和未结余额 | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | 列出已登录开发者的付款历史记录 | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | 为未结收益发起手动付款请求 | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | 管理员端点，用于运行批量付款处理 | AdminOnly | `marketplace.financials.process_payouts` |

## 付款处理工作流

付款处理安全地结算收益和付款。

### Step 1: 交易记录

当租户购买应用时，会创建购买账本记录。平台佣金被分流，剩余部分计入开发者余额。

### Step 2: 付款分批

PayoutBatchJob 按计划运行，收集所有已批准的付款请求并汇总到结算批次中。

### Step 3: 资金结算

通过 Stripe Connect 处理付款，将结算余额转入开发者的银行账户，并重置未结余额。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)

