# 账单与支付

基于 Stripe 的账单系统，具有自助结算、自动开票、四阶段催收、多币种支持和收入分析功能。

### 💳 自助结算

租户通过 Stripe 托管结账即时订阅并付款——无需手动开票步骤。

### 📄 自动开票

每笔付款都会生成一份带有条目明细和税费信息的编号可下载发票。

### 🔁 智能催收

四阶段失败付款追偿机制，包含阶梯式通知邮件、宽限期和自动降级回退。

### 📊 收入仪表板

从您的账单数据中实时提取 MRR、ARR、客户流失率和平台健康度评分。

### 🌍 多币种支持

支持 28 种 Stripe 货币，内置零小数和特殊小数精度处理。

### 🔗 支付链接

企业销售？无需结账会话即可为定制交易生成 Stripe 支付链接。

## 三种结算模式

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## 自动发票管理

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## 四阶段催收追偿

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## 收入分析

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## 导出选项

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)
- [订阅管理](../../commercial-docs/29-modules/entitlements)

