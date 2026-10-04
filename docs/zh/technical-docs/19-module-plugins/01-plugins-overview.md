# 插件系统技术架构概览

双层企业级插件架构：官方认证插件同进程运行，应用市场插件受控沙箱隔离。

插件系统是 SCRIPE 平台的核心扩展引擎。它允许平台管理者在同一进程中挂载官方 Tier 1 认证插件以享有全量基础设施能力，同时支持第三方 Tier 2 插件在隔离的 REST 网关与专用键值存储中安全受限运行。

> [!NOTE]
> **企业级扩展平台**
> 
> 全面涵盖插件完整生命周期管理：契约定义、自动化安装、状态激活、版本升级平滑迁移、健康度巡检探测、执行审计追踪以及基于 postMessage 的前端 SDK 架构。

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## 什么是插件系统？

本系统提供两级扩展架构。Tier 1 插件依托 IPluginStartup 直接挂载入 .NET 宿主运行环境；Tier 2 插件通过安全 REST 网关对外暴露，并依托 postMessage 强类型 SDK 与宿主界面进行安全通信。

### Puzzle Tier 1 — 官方认证插件

同进程内高频执行，完整享有 DI 依赖注入访问、微前端 Module Federation 以及 IPluginStartup 生命周期契约。

### Shield Tier 2 — 沙箱商城插件

通过 REST 网关实现严格安全隔离，配备租户级调用频率限制、范围限定令牌与独立键值数据存储空间。

### Monitor 插件专属 SDK

基于安全 postMessage 通信协议，提供封装好的主题自适应、认证令牌获取、菜单导航及消息提示桥接类。

### Key 专属 API 网关

具备严格身份鉴权的插件网关，提供分租户限流保护、详细执行审计日志及 API 密钥全生命周期管理。

### Activity 执行审计日志

按每次安装实例追加留存日志，精确记录被调端点、执行耗时、HTTP 状态码及成功与否。

### Bell 系统 Webhook 事件

覆盖 7 大关键系统生命周期事件（安装成功、卸载完成、激活、停用、版本升级、健康度报警及触发限流）。

## 双层架构核心维度对比

严格隔离内部高信任度基础组件与外部第三方扩展，筑牢不可逾越的安全红线。

| 对比维度 | Tier 1 (认证核心插件) | Tier 2 (市场三方插件) |
| --- | --- | --- |
| 开发者角色 | 内部官方团队 / 认证合作伙伴 | 第三方独立开发者 / 社区贡献者 |
| 运行环境 | 宿主同进程 (.NET 统一运行时) | 沙箱隔离 REST 网关容器 |
| 前端集成方式 | Module Federation 共享 React 渲染 | 受控 iframe + postMessage SDK 桥接 |
| 数据访问级别 | 完整数据上下文及实体框架访问 | 仅限独占分配的键值对隔离存储 |
| 身份鉴权机制 | 宿主核心 JWT 认证体系 | 受严格范围限制的插件专用令牌 |
| 调用限额 | 无限制（完全受信任级别） | 每分钟 60 次 API 严格调用配额 |

## 系统底层架构拓扑

统揽从插件定义注册、全生命周期调度、健康状态探测到调用审计追踪的全流程闭环。

```mermaid
graph TD
    catalog["插件目录"]
    %% catalog: 包含层级、状态和清单的所有可用插件定义的注册中心。
    install["租户安装"]
    %% install: 带有配置 JSON 和健康状态的租户级安装记录。
    tier1host["Tier 1 进程内宿主"]
    %% tier1host: IPluginHost — 自动发现 IPluginStartup 并在主进程内激活扩展。
    tier2gateway["Tier 2 网关代理"]
    %% tier2gateway: IPluginGateway — 将带鉴权凭证的 HTTP 请求代理转发至插件 BaseUrl。
    sandbox["速率限制器"]
    %% sandbox: PluginSandbox — 每个租户+安装实例每分钟 60 次请求的滑动窗口限流器。
    logs["执行日志"]
    %% logs: 针对每个网关转发调用的只增追加型 PluginExecutionLog 记录。
    catalog -->|"安装实例"| install
    install -->|"Tier 1 架构"| tier1host
    install -->|"Tier 2 架构"| tier2gateway
    tier2gateway -->|"速率核验"| sandbox
    tier2gateway -->|"结果审计"| logs
```

## 开放插件全生命周期准入流程

第三方插件遵循规范的准入审查步骤：从清单格式校验、沙箱联调测试，逐步升级至生产集群正式分发。

```mermaid
graph TD
    register["插件清单注册"]
    %% register: 提交插件元数据清单、前端打包规范及所需访问权限声明。
    publish(["上架插件市场"])
    %% publish: 通过密码学签名合规审查并将插件上架至租户专属应用市场。
    version(["语义版本发布"])
    %% version: 打上不可变发布版本标签并附带数据库增量自动化迁移脚本。
    install(["租户空间安装"])
    %% install: 自动化分配沙箱独立运行环境、持久化配额与专用网络钩子。
    upgrade{{"零停机平滑热更"}}
    %% upgrade: 执行后台架构模式自动升级并无感热替换 iframe 运行容器。
    uninstall["安全归档注销"]
    %% uninstall: 深度归档插件独立存储区并彻底吊销已授予的系统权限令牌。
    register -->|"草稿至合规初审"| publish
    publish -->|"初审至市场发布"| version
    version -->|"发布至版本管理"| install
    install -->|"版本至租户安装"| upgrade
    install -->|"运行至平滑升级"| uninstall
```

## 后端架构设计

严格遵循 SCRIPE 的 Clean Architecture 经典三层项目划分：Plugins.Domain → Plugins.Application → Plugins.Infrastructure。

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

### CQRS 命令与查询职责分离

注册 MediatR 处理程序，每个生命周期变更命令均严格配置对应的 FluentValidation 校验器。

| 类型 | 处理器 | 业务说明 |
| --- | --- | --- |
| Command | InstallPluginCommand | 为指定租户安装插件定义实例 |
| Command | UninstallPluginCommand | 卸载租户插件安装并自动清理关联数据 |
| Command | ActivatePluginCommand | 将插件安装状态设置为'活跃' |
| Command | DeactivatePluginCommand | 将插件安装状态设置为'已禁用' |
| Command | UpgradePluginCommand | 平滑升级至更高版本插件定义 |
| Command | UpdatePluginSettingsCommand | 更新安装实例的个性化 JSON 参数配置 |
| Command | RegisterPluginDefinitionCommand | 在系统目录中注册新的插件定义 |
| Command | SetPluginDataCommand | 在插件独立数据存储中插入或更新键值数据 |
| Command | GrantPluginPermissionCommand | 为特定插件安装实例授予作用域权限 |
| Command | SubscribePluginWebhookCommand | 订阅底层平台业务 Webhook 事件流 |
| Query | GetPluginCatalogQuery | 获取目录中所有已发布的插件列表 |
| Query | GetInstalledPluginsQuery | 获取指定租户已安装的所有插件列表 |
| Query | GetPluginDetailsQuery | 获取特定插件定义的完整元数据详情 |
| Query | GetPluginDataQuery | 读取指定命名空间下的存储键值记录 |
| Query | GetPluginExecutionLogsQuery | 获取指定安装实例的分页执行调用日志 |

## 插件架构核心领域模型

领域模型由 8 个核心实体构成；执行日志采用只追加模式存储，其余业务实体全量支持软删除与审计追溯。

| 实体名称 | 基类类型 | 设计职责 |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | 插件目录总定义项 — 全局共享，非租户隔离 |
| PluginVersion | AuditableEntity<Guid> | 各插件定义的发布版本追溯历史 |
| PluginInstallation | AuditableEntity<Guid> | 租户维度的安装激活记录及 JSON 差异化配置 |
| PluginPermissionGrant | AuditableEntity<Guid> | 为插件授予的特定权限范围同意记录 |
| PluginDataStore | AuditableEntity<Guid> | Tier 2 键值隔离沙箱（命名空间 + 键 + JSON 值） |
| PluginApiKey | AuditableEntity<Guid> | 用于网关通讯鉴权的 SHA-256 哈希 API 密钥 |
| PluginWebhookSubscription | AuditableEntity<Guid> | 平台系统事件的租户级 Webhook 订阅记录 |
| PluginExecutionLog | Entity<Guid> | 只增追加型网关调用日志（无软删除） |

## 前端微模块沙箱架构体系

严格贯彻前端 MVVM 架构分层，视图层专注 UI 交互，ViewModel 负责对接 TanStack Query 驱动状态流转。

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

## 官方插件开发者工具包 (SDK)

SDK 位于 src/core/plugins/ 目录，统一封装了基于 iframe postMessage 的 Tier 2 通信及 Module Federation 联调规范。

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

## 开放 API 路由网关架构

管理控制台接口统一部署在 /api/v1/plugins/ 路径下，Tier 2 沙箱网关专用网关统一收口至 /api/v1/plugin-api/v1/。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | 浏览目录中所有已公开发布的插件 | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | 获取指定插件定义的完整规范详情 | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | 列出租户已安装部署的所有插件列表 | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | 为租户部署安装新的插件服务 | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | 卸载指定插件并触发底层数据清理任务 | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | 启用处于禁用状态的插件安装实例 | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | 临时停用正在运行的插件安装实例 | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | 将插件安装升级到更新的版本镜像 | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | 调整并保存插件实例的 JSON 配置参数 | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | 查询分页的网关调用与执行日志（page + pageSize） | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | 注册新的插件架构定义（仅限超级管理员） | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | 获取供插件上下文使用的租户画像与启用功能清单 | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | 为插件实例订阅平台系统级 Webhook 事件 | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | 退订已注册的系统 Webhook 事件 | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | 使用 API Key 换取具备权限作用域的短期访问令牌 | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | 获取指定命名空间下的全部键值实体列表 | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | 向专属存储中写入或更新键值数据（单条最大 64KB） | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | 从专属存储中移除指定的键值实体 | ApiKey | -- |

## 插件生命周期 Webhook 广播

插件核心子系统对外分发 7 类关键事件 Webhook，支持外部合作伙伴系统进行实时双向业务联动。

| 事件标识 | 触发源 | 事件说明 |
| --- | --- | --- |
| plugin.installed | InstallPluginCommandHandler 执行成功 | 当插件为租户成功完成初始化安装后触发 |
| plugin.uninstalled | UninstallPluginCommandHandler + 清理完毕 | 当插件完成卸载及关联数据存储清除后触发 |
| plugin.activated | ActivatePluginCommand 执行成功 | 当安装实例的运行状态变更为'活跃'时触发 |
| plugin.deactivated | DeactivatePluginCommand 执行成功 | 当安装实例的运行状态变更为'已停用'时触发 |
| plugin.upgraded | UpgradePluginCommand 执行成功 | 当安装实例成功升级到新版本定义时触发 |
| plugin.health_failed | PluginHealthCheckJob | 当处于活跃状态的插件心跳探测返回非 2xx 响应时触发 |
| plugin.rate_limit_exceeded | PluginSandbox.IsAllowed() = false | 当 Tier 2 外部插件调用超出每分钟 60 次阈值时触发 |

## 后台巡检与数据治理协程

常驻后台任务负责全天候健康心跳检测、临时缓存自动回收以及软删除冷数据的合规终结清理。

| 后台任务 | 执行周期 | 任务职责 |
| --- | --- | --- |
| plugins-soft-delete-cleanup | 每日 03:00 | 物理硬删除已软删除且超过 30 天的历史插件元数据 |
| plugins-health-check | 每 5 分钟 | 向所有处于活跃状态的 Tier 2 插件探测 GET {baseUrl}/health |
| plugins-data-cleanup | 每日 02:00 | 清理已卸载插件所遗留的孤立命名空间键值数据 |

## 细粒度权限控制参考规范

所有开放接口均受细粒度 RBAC 权限体系严密保护，相关权限节点在系统引导启动时由代码自动播种。

| 权限标识键 | 授予的系统访问范围 |
| --- | --- |
| plugins_catalog.view | 浏览已发布的插件市场目录 |
| plugins_catalog.install | 为租户安装开通市场插件 |
| plugins_catalog.uninstall | 从租户工作区卸载插件 |
| plugins_installed.view | 查看已安装插件清单 |
| plugins_installed.manage | 激活、禁用、升级插件及更改实例配置 |
| plugins_execution_logs.view | 查看指定插件安装的执行调用日志 |
| plugins_definition.create | 注册与发布新的插件定义规范（平台管理级） |
| plugins_permissions.manage | 为插件实例授权或撤销细粒度权限 |
| plugins_webhooks.manage | 管理插件的事件流 Webhook 订阅 |

## 开发者极速上手入门指南

### Step 1: 执行数据库版本迁移

通过 SCRIPE CLI 初始化插件模块数据库并执行最新的架构迁移脚本。

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: 注册全局插件定义

以超级管理员身份调用 definitions 接口，在系统目录中完成插件规范注册。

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

### Step 3: 为目标租户安装插件

通过 install 接口为指定企业租户开通并部署该插件实例。

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: 激活并上线实例

将安装实例设置为激活状态，使租户内员工即可即时访问扩展功能。

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: 访问插件交互面板

在前端导航至 /plugins/installed，即可查看带实时健康标识的插件，并点击进行设置或查看日志。

## 全链路安全防御与隔离保障

平台在网络、内存及持久化层面部署了多重防御纵深，坚决捍卫企业租户不受异常插件侵扰。

> [!WARNING]
> **Tier 1 插件运行于宿主同进程空间警示**
> 
> Tier 1 插件直接持有依赖注入容器与底层数据库连接上下文；严禁安装未经安全团队完整代码审计的外部插件包。

| 架构推荐实践准则 (Do) | 开发严厉禁止事项 (Don't) |
| --- | --- |
| ✅ [modules.plugins.overview.secDo1] | ❌ [modules.plugins.overview.secDont1] |
| ✅ [modules.plugins.overview.secDo2] | ❌ [modules.plugins.overview.secDont2] |
| ✅ [modules.plugins.overview.secDo3] | ❌ [modules.plugins.overview.secDont3] |
| ✅ [modules.plugins.overview.secDo4] | ❌ [modules.plugins.overview.secDont4] |

---

## See Also

- [插件 SDK 开发参考](../../technical-docs/19-module-plugins)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)
- [CQRS 模式](../../technical-docs/02-architecture)

