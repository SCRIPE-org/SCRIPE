# 合规模块

GDPR、CCPA 和 PDPA 合规自动化——法规、DSR 处理、同意管理、数据保留、资产清单和报告生成。

合规模块是 SCRIPE 的内置法规合规引擎。它通过用于管理数据主体请求、同意记录、保留政策以及生成可供审计的合规报告的自动化工具，帮助平台运营商及其租户保持符合主要数据保护法律（GDPR、CCPA、PDPA）的要求。

> [!NOTE]
> **合规声明**
> 
> 合规模块对于维持监管合规 and 避免罚款至关重要。确保所有功能正确映射到数据处理政策。

## 什么是合规模块？

合规模块提供了六个相互关联的子系统，涵盖了完整的合规生命周期。SCRIPE 租户无需从头开始构建合规工具，而是获得了一个生产就绪的系统，该系统可以跟踪、自动化和报告他们的数据保护义务。

### FileText 数据主体请求 (DSR)

处理包括导出、擦除、更正和限制在内的数据主体请求，具有完整的生命周期跟踪和 SLA 监控。

### Shield 同意管理

对同意状态、快照和审计轨迹进行不可变跟踪，以符合 GDPR 第 6 条和 CCPA 的合规要求。

### Clock 保留政策

根据可配置的保留期执行数据销毁政策，并具有自动删除或匿名化操作。

### Database 数据资产清单

跨模块映射敏感的 PII 位置——符合 GDPR 第 30 条处理活动记录 (RoPA) 的要求。

### BarChart 合规报告

生成异步的可供审计的报告（GDPR 概述、DSR 摘要、同意审计、保留分析、数据资产清单导出）。

### Bell Webhook 事件

11 个实时 Webhook 事件，涵盖 DSR 生命周期、同意更改、保留执行和报告生成。

## 六大子系统

每个子系统处理一个特定的合规领域：

```mermaid
graph TD
    dsr["数据主体请求 (DSR)——管理数据主体的权利请求（导出、擦除、更正、限制）。"]
    %% dsr: 处理主体请求（导出、擦除、更正）
    consent["同意管理——记录、跟踪和审计用户同意的授予和撤销。"]
    %% consent: 对同意状态和快照进行不可变跟踪
    retention["数据保留政策——定义数据保留时间以及过期时的处理方式（删除或匿名化）。"]
    %% retention: 根据数据时间执行数据销毁政策
    inventory["数据资产清单——平台处理的所有个人数据类别的注册表。"]
    %% inventory: 跨模块映射敏感的 PII 位置
    reports["合规报告——生成异步的可供审计的报告（GDPR 概述、DSR 摘要、同意审计等）。"]
    %% reports: 生成 RoPA 和 DPIA 合规报告
    identity["身份模块"]
    %% identity: 提供用户/管理员上下文和身份验证
    entitlements["授权模块"]
    %% entitlements: 通过功能入口控制合规功能
    identity -->|"发起请求"| dsr
    identity -->|"授予/撤销"| consent
    entitlements -->|"门控政策"| retention
    inventory -->|"引导擦除"| dsr
    inventory -->|"针对数据"| retention
    dsr -->|"审计轨迹"| reports
    consent -->|"审计轨迹"| reports
```

## 支持的法规

SCRIPE 的合规模块支持执行这些主要的数据保护法规。每项法规都预置了其 SLA 期限和罚款结构。

| 法规 | 地区 / 管辖权 | 响应 SLA | 最高罚款 |
| --- | --- | --- | --- |
| GDPR | 欧盟 (EU/EEA) | 30 days | €20M / 4% revenue |
| CCPA / CPRA | 美国加利福尼亚州 | 45 days | $7,500 / violation |
| LGPD | 巴西 | 15 days | 2% revenue (R$50M cap) |
| POPIA | 南非 | 30 days | R10M / imprisonment |
| PDPA | 新加坡 | 30 days | SGD 1M |

## 后端架构

合规后端遵循标准的 SCRIPE 三项目模块布局（Domain / Application / Infrastructure），具有专用的 ComplianceDbContext 和 ComplianceController。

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

### CQRS 命令和查询

合规模块使用标准的 SCRIPE 中介者 CQRS 模式。命令处理写操作，查询处理读操作，每个都有专用的 FluentValidation 验证器。

| 类型 | 处理器 | 描述 |
| --- | --- | --- |
| Command | SubmitDsrCommand | 提交一个新的数据主体请求，并进行验证 and SLA 计算 |
| Command | ReviewDsrCommand | 审查并更新 DSR 的状态（批准、拒绝、完成） |
| Command | RecordConsentCommand | 记录同意授予以及完整的审计元数据（IP、用户代理、版本） |
| Command | UpdateRetentionPolicyCommand | 更新保留政策配置（天数、操作、激活状态） |
| Query | GetDsrListQuery | 通过分页列出所有 DSR，并按状态/类型/法规进行过滤 |
| Query | GetConsentAnalyticsQuery | 按目的、状态和时间段聚合同意统计信息 |
| Query | GetComplianceDashboardQuery | 返回包含所有合规子系统计数汇总仪表板 |

## 前端架构

前端在 src/modules/compliance/ 下组织为六个独立的子模块，每个子模块都按照 View/ViewModel 模式具有自己的域、数据和表示层。

| 组件 | 职责 |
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

## API 端点概述

所有端点都在 /api/v1/compliances/ 下，并且需要使用 compliance.view 权限进行身份验证。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | 列出为平台配置的所有法规配置文件 | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | 提交新的数据主体请求（导出、擦除、更正、限制） | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | 通过分页列出所有 DSR，并按状态/类型/法规进行过滤 | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | 审查 DSR——批准、拒绝或将其标记为已完成并附带解决说明 | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | 记录具有完整审计元数据的新同意授予 | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | 检索同意分析（按目的划分的授予/撤销率） | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | 列出所有具有执行状态的保留政策 | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | 更新保留政策（天数、操作、激活状态） | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | 列出所有数据资产清单项（GDPR 第 30 条 RoPA） | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | 列出所有具有状态和类型过滤器的合规报告 | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | 以 CSV、JSON、XLSX 或 PDF 格式下载生成的报告 | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | 排队一个新的异步合规报告生成作业 | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | 检索合规仪表板摘要（计数、SLA 状态、警报） | AdminOnly | `compliance_dashboard.view` |

## Webhook 事件

合规模块触发 11 个实时 Webhook 事件，外部系统可以订阅这些事件。事件通过 ComplianceWebhookEventCatalog 自动注册，并通过 IWebhookDispatcher 管道进行调度。

| 事件键 | 类别 | 描述 |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | 提交新的数据主体请求时触发 |
| compliance.dsr_status_changed | Compliance DSR | 当 DSR 状态转换（待处理 → 进行中 → 已完成/已拒绝）时触发 |
| compliance.dsr_completed | Compliance DSR | 当 DSR 完全完成（数据导出、擦除或更正）时触发 |
| compliance.dsr_erasure_confirmed | Compliance DSR | 当管理员确认擦除 DSR 时触发（终极操作） |
| compliance.dsr_cancelled | Compliance DSR | 在完成前取消 DSR 时触发 |
| compliance.consent_granted | Compliance Consent | 当用户同意特定目的时触发 |
| compliance.consent_withdrawn | Compliance Consent | 当用户撤销先前授予的同意时触发 |
| compliance.retention_policy_updated | Compliance Retention | 更新保留政策配置时触发 |
| compliance.retention_execution_completed | Compliance Retention | 保留执行作业完成执行时触发 |
| compliance.report_generated | Compliance Reports | 合规报告生成成功完成时触发 |
| compliance.report_failed | Compliance Reports | 合规报告生成失败时触发 |

## 快速入门指南

### Step 1: 播种合规数据

运行开发播种器以填充测试环境的法规配置文件、示例同意目的和保留政策。

```bash
scripe db seed --dev -m Compliance
```

### Step 2: 配置法规配置文件

导航至管理面板中的合规 → 法规。启用平台运营所依据的法规（GDPR、CCPA、PDPA）。每项法规都定义了将要执行的 SLA 期限和罚款结构。

### Step 3: 提交测试 DSR

创建一个数据主体请求以测试完整生命周期。系统将验证该请求，计算 SLA 期限，并将其提供给合规官进行分配。

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: 记录同意并配置保留

设置同意目的（营销、分析、第三方）并为每个数据类别配置保留政策。当数据老化超过保留期时，保留执行作业将自动应用配置的操作。

### Step 5: 生成合规报告

排队一个异步合规报告。报告将在后台生成，并在准备就绪后出现在报告列表中。以 CSV、JSON、XLSX 或 PDF 格式下载。

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## 安全注意事项

合规数据是平台中最敏感的数据之一。所有端点都受 JWT 身份验证、基于角色的授权和加密 ID 传输的保护。DSR 和同意记录中的个人数据受到字段级安全限制。

> [!WARNING]
> **数据保护警告**
> 
> 合规数据包含个人身份信息 (PII)。确保配置了适当的访问控制、审计日志和数据加密。切勿在没有身份验证的情况下公开原始合规端点。

| 推荐做法 | 要避免的反模式 |
| --- | --- |
| ✅ 为 DSR 响应中的 PII 字段启用字段级安全 | ❌ 切勿在没有仅限管理员身份验证的情况下公开 DSR 端点 (AdminOnly) |
| ✅ 为所有合规事件订阅配置 Webhook 密钥 | ❌ 切勿跳过同意版本跟踪——这会使审计轨迹失效 |
| ✅ 为合规 data 本身设置保留政策（元合规） | ❌ 切勿硬删除合规记录——请始终使用软删除 (soft-delete) |
| ✅ 定期审查审计日志以发现未经授权的访问企图 | ❌ 切勿绕过 Webhook 调度程序来处理合规事件 |

---

## See Also

- [数据主体权利 (DSR)](../../technical-docs/18-module-compliance)
- [同意管理](../../technical-docs/18-module-compliance)
- [数据保留政策](../../technical-docs/18-module-compliance)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)

