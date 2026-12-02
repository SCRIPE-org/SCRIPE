# CRM 治理、双层设置体系与外汇引擎

双层配置架构，统筹租户组织治理与用户个性化偏好，配备三值多币种外汇快照引擎。

CRM 设置引擎采用双层架构：租户治理设置规范全公司商业策略，用户偏好则为销售个人量身定制展示模式。

## 双层配置架构：租户范围 vs 用户偏好

清晰划分组织全局管控与个人高效办公，受严密的角色权限体系保护。

| Settings Tier | Storage Entity | Target Audience | Authorization & Scope |
| --- | --- | --- | --- |
| Tenant Governance | crm.crm_tenant_settings | Entire Organization | crm.pipelines.manage (Commercial Directors & Admins). Controls base currency, FX rates, and exit policies. |
| User Presentation | crm.crm_user_preferences | Individual Sales Rep | crm.leads.read / crm.opportunities.read (Personalized display currency, board density, and notifications). |

## 三值多币种外汇快照架构

每笔交易精准记录三个核心值：原始金额及币种、折算基准币种金额，以及当时 UTC 汇率快照。

| Component | Field / Type | Financial Invariant & Purpose |
| --- | --- | --- |
| Original Transaction | EstimatedAmount (decimal) + CurrencyCode (string) | The contractually agreed currency and amount entered by the sales representative (e.g. SAR 6,120,000). |
| Base Converted Value | BaseAmount (decimal) | Standardized pipeline valuation computed against tenant's base currency (e.g. USD 1,632,000) for cross-deal rollups. |
| Audit Snapshot | FxRate (decimal) + FxTimestampUtc (DateTime) | Immutable exchange rate snapshot recorded at transaction time, immune to historical currency market fluctuations. |

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
// Triple-Value Multi-Currency FX Snapshot Architecture
public decimal EstimatedAmount { get; set; }
public string CurrencyCode { get; set; } = "SAR";

public decimal BaseEstimatedAmount { get; set; }
public decimal FxConversionRate { get; set; } = 1.0m;
public DateTime FxRateSnapshotUtc { get; set; } = DateTime.UtcNow;
```

## 设置 REST 端点与数据契约

提供统一的设置查询、租户治理规则更新及个人偏好变更接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/settings | [crm.leads.read] | Retrieve unified CRM settings payload containing tenant governance settings, custom FX rates, and user preferences. |
| PUT | /api/v1/crm/settings/tenant | [crm.pipelines.manage] | Update organization-wide governance rules, tenant base currency, exchange rates, and validation policies. |
| PUT | /api/v1/crm/settings/user | [crm.leads.read] | Persist individual sales rep preferences (display currency, default board layout, compact view, notifications). |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [租户默认销售流程管理工作室](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)

