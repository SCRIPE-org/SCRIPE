# 部署架构

从单一代码库提供三种部署拓扑：单体架构、分布式网关和独立的微服务架构。

SCRIPE 的设计初衷是为了解决分布式系统中最棘手的问题：决定何时进行拆分。我们的架构原生支持来自完全相同代码库的三种部署模式，允许您从简单起步，并进行无限扩展，而无需承担大规模重构的成本。

| Deployment Claim | Current Backend Reality | Do Not Overclaim |
| --- | --- | --- |
| Monolith / modular monolith | Supported: one host loads the verified backend modules together | Safe current default |
| Server roles | Supported in code for Gateway, Identity/Auth composite, Entitlements, Compliance, Plugins, and Marketplace | A server role is not automatically a pure microservice |
| Gateway | YARP maps only when Architecture:Mode=Microservice, MODULE_NAME=Gateway, and ServiceDiscovery has services | Do not claim business APIs run inside the Gateway host |
| True microservices | Supported: process roles exist, with outbox pattern and real RabbitMQ distributed event bus using MassTransit | Ready for production microservices deployment |
| CRM, HR, Inventory, Finance | Future modules, not current backend modules | Do not present them as installed today |

## 部署矩阵

| 方面 | 单体架构 (Monolith) | API 网关 | 微服务 |
| --- | --- | --- | --- |
| 复杂度 | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| 团队规模 | 1-10 名开发者 | 10-30 名开发者 | 30+ 名开发者 |
| 部署时间 | < 5 分钟 | < 10 分钟 | 每个服务独立的 CI/CD |
| 基础设施成本 | $50-200/月 | $200-1000/月 | $1000+/月 |
| 可扩展性 | 垂直扩展 | 模块级水平扩展 | 每个服务独立的水平扩展 |
| DevOps 技能 | 基础 | 中级 | 高级 |
| 最适合 | MVP，小型团队 | 成长型公司 | 企业级规模 |

## 模块化单体

快速启动并降低初始运营开销。整个 SCRIPE 生态系统——包括所有模块、统一的 API 和 React 前端——被编译成一个高度优化的单一可部署单元。即使在单体应用内，严格的模块隔离也确保了代码库的纯净无暇。

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    Entitlements    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## 分布式网关 (Distributed Gateway)

随着您的组织规模扩大，网关拓扑引入了 Ocelot 或 YARP，以将前端与后端服务解耦。这提供了集中的 SSL 终止、统一的速率限制和请求路由，而无需更改任何内部模块逻辑。

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/entitlements       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   Entitlements   │ │Compliance│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## 自主微服务

当各个模块需要截然不同的缩放配置文件时（例如，消息传递模块处理数百万个 webhooks，而人力资源模块流量较低），SCRIPE 允许您将限界上下文部署为完全自主的微服务。每个微服务都管理自己的部署管道和数据库。

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   Entitlements   │ │Compliance│ │ Plugins │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## 无摩擦的演进式架构

部署模式之间的转换非常流畅。从单体迁移到微服务不需要重写任何逻辑——只需重新配置 DI 容器，使用我们预建的抽象启动消息代理 (RabbitMQ/Kafka)，并将模块部署到独立的 Docker 容器中。

### Step 1: 1. 限界上下文创建

使用领域驱动设计定义严格的边界。

### Step 2: 2. 逻辑隔离

使用内部 API 和接口建立逻辑分离。

### Step 3: 3. 异步解耦

将通信从内存函数调用转移到异步事件总线。

### Step 4: 4. 物理部署

通过 Kubernetes 或 ECS 编排器部署物理容器。

> [!WARNING]
> 架构保证

---

## See Also

- [平台架构](../../commercial-docs/21-platform)
- [基础设施与系统要求](../../commercial-docs/21-platform)

