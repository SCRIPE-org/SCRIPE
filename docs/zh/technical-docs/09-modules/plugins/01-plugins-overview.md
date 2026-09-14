# 合规模块

GDPR、CCPA 和 PDPA 合规自动化——法规、DSR 处理、同意管理、数据保留、资产清单和报告生成。

合规模块是 SCRIPE 的内置法规合规引擎。它通过用于管理数据主体请求、同意记录、保留政策以及生成可供审计的合规报告的自动化工具，帮助平台运营商及其租户保持符合主要数据保护法律（GDPR、CCPA、PDPA）的要求。

> [!NOTE]
> **合规声明**
> 
> 合规模块对于维持监管合规 and 避免罚款至关重要。确保所有功能正确映射到数据处理政策。

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## 什么是合规模块？

合规模块提供了六个相互关联的子系统，涵盖了完整的合规生命周期。SCRIPE 租户无需从头开始构建合规工具，而是获得了一个生产就绪的系统，该系统可以跟踪、自动化和报告他们的数据保护义务。

### Puzzle [modules.plugins.overview.featureTier1]

[modules.plugins.overview.featureTier1Desc]

### Shield [modules.plugins.overview.featureTier2]

[modules.plugins.overview.featureTier2Desc]

### Monitor [modules.plugins.overview.featureSDK]

[modules.plugins.overview.featureSDKDesc]

### Key [modules.plugins.overview.featureGateway]

[modules.plugins.overview.featureGatewayDesc]

### Activity [modules.plugins.overview.featureLogs]

[modules.plugins.overview.featureLogsDesc]

### Bell Webhook 事件

11 个实时 Webhook 事件，涵盖 DSR 生命周期、同意更改、保留执行和报告生成。

## [modules.plugins.overview.tiersTitle]

[modules.plugins.overview.tiersIntro]

| [modules.plugins.overview.thAspect] | [modules.plugins.overview.thTier1] | [modules.plugins.overview.thTier2] |
| --- | --- | --- |
| [modules.plugins.overview.rowWho] | [modules.plugins.overview.rowWhoT1] | [modules.plugins.overview.rowWhoT2] |
| [modules.plugins.overview.rowRuntime] | [modules.plugins.overview.rowRuntimeT1] | [modules.plugins.overview.rowRuntimeT2] |
| [modules.plugins.overview.rowFrontend] | [modules.plugins.overview.rowFrontendT1] | [modules.plugins.overview.rowFrontendT2] |
| [modules.plugins.overview.rowData] | [modules.plugins.overview.rowDataT1] | [modules.plugins.overview.rowDataT2] |
| [modules.plugins.overview.rowAuth] | [modules.plugins.overview.rowAuthT1] | [modules.plugins.overview.rowAuthT2] |
| [modules.plugins.overview.rowQuota] | [modules.plugins.overview.rowQuotaT1] | [modules.plugins.overview.rowQuotaT2] |

## [modules.plugins.overview.architectureTitle]

[modules.plugins.overview.architectureIntro]

```mermaid
graph TD
    catalog["[modules.plugins.overview.nodeCatalog]"]
    %% catalog: [modules.plugins.overview.nodeCatalogDesc]
    install["[modules.plugins.overview.nodeInstall]"]
    %% install: [modules.plugins.overview.nodeInstallDesc]
    tier1host["[modules.plugins.overview.nodeTier1Host]"]
    %% tier1host: [modules.plugins.overview.nodeTier1HostDesc]
    tier2gateway["[modules.plugins.overview.nodeTier2Gateway]"]
    %% tier2gateway: [modules.plugins.overview.nodeTier2GatewayDesc]
    sandbox["[modules.plugins.overview.nodeSandbox]"]
    %% sandbox: [modules.plugins.overview.nodeSandboxDesc]
    logs["[modules.plugins.overview.nodeLogs]"]
    %% logs: [modules.plugins.overview.nodeLogsDesc]
    catalog -->|"[modules.plugins.overview.connInstall]"| install
    install -->|"[modules.plugins.overview.connTier1]"| tier1host
    install -->|"[modules.plugins.overview.connTier2]"| tier2gateway
    tier2gateway -->|"[modules.plugins.overview.connRate]"| sandbox
    tier2gateway -->|"[modules.plugins.overview.connLog]"| logs
```

## [modules.plugins.overview.registrationTitle]

[modules.plugins.overview.registrationIntro]

```mermaid
graph TD
    register["[modules.plugins.overview.nodeRegRegister]"]
    %% register: [modules.plugins.overview.nodeRegRegisterDesc]
    publish(["[modules.plugins.overview.nodeRegPublish]"])
    %% publish: [modules.plugins.overview.nodeRegPublishDesc]
    version(["[modules.plugins.overview.nodeRegVersion]"])
    %% version: [modules.plugins.overview.nodeRegVersionDesc]
    install(["[modules.plugins.overview.nodeRegInstall]"])
    %% install: [modules.plugins.overview.nodeRegInstallDesc]
    upgrade{{"[modules.plugins.overview.nodeRegUpgrade]"}}
    %% upgrade: [modules.plugins.overview.nodeRegUpgradeDesc]
    uninstall["[modules.plugins.overview.nodeRegUninstall]"]
    %% uninstall: [modules.plugins.overview.nodeRegUninstallDesc]
    register -->|"[modules.plugins.overview.connRegDraft]"| publish
    publish -->|"[modules.plugins.overview.connRegPublish]"| version
    version -->|"[modules.plugins.overview.connRegVersion]"| install
    install -->|"[modules.plugins.overview.connRegActive]"| upgrade
    install -->|"[modules.plugins.overview.connRegChange]"| uninstall
```

## 后端架构

合规后端遵循标准的 SCRIPE 三项目模块布局（Domain / Application / Infrastructure），具有专用的 ComplianceDbContext 和 ComplianceController。

<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### CQRS 命令和查询

合规模块使用标准的 SCRIPE 中介者 CQRS 模式。命令处理写操作，查询处理读操作，每个都有专用的 FluentValidation 验证器。

| 类型 | [modules.plugins.overview.cqrsName] | 描述 |
| --- | --- | --- |
| Command | InstallPluginCommand | [modules.plugins.overview.cqrsInstall] |
| Command | UninstallPluginCommand | [modules.plugins.overview.cqrsUninstall] |
| Command | ActivatePluginCommand | [modules.plugins.overview.cqrsActivate] |
| Command | DeactivatePluginCommand | [modules.plugins.overview.cqrsDeactivate] |
| Command | UpgradePluginCommand | [modules.plugins.overview.cqrsUpgrade] |
| Command | UpdatePluginSettingsCommand | [modules.plugins.overview.cqrsSettings] |
| Command | RegisterPluginDefinitionCommand | [modules.plugins.overview.cqrsRegister] |
| Command | SetPluginDataCommand | [modules.plugins.overview.cqrsSetData] |
| Command | GrantPluginPermissionCommand | [modules.plugins.overview.cqrsGrant] |
| Command | SubscribePluginWebhookCommand | [modules.plugins.overview.cqrsSubscribe] |
| Query | GetPluginCatalogQuery | [modules.plugins.overview.cqrsCatalog] |
| Query | GetInstalledPluginsQuery | [modules.plugins.overview.cqrsInstalled] |
| Query | GetPluginDetailsQuery | [modules.plugins.overview.cqrsDetails] |
| Query | GetPluginDataQuery | [modules.plugins.overview.cqrsGetData] |
| Query | GetPluginExecutionLogsQuery | [modules.plugins.overview.cqrsLogs] |

## [modules.plugins.overview.entitiesTitle]

[modules.plugins.overview.entitiesIntro]

| [modules.plugins.overview.entityName] | [modules.plugins.overview.entityBase] | [modules.plugins.overview.entityPurpose] |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | [modules.plugins.overview.entityDefPurpose] |
| PluginVersion | AuditableEntity<Guid> | [modules.plugins.overview.entityVerPurpose] |
| PluginInstallation | AuditableEntity<Guid> | [modules.plugins.overview.entityInstPurpose] |
| PluginPermissionGrant | AuditableEntity<Guid> | [modules.plugins.overview.entityGrantPurpose] |
| PluginDataStore | AuditableEntity<Guid> | [modules.plugins.overview.entityDataPurpose] |
| PluginApiKey | AuditableEntity<Guid> | [modules.plugins.overview.entityKeyPurpose] |
| PluginWebhookSubscription | AuditableEntity<Guid> | [modules.plugins.overview.entityWebhookPurpose] |
| PluginExecutionLog | Entity<Guid> | [modules.plugins.overview.entityLogPurpose] |

## 前端架构

前端在 src/modules/compliance/ 下组织为六个独立的子模块，每个子模块都按照 View/ViewModel 模式具有自己的域、数据和表示层。

<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## [modules.plugins.overview.sdkTitle]

[modules.plugins.overview.sdkIntro]

<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## API 端点概述

所有端点都在 /api/v1/compliances/ 下，并且需要使用 compliance.view 权限进行身份验证。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | [modules.plugins.overview.apiCatalog] | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | [modules.plugins.overview.apiCatalogId] | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | [modules.plugins.overview.apiInstalled] | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | [modules.plugins.overview.apiInstall] | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | [modules.plugins.overview.apiUninstall] | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | [modules.plugins.overview.apiActivate] | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | [modules.plugins.overview.apiDeactivate] | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | [modules.plugins.overview.apiUpgrade] | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | [modules.plugins.overview.apiSettings] | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | [modules.plugins.overview.apiLogs] | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | [modules.plugins.overview.apiDefinitions] | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | [modules.plugins.overview.apiContextTenant] | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | [modules.plugins.overview.apiWebhookSub] | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | [modules.plugins.overview.apiWebhookUnsub] | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | [modules.plugins.overview.apiTokenExchange] | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | [modules.plugins.overview.apiDataGet] | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | [modules.plugins.overview.apiDataSet] | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | [modules.plugins.overview.apiDataDelete] | ApiKey | -- |

## Webhook 事件

合规模块触发 11 个实时 Webhook 事件，外部系统可以订阅这些事件。事件通过 ComplianceWebhookEventCatalog 自动注册，并通过 IWebhookDispatcher 管道进行调度。

| 事件键 | [modules.plugins.overview.webhookTrigger] | 描述 |
| --- | --- | --- |
| plugin.installed | [modules.plugins.overview.whInstalled] | [modules.plugins.overview.whInstalledDesc] |
| plugin.uninstalled | [modules.plugins.overview.whUninstalled] | [modules.plugins.overview.whUninstalledDesc] |
| plugin.activated | [modules.plugins.overview.whActivated] | [modules.plugins.overview.whActivatedDesc] |
| plugin.deactivated | [modules.plugins.overview.whDeactivated] | [modules.plugins.overview.whDeactivatedDesc] |
| plugin.upgraded | [modules.plugins.overview.whUpgraded] | [modules.plugins.overview.whUpgradedDesc] |
| plugin.health_failed | [modules.plugins.overview.whHealthFailed] | [modules.plugins.overview.whHealthFailedDesc] |
| plugin.rate_limit_exceeded | [modules.plugins.overview.whRateLimit] | [modules.plugins.overview.whRateLimitDesc] |

## [modules.plugins.overview.jobsTitle]

[modules.plugins.overview.jobsIntro]

| [modules.plugins.overview.jobId] | [modules.plugins.overview.jobSchedule] | [modules.plugins.overview.jobDesc] |
| --- | --- | --- |
| plugins-soft-delete-cleanup | [modules.plugins.overview.jobSched1] | [modules.plugins.overview.jobDesc1] |
| plugins-health-check | [modules.plugins.overview.jobSched2] | [modules.plugins.overview.jobDesc2] |
| plugins-data-cleanup | [modules.plugins.overview.jobSched3] | [modules.plugins.overview.jobDesc3] |

## [modules.plugins.overview.permissionsTitle]

[modules.plugins.overview.permissionsIntro]

| [modules.plugins.overview.permKey] | [modules.plugins.overview.permGrants] |
| --- | --- |
| plugins_catalog.view | [modules.plugins.overview.permCatalogView] |
| plugins_catalog.install | [modules.plugins.overview.permCatalogInstall] |
| plugins_catalog.uninstall | [modules.plugins.overview.permCatalogUninstall] |
| plugins_installed.view | [modules.plugins.overview.permInstalledView] |
| plugins_installed.manage | [modules.plugins.overview.permInstalledManage] |
| plugins_execution_logs.view | [modules.plugins.overview.permLogs] |
| plugins_definition.create | [modules.plugins.overview.permDefCreate] |
| plugins_permissions.manage | [modules.plugins.overview.permPermManage] |
| plugins_webhooks.manage | [modules.plugins.overview.permWebhooks] |

## 快速入门指南

### Step 1: 播种合规数据

运行开发播种器以填充测试环境的法规配置文件、示例同意目的和保留政策。

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: 配置法规配置文件

导航至管理面板中的合规 → 法规。启用平台运营所依据的法规（GDPR、CCPA、PDPA）。每项法规都定义了将要执行的 SLA 期限和罚款结构。

```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: 提交测试 DSR

创建一个数据主体请求以测试完整生命周期。系统将验证该请求，计算 SLA 期限，并将其提供给合规官进行分配。

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: 记录同意并配置保留

设置同意目的（营销、分析、第三方）并为每个数据类别配置保留政策。当数据老化超过保留期时，保留执行作业将自动应用配置的操作。

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: 生成合规报告

排队一个异步合规报告。报告将在后台生成，并在准备就绪后出现在报告列表中。以 CSV、JSON、XLSX 或 PDF 格式下载。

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

- [[modules.plugins.sdk.title]](../../technical-docs/09-modules/plugins)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)
- [CQRS 模式](../../technical-docs/02-architecture)

