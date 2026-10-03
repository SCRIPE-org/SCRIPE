# 企业模块目录

SCRIPE 平台中包含的预构建、生产就绪的企业级限界上下文目录的全面汇总。

SCRIPE 自带庞大的、经过预先测试的企业级限界上下文库。从第一天起，您就拥有了一款已有 5 年历史的 SaaS 应用程序的运维成熟度。

## 核心基石

基础架构 (Foundation) 层提供绝对不可协商的基础设施：身份提供商、多租户解析策略、EF Core 上下文抽象以及集中式的 SCRIPE mediator 调度器。它是您的整个应用程序得以扩展的坚如磐石的基石。

| 模块 | 描述 | 关键能力 |
| --- | --- | --- |
| 身份与认证 | 完整的身份验证和用户管理 | JWT, 2FA, 会话管理, 设备跟踪, 社交登录 |
| 多租户系统 | 租户隔离与层级组织 | 行级隔离, 父/子租户, 按租户设置, 白标定制 |
| 角色与权限 | 细粒度访问控制 | RBAC, 字段级限制, 权限分类, 角色克隆 |
| 审计系统 | 全面的活动跟踪 | 4 源管道：API、实体更改、安全事件、业务操作 |
| 菜单系统 | 动态导航管理 | 自引用树结构, 租户级覆盖, 基于角色的可见性 |
| 用户组 (User Groups) | 批量分配角色和限制 | 基于组的 RBAC, 字段级限制, 成员管理, 租户级用户组 |
| 权益 | 基于版本的功能门控与计划管理 | 功能、版本、订阅、覆盖、配额执行、版本化发布、经销商隔离 |

## 通信与 Webhooks

| 模块 | 描述 | 关键能力 |
| --- | --- | --- |
| 通知中心 | 实时推送通知 | SignalR WebSockets, 按租户自动加入, 标记已读/未读, 通知铃铛 UI |
| 电子邮件系统 | 事务性邮件管道 | 基于队列的发送, Scriban 模板, 带退避的重试机制, SMTP/SendGrid |
| Webhooks | 事件驱动集成 | HMAC-SHA256 签名, 指数重试, 订阅管理, 事件目录 |
| 消息模板 | 双语消息渲染 | Scriban 语法, 变量预览, 6 种内置模板, 双语实体 |

## 数据与审计

| 模块 | 描述 | 关键能力 |
| --- | --- | --- |
| 文件上传 | 安全文件处理 | 图像处理管道, 病毒扫描就绪, 租户范围存储, 4 种存储后端 |
| 下载与导出 | 数据导出与文件交付 | 断点续传 (Range), ETag 缓存, 基于会话, 路径遍历防护 |
| 回收站 | 软删除 (Soft-delete) 管理 | 带依赖项恢复, 定时清除, 级联恢复, 按实体设置策略 |
| 用户管理 | 管理级用户操作 | 27 个端点, 批量操作 (Bulk), 企业级操作, 受保护的管理员规则 |

## 加速的业务逻辑

SCRIPE 不是一个空壳；它从第一天起就是一个运转中的企业生态系统。使用我们现有的业务模块（如用户管理、审计日志和通知）作为直接起点，或者克隆它们以快速构建专有功能。

> [!TIP]
> SCRIPE 数据库抽象层开箱即用支持 PostgreSQL、SQL Server 及 SQLite，应用代码零改动。

### users 身份与访问管理 (IAM)

控制细粒度的基于角色的权限，JWT 生命周期和目录同步。

### boxes 资产跟踪模块

映射复杂的层级库存，并通过严格应用领域事件 (domain events) 跟踪状态变化。

### bar-chart 开票与计费引擎

生成 PDF 发票，管理税收区域，并集成 Stripe 或自定义支付网关。

### building Headless CRM 模块

通过完全由 API 驱动的 CRM 架构管理组织层级、客户关系和自定义属性。

### briefcase 工作流与项目模块

管理复杂的状态机和多步骤的组织审批工作流。

### book 专有集成模块

一个纯净的沙盒，利用完全相同的整洁架构边界来容纳您独特的行业逻辑。

## 加密级的模块隔离

目录中的每个模块都严格隔离。通知模块与用户管理模块绝对不共享任何状态。它们纯粹通过异步事件进行通信，保证一个领域的灾难性故障绝不会级联到另一个领域。

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [平台架构](../../commercial-docs/21-platform)
- [企业级技术栈](../../commercial-docs/21-platform)

