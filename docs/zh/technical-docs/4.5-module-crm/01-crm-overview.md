# 商业 CRM 与收入增长引擎

多租户企业级商业运营平台：整合客户 360、联系人上下文、潜客线索转化、5 阶段交易看板、销售漏斗管理与活动时间线。

SCRIPE CRM 模块是专为体育组织、场馆运营方和职业俱乐部设计的核心商业运营引擎。它全面编排了从多渠道线索捕获、查重和主体验证，到 5 阶段交易推进、无障碍看板流转、默认漏斗治理以及只增不可修改的活动历史追踪的完整收入生命周期。

## 架构基础与系统边界

基于 .NET 10 整洁架构、AstraFlow CQRS 和 Next.js 16 MVVM 构建，具备多数据库模式隔离（PostgreSQL 18 运行时、SQL Server、Oracle）。依据平台不变量 D5/B，CRM 模块杜绝跨模块物理外键，通过逻辑 GUID 契约与主体内核（PartyKernel）、身份系统（Identity）及工单系统（WorkManagement）解耦交互。

### Building 商业客户 360

全面融合 PartyKernel 组织主体的客户全景视图，聚合交易总值、活跃商机数与联系人层级。

### Users 联系人上下文与利益相关者

基于角色的联系人档案，绑定 PartyKernel 个人主体，明确主要商务联系人及多渠道沟通途径。

### UserPlus 线索捕获与双向转化引擎

多渠道潜客接入，具备 ABM 母公司关联、每日调用上限、主体核验门禁与双重转化路径（租户开通 vs 商业交易）。

### TrendingUp 5 阶段交易流转生命周期

严格执行 PD-1 主体核验、PD-2 连续阶段推进、PD-3 重开状态保留、PD-4 结案结果分离与 PD-5 货币隔离不变量。

### Kanban 交互式无障碍看板

高响应流转看板，全面支持 WCAG 2.1 AA 键盘导航、拖拽操作及服务端校验失败时的客户端乐观状态即时回滚。

### Sliders 租户默认销售漏斗治理

租户级漏斗管理工作台，支持阶段命名、1..5 连续置换排序、赢单概率配置与提案前置准入校验。

### Activity 销售执行台与活动时间线

按时间顺序只增记录的客户交互追踪（通话、会议、邮件、任务、备注），并可无缝指派跟进工单至 WorkManagement。

## 核心领域聚合根与模型

领域模型严苛遵循业务不变量、UTC 时间戳精度、Base64 RowVersion 并发控制与 D4/B 行级安全权限。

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

## 5 层防御、字段级脱敏 (FLS) 与 PBAC 权限矩阵

由 6 大资源的 31 个细粒度 PBAC 权限、D4/B 行级安全（负责人、团队、主管授权）及服务端针对无权限角色的财务字段脱敏共同保障。

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## CRM REST API 控制器目录

服务端权威的 ASP.NET Core 控制器，统一返回遵循 RFC-7807 规范的 Result<T> 封装对象。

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

## 模块提供程序、种子程序、权利与工作区

通过专用的提供程序和种子程序与 SCRIPE 平台基础集成。实施严格的商业隔离、配额管理、角色初始化和主轨道工作区导航。

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> 所有变更类端点均需有效的 Bearer JWT 令牌、租户解析上下文以及适用的 RowVersion 并发令牌。

---

## See Also

- [商业客户 360](../../technical-docs/4.5-module-crm)
- [联系人上下文与利益相关者](../../technical-docs/4.5-module-crm)
- [潜客线索捕获、资质审查与双向转化](../../technical-docs/4.5-module-crm)
- [商机生命周期流转与看板效能](../../technical-docs/4.5-module-crm)
- [租户默认销售漏斗管理工作台](../../technical-docs/4.5-module-crm)
- [销售执行台与活动时间线](../../technical-docs/4.5-module-crm)

