# 合规模块

GDPR、CCPA和PDPA合规自动化——法规、DSR处理、同意管理、数据保留、清单和报告生成。

合规模块是NEXORA内置的监管合规引擎。它通过提供自动化工具管理数据主体请求、同意记录、保留政策并生成支持审计的合规报告，帮助平台运营商及其租户遵守主要的数据保护法（GDPR、CCPA、PDPA）。

> [!NOTE]
> **合规注意事项**
> 
> 合规模块对于维持监管遵循和避免罚款至关重要。请确保所有功能都正确映射到数据处理政策。

## 什么是合规模块？

合规模块提供了涵盖完整合规生命周期的六个相互关联的子系统。NEXORA租户无需从头开始构建合规工具，即可获得一个支持生产环境的系统，用于跟踪、自动化和报告其数据保护义务。

### FileText [modules.compliance.overview.featureDsr]

[modules.compliance.overview.featureDsrDesc]

### Shield [modules.compliance.overview.featureConsent]

[modules.compliance.overview.featureConsentDesc]

### Clock [modules.compliance.overview.featureRetention]

[modules.compliance.overview.featureRetentionDesc]

### Database [modules.compliance.overview.featureInventory]

[modules.compliance.overview.featureInventoryDesc]

### BarChart [modules.compliance.overview.featureReports]

[modules.compliance.overview.featureReportsDesc]

### Bell [modules.compliance.overview.featureWebhooks]

[modules.compliance.overview.featureWebhooksDesc]

## 六个子系统

每个子系统负责特定的合规领域：

```mermaid
graph TD
    dsr["数据主体请求 (DSR) — 管理数据主体的权利请求（导出、删除、纠正、限制）。"]
    %% dsr: 处理主体请求（导出、删除、纠正）
    consent["同意管理 — 记录、跟踪并审计用户同意的授予和撤销。"]
    %% consent: 对同意状态和快照的不可变跟踪
    retention["数据保留政策 — 定义数据的保留时间以及过期后的处理方式（删除或匿名化）。"]
    %% retention: 根据时长执行数据销毁政策
    inventory["数据清单 — 平台处理的所有个人数据类别的注册表。"]
    %% inventory: 映射跨模块的敏感个人可识别信息位置
    reports["合规报告 — 生成异步的审计就绪报告（GDPR概览、DSR摘要、同意审计等）。"]
    %% reports: 生成RoPA和DPIA合规报告
    identity["身份模块"]
    %% identity: 提供用户/管理员上下文和授权
    entitlements["权益模块"]
    %% entitlements: 使用功能门控控制合规能力
    identity -->|"发起请求"| dsr
    identity -->|"授予/撤销"| consent
    entitlements -->|"门控政策"| retention
    inventory -->|"引导删除"| dsr
    inventory -->|"目标数据"| retention
    dsr -->|"审计跟踪"| reports
    consent -->|"审计跟踪"| reports
```

## [modules.compliance.overview.regulationsTitle]

[modules.compliance.overview.regulationsIntro]

| [modules.compliance.overview.regName] | [modules.compliance.overview.regRegion] | [modules.compliance.overview.regSla] | [modules.compliance.overview.regPenalty] |
| --- | --- | --- | --- |
| GDPR | [modules.compliance.overview.regGdprRegion] | 30 days | €20M / 4% revenue |
| CCPA / CPRA | [modules.compliance.overview.regCcpaRegion] | 45 days | $7,500 / violation |
| LGPD | [modules.compliance.overview.regLgpdRegion] | 15 days | 2% revenue (R$50M cap) |
| POPIA | [modules.compliance.overview.regPopiaRegion] | 30 days | R10M / imprisonment |
| PDPA | [modules.compliance.overview.regPdpaRegion] | 30 days | SGD 1M |

## 后端架构

合规后端遵循标准的NEXORA 3项目模块布局（领域 / 应用 / 基础设施），并拥有专用的ComplianceDbContext和ComplianceController。

<!-- ComplianceDbContext.cs -->
<!-- highlight lines: 3, 6, 9, 11 -->
```csharp
public class ComplianceDbContext : DbContext
{
    public DbSet<DataSubjectRequest> DsrRequests { get; set; }
    public DbSet<DsrModuleExecution> DsrModuleExecutions { get; set; }
    public DbSet<DsrStatusHistory> DsrStatusHistories { get; set; }
    public DbSet<ConsentRecord> ConsentRecords { get; set; }
    public DbSet<ConsentPurpose> ConsentPurposes { get; set; }
    public DbSet<ConsentSnapshot> ConsentSnapshots { get; set; }
    public DbSet<RetentionPolicy> RetentionPolicies { get; set; }
    public DbSet<RetentionExecution> RetentionExecutions { get; set; }
    public DbSet<DataInventoryItem> DataInventoryItems { get; set; }
    public DbSet<ComplianceReport> ComplianceReports { get; set; }
    public DbSet<RegulationProfile> RegulationProfiles { get; set; }
}
```

### [modules.compliance.overview.cqrsTitle]

[modules.compliance.overview.cqrsIntro]

| [modules.compliance.overview.cqrsType] | [modules.compliance.overview.cqrsExample] | [modules.compliance.overview.cqrsDesc] |
| --- | --- | --- |
| Command | SubmitDsrCommand | [modules.compliance.overview.cqrsSubmit] |
| Command | ReviewDsrCommand | [modules.compliance.overview.cqrsReview] |
| Command | RecordConsentCommand | [modules.compliance.overview.cqrsConsent] |
| Command | UpdateRetentionPolicyCommand | [modules.compliance.overview.cqrsRetention] |
| Query | GetDsrListQuery | [modules.compliance.overview.cqrsDsrList] |
| Query | GetConsentAnalyticsQuery | [modules.compliance.overview.cqrsConsentAnalytics] |
| Query | GetComplianceDashboardQuery | [modules.compliance.overview.cqrsDashboard] |

## 前端架构

前端被组织为src/modules/compliance/下的六个独立子模块，每个子模块都遵循View/ViewModel模式拥有自己的领域、数据和展示层。

| 组件 | 责任 |
| --- | --- |
| modules.compliance.overview.tr1_1 | modules.compliance.overview.tr1_2 |
| modules.compliance.overview.tr2_1 | modules.compliance.overview.tr2_2 |

<!-- Module Structure -->
```text
src/modules/compliance/
├── di.ts                       # Dependency Injection container
├── index.ts                    # Public exports
├── dashboard/                  # Dashboard sub-module
│   └── src/presentation/views/
├── dsr/                        # Data Subject Requests
│   └── src/{domain,data,presentation}/
├── consent/                    # Consent Management
│   └── src/{domain,data,presentation}/
├── retention/                  # Retention Policies
│   └── src/{domain,data,presentation}/
├── inventory/                  # Data Inventory
│   └── src/{domain,data,presentation}/
└── reports/                    # Compliance Reports
    └── src/{domain,data,presentation}/
```

## API端点概览

所有端点都在/api/v1/compliances/下，需要拥有compliance.view权限的身份验证。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | [modules.compliance.overview.apiRegList] | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | [modules.compliance.overview.apiDsrSubmit] | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | [modules.compliance.overview.apiDsrList] | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | [modules.compliance.overview.apiDsrReview] | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.overview.apiConsentRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.overview.apiConsentAnalytics] | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | [modules.compliance.overview.apiRetentionList] | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | [modules.compliance.overview.apiRetentionUpdate] | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | [modules.compliance.overview.apiInventoryList] | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | [modules.compliance.overview.apiReportsList] | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | [modules.compliance.overview.apiReportDownload] | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | [modules.compliance.overview.apiReportGenerate] | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | [modules.compliance.overview.apiDashboard] | AdminOnly | `compliance_dashboard.view` |

## [modules.compliance.overview.webhooksTitle]

[modules.compliance.overview.webhooksIntro]

| [modules.compliance.overview.webhookEvent] | [modules.compliance.overview.webhookCategory] | [modules.compliance.overview.webhookDesc] |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | [modules.compliance.overview.whDsrSubmitted] |
| compliance.dsr_status_changed | Compliance DSR | [modules.compliance.overview.whDsrStatusChanged] |
| compliance.dsr_completed | Compliance DSR | [modules.compliance.overview.whDsrCompleted] |
| compliance.dsr_erasure_confirmed | Compliance DSR | [modules.compliance.overview.whDsrErasure] |
| compliance.dsr_cancelled | Compliance DSR | [modules.compliance.overview.whDsrCancelled] |
| compliance.consent_granted | Compliance Consent | [modules.compliance.overview.whConsentGranted] |
| compliance.consent_withdrawn | Compliance Consent | [modules.compliance.overview.whConsentWithdrawn] |
| compliance.retention_policy_updated | Compliance Retention | [modules.compliance.overview.whRetentionUpdated] |
| compliance.retention_execution_completed | Compliance Retention | [modules.compliance.overview.whRetentionExec] |
| compliance.report_generated | Compliance Reports | [modules.compliance.overview.whReportGenerated] |
| compliance.report_failed | Compliance Reports | [modules.compliance.overview.whReportFailed] |

## [modules.compliance.overview.quickStartTitle]

### Step 1: [modules.compliance.overview.step1Title]

[modules.compliance.overview.step1Content]

```bash
nexora db seed --dev -m Compliance
```

### Step 2: [modules.compliance.overview.step2Title]

[modules.compliance.overview.step2Content]

### Step 3: [modules.compliance.overview.step3Title]

[modules.compliance.overview.step3Content]

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: [modules.compliance.overview.step4Title]

[modules.compliance.overview.step4Content]

### Step 5: [modules.compliance.overview.step5Title]

[modules.compliance.overview.step5Content]

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## [modules.compliance.overview.securityTitle]

[modules.compliance.overview.securityIntro]

> [!WARNING]
> **[modules.compliance.overview.securityWarningTitle]**
> 
> [modules.compliance.overview.securityWarningContent]

| [modules.compliance.overview.secDoTitle] | [modules.compliance.overview.secDontTitle] |
| --- | --- |
| ✅ [modules.compliance.overview.secDo1] | ❌ [modules.compliance.overview.secDont1] |
| ✅ [modules.compliance.overview.secDo2] | ❌ [modules.compliance.overview.secDont2] |
| ✅ [modules.compliance.overview.secDo3] | ❌ [modules.compliance.overview.secDont3] |
| ✅ [modules.compliance.overview.secDo4] | ❌ [modules.compliance.overview.secDont4] |

---

## See Also

- [数据主体请求 (DSR)](../../technical-docs/09-modules/compliance)
- [同意管理](../../technical-docs/09-modules/compliance)
- [数据保留政策](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)

