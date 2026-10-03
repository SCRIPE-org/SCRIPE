# 费率卡与多币种价格簿

基础小时单价、货币汇率本、季节性调节系数及分阶梯量价结构。

费率卡用于为可预约活动空间、私教教练课以及配套设备租借设定标准化基准单价。

> [!TIP]
> **多币种价格簿体系**
> 
> 费率卡支持属地化币种，支持配置自动汇率转换或针对特定区域设定固定基准价。

## 费率矩阵架构设计

支持配置基础费率、周末加价倍率以及法定假日特殊上浮系数的矩阵体系。

## 计时单价与最小计费步长

为各类体育资源精准设定按小时、半小时及按天计费的单位费率。

## 费率卡 API 服务端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/pricing/rate-cards` | 按运动场馆及场地资源类别检索生效中的费率卡 | Bearer JWT | `pricing.ratecards.view` |
| `POST` | `/api/v1/pricing/rate-cards` | 创建包含分时段定价排期的全新费率卡 | Bearer JWT | `pricing.ratecards.create` |

---

## See Also

- [商品目录与智能动态定价引擎](../../technical-docs/06-module-catalog-pricing)
- [动态定价算法与峰谷加价规则](../../technical-docs/06-module-catalog-pricing)
- [密码学签名报价单与结账锁定](../../technical-docs/06-module-catalog-pricing)

