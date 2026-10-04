# 客户结算发票与支付对账核销

自动化增值税税金核算、合规 PDF 发票签发、流水核销配对及红字折让。

发票系统全流程管控账单生命周期，打通支付网关流水并将资金实时核销至客户应收账目。

> [!TIP]
> **税务法规与增值税计算引擎**
> 
> 可配置的税务计算模块，完美支持属地化商品税、增值税以及跨国交易税率。

## 发票状态流转与催收账龄分析

实时监控款项到期窗口，自动化触发超期催款通知流程。

## 资金实收明细核销引擎

将收到的部分付款或大额合并回款精确对账至发票对应条目。

## 发票与结算 API 服务端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/finance/customer-invoices` | 按开票与支付状态多维度检索客户发票名录 | Bearer JWT | `finance.invoices.view` |
| `POST` | `/api/v1/finance/recorded-payments` | 录入银行实收流水并核销指定的应收发票欠款 | Bearer JWT | `finance.payments.create` |

---

## See Also

- [财务结算与多渠道对账](../../technical-docs/07-module-finance)
- [复式记账总账与标准化会计科目表](../../technical-docs/07-module-finance)

