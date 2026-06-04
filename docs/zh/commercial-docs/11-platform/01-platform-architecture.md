# 平台架构

探索专为大规模企业设计的 SCRIPE 的整洁架构、AstraFlow mediator 管道以及不可穿透的模块边界在结构上的完美性。

体验超强水平扩展性与纯粹代码组织的完美融合。SCRIPE 架构是一个精心设计的工程基础，能够经受数十年的企业演进。

## 演进式模块化单体

从极简的运维起步，动态演进至深度的微服务复杂性，而无需重写您的核心基石。SCRIPE 绝对的模块隔离保证了当您从快速 MVP 扩展到全球分布式舰队时零摩擦。

<!-- SCRIPE Architecture Layers -->
```text
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js 16 App Router · React · TanStack Query · Zustand  │
├─────────────────────────────────────────────────────────────┤
│                     API Gateway Layer                        │
│  18 REST Controllers · 400+ Endpoints · Swagger/OpenAPI    │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                        │
│  AstraFlow mediator commands/queries · FluentValidation · explicit DTO mapping  │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Entities · Value Objects · Domain Events · Specifications  │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│  EF Core · Redis · SignalR · Hangfire · Blob Storage       │
├─────────────────────────────────────────────────────────────┤
│                      Database Layer                         │
│  SQL Server │ PostgreSQL │ Oracle │ SQLite                  │
└─────────────────────────────────────────────────────────────┘
```

## 不妥协的整洁架构

您的专有业务逻辑坐镇于受保护的核心。通过在数学上将领域层与基础设施和 HTTP 传输层隔离，我们保证您的核心知识产权永远保持纯粹可读、技术无关且易于测试。

**整洁架构依赖关系流**

```mermaid
graph LR
    pres(["表现层 (Presentation)"])
    app(["应用层 (Application)"])
    domain(["领域层 (Domain)"])
    infra{{"基础设施层 (Infrastructure)"}}
    pres -->|"依赖于"| app
    app -->|"依赖于"| domain
    infra -->|"实现"| domain
```

## 不可渗透的模块边界

跨模块的命名空间污染在物理上是不可能的。SCRIPE 通过严格的工具和自动化的 CI 验证来强制执行明确的模块隔离，确保庞大的开发团队能够完全自主运作且不会出现代码合并冲突。

| 边界规则 | 强制执行方式 | 收益 |
| --- | --- | --- |
| 无跨模块直接导入 | TypeScript paths + CI 检查 | 真正的模块隔离 |
| 共享代码仅存于 @core/ | 导入限制规则 | 清晰的依赖关系图 |
| 通过 URL/IDs 跨模块 | 基于路由的导航 | 零耦合 |
| 每个模块自带 DI | 每个模块独立的容器 | 独立的生命周期 |
| 领域事件跨模块通信 | 事件总线 (Event bus) 模式 | 异步解耦 |

## 久经考验的 CQRS 事件管道

彻底摧毁数据库死锁。通过 AstraFlow mediator 管道明确分离命令（写）和查询（读）职责，SCRIPE 允许您独立地扩展、缓存和优化激进的数据摄取流，而完全不会影响亚秒级的读取延迟。

**请求处理管道**

```mermaid
graph LR
    req["HTTP 请求"]
    val(["验证 (Validation)"])
    cache(["缓存检查"])
    audit{{"审计日志记录"}}
    auth["授权 (Authorization)"]
    handler(["处理程序逻辑"])
    resp["响应 (Response)"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## 无摩擦的部署拓扑

| 单体优势 | 网关敏捷性 | 微服务至上 |
| --- | --- | --- |
| ✅ 单一可部署单元 |  API 网关 + 后端服务 | ✅ 将每个模块作为独立服务 |
| ✅ 最简单的运维方式 |  模块级横向扩展 | ✅ 独立的部署周期 |
| ✅ 最适合少于 10 人的团队 |  每个模块拥有团队自主权 | ✅ 最大化的横向扩展 |
| ✅ 最低的基础设施成本 |  中等的基础设施成本 | ✅ 完全的团队独立性 |
| ✅ MVP/初创阶段的理想之选 |  成长型组织的理想之选 | ✅ 企业级规模的理想之选 |

---

## See Also

- [企业级技术栈](../../commercial-docs/11-platform)
- [部署架构](../../commercial-docs/11-platform)

