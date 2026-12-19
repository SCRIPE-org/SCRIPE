# 架构概述

整洁架构分层、后端管道、前端 SOLID 流程和模块边界规则。

SCRIPE 遵循严格的 Clean Architecture，包含 Presentation、Application、Domain 和 Infrastructure 四层。依赖规则确保内部层永远不依赖外部层，并在后端与前端一致应用。

## 整洁架构分层

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Vite + TanStack Router Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Vite + TanStack Router, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | AstraFlow, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## 后端架构

后端遵循请求管道 (Request Pipeline) 架构，每个 HTTP 请求流经中间件、控制器、SCRIPE mediator 行为管道，最后到达 CQRS 处理程序。这确保了验证、审计和错误处理的一致性。

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow Send"])
    validation{{"Validation"}}
    audit(["Audit Behavior"])
    handler(["CQRS Handler"])
    response(["Result<T>"])
    request --> middleware
    middleware --> controller
    controller --> astraflow
    astraflow --> validation
    validation --> audit
    audit --> handler
    handler --> response
```

## 前端架构

前端使用 SOLID View/ViewModel 模式，其中视图 (View) 是纯 UI（无状态、无逻辑），而视图模型 (ViewModel) 包含所有业务逻辑。连接器模式将 Vite + TanStack Router 路由（React 组件）与应用逻辑（客户端组件）分离。

**Frontend SOLID Architecture**

```mermaid
graph LR
    page["page.tsx (Connector)"]
    view(["View (Pure UI)"])
    vm(["ViewModel (Logic)"])
    repo{{"Repository"}}
    api["API Service"]
    page -->|"renders"| view
    view -->|"uses hook"| vm
    vm -->|"calls"| repo
    repo -->|"fetches"| api
```

## 模块边界

Modules have strict code boundaries. This supports future extraction, but extraction is not the same as proven production microservices readiness.

| 有模块边界 | 无模块边界 |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## 跨模块通信

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> 事件总线 (Event Bus) 模式计划在未来的版本中推出。目前，模块之间仅通过 URL 导航和共享 ID 进行通信。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [前端架构](../../technical-docs/02-architecture)
- [模块系统](../../technical-docs/02-architecture)

