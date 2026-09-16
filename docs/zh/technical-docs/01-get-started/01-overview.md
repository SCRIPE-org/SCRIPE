# 概述

介绍 SCRIPE 企业级平台的架构、功能和技术栈。

SCRIPE 是一个基于模块化单体 (Modular Monolith) 架构构建的生产级企业平台。它提供了构建可扩展业务应用所需的一切：身份验证、授权、多租户、审计日志、实时事件以及全面的管理后台 —— 全部开箱即用。该平台作为单一二进制文件运行，可部署为单体应用，也可在不更改代码的情况下拆分为微服务。

### layers 模块化单体

边界清晰的隔离模块：独立开发、测试和部署。相同的二进制文件，灵活的部署方式。

### zap CQRS + SCRIPE mediator

具有 4 个行为管道的命令/查询分离：验证、功能控制 (feature gating)、缓存和性能监控。

### shield 企业级安全

统一的基于策略的访问控制 (PBAC) 引擎，结合了 RBAC、GBAC 和 ABAC。包含 2FA、字段级限制、限流、会话管理和不可变的审计追踪。

### users 多租户 (Multi-Tenancy)

使用 EF Core 全局查询过滤器实现行级租户隔离。每个租户具有独立的设置、品牌定制和数据作用域。

### database 灵活数据库

在 SQL Server、PostgreSQL 或 Oracle 之间切换。将所有模块运行在一个共享数据库中（Single 模式）或为每个模块分配独立数据库（Multi 模式）——通过单一配置选项控制。

### rocket 灵活部署

通过单一的 MODULE_NAME 环境变量，可部署为单体、微服务或混合架构。

### key 企业级 SSO 与身份提供商

原生的 OIDC/OAuth2 身份提供商，支持在整个生态系统中实现真正的单点登录。作为主要身份提供商（类似于 Keycloak），无缝管理外部客户端应用程序。

## 架构拓扑

SCRIPE 以三种部署模式运行，完全由单一环境变量控制。相同的已编译二进制文件可以作为单体（所有模块）、微服务（单个模块）或 API 网关（YARP 代理）运行。

**System Architecture**

```mermaid
graph TD
    client(["Client (Next.js 16)"])
    gateway(["API Gateway (YARP)"])
    host["Host Layer — Program.cs"]
    middleware{{"10 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 3 Behaviors"])
    domain(["Domain Layer — 15 Entities"])
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## 部署模式

MODULE_NAME 环境变量决定了启动时加载哪些模块。为空时，注册所有模块（单体模式）。设置为特定模块名称时，仅加载该模块（微服务模式）。设置为 'Gateway' 时，激活 YARP 反向代理。

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway role | YARP proxy only, no business controllers | Edge routing when ServiceDiscovery is configured |
| MODULE_NAME=Identity | Composite server role | Identity + Entitlements services, Auth/signup controllers | Auth and self-service signup host |
| MODULE_NAME=Entitlements | Server role | Entitlements services and controllers | Platform billing and feature control |
| MODULE_NAME=Compliance | Server role | Compliance services and controllers | Compliance API host |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// MODULE_NAME is resolved as a server role.
// Identity/Auth roles intentionally load Identity + Entitlements for signup.
// Gateway loads no business modules and only maps YARP when ServiceDiscovery exists.
```

## 技术栈

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | AstraFlow mediator | 12+ | Command/Query separation |
| Validation | FluentValidation | 11+ | Request validation pipeline |
| ORM | Entity Framework Core | 10 | Multi-database O/R mapping |
| Caching | IMemoryCache + Redis | — | L1/L2 cache layers |
| Real-time | SignalR | 10 | WebSocket hubs for live data |
| Background Jobs | Hangfire | 1.8+ | Recurring and fire-and-forget jobs |
| Frontend Framework | Next.js | 16 (App Router) | Server/Client hybrid rendering |
| UI Library | Shadcn/ui + Radix | — | Accessible component primitives |
| State Management | TanStack Query + Zustand | v5 / v5 | Server state + client state |
| Styling | Tailwind CSS + CSS Modules | 4 | Utility-first with scoped styles |
| Localization | Custom LanguageProvider | — | 7-language RTL/LTR support |

## 服务注册顺序

Program.cs 中的服务注册顺序在架构上具有重要意义。改变顺序会导致运行时失败。核心基础设施必须在模块之前注册，并且 SCRIPE mediator 需要首先收集模块程序集标记。

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddScripeObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | AstraFlow mediator + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> 请勿重新排列 Program.cs 中的服务注册顺序。AddCoreInfrastructure 必须在模块之前（模块依赖 ICurrentUser），AddCoreApplication 必须在模块之后（SCRIPE mediator 需要其程序集）。

## 环境变量配置

| Environment | Config File | Features |
| --- | --- | --- |
| Development | [appsettings.Development.json] | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle | [appsettings.Oracle.example.json] | Oracle provider configuration |
| PostgreSQL | [appsettings.PostgreSQL.example.json] | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: SCRIPE_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> 仅加载以 SCRIPE_ 开头的环境变量。例如，SCRIPE_ConnectionStrings__DefaultConnection 会覆盖连接字符串。双下划线 (__) 代表 JSON 配置中的嵌套层级。

---

## See Also

- [环境要求](../../technical-docs/01-get-started)
- [快速入门](../../technical-docs/01-get-started)
- [架构概述](../../technical-docs/02-architecture)

