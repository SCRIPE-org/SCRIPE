# 商业 CRM 与收入引擎

多租户企业商业运营平台，统一企业客户 360、联系人上下文、线索智能转化、看板式商机推进、2D 工作流工作室、多币种外汇治理与活动时间线。

SCRIPE CRM 模块是专为体育组织、场馆运营方和职业俱乐部设计的核心商业运营引擎。它统筹端到端收入全生命周期：从多渠道线索沉淀与去重，到动态 1..N 阶段推进、高无障碍看板、2D 工作流图谱设计、多币种实时外汇评估，以及不可篡改的销售活动时间线追踪。

## 架构基石与系统边界

基于 .NET 10 清洁架构、AstraFlow CQRS 和 Vite + TanStack Router MVVM 构建，具备多数据库架构隔离（PostgreSQL 18、SQL Server、Oracle）。遵循 D5/B 核心不变式，模块间严禁物理外键，全部通过逻辑 GUID 与 PartyKernel、Identity 和 WorkManagement 协同交互。

### Building 企业客户 360

全方位商业客户档案，映射至 PartyKernel 组织实体，汇总商机金额与联系人树。

### Users 联系人上下文与利益相关方

基于角色的联系人画像，关联 PartyKernel 人员实体，标注关键联系人与决策权限。

### UserPlus 线索获取与双轨转化

多渠道线索收集，支持 ABM 同事关联、每日速率限制及双轨转化路径（新建租户或商业商机），配备防回退锁定。

### TrendingUp 商机交易全生命周期

严格遵循 PD-1 至 PD-5 不变式、有向图路径跃迁与三值多币种外汇快照引擎。

### Kanban 交互式高可访问性看板

高性能视觉交易看板，完全符合 WCAG 2.1 AA 键盘导航标准，支持列头多币种汇总与乐观回退机制。

### Sliders 默认销售流程管理

针对动态 1..N 可配置阶段、赢单概率、出口校验规则及有向跃迁完整性的流程治理。

### Network 主权 2D 工作流工作室

交互式 2D 图形编辑器，配备 8 端口连接节点、正交 SVG 连线、阶段校验门禁与解耦看板列映射。

### DollarSign 双层设置治理与外汇引擎

租户级组织治理结合销售代表个性化偏好，支持多币种实时汇率快照与基准币种统一核算。

### Activity 销售执行台与活动时间线

按时间顺序且不可修改的交互日志，无缝向 WorkManagement 派发后续跟进任务。

## 核心领域聚合根与模型

领域模型严守业务不变式，强制 UTC 时间戳精度，采用 Base64 RowVersion 并发令牌与 D4/B 行级安全控制。

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
public class CrmOpportunity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord, IConcurrencyAwareEntity
{
    public Guid? TenantId { get; set; }
    public string Title { get; set; } = null!;
    public Guid? LeadId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? PartyId { get; set; } // Required before Proposal / Won (PD-1)
    
    public Guid PipelineId { get; set; }
    public Guid StageId { get; set; }
    public string StageKey { get; set; } = null!;
    public string? LastActiveStageKey { get; set; } // Preserved on close for PD-3 reopen
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    public DealKind DealKind { get; set; } = DealKind.NewBusiness;
    public HqOutcomeKind? HqOutcomeKind { get; set; }
    
    public decimal EstimatedAmount { get; set; } // Protected by FLS masking
    public string CurrencyCode { get; set; } = "SAR";
    public DateTime? TargetCloseDate { get; set; }
    public OpportunityStatus Status { get; set; } = OpportunityStatus.Open;
    public byte[] RowVersion { get; set; } = []; // Concurrency token
}
```

## 五层防御体系、FLS 字段脱敏与 PBAC 权限

受控于跨 7 类资源的 32 项细粒度 PBAC 权限、D4/B 行级安全，以及服务器端权威的 FLS 财务字段脱敏。

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## CRM REST API 控制器目录

遵循 RFC-7807 规范，所有 ASP.NET Core 控制器均返回统一的 Result<T> 信封响应。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List CRM opportunities with pagination, search, status, and stage filters under D4/B visibility |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create a qualified commercial opportunity adhering to PD-1 and currency rules |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.stage] | Advance or transition opportunity stage with RowVersion concurrency guard (PD-2) |
| POST | /api/v1/crm/opportunities/{id}/close-won | [crm.opportunities.close] | Close opportunity as Won enforcing verified PartyId (PD-1, PD-4) |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.reopen] | Reopen terminal opportunity restoring exact LastActiveStageKey (PD-3) |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Retrieve comprehensive 360-degree commercial account details with FLS projection |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant default commercial pipeline definition with 5 canonical stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default pipeline stage order, win probabilities, and labels in PostgreSQL |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

## 模块提供程序、播种器与工作空间

通过专用提供程序与播种器无缝接入 SCRIPE 平台基础设施，严格保障数据隔离与配额执行。

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> 所有写操作端点均需提供有效 Bearer JWT 令牌、租户上下文解析与 RowVersion 令牌。

---

## See Also

- [企业客户 360](../../technical-docs/4.5-module-crm)
- [联系人上下文与利益相关方](../../technical-docs/4.5-module-crm)
- [线索获取、资格确认与双轨转化](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)
- [租户默认销售流程管理工作室](../../technical-docs/4.5-module-crm)
- [主权 2D 工作流工作室与动态流程引擎](../../technical-docs/4.5-module-crm)
- [CRM 治理、双层设置体系与外汇引擎](../../technical-docs/4.5-module-crm)
- [销售执行台与活动时间线](../../technical-docs/4.5-module-crm)

