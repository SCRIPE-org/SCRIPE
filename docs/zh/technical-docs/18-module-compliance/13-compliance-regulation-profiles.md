# 合规法规档案

配置平台遵循的数据保护法规（GDPR、CCPA、LGPD、PDPA）：定义 DSR 响应截止期限、数据默认留存期与同意版本控制。

法规档案是 SCRIPE 合规模块的基础核心，针对每一部法律自动管控合规时效、留存策略与用户授权版本。

## 什么是合规法规档案？

每个档案清晰映射具体法案要求，驱动系统在 DSR 请求到达时自动倒计时，并执行定期留存销毁。

## RegulationProfile 实体定义

每一行记录映射一部现行法律法规，持久化存储在 DSR、同意授权及数据留存中实施管控所需的参数集。

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## 系统预置合规档案

SCRIPE 系统冷启动时自动播种国际主流合规法规；管理员可在控制台中按需微调或新建规则，代码零侵入。

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## 知情同意版本控制

CurrentConsentVersion 字段记录知情同意书的语义化版本号；版本一旦跃升，系统自动重置授权并提示用户重新签署。

> [!WARNING]
> 递增 CurrentConsentVersion 属于高危全局动作，将立即使所有现存同意书失效并强制全员重新签署，操作前务必经法务核准。

## JSON 留存销毁策略

DefaultRetentionJson 以 JSON 映射各类业务数据的法定留存天数；设定为 -1 则代表法定要求永久保存。

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

该字段仅作为全局基准参考；实际的落地执行完全遵从各企业租户根据本地法规自主配制的 RetentionPolicy 规则。

## 合规监管 API

法规配置专属 API 接口供合规总监调配全网激活的监管准则；系统内置的法定规则受保护禁止物理删除。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | 查询当前租户适用的所有生效法域监管合规基线配置列表。 | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | 检索特定监管基线配置的详细条文约束指标与法定时限参数。 | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | 为特定司法管辖区定制创建一套全新的法域合规监管配置档案。 | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | 调整既有法域监管配置的响应时限阈值、逾期告警与校验规则。 | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | 停用或安全注销一套已废止的自定义法域监管配置档案。 | JWT | `compliance.manage` |

## 合规运营最佳实践

> [!TIP]
> 当企业隐私协议发生实质性修改时务必同步升级版本号，从而形成在法庭及监管面前坚不可摧的合规履约证据链。

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)
- [数据主体权利 (DSR)](../../technical-docs/18-module-compliance)
- [同意管理](../../technical-docs/18-module-compliance)
- [数据保留政策](../../technical-docs/18-module-compliance)

