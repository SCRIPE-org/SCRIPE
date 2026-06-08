# SCRIPE Documentation

---

## Part I -- Technical

---

# 概述

介绍 SCRIPE 企业级平台的架构、功能和技术栈。

SCRIPE 是一个基于模块化单体 (Modular Monolith) 架构构建的生产级企业平台。它提供了构建可扩展业务应用所需的一切：身份验证、授权、多租户、审计日志、实时事件以及全面的管理后台 —— 全部开箱即用。该平台作为单一二进制文件运行，可部署为单体应用，也可在不更改代码的情况下拆分为微服务。

### layers 模块化单体

边界清晰的隔离模块：独立开发、测试和部署。相同的二进制文件，灵活的部署方式。

### zap CQRS + AstraFlow mediator

具有 6 个行为管道的命令/查询分离：日志记录 (logging)、流日志记录 (stream logging)、验证、功能控制 (feature gating)、网络钩子分发 (webhook dispatching) 和缓存。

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
    middleware{{"29 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 6 Behaviors"])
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
| MODULE_NAME=Gateway | Gateway | YARP proxy only, no modules | Microservice router |
| MODULE_NAME=Identity | Microservice | Identity module only | Independent scaling |
| MODULE_NAME=Inventory | Microservice | Inventory module only | Independent scaling |
| MODULE_NAME=Orders | Microservice | Orders module only | Independent scaling |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// Gate each module behind a simple check:
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}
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

Program.cs 中的服务注册顺序在架构上具有重要意义。改变顺序会导致运行时失败。核心基础设施必须在模块之前注册，并且 AstraFlow mediator 需要首先收集模块程序集标记。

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
> 请勿重新排列 Program.cs 中的服务注册顺序。AddCoreInfrastructure 必须在模块之前（模块依赖 ICurrentUser），AddCoreApplication 必须在模块之后（AstraFlow mediator 需要其程序集）。

## 环境变量配置

| Environment | Config File | Features |
| --- | --- | --- |
| Development |  | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle |  | Oracle provider configuration |
| PostgreSQL |  | PostgreSQL provider configuration |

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



---

# 环境要求

开发所需的工具、数据库设置和环境配置。

在开始使用 SCRIPE 开发之前，请确保您的开发机已安装所需的工具。本页涵盖了确切的版本要求、数据库支持、逐步设置以及 Docker 快速启动指南。

## 必备工具

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## 数据库支持

SCRIPE 开箱即支持三种数据库提供程序：SQL Server、PostgreSQL 和 Oracle。通过 appsettings.json 中的 Database.Provider 设置配置提供程序。此外，Database.Mode 设置控制数据库隔离：'Single' 将所有模块表放在一个共享数据库中，而 'Multi'（默认）允许每个模块拥有独立的数据库和单独的连接字符串。

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection |  |
| PostgreSQL | 14+ | DefaultConnection |  |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection |  |

> [!TIP]
> 对于本地开发，使用 Docker 运行 SQL Server 是最快的设置方式。使用下方的 Docker Compose 文件，可在几秒钟内启动 SQL Server 和 Redis。

## 环境设置

### Step 1: 验证工具版本

确保已安装所有必备工具并满足最低版本要求。

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: 克隆仓库

克隆包含后端和前端 Git 子模块的 Monorepo (单体仓库)。

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: 配置连接字符串

更新数据库连接字符串以指向您的本地数据库实例。

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SCRIPE;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: 后端设置

还原 NuGet 包并应用 Entity Framework 迁移以创建数据库架构。

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: 前端设置

安装 npm 依赖项并创建您的本地环境配置文件。

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## Docker 快速启动

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  scripe-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - scripe-data:/var/opt/mssql

  scripe-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  scripe-api:
    build:
      context: ./SCRIPE-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=scripe-db;Database=SCRIPE;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - scripe-db
      - scripe-redis

volumes:
  scripe-data:
```

> [!NOTE]
> 上述 Docker Compose 文件为本地开发设置了 SQL Server 2022 和 Redis 7。scripe-api 服务从后端 Dockerfile 构建，并自动连接到这两个服务。

---

## See Also

- [概述](../../technical-docs/01-get-started)
- [快速入门](../../technical-docs/01-get-started)



---

# 快速入门

在 5 分钟内本地运行 SCRIPE，包括后端、前端和验证步骤。

本指南将引导您启动后端 API 服务器和前端开发服务器，然后通过健康检查和 API 测试验证一切是否正常运行。

## 启动后端

### Step 1: 还原依赖项

还原解决方案的所有 NuGet 包。

```bash
cd SCRIPE-Backend
dotnet restore
```

### Step 2: 应用数据库迁移

运行 Entity Framework 迁移以创建或更新数据库架构。

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: 运行 API 服务器

在 https://localhost:5001 启动后端 API 服务器。

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> API 服务器默认在 https://localhost:5001 启动。在开发模式下，可通过 /swagger 访问 Swagger UI。

## 启动前端

### Step 1: 安装依赖项

使用 pnpm 安装所有 npm 依赖项，以获得更快、更省磁盘的安装体验。

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: 配置环境

创建一个包含 API URL 和应用名称的 .env.local 文件。

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=SCRIPE
```

### Step 3: 启动开发服务器

在 http://localhost:3000 启动 Next.js 开发服务器。

```bash
pnpm dev
```

## 默认凭据

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.org | P@ssw0rd | Full system access, all modules |
| Tenant Admin | tenant@scripe.org | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.org | User@123 | Read-only, limited actions |

> [!CAUTION]
> 请在生产环境中立即更改这些密码！默认凭据由数据库迁移种子数据生成，仅应用于本地开发。

## 验证安装

一旦两个服务器都在运行，请使用以下检查验证安装是否成功。

#### Health Check

```bash
curl https://localhost:5001/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5001/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@scripe.org","password":"P@ssw0rd"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## SCRIPE 命令行工具 (CLI)

SCRIPE CLI (scripe-cli) 提供了脚手架命令来生成模块、实体、命令、查询等。它会自动遵循项目的架构约定。

<!-- SCRIPE CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
scripe new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
scripe new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
scripe db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
scripe db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [环境要求](../../technical-docs/01-get-started)
- [项目结构](../../technical-docs/01-get-started)



---

# 项目结构

SCRIPE Monorepo 的完整目录布局：根目录、后端、前端和模块解剖。

SCRIPE 被组织为一个包含三个主要部分的 Git 子模块 Monorepo：根仓库、后端子模块和前端子模块。了解这种结构对于在代码库中进行导航至关重要。

## 根 Monorepo

<!-- SCRIPE/ (Root Monorepo) -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 Backend (Git Submodule)
├── SCRIPE-Frontend/         # Next.js 16 Frontend (Git Submodule)
├── tools/scripe-cli/        # CLI scaffolding tool
├── docs/                    # Technical documentation (67 files)
├── docs-commercial/         # Commercial documentation (25 files)
├── .gitmodules              # Submodule configuration
└── README.md                # Root README
```

## 后端结构

<!-- SCRIPE-Backend/ Structure -->
```text
SCRIPE-Backend/
├── src/
│   ├── Host/
│   │   └── API/
│   │       ├── Program.cs              # 30 lines — Entry point & extension wiring
│   │       ├── Controllers/            # 18 REST controllers
│   │       ├── Extensions/             # Middleware, CORS, YARP
│   │       └── Middleware/             # Request logging, audit
│   │
│   ├── Core/
│   │   ├── Core.Application/           # AstraFlow mediator, Behaviors, CQRS
│   │   ├── Core.Domain/                # Base entities, Result<T>
│   │   └── Core.Infrastructure/        # DI, Caching, Events, Blob
│   │
│   └── Modules/
│       └── Identity/
│           ├── Identity.Domain/         # 15 entities, Zod-like specs
│           ├── Identity.Application/    # Commands, Queries, DTOs
│           └── Identity.Infrastructure/ # EF DbContext, Repos
│
├── tests/
│   ├── Unit/                           # xUnit unit tests
│   ├── Integration/                    # API integration tests
│   └── Architecture/                   # ArchTest conventions
│
└── docs/                               # Backend-specific docs
```

## 前端结构

<!-- SCRIPE-Frontend/ Structure -->
```text
SCRIPE-Frontend/
├── src/
│   ├── app/                            # Next.js App Router (connectors only)
│   │   ├── (auth)/                     # Auth pages (login, register)
│   │   ├── (modules)/                  # Module pages (admin, docs, etc.)
│   │   └── layout.tsx                  # Root layout with providers
│   │
│   ├── core/                           # Shared infrastructure
│   │   ├── ui/                         # Shadcn components (Button, Input, etc.)
│   │   ├── providers/                  # LanguageProvider, MainProvider
│   │   ├── store/                      # Zustand stores (Auth, UI, Toast)
│   │   ├── network/                    # API client, interceptors
│   │   ├── locales/                    # i18n dictionaries (7 languages)
│   │   └── common/                     # Result<T>, errors, constants
│   │
│   └── modules/                        # Feature modules (isolated)
│       ├── auth/                       # Authentication module
│       ├── admin/                      # Admin panel + sub-modules
│       │   ├── dashboard/              # Dashboard stats
│       │   ├── user-management/        # User CRUD
│       │   ├── role-management/        # Role + permissions
│       │   └── tenant-management/      # Multi-tenant admin
│       ├── home/                       # Home/landing page
│       └── docs/                       # Documentation portal (this)
│
└── public/                             # Static assets
```

## 模块解剖

每个前端模块都遵循相同的结构。这种一致性使得只要您理解了一个模块，就很容易浏览任何其他模块。每层都有严格的职责和导入规则。

| Directory | Layer | Contents | Imports Allowed |
| --- | --- | --- | --- |
| domain/entities/ | Domain | Zod schemas, business rules | External packages only |
| domain/interfaces/ | Domain | Repository contracts | Domain entities |
| data/models/ | Data | API DTOs (raw API shapes) | @core/network |
| data/mappers/ | Data | DTO ↔ Entity mapping | Domain + Data models |
| data/repositories/ | Data | Interface implementations | @core/network, mappers |
| presentation/viewmodels/ | Presentation | React hooks with logic | Domain interfaces, TanStack Query |
| presentation/views/ | Presentation | Pure UI (<60 lines) | ViewModels, components |
| presentation/components/ | Presentation | Reusable section UI | @core/ui, own module only |
| di.ts | Root | DI container for module | Repositories, services |
| index.ts | Root | Public API exports | Views, entities |

| 允许的导入 | 禁止的导入 |
| --- | --- |
| ✅ @core/* — Shared infrastructure | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files | ❌ ../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages | ❌ Embedding other module entities directly |

> [!WARNING]
> 模块边界是绝对的铁律。模块之间不能互相导入代码。如果需要共享代码，必须将其移动到 @core/ 下。跨模块数据只能通过路由参数 (URL) 或共享 ID 传递。

---

## See Also

- [概述](../../technical-docs/01-get-started)
- [模块系统](../../technical-docs/02-architecture)



---

# 架构概述

整洁架构分层、后端管道、前端 SOLID 流程和模块边界规则。

SCRIPE 遵循严格的 Clean Architecture，包含 Presentation、Application、Domain 和 Infrastructure 四层。依赖规则确保内部层永远不依赖外部层，并在后端与前端一致应用。

## 整洁架构分层

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Next.js Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Next.js 16, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | AstraFlow mediator, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## 后端架构

后端遵循请求管道 (Request Pipeline) 架构，每个 HTTP 请求流经中间件、控制器、AstraFlow mediator 行为管道，最后到达 CQRS 处理程序。这确保了验证、审计和错误处理的一致性。

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow mediator Send"])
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

前端使用 SOLID View/ViewModel 模式，其中视图 (View) 是纯 UI（无状态、无逻辑），而视图模型 (ViewModel) 包含所有业务逻辑。连接器模式将 Next.js 路由（服务端组件）与应用逻辑（客户端组件）分离。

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

模块是孤立的岛屿。它们不能相互导入代码。这实现了独立开发、隔离故障，以及将模块提取到独立仓库的能力。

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



---

# 后端架构

Program.cs 解剖、中间件管道、DI 服务映射、模块注册模式和控制器目录。

SCRIPE 后端是一个 .NET 10 模块化单体，在 Program.cs 中仅有 30 行代码，将启动配置委托给专用扩展。本页将解剖后端架构的每一层。

## Program.cs 解剖

Program.cs 是应用程序的入口点和组装中心。它检测部署模式，以特定顺序注册服务，并构建中间件管道。该文件遵循清晰的 5 节结构。

<!-- Program.cs — Simplified Architecture (30 lines) -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── 1. Environment Detection ───────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── 2. Core Infrastructure (must come first) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── 3. Module Registration (guarded by mode) ───────────
var handlerAssemblies = new List<Assembly>();
if (isMonolith || moduleName == "Identity")
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// ─── 4. Application Layer (needs module assemblies) ─────
builder.Services.AddCoreApplication(handlerAssemblies);

// ─── 5. Build & Configure Pipeline ─────────────────────
var app = builder.Build();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<AuditableMiddleware>();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

## 中间件管道 (Middleware Pipeline)

中间件管道按特定顺序处理每个 HTTP 请求。每个中间件都可以短路管道（例如，限流器返回 429，身份验证返回 401）。顺序至关重要 —— 改变它可能会破坏安全性。

**Middleware Pipeline (Order Matters)**

```mermaid
graph TD
    cors["1. CORS"]
    hsts["2. HSTS (Production)"]
    exception["3. Exception Handler"]
    ratelimit{{"4. Rate Limiter"}}
    reqlog(["5. Request Logging"])
    static["6. Static Files"]
    auth(["7. Authentication"])
    authz(["8. Authorization"])
    caching(["9. Response Caching"])
    compress(["10. Compression (Brotli+Gzip)"])
    cors --> hsts
    hsts --> exception
    exception --> ratelimit
    ratelimit --> reqlog
    reqlog --> static
    static --> auth
    auth --> authz
    authz --> caching
    caching --> compress
```

## 依赖注入 (DI) 服务映射

下表显示了所有主要服务接口、其实现、生命周期以及它们注册的位置。了解此映射对于调试和扩展系统至关重要。

| Service Interface | Implementation | Lifetime | Registered In |
| --- | --- | --- | --- |
| ICurrentUser | CurrentUser | Scoped | CoreInfrastructure |
| IApiService | ApiService | Scoped | CoreInfrastructure |
| IAuditService | AuditService | Scoped | CoreInfrastructure |
| ICacheService | MemoryCacheService / RedisCacheService | Singleton | CoreInfrastructure |
| IEmailService | SmtpEmailService | Scoped | CoreInfrastructure |
| IBlobStorageService | LocalBlobStorage / AzureBlobStorage | Singleton | BlobStorage |
| IAdminRepository | AdminRepository | Scoped | IdentityModule |
| IUserRepository | UserRepository | Scoped | IdentityModule |
| IRoleRepository | RoleRepository | Scoped | IdentityModule |
| ITenantRepository | TenantRepository | Scoped | IdentityModule |
| IMenuRepository | MenuRepository | Scoped | IdentityModule |

## 模块注册模式

每个新模块都遵循相同的 DI 注册模式。AddXxxModule() 扩展方法注册该模块的 DbContext、仓储、服务和模块注册标记。

<!-- Identity Module — DependencyInjection.cs Pattern -->
<!-- highlight lines: 8, 27, 28, 29, 37 -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddIdentityModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. DbContext registration (multi-provider)
        services.AddDbContext<IdentityDbContext>(options =>
        {
            var provider = configuration["DatabaseProvider"];
            switch (provider)
            {
                case "SqlServer":
                    options.UseSqlServer(connectionString);
                    break;
                case "PostgreSQL":
                    options.UseNpgsql(connectionString);
                    break;
                case "Oracle":
                    options.UseOracle(connectionString);
                    break;
            }
        });

        // 2. Repository registrations
        services.AddScoped<IAdminRepository, AdminRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();

        // 3. Module-specific services
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IJwtService, JwtService>();

        // 4. Module registration (for runtime introspection)
        services.AddSingleton<IModuleRegistration, IdentityModuleRegistration>();

        return services;
    }
}
```

## 控制器 (Controllers)

| Controller | Base Route | Endpoints | Auth Required |
| --- | --- | --- | --- |
| AuthController | /api/v1/auth | Login, Refresh, Logout, Verify2FA | Partial |
| AdminController | /api/v1/admin | CRUD + Block + Impersonate | Yes |
| UserController | /api/v1/users | CRUD + Profile + Avatar | Yes |
| RoleController | /api/v1/roles | CRUD + Assign Permissions | Yes |
| TenantController | /api/v1/tenants | CRUD + Settings + Logo | Yes |
| PermissionController | /api/v1/permissions | List + Categories + Assign | Yes |
| MenuController | /api/v1/menus | CRUD + Reorder + Tree | Yes |
| AuditController | /api/v1/audit | Search + Export + Stream | Yes |
| DashboardController | /api/v1/dashboard | Stats + Charts + Feed | Yes |
| FileController | /api/v1/files | Upload + Download + Delete | Yes |
| RecycleBinController | /api/v1/recycle-bin | List + Restore + Purge | Yes |
| NotificationController | /api/v1/notifications | List + Read + Settings | Yes |
| SettingsController | /api/v1/settings | Get + Update + Reset | Yes |
| HealthController | /health | Liveness + Readiness | No |

> [!TIP]
> 所有控制器都继承自一个基础 ApiController，该控制器提供标准化的 Result<T> 响应映射。控制器应保持轻量 —— 它们仅验证请求模型并委派给 AstraFlow mediator 处理。

---

## See Also

- [架构概述](../../technical-docs/02-architecture)
- [CQRS 模式](../../technical-docs/02-architecture)
- [数据流](../../technical-docs/02-architecture)



---

# 前端架构

SOLID View/ViewModel 模式、模块结构以及用于 Next.js 集成的连接器模式。

SCRIPE 前端使用 Next.js 16 (App Router) 构建，遵循严格的 SOLID View/ViewModel 模式。每个页面均由一个纯 UI 视图组成，该视图将所有逻辑委派给 ViewModel Hooks。这种分离确保了可测试性、可重用性和可维护性。

## SOLID View/ViewModel 模式

SOLID 模式确保 UI 的每个部分都具有单一职责。视图 (View) 渲染 JSX，视图模型 (ViewModel) 管理状态和逻辑，组件 (Components) 提供可重用的 UI 块。

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## 视图 (View) 规则

| 视图应当 | 视图不应 |
| --- | --- |
| ✅ Max ~60 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### 视图示例

<!-- UserManagementView.tsx — Pure UI View -->
<!-- highlight lines: 4, 8, 9, 10 -->
```typescript
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();

  return (
    <div>
      <h1>{vm.title}</h1>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView {...vm.table} columns={vm.columns} />
    </div>
  );
}
// ~15 lines. Views are this short. Always.
```

## 视图模型 (ViewModel) 规则

ViewModel 是包含所有业务逻辑的 React Hooks。它们组合特定部分的 ViewModel（统计、过滤器、表格），并返回供视图消费的强类型接口。

<!-- useUserManagementViewModel.ts — Orchestrator -->
<!-- highlight lines: 3, 4, 5, 6, 9 -->
```typescript
export function useUserManagementViewModel() {
  // Compose section ViewModels (Single Responsibility)
  const statistics = useStatisticsViewModel();
  const filters = useFilterViewModel();
  const table = useCrudViewModel(crudConfig);
  const blockAction = useBlockUserAction();

  // Columns defined HERE, not in View or Component
  const columns = useMemo(() => [
    column.index("No"),
    column.text("name", "Name"),
    column.text("email", "Email"),
    column.status("status", "Status", statusMap),
    column.switch("block", "Block", blockAction),
    column.date("createdAt", "Created", { locale: "en-GB" }),
  ], [blockAction]);

  return {
    title: t("userManagement.title"),
    statistics,
    filters,
    table,
    columns,
  };
}
```

## 模块文件结构

<!-- Standard Frontend Module Structure -->
```text
module/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API exports
└── src/
    ├── domain/               # Business Logic (Pure TypeScript)
    │   ├── entities/         # Zod schemas + business rules
    │   └── interfaces/       # Repository contracts
    │
    ├── data/                 # Data Access Layer
    │   ├── models/           # API DTOs (raw response shapes)
    │   ├── mappers/          # DTO ↔ Entity transformations
    │   └── repositories/     # Interface implementations
    │
    └── presentation/         # UI Layer (SOLID Pattern)
        ├── viewmodels/       # Section ViewModels + Orchestrator
        ├── views/            # Pure UI Pages (~60 lines max)
        └── components/       # Section Components
```

## 连接器模式 (Connector Pattern)

连接器模式将 Next.js App Router 页面（服务端组件）与模块视图（客户端组件）分离。src/app/ 中的页面是轻量级连接器，用于导入和渲染模块视图。它们仅处理路由、元数据和 URL 参数。

#### page.tsx (Server Connector)

```typescript
// src/app/(modules)/admin/user-management/page.tsx
import { Metadata } from 'next';
import { UserManagementView } from '@modules/admin/user-management';

export const metadata: Metadata = {
  title: 'User Management | SCRIPE',
};

export default function Page() {
  return <UserManagementView />;
}
// That's it. Server component. No logic. Just connects.
```

#### View.tsx (Client Component)

```typescript
// src/modules/admin/user-management/src/presentation/views/UserManagementView.tsx
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();
  // ... pure JSX composition
}
```

> [!WARNING]
> 永远不要在 src/app/ 文件中放入业务逻辑、数据获取、表单或状态管理。这些是服务端组件，仅负责将路由连接到模块视图。

---

## See Also

- [架构概述](../../technical-docs/02-architecture)
- [SOLID 视图/视图模型](../../technical-docs/02-architecture)
- [状态管理](../../technical-docs/02-architecture)



---

# CQRS 模式

通过 AstraFlow mediator 管道、行为 (Behaviors)、验证和缓存实现命令查询职责分离。

SCRIPE 使用 CQRS (命令查询职责分离) 模式将读写操作分开。命令 (Commands) 改变状态并经过验证和审计行为。查询 (Queries) 读取状态并可以利用缓存。AstraFlow mediator 充当控制器和处理程序之间的中介。

## 什么是 CQRS？

CQRS 将您的应用程序分为两端：命令（写入）和查询（读取）。每一端都可以独立优化 —— 命令侧重于数据完整性和验证，而查询侧重于性能和缓存。

| 命令端 (写入) | 查询端 (读取) |
| --- | --- |
|  Commands CHANGE state (Create, Update, Delete) |  Queries READ state (Get, List, Search) |
|  Always return Result<T> or Result<Unit> |  Return domain entities or DTOs |
|  Go through validation + audit behaviors |  Skip audit behavior (read-only) |
|  Invalidate related caches on success |  Can leverage caching |
|  Named: CreateXxxCommand, UpdateXxxCommand |  Named: GetXxxQuery, ListXxxQuery |

## AstraFlow mediator 管道

**AstraFlow mediator Pipeline (5 Behaviors)**

```mermaid
graph TD
    send(["ISender.Send(command)"])
    logging(["1. LoggingBehavior"])
    validation{{"2. ValidationBehavior"}}
    feature{{"3. FeatureCheckBehavior"}}
    webhook(["4. WebhookDispatchBehavior"])
    cache(["5. CachingBehavior"])
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> logging
    logging --> validation
    validation -->|"Valid"| feature
    feature -->|"Allowed"| webhook
    webhook --> cache
    cache -->|"Cache miss / mutation"| handler
    handler --> result
```

### 验证行为 (Validation Behavior)

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, ct)));

        var failures = results
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
            throw new ValidationException(failures);

        return await next();
    }
}
```

## 命令示例

#### Command

```csharp
public record CreateAdminCommand(
    string Name,
    string Email,
    string Password,
    Guid? TenantId
) : ICommand<AdminResponse>;
```

#### Validator

```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .WithMessage("Valid email is required");

        RuleFor(x => x.Password)
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### Handler

```csharp
public class CreateAdminCommandHandler
    : ICommandHandler<CreateAdminCommand, AdminResponse>
{
    private readonly IAdminRepository _repo;
    private readonly IPasswordHasher _hasher;
    private readonly AstraFlow.Mapper.IMapper _mapper;

    public async Task<Result<AdminResponse>> Handle(
        CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Check for duplicates
        var existing = await _repo.GetByEmailAsync(request.Email);
        if (existing != null)
            return Result<AdminResponse>.Failure("Email already exists");

        // 2. Create domain entity
        var admin = Admin.Create(
            request.Name,
            request.Email,
            _hasher.Hash(request.Password),
            request.TenantId);

        // 3. Persist
        await _repo.AddAsync(admin, ct);

        // 4. Map & return
        return Result<AdminResponse>.Success(
            _mapper.Map<AdminResponse>(admin));
    }
}
```

## 查询示例

<!-- GetAdminByIdQuery + Handler -->
<!-- highlight lines: 15, 16, 17, 24 -->
```csharp
// Query
public record GetAdminByIdQuery(Guid Id) : IQuery<AdminDetailResponse>;

// Handler
public class GetAdminByIdQueryHandler
    : IQueryHandler<GetAdminByIdQuery, AdminDetailResponse>
{
    private readonly IAdminRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly ICacheService _cache;

    public async Task<Result<AdminDetailResponse>> Handle(
        GetAdminByIdQuery request, CancellationToken ct)
    {
        var cacheKey = $"admin:{request.Id}";
        var cached = await _cache.GetAsync<AdminDetailResponse>(cacheKey);
        if (cached != null) return Result.Success(cached);

        var admin = await _repo.GetByIdWithDetailsAsync(request.Id, ct);
        if (admin == null)
            return Result<AdminDetailResponse>.Failure("Admin not found");

        var response = _mapper.Map<AdminDetailResponse>(admin);
        await _cache.SetAsync(cacheKey, response, TimeSpan.FromMinutes(5));

        return Result<AdminDetailResponse>.Success(response);
    }
}
```

> [!TIP]
> 查询可以使用服务端缓存，避免每次请求都访问数据库。缓存键应包含所有查询参数以确保唯一性。当相关的命令成功执行时，缓存会自动失效。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [数据流](../../technical-docs/02-architecture)



---

# 模块系统

模块隔离规则、后端/前端模板、模块注册表和跨模块通信。

SCRIPE 使用严格的模块系统，每个模块都是具有清晰边界的孤立岛屿。模块不能互相导入 —— 它们只能通过 URL、共享 ID 或核心事件总线进行通信。这确保了独立性、可测试性，并具备将模块提取到独立代码库的能力。

## 模块隔离规则

| 允许的导入 | 禁止的导入 |
| --- | --- |
| ✅ @core/* — Shared infrastructure (Result, API client, UI) | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files only | ❌ ../../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages (React, TanStack Query, etc.) | ❌ Embedding another module's entity or component |

## 后端模块模板

每个后端模块都遵循 DDD (领域驱动设计)，包含三个项目：领域层、应用层和基础设施层。领域层是纯 C# 代码，没有外部依赖。

<!-- Backend Module Template -->
```text
src/Modules/{ModuleName}/
├── {Module}.Domain/
│   ├── Entities/              # Domain entities (DDD)
│   ├── Interfaces/            # Repository contracts
│   ├── Specifications/        # Query specifications
│   ├── Events/                # Domain events
│   └── Enums/                 # Module-specific enums
│
├── {Module}.Application/
│   ├── Commands/              # CQRS write operations
│   │   ├── Create{Entity}/
│   │   │   ├── Create{Entity}Command.cs
│   │   │   ├── Create{Entity}CommandValidator.cs
│   │   │   └── Create{Entity}CommandHandler.cs
│   │   └── Update{Entity}/
│   ├── Queries/               # CQRS read operations
│   │   ├── Get{Entity}ById/
│   │   └── List{Entities}/
│   ├── DTOs/                  # Data transfer objects
│   ├── Mappings/              # Explicit DTO mapping rules
│   └── DependencyInjection.cs # Assembly marker
│
└── {Module}.Infrastructure/
    ├── Persistence/
    │   ├── {Module}DbContext.cs
    │   ├── Configurations/     # EF entity configs
    │   ├── Repositories/       # Interface implementations
    │   └── Migrations/         # EF migrations
    ├── Services/               # External service adapters
    └── DependencyInjection.cs  # Service registration
```

## 前端模块模板

<!-- Frontend Module Template -->
```text
src/modules/{module-name}/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API (Views, entities)
└── src/
    ├── domain/
    │   ├── entities/         # Zod schemas + domain logic
    │   └── interfaces/       # Repository contracts
    ├── data/
    │   ├── models/           # API DTOs (raw shapes)
    │   ├── mappers/          # DTO ↔ Entity transforms
    │   └── repositories/     # API implementations
    └── presentation/
        ├── viewmodels/       # React hooks (all logic)
        ├── views/            # Pure UI (<60 lines)
        └── components/       # Section UI components
```

## 模块注册表

模块注册表在运行时跟踪所有活动模块。它在应用程序启动时，当解析并注册每个模块的 IModuleRegistration 实现时被填充。

| Module | Type | Backend | Frontend | Description |
| --- | --- | --- | --- | --- |
| Identity | Core | ✅ | ✅ | Authentication, users, roles, tenants |
| Admin | Feature | — | ✅ | Admin panel with dashboard |
| Dashboard | Sub-module | ✅ (via Identity) | ✅ | KPIs, charts, activity feed |
| User Management | Sub-module | ✅ (via Identity) | ✅ | User CRUD operations |
| Role Management | Sub-module | ✅ (via Identity) | ✅ | Role + permission assignment |
| Tenant Management | Sub-module | ✅ (via Identity) | ✅ | Multi-tenant administration |
| Docs | Feature | — | ✅ | Documentation portal |
| Home | Feature | — | ✅ | Landing page |
| Inventory (Planned) | Core | ✅ | ✅ | Product and stock management |
| Orders (Planned) | Core | ✅ | ✅ | Order processing pipeline |

## 跨模块通信模式

### Step 1: 模式 1: URL 导航

通过标准的 URL 链接导航到另一个模块的页面。不需要导入。

```typescript
// In HR module — link to Vendor details via URL
import Link from 'next/link';

<Link href={`/vendor/${employee.assignedVendorId}`}>
  View Assigned Vendor
</Link>
```

### Step 2: 模式 2: 仅共享 ID

仅存储外部模块实体的 ID。切勿嵌套整个实体。

```typescript
// ✅ Store ONLY the vendor ID, not the whole entity
const EmployeeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  assignedVendorId: z.string().uuid().optional(), // Just the ID
});

// ❌ DON'T embed the entire Vendor entity
// vendor: VendorSchema  ← This creates coupling!
```

### Step 3: 模式 3: 核心事件总线

通过 @core/ 中共享的事件总线发布和订阅事件。未来的模式 —— 尚未实现。

```typescript
// Core Event Bus (future pattern)
eventBus.emit("employee:created", { id: "123", name: "John" });

// Subscribing in another module
eventBus.on("employee:created", (data) => {
  // React to employee creation without importing HR module
});
```

> [!WARNING]
> 模块边界是绝对的铁律。如果需要在模块之间共享代码，它必须放在 @core/ 中。任何从 @modules/{other}/ 的导入都是违规行为，将在代码审查中被拦截。

---

## See Also

- [架构概述](../../technical-docs/02-architecture)
- [项目结构](../../technical-docs/01-get-started)



---

# SOLID 视图/视图模型

页面类型场景：CRUD 列表、仪表盘、个人资料、设置、向导和报表构建器。

SOLID View/ViewModel 模式对 src/modules/ 中的所有页面都是强制性的。本指南涵盖了 7 种页面类型场景，提供其精确的目录结构、ViewModel 模式和代码示例。

## 应用的 SOLID 原则

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## 页面类型场景

选择与您的页面类型匹配的场景。每种场景都提供了经过测试的结构，确保整个应用程序的一致性。

### 场景 1: CRUD 列表页面

用于管理实体集合（用户、产品、订单）。编排器组合了统计、过滤器和表格的 ViewModel。

<!-- CRUD List Page Structure -->
```text
user-management/src/presentation/
├── views/
│   └── UserManagementView.tsx      # ~60 lines, pure composition
├── viewmodels/
│   ├── useUserManagementViewModel.ts    # Orchestrator
│   ├── useStatisticsViewModel.ts        # Stats logic
│   ├── useFilterViewModel.ts            # Filter state
│   └── useBlockUserAction.ts            # Row action
└── components/
    ├── StatisticsSection.tsx       # Stats UI
    └── FilterSection.tsx           # Filter UI
```

### 场景 2: 仪表盘 / 分析

用于 KPI、图表和指标。每个图表或卡片部分都有自己的 ViewModel，负责期间选择和数据转换。

<!-- Dashboard Page Structure -->
```text
dashboard/src/presentation/
├── views/
│   └── DashboardView.tsx           # ~60 lines
├── viewmodels/
│   ├── useDashboardViewModel.ts    # Orchestrator
│   ├── useKPIViewModel.ts          # KPI cards
│   ├── useChartViewModel.ts        # Chart data + period
│   └── useRecentActivityViewModel.ts
└── components/
    ├── KPICards.tsx
    ├── SalesChart.tsx
    └── RecentActivityTable.tsx
```

### 场景 3: 详情 / 个人资料页面

用于查看带有标签页和分区的单个实体。编排器获取主实体并组合各标签页的 ViewModel。

<!-- Profile Orchestrator ViewModel -->
<!-- highlight lines: 9, 10, 11 -->
```typescript
export function useUserProfileViewModel(userId: string) {
  const [activeTab, setActiveTab] = useState("activity");

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => userRepository.getById(userId),
  });

  const header = useProfileHeaderViewModel(user);
  const activity = useActivityTabViewModel(userId);
  const settings = useSettingsTabViewModel(userId);

  return {
    user, isLoading, error,
    activeTab, setActiveTab,
    tabs: [
      { id: "activity", label: t("profile.tabs.activity") },
      { id: "settings", label: t("profile.tabs.settings") },
    ],
    header, activity, settings,
  };
}
```

### 场景 4: 设置页面

用于多个可独立保存的表单分区。每个设置分区都有自己的 ViewModel，包含表单状态和保存变更 (Mutation)。

### 场景 5: 向导 / 多步表单

用于复杂的、包含多个步骤的流程（如入职或结账）。向导 ViewModel 协调步骤导航、验证门控和合并提交。

<!-- Wizard ViewModel Pattern -->
<!-- highlight lines: 5, 6, 7, 9 -->
```typescript
export function useOnboardingViewModel() {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const step1 = useStep1ViewModel();
  const step2 = useStep2ViewModel();
  const step3 = useStep3ViewModel();

  const canGoNext = useMemo(() => {
    if (currentStep === 1) return step1.form.formState.isValid;
    if (currentStep === 2) return step2.form.formState.isValid;
    return true;
  }, [currentStep, step1, step2]);

  const { mutate: submitAll, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const combined = {
        ...step1.form.getValues(),
        ...step2.form.getValues(),
        ...step3.form.getValues(),
      };
      return onboardingRepository.complete(combined);
    },
  });

  return {
    currentStep, totalSteps,
    canGoNext, canGoPrev: currentStep > 1,
    goNext: () => setCurrentStep(s => Math.min(s + 1, totalSteps)),
    goPrev: () => setCurrentStep(s => Math.max(s - 1, 1)),
    step1, step2, step3,
    isSubmitting, submitAll,
  };
}
```

## 黄金法则

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~60 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> 反模式 (Anti-pattern)：将 useState、useEffect 或 useQuery 直接放在 View 组件中。所有的状态和逻辑必须位于 ViewModels 中。Views 仅作纯 UI 组合之用。

---

## See Also

- [前端架构](../../technical-docs/02-architecture)
- [状态管理](../../technical-docs/02-architecture)



---

# 状态管理

Clean Architecture 分层、后端管道、前端 SOLID 流程以及模块边界规则。

SCRIPE 使用三种状态管理工具，每种用于特定类别：TanStack Query 用于服务器数据（API 结果），Zustand 用于全局 UI 状态（认证、侧边栏、主题），useState 用于组件本地状态（表单、切换开关）。

## 决策矩阵

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (服务器状态)

对任何来自 API 的数据使用 TanStack Query。它自动处理缓存、后台重新获取、分页、乐观更新和请求去重。

<!-- TanStack Query — ViewModel Pattern -->
<!-- highlight lines: 2, 15, 36 -->
```typescript
// Key factory for consistent cache keys
export const employeeKeys = {
  all: ["employees"] as const,
  list: (filters: { page: number; search: string }) =>
    [...employeeKeys.all, "list", filters] as const,
  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,
};

// Query hook
export function useEmployees(filters: { page: number; search: string }) {
  const repo = container.employeeRepository;

  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const result = await repo.getAll(filters);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation hook (auto-invalidates cache)
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
      const result = await container.employeeRepository.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
```

## Zustand (全局 UI 状态)

对于需要在组件间共享但不来自服务器的全局 UI 状态，请使用 Zustand。系统只有 3 个批准的全局 Store。

| Store | Purpose | Persistence | Location |
| --- | --- | --- | --- |
| useAuthStore | User session, tokens, permissions | localStorage (persist) | @core/store/useAuthStore |
| useUIStore | Sidebar, theme, mobile menu | None | @core/store/useUIStore |
| useToastStore | Toast notification queue | None | @core/store/useToastStore |

<!-- Auth Store — Zustand with persist -->
<!-- highlight lines: 2, 17, 18, 19, 20 -->
```typescript
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({
        user, token, isAuthenticated: true,
      }),

      logout: () => set({
        user: null, token: null, isAuthenticated: false,
      }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
```

## 反模式

|  推荐做法 |  错误做法 |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## 本地化 (LanguageProvider)

本地化使用带有 localStorage 持久性的自定义 LanguageProvider 以及模块范围的区域设置系统。共享键（~1,156）位于 core/locales/ 中。模块特定的键位于每个模块的 locales/ 目录中，并在构建时通过 module-registry.ts 预先导入，以实现无闪烁的页面加载。

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> 请勿在 src/app/ 中使用 [locale] 文件夹！本地化是通过 LanguageProvider 上下文处理的，而不是基于文件的路由。没有 next-intl，没有 next-i18next，也没有基于 URL 的语言（例如 /en/, /zh/）。

---

## See Also

- [前端架构](../../technical-docs/02-architecture)
- [SOLID 视图/视图模型](../../technical-docs/02-architecture)



---

# 数据流

端到端数据流图：查询、变更、后端管道、错误处理和缓存策略。

了解数据如何流经 SCRIPE 对于调试和扩展系统至关重要。本页面追踪了从 UI 中的按钮点击一直到数据库并返回的完整数据流动。

## 查询流 (读取)

当用户查看数据（例如打开用户页面）时，流程从 View 开始，经过 ViewModel、TanStack Query、仓储 (Repository)、API 服务，最后到达后端 API。

**Full Query Flow — Frontend to Database**

```mermaid
graph LR
    view(["View (UI)"])
    vm(["ViewModel"])
    tq(["TanStack Query"])
    repo{{"Repository"}}
    api["API Service"]
    backend["Backend API"]
    view -->|"uses hook"| vm
    vm -->|"useQuery"| tq
    tq -->|"queryFn"| repo
    repo -->|"GET"| api
    api -->|"HTTP"| backend
```

## 变更流 (写入)

**Full Mutation Flow — User Action to Cache Invalidation**

```mermaid
graph LR
    action["User Action"]
    vm2(["ViewModel"])
    mutation(["useMutation"])
    repo2{{"Repository"}}
    api2["POST/PUT/DELETE"]
    invalidate(["Invalidate Queries"])
    action -->|"onClick"| vm2
    vm2 -->|"mutate()"| mutation
    mutation -->|"mutationFn"| repo2
    repo2 -->|"HTTP"| api2
    api2 -->|"onSuccess"| invalidate
```

## 后端请求管道

每个后端请求在到达处理程序之前，都会经过 10 个中间件组件和 3 个 AstraFlow mediator 管道行为。这确保了一致的日志记录、身份验证、授权、验证和审计。

**Backend Request Lifecycle**

```mermaid
graph TD
    http["HTTP Request"]
    cors2(["CORS Middleware"])
    rate{{"Rate Limiter"}}
    auth2(["JWT Authentication"])
    authz2(["Authorization"])
    reqlog(["Request Logger"])
    ctrl(["Controller → AstraFlow mediator.Send()"])
    val{{"ValidationBehavior"}}
    featcheck["FeatureCheckBehavior"]
    cache(["CachingBehavior"])
    handler2(["Handler → Repository → DbContext"])
    resp(["Result<T> → JSON Response"])
    http --> cors2
    cors2 --> rate
    rate --> auth2
    auth2 --> authz2
    authz2 --> reqlog
    reqlog --> ctrl
    ctrl --> val
    val --> featcheck
    featcheck --> cache
    cache --> handler2
    handler2 --> resp
```

## 错误处理

错误在多个层面进行处理。每个错误源都有特定的处理程序、响应代码和前端处理策略。

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## 缓存策略

后端使用两级缓存策略：L1（进程内 IMemoryCache）和 L2（分布式 Redis）。前端使用带有可配置 staleTime 的 TanStack Query 内置缓存。

**Two-Level Caching Strategy**

```mermaid
graph TD
    req2["Query Request"]
    l1(["L1: IMemoryCache (in-process)"])
    l2(["L2: Redis (distributed)"])
    db["Database Query"]
    store(["Store in L1 + L2"])
    req2 -->|"Check L1"| l1
    l1 -->|"Miss → Check L2"| l2
    l2 -->|"Miss → Query DB"| db
    db -->|"Cache result"| store
```

> [!TIP]
> 对于不常改变的数据（如角色、权限），请将 staleTime 设置为 5 分钟。对于频繁改变的数据（如审计日志、通知），请使用 0。成功执行写操作 (Mutation) 后始终使相关查询失效。

---

## See Also

- [CQRS 模式](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)



---

# 领域模型 (Domain Model)

实体继承层次结构、AuditableEntity、ITenantAwareEntity、软删除生命周期、仓储抽象和全局查询过滤器。

SCRIPE 的领域模型遵循严格的继承层次结构：所有业务实体都继承自 AuditableEntity，它提供了审计字段和软删除支持。租户作用域的实体额外实现 ITenantAwareEntity，以实现自动的行级数据隔离。

## 实体继承层次

所有领域实体遵循三个层级的继承链：IEntity (标记接口) → Entity<TId> (身份+相等性+领域事件) → AuditableEntity (审计字段+软删除)。属于特定租户的实体还实现了 ITenantAwareEntity 接口。

**Entity Inheritance Hierarchy**

```mermaid
graph TD
    ientity(["IEntity"])
    %% ientity: Marker interface — Id property
    entity(["Entity<TId>"])
    %% entity: Base class — Id, Equals, GetHashCode
    auditable(["AuditableEntity"])
    %% auditable: Adds CreatedBy, CreatedAt, ModifiedBy, ModifiedAt, IsDeleted, DeletedAt, DeletedBy
    tenant{{"ITenantAwareEntity"}}
    %% tenant: Interface — TenantId for multi-tenancy
    ientity -->|"implements"| entity
    entity -->|"extends"| auditable
    auditable -.->|"may implement"| tenant
```

### IEntity 接口

<!-- Core.Domain/Primitives/IEntity.cs -->
```csharp
/// <summary>
/// Marker interface for all domain entities.
/// Used for generic constraints in repositories and services.
/// </summary>
public interface IEntity
{
    /// <summary>
    /// Unique identifier for the entity.
    /// </summary>
    Guid Id { get; }
}
```

### Entity<TId> 基类

Entity<TId> 基类提供身份相等性判断（两个实体若拥有相同 Id 则相等）、哈希码生成和领域事件支持。每个实体都能引发领域事件。

<!-- Core.Domain/Primitives/Entity.cs -->
```csharp
/// <summary>
/// Base class for all domain entities.
/// Provides identity, equality, and domain event support.
/// </summary>
public abstract class Entity<TId> : IEntity where TId : notnull
{
    public TId Id { get; protected init; }

    // ─── Domain Events ──────────────────────────────
    private readonly List<IDomainEvent> _domainEvents = new();
    public IReadOnlyList<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    public void RaiseDomainEvent(IDomainEvent domainEvent)
        => _domainEvents.Add(domainEvent);

    public void ClearDomainEvents()
        => _domainEvents.Clear();

    // ─── Equality ───────────────────────────────────
    public override bool Equals(object? obj)
    {
        if (obj is not Entity<TId> other) return false;
        if (ReferenceEquals(this, other)) return true;
        return Id.Equals(other.Id);
    }

    public override int GetHashCode() => Id.GetHashCode();

    public static bool operator ==(Entity<TId>? left, Entity<TId>? right)
        => Equals(left, right);

    public static bool operator !=(Entity<TId>? left, Entity<TId>? right)
        => !Equals(left, right);

    // Implicit IEntity.Id
    Guid IEntity.Id => Id is Guid guid ? guid : throw new InvalidOperationException();
}
```

> [!NOTE]
> 通过 RaiseDomainEvent() 引发的领域事件会在 SaveChanges 期间由 OutboxInterceptor 收集，并保存在同一事务中。

## AuditableEntity (可审计实体)

AuditableEntity 向基础 Entity 添加了 7 个审计和软删除字段。这些字段在 SaveChanges 时由 AuditableEntityInterceptor 自动填充 —— 您无需手动设置。

<!-- Core.Domain/Primitives/AuditableEntity.cs -->
```csharp
/// <summary>
/// Base class for entities that need audit tracking and soft-delete.
/// All CRUD entities should inherit from this class.
/// </summary>
public abstract class AuditableEntity : Entity<Guid>
{
    // ─── Audit Fields ───────────────────────────────
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ModifiedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }

    // ─── Soft Delete ────────────────────────────────
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
```

| Field | Type | Set By | Purpose |
| --- | --- | --- | --- |
| CreatedBy | string? | AuditableEntityInterceptor | User ID who created the entity |
| CreatedAt | DateTime | AuditableEntityInterceptor | Timestamp of creation (UTC) |
| ModifiedBy | string? | AuditableEntityInterceptor | User ID who last modified |
| ModifiedAt | DateTime? | AuditableEntityInterceptor | Timestamp of last modification (UTC) |
| IsDeleted | bool | SoftDeleteBehavior | Soft-delete flag (entity hidden from queries) |
| DeletedAt | DateTime? | SoftDeleteBehavior | Timestamp of soft deletion (UTC) |
| DeletedBy | string? | SoftDeleteBehavior | User ID who soft-deleted the entity |

## ITenantAwareEntity

实现了 ITenantAwareEntity 的实体，通过 EF Core 的全局查询过滤器自动限定在当前租户内。TenantId 由 TenantContextMiddleware 设置。

<!-- Core.Domain/Abstractions/ITenantAwareEntity.cs -->
```csharp
/// <summary>
/// Interface for entities that belong to a specific tenant.
/// EF Core global query filter automatically scopes queries:
///   modelBuilder.Entity<T>().HasQueryFilter(e => e.TenantId == currentTenantId);
/// </summary>
public interface ITenantAwareEntity
{
    /// <summary>
    /// Foreign key to the Tenant that owns this entity.
    /// Automatically set by TenantContextMiddleware on creation.
    /// </summary>
    Guid TenantId { get; set; }
}
```

> [!WARNING]
> 永远不要在没有明确授权的情况下绕过租户隔离。使用 IgnoreQueryFilters() 会移除所有过滤器，包括租户范围限制。

## 软删除生命周期

所有实体都使用 IsDeleted 标志实现软删除。当调用 DELETE 端点时，拦截器会将硬删除转换为软删除，在普通查询中被隐藏。

**Soft-Delete Lifecycle**

```mermaid
graph LR
    active(["Active Entity"])
    softdel{{"Soft Deleted"}}
    %% softdel: IsDeleted=true, hidden from queries
    bin(["Recycle Bin"])
    %% bin: Visible via IgnoreQueryFilters()
    restore(["Restored"])
    %% restore: IsDeleted=false, cascade restore
    purge["Purged"]
    %% purge: Permanently deleted from DB
    active -->|"DELETE endpoint"| softdel
    softdel -->|"appears in"| bin
    bin -->|"Restore action"| restore
    bin -->|"Purge action"| purge
    restore -->|"back to normal"| active
```

<!-- AuditableEntityInterceptor — Soft Delete Handling -->
<!-- highlight lines: 22, 23, 24, 25, 26 -->
```csharp
// In SaveChangesInterceptor — automatically set audit fields
public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
    DbContextEventData eventData,
    InterceptionResult<int> result,
    CancellationToken ct = default)
{
    var context = eventData.Context!;
    foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
    {
        switch (entry.State)
        {
            case EntityState.Added:
                entry.Entity.CreatedBy = _currentUser.GetUserId();
                entry.Entity.CreatedAt = DateTime.UtcNow;
                break;

            case EntityState.Modified:
                entry.Entity.ModifiedBy = _currentUser.GetUserId();
                entry.Entity.ModifiedAt = DateTime.UtcNow;
                break;

            case EntityState.Deleted:
                // Convert hard delete → soft delete
                entry.State = EntityState.Modified;
                entry.Entity.IsDeleted = true;
                entry.Entity.DeletedAt = DateTime.UtcNow;
                entry.Entity.DeletedBy = _currentUser.GetUserId();
                break;
        }
    }
    return base.SavingChangesAsync(eventData, result, ct);
}
```

## 仓储抽象 (Repository)

SCRIPE 在领域层定义了三种仓储接口：用于查询的 IReadRepository<T>、用于变更的 IWriteRepository<T>，以及结合两者并带有 SaveChangesAsync 的 IRepository<T>。

#### IReadRepository

<!-- Core.Domain/Abstractions/IReadRepository.cs -->
```csharp
public interface IReadRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<TEntity>> GetAllAsync(CancellationToken ct = default);
    Task<PagedResult<TEntity>> GetPagedAsync(
        int page, int pageSize,
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
    Task<int> CountAsync(
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
}
```

#### IWriteRepository

<!-- Core.Domain/Abstractions/IWriteRepository.cs -->
```csharp
public interface IWriteRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity> AddAsync(TEntity entity, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);
    void Update(TEntity entity);
    void Remove(TEntity entity);
    void RemoveRange(IEnumerable<TEntity> entities);
}
```

#### IRepository (Combined)

<!-- Core.Domain/Abstractions/IRepository.cs -->
```csharp
/// <summary>
/// Combined read/write repository with Unit of Work.
/// Most modules use this interface directly.
/// </summary>
public interface IRepository<TEntity> :
    IReadRepository<TEntity>,
    IWriteRepository<TEntity>
    where TEntity : class, IEntity
{
    /// <summary>
    /// Save all tracked changes to the database.
    /// </summary>
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
```

## 具体实体注册表

| Entity | Inherits | Tenant-Scoped | Module | Repository |
| --- | --- | --- | --- | --- |
| Admin | AuditableEntity | ✅ Yes | Identity | IAdminRepository |
| User | AuditableEntity | ✅ Yes | Identity | IUserRepository |
| Role | AuditableEntity | ✅ Yes | Identity | IRoleRepository |
| Permission | AuditableEntity | ❌ No | Identity | IPermissionRepository |
| Tenant | AuditableEntity | ❌ No (self-ref) | Identity | ITenantRepository |
| TenantSettings | Entity<Guid> | ✅ Yes | Identity | — |
| MenuItem | AuditableEntity | ❌ No | Identity | IMenuItemRepository |
| AuditLog | Entity<Guid> | ✅ Yes | Core | IAuditLogRepository |
| Notification | AuditableEntity | ✅ Yes | Core | INotificationRepository |
| SentEmailLog | Entity<Guid> | ✅ Yes | Core | ISentEmailLogRepository |
| MessageTemplate | AuditableEntity | ❌ No | Core | IMessageTemplateRepository |
| WebhookSubscription | AuditableEntity | ✅ Yes | Core | IWebhookRepository |
| RefreshToken | Entity<Guid> | ❌ No | Identity | IRefreshTokenRepository |
| OtpCode | Entity<Guid> | ❌ No | Identity | IOtpCodeRepository |
| RolePermission | AuditableEntity | ❌ No | Identity | IRolePermissionRepository |
| RoleMenuItem | Entity<Guid> | ❌ No | Identity | IRoleMenuItemRepository |
| TenantPermission | AuditableEntity | ✅ Yes | Identity | ITenantPermissionRepository |
| TenantMenuOverride | Entity<Guid> | ✅ Yes | Identity | ITenantMenuOverrideRepository |

## 全局查询过滤器

EF Core 全局查询过滤器应用于所有继承自 AuditableEntity（软删除过滤器）和实现 ITenantAwareEntity（租户隔离过滤器）的实体。

<!-- DbContext — Global Query Filters -->
<!-- highlight lines: 7, 8, 9, 10, 11, 12, 17, 18 -->
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Apply to ALL entities inheriting AuditableEntity
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        // 1. Soft-delete filter — hides IsDeleted=true entities
        if (typeof(AuditableEntity).IsAssignableFrom(entityType.ClrType))
        {
            var parameter = Expression.Parameter(entityType.ClrType, "e");
            var prop = Expression.Property(parameter, nameof(AuditableEntity.IsDeleted));
            var filter = Expression.Lambda(Expression.Not(prop), parameter);
            modelBuilder.Entity(entityType.ClrType).HasQueryFilter(filter);
        }

        // 2. Tenant isolation filter — scopes to current tenant
        if (typeof(ITenantAwareEntity).IsAssignableFrom(entityType.ClrType))
        {
            // Adds: WHERE TenantId = @currentTenantId
            // Applied automatically via IDataScopeService
        }
    }
}
```

> [!TIP]
> 仅在回收站操作（查看已软删除项）和超级管理员跨租户查询时使用 IgnoreQueryFilters()。必须始终搭配显式的租户过滤器以防止数据泄露。

## 最佳实践

| ✅ 推荐 | ❌ 避免 |
| --- | --- |
| ✅ Inherit from AuditableEntity for all business entities | ❌ Never hard-delete entities — always soft-delete via AuditableEntity |
| ✅ Use Guid IDs for all entities | ❌ Never inject DbContext into domain entities |
| ✅ Implement ITenantAwareEntity for tenant-scoped data | ❌ Never skip ITenantAwareEntity for tenant-specific data |
| ✅ Keep entities pure — no infrastructure dependencies | ❌ Never put business logic in repositories |
| ✅ Use domain events instead of calling services directly | ❌ Never call external services from entity methods |
| ✅ Define repositories as interfaces in Domain layer | ❌ Never use auto-increment IDs (Guid only) |

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [CQRS 模式](../../technical-docs/02-architecture)
- [数据流](../../technical-docs/02-architecture)



---

# 领域事件 (Domain Events)

IDomainEvent 接口、发件箱模式 (Outbox Pattern)、OutboxInterceptor、OutboxProcessor 以及可靠的事件投递。

领域事件代表业务领域中发生的重大事件。SCRIPE 使用发件箱模式 (Outbox Pattern) 来保证事件的可靠投递 —— 事件与实体变更在同一个数据库事务中持久化，并由后台处理器异步发布。

## IDomainEvent 接口

所有领域事件都实现 IDomainEvent 接口，该接口继承自 AstraFlow mediator 的 INotification。这使得进程内能够实现发布/订阅 (Pub/Sub) 模型。

<!-- Core.Domain/Events/IDomainEvent.cs -->
```csharp
/// <summary>
/// Marker interface for domain events. Enables event-driven architecture.
/// Domain events stay domain-pure; the Application layer wraps them for dispatch.
/// </summary>
public interface IDomainEvent
{
    DateTime OccurredOn { get; }
    Guid EventId { get; }
}

public abstract record DomainEvent : IDomainEvent
{
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
    public Guid EventId { get; } = Guid.NewGuid();
}
```

## 发布与处理流程

领域事件遵循 6 步生命周期：触发事件 -> 拦截器捕获 -> 作为 OutboxMessage 持久化 -> 后台轮询 -> 反序列化 -> 通过 AstraFlow mediator 发布。

**Domain Event Flow**

```mermaid
graph LR
    entity(["Entity.RaiseDomainEvent()"])
    interceptor{{"OutboxInterceptor"}}
    %% interceptor: Captures events before SaveChanges
    outbox(["OutboxMessage Table"])
    %% outbox: Persisted in same transaction
    processor(["OutboxProcessor"])
    %% processor: Background job, polls every 5s
    mediator(["AstraFlow mediator Publish"])
    handler(["IDomainEventHandler<T>"])
    %% handler: One or more handlers
    entity -->|"SaveChanges"| interceptor
    interceptor -->|"same DB transaction"| outbox
    outbox -->|"polls unprocessed"| processor
    processor -->|"deserialize & publish"| mediator
    mediator -->|"fan-out"| handler
```

### IDomainEventPublisher

#### Interface

<!-- IDomainEventPublisher.cs -->
```csharp
/// <summary>
/// Abstraction for publishing domain events.
/// Default implementation uses AstraFlow mediator for in-process pub/sub.
/// </summary>
public interface IDomainEventPublisher
{
    Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct = default)
        where TEvent : IDomainEvent;
    Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct = default);
}
```

#### AstraFlow mediator Implementation

<!-- ScripeDomainEventPublisher.cs -->
```csharp
public class ScripeDomainEventPublisher : IDomainEventPublisher
{
    private readonly IPublisher _publisher;

    public ScripeDomainEventPublisher(IPublisher publisher)
        => _publisher = publisher;

    public async Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct)
        where TEvent : IDomainEvent
    {
        var notification = new DomainEventNotification<TEvent>(domainEvent);
        await _publisher.Publish(notification, ct);
    }

    public async Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct)
    {
        foreach (var domainEvent in events)
        {
            var notificationType = typeof(DomainEventNotification<>)
                .MakeGenericType(domainEvent.GetType());
            var notification = Activator.CreateInstance(notificationType, domainEvent);
            if (notification != null)
                await _publisher.Publish(notification, ct);
        }
    }
}
```

#### Handler Interface

<!-- IDomainEventHandler.cs -->
```csharp
/// <summary>
/// Handler for domain events. Implement this to react to domain events.
/// Multiple handlers can subscribe to the same event type.
/// </summary>
public interface IDomainEventHandler<TEvent> :
    INotificationHandler<DomainEventNotification<TEvent>>
    where TEvent : IDomainEvent
{ }
```

## 发件箱模式 (Outbox Pattern)

发件箱模式解决了双写 (dual-write) 问题：如何原子性地更新数据库并同时发布事件。通过将事件与业务变更放在同一事务中，确保事件永不丢失。

> [!WARNING]
> 发件箱模式提供“至少一次” (at-least-once) 投递，而不是“恰好一次” (exactly-once)。因此，事件处理程序必须是幂等的。

### OutboxMessage 实体

<!-- Core.Infrastructure/Outbox/OutboxMessage.cs -->
```csharp
/// <summary>
/// Represents a domain event persisted in the outbox table.
/// Ensures reliable event delivery even if the app crashes after SaveChanges.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;     // Full type name
    public string Content { get; set; } = string.Empty;  // JSON-serialized event
    public DateTime OccurredOnUtc { get; set; }
    public DateTime? ProcessedOnUtc { get; set; }         // null = unprocessed
    public string? Error { get; set; }                    // Error message if failed
    public int RetryCount { get; set; }                   // Number of processing attempts
}
```

### OutboxInterceptor (发件箱拦截器)

它是一个 EF Core SaveChanges 拦截器，在事务提交前运行。它收集被追踪实体的所有领域事件，并将其序列化为 OutboxMessage 记录加入上下文中。

<!-- Core.Infrastructure/Outbox/OutboxInterceptor.cs -->
<!-- highlight lines: 16, 17, 18, 19, 29, 30, 31, 32, 33, 34, 37 -->
```csharp
/// <summary>
/// EF Core SaveChanges interceptor that captures domain events
/// and persists them to the Outbox table in the SAME transaction.
/// This guarantees atomicity: entity changes + events are committed together.
/// </summary>
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken ct = default)
    {
        var context = eventData.Context!;

        // 1. Collect all domain events from tracked entities
        var entities = context.ChangeTracker
            .Entries<Entity<Guid>>()
            .Where(e => e.Entity.DomainEvents.Any())
            .ToList();

        var domainEvents = entities
            .SelectMany(e => e.Entity.DomainEvents)
            .ToList();

        // 2. Clear events from entities (prevent re-processing)
        entities.ForEach(e => e.Entity.ClearDomainEvents());

        // 3. Convert domain events → OutboxMessages
        var outboxMessages = domainEvents.Select(evt => new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = evt.GetType().AssemblyQualifiedName!,
            Content = JsonSerializer.Serialize(evt, evt.GetType()),
            OccurredOnUtc = DateTime.UtcNow,
        });

        // 4. Add to outbox table (same transaction as entity changes)
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, ct);

        return await base.SavingChangesAsync(eventData, result, ct);
    }
}
```

### OutboxProcessor (发件箱处理器)

这是一个后台服务 (BackgroundService)，每 5 秒轮询一次 OutboxMessage 表。它批量处理事件并通过 AstraFlow mediator 发布。失败的事件将进行重试。

<!-- Core.Infrastructure/Outbox/OutboxProcessor.cs — Simplified -->
<!-- highlight lines: 16, 17, 18, 19, 20, 31, 34 -->
```csharp
/// <summary>
/// Background service that polls the Outbox table for unprocessed messages
/// and publishes them via AstraFlow mediator. Runs every 5 seconds.
/// </summary>
public class OutboxProcessor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using var scope = _serviceScopeFactory.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<OutboxDbContext>();
            var publisher = scope.ServiceProvider.GetRequiredService<IDomainEventPublisher>();

            // 1. Get unprocessed messages (batch of 20)
            var messages = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc == null)
                .OrderBy(m => m.OccurredOnUtc)
                .Take(20)
                .ToListAsync(ct);

            foreach (var message in messages)
            {
                try
                {
                    // 2. Deserialize event
                    var type = Type.GetType(message.Type)!;
                    var domainEvent = (IDomainEvent)JsonSerializer
                        .Deserialize(message.Content, type)!;

                    // 3. Publish via AstraFlow mediator
                    await publisher.PublishAsync(domainEvent, ct);

                    // 4. Mark as processed
                    message.ProcessedOnUtc = DateTime.UtcNow;
                }
                catch (Exception ex)
                {
                    message.Error = ex.Message;
                    message.RetryCount++;
                }
            }

            await dbContext.SaveChangesAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(5), ct);
        }
    }
}
```

### 发件箱清理任务

一个 Hangfire 周期性任务，每天凌晨 2:00 UTC 运行，删除 7 天前已处理的发件箱消息，防止表无限增长。

<!-- OutboxCleanupJob.cs -->
```csharp
/// <summary>
/// Recurring job that deletes processed outbox messages older than 7 days.
/// Runs daily at 2:00 AM UTC via Hangfire.
/// </summary>
public class OutboxCleanupJob : RecurringJobBase
{
    public override string JobId => "outbox-cleanup";
    public override string CronExpression => "0 2 * * *"; // Daily at 2 AM

    public override async Task ExecuteAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-7);
        var deleted = await _dbContext.OutboxMessages
            .Where(m => m.ProcessedOnUtc != null && m.ProcessedOnUtc < cutoff)
            .ExecuteDeleteAsync(ct);

        _logger.LogInformation("Cleaned up {Count} outbox messages", deleted);
    }
}
```

## 发件箱架构总结

| Component | File | Responsibility |
| --- | --- | --- |
| OutboxMessage | Outbox/OutboxMessage.cs | Entity representing a persisted domain event |
| OutboxInterceptor | Outbox/OutboxInterceptor.cs | EF interceptor — captures events in same transaction |
| OutboxDbContext | Outbox/OutboxDbContext.cs | Dedicated DbContext for the outbox table |
| OutboxProcessor | Outbox/OutboxProcessor.cs | Background service — polls and publishes events |
| OutboxCleanupJob | Outbox/OutboxCleanupJob.cs | Hangfire recurring job — cleans processed messages |
| IDomainEventPublisher | Events/IDomainEventPublisher.cs | Abstraction for publishing domain events |
| ScripeDomainEventPublisher | Events/ScripeDomainEventPublisher.cs | In-process pub/sub via AstraFlow mediator |
| DomainEventNotification | Events/DomainEventNotification.cs | Wrapper to bridge IDomainEvent → INotification |

## 创建自定义领域事件

遵循以下 3 个步骤将新的领域事件添加到 SCRIPE。

### Step 1: 1. 定义事件

在模块的 Domain/Events/ 目录中创建实现 IDomainEvent 的 Record。

<!-- Identity.Domain/Events/AdminCreatedEvent.cs -->
```csharp
// 1. Define the event
public record AdminCreatedEvent(
    Guid AdminId,
    string Email,
    string TenantId
) : IDomainEvent;
```

### Step 2: 2. 从命令处理程序触发

在命令处理程序中调用 entity.RaiseDomainEvent()，然后调用 SaveChangesAsync。

<!-- CreateAdminCommandHandler.cs -->
```csharp
// 2. Raise the event from entity/command handler
public class CreateAdminCommandHandler : ICommandHandler<CreateAdminCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CreateAdminCommand command, CancellationToken ct)
    {
        var admin = new Admin { /* ... */ };
        await _repository.AddAsync(admin, ct);

        // Raise domain event
        admin.RaiseDomainEvent(new AdminCreatedEvent(
            admin.Id, admin.Email, admin.TenantId.ToString()
        ));

        await _repository.SaveChangesAsync(ct);
        // OutboxInterceptor captures the event automatically!
        return Result.Success(admin.Id);
    }
}
```

### Step 3: 3. 创建事件处理程序

实现 INotificationHandler<DomainEventNotification> 来响应事件。多个处理程序可订阅同一事件进行各种副作用处理。

<!-- SendWelcomeEmailOnAdminCreated.cs -->
```csharp
// 3. Handle the event (one or more handlers)
public class SendWelcomeEmailOnAdminCreated
    : INotificationHandler<DomainEventNotification>
{
    public async Task Handle(DomainEventNotification notification, CancellationToken ct)
    {
        if (notification.DomainEvent is not AdminCreatedEvent evt) return;

        await _emailService.SendAsync(new EmailMessage
        {
            To = evt.Email,
            Template = "welcome-admin",
            Variables = new { Name = evt.Email }
        });
    }
}
```

## 可靠性保证

| ✅ 使用发件箱模式 | ❌ 不使用发件箱模式 |
| --- | --- |
| ✅ Events persisted in same DB transaction as entity changes | ❌ Events published in-memory — lost if app crashes |
| ✅ Survives application crashes — events are in the database | ❌ No guarantee of delivery after SaveChanges |
| ✅ At-least-once delivery guaranteed | ❌ Race condition: DB saved but event publish fails |
| ✅ Automatic retry with configurable retry count | ❌ No retry mechanism for failed handlers |
| ✅ Cleanup job removes old processed messages | ❌ No auditing of which events were processed |
| ✅ Events processed in order (by OccurredOnUtc) | ❌ Order not guaranteed in async scenarios |

---

## See Also

- [领域模型 (Domain Model)](../../technical-docs/02-architecture)
- [CQRS 管道](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)



---

# CQRS 管道

SCRIPE 中介器管道行为：LoggingBehavior、ValidationBehavior、FeatureCheckBehavior、WebhookDispatchBehavior、CachingBehavior、Result 模式以及完整的命令/查询映射。

SCRIPE 中的每个命令和查询都会经过可配置的 SCRIPE 中介器管道，内置 5 个行为：LoggingBehavior、ValidationBehavior、FeatureCheckBehavior、WebhookDispatchBehavior 和 CachingBehavior。顺序可通过 appsettings 或环境变量管理，并在启动时校验。

## 管道概述

默认顺序为 Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler。验证和功能检查会先于缓存读取执行；成功变更后，缓存失效会先于 webhook 分发完成。

**AstraFlow mediator Pipeline — Request Lifecycle**

```mermaid
graph LR
    controller["Controller"]
    %% controller: API endpoint entry
    mediator(["ISender.Send()"])
    logging(["LoggingBehavior"])
    %% logging: Structured request logging
    validation{{"ValidationBehavior"}}
    %% validation: FluentValidation rules
    feature{{"FeatureCheckBehavior"}}
    %% feature: Edition feature gates
    webhook(["WebhookDispatchBehavior"])
    %% webhook: Post-handler webhook dispatch
    caching(["CachingBehavior"])
    %% caching: Cache hit/miss and post-handler invalidation
    handler(["Command/Query Handler"])
    %% handler: Business logic
    result(["Result<T>"])
    %% result: Success or error
    controller --> mediator
    mediator -->|"1st behavior"| logging
    logging -->|"2nd behavior"| validation
    validation -->|"if valid"| feature
    feature -->|"if enabled"| webhook
    webhook -->|"pre-handler pass"| caching
    caching -->|"cache miss / mutation"| handler
    handler --> result
```

## 命令与查询分离

CQRS 将应用程序清晰地分为两条路径：命令 (写入) 改变状态并经过全面验证，查询 (读取) 针对性能进行优化 (无跟踪 AsNoTracking 及缓存)。

| 命令 (写入) | 查询 (读取) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) |  Read-only — never modify state |
| ✅ Return Result<T> with success value or error |  Return Result<T> with data or error |
| ✅ Validated by FluentValidation |  May use caching (CachingBehavior) |
| ✅ Trigger domain events |  No side effects |
| ✅ Invalidate caches |  May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body |  Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand |  Example: GetAdminsQuery, GetTenantByIdQuery |

## Result 模式

所有处理程序都返回 Result<T>，而不是针对预期的故障抛出异常。这消除了控制器中的 try-catch 块，并支持模式匹配。

<!-- Core.Application/Common/Result.cs -->
```csharp
/// <summary>
/// Discriminated union for operation results.
/// Eliminates exceptions for expected failure cases.
/// </summary>
public class Result<T>
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public T Value { get; }           // Only valid when IsSuccess
    public AppError Error { get; }     // Only valid when IsFailure

    // Factory methods
    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(AppError error) => new(error);

    // Implicit conversions
    public static implicit operator Result<T>(T value) => Success(value);
    public static implicit operator Result<T>(AppError error) => Failure(error);
}

/// <summary>
/// Structured error with code, message, and optional details.
/// </summary>
public record AppError(
    string Code,           // e.g., "Admin.NotFound"
    string Message,        // e.g., "Admin with ID {id} was not found"
    object? Details = null  // Optional additional context
);
```

<!-- Controller — Pattern matching on Result -->
```csharp
[HttpGet("{id}")]
public async Task<IActionResult> GetAdmin(string id)
{
    var result = await _sender.Send(new GetAdminByIdQuery(id));

    return result.IsSuccess
        ? Ok(result.Value)         // 200 with data
        : NotFound(new {            // 404 with error
            error = result.Error.Message
        });
}
```

## 验证行为 (ValidationBehavior)

ValidationBehavior 紧跟日志记录之后执行。它收集所有 IValidator<TRequest> 验证器，为无效请求返回结构化 Result 失败，并阻止无效请求进入处理器或缓存。

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// AstraFlow mediator pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators)
        => _validators = validators;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        if (!_validators.Any())
            return await next(); // No validators registered

        var context = new ValidationContext<TRequest>(request);

        var failures = _validators
            .Select(v => v.Validate(context))
            .SelectMany(result => result.Errors)
            .Where(failure => failure != null)
            .ToList();

        if (failures.Any())
        {
            // Return validation error without executing handler
            var errors = failures.Select(f => new {
                Field = f.PropertyName,
                Message = f.ErrorMessage
            });
            throw new ValidationException(failures);
        }

        return await next(); // All valid — proceed to handler
    }
}
```

### 验证器示例

#### CreateAdminValidator

<!-- CreateAdminCommandValidator.cs -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.EmailExistsAsync(email, ct))
            .WithMessage("Email already in use");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(100);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[a-z]").WithMessage("Must contain lowercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### AdminLoginValidator

<!-- AdminLoginCommandValidator.cs -->
```csharp
public class AdminLoginCommandValidator
    : AbstractValidator<AdminLoginCommand>
{
    public AdminLoginCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required");
    }
}
```

#### CreateTenantValidator

<!-- CreateTenantCommandValidator.cs -->
```csharp
public class CreateTenantCommandValidator
    : AbstractValidator<CreateTenantCommand>
{
    public CreateTenantCommandValidator(ITenantRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200)
            .MustAsync(async (name, ct) =>
                !await repo.NameExistsAsync(name, ct))
            .WithMessage("Tenant name already exists");

        RuleFor(x => x.Slug)
            .NotEmpty()
            .Matches("^[a-z0-9-]+$")
            .WithMessage("Slug must be lowercase alphanumeric with dashes");
    }
}
```

## 日志行为 (LoggingBehavior)

记录每个 AstraFlow mediator 请求的用户 ID、租户 ID、请求类型和执行时间。超过 500ms 的请求将作为警告记录，以进行性能监控。

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every AstraFlow mediator request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var userId = _currentUser.GetUserId();
        var tenantId = _currentUser.GetTenantId();

        _logger.LogInformation(
            "Handling {RequestName} | User: {UserId} | Tenant: {TenantId}",
            requestName, userId, tenantId);

        var stopwatch = Stopwatch.StartNew();
        var response = await next();
        stopwatch.Stop();

        var elapsed = stopwatch.ElapsedMilliseconds;

        if (elapsed > 500) // Slow request warning
        {
            _logger.LogWarning(
                "SLOW: {RequestName} took {ElapsedMs}ms | User: {UserId}",
                requestName, elapsed, userId);
        }
        else
        {
            _logger.LogInformation(
                "Completed {RequestName} in {ElapsedMs}ms",
                requestName, elapsed);
        }

        return response;
    }
}
```

## 缓存行为 (CachingBehavior)

拦截实现 ICacheable 接口的查询。在执行处理程序之前检查缓存是否存在现有结果，如果未命中则执行处理并存储结果。

<!-- Core.Application/Behaviors/CachingBehavior.cs -->
<!-- highlight lines: 18, 19, 22, 23, 33, 34, 35, 36 -->
```csharp
/// <summary>
/// Pipeline behavior that caches query results.
/// Queries opt-in by implementing ICacheable interface.
/// Supports both MemoryCache and Redis via ICacheService.
/// </summary>
public class CachingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly ICacheService _cache;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Only cache requests that implement ICacheable
        if (request is not ICacheable cacheable)
            return await next();

        var cacheKey = cacheable.CacheKey;
        var cached = await _cache.GetAsync<TResponse>(cacheKey, ct);

        if (cached is not null)
        {
            _logger.LogDebug("Cache HIT: {CacheKey}", cacheKey);
            return cached;
        }

        _logger.LogDebug("Cache MISS: {CacheKey}", cacheKey);
        var response = await next();

        await _cache.SetAsync(
            cacheKey,
            response,
            cacheable.CacheDuration ?? TimeSpan.FromMinutes(5),
            ct);

        return response;
    }
}

/// <summary>
/// Implement this interface on queries to enable caching.
/// </summary>
public interface ICacheable
{
    string CacheKey { get; }
    TimeSpan? CacheDuration => null; // Default: 5 minutes
}
```

## 命令与查询目录

下表列出了系统中注册的每个命令、查询和验证器，按业务领域组织。

| Category | Commands | Queries | Validators |
| --- | --- | --- | --- |
| Admin Management | Create, Update, Delete, SetActive, BulkActivate, BulkDeactivate, BulkDelete, ChangePassword, ResetPassword | GetAdmins, GetAdminById, GetCurrentAdmin, GetAdminRoles, MySecurityLog, MySessions | CreateAdminValidator, AssignRoleValidator |
| Admin Auth | Login, RefreshToken, Logout, UpdateProfile, ChangePassword, UploadAvatar, RemoveAvatar | GetCurrentAdmin | AdminLoginValidator |
| User Management | Update, Delete, SetActive, Unlock, BulkActivate, BulkDeactivate, BulkDelete, BulkAll variants | GetUsers, GetUserById, GetCurrentUser | RegisterUserValidator, UserLoginValidator |
| User Auth | Login, Register, ExternalLogin, RefreshToken, Logout, VerifyEmail, VerifyPhone, SendVerification, RequestPasswordReset, ResetPassword | GetCurrentUser | — |
| 2FA (Admin & User) | Enable2FA, Confirm2FA, Disable2FA, RegenerateBackupCodes | — (part of auth flow) | — |
| Roles | Create, Update, Delete, AssignPermissions, Clone, SyncScopes | GetRoles, GetRoleById, GetRolePermissions, MyTenantRoles, MyTenantAvailablePermissions | CreateRoleValidator |
| Tenants | Create, Update, Delete, UpdateSettings, UpdateMySettings | GetTenants, GetById, Hierarchy, Children, MyChildren, Settings, Stats, Admins, Roles, Permissions | CreateTenantValidator |
| Permissions | — (seeded at startup) | GetAll, GetMyPermissions, GetById, GetCategories, AvailableForTenantCreation | — |
| Menus | Create, Update, Delete, Reorder, SetRoleVisibility, SetTenantOverride | GetAllMenuItems, GetMyMenu, GetMyOverrides | — |
| Impersonation | Impersonate, StopImpersonation, TransferAdmin, TransferProtection | — | — |
| Emails | SendManual, SendBulk, Cancel, Resend | EmailQueries (list, stats), SearchRecipients | SendManualEmailValidator |
| Webhooks | Subscribe, Update, Delete, Test | GetSubscriptions | — |
| Notifications | Send (via service), MarkAsRead, MarkAllAsRead, Delete | GetNotifications, GetUnreadCount, SearchTargets | — |
| Message Templates | Create, Update, Delete | GetAll, GetById, Preview, Render | CreateValidator, UpdateValidator |
| Dashboard | — (read-only) | Summary, LoginActivity, RecentChanges, EventDistribution, SecurityEvents, TopBlockedIPs | — |
| Dashboard Export | ExportOverview, ExportAnalytics, ExportSecurity | — | — |
| RecycleBin | Restore, Purge | GetDeletedItems | — |
| Audit | — (auto-captured) | Search, Export | — |

## 管道注册

管道行为在 AddCoreApplication() 中按其应执行的顺序进行注册。

<!-- Core.Application/DependencyInjection.cs -->
<!-- highlight lines: 4, 5, 8, 9, 12, 15, 16 -->
```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    IConfiguration? configuration = null,
    params Type[] handlerAssemblyMarkerTypes)
{
    var mediatorOptions = configuration?
        .GetSection(MediatorOptions.SectionName)
        .Get<MediatorOptions>() ?? new MediatorOptions();

    services.AddScripeMediator(
        validateRequestCoverage: mediatorOptions.ValidateRequestHandlerCoverage,
        assemblyMarkerTypes: handlerAssemblyMarkerTypes);

    RegisterConfiguredPipelineBehaviors(services, mediatorOptions);

    foreach (var markerType in handlerAssemblyMarkerTypes)
        services.AddValidatorsFromAssemblyContaining(markerType);

    return services;
}
```

> [!TIP]
> 默认安全校验会拒绝让 Caching 早于 Validation 或 FeatureCheck 执行的管道顺序。只有在完全掌控风险时才应关闭 Mediator__EnforceSecurityPipelineOrder。

---

## See Also

- [CQRS 模式](../../technical-docs/02-architecture)
- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)



---

# 依赖注入 (DI)

Program.cs 注册流程、模块 DI 模式、服务发现、核心与身份服务映射、生命周期规则和 YARP 网关。

SCRIPE 使用 .NET 内置的依赖注入容器，并采用结构化的注册模式。Program.cs 协调所有注册：核心基础设施 -> 根据 MODULE_NAME 的模块 -> AstraFlow mediator 应用层。

## DI 注册架构

Program.cs 遵循严格的 4 阶段注册顺序：(1) 核心基础设施 (缓存, 存储等) (2) CORS 和 限流 (3) 模块 (4) 应用层。

**Dependency Injection Registration Flow**

```mermaid
graph TD
    program(["Program.cs"])
    %% program: Entry point — orchestrates all registrations
    core-infra(["AddCoreInfrastructure()"])
    %% core-infra: Core services: cache, blob, audit, etc.
    core-app(["AddCoreApplication()"])
    %% core-app: AstraFlow mediator, behaviors, validators
    identity(["AddIdentityModule()"])
    %% identity: Repositories, services, DbContext
    cors["AddCorsConfiguration()"]
    rate["AddRateLimitingConfiguration()"]
    bg{{"AddBackgroundJobsConfiguration()"}}
    signalr["AddSignalRConfiguration()"]
    program -->|"1st"| core-infra
    program --> cors
    program --> rate
    program -->|"Module"| identity
    program -->|"after modules"| core-app
    program --> bg
    program --> signalr
```

## 模块注册模式

每个模块暴露一个 AddXxxModule() 扩展方法来注册其所有服务。MODULE_NAME 环境变量控制加载哪些模块：空=单体，'Gateway'=网关模式。

<!-- Program.cs — Module Registration Pattern -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── Environment Detection ─────────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── Core Infrastructure (always registered) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── Module Registration (conditional) ──────────────────
var mediatorAssemblies = new List<Type>();

if (isMonolith || moduleName == "Identity")
{
    mediatorAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// Future modules follow same pattern:
// if (isMonolith || moduleName == "Inventory")
// {
//     mediatorAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
//     builder.Services.AddInventoryModule(builder.Configuration);
// }

// ─── Application Layer (needs all module assemblies) ────
builder.Services.AddCoreApplication(mediatorAssemblies.ToArray());
```

> [!NOTE]
> 在单体模式下，所有模块都加载到单个进程中。在微服务模式下，每个模块作为一个独立的进程运行并监听自己的端口。

## 模块控制器功能提供程序

根据部署模式过滤启动时加载的控制器，仅加载符合 [BelongsToModule] 标记的控制器。

<!-- ModuleControllerFeatureProvider.cs -->
<!-- highlight lines: 16, 17, 19, 20 -->
```csharp
/// <summary>
/// Custom controller feature provider that filters controllers
/// based on the MODULE_NAME environment variable.
/// In monolith mode: all controllers are loaded.
/// In microservice mode: only controllers with matching [BelongsToModule] are loaded.
/// </summary>
public class ModuleControllerFeatureProvider : ControllerFeatureProvider
{
    private readonly string? _moduleName;

    protected override bool IsController(TypeInfo typeInfo)
    {
        if (!base.IsController(typeInfo))
            return false;

        if (string.IsNullOrEmpty(_moduleName))
            return true; // Monolith: load all

        var attr = typeInfo.GetCustomAttribute<BelongsToModuleAttribute>();
        return attr?.ModuleName == _moduleName;
    }
}

/// <summary>
/// Attribute to tag controllers with their owning module.
/// </summary>
[AttributeUsage(AttributeTargets.Class)]
public class BelongsToModuleAttribute : Attribute
{
    public string ModuleName { get; }
    public BelongsToModuleAttribute(string moduleName)
        => ModuleName = moduleName;
}

// Usage on controllers:
// [BelongsToModule("Identity")]
// public class AdminsController : ControllerBase { }
```

## 服务发现 (Service Discovery)

在微服务模式下，SCRIPE 使用基于配置的服务发现 (来自 appsettings.json) 将服务名称解析为 URL。

<!-- ConfigServiceDiscovery.cs -->
```csharp
/// <summary>
/// Discovers service URLs from appsettings.json configuration.
/// Used in microservice mode to route requests between services.
/// </summary>
public class ConfigServiceDiscovery : IServiceDiscovery
{
    private readonly ServiceDiscoveryOptions _options;

    public Task<string> GetServiceUrlAsync(string serviceName)
    {
        if (_options.Services.TryGetValue(serviceName, out var url))
            return Task.FromResult(url);

        throw new InvalidOperationException(
            $"Service '{serviceName}' not registered in ServiceDiscovery config");
    }
}

/// <summary>
/// Configuration for service discovery.
/// </summary>
public class ServiceDiscoveryOptions
{
    public const string SectionName = "ServiceDiscovery";
    public Dictionary<string, string> Services { get; set; } = new();
}
```

<!-- appsettings.json — Service Discovery -->
```json
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://identity-service:5001",
      "Inventory": "https://inventory-service:5002",
      "Gateway": "https://gateway:5000"
    }
  }
}
```

## 核心基础设施服务

由 AddCoreInfrastructure() 注册的服务，可供所有模块使用，提供跨切面功能（缓存、审计、Webhook等）。

| Interface | Implementation | Lifetime | Purpose |
| --- | --- | --- | --- |
| ICacheService | MemoryCacheService | Singleton | In-memory caching (default) |
| ICacheService | RedisCacheService | Singleton | Distributed caching (production) |
| IBlobStorage | LocalBlobStorage | Singleton | Local file system storage |
| IBlobStorage | AzureBlobStorage | Singleton | Azure Blob Storage |
| IBlobStorage | AwsS3BlobStorage | Singleton | AWS S3 storage |
| IBlobStorage | MinIOBlobStorage | Singleton | MinIO self-hosted storage |
| IAuditService | AuditService | Scoped | Audit log creation and streaming |
| INotificationService | NotificationService | Scoped | Real-time notifications via SignalR |
| IEmailSender | SmtpEmailSender | Scoped | SMTP email sending |
| IEmailSender | DevEmailSender | Scoped | Development: logs emails to console |
| IEmailQueue | EmailQueue | Singleton | In-memory Channel<T> queue |
| IEmailQueue | HangfireEmailQueue | Singleton | Persistent Hangfire queue |
| IFileService | FileService | Scoped | General file management |
| IImageService | ImageService | Scoped | Image resize, validate, process |
| IDownloadService | DownloadService | Scoped | Resumable downloads with Range/ETag |
| IUploadService | UploadService | Scoped | File upload with validation |
| IExportService | CsvExportService | Scoped | CSV data export |
| IExportService | ExcelExportService | Scoped | Excel data export |
| IExportService | PdfExportService | Scoped | PDF data export |
| IWebhookService | WebhookService | Scoped | Webhook event delivery |
| IBackgroundJobService | HangfireBackgroundJobService | Scoped | Enqueue/schedule background jobs |
| IFeatureFlagService | FeatureFlagService | Scoped | Feature flag evaluation |
| IIdEncryptionService | IdEncryptionService | Singleton | External ID obfuscation |
| IDataScopeService | DataScopeService | Scoped | Tenant data scoping |
| ICurrentUser | CurrentUserService | Scoped | JWT claims extraction |

## 身份模块 (Identity) 服务

身份模块注册了 24 个仓储接口和 10 个服务接口。仓储全部注册为 Scoped (作用域)，匹配 DbContext 的生命周期。

| Interface | Implementation | Purpose |
| --- | --- | --- |
| IAdminRepository | AdminRepository | Admin CRUD operations |
| IUserRepository | UserRepository | User CRUD operations |
| IRoleRepository | RoleRepository | Role management |
| IPermissionRepository | PermissionRepository | Permission queries |
| ITenantRepository | TenantRepository | Tenant CRUD + hierarchy |
| IMenuItemRepository | MenuItemRepository | Menu tree operations |
| IRefreshTokenRepository | RefreshTokenRepository | JWT refresh token storage |
| IOtpCodeRepository | OtpCodeRepository | One-time password codes |
| IRolePermissionRepository | RolePermissionRepository | Role-permission mappings |
| IRoleMenuItemRepository | RoleMenuItemRepository | Role-menu visibility |
| ITenantPermissionRepository | TenantPermissionRepository | Tenant permission overrides |
| ITenantMenuOverrideRepository | TenantMenuOverrideRepository | Tenant menu overrides |
| IRecycleBinRepository | RecycleBinRepository | Soft-deleted entity operations |
| IMessageTemplateRepository | MessageTemplateRepository | Email/notification templates |
| ISentEmailLogRepository | SentEmailLogRepository | Email delivery logs |
| IWebhookRepository | WebhookRepository | Webhook subscriptions |
| IJwtService | JwtService | JWT token generation & validation |
| IOtpService | OtpService | OTP code generation & verification |
| ITfaService | TfaService | Two-factor authentication |
| IExternalAuthService | ExternalAuthService | Google/Facebook/Apple/MS auth |
| IAdminSecurityService | AdminSecurityService | Admin protection & transfer |
| ITenantGuardianService | TenantGuardianService | Tenant hierarchy validation |
| ITenantQuotaService | TenantQuotaService | Tenant resource quotas |
| ITenantPasswordValidator | TenantPasswordValidator | Tenant-level password policies |

## 服务生命周期规则 (Lifetimes)

| 单例 (Singleton) 生命周期 | 作用域 (Scoped) 生命周期 |
| --- | --- |
| ✅ One instance for entire application lifetime |  One instance per HTTP request |
| ✅ Use for: cache, blob storage, encryption, queues |  Use for: repositories, DbContext, current user |
| ✅ Must be thread-safe |  Automatically disposed at end of request |
| ✅ Cannot inject Scoped services |  Can inject other Scoped and Singleton services |
| ✅ Example: ICacheService, IBlobStorage, IIdEncryptionService |  Example: IAdminRepository, ICurrentUser, IAuditService |

## YARP 网关配置

当 MODULE_NAME=Gateway 时，应用程序充当 YARP 反向代理。它根据 URL 路径前缀匹配将请求路由到后端微服务。

<!-- GatewayConfiguration.cs — YARP Reverse Proxy -->
```csharp
/// <summary>
/// Configures YARP (Yet Another Reverse Proxy) for the API Gateway.
/// Routes requests to appropriate microservices based on path prefix.
/// Only active when MODULE_NAME=Gateway.
/// </summary>
public static class GatewayConfiguration
{
    public static IServiceCollection AddGatewayConfiguration(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddReverseProxy()
            .LoadFromConfig(configuration.GetSection("ReverseProxy"));

        return services;
    }

    public static WebApplication UseGatewayConfiguration(
        this WebApplication app)
    {
        app.MapReverseProxy();
        return app;
    }
}
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/auth/{**catch-all}" }
      },
      "admin-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/admins/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "https://identity-service:5001"
          }
        }
      }
    }
  }
}
```

## DI 最佳实践

1. Register interfaces in Domain/Application layers, implementations in Infrastructure
2. Use Scoped lifetime for anything that accesses DbContext or HttpContext
3. Use Singleton lifetime for stateless or thread-safe services only
4. Never inject Scoped services into Singleton services (captive dependency)
5. Use IServiceScopeFactory in Singleton services that need Scoped dependencies
6. Keep DependencyInjection.cs in each module as the single registration point
7. Use MODULE_NAME environment variable to control which modules are loaded
8. Register AstraFlow mediator assemblies from each active module for handler discovery
9. Use [BelongsToModule] on every controller for microservice compatibility
10. Test DI registration at startup to catch missing dependencies early

> [!TIP]
> 当 Singleton 服务注入了 Scoped 服务时，就会发生“依赖捕获”(Captive Dependency)，导致内存泄漏和数据陈旧。需要时请使用 IServiceScopeFactory。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [CQRS 管道](../../technical-docs/02-architecture)
- [领域模型 (Domain Model)](../../technical-docs/02-architecture)



---

# 身份验证 (Authentication)

双重验证体系 (管理+用户)、JWT 令牌、2FA 与备用代码，以及租户级的密码策略。

SCRIPE 提供安全的认证系统：短期 JWT 访问令牌、刷新令牌轮换、可选的双因素认证 (2FA) 以及全面的速率限制 (限流)。

## 认证流程

**Authentication Flow**

```mermaid
graph TD
    login["POST /auth/login"]
    route(["Route Decision"])
    %% route: Check tenantId & isPlatformAdmin flags
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId provided → strict domain isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin = true → direct platform auth
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → workspace discovery
    validate{{"Validate Credentials + BCrypt"}}
    lockout["Check Lockout (5 attempts / 15 min)"]
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    2fa(["2FA Required?"])
    no2fa(["Issue JWT + Refresh Token"])
    yes2fa(["Issue Temporary 2FA Token"])
    verify2fa["POST /auth/verify-2fa"]
    jwt(["Issue Full JWT + Refresh Token"])
    workspace(["Workspace Picker"])
    %% workspace: Frontend shows workspace list
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> validate
    caseAp --> validate
    caseB -->|"1 match"| validate
    caseB -->|"N matches"| workspace
    workspace -.->|"re-login with tenantId"| login
    validate --> lockout
    lockout --> pwExpiry
    pwExpiry --> 2fa
    2fa -->|"No"| no2fa
    2fa -->|"Yes"| yes2fa
    yes2fa --> verify2fa
    verify2fa --> jwt
```

## 



| Case | Condition | Behavior |
| --- | --- | --- |
| A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Only the admin within that exact tenant is matched. |
| A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Looks up admin with TenantId = null (platform-level). Prevents workspace picker infinite loop. |
| B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin (TenantId = null). Step 2: Search all tenants by email. 0 → invalid, 1 → direct login, N → return workspace list. |

> [!NOTE]
> 

## 



## 



> [!WARNING]
> 

## JWT 令牌配置

系统使用短期访问令牌（15分钟）和长期刷新令牌（7天）。刷新令牌每次使用后都会轮换，以防止重放攻击。

| Token Type | Lifetime | Storage | Rotation |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

<!-- JWT Generation -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
var claims = new[]
{
    new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
    new Claim("TenantId", admin.TenantId.ToString()),
    new Claim("IsSuperAdmin", admin.IsSuperAdmin.ToString()),
    new Claim(ClaimTypes.Role, string.Join(",", roleNames)),
};

var token = new JwtSecurityToken(
    issuer: _config["Jwt:Issuer"],
    audience: _config["Jwt:Audience"],
    claims: claims,
    expires: DateTime.UtcNow.AddMinutes(15),
    signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
);
```

## 双重身份验证系统 (管理员与用户)

管理端和用户端拥有隔离的验证管道：AdminAuthController 和 UserAuthController，签发不同的权限声明。

| Feature | Admin Auth | User Auth |
| --- | --- | --- |
| Controller | AdminAuthController | UserAuthController |
| JWT Claims | TenantId, IsSuperAdmin, Roles | NationalId, Gender, Country |
| 2FA Support | Yes (TOTP + backup codes) | No |
| Register | Created by another admin | Self-registration (POST /user-auth/register) |
| Refresh Token | 7-day rotation | 7-day rotation |
| Rate Limiting | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |
| Session Management | Revoke individual/all sessions | Basic logout |

## 管理员实体 (安全特性)

Admin 实体具有多个关键安全字段，控制着帐户的行为与保护机制。

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool (cached) | Safety flag  blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation enforcement |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| TwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## 双因素身份验证 (2FA)

2FA 使用 TOTP 实现。备用代码被哈希并存储。防重放保护确保同一个验证码不能被使用两次。

<!-- 2FA Anti-Replay Protection -->
<!-- highlight lines: 2, 3, 17, 25, 26 -->
```csharp
// In Verify2FA handler:
if (admin.LastTwoFactorCodeUsed == code &&
    admin.LastTwoFactorCodeUsedAt?.AddMinutes(1) > DateTime.UtcNow)
{
    // Same code used within 1 minute  replay attack!
    return Result.Failure("2FA code already used");
}

// Verify TOTP
var totp = new Totp(Base32Encoding.ToBytes(admin.TwoFactorSecret));
bool isValid = totp.VerifyTotp(code, out _);

// If backup code
if (!isValid && admin.BackupCodesJson != null)
{
    var backupCodes = JsonSerializer.Deserialize<List<string>>(admin.BackupCodesJson);
    var hashedCode = HashHelper.Sha256(code);
    if (backupCodes.Remove(hashedCode))  // One-time use
    {
        admin.BackupCodesJson = JsonSerializer.Serialize(backupCodes);
        isValid = true;
    }
}

// Record for anti-replay
admin.LastTwoFactorCodeUsed = code;
admin.LastTwoFactorCodeUsedAt = DateTime.UtcNow;
```

## 租户级密码策略

每个租户可通过 TenantSettings 独立配置密码要求（最小长度、大写、数字、特殊字符及过期时间）。

| Setting | Default | Description |
| --- | --- | --- |
| MinPasswordLength | 8 | Minimum characters |
| RequireUppercase | true | Must contain A-Z |
| RequireNumber | true | Must contain 0-9 |
| RequireSpecialCharacter | true | Must contain !@#$%... |
| PasswordExpiryDays | 90 | 0 = never expire |
| LockoutThreshold | 5 | Failed attempts before lockout |
| LockoutDurationMinutes | 30 | Lockout duration |
| Require2FA | false | Force 2FA for all admins in tenant |

## 管理端 Auth 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admin-auth/login` | [Username + password login] | Public | -- |
| `POST` | `/api/v1/admin-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/admin-auth/verify-2fa` | [Verify TOTP code or backup code] | 2FA Token | -- |
| `POST` | `/api/v1/admin-auth/logout` | [Revoke current refresh token] | JWT | -- |
| `GET` | `/api/v1/admin-auth/me` | [Current admin profile + roles] | JWT | -- |
| `POST` | `/api/v1/admin-auth/enable-2fa` | [Generate TOTP secret + QR code] | JWT | -- |
| `POST` | `/api/v1/admin-auth/disable-2fa` | [Disable 2FA (requires current code)] | JWT | -- |
| `POST` | `/api/v1/admin-auth/regenerate-backup-codes` | [Generate new set of backup codes] | JWT | -- |
| `POST` | `/api/v1/passkeys/register-challenge` | [Generate challenge for WebAuthn credential registration] | JWT | -- |
| `POST` | `/api/v1/passkeys/register` | [Verify WebAuthn response and save passkey credentials] | JWT | -- |
| `POST` | `/api/v1/passkeys/login-challenge` | [Generate login challenge for WebAuthn assertion] | Public | -- |
| `POST` | `/api/v1/passkeys/login` | [Verify WebAuthn assertion response and login] | Public | -- |
| `POST` | `/api/v1/qr-login/session` | [Create new QR login session] | Public | -- |
| `GET` | `/api/v1/qr-login/poll/{sessionId}` | [Poll QR session status] | Public | -- |
| `POST` | `/api/v1/magic-link/send` | [Send login magic link email] | Public | -- |
| `POST` | `/api/v1/magic-link/login` | [Authenticate using magic link token] | Public | -- |
| `POST` | `/api/v1/phone-otp/send` | [Send login/verification OTP SMS] | Public | -- |
| `POST` | `/api/v1/phone-otp/login` | [Authenticate using phone OTP] | Public | -- |
| `POST` | `/api/v1/self-service-signup/tenant` | [Initiate self-service tenant signup wizard] | Public | -- |
| `POST` | `/api/v1/account-setup/setup` | [First-time administrator password setup] | Public | -- |
| `GET` | `/api/v1/auth/saml/login` | [Initiate SAML SP-initiated login] | Public | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [Assertion Consumer Service (SAML callback)] | Public | -- |
| `GET` | `/api/v1/auth/saml/metadata` | [Export SAML IdP metadata] | Public | -- |

## 用户端 Auth 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | [Self-registration] | Public | -- |
| `POST` | `/api/v1/user-auth/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/user-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/user-auth/logout` | [Revoke current session] | JWT | -- |
| `GET` | `/api/v1/user-auth/me` | [Current user profile] | JWT | -- |
| `POST` | `/api/v1/user-auth/verify-email` | [Verify email via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | [Verify phone via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/forgot-password` | [Send password reset OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/reset-password` | [Reset password with OTP] | Public | -- |

## 限流 (Rate Limiting)

身份验证端点受到多重速率限制策略的保护，可防止暴力破解和滥用。

| Endpoint | Policy | Limit | Window |
| --- | --- | --- | --- |
| /admin-auth/login | Login | 5 requests | 15 minutes |
| /admin-auth/refresh | Refresh | 10 requests | 1 minute |
| /admin-auth/verify-2fa | 2FA | 5 requests | 5 minutes |
| /user-auth/login | Login | 5 requests | 15 minutes |
| /user-auth/register | Register | 3 requests | 1 hour |
| /user-auth/forgot-password | ForgotPwd | 3 requests | 1 hour |

> [!WARNING]
> 连续 5 次登录失败后，帐户将被锁定 15 分钟。管理员可以手动解除锁定。

---

## See Also

- [角色与权限 (RBAC)](../../technical-docs/03-features)
- [审计系统 (Audit System)](../../technical-docs/03-features)
- [深入身份验证](../../technical-docs/04-security)



---

# 多租户 (Multi-Tenancy)

行级数据隔离、层次化租户、每租户独立设置、品牌定制和数据作用域架构。

SCRIPE 使用 EF Core 全局查询过滤器实现完全的行级数据隔离，支持多租户。确保租户之间的数据完全隔离。

## 架构

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## 租户层级树

租户通过 ParentTenantId 形成树状结构。包含层级深度和路径，支持总公司与分支机构的管理。

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## 租户特性

### shield 数据隔离

基于 EF Core 全局过滤器的行级隔离，自动包含 WHERE TenantId = @CurrentTenant。

### settings 独立配置

配额、安全策略、审计设置和品牌配置均独立可控。

### image 品牌定制

为每个租户配置独立的 Logo、主色调和公司名称。

### users 用户隔离

管理员只能查看和管理自己租户内的用户。

### key 角色隔离

角色限定于租户级别，互不干扰。

### database 数据隔离

所有业务数据自动限制在当前租户范围内。

## 租户设置 (Tenant Settings)

每个租户有对应的 1:1 TenantSettings 实体，分 4 个配置组。值为 -1 代表无限制。

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## 自动角色创建

创建新租户时，系统会自动生成 Super Admin 和 Default 两个基础角色。

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## 级联删除保护

提供端点以计算受删除租户影响的子级和相关数据数量，删除操作受到严格保护和审计。

> [!WARNING]
> 提供端点以计算受删除租户影响的子级和相关数据数量，删除操作受到严格保护和审计。

## 权限继承

创建子租户时，父租户只能授予其已拥有的权限。子级权限无法超越父级。

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## CRUD 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## 层级管理端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## 设置端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## 权限端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## 下钻分析端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> 租户的 Logo 会通过静态文件中间件在 /storage/tenants/{tenantId}/logo.{ext} 提供。

## 域名管理

每个租户可以拥有多个域名——一个在创建租户时自动生成的子域名，以及管理员添加的可选自定义域名。系统支持通过 DNS 进行域名验证，以证明自定义域名的所有权后才激活。所有域名相关配置完全外部化到 appsettings.json 中，实现无缝品牌重塑和多部署设置。

### 域名类型

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) |  | Yes | No — requires DNS verification |

### 域名解析架构

当请求到达时，系统通过在 TenantDomain 表中查找主机名来解析租户。自动生成的域名（例如 sofa.scripe.org）始终已验证并立即解析。自定义域名必须先通过 DNS 验证。在未配置 DNS 的开发环境中，可使用 ?code= 查询参数作为回退机制。

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### DNS 验证流程

自定义域名需要 DNS 验证以证明所有权。当管理员添加自定义域名时，系统会生成唯一的验证令牌。管理员随后配置两条 DNS 记录：一条 CNAME 记录将域名指向平台的 CnameTarget，以及一条 TXT 记录位于 {VerificationPrefix}.{domain}，包含验证令牌。配置完成后，点击'验证'会触发 DNS 查询以确认两条记录均存在。

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> DNS 验证目前是 UI 驱动的流程，管理员点击'验证'来触发检查。后端已预留接口，可与完整的 DNS 解析集成。自动生成的域名完全跳过验证——它们始终受信任。

### 可配置的平台域名

每个域名相关的值都可通过 appsettings.json 中的 Tenancy 部分进行配置。这意味着您可以对整个平台进行品牌重塑——更改基础域名、CNAME 目标、验证前缀和令牌前缀——只需编辑一个配置块。无需修改代码。后端通过 IOptions<T> 注入 TenancySettings，前端从 GET /domains API 响应中获取 CNAME 目标和验证前缀。

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions |  |  |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> 若要部署到完全不同的域名（例如 myplatform.io 而不是 scripe.org），只需更新 appsettings.json 中的 4 个值。所有自动生成的子域名、DNS 指令和验证令牌将自动使用新值。

### 域名 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [角色与权限 (RBAC)](../../technical-docs/03-features)



---

# 角色与权限 (RBAC)

包含作用域覆盖、字段级限制、防权限提升和租户级角色的 RBAC 系统。

SCRIPE 实施全面的基于角色的访问控制 (RBAC) 系统。权限在服务器端被缓存以保障极高的性能。

## 权限层级

**Permission Hierarchy**

```mermaid
graph TD
    super["Super Admin (Full Access)"]
    admin{{"Tenant Admin"}}
    manager(["Manager Roles"])
    user["Regular User Roles"]
    super -->|"Can create"| admin
    admin -->|"Can assign"| manager
    manager -->|"Can manage"| user
```

## 权限系统

权限被组织成不同的类别，命名约定遵循：{资源}.{动作}。

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate | admin.create, admin.read, ... |
| User Management | Create, Read, Update, Delete, Block | users.create, users.read, ... |
| Role Management | Create, Read, Update, Delete, Assign Permissions | roles.create, roles.assign, ... |
| Tenant Management | Create, Read, Update, Delete, Settings, Cascade Delete | tenants.create, tenants.cascade_delete, ... |
| Audit Logs | Read, Export, Stream | audit.read, audit.export, ... |
| Dashboard | View Stats, View Charts, View Feed | dashboard.stats, dashboard.charts, ... |
| Menus | Create, Read, Update, Delete, Reorder | menus.create, menus.reorder, ... |
| Notifications | Read, Create, Settings | notifications.read, notifications.settings, ... |
| Settings | Read, Update, Reset | settings.read, settings.update, ... |
| Recycle Bin | Read, Restore, Purge | recycleBin.read, recycleBin.restore, ... |

## 作用域覆盖 (数据访问控制)

RolePermission 可以覆盖权限的默认作用域，从而实现对特定角色数据访问级别的细粒度控制。

<!-- RolePermission.cs  Scope Override & Restricted Fields -->
<!-- highlight lines: 7, 8, 11, 12 -->
```csharp
public class RolePermission : AuditableEntity<Guid>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    [MaxLength(50)]
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    [MaxLength(2000)]
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access | Use Case |
| --- | --- | --- |
| all | All data across all tenants in hierarchy | Super admin, global reports |
| own_site_children | Data from own tenant + all child tenants | Branch manager overseeing sub-branches |
| own_site | Data from own tenant only | Default for most tenant admins |
| own | Only data created by the current user | Team lead seeing only their entries |

> [!NOTE]
> RolePermission 可以覆盖权限的默认作用域，从而实现对特定角色数据访问级别的细粒度控制。

## 授权管道

SCRIPE 使用 4 个属性组合的安全系统，动态生成 ASP.NET Core 授权策略。

<!-- Authorization Attributes -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
// 4 Authorization Attributes

// 1. Permission-based (with optional scope requirement)
[PermissionRequired("admins.view")]           // Any scope
[PermissionRequired("admins.view", "all")]    // Must have scope "all"

// 2. Admin JWT only
[AdminOnly]

// 3. User JWT only
[UserOnly]

// 4. Either admin or user
[Authenticated]
```

**Permission Resolution Flow**

```mermaid
graph LR
    req["Request"]
    policy(["DynamicPermissionPolicyProvider"])
    handler{{"PermissionAuthorizationHandler"}}
    checker(["PermissionChecker"])
    tenant(["ITenantHierarchyService"])
    result["Allow / Deny"]
    req -->|"[PermissionRequired]"| policy
    policy -->|"Creates policy"| handler
    handler -->|"HasPermission?"| checker
    checker -->|"CanAccessTenant?"| tenant
    tenant --> result
```

## 字段级限制

除了标准 CRUD，角色可以配置受限字段 (RestrictedFields)。特定字段（如薪水）将被 API 自动置空隐藏。

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_site",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are nullified
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Restricted
  "ssn": null,          // Restricted
  "bankAccount": null   // Restricted
}
```

## 克隆角色 (防止权限提升)

被克隆的角色只能获得操作者本人所拥有的权限，防止低权限管理员通过克隆获取高权限。

**Clone Role Anti-Escalation**

```mermaid
graph TD
    admin(["Admin (has 40 permissions)"])
    source(["Source Role (has 60 permissions)"])
    intersect{{"Intersection: 40 © 60 = 35"}}
    clone(["Cloned Role (gets 35 permissions)"])
    admin --> intersect
    source --> intersect
    intersect -->|"Only shared permissions"| clone
```

## 角色实体属性

每个角色包含若干控制其行为和保护级别的系统标志。

| Property | Type | Purpose |
| --- | --- | --- |
| NameEn / NameAr | string | Bilingual display name |
| Code | string | Unique identifier (e.g. ACME_SUPER_ADMIN) |
| TenantId | Guid | Scoped to a specific tenant |
| IsSystem | bool | Seeded role, cannot be modified |
| IsDeletable | bool | System roles are protected from deletion |
| IsPermissionLocked | bool | Super admin roles  permissions cannot be changed |
| IsTenantSuperAdmin | bool | Exactly one per tenant, gets all tenant permissions |
| IsDefaultRole | bool | Automatically assigned to new users/admins |
| Priority | int | Lower = higher priority. Controls role hierarchy. |

## 角色 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | -- |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | -- |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | -- |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | -- |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | -- |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | -- |

## 我的租户相关端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## 权限字典端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)



---

# 审计系统 (Audit System)

4 源管道、35+ 种事件类型、7 种守护事件、实时 SignalR 广播以及 CSV/PDF 导出。

SCRIPE 通过 AstraFlow mediator 行为、EF Core 拦截器、中间件和安全服务显式调用来记录所有重大操作。

## 审计架构

**3-Source Audit Pipeline**

```mermaid
graph TD
    source2{{"EF Core AuditableEntityInterceptor"}}
    source3(["RequestLoggingMiddleware (HTTP)"])
    source4["Explicit IAuditService calls (security events)"]
    service["AuditService"]
    db(["AuditLogs Table"])
    hub(["SignalR AuditHub (real-time)"])
    source2 --> service
    source3 --> service
    source4 --> service
    service --> db
    service -->|"Broadcast"| hub
```

## 事件类型 (35+ 类别)

### 身份验证事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### 权限控制事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### 2FA 相关事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### 会话事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### 管理员管理事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### 批量操作事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### 租户事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## 守护者 (Guardian) 保护事件

当系统拦截并阻止危险操作时（例如：试图删除租户下的最后一个超级管理员），会生成此类审计记录。

| Guardian Event | Blocked Action | Why It's Blocked |
| --- | --- | --- |
| GuardianAdminDeleteBlocked | Deleting last super admin | Tenant would be orphaned with no admin access |
| GuardianTransferBlocked | Transferring last super admin out | Same as above  no admin left in source tenant |
| GuardianDemoteBlocked | Removing super admin role from last holder | Tenant needs at least one super admin |
| GuardianDeactivateBlocked | Deactivating last super admin | All remaining admins need active super admin |
| GuardianRoleDeleteBlocked | Deleting a system/super-admin role | System roles are protected from deletion |
| GuardianRolePermissionBlocked | Modifying locked role's permissions | IsPermissionLocked roles cannot be changed |
| GuardianTenantCreated | N/A (informational) | Logged when tenant auto-roles are created |

> [!WARNING]
> 当系统拦截并阻止危险操作时（例如：试图删除租户下的最后一个超级管理员），会生成此类审计记录。

## AuditService 方法

IAuditService 暴露了异步的日志记录方法，不阻塞主请求管道。

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 10, 14, 18 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request logging (called from middleware)
    Task LogRequestAsync(HttpContext context, int statusCode, long durationMs);

    // 2. Authentication events
    Task LogLoginAttemptAsync(string username, bool success, string? ip, string? userAgent);

    // 3. Entity change tracking (called from EF interceptor)
    Task LogEntityChangeAsync(string entityType, string entityId,
        string action, object? oldValues, object? newValues);

    // 4. Security events (Guardian, escalation, 2FA)
    Task LogSecurityEventAsync(string eventType, string description,
        Guid? adminId = null, Dictionary<string, object>? metadata = null);

    // 5. Error logging
    Task LogErrorAsync(Exception ex, string context, Guid? adminId = null);
}
```

## 实时广播

每一个审计事件都通过 SignalR 实时广播。客户端按租户分组接收事件。

<!-- AuditHub  SignalR Broadcasting -->
<!-- highlight lines: 3, 15 -->
```csharp
// In AuditService.BroadcastAuditEventAsync:
await _hubContext.Clients
    .Group($"tenant-{tenantId}")     // Tenant-scoped group
    .SendAsync("ReceiveAuditEvent", new {
        Id = auditLog.Id,
        EventType = auditLog.EventType,
        Description = auditLog.Description,
        Timestamp = auditLog.CreatedAt,
        AdminName = auditLog.AdminName,
        Metadata = auditLog.Metadata
    });

// Also broadcast to super admin global group
await _hubContext.Clients
    .Group("global-audit")
    .SendAsync("ReceiveAuditEvent", auditEvent);
```

## 审计数据导出

支持将筛选后的审计日志导出为 CSV、Excel 和 PDF 格式。

## 审计 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> 审计日志保留期可通过 TenantSettings 配置，Hangfire 会自动定期清理过期的日志。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [角色与权限 (RBAC)](../../technical-docs/03-features)



---

# 通知系统

基于 SignalR 的实时通知推送，具备自动加入分组、未读数量跟踪和分页历史记录。

## 通知架构

通知系统持久化数据的同时，通过 NotificationHub 推送到用户浏览器。

**Notification Flow**

```mermaid
graph TD
    backend["Backend Service"]
    svc(["NotificationService"])
    db(["Database"])
    hub(["NotificationHub"])
    client{{"Browser (SignalR)"}}
    backend -->|"SendNotification(userId, message)"| svc
    svc -->|"Save Notification entity"| db
    svc -->|"SendAsync()"| hub
    hub -->|"Real-time push to user_{userId} group"| client
```

## NotificationHub

在用户连接时自动将其加入个人组 (user_{userId})，并立即推送未读数量。

<!-- NotificationHub.cs -->
```csharp
public class NotificationHub : Hub<INotificationHubClient>
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId != null)
        {
            // Auto-join user-specific group
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            
            // Push initial unread count
            var count = await _notificationService.GetUnreadCountAsync(Guid.Parse(userId));
            await Clients.Caller.UnreadCountUpdated(count);
        }
    }
}
```

### 自动加入 (Auto-Join) 模式

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## Hub 客户端接口

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## NotificationService 方法

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## 通知 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [邮件系统](../../technical-docs/03-features)
- [Webhook 系统](../../technical-docs/03-features)



---

# 邮件系统

可插拔的邮件递送管道，支持队列策略、后台处理和 HTML 消毒。

## 



**Email Pipeline**

```mermaid
graph TD
    manual["SendManualEmailCommand"]
    bulk["SendBulkEmailCommand"]
    system["System Events (OTP, Reset)"]
    ieq(["IEmailQueue interface"])
    mq(["EmailQueue (In-memory Channel)"])
    hq(["HangfireEmailQueue (Persistent)"])
    eqw(["EmailQueueWorker (BackgroundService)"])
    esw(["EmailSendingWorker (Hangfire)"])
    smtp{{"SmtpEmailSender (Production)"}}
    dev{{"DevEmailSender (Console log)"}}
    log["SentEmailLog (Audit)"]
    manual --> ieq
    bulk --> ieq
    system --> ieq
    ieq -.-> mq
    ieq -.-> hq
    mq --> eqw
    hq --> esw
    eqw --> smtp
    esw --> smtp
    smtp --> log
    dev --> log
```

## 邮件 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/emails/send` | [Send manual email  queued] | JWT | `emails.create` |
| `POST` | `/emails/send-bulk` | [Send to multiple recipients] | JWT | `emails.create` |
| `GET` | `/emails/search-recipients` | [Autocomplete for admin/user selection] | JWT | `emails.view` |
| `GET` | `/emails/sent` | [Paginated sent history (filter: status, date range, search)] | JWT | `emails.view` |
| `GET` | `/emails/{id}` | [Single sent email detail] | JWT | `emails.view` |
| `GET` | `/emails/statistics` | [Totals by status + time-based counts] | JWT | `emails.view` |
| `POST` | `/emails/{id}/resend` | [Re-queue a failed/sent email] | JWT | `emails.create` |
| `DELETE` | `/emails/{id}` | [Cancel pending email (soft-delete)] | JWT | `emails.create` |

## 队列实现 (Queues)

### 

<!-- EmailQueue.cs -->
```csharp
// Uses System.Threading.Channels for backpressure
private readonly Channel<EmailMessage> _channel = Channel.CreateUnbounded<EmailMessage>();

// Enqueue: non-blocking write
await _channel.Writer.WriteAsync(message);

// Dequeue: blocking read (in BackgroundService loop)
var message = await _channel.Reader.ReadAsync(stoppingToken);
```

### 

<!-- HangfireEmailQueue.cs -->
```csharp
// Enqueues as a Hangfire background job  survives app restarts
BackgroundJob.Enqueue<IEmailSender>(sender => sender.SendEmailAsync(to, subject, body, ...));
```

## 

| Sender | Environment | Behavior |
| --- | --- | --- |
| SmtpEmailSender | Production | Full SMTP delivery via EmailSettings |
| DevEmailSender | Development | Logs email content to console (no actual send) |
| NullEmailSender | Testing | No-op, always succeeds |

> [!NOTE]
> 

## 

<!-- EmailQueueWorker.cs -->
```csharp
// EmailQueueWorker  infinite loop processing
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    while (!stoppingToken.IsCancellationRequested)
    {
        var message = await _emailQueue.DequeueAsync(stoppingToken);
        if (message is null) continue;

        // Scoped service resolution (IEmailSender may be transient)
        using var scope = _serviceProvider.CreateScope();
        var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        // Template vs raw email
        if (!string.IsNullOrEmpty(message.TemplateName))
            await emailSender.SendTemplatedEmailAsync(message.To, message.TemplateName, message.TemplateData);
        else
            await emailSender.SendEmailAsync(message.To, message.Subject, message.Body);
    }
}
```

## 错误处理与消毒 (Sanitization)

- On SMTP failure: logged with error, worker continues processing next email
- After failure: 5-second delay before next dequeue (prevents tight error loops)
- ResendEmail endpoint allows re-queuing failed emails
- CancelEmail soft-deletes pending emails before they're processed

## 



- Removes <script> tags
- Removes javascript: URLs in href attributes
- Strips event handlers (onclick, onerror, etc.)

---

## See Also

- [通知系统](../../technical-docs/03-features)
- [消息模板 (Message Templates)](../../technical-docs/03-features)



---

# Webhook 系统

事件驱动的 Webhook，具有 HMAC 密钥轮换、租户层级订阅、熔断器和投递日志。

## Webhook 架构

每个请求负载均使用 HMAC-SHA256 签名。投递失败将指数退避重试。

**Webhook Delivery Flow**

```mermaid
graph TD
    event["Domain Event"]
    whs(["WebhookService"])
    db(["Match event †’ active subscriptions"])
    sign(["HMAC-SHA256 Sign Payload"])
    send{{"HTTP POST to subscriber URL"}}
    log(["Log delivery attempt"])
    retry["Retry with exponential backoff"]
    circuit["Circuit breaker if MaxConsecutiveFailures reached"]
    event --> whs
    whs --> db
    db --> sign
    sign --> send
    send -->|"Success"| log
    send -->|"Failure"| retry
    retry -->|"Max retries exceeded"| circuit
```

## WebhookSubscription 实体

<!-- WebhookSubscription Entity -->
<!-- highlight lines: 10, 11, 16, 17, 20, 21 -->
```csharp
public class WebhookSubscription : AuditableEntity<Guid>
{
    [Required] [MaxLength(500)]
    public string Url { get; set; } = null!;            // Delivery URL

    [Required] [MaxLength(100)]
    public string Secret { get; set; } = null!;          // HMAC signing key

    [MaxLength(100)]
    public string? PreviousSecret { get; set; }          // Old key during rotation
    public DateTime? PreviousSecretExpiresAt { get; set; }  // 24h grace

    public bool IsActive { get; set; } = true;           // Circuit breaker toggle

    public string EventsJson { get; set; } = "[]";       // Subscribed events

    public bool IncludeChildren { get; set; } = false;   // Tenant hierarchy events
    public bool PlatformEventsOnly { get; set; } = false; // System-scoped events only

    public int MaxRetries { get; set; } = 5;
    public int MaxConsecutiveFailures { get; set; } = 10; // Auto-disable threshold
    public int ConsecutiveFailures { get; set; } = 0;    // Current failure count

    public Guid TenantId { get; set; }
    public virtual Tenant Tenant { get; set; } = null!;
}
```

## HMAC 签名

接收方可比对 X-Webhook-Signature 头部以验证负载真伪。

<!-- HMAC Signing & Verification -->
<!-- highlight lines: 8, 9, 10 -->
```csharp
// Server-side: Sign payload
using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(subscription.Secret));
var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
var signature = Convert.ToBase64String(hash);

// HTTP Headers sent:
// X-Webhook-Signature: {signature}
// X-Webhook-Signature-Old: {signatureWithOldSecret} During rotation
// X-Webhook-Event: {eventType}
// X-Webhook-Delivery-Id: {deliveryId}

// Receiver: Verify signature
var computedSignature = Convert.ToBase64String(
    new HMACSHA256(Encoding.UTF8.GetBytes(mySecret))
        .ComputeHash(Encoding.UTF8.GetBytes(requestBody))
);
bool isValid = computedSignature == request.Headers["X-Webhook-Signature"];
```

## 密钥轮换 (24 小时宽限期)

生成新密钥时，旧密钥在 24 小时内依然有效，防止迁移期间漏掉消息。

**Secret Rotation with 24h Grace Period**

```mermaid
graph LR
    rotate(["POST /webhooks/{id}/rotate-secret"])
    new(["New Secret generated"])
    old{{"Old Secret †’ PreviousSecret"}}
    grace(["PreviousSecretExpiresAt = Now + 24h"])
    dual["Dual-sign payloads (24h)"]
    expire["PreviousSecret = null"]
    rotate --> new
    rotate --> old
    old --> grace
    grace --> dual
    dual -->|"After 24h"| expire
```

## 租户层级订阅

父级公司可开启此选项以监控其所有下属分支机构的事件。

| IncludeChildren | PlatformEventsOnly | Events Received | Use Case |
| --- | --- | --- | --- |
| false (default) | false | Only events from own tenant | Single-site integration |
| true | false | Events from own tenant + all descendants | Parent company monitoring all branches |
| false/true | true | Only system-wide platform events (TenantId=null) | System administrators listening to global configuration changes |

## 熔断器 (自动禁用)

连续失败达到阈值时，自动将订阅状态设为禁用以保护系统性能。

**Circuit Breaker Flow**

```mermaid
graph TD
    fail{{"Delivery fails"}}
    inc["ConsecutiveFailures++"]
    check(["ConsecutiveFailures >= MaxConsecutiveFailures?"])
    no(["Schedule retry"])
    yes["IsActive = false (auto-disabled)"]
    audit{{"AuditLog: WebhookCircuitBroken"}}
    fail --> inc
    inc --> check
    check -->|"No"| no
    check -->|"Yes"| yes
    yes --> audit
```

## 重试策略

失败的 Webhook 投递采用指数退避 (Exponential backoff) 进行重试。

| Attempt | Delay | Cumulative Wait |
| --- | --- | --- |
| 1st retry | 30 seconds | 30s |
| 2nd retry | 1 minute | 1m 30s |
| 3rd retry | 5 minutes | 6m 30s |
| 4th retry | 30 minutes | 36m 30s |
| 5th retry (final) | 2 hours | 2h 36m 30s |

## 投递日志

记录每次投递的 HTTP 状态码、响应体、持续时间和尝试次数。

<!-- WebhookDeliveryLog Entity -->
<!-- highlight lines: 5, 6, 9 -->
```csharp
public class WebhookDeliveryLog : AuditableEntity<Guid>
{
    public Guid SubscriptionId { get; set; }
    public string EventType { get; set; } = null!;
    public Guid? EventTenantId { get; set; }     // The tenant context of the event
    public int? StatusCode { get; set; }         // null = connection failed
    public string? ResponseBody { get; set; }    // First 1000 chars
    public string? ErrorMessage { get; set; }
    public int AttemptNumber { get; set; }
    public long DurationMs { get; set; }
    public bool IsSuccess { get; set; }
}
```

## Webhook 事件类型

| Event | Payload | Trigger |
| --- | --- | --- |
| admin.created | Admin details + TenantId | New admin account created |
| admin.updated | Changed fields + old/new values | Admin profile modified |
| admin.deleted | AdminId + DeletedBy | Admin soft-deleted |
| tenant.created | Tenant + auto-created roles | New tenant with settings |
| tenant.updated | Changed settings/details | Tenant settings modified |
| tenant.deleted | TenantId + cascade info | Tenant soft-deleted |
| role.created | Role + initial permissions | New role created |
| role.permissions_changed | Added/Removed lists | Role permissions modified |
| audit.security_event | EventType + metadata | Guardian or security event |

## 订阅管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | [List subscriptions (tenant-scoped)] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/{id}` | [Get subscription detail] | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | [Create subscription (with IncludeChildren, PlatformEventsOnly, MaxRetries)] | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | [Update subscription URL, events, settings] | webhooks.edit | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | [Delete subscription] | webhooks.delete | -- |

## 运维与监控

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | [HMAC rotation with 24h grace period] | webhooks.edit | -- |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | [Activate/deactivate subscription] | webhooks.edit | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | [Send test ping payload] | webhooks.edit | -- |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | [Paginated delivery history with status filter] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/available-events` | [Catalog of all subscribable event types] | webhooks.view | -- |

---

## See Also

- [审计系统 (Audit System)](../../technical-docs/03-features)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)



---

# 菜单系统

支持权限过滤、租户作用域、角色可见性和拖拽重排序的动态菜单树。

## 菜单架构

菜单系统使用自引用的树状结构，经过 6 个步骤的管道过滤后才传递给前端。

**Menu Architecture**

```mermaid
graph TD
    mi(["MenuItem Entity"])
    tree(["Tree Structure (Self-ref)"])
    perm(["Permission Filtering"])
    tenant{{"Tenant Visibility"}}
    rmi["RoleMenuItem"]
    tmo["TenantMenuOverride"]
    mi -->|"ParentMenuItemId"| tree
    mi -->|"Resource field"| perm
    mi -->|"TenantScopeJson"| tenant
    rmi --> mi
    tmo --> mi
```

## MenuItem 实体

<!-- MenuItem.cs -->
```csharp
public class MenuItem : AuditableEntity<Guid>
{
    [Required] [MaxLength(100)]
    public string Slug { get; set; }           // URL-safe identifier e.g. "user-management"
    
    [Required] [MaxLength(200)]
    public string NameEn { get; set; }         // English display name
    
    [Required] [MaxLength(200)]
    public string NameAr { get; set; }         // Arabic display name (RTL)
    
    [MaxLength(500)]
    public string? Href { get; set; }          // Navigation URL e.g. "/admin/users"
    
    [MaxLength(100)]
    public string? Icon { get; set; }          // Icon identifier e.g. "Users"
    
    public int Order { get; set; }             // Sort position within parent
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK  tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins"  checks "admins.view"
    
    [MaxLength(2000)]
    public string? TenantScopeJson { get; set; } // null = all tenants, ["id1","id2"] = specific
    
    [MaxLength(100)]
    public string? FeatureFlag { get; set; }   // Optional feature flag dependency
    
    // Navigation
    public virtual MenuItem? ParentMenuItem { get; set; }
    public virtual ICollection<MenuItem> Children { get; set; } = [];
    public virtual ICollection<RoleMenuItem> RoleMenuItems { get; set; } = [];
}
```

## 菜单 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/menus` | [Get ALL menu items as admin tree (includes inactive)] | JWT | `menus.view` |
| `GET` | `/menus/my` | [Get filtered menu for current admin (based on permissions & tenant)] | JWT | -- |
| `GET` | `/menus/my/overrides` | [Get current admin's menu overrides] | JWT | -- |
| `POST` | `/menus` | [Create new menu item] | JWT | `menus.create` |
| `PUT` | `/menus/{id}` | [Update menu item] | JWT | `menus.edit` |
| `DELETE` | `/menus/{id}` | [Soft-delete menu item] | JWT | `menus.delete` |
| `PUT` | `/menus/reorder` | [Drag-drop reorder (bulk update Order + ParentMenuItemId)] | JWT | `menus.edit` |
| `PUT` | `/menus/{id}/role-visibility` | [Set which roles can see this item] | JWT | `menus.edit` |
| `POST` | `/menus/overrides` | [Save personal/tenant override] | JWT | -- |
| `DELETE` | `/menus/overrides/{id}` | [Delete override] | JWT | -- |

## 菜单过滤管道

请求 /menus/my 时，系统会顺序应用 6 个过滤器确保管理员仅看到授权的菜单。

**Menu Filtering Pipeline**

```mermaid
graph LR
    all["All MenuItems"]
    active(["Filter: IsDeleted = false"])
    tenant(["Filter: TenantScopeJson matches admin's tenant"])
    perm(["Filter: Resource  admin has {resource}.view"])
    role(["Filter: RoleMenuItem IsVisible for admin's roles"])
    override{{"Apply: TenantMenuOverride"}}
    tree(["Build: Tree structure"])
    all --> active
    active --> tenant
    tenant --> perm
    perm --> role
    role --> override
    override --> tree
```

## 覆盖系统 (Override)

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.User | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

允许用户和租户覆盖菜单的名称和可见性。用户的覆盖优先级高于租户。

## 拖拽重排序 (Drag-Drop)

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [角色与权限 (RBAC)](../../technical-docs/03-features)
- [用户管理](../../technical-docs/03-features)



---

# 回收站 (Recycle Bin)

软删除管理、级联恢复、批量操作及永久清理功能。

## 软删除工作原理

IsDeleted 设置为 true，记录在数据库中被 EF Core 全局查询过滤器隐藏。

<!-- AuditableEntity.cs -->
```csharp
public abstract class AuditableEntity<TId>
{
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }  // Admin who deleted
}
```

**Soft-Delete Lifecycle**

```mermaid
graph LR
    delete["Soft Delete"]
    hidden{{"Hidden from normal queries"}}
    rb(["Recycle Bin (IgnoreQueryFilters)"])
    restore(["IsDeleted = false (Visible again)"])
    purge["Hard delete from DB"]
    delete -->|"IsDeleted = true"| hidden
    hidden --> rb
    rb -->|"Restore"| restore
    rb -->|"Purge"| purge
```

## IgnoreQueryFilters 模式

<!-- RecycleBinRepository.cs -->
```csharp
public async Task<List<Tenant>> GetDeletedTenantsAsync(CancellationToken ct)
{
    return await _context.Tenants
        .IgnoreQueryFilters()           // Bypass soft-delete AND tenant filters
        .Where(t => t.IsDeleted)        // Only deleted ones
        .OrderByDescending(t => t.DeletedAt)
        .ToListAsync(ct);
}
```

> [!WARNING]
> 调用该方法会绕过包括租户隔离在内的所有过滤器，请务必手动添加租户约束防止越权数据泄漏。

## 级联恢复

恢复租户时，需恢复其附属的所有实体。SCRIPE 使用 ExecuteUpdateAsync 进行批量恢复操作。

<!-- RecycleBinRepository.cs -->
```csharp
public async Task CascadeRestoreTenantChildrenAsync(Guid tenantId, CancellationToken ct)
{
    // Bulk restore admins  single SQL UPDATE, no entity loading
    await _context.Admins
        .IgnoreQueryFilters()
        .Where(a => a.TenantId == tenantId && a.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(a => a.IsDeleted, false)
            .SetProperty(a => a.DeletedAt, (DateTime?)null)
            .SetProperty(a => a.DeletedBy, (string?)null), ct);

    // Bulk restore users
    await _context.Users
        .IgnoreQueryFilters()
        .Where(u => u.TenantId == tenantId && u.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(u => u.IsDeleted, false)
            .SetProperty(u => u.DeletedAt, (DateTime?)null)
            .SetProperty(u => u.DeletedBy, (string?)null), ct);

    // Same for Roles, RolePermissions, AdminRoles...
}
```

### ExecuteUpdateAsync vs 传统 EF

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> 该方法绕过了 EF Core 的更改跟踪器，因此系统会通过 Controller 记录手动的审计条目。

## 回收站端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## 清理 (Purge) vs 恢复 (Restore)

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> 清理 (Purge) 对应硬删除 (DELETE)，是不可逆的破坏性操作，主要用于 GDPR 隐私合规。

---

## See Also

- [用户管理](../../technical-docs/03-features)



---

# 用户管理

完整的管理员/用户生命周期管理、批量操作、身份模拟和保护规则。

## Admin 与 User 区分

管理员 (Admin) 登录后台管理平台，而普通用户 (User) 仅限于自助服务和客户端应用。

| Aspect | Admin | User |
| --- | --- | --- |
| Entity | Admin (extends AuditableEntity) | User (extends AuditableEntity) |
| Auth Prefix | /api/auth/admin/* | /api/auth/user/* |
| Permissions | Full RBAC, assigned roles | Limited, self-service |
| Can Manage Others | Yes (CRUD admins/users) | No |
| Tenant Scoped | Yes | Yes |
| Has Roles | Yes (many-to-many AdminRole) | No |
| Protected Flag | IsProtected on super admin | No |
| Controller | AdminsController (27 endpoints) | UsersController |

## CRUD 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins` | [Paginated list (data-scope aware)] | JWT | `admins.view` |
| `GET` | `/admins/{id}` | [Single admin detail] | JWT | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | [Admins by specific tenant] | JWT | `admins.view` |
| `GET` | `/admins/my-tenant` | [Admins in caller's tenant] | JWT | `admins.view` |
| `POST` | `/admins` | [Create with explicit TenantId] | JWT | `admins.create` |
| `POST` | `/admins/my-tenant` | [Create for caller's tenant (from JWT)] | JWT | `admins.create` |
| `PUT` | `/admins/{id}` | [Update admin] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}` | [Soft delete admin] | JWT | `admins.delete` |

## 账号状态操作

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/admins/{id}/active` | [Activate/deactivate] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | [Change own password] | JWT (Self only) | -- |
| `PUT` | `/admins/{id}/reset-password` | [Super admin resets password] | JWT | `admins.edit` |

## 角色管理端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins/{id}/roles` | [Get assigned roles] | JWT | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | [Assign single role] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | [Remove single role] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | [Nuke & Pave  replace all roles] | JWT | `admins.edit` |

## 批量操作 (Bulk)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/bulk/activate` | [Activate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | [Deactivate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete` | [Delete selected IDs] | JWT | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | [Activate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | [Deactivate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | [Delete ALL matching filter] | JWT | `admins.delete` |

## 企业级操作

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/{id}/impersonate` | [Impersonate another admin] | Super admin | -- |
| `POST` | `/admins/{id}/transfer` | [Move admin to different tenant] | Super admin | -- |
| `POST` | `/admins/{id}/transfer-protection` | [Transfer 'protected' flag] | Super admin | -- |

## 受保护管理员规则

租户的创建者（Owner）被标记为受保护的管理员，防止发生被意外删除或停用的惨剧。

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Protected Admin Rules**

```mermaid
graph TD
    pa(["Protected Admin"])
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer{{"Cannot be Transferred (unless by another protected)"}}
    sr(["Owns Protected Super Admin Role"])
    all(["Gets All Tenant Permissions"])
    pa --> del
    pa --> deact
    pa --> xfer
    pa --> sr
    sr --> all
```

## Nuke & Pave (全量替换) 模式

<!-- AdminsController.cs -->
```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction  no partial states
}
```

> [!TIP]
> 在分配角色时使用同步覆盖 (PUT /sync)，而不是逐个添加/移除，以确保数据库与 UI 复选框状态绝对一致。

---

## See Also

- [角色与权限 (RBAC)](../../technical-docs/03-features)
- [回收站 (Recycle Bin)](../../technical-docs/03-features)



---

# 文件上传系统

图片和文档的双重上传管道，支持验证、处理和基于租户的作用域存储。

## 上传架构

拆分为 ImageUploadController (图片处理、裁剪) 和 UploadsController (通用附件)。

**Upload Architecture**

```mermaid
graph TD
    img["ImageUploadController (Profile photos, logos)"]
    file["UploadsController (General files)"]
    is(["ImageService (Resize, crop, format)"])
    fs(["FileService (Validation, storage)"])
    blob(["IBlobStorage (Local / Azure / S3 / MinIO)"])
    static(["StaticFileMiddleware (Serves from storage)"])
    img --> is
    file --> fs
    is --> fs
    fs --> blob
    blob --> static
```

## 图片上传管道

<!-- ImageService.cs -->
```csharp
public class ImageService : IImageService
{
    public async Task<string> UploadAsync(IFormFile file, ImageUploadOptions options)
    {
        // 1. Validate file type (JPEG, PNG, WebP)
        ValidateImageType(file);
        
        // 2. Validate file size (max configurable, default 5MB)
        ValidateFileSize(file, options.MaxSize);
        
        // 3. Read and process image
        using var image = await Image.LoadAsync(file.OpenReadStream());
        
        // 4. Resize if needed (maintains aspect ratio)
        if (image.Width > options.MaxWidth || image.Height > options.MaxHeight)
        {
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(options.MaxWidth, options.MaxHeight),
                Mode = ResizeMode.Max
            }));
        }
        
        // 5. Save to storage via IBlobStorage
        var path = $"{options.Folder}/{Guid.NewGuid()}.webp";
        await _blobStorage.UploadAsync(path, imageStream, "image/webp");
        
        return path;
    }
}
```

## 文件验证规则

| Rule | Default | Configurable |
| --- | --- | --- |
| Image max size | 5 MB | FileSettings.MaxImageSize |
| Document max size | 25 MB | FileSettings.MaxDocumentSize |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedImageTypes |
| Allowed document types | PDF, DOCX, XLSX, CSV | FileSettings.AllowedDocumentTypes |
| Image max dimensions | 2048 × 2048 | ImageUploadOptions |

## 通用文件上传

<!-- FileService.cs -->
```csharp
public class FileService : IFileService
{
    public async Task<string> UploadAsync(IFormFile file, string folder)
    {
        // 1. Validate extension against whitelist
        var ext = Path.GetExtension(file.FileName).ToLower();
        if (!_settings.AllowedExtensions.Contains(ext))
            throw new ValidationException($"File type {ext} not allowed");

        // 2. Generate safe filename (GUID prevents collisions / path traversal)
        var safeFileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(folder, safeFileName);

        // 3. Delegate to blob storage
        await _blobStorage.UploadAsync(path, file.OpenReadStream(), file.ContentType);
        
        return path;
    }
}
```

## 静态文件服务

<!-- Program.cs -->
```csharp
// Static file middleware for uploaded files
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(settings.StoragePath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    DefaultContentType = "application/octet-stream"
});
```

上传的文件通过 ASP.NET Core 的静态文件中间件提供服务。未知文件类型会返回 application/octet-stream 防止被恶意执行。

## 租户作用域存储

<!-- Storage Directory Structure -->
```text
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```

---

## See Also

- [下载与导出系统](../../technical-docs/03-features)



---

# 下载与导出系统

认证下载与基于会话的下载，支持 Range 断点续传、ETag 缓存及目录穿越防御。

## 下载架构

支持两种模式：需要 JWT 的认证下载，和生成临时无认证 URL 的会话下载。

**Download Architecture**

```mermaid
graph TD
    auth["GET /api/downloads/{filePath} (JWT Required)"]
    session-create["POST /api/downloads/session (Returns sessionId)"]
    session-get{{"GET /api/downloads/session/{sessionId} (No Auth)"}}
    ds(["DownloadService"])
    cache(["Cache: ETag check  304"])
    range(["Range: partial  206"])
    stream(["FileStream: 64KB buffer  200"])
    auth --> ds
    session-create --> session-get
    session-get --> ds
    ds --> cache
    ds --> range
    ds --> stream
```

## 下载端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## 可恢复下载 (Range Headers)

客户端可请求文件的特定字节范围，服务器返回 206 Partial Content。

<!-- DownloadService.cs -->
```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500"  last 500 bytes
    if (!start.HasValue && end.HasValue)
    {
        start = fileSize - end.Value;
        end = fileSize - 1;
    }

    return (start, end);
}
```

<!-- Response with Range -->
```http
HTTP/1.1 206 Partial Content
Content-Range: bytes 1024-2048/10240
Accept-Ranges: bytes
```

## ETag 缓存

<!-- DownloadService.cs -->
```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = $"{fileInfo.FullName}|{fileInfo.Length}|{fileInfo.LastWriteTimeUtc:O}";
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

通过比对 ETag 避免重复传输相同的文件，节省带宽资源 (返回 304 Not Modified)。

## 基于会话 (Session) 的下载

为需要分享的外部人员生成具有过期时间的临时下载链接。

<!-- DownloadService.cs -->
```csharp
public async Task<string> CreateDownloadSessionAsync(string filePath, TimeSpan? expiration, ...)
{
    var sessionId = Guid.NewGuid().ToString("N"); // 32-char hex string
    var exp = expiration ?? TimeSpan.FromHours(1);

    await _cacheService.SetAsync(
        $"download:session:{sessionId}",
        new DownloadSession(filePath, DateTime.UtcNow.Add(exp)),
        exp);

    return sessionId;
}
```

> [!WARNING]
> 下载会话一旦过期将返回 404，无法延期，只能创建新会话。

## 目录穿越防御

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

过滤 '..' 序列，验证解析路径是否被限制在规定的存储目录范围内。

## 文件流配置 (FileStream)

<!-- DownloadService.cs -->
```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4Ã default)
    useAsync: true         // Async I/O for non-blocking reads
);
```

---

## See Also

- [文件上传系统](../../technical-docs/03-features)



---

# 消息模板 (Message Templates)

基于 Scriban 引擎的双语消息模板，支持预览、内置模板及占位符。

## 模板架构

为电子邮件、通知和 Webhook 的内容管理提供集中控制。使用 Scriban (类似于 Liquid) 支持变量替换和循环。

**Template Architecture**

```mermaid
graph TD
    ctrl["MessageTemplatesController"]
    crud(["CRUD Operations"])
    preview(["Preview Rendering"])
    itr(["ITemplateRenderer"])
    scriban(["Scriban Engine (Liquid-like)"])
    email{{"EmailService"}}
    notif{{"NotificationService"}}
    webhook{{"WebhookService"}}
    ctrl --> crud
    ctrl --> preview
    preview --> itr
    itr --> scriban
    email --> itr
    notif --> itr
    webhook --> itr
```

## Scriban 语法

<!-- Scriban Template Syntax -->
```html
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
 ï¸ You are the super admin for {{ tenant.name }}.
{{ end }}

<!-- Loops -->
{{ for role in admin.roles }}
  - {{ role.name }}
{{ end }}

<!-- Filters (pipes) -->
Created: {{ created_at | date.to_string "%B %d, %Y" }}
Amount: {{ amount | math.format "0.00" }}
```

## 系统内置模板

| Template Key | Trigger | Variables |
| --- | --- | --- |
| welcome_admin | Admin creation | admin.name, admin.email, tenant.name, login_url |
| password_reset | Forgot password | admin.name, reset_url, expiry_minutes |
| otp_code | Two-factor auth | admin.name, otp_code, expiry_minutes |
| admin_blocked | Account blocked | admin.name, reason, support_email |
| admin_unblocked | Account unblocked | admin.name, login_url |
| email_verification | Email verification | admin.name, verification_url, expiry_hours |

## MessageTemplate 实体

<!-- MessageTemplate.cs -->
```csharp
public class MessageTemplate : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Key { get; set; }           // Unique identifier e.g. "welcome_admin"
    
    [Required] [MaxLength(200)]
    public string SubjectEn { get; set; }     // English subject line
    
    [Required] [MaxLength(200)]
    public string SubjectAr { get; set; }     // Arabic subject line
    
    [Required]
    public string BodyEn { get; set; }        // English HTML body (Scriban)
    
    [Required]
    public string BodyAr { get; set; }        // Arabic HTML body (Scriban)
    
    public bool IsSystem { get; set; }        // System templates can't be deleted
    
    [MaxLength(2000)]
    public string? PlaceholderSchema { get; set; } // JSON schema of available variables
}
```

## 模板渲染器

<!-- TemplateRenderer.cs -->
```csharp
public class TemplateRenderer : ITemplateRenderer
{
    public async Task<string> RenderAsync(string template, object data)
    {
        // Parse Scriban template
        var parsed = Template.Parse(template);
        if (parsed.HasErrors)
            throw new TemplateException(string.Join(", ", parsed.Messages));

        // Create script object from data
        var scriptObject = new ScriptObject();
        scriptObject.Import(data);

        var context = new TemplateContext();
        context.PushGlobal(scriptObject);

        return await parsed.RenderAsync(context);
    }
}
```

## 模板 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/message-templates` | [List all templates] | JWT | `templates.view` |
| `GET` | `/message-templates/{id}` | [Get template detail] | JWT | `templates.view` |
| `POST` | `/message-templates` | [Create custom template] | JWT | `templates.create` |
| `PUT` | `/message-templates/{id}` | [Update template] | JWT | `templates.edit` |
| `DELETE` | `/message-templates/{id}` | [Delete (non-system only)] | JWT | `templates.delete` |
| `POST` | `/message-templates/{id}/preview` | [Render with sample data] | JWT | `templates.view` |

## 预览功能

允许管理员在正式发送前通过注入模拟数据预览邮件或通知的排版效果。

<!-- Preview Request -->
```json
// POST /message-templates/{id}/preview
{
  "data": {
    "admin": { "name": "John Doe", "email": "john@example.com" },
    "tenant": { "name": "ACME Corp" },
    "otp_code": "123456"
  }
}

// Response: rendered HTML body
```

---

## See Also

- [邮件系统](../../technical-docs/03-features)
- [通知系统](../../technical-docs/03-features)



---

# SSO 与 OAuth 服务器 (Keycloak 的企业级替代方案)

企业级身份验证服务器，能够完全取代 Keycloak、Okta 和 Auth0。具备原生 OIDC 身份提供商 (IdP)、OAuth 应用程序注册、强制 PKCE 和完全隔离的租户联邦功能。

SCRIPE 不仅仅是一个应用程序系统，它是一个基于 OpenIddict 构建的“企业身份与访问管理 (IAM) 服务器”。其运作方式等同于 Keycloak —— 既可作为 OIDC 的依赖方 (Client)，也可作为主动式的 OAuth2/OIDC 授权服务器。租户可以向外部 (如 Azure AD/Google) 验证，也可以允许第三方系统向 SCRIPE 内部验证。

## 企业级 IAM 功能

### Fingerprint 联邦身份提供商 (IdP)

将外部 OIDC/OAuth2 身份提供商立即绑定到特定租户。针对 Azure AD、Google、Okta、Auth0、AWS Cognito 或任何兼容 OIDC 的系统实现零代码集成。

### KeyRound SCRIPE 作为服务器 (OAuth Apps)

取代 Keycloak。将第三方业务系统直接注册到 SCRIPE。生成客户端 ID 与密钥，控制访问权限范围，颁发由 SCRIPE 身份存储支持的企业级 JWT。

### Shield 严格的 PKCE 与安全性

彻底消除隐式流 (Implicit Flow)。无论是内部还是外部，所有验证均严格通过授权码流上的安全交换秘钥原像 (PKCE) 强制执行，防止机密泄露到浏览器。

### Building2 多租户 IAM 隔离

每个租户都是其自身隔离的 IAM 领域 (Realm)。租户自主管理其外部 SSO 身份提供商，并向自己的 OAuth 应用程序颁发凭据，完全不影响全局根系统架构。

## IAM 配置指南

将 SCRIPE 配置为您的主要验证网关：

### Step 1: 1. 绑定外部身份提供商

导航到 /settings/identity-providers。输入从 Azure AD 或 Google 获取的 Discovery/Authority URL、客户端 ID 和密钥。SCRIPE 会自动协商 OIDC 配置和元数据。

### Step 2: 2. 自动声明映射

配置请求的作用域 (openid, profile, email)。SCRIPE 自动将外部 JWT 声明映射到内部的管理员 / 用户配置文件，无需手动数据输入。

### Step 3: 3. 实施 IAM 策略

决定身份提供商仅适用于后台管理员还是前台用户。外部身份的类型被严格控制，可从物理层面防止普通外部用户越权获得后台管理员会话。

### Step 4: 4. 注册第三方应用程序

导航到 /settings/oauth-apps，使 SCRIPE 充当外部软件 (如移动 APP 或独立 CRM) 的 SSO 提供商。支持公共 (SPA) 与机密 (后端) 配置文件。

### Step 5: 5. Jwks Uri 与 Discovery

外部应用程序只需要将其验证权威来源 (Authority) 指向 `https://your-scripe-instance.com`。SCRIPE 会自动支持 `/.well-known/openid-configuration` API。

## IAM 控制中心

SCRIPE 在系统设置中提供专门的 IAM 控制中心模块，用于统一配置您的外部 OIDC 客户端聚合以及 OAuth 授权服务器。

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## OIDC 架构深度解析

当您通过 Azure AD 登录时：SCRIPE 充当客户端。它将用户重定向到 Azure 验证，并接受回调验证外部 JWT，然后【颁发其自己内部生成的 JWT】，彻底将内部授权与外部依赖解耦。

1. User navigates to /login — the login page automatically fetches available SSO providers
2. If providers exist, branded SSO buttons appear below the sign-in form with an 'or continue with' divider
3. User clicks a provider button → frontend calls POST /auth/oidc/challenge → gets authorization URL with PKCE parameters
4. PKCE state (code_verifier, state, providerId) is stored in sessionStorage — frontend redirects to the IdP
5. User authenticates at the external IdP (Azure AD, Google, etc.) and grants consent
6. IdP redirects back to /sso/callback?code=...&state=...
7. Callback page retrieves PKCE state from sessionStorage, validates state matches (CSRF protection)
8. Frontend calls POST /auth/oidc/callback with code + codeVerifier → backend exchanges code for user info
9. Backend finds the linked ExternalLogin record → returns the admin/user identity
10. Frontend completes login: stores auth tokens, loads navigation, redirects to dashboard

## 领域 (租户) 分区

SCRIPE 通过强大的租户系统对标 Keycloak 的 Realm 概念。无论是 Identity Providers 还是注册的应用都和 TenantId 严格绑定。主平台超级管理员可以通过“进入租户世界”无缝管理所有 Realm。

> [!TIP]
> 不像基础的 SaaS 产品，SCRIPE 决不会将多租户身份设置进行杂糅。如果 A 租户绑定了跨国公司的 Azure AD 节点，B 租户是完全看不见该底层架构的。

---

## See Also

- [单点登录 (SSO)](../../technical-docs/04-security)
- [身份验证 (Authentication)](../../technical-docs/03-features)



---

# 用户组 (User Groups)

基于用户组的角色与限制分配，支持租户作用域及登录时的增量叠加。

用户组提供了一种可扩展的方式，可为大量管理员批量分配角色和字段限制，无需逐一分配。

## 架构

每个 UserGroup 属于单个租户，包含三组关系：成员、角色、字段限制。实现软删除和自动租户过滤。

**User Group Hierarchy**

```mermaid
graph TD
    tenant["Tenant"]
    group["UserGroup"]
    members["Members (Admins)"]
    roles["Assigned Roles"]
    restrictions["Field Restrictions"]
    jwt["JWT Claims"]
    tenant -->|"owns"| group
    group -->|"AdminUserGroup"| members
    group -->|"UserGroupRole"| roles
    group -->|"UserGroupRestriction"| restrictions
    members -->|"inherits"| jwt
    roles -->|"merge"| jwt
    restrictions -->|"merge"| jwt
```

## 领域模型 (Domain Model)

为 Identity 领域增加了四个实体来管理多对多的成员和权限映射。

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| UserGroup | Named container for batch assignments | NameEn, NameAr, Code, TenantId, IsActive, Description |
| AdminUserGroup | Many-to-many junction (Admin ↔ Group) | AdminId, UserGroupId, JoinedAt |
| UserGroupRole | Assigns a Role to a Group | UserGroupId, RoleId |
| UserGroupRestriction | Field-level restriction per permission | UserGroupId, PermissionCode, RestrictedFieldsJson |

<!-- UserGroup.cs — Domain Entity -->
<!-- highlight lines: 1, 12, 13, 17, 18, 19, 20 -->
```csharp
public class UserGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    [Required, MaxLength(200)]
    public string NameEn { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? NameAr { get; set; }

    [Required, MaxLength(100)]
    public string Code { get; set; } = string.Empty;

    public Guid TenantId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<AdminUserGroup> Members { get; set; } = [];
    public virtual ICollection<UserGroupRole> Roles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> Restrictions { get; set; } = [];
}
```

## 登录时的权限叠加原理

登录时，系统会获取用户直接分配的角色与所有所属群组的角色，对其进行并集 (UNION) 计算。限制条件同理。

**Login → Group Resolution → JWT**

```mermaid
graph LR
    login["Admin Login"]
    direct["Direct Roles"]
    groups["Group Roles + Restrictions"]
    merge["Union/Merge"]
    cache["Cache Prime"]
    jwt["JWT Token"]
    login -->|"AdminRoles"| direct
    login -->|"AdminUserGroups"| groups
    direct --> merge
    groups --> merge
    merge -->|"Effective perms"| cache
    cache --> jwt
```

> [!NOTE]
> 用户组的权限和限制是“叠加的” (Additive)，只能增加限制或增加角色，永远无法移除直接授予的权限 (Deny Wins)。

## 成员管理

添加成员的 API 是幂等的 (Idempotent)；移除成员不会影响其直接拥有的角色。

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## 角色分配

使用 Nuke-and-pave 模式（整体替换）确保数据库始终与 UI 复选框状态同步。

## 字段限制

如果任何群组或角色来源对某个字段进行了限制，则该字段在有效负载中将被隐藏。

<!-- UserGroupRestriction Example -->
<!-- highlight lines: 3, 4, 11 -->
```json
// Group "Finance Team" restriction for "admins.view" permission
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "["salary", "bankAccount", "ssn"]"
}

// At login, these fields are merged with direct role restrictions:
// Direct:   ["salary"]
// Group 1:  ["salary", "bankAccount", "ssn"]
// Group 2:  ["nationalId"]
// Effective: ["salary", "bankAccount", "ssn", "nationalId"]  ← UNION
```

## 级联操作

删除用户组时，可以选定触发级联操作，将排他地仅属于该组的管理员一同软删除或停用。

**Cascade Delete Logic with Root Immunity**

```mermaid
graph TD
    trigger["Bulk Delete (Cascade = true)"]
    soft_del_group{{"Soft Delete Selected UserGroups"}}
    find_admins(["Retrieve Assigned Admins"])
    is_protected(["Check: IsProtected Admin?"])
    immune(["Skip (Root Admin Immune)"])
    soft_del_admin["Soft Delete Admin"]
    trigger --> soft_del_group
    soft_del_group --> find_admins
    find_admins --> is_protected
    is_protected -->|"Yes (System Root)"| immune
    is_protected -->|"No (Cascades)"| soft_del_admin
```

> [!NOTE]
> 级联操作会自动跳过被保护的管理员 (如租户创建者)，防止意外删除企业的超级账户。

## API 端点 (12个)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | [Paginated list (SuperAdmin: all tenants)] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | [Groups for current user's tenant] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | [Full detail with members, roles, restrictions] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | [Groups for a specific tenant] | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | [Create group (specify tenant)] | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | [Create group for JWT tenant] | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | [Update group metadata] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | [Soft-delete group] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/bulk/activate` | [Bulk activate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | [Bulk deactivate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | [Bulk soft-delete groups (supports Cascade Admins)] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/{id}/members` | [Add members (idempotent)] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | [Remove member] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/roles` | [Set roles (nuke-and-pave)] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | [Set restrictions (nuke-and-pave)] | user_groups.update | -- |

## 前端模块

详情页分为 3 个标签页独立管理成员、角色和权限限制。

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> 操作受限，超级管理员可以跨租户查看组，租户管理员仅限本地。

---

## See Also

- [角色与权限 (RBAC)](../../technical-docs/03-features)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)
- [用户管理](../../technical-docs/03-features)



---

# 登录页定制工作室

可视化登录页面自定义，支持22种布局、设计令牌、叠加/模糊控制、明暗主题、WCAG AA 无障碍套件以及沙盒化实时预览 — 完全零代码。

SCRIPE 登录定制工作室是一个强大的可视化编辑器，允许租户管理员在不编写任何代码的情况下完全自定义登录页面体验。工作室提供分屏界面，左侧为配置面板，右侧为沙盒化 iframe 预览，可在进行更改时提供实时视觉反馈。工作室包含 8 个配置选项卡：外观、颜色、排版、背景、叠加、品牌面板、无障碍和高级选项。所有修改基于草稿，需要明确发布才能上线。

## 工作室概览

定制工作室采用分屏架构：左侧面板包含 8 个选项卡式配置区域（外观、颜色、排版、背景、叠加、品牌面板、无障碍、高级选项），右侧面板提供沙盒化 iframe，通过 postMessage 进行实时 CSS 变量注入来渲染登录页面。设备切换按钮允许在桌面、平板和移动断点上预览。

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> 所有工作室更改都在草稿模式下运行。在您明确点击发布之前，线上登录页面永远不会受到影响。您可以安全地尝试任何设置组合。

## 22种登录布局

SCRIPE 配备22种生产就绪的登录布局，分为四个层级：T1 分屏布局（6种）在登录表单旁边提供专用品牌面板，T2 全页布局（8种）利用整个视口创建沉浸式登录体验，T3 居中布局（4种）提供紧凑的卡片式设计，T4 特殊布局（4种）提供电影级和艺术化处理。每种布局都支持独立的背景、叠加和无障碍控制。

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> 分屏布局渲染 LoginBranding 组件，在品牌面板上具有独立的叠加/模糊控制。全页布局将背景和叠加应用于整个包装容器。居中和特殊布局各有自己的渲染策略。切换布局时保留所有配置 —— 仅渲染结构发生变化。

## 设计令牌管道

自定义系统基于全面的设计令牌管道构建。存储为 JSON 的租户设置被转换为语义设计令牌，然后作为 CSS 自定义属性发出并注入到实时 DOM 中。这种架构确保了所有 22 种布局的一致性和类型安全的样式设置，包括 23+ 条无障碍特定的 CSS 规则。

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## 背景与叠加控制

背景和叠加控制根据所选布局类型进行适配。全页布局将背景和叠加应用于包装容器，而分屏布局将背景限制在品牌面板内，并具有独立的表单区域叠加。叠加控制包括颜色、不透明度（0–100%）和模糊度（0–20px）。

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> 对于分屏布局，叠加分别限定在表单区域和品牌面板上。值为0的 CSS 变量（如不透明度）可正确发出 —— 系统使用 != null 检查而非真值检查，以防止丢弃有效的零值。

## 明暗主题架构

登录定制器支持明暗模式的独立配置。启用暗模式时，会为暗色面板发出单独的 CSS 变量集 (--login-dark-*)，控制表单背景、文本颜色、输入样式和叠加。外观面板中的暗模式切换允许完全控制暗主题而不影响亮色配置。

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## 品牌面板

品牌面板（在分屏布局中可见）为登录页面的品牌侧提供专用控制。支持自定义标志、公司名称、标题文本、副标题以及独立的背景/叠加控制。品牌面板叠加使用自己的 CSS 变量集 (--login-panel-overlay-*) 进行与表单区域分离的精细控制。

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## 草稿 / 发布 / 回滚

工作室实现了安全的 草稿 → 预览 → 发布 工作流程，使用乐观并发控制。所有更改保存为草稿 (DraftBrandingJson)，直到管理员明确发布。发布会递增 SettingsVersion 计数器 —— 其他管理员的并发发布将被拒绝（409 冲突）。任何已发布的版本都可以从审计日志快照中回滚。

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> 乐观并发控制可防止同时编辑造成的数据丢失。如果其他管理员在您编辑时发布，您的发布将被拒绝（409），您需要刷新并合并更改。

## 安全模式

安全模式是一种紧急回退机制，绕过所有租户品牌自定义并恢复登录页面的平台默认值。当 TenantSettings 中的 IsSafeMode 设为 true 时，无论任何自定义配置，登录页面都会以 SCRIPE 默认主题渲染。这确保了即使品牌配置损坏也能保证正常的登录体验。

## 访问控制

登录自定义遵循 SCRIPE 基于角色的访问控制模型。打开定制工作室需要 branding.manage 权限。拥有相应权限的系统管理员和租户管理员可以编辑和发布。普通管理员只能切换个人偏好设置（如明暗模式）。安全模式的激活仅限系统管理员。

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## 模块架构

登录定制器遵循 SCRIPE 标准的模块化清洁架构，包含领域层、数据层和展示层。展示层包含 StylePanel 组件（配置 UI）、LoginPreviewShell（iframe 管理）、AccessibilityPanel（WCAG 设置和配置文件）以及 useLoginBrandingTokens hook（令牌到 CSS 管道）。组件被提取到模块级别以防止 React 重新渲染导致的焦点丢失问题。

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> BgControls 和 PresetDots 组件被故意定义在模块级别（而非内联），以防止 React 在重新渲染期间卸载/重新挂载输入字段，否则会在每次按键时导致焦点丢失。

---

## See Also

- [多租户 (Multi-Tenancy)](../../technical-docs/03-features)
- [身份验证 (Authentication)](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Theme Marketplace

40 premium branding packages, 7 categories, 5 pricing tiers, per-page overrides, copy-on-apply snapshot semantics, and a full clean-architecture data layer — all seeded and ready to browse.

The Theme Marketplace is SCRIPE's curated catalog of 40 production-ready branding packages. Each theme is a comprehensive visual identity — not just a color swap — containing 50+ design tokens spanning colors, typography, spacing, overlay, dark mode, branding panel, and per-page overrides for Login, Forgot Password, and Reset Password pages. Themes are stored as structured JSON in the LoginTheme entity, browsable via a full-page gallery with rich filtering, and applied to tenant settings with copy-on-apply snapshot semantics that permanently isolate applied configurations from future marketplace updates.

## Marketplace Architecture

The Theme Marketplace follows a pipeline architecture: backend seeder populates the LoginTheme table with 40 records → API exposes paginated list, detail, and apply endpoints → frontend gallery renders themes with advanced filtering → apply action snapshots the ThemeDataJson into tenant's DraftBrandingJson → publish propagates to LiveBrandingJson. Each layer is fully decoupled.

### Data Flow Pipeline

1. LoginThemeSeeder.cs seeds 40 themes at application startup (upsert-safe). 2. ThemesController exposes GET /themes (list), GET /themes/{id} (detail), POST /themes/{id}/apply (apply). 3. Frontend ThemeMarketplaceService calls the API via IApiService. 4. ThemeMarketplaceMapper converts DTOs to domain entities. 5. ThemeMarketplaceRepository orchestrates services + mappers. 6. useThemeMarketplace hook provides ViewModel state. 7. ThemeGalleryView renders the marketplace UI.

**Theme Marketplace Pipeline**

```mermaid
graph LR
    seeder["LoginThemeSeeder (40 themes)"]
    db(["LoginTheme Table (ThemeDataJson)"])
    api{{"Themes API (list/detail/apply)"}}
    gallery(["ThemeGalleryView (browse + filter)"])
    draft["DraftBrandingJson (copy-on-apply)"]
    seeder --> db
    db --> api
    api --> gallery
    gallery -->|"Apply"| draft
```

### Clean Architecture Layers

The marketplace follows SCRIPE's standard 3-layer module structure: Domain layer (ThemeDetail entity, IThemeMarketplaceRepository, IThemeMarketplaceService interfaces), Data layer (ThemeMarketplaceService, ThemeMarketplaceRepository, ThemeMarketplaceMapper, ThemeMarketplaceTypes models), and Presentation layer (ThemeGalleryView, ThemeManagementView, ThemeDetailModal, ThemeCard, useThemeMarketplace hook).

<!-- Theme Marketplace Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── domain/
│   │   ├── entities/ThemeDetail.ts         # Rich domain entity
│   │   └── interfaces/
│   │       ├── IThemeMarketplaceService.ts  # HTTP service contract
│   │       └── IThemeMarketplaceRepository.ts
│   ├── data/
│   │   ├── models/ThemeMarketplaceTypes.ts  # Raw DTOs
│   │   ├── services/ThemeMarketplaceService.ts
│   │   ├── repositories/ThemeMarketplaceRepository.ts
│   │   └── mappers/ThemeMarketplaceMapper.ts
│   └── presentation/
│       ├── views/
│       │   ├── ThemeGalleryView.tsx       # 26KB — Full-page marketplace
│       │   └── ThemeManagementView.tsx    # 12KB — Admin CRUD
│       ├── components/
│       │   ├── ThemeDetailModal.tsx       # 28KB — Detail + preview
│       │   └── ThemeCard.tsx             # Gallery card
│       └── hooks/
│           └── useThemeMarketplace.ts    # ViewModel hook
```

## LoginTheme Entity

Each marketplace theme is stored as a LoginTheme entity in the Identity module's database. The entity extends AuditableEntity, providing soft-delete, audit trail, and optimistic concurrency. The core data is stored in ThemeDataJson — a JSON column containing the full design specification.

### Entity Fields

| Field | Type | Description |
| --- | --- | --- |
| Name | string (unique) | Human-readable theme name (e.g., 'Midnight Aurora') |
| Category | enum | corporate, creative, dark, elegant, luxury, minimal, nature |
| Description | string | Marketing-quality description of the visual identity |
| ThumbnailUrl | string? | Preview image URL for gallery cards |
| PreviewUrl | string? | Full-size preview for the detail modal |
| ThemeDataJson | JSON | Complete design specification (50+ tokens) |
| Tier | enum | Free, Starter, Professional, Enterprise, StandaloneAddon |
| IsSystemTheme | bool | System themes are seeded and cannot be deleted |
| IsActive | bool | Inactive themes hidden from gallery |
| Tags | string? | Comma-separated search tags |
| Version | string | Semantic version (e.g., '1.0.0') |
| Author | string | Creator identifier |
| LikesCount | int | Engagement: how many tenants favorited |
| AppliedCount | int | Usage: how many tenants applied |

## ThemeDataJson Schema (50+ Design Tokens)

The ThemeDataJson column stores a comprehensive JSON object containing every visual parameter needed to fully render a branded login page. The schema is versioned and contains 7 major sections: layout, colors, dark mode colors, typography, spacing, overlay, and branding panel. Each token maps directly to a CSS custom property via the useLoginBrandingTokens pipeline.

### Layout Configuration

Controls the page structure: selectedLayout (one of 22 layout identifiers), loginPosition (left/center/right), formWidth, formMaxWidth, containerPadding, and formAlignment. Layout selection determines which rendering strategy the LoginPage component uses.

### Color System (16 Tokens)

The colors section defines the complete light-mode palette: primaryColor (brand accent), secondaryColor (complementary), backgroundColor (page background), formBackground (form card), textColor (primary text), secondaryTextColor (muted text), inputBackground (form input fields), inputBorderColor, inputTextColor, buttonColor (primary CTA), buttonTextColor, buttonHoverColor, linkColor, linkHoverColor, borderColor (general borders), and accentColor (highlights/badges).

### Dark Mode Color System (10 Tokens)

Independent dark-mode palette: darkEnabled (boolean toggle), darkFormBackground, darkTextColor, darkInputBackground, darkInputBorderColor, darkInputTextColor, darkButtonColor, darkButtonTextColor, darkSecondaryTextColor, and darkBorderColor. These tokens are emitted as --login-dark-* CSS variables and activated via the [data-theme='dark'] selector.

### Typography Configuration (8 Tokens)

Controls all text rendering: fontFamily (Google Fonts name, e.g., 'Playfair Display'), headingFontFamily (optional separate heading font), fontSize (base size in px), headingSize, labelSize, inputFontSize, fontWeight (normal/medium/semibold/bold), and letterSpacing. Fonts are loaded dynamically via the Google Fonts CDN.

### Spacing & Dimensions (6 Tokens)

Controls layout geometry: borderRadius (global border-radius in px), inputBorderRadius, buttonBorderRadius, inputHeight (in px), buttonHeight, and gap (spacing between form elements). These values are emitted as CSS custom properties and applied uniformly across all 22 layouts.

### Overlay & Effects (8 Tokens)

Controls visual effects layered on backgrounds: overlayColor (RGBA), overlayOpacity (0–100%), overlayBlur (0–20px in Gaussian blur), backgroundType ('color', 'gradient', 'image'), backgroundValue (CSS gradient string or image URL), backgroundSize, backgroundPosition, and backgroundRepeat. Overlay settings can be scoped to the form section or branding panel independently.

### Branding Panel Configuration (12 Tokens)

Controls the branding side of split layouts: panelLogo (URL), panelHeadline (heading text), panelSubtitle (subheading text), panelHeadlineColor, panelSubtitleColor, panelBackgroundType, panelBackgroundValue, panelOverlayColor, panelOverlayOpacity, panelOverlayBlur, panelLogoSize (small/medium/large), and panelAlignment (left/center/right). These tokens are only rendered in T1 Split layouts.

| Section | Token Count | CSS Prefix | Controlled By |
| --- | --- | --- | --- |
| Layout | 6 | --login-layout-* | Layout selector tab |
| Colors (Light) | 16 | --login-* | Color picker tab |
| Colors (Dark) | 10 | --login-dark-* | Dark mode panel |
| Typography | 8 | --login-font-* | Typography tab |
| Spacing | 6 | --login-spacing-* | Spacing controls |
| Overlay | 8 | --login-overlay-* | Overlay panel |
| Branding Panel | 12 | --login-panel-* | Branding settings |

## Per-Page Branding Architecture

Each theme can define independent visual overrides for three authentication pages: Login, Forgot Password, and Reset Password. The 'pages' block in ThemeDataJson contains page-specific layout, headline, subtitle, overlay, and background settings that are merged on top of the global design when that page is active. This enables a single theme to present different messaging and visual treatments for different auth flows.

### Pages Block Structure

The 'pages' object in ThemeDataJson contains three optional keys: 'login', 'forgotPassword', and 'resetPassword'. Each key maps to a page override object with fields: selectedLayout, panelHeadline, panelSubtitle, overlayColor, overlayOpacity, backgroundType, backgroundValue, and any other token that should differ from the global configuration.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  // ... 50+ global tokens ...
  "pages": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

### Merge Strategy

When a tenant previews a theme's Forgot Password page, the frontend merges the global design tokens with the forgotPassword override using spread semantics: { ...globalTokens, ...pages.forgotPassword }. This means any token not specified in the page override inherits from the global design — only the explicitly overridden values change. The merge happens in the previewTheme() function in useStudioViewModel.ts.

> [!NOTE]
> Each auth page can have its own layout, headline, subtitle, and overlay without affecting the other pages. The Login page might use a full-image corporate layout while Forgot Password uses a clean centered card — all within the same theme.

## 40-Theme Catalog Overview

SCRIPE ships with 40 meticulously designed branding packages. Each theme is a unique visual identity crafted for a specific market segment or brand aesthetic. Themes span 7 categories, use 30+ different Google Fonts, cover all 22 layouts, and include per-page branding overrides for Login, Forgot Password, and Reset Password.

### Design Diversity Matrix

The 40-theme catalog achieves maximum diversity across multiple axes: each theme uses a unique Google Font pairing, no two themes share the same color palette, all 7 categories are represented, and the layout distribution covers T1 Split (16), T2 Full-Page (12), T3 Centered (6), and T4 Special (6). This ensures every tenant can find a theme that matches their brand identity.

| Layout Family | Theme Count | Percentage |
| --- | --- | --- |
| T1 Split (split-right, split-left, magazine, etc.) | 16 | 40% |
| T2 Full-Page (branded-full, overlay, immersive) | 12 | 30% |
| T3 Centered (centered, floating-card) | 6 | 15% |
| T4 Special (glass-morphism, corner-card) | 6 | 15% |

## 5-Tier Pricing Model

Themes are organized into 5 pricing tiers that align with SCRIPE's edition system. Each tier provides increasing design sophistication and customization depth. Tier enforcement is handled by the theme marketplace frontend — themes from higher tiers display an 'Upgrade Required' badge and disable the Apply button for tenants on lower editions.

| Tier | Themes | Font Complexity | Design Level |
| --- | --- | --- | --- |
| Free | 8 | Standard (Inter, Poppins) | Clean, professional |
| Starter | 8 | Premium (Outfit, Nunito Sans) | Rich palettes, gradients |
| Professional | 10 | Editorial (DM Serif, Sora) | Glass-morphism, multi-tone |
| Enterprise | 8 | Luxury (Cormorant, Italiana) | Cinematic, exclusive dark |
| Standalone Add-on | 6 | Display (Cinzel Decorative) | Botanical, Art Deco, Brutalist |

## 7 Theme Categories

Every theme belongs to exactly one category. Categories enable intuitive gallery browsing and filtering. The distribution ensures broad coverage: Corporate (8), Creative (6), Dark (6), Minimal (5), Elegant (5), Luxury (5), Nature (5).

| Category | Count | Target Market | Design DNA |
| --- | --- | --- | --- |
| Corporate | 8 | Finance, consulting, law | Serif/sans-serif pairs, navy/gray, subtle gradients |
| Creative | 6 | Agencies, startups, tech | Vibrant colors, Poppins/Quicksand, animated gradients |
| Dark | 6 | Dev tools, media, gaming | Deep backgrounds, cyan/amber accents, glass effects |
| Minimal | 5 | Productivity, SaaS | Monochromatic, whitespace, thin borders |
| Elegant | 5 | Beauty, fashion, hospitality | Rose gold, Playfair Display, delicate overlays |
| Luxury | 5 | High-end, private banking | Black/gold, Italiana, full-bleed imagery |
| Nature | 5 | Sustainability, wellness | Forest greens, terracotta, rounded shapes |

## Frontend Component Inventory

The Theme Marketplace frontend consists of 8 purpose-built components spanning 3 pages and 1 modal. Each component follows SCRIPE's presentation-layer patterns using domain entities (never DTOs) and consuming data exclusively through the DI container.

| Component | Size | Purpose |
| --- | --- | --- |
| ThemeGalleryView | 26KB | Full-page marketplace — hero, filters, grid/list, pagination |
| ThemeManagementView | 12KB | Admin CRUD — DataTable with bulk operations |
| ThemeDetailModal | 28KB | Detail preview — feature matrix, apply, like/favorite |
| ThemeCard | ~5KB | Gallery card — palette strip, font preview, engagement |
| ThemeMarketplacePanel | ~4KB | Inline studio panel with quick-apply |

## Theme Application Flow

Applying a marketplace theme follows a 5-step pipeline: 1. User clicks Apply on a theme. 2. Frontend reads the theme's ThemeDataJson. 3. previewTheme() in useStudioViewModel merges the design tokens (including per-page overrides) into the current StudioDraft. 4. The merged draft is saved to the tenant's DraftBrandingJson via PUT /tenants/{id}/settings. 5. Admin publishes the draft to make it live.

### Copy-on-Apply Snapshot Semantics

When a theme is applied, the ThemeDataJson is COPIED into the tenant's DraftBrandingJson — not linked. This means the tenant's branding is permanently isolated from future marketplace updates. If the theme is updated in v2.0, existing tenants who applied v1.0 retain their v1.0 snapshot. This prevents unexpected visual changes to production login pages.

> [!WARNING]
> Copy-on-apply is a deliberate architectural decision. It trades storage efficiency for deployment safety — a critical requirement for enterprise tenants who negotiate specific branding contracts.

### Preview Before Apply

The previewTheme() function in useStudioViewModel.ts performs a non-destructive preview by temporarily injecting theme tokens into the draft state. The preview is displayed in the sandboxed iframe via postMessage CSS variable injection. The draft is NOT saved until the user explicitly confirms the application. Canceling the preview restores the previous draft state.

**Theme Apply Flow**

```mermaid
graph TD
    browse["Browse Gallery"]
    preview(["previewTheme() (non-destructive)"])
    confirm{{"Confirm Apply"}}
    snapshot(["Copy ThemeDataJson to DraftBrandingJson"])
    publish["Publish Draft (version++)"]
    browse --> preview
    preview --> confirm
    confirm --> snapshot
    snapshot --> publish
```

## Backend Seeding Architecture

All 40 themes are seeded at application startup by LoginThemeSeeder.cs. The seeder uses an upsert-safe strategy: it checks for existing themes by Name and only inserts new ones — existing themes are never overwritten. This ensures idempotent deployment across environments.

### Build() Helper Architecture

The seeder uses a fluent Build() helper with ThemeMeta and ThemeDesign records for clean theme definition. ThemeMeta contains name, category, tier, description, author, version, and tags. ThemeDesign contains all 50+ design tokens plus per-page overrides (PageOverrideDesign records for ForgotPassword and ResetPassword). The BuildFullThemeJson() method serializes the ThemeDesign record into the JSON format expected by the frontend.

<!-- LoginThemeSeeder.cs — Build() Helper -->
```csharp
// ThemeMeta: name, category, tier, description, author, version, tags
// ThemeDesign: 50+ tokens + PageOverrideDesign records

private static LoginTheme Build(ThemeMeta meta, ThemeDesign design)
{
    return new LoginTheme
    {
        Name = meta.Name,
        Category = meta.Category,
        Tier = meta.Tier,
        Description = meta.Description,
        Author = meta.Author,
        Version = meta.Version,
        Tags = meta.Tags,
        IsSystemTheme = true,
        IsActive = true,
        ThemeDataJson = BuildFullThemeJson(design),
    };
}
```

### Upsert-Safe Strategy

The seeder queries all existing theme names before processing. For each of the 40 themes, it checks the existing set — if the name exists, the theme is skipped. New themes are added to the DbContext in a single batch and saved with one SaveChangesAsync call. This makes the seeder safe to run repeatedly without duplicating themes or losing manual edits.

## Marketplace Governance

Theme access is controlled by a combination of edition-based tier enforcement and permission-based administrative access. The marketplace respects SCRIPE's multi-tenancy model — themes are globally visible but apply operations are scoped to the current tenant.

| Action | Required Permission | Enforcement |
| --- | --- | --- |
| Browse marketplace | branding.view | Frontend visibility |
| Apply theme | branding.manage | Backend verification |
| Manage themes (CRUD) | themes.manage | System Admin only |
| Like/favorite | branding.view | Per-admin tracking |

## Theme API Endpoints

The theme marketplace exposes endpoints through the existing TenantSettings and Themes controllers. Theme data is served as part of the branding configuration pipeline.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/v1/themes | Paginated list with category, tier, search filters |
| GET | /api/v1/themes/{id} | Full detail including ThemeDataJson + counters |
| POST | /api/v1/themes/{id}/apply | Apply to current tenant's draft settings |
| POST | /api/v1/themes/{id}/like | Toggle like/favorite for current admin |
| POST | /api/v1/themes | Create new theme (System Admin) |
| PUT | /api/v1/themes/{id} | Update theme (System Admin) |
| DELETE | /api/v1/themes/{id} | Soft-delete theme (System Admin) |

## Source File Reference

Backend: LoginThemeSeeder.cs (seeder), LoginTheme.cs (entity), ThemeConfiguration.cs (EF config)

Frontend: ThemeGalleryView.tsx, ThemeManagementView.tsx, ThemeDetailModal.tsx, ThemeCard.tsx

Data Layer: ThemeMarketplaceService.ts, ThemeMarketplaceRepository.ts, ThemeMarketplaceMapper.ts, ThemeMarketplaceTypes.ts

Domain Layer: ThemeDetail.ts (entity), IThemeMarketplaceService.ts, IThemeMarketplaceRepository.ts

ViewModel: useThemeMarketplace.ts (gallery state), useStudioViewModel.ts (preview/apply integration)

---

## See Also

- [登录页定制工作室](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Multi-Page Branding

Independent visual customization for Login, Forgot Password, and Reset Password pages — shared design tokens with per-page overrides, isolated preview, and theme integration.

Multi-Page Branding extends SCRIPE's Login Customizer Studio to support independent visual configurations for all three authentication pages: Login, Forgot Password, and Reset Password. Instead of forcing a single visual identity across all auth flows, Multi-Page Branding allows tenants to present context-appropriate messaging, layouts, and visual treatments for each page. A shared global design provides consistency, while per-page overrides enable targeted differentiation — all managed through the same zero-code studio interface.

## Supported Authentication Pages

SCRIPE's authentication system exposes three distinct pages, each serving a different user intent. Multi-Page Branding allows independent customization of all three while maintaining visual consistency through shared design tokens.

| Page | Purpose | Key Messages |
| --- | --- | --- |
| Login | Primary authentication entry | First impression, strong brand statement |
| Forgot Password | Password recovery | Reassuring messaging, trust-building visuals |
| Reset Password | New password creation | Action-oriented, minimal distractions |

Login Page — The primary authentication entry point. Users enter their credentials (email + password) to access the platform. This page receives the most visual attention as it creates the first impression of the tenant's brand.

Forgot Password Page — The password recovery entry point. Users enter their email to receive a reset link. This page benefits from reassuring messaging ('We'll help you get back in') and softer visual treatments that convey trust and care.

Reset Password Page — The password change confirmation page. Users set a new password using the link from their email. This page benefits from action-oriented messaging ('Create your new password') and clear, focused layouts that minimize distraction.

> [!NOTE]
> Each page can independently configure: layout, headline, subtitle, background, overlay, and any design token. Tokens not explicitly overridden inherit from the global configuration — enabling 'configure once, override selectively' workflow.

## State Isolation Model

Multi-Page Branding uses a layered state model. The global StudioDraft contains the base configuration for all pages. Each page has an optional override object (pageOverrides.login, pageOverrides.forgotPassword, pageOverrides.resetPassword) that stores only the tokens that differ from the global. This minimizes storage and simplifies diff tracking.

### Global Layer (Shared Tokens)

The global layer contains all 50+ design tokens: colors, typography, spacing, overlay, dark mode, and branding panel settings. These tokens apply to ALL auth pages by default. The global layer is always defined — it is never empty.

### Page Override Layer (Per-Page Tokens)

Each page's override layer contains ONLY the tokens that differ from the global configuration. For example, if the Forgot Password page has a different headline and subtitle but shares all colors and typography, only panelHeadline and panelSubtitle are stored in the override. Empty fields inherit from the global layer.

**Settings Resolution Chain**

```mermaid
graph TD
    global["Global Settings (50+ tokens)"]
    override(["Per-Page Overrides (pages.forgotPassword.*)"])
    merged(["Merged Result (global + override)"])
    global -->|"Base"| merged
    override -->|"Override"| merged
```

### Runtime Merge Strategy

When the studio switches to a specific page tab, the effective configuration is computed as: effectiveConfig = { ...globalDraft, ...pageOverrides[currentPage] }. This spread-merge ensures that page-specific overrides take precedence while all unspecified tokens fall through to the global values. The merge is performed in the previewTheme() function and in the CSS token emission pipeline.

> [!WARNING]
> The merge is a shallow spread — nested objects (like darkColors or overlay) are replaced entirely, not deep-merged. This is intentional: if a page overrides the overlay, it should control the complete overlay configuration, not inherit partial values from the global.

## Studio Integration — Page Tabs

The Customizer Studio sidebar includes a page tab strip (AuthPageTabs component) that allows switching between Login, Forgot Password, and Reset Password. When the active tab changes, the studio loads the corresponding page override (if any) and merges it with the global draft for preview. The preview iframe navigates to the selected auth page route.

### AuthPageTabs Component

The AuthPageTabs component renders a horizontal tab bar with 3 tabs (Login, Forgot Password, Reset Password). Each tab displays the page name and an optional 'Customized' badge if per-page overrides exist. Clicking a tab updates the activePage state in the studio, triggers a preview refresh, and loads the page-specific sidebar panel settings.

| Tab | Key | Default Active |
| --- | --- | --- |
| Login | login | ✅ Yes (default) |
| Forgot Password | forgotPassword | No |
| Reset Password | resetPassword | No |

### Tab Switching Flow

When a user switches tabs: 1. The activePage state is updated to 'login', 'forgotPassword', or 'resetPassword'. 2. The sidebar panels reload with merged values (global + page override). 3. The preview iframe receives an updated postMessage with the merged CSS variables. 4. The iframe URL changes to the corresponding auth route (e.g., /login-preview, /forgot-password-preview, /reset-password-preview). 5. Any changes made in the sidebar are saved to the page override, not the global draft.

### Per-Page Editing

When a user modifies a setting while a non-login page is active (e.g., Forgot Password), the change is saved to pageOverrides.forgotPassword — not to the global draft. The studio tracks which page is active and routes edits accordingly. This ensures that changing the forgot-password headline does not affect the login page's headline.

### Reset to Global

Each page tab includes a 'Reset to Global' action that removes all per-page overrides for that page, reverting it to the global configuration. This is useful when a tenant wants to undo page-specific customizations and restore visual consistency across all auth pages.

## Theme Marketplace Integration

When a marketplace theme includes per-page overrides (pages.forgotPassword, pages.resetPassword), the previewTheme() function in useStudioViewModel.ts automatically imports those overrides into the studio's pageOverrides state. This means applying a theme with per-page branding instantly populates all three auth pages with the theme's intended visual treatment.

### Page Override Import

The previewTheme() function checks for the 'pages' key in the theme's ThemeDataJson. If found, it extracts the forgotPassword and resetPassword objects and stores them as pageOverrides. If the theme does not include page overrides, the existing pageOverrides are preserved (or cleared, depending on the apply mode).

**Theme Import with Per-Page Merge**

```mermaid
graph TD
    apply["Apply Theme (from marketplace)"]
    global2(["Merge 50+ global tokens to draft"])
    pages{{"Check theme.pages for overrides"}}
    merge(["Merge each page's overrides to draft"])
    apply --> global2
    global2 --> pages
    pages --> merge
```

### Backward Compatibility

Themes without a 'pages' block are fully backward-compatible. The absence of page overrides means all three auth pages use the global design — the same behavior as themes created before the Multi-Page Branding feature. No migration is required for existing themes.

## Data Serialization & Persistence

Per-page overrides are stored in the tenant's DraftBrandingJson alongside the global configuration. The JSON structure contains a top-level 'pageOverrides' object with 'login', 'forgotPassword', and 'resetPassword' keys. Each key maps to a flat token object. On publish, the entire structure (global + pageOverrides) is promoted to LiveBrandingJson.

### Stored JSON Schema

The DraftBrandingJson stores: { selectedLayout, primaryColor, ...(all global tokens), pageOverrides: { login: { panelHeadline, panelSubtitle, ... }, forgotPassword: { selectedLayout, panelHeadline, overlayColor, ... }, resetPassword: { selectedLayout, panelHeadline, ... } } }. Only non-null override tokens are persisted — empty pages are not stored to save space.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  "pageOverrides": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

## Sandboxed Preview Architecture

Each auth page is previewed in the same sandboxed iframe used by the Login Customizer Studio. When the user switches to a different page tab, the preview URL changes to the corresponding auth route, and new CSS variables (merged from global + page override) are injected via postMessage. The preview supports desktop, tablet, and mobile breakpoints for all three pages.

### Preview Isolation

The preview iframe runs in a completely isolated context — separate from the admin panel's authentication state. This prevents the preview from triggering real login/logout actions. The preview pages are purpose-built components that render the auth UI with injected CSS variables but no authentication logic.

## Conflict Prevention & Consistency

Multi-Page Branding includes safeguards to prevent visual inconsistency. When the global design changes (e.g., a new font family), all pages that inherit from the global automatically update — only explicitly overridden tokens remain unchanged. The studio displays a 'Customized' badge on page tabs that have overrides, making it clear which pages have independent configurations.

> [!WARNING]
> When a global token is changed (e.g., primaryColor), pages with overrides that include the same token will NOT update — the override takes precedence. This is intentional. To propagate a global change to overridden pages, use the 'Reset to Global' action on those pages first.

## Source File Reference

Studio: useStudioViewModel.ts (page state, merge logic, previewTheme())

Components: AuthPageTabs.tsx (tab strip), StylePanel.tsx (sidebar with per-page routing)

Types: StudioDraft.ts (pageOverrides interface), ThemeTypes.ts (page override type definitions)

Backend: LoginThemeSeeder.cs (PageOverrideDesign records, BuildFullThemeJson pages serialization)

---

## See Also

- [Theme Marketplace](../../technical-docs/03-features)
- [登录页定制工作室](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Login Page Builder

No-code drag-and-drop visual canvas with 3 design modes (Freeform, Grid, Builder), 14 component types, a 12-column responsive grid system, real-time preview sync, and JSON serialization.

The Login Page Builder is SCRIPE's most advanced customization tool — a fully visual, drag-and-drop canvas that allows tenant administrators to build custom login page layouts without writing any code. The builder provides 3 design modes (Freeform, Grid, and Builder), a palette of 14 pre-built component types (from logos and headings to social login buttons and footer links), a responsive 12-column CSS grid system, real-time two-way sync with the preview iframe, and full JSON serialization for persistence. The builder integrates seamlessly with the Login Customizer Studio's design token pipeline, ensuring that builder-created layouts inherit all theme colors, typography, and accessibility settings.

## 3 Canvas Modes

The builder offers three distinct canvas modes, each providing a different level of control over layout positioning. Users can switch between modes at any time — components are preserved during mode switches.

### Freeform Mode

Absolute positioning with pixel-level control. Components can be placed anywhere on the canvas and dragged to exact coordinates. Best for creative, non-standard layouts where design freedom is paramount. Components have x/y position, width, height, and z-index properties.

### Grid Mode (12-Column)

Responsive 12-column CSS grid layout. Components are placed into grid cells with configurable column span (1–12), row positioning, alignment, and gap spacing. The grid ensures consistent, responsive layouts that adapt to desktop, tablet, and mobile breakpoints. This is the recommended mode for enterprise deployments where cross-device consistency is critical.

### Builder Mode

Structured block-based layout with predefined sections. Components are organized into vertical sections (header, body, footer) with automatic stacking and reordering via drag-and-drop. Best for quick layout assembly with predictable, clean results. Builder mode enforces structural constraints — components snap to section boundaries and maintain consistent spacing.

| Mode | Positioning | Grid | Best For |
| --- | --- | --- | --- |
| Freeform | Absolute (x, y) | None | Pixel-perfect creative layouts |
| Grid | Row / Column based | 12-column CSS grid | Responsive enterprise layouts |
| Builder | Section-based | Auto-spaced blocks | Quick structured assembly |

> [!NOTE]
> Grid mode is the default for new configurations. It provides the best balance between design flexibility and responsive consistency. Freeform mode is intended for advanced users who need pixel-perfect control.

## 14 Component Types

The component palette provides 14 pre-built, configurable UI components that can be dragged onto the canvas. Each component has a set of editable properties (text content, styling, behavior) accessible via the Properties Panel when selected.

| Component | Type | Grid Span | Key Properties |
| --- | --- | --- | --- |
| Logo | logo | 2-4 | src, width, height, alignment |
| Heading | heading | 4-12 | text, level (h1-h6), color, weight |
| Body Text | text | 4-12 | content, fontSize, lineHeight |
| Login Form | form | 4-8 | fields, submitLabel, forgotLink |
| Social Login | social | 4-8 | providers[], layout, separator |
| Image | image | 2-12 | src, alt, objectFit, borderRadius |
| Button | button | 2-6 | label, variant, icon, href |
| Card | card | 4-12 | children[], padding, shadow |
| Divider | divider | 4-12 | style (line/dotted/gradient) |
| Spacer | spacer | 12 | height (px) |
| Badge | badge | 2-4 | text, variant, icon |
| Icon | icon | 1-2 | name, size, color |
| Footer | footer | 12 | links[], copyright, alignment |
| Terms Link | terms | 4-8 | tosUrl, privacyUrl, text |

Logo — Displays the tenant's logo image. Properties: src (URL), alt text, width, height, alignment, link URL. Supports SVG, PNG, and WebP formats.

Heading — Large display text for page titles and headlines. Properties: text content, font size, font weight, color, alignment, HTML tag (h1–h6). Supports dynamic variables ({tenantName}).

Form — The login form component containing email/password inputs and submit button. Properties: show labels, show placeholders, input style, button text, remember me checkbox, forgot password link.

Social Login — Pre-built social authentication buttons (Google, Microsoft, Apple, GitHub). Properties: providers (multi-select), layout (horizontal, vertical, icon-only), separator text.

## 12-Column Grid System

The Grid Mode uses a responsive 12-column CSS grid layout. Each component occupies a configurable number of columns (1–12) and rows. The grid supports gap spacing, column alignment (start, center, end, stretch), and row alignment. The grid is fully responsive — column spans can be configured independently for desktop (lg), tablet (md), and mobile (sm) breakpoints.

### Grid Component Properties

Each component in Grid mode has additional grid-specific properties: colSpan (1–12 columns), rowSpan (number of rows), colStart (starting column), rowStart (starting row), alignment (start/center/end/stretch), and responsive overrides (sm/md/lg column spans). These properties are configured via the Properties Panel.

<!-- Grid System Implementation -->
```css
.builder-canvas-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--builder-gap, 16px);
  padding: var(--builder-padding, 24px);
}

.grid-item[data-span="4"]  { grid-column: span 4; }
.grid-item[data-span="6"]  { grid-column: span 6; }
.grid-item[data-span="12"] { grid-column: span 12; }

@media (max-width: 768px) {
  .builder-canvas-grid { grid-template-columns: repeat(4, 1fr); }
  .grid-item { grid-column: span 4 !important; }
}

@media (max-width: 480px) {
  .builder-canvas-grid { grid-template-columns: 1fr; }
}
```

### Responsive Breakpoints

The grid supports 3 breakpoints: Desktop (lg, ≥1024px), Tablet (md, 768–1023px), and Mobile (sm, <768px). Each component can have independent column spans per breakpoint. For example, a logo might span 4 columns on desktop but 12 columns (full width) on mobile. The preview iframe respects these breakpoints when device toggles are used.

| Breakpoint | Screen | Columns | Behavior |
| --- | --- | --- | --- |
| Desktop (lg) | ≥ 1024px | 12 | Full grid — all spans honored |
| Tablet (md) | 768-1023px | 4 | Components collapse to 4-column spans |
| Mobile (sm) | < 480px | 1 | Single column — all components full-width |

### Gap Configuration

The grid gap (spacing between cells) is configurable globally: columnGap and rowGap properties, each accepting pixel values (default: 16px). This ensures consistent spacing across all grid items without manual padding on individual components.

## Drag-and-Drop Architecture

The builder uses @dnd-kit/core (not react-beautiful-dnd) for drag-and-drop interactions. Components are dragged from the palette sidebar and dropped onto the canvas. The DragOverlay renders a ghost preview of the component during drag. Drop zones are highlighted with blue outlines when a draggable component hovers over them.

### Palette → Canvas Flow

1. User drags a component type from the palette sidebar. 2. @dnd-kit creates a DragOverlay with a preview of the component. 3. The canvas renders drop zone indicators (grid cells in Grid mode, free areas in Freeform mode). 4. On drop, a new component instance is created with default properties and added to the builder state. 5. The component is rendered on the canvas at the drop position.

**Drag & Drop Component Lifecycle**

```mermaid
graph TD
    palette2["Component Palette (14 types)"]
    drag(["Drag Start (@dnd-kit/core)"])
    canvas{{"Canvas Drop Zone (collision detection)"}}
    create(["Create Component (defaults + auto-ID)"])
    select["Select Component (Properties Panel)"]
    palette2 --> drag
    drag --> canvas
    canvas --> create
    create --> select
```

### Canvas Reordering

Existing components on the canvas can be reordered by dragging. In Grid mode, components snap to grid cells. In Builder mode, components reorder within their section (header/body/footer). In Freeform mode, components move to the exact drop coordinates.

### Component Selection

Clicking a component on the canvas selects it, displaying a blue selection border and resize handles. The Properties Panel on the right sidebar loads the selected component's editable properties. Pressing Delete/Backspace removes the selected component. Escape deselects.

## Properties Panel

The Properties Panel is a contextual sidebar that appears when a component is selected on the canvas. It displays all editable properties for the selected component type, organized into sections: Content (text, URLs), Layout (width, height, alignment), Style (colors, borders, shadows), and Grid (column span, row span, responsive breakpoints). Changes in the Properties Panel update the canvas in real-time.

### Content Properties

Text inputs for content: headline text, paragraph text, button labels, URLs, alt text. Supports variable interpolation with {variableName} syntax for dynamic tenant data.

### Style Properties

Visual styling controls: color pickers, border radius sliders, shadow toggles, opacity controls, font size selectors. Style properties that overlap with theme tokens (e.g., primaryColor) can be set to 'inherit from theme' to maintain consistency.

### Grid Properties

Grid-specific layout controls (Grid mode only): column span slider (1–12), row span, column start, row start, alignment select, and responsive breakpoint overrides. A visual grid preview shows the component's position within the 12-column grid.

| Property Type | UI Control | Example |
| --- | --- | --- |
| text | Input field | Heading text, button label |
| number | Slider / number input | Width, height, padding |
| color | Color picker | Text color, background |
| select | Dropdown | Text alignment, font weight |
| boolean | Toggle switch | Show shadow, center align |
| image | File picker / URL | Logo src, background image |
| array | List editor | Social providers, footer links |

## Canvas State Management

The builder maintains a flat array of BuilderComponent objects in the StudioDraft. Each component has: id (unique UUID), type (one of 14 types), properties (key-value map), position (x, y for Freeform), gridPosition (col, row, colSpan, rowSpan for Grid), and section (header/body/footer for Builder mode). The entire array is serialized as JSON in the builderComponentsJson field of DraftBrandingJson.

### BuilderComponent Schema

Each BuilderComponent is a serializable object: { id: string, type: ComponentType, props: Record<string, unknown>, position: { x: number, y: number }, gridPosition: { colSpan: number, rowSpan: number, colStart: number, rowStart: number }, section: 'header' | 'body' | 'footer', order: number, responsive: { sm: GridOverride, md: GridOverride } }.

<!-- Builder Component State -->
```typescript
interface BuilderComponent {
  id: string;          // UUID v4
  type: ComponentType; // 'logo' | 'heading' | 'form' | ...
  props: Record<string, unknown>;
  position: { x: number; y: number };
  gridPosition: { colSpan: number; rowSpan: number; colStart: number; rowStart: number };
  section: 'header' | 'body' | 'footer';
  order: number;
  responsive: { sm: GridOverride; md: GridOverride };
}
```

### Undo/Redo Support

The builder maintains a history stack for undo/redo operations. Each action (add, move, resize, delete, property change) pushes a snapshot to the stack. Ctrl+Z undoes the last action, Ctrl+Shift+Z redoes. The history stack has a configurable depth limit (default: 50 actions).

## JSON Serialization & Persistence

The builder state is serialized as a JSON array and stored in the builderComponentsJson field of the tenant's DraftBrandingJson. The canvasMode (freeform/grid/builder) is stored as a separate field. On publish, the builder state is promoted to LiveBrandingJson alongside all other branding tokens.

### Serialized Schema

The stored JSON follows this structure: { canvasMode: 'freeform' | 'grid' | 'builder', gridConfig: { columns: 12, columnGap: 16, rowGap: 16 }, components: [ { id, type, props, position, gridPosition, section, order, responsive } ] }. The schema is versioned for forward compatibility.

<!-- Builder Canvas JSON -->
```json
{
  "canvasMode": "grid",
  "gridConfig": { "columns": 12, "columnGap": 16, "rowGap": 16 },
  "components": [
    {
      "id": "comp-1",
      "type": "logo",
      "props": { "width": 120, "alignment": "center" },
      "gridPosition": { "colSpan": 4, "colStart": 4, "rowStart": 0 }
    },
    {
      "id": "comp-2",
      "type": "heading",
      "props": { "text": "Welcome", "level": "h1" },
      "gridPosition": { "colSpan": 8, "colStart": 2, "rowStart": 1 }
    }
  ]
}
```

### Storage Optimization

Default property values are NOT stored — only properties that differ from the component type's defaults are serialized. This keeps the JSON payload compact (typically 2–5KB for a complex layout with 10+ components).

## Real-Time Preview Sync

Every canvas change is immediately reflected in the sandboxed preview iframe. The builder emits postMessage events containing the current component array and canvas mode. The preview page receives these events, reconstructs the layout, and renders the components with live CSS variable injection from the active theme.

### Two-Way Sync

The sync is bidirectional: canvas changes propagate to preview (via postMessage), and device toggle changes in the preview header propagate back to the builder (updating responsive breakpoint indicators). This ensures the builder canvas accurately reflects how the layout will appear at each breakpoint.

## Security Constraints

The Login Page Builder enforces strict security constraints on user-generated content. All text content is HTML-sanitized before rendering (no script injection). Image URLs are validated to prevent SSRF. The builder canvas runs in a sandboxed iframe with restrictive CSP headers. Custom CSS injection is not supported — styling is controlled exclusively through the design token pipeline.

### Input Sanitization

All text properties (headings, paragraphs, button labels) are sanitized using DOMPurify before rendering in the preview. HTML tags are stripped — only plain text is stored. URLs are validated against a whitelist of allowed protocols (https, http) to prevent javascript: and data: injection.

### Iframe Sandboxing

The preview iframe uses the sandbox attribute with restricted permissions: allow-scripts (for CSS variable injection), allow-same-origin (for postMessage). Forms are non-functional — the preview renders visual-only representations of auth components.

| Threat | Mitigation |
| --- | --- |
| XSS via text props | DOMPurify sanitization — all HTML stripped, plain text only |
| Script injection in URLs | Protocol whitelist: https://, http://, / only. Block javascript:, data: |
| Oversized canvas | Max 50 components per canvas. Max 10KB serialized JSON |
| Cross-tenant access | Canvas state in TenantSettings.DraftBrandingJson — tenant-scoped |
| Concurrent edits | Optimistic concurrency (SettingsVersion). 409 Conflict on stale write |

## Dashboard Theming (Related Feature)

The Dashboard Theming panel in the Customizer Studio allows tenants to configure their admin dashboard's visual defaults. Settings include layout template (8 options), color theme (12 options), theme mode (light/dark/system), default language, and sidebar default state. Dashboard theming uses the same draft/publish workflow as login branding.

### 8 Layout Templates

Default, Navigation, Classic, Compact, Elegant, Floating, Modern, and Minimal. Each template defines the dashboard shell structure: sidebar position, header style, content width, and navigation pattern.

### 12 Color Themes

Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, and Yellow. Each color theme defines the dashboard's accent color palette applied to the sidebar, headers, buttons, and active states.

### Storage Format

Dashboard settings are stored in the dashboardThemeJson field of DraftBrandingJson as a JSON object: { layoutTemplate, colorTheme, mode, language, sidebarDefaultState }. On publish, the settings are promoted to the tenant's live configuration.

| Setting | Options | Storage |
| --- | --- | --- |
| Layout Template | 8 templates | dashboardThemeJson.layoutTemplate |
| Color Theme | 12 palettes | dashboardThemeJson.colorTheme |
| Theme Mode | Light / Dark / System | dashboardThemeJson.theme |
| Language | EN / AR (RTL auto) | dashboardThemeJson.language |
| Sidebar | Expanded / Collapsed | dashboardThemeJson.sidebarCollapsed |

## Bundle Marketplace (Related Feature)

The Bundle Marketplace allows tenants to save their complete studio configuration (login theme + builder layout + dashboard settings + per-page overrides) as a named bundle, and browse/apply bundles created by other tenants or the system. Bundles are displayed in a dedicated tab within the Theme Gallery.

### Bundle Components

BundleGalleryTab (5.6KB) — Gallery tab with type filters (Login, Dashboard, Complete), search, grid, pagination. BundleCard (12.8KB) — Card with accent preview, pricing tier, metadata. BundleDetailModal (8.5KB) — Full detail with apply button. SaveBundleDialog (7.6KB) — Dialog for saving current studio state as a new bundle.

### Bundle Types

Login Bundle — Contains only login branding (theme tokens + builder layout). Dashboard Bundle — Contains only dashboard settings. Complete Bundle — Contains everything: login branding, builder layout, per-page overrides, dashboard settings, and accessibility configuration. Complete bundles provide one-click full-workspace setup.

| Bundle Type | Includes | Use Case |
| --- | --- | --- |
| Login | Login theme + builder canvas + per-page overrides | Auth-only branding |
| Dashboard | Dashboard layout + color theme + mode | Admin panel theming |
| Complete | Everything: login + builder + dashboard + accessibility | Full platform rebrand |

## Module Architecture

The Login Page Builder follows SCRIPE's standard modular clean architecture. The builder/ directory contains: BuilderCanvas.tsx (main canvas), ComponentPalette.tsx (sidebar palette), PropertiesPanel.tsx (property editor), GridOverlay.tsx (grid visualization), and BuilderToolbar.tsx (mode switcher, undo/redo, zoom controls). State management uses the useBuilderState hook integrated into useStudioViewModel.

<!-- Login Page Builder Components -->
```text
src/modules/system/customization/src/presentation/
├── components/
│   ├── Builder/
│   │   ├── BuilderCanvas.tsx          # Main canvas — mode switching
│   │   ├── ComponentPalette.tsx        # 14-type palette strip
│   │   ├── PropertiesPanel.tsx         # Selected component config
│   │   ├── GridCanvas.tsx             # 12-column grid renderer
│   │   ├── FreeformCanvas.tsx         # Absolute-position renderer
│   │   ├── BuilderModeCanvas.tsx      # Section-based renderer
│   │   ├── GridOverlay.tsx            # Grid visualization
│   │   └── BuilderToolbar.tsx         # Mode switcher, undo/redo, zoom
│   ├── DashboardBuilderTab.tsx         # Dashboard theming controls (61 settings)
│   ├── BundleGalleryTab.tsx           # Bundle marketplace
│   └── ThemeMarketplacePanel.tsx      # Theme quick-apply
├── hooks/
│   └── useBuilderState.ts             # Builder state management
└── viewmodels/
    └── useStudioViewModel.ts          # Master studio state
```

> [!TIP]
> The builder components are intentionally defined as stable, memoized React components to prevent re-renders during drag operations. Each canvas component is wrapped in React.memo with custom equality checks on position and properties.

---

## See Also

- [登录页定制工作室](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)



---

# 仪表盘构建器

通过4层合并引擎实现服务器同步的管理员偏好设置，支持61项可配置参数、FOUC防护、409冲突解决及基于版本的功能控制。

仪表盘构建器是 SCRIPE 的企业级管理员偏好设置系统，在浏览器和服务器之间同步61项可配置的仪表盘参数。该系统采用4层合并引擎（平台 → 租户 → 管理员 → 运行时）进行配置解析，支持租户级覆盖控制、通过 AdminSettingsJson 实现跨设备持久化，以及5项边界情况防护。

## 系统概览

仪表盘构建器提供完整的偏好设置生命周期——从缓存即时渲染到后台服务器对账。

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> 页面加载时立即从 localStorage 缓存渲染设置。服务器请求在后台进行。

## 4层合并引擎

设置遵循严格的4层优先级链。每一层可以覆盖前一层，并可选地在租户级别进行基于路径的访问控制。

**Settings Merge Pipeline**

```mermaid
graph LR
    l1["Layer 1: Platform Defaults"]
    l3(["Layer 3: Tenant Defaults"])
    l4{{"Layer 4: Admin Overrides"}}
    final(["Final Applied Settings"])
    l1 -->|"Spread merge"| l3
    l3 -->|"Path-filtered"| l4
    l4 -->|"Applied to DOM"| final
```

| Layer | Source | Persistence | Scope |
| --- | --- | --- | --- |
| 1. Platform Defaults | defaultSettings in settings-provider.tsx | Hardcoded | All users |
| 3. Tenant Defaults | DashboardThemeJson on TenantSettings | Database (tenant) | All admins in tenant |
| 4. Admin Overrides | AdminSettingsJson on Admin | Database (per-admin) | Individual admin |

> [!NOTE]
> 第2层（版本限制）由服务端通过 FeatureCheckBehavior 管道处理。

## 服务器同步 Hook

useAdminSettingsSync hook 管理管理员偏好设置的完整生命周期：从缓存初始加载、延迟刷写、后台服务器拉取到静默对账。

**Admin Settings Lifecycle**

```mermaid
graph TD
    login["Admin Logs In"]
    cache(["Check localStorage Cache"])
    flush{{"Check PENDING_SETTINGS_FLUSH"}}
    fetch(["GET AdminSettingsJson"])
    reconcile(["Silent Reconcile"])
    change["User Changes Setting"]
    debounce{{"2s Debounce"}}
    save(["PUT to Server"])
    login --> cache
    cache --> flush
    flush --> fetch
    fetch --> reconcile
    change --> debounce
    debounce --> save
```

<!-- useAdminSettingsSync.ts — Usage -->
```typescript
// In DashboardLayout (authenticated layout root):
const { isSettingsReady } = useAdminSettingsSync();

// Shimmer only on first-ever device login (no cache)
if (!isSettingsReady) {
  return <LoadingShimmer />;
}
```

## 边界情况防护

同步系统处理企业环境中常见的5种关键边界情况。

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> PENDING_SETTINGS_FLUSH 键在退出登录后刻意保留，以便在下次登录时执行刷写。

## 设置参考 (61项参数)

全部61项设置被组织为9个分区。每项设置都有明确的类型、默认值、DOM data 属性和可选的版本控制。

| Section | Count | Examples | Edition Gate |
| --- | --- | --- | --- |
| Layout & Structure | 7 | layoutTemplate, sidebarPosition, headerStyle | Always |
| Colors & Theme | 16 | colorTheme, gradientDirection, customPrimaryColor | Gradients / CustomColors |
| Typography & Spacing | 5 | fontSize, borderRadius, spacingSize | Always |
| Component Styles | 16 | buttonStyle, inputStyle, tableStyle | ComponentStyles.Enabled |
| Logo & Branding | 5 | logoType, logoAnimation, logoSize | LogoCustomization.Enabled |
| Navigation & UX | 9 | navigationStyle, highContrast, showDetailPanel | Always |
| Toast Configuration | 3 | toastStyle, showToastIcons, toastDuration | ComponentStyles.Enabled |
| Hover Effects | 2 | hoverEffectType, hoverEffectIntensity | HoverEffects.Enabled |

## 管理员覆盖控制

租户管理员可以控制哪些设置允许个人管理员自定义。

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## 安全模型

仪表盘构建器实现纵深防御安全机制，防止管理员之间的数据泄露和有效载荷溢出。

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scr_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## 架构与文件映射

仪表盘构建器在 Core 层中以7个文件实现，遵循 SCRIPE 基于 Provider 的架构模式。

<!-- Key Files -->
```text
src/core/providers/
├── useAdminSettingsSync.ts    # Server sync hook (5 edge case protections)
├── settings-provider.tsx      # 4-layer merge engine + field tracking
├── tenant-branding-provider.tsx # Layer 3 sync + override metadata

src/core/config/
├── storage-keys.ts            # Centralized localStorage key definitions
├── api-endpoints.ts           # Dashboard builder API endpoint constants

src/core/ui/layout/
├── dashboard-layout.tsx       # FOUC shimmer gate (layout entry point)

src/modules/auth/core/data/
├── repositories/AuthRepository.ts  # Logout cleanup (raw key removal)
```

> [!TIP]
> 添加新设置时，请扩展 settings-provider.tsx 中的 Settings 接口和 defaultSettings。

---

## See Also

- [登录页定制工作室](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# 仪表板中心 (Hub-and-Spoke)

模块化选项卡仪表板,包含领域分离的子模块(审计、安全、分析),每个模块6层清洁架构,符合ISP的接口,懒加载以及基于权限的选项卡可见性控制。

仪表板中心是SCRIPE的核心运营指挥中心——一个选项卡界面,将四个特定领域视图(概览、审计、安全、分析)聚合到一个统一的中心。每个领域模块遵循严格的6层清洁架构(模型 → 实体 → 接口 → 服务 → 仓库 → 映射器),并具有专用的DI注册。子视图通过React.lazy懒加载,并通过权限控制确保用户只看到被授权访问的选项卡。

## Hub-and-Spoke架构

仪表板中心使用Hub-and-Spoke模式,其中主DashboardView作为中心Hub渲染选项卡栏,每个选项卡懒加载一个独立的特定领域视图(Spoke)。概览选项卡内联以实现即时渲染。审计、安全和分析选项卡通过React.lazy按需加载,配合Suspense后备方案。

**Hub-and-Spoke Dashboard Architecture**

```mermaid
graph LR
    hub(["DashboardView (Tabbed Hub)"])
    overview["Overview Tab"]
    audit(["Audit Tab"])
    security{{"Security Tab"}}
    analytics(["Analytics Tab"])
    hub -->|"Inline"| overview
    hub -->|"Lazy-load"| audit
    hub -->|"Lazy-load"| security
    hub -->|"Lazy-load"| analytics
```

| Tab | Module | Load Strategy | Permission Gate |
| --- | --- | --- | --- |
| Overview | dashboard | Inline (always loaded) | None (default tab) |
| Audit | audit | React.lazy + Suspense | audit_logs.view |
| Security | security | React.lazy + Suspense | security.view |
| Analytics | analytics | React.lazy + Suspense | None (visible to all) |

> [!TIP]
> 子视图仅在其选项卡首次激活时才进行懒加载。与急切加载所有四个视图相比,这将初始仪表板包减少约60%。

## 领域分离 (接口分离原则)

此前,所有仪表板数据通过单个DashboardRepository(上帝接口)流动,该接口有8个以上方法,涵盖审计、安全和分析关注点。重构后的架构将每个领域提取到独立模块中,拥有自己的仓库接口,消除了单体耦合,遵循接口分离原则(ISP)。

**Before vs After — Interface Segregation**

```mermaid
graph TD
    before{{"Before: DashboardRepository (God Interface — 8 methods)"}}
    after_dash(["After: DashboardRepository (4 overview methods)"])
    after_audit(["After: AuditRepository (5 audit methods)"])
    after_sec(["After: SecurityRepository (4 security methods)"])
    after_analytics(["After: AnalyticsRepository (3 analytics methods)"])
    before -->|"Slimmed"| after_dash
    before -->|"Extracted"| after_audit
    before -->|"Extracted"| after_sec
    before -->|"Extracted"| after_analytics
```

| Module | Entities | Interface | Repository |
| --- | --- | --- | --- |
| Audit | AuditLogEntry, AuditLogDetail, AuditLogPage, AuditFilterParams, AuditAnalyticsSummary, TopAuditUser, ComplianceReport | IAuditRepository | AuditRepository |
| Security | SecurityEvent, BlockedIP, LoginActivityPoint, SecurityChange | ISecurityRepository | SecurityRepository |
| Analytics | AnalyticsSummary, DistributionData, ComparisonDataPoint | IAnalyticsRepository | AnalyticsRepository |
| Dashboard | DashboardSummary, DashboardKPIs (overview only) | IDashboardRepository | DashboardRepository |

> [!NOTE]
> 在DashboardEntities.ts中保留了向后兼容的类型别名,供尚未迁移到新领域特定导入的遗留组件使用。这些别名标记为@deprecated以指导未来清理。

## 6层清洁架构

每个提取的模块(审计、安全、分析)都实现了SCRIPE前端完整的清洁架构堆栈。6层确保严格的职责分离:模型保存原始API响应形状,实体是具有计算属性的丰富领域对象,接口定义契约,服务通过IApiService处理HTTP调用,仓库编排服务和映射器以返回领域实体,映射器执行DTO到实体的转换并进行null合并。

<!-- 6-Layer Module Structure (per domain) -->
```text
modules/system/{audit|security|analytics}/
├── src/
│   ├── domain/
│   │   ├── entities/     # Rich domain entity classes (getters + computed)
│   │   └── interfaces/   # IService + IRepository contracts
│   ├── data/
│   │   ├── models/       # Raw DTO types (match backend responses)
│   │   ├── mappers/      # DTO ↔ Entity static converters
│   │   ├── services/     # HTTP API calls (via IApiService)
│   │   └── repositories/ # Wraps service → returns domain entities
│   └── presentation/
│       ├── viewmodels/   # React hooks (TanStack Query + repository)
│       ├── views/        # Full-page view components
│       └── components/   # Reusable UI components
```

| Layer | Audit Module | Security Module | Analytics Module |
| --- | --- | --- | --- |
| Models | AuditModels.ts | SecurityModels.ts | AnalyticsModels.ts |
| Entities | AuditEntities.ts | SecurityEntities.ts | AnalyticsEntities.ts |
| Interfaces | IAuditRepository.ts, IAuditService.ts | ISecurityRepository.ts, ISecurityService.ts | IAnalyticsRepository.ts, IAnalyticsService.ts |
| Mapper | AuditMapper.ts | SecurityMapper.ts | AnalyticsMapper.ts |
| Service | AuditService.ts | SecurityService.ts | AnalyticsService.ts |
| Repository | AuditRepository.ts | SecurityRepository.ts | AnalyticsRepository.ts |

## DI容器连接

所有三个新模块都注册在SystemContainer(modules/system/di.ts)中。每个模块遵循以下模式:服务(接收IApiService)→ 仓库(接收服务)→ SystemContainer接口声明 → 懒getter导出。ViewModel专门通过DI容器消费仓库——从不直接实例化服务。

<!-- modules/system/di.ts — SystemContainer Registration -->
```typescript
export interface SystemContainer {
  // ... existing repositories ...
  auditRepository: IAuditRepository;
  securityRepository: ISecurityRepository;
  analyticsRepository: IAnalyticsRepository;
}

function getSystemContainer(): SystemContainer {
  const apiService = getModuleApiService("IDENTITY");
  const auditService = new AuditService(apiService);
  const securityService = new SecurityService(apiService);
  const analyticsService = new AnalyticsService(apiService);

  return {
    auditRepository: new AuditRepository(auditService),
    securityRepository: new SecurityRepository(securityService),
    analyticsRepository: new AnalyticsRepository(analyticsService),
  };
}

// Lazy getters
export const systemContainer = {
  get auditRepository() { return getSystemContainer().auditRepository; },
  get securityRepository() { return getSystemContainer().securityRepository; },
  get analyticsRepository() { return getSystemContainer().analyticsRepository; },
};
```

> [!TIP]
> systemContainer访问器中的懒getter确保服务和仓库仅在首次访问时实例化,防止从未打开的选项卡产生不必要的网络开销。

## ViewModel解耦

每个ViewModel钩子现在从DI容器导入其专用仓库,而不是共享单个仪表板仓库。这消除了跨领域耦合:useAuditViewModel仅消费auditRepository,useSecurityDashboardViewModel仅消费securityRepository,useTenantAnalyticsViewModel仅消费analyticsRepository。

| ViewModel | Before (God Interface) | After (Dedicated Repository) |
| --- | --- | --- |
| useAuditViewModel | dashboardRepository.getAuditLogs() | auditRepository.getLogs() |
| useSecurityDashboardViewModel | dashboardRepository.getSecurityEvents() | securityRepository.getSecurityEvents() |
| useTenantAnalyticsViewModel | dashboardRepository.getSummary() | analyticsRepository.getSummary() |
| useDashboardViewModel | 8 methods (overview + audit + security) | 4 methods (overview only) |

<!-- ViewModel Pattern — useAuditViewModel.ts -->
```typescript
"use client";
import { systemContainer } from "@modules/system/di";
import { useQuery } from "@tanstack/react-query";

export function useAuditViewModel(tenantId: string) {
  const { auditRepository } = systemContainer;

  const logsQuery = useQuery({
    queryKey: ["audit-logs", tenantId, page, pageSize],
    queryFn: () => auditRepository.getLogs(tenantId, params),
  });

  // ... domain-specific audit logic
}
```

## 选项卡Hub实现

DashboardView组件作为Hub,渲染包含4个TabsTrigger元素的TabsList(概览、审计、安全、分析)。审计和安全选项卡基于当前管理员的权限使用usePermission钩子进行条件渲染。

<!-- DashboardView.tsx — Tabbed Hub with Lazy Loading -->
```typescript
const AuditView = lazy(() => import("../../audit/.../AuditView"));
const SecurityView = lazy(() => import("../../security/.../SecurityDashboardView"));
const AnalyticsView = lazy(() => import("../../analytics/.../TenantAnalyticsView"));

function DashboardView() {
  const [activeTab, setActiveTab] = useState("overview");
  const canViewAudit = usePermission("audit_logs.view");
  const canViewSecurity = usePermission("security.view");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">{t("dashboard.tabs.overview")}</TabsTrigger>
        {canViewAudit && <TabsTrigger value="audit">{t("dashboard.tabs.audit")}</TabsTrigger>}
        {canViewSecurity && <TabsTrigger value="security">{t("dashboard.tabs.security")}</TabsTrigger>}
        <TabsTrigger value="analytics">{t("dashboard.tabs.analytics")}</TabsTrigger>
      </TabsList>

      <TabsContent value="overview"><OverviewContent /></TabsContent>
      <TabsContent value="audit"><Suspense fallback={<Skeleton />}><AuditView /></Suspense></TabsContent>
      <TabsContent value="security"><Suspense fallback={<Skeleton />}><SecurityView /></Suspense></TabsContent>
      <TabsContent value="analytics"><Suspense fallback={<Skeleton />}><AnalyticsView /></Suspense></TabsContent>
    </Tabs>
  );
}
```

> [!NOTE]
> 选项卡可见性在前端通过权限控制仅用于UX目的(隐藏用户无法访问的选项卡)。后端端点强制执行实际的安全边界——前端检查是补充性的,而非权威性的。

## 租户感知缓存

Hub中所有TanStack Query键都包含当前tenantId作为分区键。这确保当超级管理员使用'进入租户世界'钻取功能切换租户时,所有仪表板数据会自动失效并重新获取新租户上下文的数据。

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## 向后兼容性

为防止迁移期间的构建错误,DashboardEntities.ts保留了已弃用的类型别名,这些别名从新的领域特定模块重新导出类型。仍从仪表板模块实体文件导入的组件将继续工作,但会收到TypeScript弃用警告,引导开发人员使用规范的导入路径。

<!-- DashboardEntities.ts — Deprecated Aliases -->
```typescript
// Backward-compatible aliases for legacy components
/** @deprecated Use AuditLogPage from audit/domain/entities */
export type AuditLogPage = import("../../audit/...").AuditLogPage;

/** @deprecated Use BlockedIP from security/domain/entities */
export type BlockedIPSummary = import("../../security/...").BlockedIP;

/** @deprecated Use ComparisonDataPoint from analytics/domain/entities */
export type LoginActivityPoint = import("../../analytics/...").ComparisonDataPoint;
```

> [!WARNING]
> 一旦所有消费组件迁移到从各自的领域模块(audit/security/analytics)导入后,应在未来的清理中移除已弃用的别名。

## 源文件参考

重构后的仪表板中心横跨4个模块(dashboard、audit、security、analytics),每个模块都有自己完整的6层堆栈。

<!-- Source File Map -->
```text
Hub:
  modules/system/dashboard/src/presentation/views/DashboardView.tsx

Audit Module:
  modules/system/audit/src/domain/entities/AuditEntities.ts
  modules/system/audit/src/domain/interfaces/IAuditRepository.ts
  modules/system/audit/src/data/services/AuditService.ts
  modules/system/audit/src/data/repositories/AuditRepository.ts
  modules/system/audit/src/data/mappers/AuditMapper.ts
  modules/system/audit/src/data/models/AuditModels.ts

Security Module:
  modules/system/security/src/domain/entities/SecurityEntities.ts
  modules/system/security/src/domain/interfaces/ISecurityRepository.ts
  modules/system/security/src/data/services/SecurityService.ts
  modules/system/security/src/data/repositories/SecurityRepository.ts

Analytics Module:
  modules/system/analytics/src/domain/entities/AnalyticsEntities.ts
  modules/system/analytics/src/domain/interfaces/IAnalyticsRepository.ts
  modules/system/analytics/src/data/services/AnalyticsService.ts
  modules/system/analytics/src/data/repositories/AnalyticsRepository.ts

DI Container:
  modules/system/di.ts

Locales:
  modules/system/dashboard/locales/dashboard.en.ts
  modules/system/dashboard/locales/dashboard.ar.ts
```

---

## See Also

- [仪表盘构建器](../../technical-docs/03-features)
- [审计系统 (Audit System)](../../technical-docs/03-features)
- [企业审计追踪](../../technical-docs/07-infrastructure)



---

# Tenant Context Gate

RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages.

The Tenant Context Gate is a security mechanism that prevents system admins from accidentally (or intentionally) accessing tenant-scoped pages when they have no active tenant context. Pages like Tenant Plans, User Subscriptions, and the Customizer Studio only make sense within a specific tenant's context – showing them to a system admin with no tenant would either show incorrect data or expose cross-tenant information.

## The Problem

System super-admins have a bypass flag (IsSystemProtectedAdmin) that normally grants them access to all pages. Without a gate, a super-admin with no tenant context could navigate to /tenant-plans and see data from all tenants, or crash the page because no TenantId is available.

## The Solution: RequiresTenantContext

We introduced the RequiresTenantContext boolean flag in the DocNavigationItem schema. When this flag is set to true, the frontend actively checks if the current user has a valid tenantId. If they do not, the item is completely stripped from the navigation menu and the route redirects to the overview page.

## Defense In Depth

The gate operates at three levels:

### 



<!-- GetMyMenuQueryHandler.cs -->
```csharp
// Applied BEFORE system-admin bypass — it's an absolute gate
if (menuItem.RequiresTenantContext && currentUser.EffectiveTenantId == null)
{
    continue; // Exclude this menu item — no tenant context available
}

// System admin bypass is evaluated AFTER RequiresTenantContext
if (currentUser.IsSystemProtectedAdmin)
{
    authorizedItems.Add(menuItem);
    continue;
}
```

### 



### 



<!-- TenantPlansController.cs -->
```csharp
[HttpGet]
[Authorize]
[PermissionRequired("tenant_plans.view")]
public async Task<IActionResult> GetAll(int page = 1, int pageSize = 20)
{
    // Layer 3 fail-safe — controller validates tenant context independently
    var tenantId = _currentUser.EffectiveTenantId;
    if (tenantId == null)
        return Unauthorized("Tenant context required for this endpoint.");

    var result = await _sender.Send(new GetTenantPlansQuery(tenantId.Value, page, pageSize));
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

## Drill-Down and Impersonation

System admins can still access these pages, but only through explicit context-switching mechanisms:

```mermaid
graph TD
    A["System Admin (no TenantId in JWT)"]
    B["Opens Tenant list, clicks 'Drill Down'"]
    C(["Backend adds DrillDownTenantId to JWT context"])
    D(["EffectiveTenantId = DrillDownTenantId ≠ null"])
    E(["RequiresTenantContext pages now accessible"])
    F(["Admin sees tenant data with full permissions"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

> [!NOTE]
> 

## 



| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## 



- 
- 
- 
- 
- 
- 

## 



<!-- MenuItemSeeder.cs -->
```csharp
new MenuItem
{
    Slug = "my-tenant-module",
    Name = "My Tenant Module",
    Icon = "Building",
    Order = 15,
    ParentSlug = null,
    RequiredPermission = "my_module.view",
    RequiresTenantContext = true,  // ← This is the gate
},
```

> [!TIP]
> 

## 



---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [菜单系统](../../technical-docs/03-features)



---

# 安全概述

五层纵深防御策略、安全特性、CORS 配置、限流与密码策略。

SCRIPE 采用纵深防御 (Defense-in-depth) 策略，分为：网络保护、身份验证、授权、数据隔离和审计日志。

## 安全防御层

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## 安全特性

### lock JWT 认证

短期访问令牌自动刷新，使用 HMAC-SHA256 签名。

### shield 双因素认证 (2FA)

基于 TOTP 的 2FA 以及备用恢复代码。

### key RBAC 权限

基于策略的 PBAC 引擎，统一管理 RBAC、GBAC 和 ABAC，实现零延迟内存校验。

### clock 限流 (Rate Limiting)

四层限流防御：全局 DDoS、单 IP、特定端点以及登录重试限制。

### eye 审计日志

所有的增删改查都被持久化记录，支持 SignalR 实时广播。

### globe CORS 配置

生产环境严格校验来源，开发环境开放 Localhost。

## CORS 跨域配置

针对开发和生产环境提供截然不同的 CORS 策略保障安全。

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## 限流策略

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## 密码策略

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> 部署到生产环境前，务必审查并修改默认的安全机密配置 (Secrets) 及 CORS 源。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [角色与权限 (RBAC)](../../technical-docs/03-features)



---

# 深入身份验证

JWT 生命周期、BCrypt 哈希、账户锁定、2FA、OAuth、OTP 系统及模拟登录 (Impersonation)。

本页深入探讨 SCRIPE 的验证机制细节，从令牌颁发到会话状态管理。

## 



**Multi-Workspace Login Routing**

```mermaid
graph TD
    login(["POST /auth/login"])
    route(["Route Decision"])
    %% route: Inspect tenantId & isPlatformAdmin
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId present → strict isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin=true → TenantId=null lookup
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → search all tenants
    found0["0 Matches"]
    %% found0: Invalid credentials
    found1(["1 Match"])
    %% found1: Direct auth for that tenant
    foundN(["N Matches"])
    %% foundN: Return workspace list
    picker(["Workspace Picker (Frontend)"])
    relogin(["Re-login with tenantId"])
    auth(["Authenticate"])
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> auth
    caseAp --> auth
    caseB -->|"no results"| found0
    caseB -->|"exact one"| found1
    caseB -->|"multiple"| foundN
    found1 --> auth
    foundN --> picker
    picker --> relogin
    relogin -.-> caseA
```

| Flag | Type | Purpose |
| --- | --- | --- |
| tenantId | string? | Encrypted tenant ID from workspace selection or domain resolution. Triggers Case A. |
| isPlatformAdmin | boolean | Set to true when user selects 'Platform Administration' workspace. Triggers Case A' to prevent infinite discovery loop. |

> [!TIP]
> 

## JWT 令牌生命周期

短期 Access Token，长期且使用后即轮换作废的 Refresh Token。

**JWT Token Lifecycle**

```mermaid
graph LR
    login(["POST /auth/login"])
    validate{{"Validate Credentials"}}
    %% validate: BCrypt verify + account checks
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    issue(["Issue Token Pair"])
    %% issue: Access (15min) + Refresh (7d)
    use(["API Requests"])
    %% use: Bearer token in Authorization header
    expire["Access Token Expires"]
    refresh(["POST /auth/refresh"])
    reissue(["New Token Pair"])
    %% reissue: Old refresh token revoked
    logout["POST /auth/logout"]
    %% logout: Revoke all tokens
    login --> validate
    validate --> pwExpiry
    pwExpiry -->|"not expired"| issue
    issue --> use
    use -->|"after 15min"| expire
    expire --> refresh
    refresh --> reissue
    reissue -.->|"continue"| use
    use --> logout
```

### JWT 结构

<!-- Access Token Payload (decoded) -->
```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "given_name": "John",
  "family_name": "Doe",
  "role": "SuperAdmin",
  "permissions": [
    "admins.view", "admins.create", "admins.update",
    "users.view", "users.create", "roles.manage"
  ],
  "tenant_id": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "is_admin": "true",
  "impersonator_id": null,
  "iat": 1708444800,
  "exp": 1708445700,
  "iss": "scripe-api",
  "aud": "scripe-client"
}
```

| Claim | Purpose | Set By |
| --- | --- | --- |
| sub | User/Admin unique ID (Guid) | JwtService |
| email | Email address | JwtService |
| role | Primary role name | JwtService |
| permissions | Array of permission slugs | JwtService (from role) |
| tenant_id | Owning tenant ID | JwtService |
| is_admin | Admin vs User discriminator | JwtService |
| impersonator_id | Original admin ID during impersonation | ImpersonateCommand |
| exp | Expiration (15 min default) | JwtService |

## BCrypt 密码哈希

配置合适的工作因子（默认为 12）来故意减慢哈希速度，抵御彩虹表及暴力破解攻击。

<!-- Password Hashing Implementation -->
```csharp
// Hash password with BCrypt (work factor = 12)
// ~250ms per hash — intentionally slow to resist brute force
var hashedPassword = BCrypt.Net.BCrypt.HashPassword(
    plainPassword,
    workFactor: 12  // 2^12 = 4,096 iterations
);

// Verify password during login
var isValid = BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
// Returns true/false — constant-time comparison prevents timing attacks
```

| Work Factor | Iterations | Time per Hash | Use Case |
| --- | --- | --- | --- |
| 10 | 1,024 | ~65ms | Development/testing |
| 11 | 2,048 | ~130ms | Low-security applications |
| 12 (default) | 4,096 | ~250ms | Production (SCRIPE default) |
| 13 | 8,192 | ~500ms | High-security environments |
| 14 | 16,384 | ~1s | Maximum security (very slow) |

## 账户锁定 (Lockout)

连续 5 次错误后账户将被封锁 15 分钟。

**Account Lockout Flow**

```mermaid
graph TD
    attempt(["Login Attempt"])
    check(["Check Lockout Status"])
    locked["Account Locked"]
    %% locked: Return 423 Locked
    verify{{"Verify Password"}}
    fail["Wrong Password"]
    %% fail: Increment FailedCount
    threshold{{"FailedCount >= 5?"}}
    lock["Lock Account (5 min)"]
    success(["Login Success"])
    %% success: Reset FailedCount
    attempt --> check
    check -->|"is locked"| locked
    check -->|"not locked"| verify
    verify -->|"wrong"| fail
    verify -->|"correct"| success
    fail --> threshold
    threshold -->|"yes"| lock
    threshold -.->|"no"| attempt
```

| Setting | Default Value | Configurable |
| --- | --- | --- |
| Max Failed Attempts | 5 | Yes (appsettings) |
| Lockout Duration | 5 minutes | Yes (appsettings) |
| Lockout on First Failure | No | — |
| Reset Counter on Success | Yes (automatic) | — |
| Admin Can Unlock | Yes (POST /admins/{id}/unlock) | — |

## 双因素身份验证 (TOTP)

登录后返回临时 2FA Session Token，只有验证通过后才换发 JWT。

**2FA Setup & Verification Flow**

```mermaid
graph TD
    enable(["POST /auth/2fa/enable"])
    %% enable: Generate TOTP secret + QR code
    qr(["Display QR Code"])
    %% qr: User scans with authenticator app
    confirm{{"POST /auth/2fa/confirm"}}
    %% confirm: User enters 6-digit code to verify setup
    backup(["Generate Backup Codes"])
    %% backup: 10 one-time-use recovery codes
    active(["2FA Active"])
    login(["Login Attempt"])
    verify{{"POST /auth/2fa/verify"}}
    %% verify: Enter TOTP code or backup code
    granted(["Access Granted"])
    enable --> qr
    qr --> confirm
    confirm --> backup
    backup --> active
    login -->|"if 2FA enabled"| verify
    verify -->|"valid code"| granted
```

<!-- TfaService — TOTP Implementation -->
<!-- highlight lines: 3, 4, 5, 6, 27, 28, 29, 30 -->
```csharp
public class TfaService : ITfaService
{
    private const int SecretLength = 20;     // 160-bit secret
    private const int CodeLength = 6;        // 6-digit TOTP
    private const int TimeStep = 30;         // 30-second window
    private const int BackupCodeCount = 10;  // 10 backup codes

    public TfaSetupResult EnableTfa(string userId)
    {
        // 1. Generate random secret
        var secretBytes = RandomNumberGenerator.GetBytes(SecretLength);
        var secret = Base32Encoding.ToString(secretBytes);

        // 2. Generate QR code URI (otpauth:// format)
        var uri = $"otpauth://totp/SCRIPE:{userId}?secret={secret}&issuer=SCRIPE";

        // 3. Generate backup codes
        var backupCodes = Enumerable.Range(0, BackupCodeCount)
            .Select(_ => GenerateBackupCode())
            .ToList();

        return new TfaSetupResult(secret, uri, backupCodes);
    }

    public bool VerifyCode(string secret, string code)
    {
        // Validate TOTP with ±1 time step tolerance
        var totp = new Totp(Base32Encoding.ToBytes(secret),
            step: TimeStep, totpSize: CodeLength);

        return totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));
    }

    private static string GenerateBackupCode()
        => $"{Random.Shared.Next(10000000, 99999999)}"; // 8-digit
}
```

## 



| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> 

## 外部身份验证 (OAuth)

集成主流 OAuth 提供商，支持服务器端凭证校验。

| Provider | Auth Type | Token Validation | Config Key |
| --- | --- | --- | --- |
| Google | OAuth 2.0 / OpenID Connect | Google TokenInfo API | ExternalAuth:Google:ClientId |
| Facebook | OAuth 2.0 | Facebook Graph API /me | ExternalAuth:Facebook:AppId |
| Apple | Sign in with Apple | Apple public keys + JWT | ExternalAuth:Apple:ServiceId |
| Microsoft | OAuth 2.0 / MSAL | Microsoft Graph API | ExternalAuth:Microsoft:ClientId |

<!-- ExternalAuthService — Provider Validation -->
```csharp
public class ExternalAuthService : IExternalAuthService
{
    public async Task<ExternalUserInfo?> ValidateTokenAsync(
        string provider, string token)
    {
        return provider.ToLower() switch
        {
            "google" => await ValidateGoogleTokenAsync(token),
            "facebook" => await ValidateFacebookTokenAsync(token),
            "apple" => await ValidateAppleTokenAsync(token),
            "microsoft" => await ValidateMicrosoftTokenAsync(token),
            _ => throw new ArgumentException($"Unknown provider: {provider}")
        };
    }
}

// Returned user info for account linking/creation
public record ExternalUserInfo(
    string ProviderId,     // Provider's unique user ID
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Provider        // "google", "facebook", etc.
);
```

## OTP 系统 (动态口令)

用于邮箱、短信验证及密码重置流程。具备高强度随机生成和过期校验。

| OTP Purpose | Delivery | Length | Expiry | Max Attempts |
| --- | --- | --- | --- | --- |
| Email Verification | Email | 6 digits | 15 minutes | 3 |
| Phone Verification | SMS | 6 digits | 10 minutes | 3 |
| Password Reset | Email | 6 digits | 15 minutes | 3 |
| Rate Limit | Per IP | — | 60 seconds cooldown | 5 per hour |

<!-- OtpService — Code Generation & Verification -->
<!-- highlight lines: 10, 15, 16, 17, 30, 31 -->
```csharp
public class OtpService : IOtpService
{
    public async Task<string> GenerateAsync(
        string userId, OtpPurpose purpose, CancellationToken ct)
    {
        // 1. Invalidate any existing OTP for this user+purpose
        await _repository.InvalidateExistingAsync(userId, purpose, ct);

        // 2. Generate cryptographically random 6-digit code
        var code = RandomNumberGenerator.GetInt32(100000, 999999).ToString();

        // 3. Store hashed code (never store plaintext)
        var otpCode = new OtpCode
        {
            UserId = userId,
            Purpose = purpose,
            CodeHash = BCrypt.Net.BCrypt.HashPassword(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(15),
            RemainingAttempts = 3
        };

        await _repository.AddAsync(otpCode, ct);
        return code; // Return plaintext to send via email/SMS
    }

    public async Task<bool> VerifyAsync(
        string userId, string code, OtpPurpose purpose, CancellationToken ct)
    {
        var otp = await _repository.GetLatestAsync(userId, purpose, ct);
        if (otp is null || otp.ExpiresAt < DateTime.UtcNow) return false;
        if (otp.RemainingAttempts <= 0) return false;

        var isValid = BCrypt.Net.BCrypt.Verify(code, otp.CodeHash);
        if (!isValid)
        {
            otp.RemainingAttempts--;
            await _repository.SaveChangesAsync(ct);
            return false;
        }

        // Mark as used
        otp.UsedAt = DateTime.UtcNow;
        await _repository.SaveChangesAsync(ct);
        return true;
    }
}
```

## 身份模拟 (Impersonation)

超级管理员可切换至其他管理员的视角以排查问题，并保留了不可篡改的模拟者审计日志。

**Admin Impersonation Flow**

```mermaid
graph LR
    super(["SuperAdmin"])
    impersonate{{"POST /admins/{id}/impersonate"}}
    check["Security Checks"]
    %% check: Can't impersonate protected/superior admins
    token(["Issue Impersonation Token"])
    %% token: Claims of target + impersonator_id claim
    act(["Act as Target Admin"])
    stop(["POST /admins/stop-impersonation"])
    restore(["Restore Original Token"])
    super --> impersonate
    impersonate --> check
    check -->|"allowed"| token
    token --> act
    act --> stop
    stop --> restore
```

> [!CAUTION]
> 一项极高权限的操作，具有限制条件且无法模拟同级或拥有保护标签的账户。

## 会话管理

采用无状态 JWT 机制，不在服务器内存中保留用户会话，提高了并发性能。

| Token | Storage | Lifetime | Rotation |
| --- | --- | --- | --- |
| Access Token | Client memory (not localStorage) | 15 minutes | On refresh |
| Refresh Token | HttpOnly secure cookie or DB | 7 days | Single-use (rotate on use) |
| 2FA Session Token | Temporary in-memory | 5 minutes | One-time use |
| Impersonation Token | Client (replaces access) | Same as access | On stop-impersonation |

> [!TIP]
> 为获得最佳安全性，请配置通过 HttpOnly 且 SameSite=Strict 的 Cookie 来传输 Refresh Token。

## SSO 租户停用安全关卡

ExternalLoginCommandHandler 现在包含租户停用安全关卡。在 SSO/OIDC 身份验证后签发 JWT 之前，处理程序会检查管理员的租户状态。如果租户被停用或取消，登录将被拒绝并返回本地化错误，从而防止被停用的用户通过 SSO 绕过标准的登录检查。

> [!CAUTION]
> 如果没有这个关卡，SSO 用户可以通过外部身份提供商（例如 Google、Azure AD）进行身份验证并获得有效的 SCRIPE JWT，即使他们的租户已被停用或取消。这是一个已修复的关键安全漏洞。

## 通行密钥 (Passkeys / WebAuthn)

通行密钥使用公钥加密技术提供无密码身份验证机制。在注册期间，浏览器生成公钥-私钥对，将公钥和凭据ID发送给服务器，并将私钥安全地保存在设备的认证器中。在登录期间，服务器发布一个挑战，认证器使用私钥对其进行签名。

<!-- Passkey Registration Response Schema -->
```json
{
  "id": "AR9...xCQ",
  "rawId": "AR9...xCQ",
  "type": "public-key",
  "response": {
    "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwiY2hhbGxlbmdlIjoi...",
    "attestationObject": "o2NmbXRkbm9uZWdhdHRTdG10XGhhdXRoRGF0YVj...",
    "transports": ["internal", "hybrid"]
  }
}
```

## SAML 2.0 企业联合认证

SAML 2.0 通过在 SCRIPE（作为服务提供商）与企业身份提供商（IdP，如 Okta 或 Active Directory）之间联合身份验证，实现企业单点登录 (SSO)。握手利用使用 X.509 证书签名的基于 XML 的断言来验证身份并映射角色。

<!-- SAML AuthnRequest Payload Example -->
```xml
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    ID="_a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                    Version="2.0"
                    IssueInstant="2026-06-04T12:00:00Z"
                    Destination="https://idp.example.com/sso"
                    AssertionConsumerServiceURL="https://scripe.example.com/api/v1/auth/saml/acs/123">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://scripe.example.com/sp</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
</samlp:AuthnRequest>
```

## QR 码登录握手

QR 码登录允许用户通过使用已通过身份验证的移动应用程序扫描 QR 码，在 Web 客户端上立即进行身份验证。Web 客户端轮询会话状态，直到移动应用程序通过对会话令牌进行签名并将其与用户活动的会话凭据一起提交来确认会话。

**QR Login Handshake Flow**

```mermaid
graph TD
    req(["Web Client: POST /qr-login/session"])
    qr(["Render QR Code"])
    %% qr: Contains SessionId & TenantId
    poll{{"Web Client: Poll /qr-login/poll/{sessionId}"}}
    scan(["Mobile App: Scan QR Code"])
    confirm{{"Mobile App: POST /qr-login/confirm"}}
    %% confirm: Submits session signature + user JWT
    ok(["Poll Returns 200 Success"])
    %% ok: Issues new JWT to Web Client
    req --> qr
    qr --> poll
    qr -.-> scan
    scan --> confirm
    confirm --> ok
```

---

## See Also

- [安全概述](../../technical-docs/04-security)
- [数据保护](../../technical-docs/04-security)
- [API 安全](../../technical-docs/04-security)
- [身份验证 (Authentication)](../../technical-docs/03-features)



---

# 数据保护

租户隔离、静态与传输加密、字段级控制、ID 加密及 GDPR 合规。

SCRIPE 在每一层保护数据——从传输层加密到 ORM 级别的行数据隔离。

## 租户数据隔离

通过 EF Core 全局查询过滤器，所有的数据库读取均自动挂载租户限定条件。

**Multi-Layer Tenant Isolation**

```mermaid
graph TD
    req(["Incoming Request"])
    jwt(["JWT tenant_id Claim"])
    %% jwt: Extracted by TenantContextMiddleware
    scope{{"IDataScopeService"}}
    %% scope: Sets current tenant context
    filter(["EF Global Query Filter"])
    %% filter: WHERE TenantId = @currentTenantId
    data(["Tenant-Scoped Data Only"])
    req --> jwt
    jwt --> scope
    scope --> filter
    filter --> data
```

<!-- TenantContextMiddleware.cs -->
<!-- highlight lines: 11, 12, 13, 14 -->
```csharp
/// <summary>
/// Extracts tenant_id from JWT claims and sets it in IDataScopeService.
/// All subsequent DB queries are automatically scoped to this tenant.
/// </summary>
public class TenantContextMiddleware
{
    public async Task InvokeAsync(HttpContext context, IDataScopeService dataScopeService)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantClaim = context.User.FindFirst("tenant_id");
            if (tenantClaim != null && Guid.TryParse(tenantClaim.Value, out var tenantId))
            {
                dataScopeService.SetCurrentTenant(tenantId);
            }
        }

        await _next(context);
    }
}
```

<!-- DataScopeService — Scoping Mechanism -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15 -->
```csharp
public class DataScopeService : IDataScopeService
{
    private Guid? _currentTenantId;

    public Guid? CurrentTenantId => _currentTenantId;

    public void SetCurrentTenant(Guid tenantId)
        => _currentTenantId = tenantId;

    // Used by EF Core global query filter
    public Expression<Func<T, bool>> GetTenantFilter<T>()
        where T : ITenantAwareEntity
    {
        var tenantId = _currentTenantId
            ?? throw new UnauthorizedAccessException("No tenant context");
        return entity => entity.TenantId == tenantId;
    }
}
```

> [!CAUTION]
> IgnoreQueryFilters() 会绕过隔离系统，请必须配合 .Where(e => e.TenantId) 一起使用防范越权。

## ID 加密

可选将数据库的 Guid ID 进行 AES-256 加密后再返回给客户端，防止枚举攻击。

<!-- IdEncryptionService.cs -->
```csharp
/// <summary>
/// Obfuscates internal Guid IDs for external API responses.
/// Prevents enumeration attacks (incrementing IDs to discover resources).
/// Uses AES encryption with a per-tenant key.
/// </summary>
public class IdEncryptionService : IIdEncryptionService
{
    public string Encrypt(Guid id)
    {
        var bytes = id.ToByteArray();
        var encrypted = _aes.Encrypt(bytes);
        return Base64UrlEncoder.Encode(encrypted);
        // Output: "dGhpcyBpcyBhIHRlc3Q" (URL-safe, no padding)
    }

    public Guid Decrypt(string encryptedId)
    {
        var bytes = Base64UrlEncoder.Decode(encryptedId);
        var decrypted = _aes.Decrypt(bytes);
        return new Guid(decrypted);
    }
}
```

## 受限字段 (字段级安全)

FieldProjectionMiddleware 在 JSON 序列化阶段，拦截并擦除越权访问的敏感属性。

<!-- RestrictedFieldsAuthorizationFilter.cs -->
```csharp
/// <summary>
/// ASP.NET Core authorization filter that checks if the current user's role
/// has permission to view specific fields in the response.
/// Fields are configured per-role in the RolePermission entity.
/// </summary>
public class RestrictedFieldsAuthorizationFilter : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var roleId = context.HttpContext.User.FindFirst("role_id")?.Value;
        if (roleId is null) return;

        var restrictedFields = await _rolePermRepo
            .GetRestrictedFieldsAsync(Guid.Parse(roleId));

        if (restrictedFields.Any())
        {
            // Store in HttpContext.Items for response serializer
            context.HttpContext.Items["RestrictedFields"] = restrictedFields;
        }
    }
}

// In response serialization:
// Fields listed in RestrictedFields are replaced with "***" or omitted
```

## 感知租户的服务 (Tenant-Aware Services)

服务层通过注入 IDataScopeService 直接获取租户上下文，而不是依赖请求头。

| Service | Purpose | Key Methods |
| --- | --- | --- |
| ITenantGuardianService | Validates tenant hierarchy operations | ValidateHierarchy(), CanAccessChild(), CanCreateSubTenant() |
| ITenantQuotaService | Enforces resource limits per tenant | CheckAdminQuota(), CheckUserQuota(), CheckStorageQuota() |
| ITenantPasswordValidator | Tenant-level password policy enforcement | ValidateAsync() — checks min length, complexity, history |
| IAdminSecurityService | Protected admin operations | IsProtected(), CanTransfer(), ValidateTransfer() |

<!-- TenantGuardianService — Hierarchy Validation -->
<!-- highlight lines: 15, 16, 17, 18, 19 -->
```csharp
public class TenantGuardianService : ITenantGuardianService
{
    /// <summary>
    /// Validates that a tenant operation doesn't violate hierarchy rules:
    /// - Cannot create circular parent references
    /// - Cannot delete a tenant with active children
    /// - Cannot move a tenant under its own descendant
    /// </summary>
    public async Task<Result> ValidateHierarchy(
        Guid tenantId, Guid? newParentId, CancellationToken ct)
    {
        if (newParentId is null) return Result.Success();

        // Check for circular reference
        var ancestors = await GetAllAncestorsAsync(newParentId.Value, ct);
        if (ancestors.Contains(tenantId))
            return Result.Failure(new AppError(
                "Tenant.CircularReference",
                "Cannot set a descendant as parent — circular reference"
            ));

        return Result.Success();
    }
}
```

## 静态数据加密 (Data at Rest)

采用数据库级的 TDE 加密，并结合 ASP.NET Core Data Protection API 加密特定机密字段。

| Data Type | Protection | Where |
| --- | --- | --- |
| Passwords | BCrypt (work factor 12) | Database |
| OTP Codes | BCrypt hashed (never stored plaintext) | Database |
| Refresh Tokens | SHA-256 hashed | Database |
| 2FA Secrets | AES-256 encrypted | Database |
| Backup Codes | BCrypt hashed individually | Database |
| JWT Signing Key | HMAC-SHA256 or RSA key | appsettings (env var in prod) |
| Connection Strings | DPAPI or Azure Key Vault | appsettings / env vars |
| File Uploads | Tenant-scoped paths + ACL | Blob Storage |

## 传输中数据加密

强制 TLS 1.2+ 加密并在生产环境启用了 HSTS 策略。

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## GDPR 合规性

SCRIPE 提供 GDPR 合规机制，包含数据可移植性、被遗忘权、同意跟踪等。

### 🗑️ 被遗忘权 (Right to Delete)



### 📋 数据可移植性



### 🔒 同意管理



### 📊 合规审计追踪



### 🏢 查询过滤器作用域



### ⏰ 数据保留策略



---

## See Also

- [安全概述](../../technical-docs/04-security)
- [深入身份验证](../../technical-docs/04-security)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)



---

# API 安全

限流、CORS、输入验证、CSRF 保护、安全响应头及防重放攻击。

SCRIPE 的 API 面向互联网，其防御了多种常见的 Web 攻击向量。

## 限流 (Rate Limiting)

使用 ASP.NET Core 内置限流中间件提供 4 层网络防护策略。

<!-- RateLimitingConfiguration.cs -->
<!-- highlight lines: 8, 9, 14, 15, 23, 24, 32, 33 -->
```csharp
public static IServiceCollection AddRateLimitingConfiguration(
    this IServiceCollection services, IConfiguration configuration)
{
    var settings = configuration.GetSection("RateLimiting").Get<RateLimitingSettings>();
    
    services.AddRateLimiter(options =>
    {
        // 1. Global DDoS ceiling (1000 requests / minute)
        options.AddFixedWindowLimiter("Global", opt => {
            opt.PermitLimit = settings.GlobalLimit;
            opt.Window = TimeSpan.FromMinutes(1);
        });

        // 2. Per-IP general abuse protection (200 requests / minute)
        options.AddPolicy("PerIp", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new() {
                PermitLimit = settings.PerIpLimit,
                Window = TimeSpan.FromMinutes(1)
            });
        });

        // 3. Login brute-force protection (10 attempts / 5 minutes)
        options.AddPolicy("Login", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter($"login:{clientIp}", _ => new() {
                PermitLimit = settings.LoginLimit,
                Window = TimeSpan.FromMinutes(5)
            });
        });

        // 4. General per-user ceiling (300 requests / minute, sliding window)
        options.AddPolicy("per-user", context => {
            var userId = GetPartitionKey(context);
            return RateLimitPartition.GetSlidingWindowLimiter($"user:{userId}", _ => new() {
                PermitLimit = settings.PerUserLimit,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 6
            });
        });
        
        // Additional policies: read-api (200/min), mutation-api (30/min),
        // export-heavy (5/min), webhook (500/min), signup (3/hr),
        // phone-otp-send (3/15m), passkey-auth (5/15m), qr-poll (60/min)
    });
    return services;
}
```

| Policy Name | Window Type | Default Limit | Time Window | Partition Key |
| --- | --- | --- | --- | --- |
| Global | Fixed Window | 1,000 req | 1 minute | Per server |
| PerIp | Fixed Window | 200 req | 1 minute | Client IP |
| Login | Fixed Window | 10 req | 5 minutes | Client IP |
| read-api | Sliding Window | 200 req | 1 minute | User ID / IP |
| mutation-api | Sliding Window | 30 req | 1 minute | User ID / IP |
| per-user | Sliding Window | 300 req | 1 minute | User ID / IP |
| export-heavy | Fixed Window | 5 req | 1 minute | User ID / IP |
| webhook | Sliding Window | 500 req | 1 minute | Client IP |
| signup | Fixed Window | 3 req | 1 hour | Client IP |
| phone-otp-send | Fixed Window | 3 req | 15 minutes | Client IP |
| passkey-auth | Fixed Window | 5 req | 15 minutes | Client IP |
| qr-poll | Sliding Window | 60 req | 1 minute | QR Session ID |

## 跨域配置

严格控制 Allowed Origins 和 HTTP 谓词限制。

#### Development

<!-- CORS — Development Configuration -->
```csharp
// Development: Allow any origin for local testing
policy.WithOrigins(
    "http://localhost:3000",    // Next.js dev
    "http://localhost:5173",    // Vite dev
    "http://localhost:4200"     // Angular dev
)
.AllowAnyMethod()
.AllowAnyHeader()
.AllowCredentials()              // Required for cookies/SignalR
.WithExposedHeaders(
    "Content-Disposition",        // File downloads
    "X-Correlation-Id",           // Request tracing
    "X-Total-Count",              // Pagination
    "X-Request-Id"
);
```

#### Production

<!-- CORS — Production Configuration -->
```csharp
// Production: Whitelist specific origins only
var allowedOrigins = configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

policy.WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
    .WithHeaders(
        "Authorization",
        "Content-Type",
        "X-Correlation-Id",
        "X-CSRF-Token",
        "X-Request-Nonce"
    )
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromHours(1));
```

## CSRF 防护

得益于 Bearer 令牌及 SameSite=Strict 的机制，API 天然具备抗 CSRF 的特性。

<!-- CsrfMiddleware.cs -->
<!-- highlight lines: 19, 20, 32, 33, 34 -->
```csharp
/// <summary>
/// S0.15: Double-submit cookie pattern for CSRF protection.
/// Cookie: XSRF-TOKEN (NOT httpOnly — frontend JS reads it)
/// Header: X-CSRF-Token (frontend sends cookie value as header)
/// Uses CryptographicOperations.FixedTimeEquals for timing-attack safety.
/// </summary>
public class CsrfMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Skip safe methods, unauthenticated, SignalR/OIDC/SAML
        if (SafeMethod || !Authenticated || ExcludedPath)
        {
            EnsureCsrfCookie(context);
            await _next(context);
            return;
        }

        var cookieToken = context.Request.Cookies["XSRF-TOKEN"];
        var headerToken = context.Request.Headers["X-CSRF-Token"]
            .FirstOrDefault();

        if (string.IsNullOrEmpty(cookieToken) ||
            string.IsNullOrEmpty(headerToken))
        {
            // 403 CSRF_VALIDATION_FAILED
            return;
        }

        // Constant-time comparison — prevents timing attacks
        if (!CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(cookieToken),
            Encoding.UTF8.GetBytes(headerToken)))
        {
            // 403 CSRF_TOKEN_MISMATCH
            return;
        }

        await _next(context);
    }
}
```

## 防重放攻击

短暂访问令牌、单次使用及滚动刷新的令牌设计使得重放攻击难以奏效。

<!-- ReplayProtectionMiddleware.cs -->
<!-- highlight lines: 4, 16, 17, 24, 25, 32, 33 -->
```csharp
/// <summary>
/// P6.3: Request replay protection — MANDATORY on all authenticated mutations.
/// Frontend must send X-Request-Timestamp (epoch ms) + X-Request-Nonce (UUID).
/// Missing headers → 400 MISSING_REPLAY_HEADERS (no gradual rollout).
/// SignalR /hubs/ paths are excluded (library can't inject headers).
/// </summary>
public class ReplayProtectionMiddleware
{
    public async Task InvokeAsync(HttpContext context, ICacheService cache)
    {
        // Skip safe methods, /hubs/ paths, unauthenticated
        var timestamp = context.Request.Headers["X-Request-Timestamp"];
        var nonce = context.Request.Headers["X-Request-Nonce"];

        // MANDATORY — reject if missing
        if (string.IsNullOrEmpty(timestamp) || string.IsNullOrEmpty(nonce))
        {
            // 400 MISSING_REPLAY_HEADERS
            return;
        }

        // Validate timestamp freshness (±5 min clock skew)
        var drift = DateTimeOffset.UtcNow - requestTime;
        if (drift > TimeSpan.FromMinutes(5))
        {
            // 400 STALE_REQUEST
            return;
        }

        // Validate nonce uniqueness (cache TTL = 10 min)
        var exists = await cache.GetAsync<string>($"replay-nonce:{nonce}");
        if (exists is not null)
        {
            // 409 REQUEST_REPLAY_DETECTED
            return;
        }

        await cache.SetAsync(cacheKey, "1", TimeSpan.FromMinutes(10));
        await _next(context);
    }
}
```

## 输入验证 (Input Validation)

集成 FluentValidation 在 AstraFlow mediator 管道层进行数据清洗拦截。

| Attack Vector | Protection | Implementation |
| --- | --- | --- |
| SQL Injection | Parameterized queries (EF Core) | All queries go through LINQ → SQL — no raw SQL |
| XSS (Cross-Site Scripting) | HTML sanitization + output encoding | EmailHtmlSanitizer strips dangerous tags/attributes |
| Path Traversal | Path normalization + validation | DownloadService blocks ../ sequences |
| File Upload Attacks | Type, size, dimension validation | ImageService + FileService validate all uploads |
| Mass Assignment | DTO binding — no direct entity binding | Only explicitly mapped fields are accepted |
| JSON Injection | System.Text.Json (safe by default) | No Newtonsoft JsonConvert with TypeNameHandling |
| Backend Input Sanitization | InputSanitizationMiddleware | Strips HTML tags from ALL JSON string values on POST/PUT/PATCH/DELETE |
| Header Injection | ASP.NET Core built-in protection | Framework sanitizes response headers |
| Request Smuggling | Kestrel strict parsing | Rejects ambiguous Content-Length/Transfer-Encoding |

<!-- EmailHtmlSanitizer.cs — XSS Prevention -->
```csharp
/// <summary>
/// Sanitizes HTML content in email bodies to prevent XSS.
/// Uses allowlist approach — only safe tags/attributes permitted.
/// </summary>
public static class EmailHtmlSanitizer
{
    private static readonly HashSet<string> AllowedTags = new()
    {
        "p", "br", "b", "i", "u", "strong", "em", "a", "ul", "ol", "li",
        "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "td", "th",
        "span", "div", "img"
    };

    private static readonly HashSet<string> AllowedAttributes = new()
    {
        "href", "src", "alt", "class", "style", "target"
    };

    // Strips all tags/attributes not in allowlists
    // Removes: <script>, onclick=, javascript:, data:, etc.
}
```

## 安全响应头

注入 X-Content-Type-Options, X-Frame-Options 以及 CSP 等一系列标头。

| Header | Value | Purpose |
| --- | --- | --- |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Force HTTPS for 1 year |
| X-Content-Type-Options | nosniff | Prevent MIME-type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-XSS-Protection | 1; mode=block | Legacy XSS filter |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Restrict resource origins |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer leakage |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Disable unused browser features |
| Cache-Control | no-store, no-cache, must-revalidate | Prevent sensitive data caching |

> [!TIP]
> 使用 securityheaders.com 测试，默认配置应达到 A+ 评级。

---

## See Also

- [安全概述](../../technical-docs/04-security)
- [深入身份验证](../../technical-docs/04-security)
- [中间件管道 (Middleware Pipeline)](../../technical-docs/04-security)



---

# 中间件管道 (Middleware Pipeline)

按特定顺序执行的 11 个中间件组件——从异常拦截到字段投影过滤。

SCRIPE 的 HTTP 请求管道以严谨的次序进行排列。每一步都可以短路失败以阻断攻击。

## 管道概述

请求自顶向下流动。顺序不容有错——例如租户上下文必须在身份验证之后建立。

**Full Middleware Pipeline (Order of Execution)**

```mermaid
graph TD
    m1(["1. ForwardedHeaders"])
    %% m1: Real client IP from proxy
    m2["2. GlobalExceptionMiddleware"]
    %% m2: Catches all unhandled exceptions
    m3["3. Security Headers"]
    %% m3: HSTS, CSP, clickjacking prevention
    m4(["4. CorrelationIdMiddleware"])
    %% m4: Request correlation ID
    m5(["5. ObservabilityMiddleware"])
    %% m5: Distributed tracing & metrics
    m6["6. HTTPS Redirection"]
    %% m6: Redirect HTTP to HTTPS
    m7(["7. Response Compression"])
    %% m7: Brotli/Gzip compression
    m8["8. Request Localization"]
    %% m8: Sets culture info from headers
    m9["9. Static Files"]
    %% m9: Serves physical files
    m10["10. CORS"]
    %% m10: Cross-origin validation
    m11["11. Background Jobs Dashboard"]
    %% m11: Dashboard access control
    m12{{"12. Rate Limiter"}}
    %% m12: Request throttling
    m13(["13. Response Caching"])
    %% m13: Caching GET responses
    m14(["14. CacheHeadersMiddleware"])
    %% m14: ETag freshness check (304)
    m15(["15. CookieAuthMiddleware"])
    %% m15: Injects cookie token to header
    m16(["16. Authentication"])
    %% m16: JWT validation
    m17{{"17. CsrfMiddleware"}}
    %% m17: CSRF double-submit token check
    m18(["18. InputSanitizationMiddleware"])
    %% m18: Strips HTML from JSON values
    m19(["19. Authorization"])
    %% m19: Permission & role checks
    m20{{"20. MustChangePasswordMiddleware"}}
    %% m20: Forces change on temporary pass
    m21{{"21. ReplayProtectionMiddleware"}}
    %% m21: Nonce-based replay prevention
    m22(["22. TenantContextValidation"])
    %% m22: Scopes database to current tenant
    m23(["23. FieldProjectionMiddleware"])
    %% m23: Restricts fields by role
    m24(["24. RequestLoggingMiddleware"])
    %% m24: Logs request metadata with user info
    m25(["25. HealthChecks"])
    %% m25: System health check endpoints
    m26(["26. ETagMiddleware"])
    %% m26: ETag wrapping of controller execution
    m27(["27. Controllers"])
    %% m27: Executes business logic
    m28(["28. Prometheus Metrics"])
    %% m28: Prometheus scraping endpoint
    m29(["29. SignalR Hubs"])
    %% m29: Real-time updates transport
    m30(["30. YARP Gateway"])
    %% m30: Microservice reverse proxy
    m1 --> m2
    m2 --> m3
    m3 --> m4
    m4 --> m5
    m5 --> m6
    m6 --> m7
    m7 --> m8
    m8 --> m9
    m9 --> m10
    m10 --> m11
    m11 --> m12
    m12 --> m13
    m13 --> m14
    m14 --> m15
    m15 --> m16
    m16 --> m17
    m17 --> m18
    m18 --> m19
    m19 --> m20
    m20 --> m21
    m21 --> m22
    m22 --> m23
    m23 --> m24
    m24 --> m25
    m25 --> m26
    m26 --> m27
    m27 --> m28
    m28 --> m29
    m29 --> m30
```

## 1. 全局异常处理 (Global Exception Handler)

捕获 500 异常并在生产环境中隐蔽 Stack Trace，以防泄露系统内部结构。

<!-- GlobalExceptionMiddleware.cs -->
<!-- highlight lines: 3, 4, 14, 23, 32, 37, 42, 43 -->
```csharp
/// <summary>
/// Top-level exception handler. Catches ALL unhandled exceptions
/// and returns a structured error response instead of exposing stack traces.
/// Must be FIRST in the pipeline to catch errors from all middleware.
/// </summary>
public class GlobalExceptionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = 400;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "ValidationError",
                errors = ex.Errors.Select(e => new { e.PropertyName, e.ErrorMessage })
            });
        }
        catch (UnauthorizedAccessException)
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "Unauthorized",
                message = "Authentication required"
            });
        }
        catch (ForbiddenAccessException ex)
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(new { type = "Forbidden", ex.Message });
        }
        catch (NotFoundException ex)
        {
            context.Response.StatusCode = 404;
            await context.Response.WriteAsJsonAsync(new { type = "NotFound", ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception for {Path}", context.Request.Path);
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "InternalError",
                message = _env.IsDevelopment() ? ex.Message : "An error occurred",
                traceId = Activity.Current?.Id ?? context.TraceIdentifier
            });
        }
    }
}
```

## 2. 关联 ID (Correlation ID)

为所有分布式日志和审计附带 X-Correlation-ID 实现全链路追踪。

<!-- CorrelationIdMiddleware.cs -->
<!-- highlight lines: 15, 16, 18, 19, 21, 22, 23 -->
```csharp
/// <summary>
/// Assigns a unique correlation ID to every request for distributed tracing.
/// If the client sends X-Correlation-Id, it is reused; otherwise generated.
/// The correlation ID is:
///   1. Added to the response header
///   2. Stored in HttpContext.Items
///   3. Added to the logging scope (appears in all log entries)
/// </summary>
public class CorrelationIdMiddleware
{
    private const string HeaderName = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault()
            ?? Guid.NewGuid().ToString();

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers[HeaderName] = correlationId;

        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = correlationId
        }))
        {
            await _next(context);
        }
    }
}
```

## 3. 请求日志记录

使用 Serilog 捕获元数据，并对登录、密码修改等敏感接口隐去 Body 参数。

<!-- RequestLoggingMiddleware.cs -->
<!-- highlight lines: 10, 25, 26, 27, 31, 32, 33, 34 -->
```csharp
/// <summary>
/// Logs every HTTP request with structured data:
/// Method, Path, StatusCode, Duration, UserId, TenantId, IP, UserAgent.
/// Also creates audit log entries for state-changing requests.
/// </summary>
public class RequestLoggingMiddleware
{
    public async Task InvokeAsync(HttpContext context, IAuditService auditService)
    {
        var stopwatch = Stopwatch.StartNew();
        var originalBody = context.Response.Body;

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var statusCode = context.Response.StatusCode;
            var method = context.Request.Method;
            var path = context.Request.Path;
            var userId = context.User.FindFirst("sub")?.Value;
            var tenantId = context.User.FindFirst("tenant_id")?.Value;

            _logger.LogInformation(
                "{Method} {Path} → {StatusCode} ({Duration}ms) | User:{UserId} Tenant:{TenantId} IP:{IP}",
                method, path, statusCode, stopwatch.ElapsedMilliseconds,
                userId, tenantId, context.Connection.RemoteIpAddress);

            // Create audit entry for non-GET requests
            if (method != "GET" && userId != null)
            {
                await auditService.LogAsync(new AuditEntry
                {
                    Action = $"{method} {path}",
                    UserId = userId,
                    TenantId = tenantId,
                    StatusCode = statusCode,
                    Duration = stopwatch.ElapsedMilliseconds,
                    IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                    UserAgent = context.Request.Headers.UserAgent.ToString()
                });
            }
        }
    }
}
```

## 4. Cookie 转 Bearer 令牌

抽取前端传来的 HttpOnly Cookie 注入到 Authorization 标头中供后续鉴权。

<!-- CookieAuthMiddleware.cs -->
<!-- highlight lines: 14, 15, 17, 18, 20 -->
```csharp
/// <summary>
/// Fallback authentication middleware that reads JWT from HttpOnly cookie
/// when the Authorization header is missing.
/// This supports browser-based flows where cookies are more secure than
/// storing tokens in localStorage.
/// </summary>
public class CookieAuthMiddleware
{
    private const string CookieName = "scripe-auth";

    public async Task InvokeAsync(HttpContext context)
    {
        // Only activate if no Authorization header present
        if (!context.Request.Headers.ContainsKey("Authorization"))
        {
            var token = context.Request.Cookies[CookieName];
            if (!string.IsNullOrEmpty(token))
            {
                // Set Authorization header from cookie
                context.Request.Headers.Authorization = $"Bearer {token}";
            }
        }
        await _next(context);
    }
}
```

## 5. 租户上下文 (Tenant Context)

最关键的一步，提取租户 ID 确立全局数据的请求边界限制。

> [!NOTE]
> 此中间件如果先于验证中间件注册，将会因为无法获取令牌而导致整站崩溃。

## 7. 字段投影限制 (Field Projection)

清理响应 JSON，移除该用户角色无权访问的数据字段。

<!-- FieldProjectionMiddleware.cs -->
<!-- highlight lines: 21, 22, 23, 24, 25 -->
```csharp
/// <summary>
/// Filters response JSON to only include fields the user's role permits.
/// Uses RestrictedFields from role configuration.
/// Runs AFTER the controller has produced the response.
/// </summary>
public class FieldProjectionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Capture the response body
        var originalBodyStream = context.Response.Body;
        using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await _next(context);

        // Read the response
        memoryStream.Seek(0, SeekOrigin.Begin);
        var responseBody = await new StreamReader(memoryStream).ReadToEndAsync();

        // Apply field filtering if restricted fields are set
        if (context.Items.TryGetValue("RestrictedFields", out var fields)
            && fields is HashSet<string> restrictedFields)
        {
            responseBody = FilterJsonFields(responseBody, restrictedFields);
        }

        // Write filtered response
        var bytes = Encoding.UTF8.GetBytes(responseBody);
        await originalBodyStream.WriteAsync(bytes);
    }
}
```

## 6. 缓存标头控制

针对 API 下发 no-cache；针对静态文件下发 max-age 和 ETag。

<!-- CacheHeadersMiddleware.cs -->
<!-- highlight lines: 13, 14, 17, 21, 22, 23, 24 -->
```csharp
/// <summary>
/// Implements conditional caching with ETag support:
/// 1. Computes ETag (MD5 hash of response body)
/// 2. Handles If-None-Match → returns 304 Not Modified
/// 3. Sets Cache-Control headers based on endpoint configuration
/// </summary>
public class CacheHeadersMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        if (context.Request.Method == "GET" &&
            context.Response.StatusCode == 200)
        {
            // Compute ETag from response body
            var etag = ComputeETag(context.Response);
            context.Response.Headers.ETag = etag;

            // Check If-None-Match from client
            var clientETag = context.Request.Headers.IfNoneMatch.FirstOrDefault();
            if (clientETag == etag)
            {
                context.Response.StatusCode = 304; // Not Modified
                context.Response.ContentLength = 0;
                return;
            }
        }
    }
}
```

## 可观测性中间件 (Observability)

汇集 OpenTelemetry 链路与指标给 Prometheus 拉取使用。

<!-- ObservabilityMiddleware.cs -->
<!-- highlight lines: 9, 10, 12, 13, 20, 21, 36, 37 -->
```csharp
/// <summary>
/// Enriches distributed traces and metrics for monitoring:
/// 1. Adds custom tags to Activity (OpenTelemetry span)
/// 2. Records request duration histogram
/// 3. Increments request counter by status code
/// </summary>
public class ObservabilityMiddleware
{
    private static readonly Histogram<double> RequestDuration =
        Meters.Default.CreateHistogram<double>("http.request.duration", "ms");

    private static readonly Counter<long> RequestCount =
        Meters.Default.CreateCounter<long>("http.request.count");

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var activity = Activity.Current;

        activity?.SetTag("tenant.id", context.User.FindFirst("tenant_id")?.Value);
        activity?.SetTag("user.id", context.User.FindFirst("sub")?.Value);

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var tags = new TagList
            {
                { "http.method", context.Request.Method },
                { "http.status_code", context.Response.StatusCode },
                { "http.route", context.GetEndpoint()?.DisplayName }
            };

            RequestDuration.Record(stopwatch.Elapsed.TotalMilliseconds, tags);
            RequestCount.Add(1, tags);
        }
    }
}
```

## 注册顺序

由 Program.cs 控制的核心排列顺序。

<!-- Program.cs — Middleware Pipeline Registration -->
<!-- highlight lines: 4, 5, 14, 18, 19, 23, 24, 26, 27 -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseForwardedHeadersConfiguration();                // 1. Forwarded headers
app.UseMiddleware<GlobalExceptionMiddleware>();        // 2. Catch all errors
app.UseSecurityConfiguration(configuration);           // 3. Security headers (HSTS, etc.)
app.UseCorrelationId();                                // 4. Request tracing
app.UseObservabilityMiddleware();                      // 5. OpenTelemetry metrics/traces
app.UseResponseCompression();                          // 6. Response compression
app.UseRequestLocalization(locOptions);                // 7. Request localization
app.UseStaticFiles(staticFileOptions);                 // 8. Physical files host
app.UseCorsConfiguration(app.Environment);             // 9. CORS
app.UseBackgroundJobsConfiguration(configuration);      // 10. Hangfire/Quartz dashboard
app.UseRateLimitingConfiguration(configuration);       // 11. Rate limiting
app.UseResponseCaching();                              // 12. Response caching
app.UseMiddleware<CacheHeadersMiddleware>();           // 13. Cache headers
app.UseCookieAuth();                                   // 14. Cookie auth fallback
app.UseAuthentication();                               // 15. JWT authentication
app.UseCsrfProtection();                               // 16. CSRF validation
app.UseInputSanitization();                            // 17. HTML tag striping
app.UseAuthorization();                                // 18. RBAC validation
app.UseMiddleware<MustChangePasswordMiddleware>();     // 19. Force pass change
app.UseReplayProtection();                             // 20. Request replay protection
app.UseTenantContextValidation();                      // 21. Tenant context check
app.UseMiddleware<FieldProjectionMiddleware>();        // 22. Field-level security
app.UseRequestLogging();                               // 23. Request logging (after auth)
app.MapHealthCheckEndpoints();                         // 24. Health checks
app.UseMiddleware<ETagMiddleware>();                   // 25. ETag generation
app.MapControllers();                                  // 26. REST controllers
app.MapPrometheusScrapingEndpoint("/metrics");         // 27. Prometheus metrics
app.MapSignalRHubs();                                  // 28. SignalR hubs
app.UseGatewayConfiguration(configuration);            // 29. YARP Gateway proxy
app.Run();
```

> [!WARNING]
> 轻易更改中间件顺序将导致不可预知的安全真空或级联崩溃。

## 中间件清单摘要

| # | Middleware | Purpose | Short-Circuits? | Scope |
| --- | --- | --- | --- | --- |
| 1 | ForwardedHeaders | Reads client IP from reverse proxy headers | No | All requests |
| 2 | GlobalExceptionMiddleware | Structured error responses | On exception | All requests |
| 3 | Security Headers | HSTS, CSP, clickjacking prevention | No | All requests |
| 4 | CorrelationIdMiddleware | Distributed tracing via X-Correlation-Id | No | All requests |
| 5 | ObservabilityMiddleware | Metrics + OpenTelemetry enrichment | No | All requests |
| 6 | HTTPS Redirection | Forces HTTP to HTTPS redirection | On redirect | Production only |
| 7 | Response Compression | Brotli + Gzip compression | No | All requests |
| 8 | Request Localization | Sets culture info from Accept-Language | No | All requests |
| 9 | Static Files | Serves physical files from /api/files | On file match | Matching paths |
| 10 | CORS | Cross-origin request validation | On invalid origin | Cross-origin |
| 11 | Background Jobs Dashboard | Dashboard UI endpoint access control | On endpoint match | Dashboard path |
| 12 | Rate Limiter | Request throttling | On rate limit exceeded (429) | Configurable |
| 13 | Response Caching | GET query response caching | On cache hit | GET requests |
| 14 | CacheHeadersMiddleware | ETag conditional 304 checks | On cache hit (304) | GET requests |
| 15 | CookieAuthMiddleware | Cookie-to-Bearer fallback token injection | No | Without Auth header |
| 16 | Authentication | JWT token signature validation | No (sets User) | All requests |
| 17 | CsrfMiddleware | Double-submit cookie CSRF validation | On invalid token (403) | Mutations |
| 18 | InputSanitizationMiddleware | Strips HTML tags from JSON string properties | No | POST/PUT/PATCH/DELETE |
| 19 | Authorization | Permission/role checks | On denied (403) | Attributed endpoints |
| 20 | MustChangePasswordMiddleware | Blocks standard requests if mcp claim set | On restriction (403) | Needs password change |
| 21 | ReplayProtectionMiddleware | Nonce-based replay prevention | On duplicate nonce (409) | Mutations with nonce |
| 22 | TenantContextValidation | Scopes database context to current tenant ID | On invalid context (403) | Tenant-scoped |
| 23 | FieldProjectionMiddleware | Filters response fields by role permissions | No | GET responses |
| 24 | RequestLoggingMiddleware | Logs request metadata + audits (after auth) | No | All requests |
| 25 | HealthChecks | System health check endpoints | On match | Matching paths |
| 26 | ETagMiddleware | Computes and sets ETag headers | No | GET requests |
| 27 | Controllers | Executes endpoint business logic | Yes | Endpoint match |
| 28 | Prometheus Metrics | Exposes metrics for scraping | On match | Metrics path |
| 29 | SignalR Hubs | Real-time updates websocket hubs | On match | Hub paths |
| 30 | YARP Gateway | Microservice reverse proxy | On match | Gateway mode only |

---

## See Also

- [API 安全](../../technical-docs/04-security)
- [后端架构](../../technical-docs/02-architecture)
- [深入身份验证](../../technical-docs/04-security)



---

# 审计与合规 (Audit & Compliance)

由拦截器、实体跟踪驱动的完整审计管道，支持 SignalR 流式推送和导出。

审计系统自动化记录了每个数据库操作并生成无法篡改的历史证据。

## 审计架构

涉及 EF Core 拦截器机制、AstraFlow mediator 行为拦截以及请求日志跟踪。

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    logging(["RequestLoggingMiddleware"])
    %% logging: Logs method, path, duration, user
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: Captures entity changes (before/after)
    service(["IAuditService"])
    db(["AuditLog Table"])
    hub(["AuditHub (SignalR)"])
    %% hub: Real-time streaming to dashboard
    req --> logging
    logging --> service
    interceptor --> service
    service -->|"persist"| db
    service -->|"broadcast"| hub
```

## 审计日志实体结构

<!-- AuditLog Entity — Database Schema -->
```csharp
/// <summary>
/// Represents a single audit log entry in the database.
/// Captures WHO did WHAT to WHICH entity, WHEN, and from WHERE.
/// </summary>
public class AuditLog : Entity<Guid>
{
    public string UserId { get; set; }        // Who performed the action
    public string? UserName { get; set; }      // Display name
    public string Action { get; set; }         // CRUD operation type
    public string EntityName { get; set; }     // Entity type (Admin, User, etc.)
    public string? EntityId { get; set; }      // ID of affected entity
    public string? OldValues { get; set; }     // JSON: values before change
    public string? NewValues { get; set; }     // JSON: values after change
    public string? AffectedColumns { get; set; } // JSON: list of changed columns
    public string? IpAddress { get; set; }     // Client IP
    public string? UserAgent { get; set; }     // Browser/client info
    public DateTime Timestamp { get; set; }    // UTC timestamp
    public Guid? TenantId { get; set; }        // Tenant scope
    public string? CorrelationId { get; set; } // Request correlation ID
    public int? StatusCode { get; set; }       // HTTP status code
    public long? Duration { get; set; }        // Request duration (ms)
    public string? RequestPath { get; set; }   // API endpoint path
    public string? RequestMethod { get; set; } // HTTP method
}
```

| Field | Type | Indexed | Purpose |
| --- | --- | --- | --- |
| UserId | string | ✅ | Quick lookup by user |
| Action | string | ✅ | Filter by CRUD type |
| EntityName | string | ✅ | Filter by entity type |
| Timestamp | DateTime | ✅ | Date range queries |
| TenantId | Guid? | ✅ | Tenant isolation |
| CorrelationId | string? | ✅ | Distributed tracing |
| OldValues | string? (JSON) | — | Change tracking |
| NewValues | string? (JSON) | — | Change tracking |

## 实体变更拦截器

在 SaveChanges 之前，AuditableEntityInterceptor 计算新旧快照数据并转换为 JSON。

<!-- AuditableEntityInterceptor — Change Tracking -->
<!-- highlight lines: 13, 17, 18, 19, 20, 33, 34, 35, 36, 37, 38 -->
```csharp
/// <summary>
/// EF Core interceptor that captures entity changes before SaveChanges.
/// For each Modified or Deleted entity, records old/new values.
/// </summary>
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct)
    {
        var context = eventData.Context!;
        var auditEntries = new List<AuditEntry>();

        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Unchanged) continue;

            var auditEntry = new AuditEntry
            {
                EntityName = entry.Entity.GetType().Name,
                EntityId = entry.Property("Id").CurrentValue?.ToString(),
                Action = entry.State.ToString(), // Added, Modified, Deleted
                UserId = _currentUser.GetUserId(),
                Timestamp = DateTime.UtcNow,
            };

            foreach (var property in entry.Properties)
            {
                if (entry.State == EntityState.Added)
                {
                    auditEntry.NewValues
                        = property.CurrentValue;
                }
                else if (entry.State == EntityState.Modified && property.IsModified)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                    auditEntry.NewValues
                        = property.CurrentValue;
                    auditEntry.AffectedColumns.Add(property.Metadata.Name);
                }
                else if (entry.State == EntityState.Deleted)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                }
            }

            auditEntries.Add(auditEntry);
        }

        // Save audit entries via IAuditService
        _auditService.EnqueueAsync(auditEntries);

        return base.SavingChangesAsync(eventData, result, ct);
    }
}
```

## SignalR 实时大屏流

审计日志会在触发的毫秒内推送到管理员的前端控制台中。

#### AuditHub (Backend)

<!-- AuditHub.cs — SignalR Hub -->
```csharp
/// <summary>
/// SignalR hub for real-time audit log streaming.
/// Clients join tenant-specific groups for scoped updates.
/// </summary>
[Authorize]
public class AuditHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        if (tenantId != null)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, tenantId);
        }
        await base.OnConnectedAsync();
    }
}

// In IAuditService — broadcast after persisting
public async Task LogAsync(AuditEntry entry)
{
    await _dbContext.AuditLogs.AddAsync(entry.ToAuditLog());
    await _dbContext.SaveChangesAsync();

    // Broadcast to tenant group in real-time
    await _hubContext.Clients
        .Group(entry.TenantId.ToString())
        .SendAsync("AuditLogCreated", entry.ToDto());
}
```

#### Frontend Listener

<!-- useAuditStream.ts — Frontend Hook -->
```typescript
// Frontend hook for real-time audit log streaming
export function useAuditStream() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const connection = useSignalR(); // From SignalRProvider

  useEffect(() => {
    connection?.on("AuditLogCreated", (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, 100)); // Keep latest 100
    });

    return () => connection?.off("AuditLogCreated");
  }, [connection]);

  return logs;
}
```

## 审计数据导出

用于企业存档、Excel 加工和 PDF 文件合规性归档。

| Export Format | Service | Features |
| --- | --- | --- |
| CSV | CsvExportService | Lightweight, spreadsheet-compatible, UTF-8 BOM for Excel |
| Excel (.xlsx) | ExcelExportService | Formatted headers, auto-width columns, color-coded rows |
| PDF | PdfExportService | Branded header, summary stats, pagination, A4 landscape |

<!-- ExportService — Common Interface -->
```csharp
public interface IExportService
{
    Task<byte[]> ExportAsync<T>(
        IEnumerable<T> data,
        ExportOptions options,
        CancellationToken ct = default);
}

public class ExportOptions
{
    public string Title { get; set; } = "Export";
    public string[] Columns { get; set; } = Array.Empty<string>();
    public string DateFormat { get; set; } = "yyyy-MM-dd HH:mm:ss";
    public bool IncludeHeaders { get; set; } = true;
    public string? WatermarkText { get; set; }     // PDF only
    public string? BrandingLogoPath { get; set; }   // PDF only
}
```

## 查询与导出 API

高性能的数据筛查查询端点，仅限授权的审计员或管理层使用。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | 分页过滤查询。 | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | 导出 CSV 数据格式。 | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | 导出 Excel 格式。 | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | 导出带水印的 PDF 文档。 | Admin + audit.export | -- |

<!-- Search Audit Logs — Query Parameters -->
```json
GET /api/v1/audit?
  userId=a1b2c3d4...
  &action=Modified
  &entityName=Admin
  &from=2026-01-01T00:00:00Z
  &to=2026-02-20T23:59:59Z
  &search=password
  &page=1
  &pageSize=25
  &sortBy=timestamp
  &sortDirection=desc
```

## 合规功能清单

### 📝 完整可追溯



### 🔒 不可变日志



### 🏢 租户数据隔离



### 📊 自动保留策略清理



### 🔍 高速检索



### 📡 实时推送



---

## See Also

- [安全概述](../../technical-docs/04-security)
- [中间件管道 (Middleware Pipeline)](../../technical-docs/04-security)
- [数据保护](../../technical-docs/04-security)



---

# 单点登录 (SSO)

OIDC 身份验证，外部身份绑定及 OAuth 应用集成。

SCRIPE 系统支持基于 OIDC 协议的外部提供商进行身份验证，并通过 OAuth 应用安全下发凭证。系统完美融合了租户隔离机制与严格的 PKCE 安全保护。

## How SSO Works

SCRIPE uses the Authorization Code Flow with PKCE (Proof Key for Code Exchange) for SSO. This is the most secure OAuth2 flow, recommended by the OAuth 2.1 specification for all client types.

### Step 1: 1. Provider Discovery

The login page fetches available SSO providers via GET /auth/oidc/providers/admin. Only enabled providers for the current login context (admin/user) are returned.

### Step 2: 2. PKCE Challenge

When the user clicks an SSO button, the frontend calls POST /auth/oidc/challenge. The backend generates a code_verifier, computes the code_challenge (SHA-256), and returns the authorization URL.

### Step 3: 3. IdP Redirect

The frontend stores PKCE state (code_verifier, state, providerId) in sessionStorage, then redirects the user to the external IdP's authorization endpoint.

### Step 4: 4. User Authentication

The user authenticates at the external IdP (Azure AD, Google, Okta, etc.) and grants consent for the requested scopes.

### Step 5: 5. Callback & Token Exchange

The IdP redirects to /sso/callback with an authorization code. The frontend retrieves PKCE state from sessionStorage, validates the state parameter, and calls POST /auth/oidc/callback. The backend exchanges the code for tokens using the code_verifier.

## PKCE Security Model

PKCE prevents authorization code interception attacks by ensuring that only the client that initiated the flow can exchange the code. The code_verifier is never sent over the network — only its SHA-256 hash (code_challenge) is sent during the challenge step.

| Component | Purpose |
| --- | --- |
| code_verifier | Cryptographically random string stored in sessionStorage |
| code_challenge | SHA-256 hash of the code_verifier sent to the IdP |
| state | CSRF protection — verified on callback |
| Authorization Code | One-time code from IdP, exchanged server-side |

## Identity Provider Entity

The IdentityProvider entity stores all OIDC configuration for an external IdP. Each provider is optionally scoped to a tenant (TenantId = null means system-wide).

| Field | Type | Description |
| --- | --- | --- |
| Name | string(100) | Human-readable provider name (e.g., 'Corporate Azure AD') |
| Slug | string(50) | URL-safe identifier, unique per tenant |
| Protocol | string(30) | Authentication protocol: oidc, oauth2, saml (future) |
| TenantId | Guid? | Null = system-wide; set = tenant-specific provider |
| Authority | string(500) | OIDC issuer URL for discovery document |
| ClientId | string(200) | OAuth2 client_id registered with the provider |
| ClientSecretEncrypted | string(500) | AES-encrypted secret, never returned to frontend |
| Scopes | string(1000) | OAuth2 scopes (default: openid profile email) |
| ClaimMappingJson | string(2000) | JSON mapping external claims to SCRIPE claims |
| EnabledForAdmins | bool | Show on admin login page |
| EnabledForUsers | bool | Show on user login page |
| ButtonColor | string(50) | CSS color for branded login button |
| ButtonLabel | string(200) | Custom button text |
| DisplayOrder | int | Sort order on the login page |

## 身份绑定处理机制

Before SSO login works, a SCRIPE admin/user must link their account to the external identity. This creates an ExternalLogin record mapping the provider's subject ID to the SCRIPE account.

1. Admin signs in with username/password
2. Navigates to Profile → Security → External Logins
3. Clicks 'Link External Account' for the desired provider
4. Completes OIDC authentication with the external IdP
5. SCRIPE creates an ExternalLogin record linking the provider identity to the admin
6. From now on, the admin can sign in using the SSO button on the login page

## OAuth Applications

OAuth Applications are third-party apps that authenticate against SCRIPE as an OIDC server. Each app gets a Client ID and Client Secret, with configurable redirect URIs, scopes, and PKCE enforcement.

| Field | Description |
| --- | --- |
| Application Name | Display name for the third-party app |
| Client ID | Auto-generated unique identifier |
| Client Secret | Auto-generated secret (shown only once on creation) |
| Client Type | Confidential (server-side) or Public (SPA/mobile) |
| Redirect URIs | Allowed callback URLs |
| Allowed Scopes | openid, profile, email, roles (configurable) |
| PKCE Required | Enforce Proof Key for Code Exchange |

## Claim Mapping

When an external IdP uses non-standard claim names, the ClaimMappingJson field maps them to SCRIPE's expected claims. If null, standard OIDC claim names (sub, email, name) are used.

```json
{
  "sub": "oid",
  "email": "preferred_username",
  "name": "display_name",
  "given_name": "first_name",
  "family_name": "last_name"
}
```

## Tenant Scoping

Identity Providers are tenant-scoped via the TenantId column. Providers with null TenantId are system-wide (available to all tenants). The backend automatically filters providers by the current admin's tenant context.

> [!NOTE]
> Host admins can manage any tenant's SSO providers by using the 'Enter Tenant World' feature from the Tenants page. This scopes all API calls to the target tenant without needing to log in as that tenant's admin.

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/oidc/providers/admin` | [List SSO providers for admin login] | Public | -- |
| `GET` | `/api/v1/auth/oidc/providers/user` | [List SSO providers for user login] | Public | -- |
| `POST` | `/api/v1/auth/oidc/challenge` | [Generate PKCE authorization URL] | Public | -- |
| `POST` | `/api/v1/auth/oidc/callback` | [Exchange auth code for linked account] | Public | -- |
| `GET` | `/api/v1/IdentityProviders` | [List identity providers (CRUD)] | Required | `identity_providers.view` |
| `POST` | `/api/v1/IdentityProviders` | [Create identity provider] | Required | `identity_providers.create` |
| `PUT` | `/api/v1/IdentityProviders/{id}` | [Update identity provider] | Required | `identity_providers.update` |
| `DELETE` | `/api/v1/IdentityProviders/{id}` | [Delete identity provider] | Required | `identity_providers.delete` |
| `POST` | `/api/v1/IdentityProviders/{id}/test` | [Test OIDC connection] | Required | `identity_providers.update` |
| `GET` | `/api/v1/OAuthApplications` | [List OAuth applications (CRUD)] | Required | `oauth_apps.view` |
| `POST` | `/api/v1/OAuthApplications` | [Create OAuth application] | Required | `oauth_apps.create` |
| `POST` | `/api/v1/OAuthApplications/{id}/regenerate-secret` | [Regenerate client secret] | Required | `oauth_apps.update` |

---

## See Also

- [深入身份验证](../../technical-docs/04-security)
- [API 安全](../../technical-docs/04-security)
- [SSO 与 OAuth 服务器 (Keycloak 的企业级替代方案)](../../technical-docs/03-features)



---

# API 参考手册

全面的 REST API 接口文档，包含调用格式、请求返回样例及限流防范说明。

SCRIPE 所有端点均以标准 JSON 承载。除公开路由外，所有访问强制要求具备有效的 JWT Bearer 令牌鉴权。我们通过统一封装的格式返回响应。

## API 基础约定

| Property | Value |
| --- | --- |
| Base URL | https://localhost:5001/api/v1 |
| API Versioning | URL path versioning (/api/v1/) |
| Content Type | application/json |
| Authentication | Bearer JWT token in Authorization header |
| Rate Limiting | 100 requests/minute per IP |
| Swagger UI | https://localhost:5001/swagger |

## 认证及权限换发端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/auth/login` | [Authenticate user with email/password] | None | -- |
| `POST` | `/auth/refresh` | [Refresh access token using refresh token] | Refresh Token | -- |
| `POST` | `/auth/logout` | [Invalidate refresh token and end session] | Bearer | -- |
| `POST` | `/auth/verify-2fa` | [Verify two-factor authentication OTP] | Partial | -- |
| `POST` | `/auth/forgot-password` | [Send password reset email] | None | -- |
| `POST` | `/auth/reset-password` | [Reset password with token] | None | -- |
| `GET` | `/auth/me` | [Get current authenticated user] | Bearer | -- |

## 管理员运维操作端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admin` | [List admins with pagination/search] | admin.read | -- |
| `POST` | `/admin` | [Create a new admin user] | admin.create | -- |
| `GET` | `/admin/{id}` | [Get admin by ID with roles] | admin.read | -- |
| `PUT` | `/admin/{id}` | [Update admin details] | admin.update | -- |
| `DELETE` | `/admin/{id}` | [Soft-delete admin] | admin.delete | -- |
| `PUT` | `/admin/{id}/block` | [Block/unblock admin account] | admin.block | -- |
| `POST` | `/admin/{id}/impersonate` | [Impersonate admin user] | admin.impersonate | -- |

## 前端用户端操作端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/users` | [List users (tenant-scoped)] | users.read | -- |
| `POST` | `/users` | [Create user] | users.create | -- |
| `GET` | `/users/{id}` | [Get user details] | users.read | -- |
| `PUT` | `/users/{id}` | [Update user] | users.update | -- |
| `DELETE` | `/users/{id}` | [Soft-delete user] | users.delete | -- |
| `PUT` | `/users/{id}/block` | [Block/unblock user] | users.block | -- |
| `PUT` | `/users/{id}/avatar` | [Upload user avatar] | users.update | -- |

## RBAC 授权控制端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/roles` | [List roles (tenant-scoped)] | roles.read | -- |
| `POST` | `/roles` | [Create custom role] | roles.create | -- |
| `GET` | `/roles/{id}` | [Get role with permissions] | roles.read | -- |
| `PUT` | `/roles/{id}` | [Update role] | roles.update | -- |
| `PUT` | `/roles/{id}/permissions` | [Assign permissions to role] | roles.assign | -- |
| `DELETE` | `/roles/{id}` | [Delete role] | roles.delete | -- |

## 多租户管控端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/tenants` | [List tenants] | tenants.read | -- |
| `POST` | `/tenants` | [Create tenant] | tenants.create | -- |
| `GET` | `/tenants/{id}` | [Get tenant details + settings] | tenants.read | -- |
| `PUT` | `/tenants/{id}` | [Update tenant] | tenants.update | -- |
| `PUT` | `/tenants/{id}/logo` | [Upload tenant logo] | tenants.update | -- |
| `PUT` | `/tenants/{id}/settings` | [Update tenant settings] | tenants.settings | -- |

## 系统辅助接口集群

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/dashboard/stats` | [Dashboard KPI statistics] | dashboard.stats | -- |
| `GET` | `/dashboard/charts` | [Chart data (users over time)] | dashboard.charts | -- |
| `GET` | `/audit` | [Search audit logs] | audit.read | -- |
| `GET` | `/audit/export` | [Export audit logs (CSV/PDF)] | audit.export | -- |
| `GET` | `/menus` | [Get menu tree] | menus.read | -- |
| `POST` | `/menus` | [Create menu item] | menus.create | -- |
| `PUT` | `/menus/reorder` | [Reorder menu items] | menus.reorder | -- |
| `GET` | `/notifications` | [List notifications] | Bearer | -- |
| `PUT` | `/notifications/{id}/read` | [Mark notification read] | Bearer | -- |
| `GET` | `/recycle-bin` | [List soft-deleted items] | recycleBin.read | -- |
| `PUT` | `/recycle-bin/{id}/restore` | [Restore deleted item] | recycleBin.restore | -- |
| `GET` | `/health` | [Health check (liveness)] | None | -- |

## 统一响应信封格式 (Envelope)

#### Success Response

```json
{
  "isSuccess": true,
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Operation completed successfully",
  "statusCode": 200
}
```

#### Error Response

```json
{
  "isSuccess": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already taken" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ],
  "statusCode": 400
}
```

#### Paginated Response

```json
{
  "isSuccess": true,
  "data": {
    "items": [...],
    "totalCount": 250,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 25,
    "hasPreviousPage": false,
    "hasNextPage": true
  },
  "statusCode": 200
}
```

> [!TIP]
> 在开发环境下，所有接口的直观定义和在线测试调试沙盒可以通过 /swagger 直接访问体验。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [数据流](../../technical-docs/02-architecture)



---

# 管理端认证 API

运营面板专属：登录请求、令牌置换、注销退出、2FA 两步验证及账户审计信息获取。

支撑 SCRIPE 平台内部人员日常运作的核心大门。所有请求前缀为 /api/v1/auth。

## 请求基础信息

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## 管理员登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | 使用邮箱与密码核验。校验无误即签发访问令牌和加密的刷新令牌。 | None | -- |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## 刷新访问令牌

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | 交换合法的长效刷新令牌，获取新一套令牌。采用一次性置换 (Single-use rotation) 设计。 | None (uses refresh token) | -- |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## 安全注销

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | 作废服务器数据库内当前账户对应的所有 Refresh Token。 | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## 2FA 双因素强制认证

利用 TOTP (兼容 Google/Microsoft 验证器) 进行安全加固。在激活的情况下，系统将先签发临时的 2FA Session 而非最终访问权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | 分配新的 TOTP 根秘钥并生成绑定的二维码 URI 供扫描。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | 要求提交第一次动态验证码，作为二次确认。同时发还一组救急备用码。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | 持有 Session 配合最新 TOTP 动态码换取实际权限令牌。 | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | 解除双因素绑定的操作 (需令牌授权)。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | 废弃历史备用码，并生成全新的备用码列表。 | Bearer Token | -- |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## 操作员自身信息管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | 取得目前持有 JWT 管理员的全量资料（名称、归属、当前被授予的详细权限）。 | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | 自我修改名字或关联手机。 | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | 内网修改密码操作（强制校验旧密码）。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | 异步传输自定义头像。格式限制为 jpg/png/webp 且 < 2MB。 | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | 移除头像并使用生成的首字母图像。 | Bearer Token | -- |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## 安防监控探针端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | 提供自身操作历史（登录时间、IP及关键修改）以便自查。 | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | 列出当前仍具有签发效力的各大在线会话与设备记录。 | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | 定点抹杀指定设备的连接请求（如丢失手机或异地登录）。 | Bearer Token | -- |

> [!TIP]
> 安全日志保留策略默认为 90 天。此类端点仅限操作自身数据；总审计日志在另一个模块内供审查。

---

## See Also

- [客户端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)



---

# 客户端认证 API

针对终端消费者：注册分发、OAuth 集成、邮件手机挂钩、密码重置及身份令牌。

支撑外部 C 端和 B 端用户自服务系统的鉴权大门。与内部运营人员严格分割管控。

## 请求基础信息

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## 账户注册

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | 创建新的租户外部用户。成功则触发自动验证邮件流程。 | None | -- |

#### Request

<!-- POST /user-auth/register -->
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss1!",
  "confirmPassword": "SecureP@ss1!",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321"
}
```

#### Response (201)

<!-- Register — Success Response -->
```json
{
  "id": "new-user-uuid",
  "email": "user@example.com",
  "message": "Registration successful. Please verify your email.",
  "requiresEmailVerification": true
}
```

## 普通登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | 对下属应用人员提供的密码鉴定服务，分发带有其属性的身份 JWT。 | None | -- |

<!-- POST /user-auth/login — Same structure as admin auth -->
```json
// Request
{ "email": "user@example.com", "password": "SecureP@ss1!" }

// Response (200)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "Alice",
    "role": "User",
    "tenantId": "tenant-uuid",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## 社交网络鉴权 (OAuth 协议)

无缝接受来自 Apple, Google, Microsoft 等生态体系签发的 Identity Token 以免除繁琐流程。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | 提取第三方 Token 内的鉴权并自动绑定、建档或直登系统。 | None | -- |

#### Google Login

<!-- External Login — Google -->
```json
// Request
{
  "provider": "google",
  "token": "ya29.a0AfH6SMC...",
  "tenantId": "tenant-uuid"
}

// Response (200) — New or existing user
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "isNewUser": true,
  "user": {
    "id": "user-uuid",
    "email": "alice@gmail.com",
    "firstName": "Alice",
    "lastName": "Johnson",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### Facebook Login

<!-- External Login — Facebook -->
```json
{
  "provider": "facebook",
  "token": "EAAGm0PX4ZCps...",
  "tenantId": "tenant-uuid"
}
```

#### Apple Login

<!-- External Login — Apple -->
```json
{
  "provider": "apple",
  "token": "eyJraWQiOiI4NkQ4OT...",
  "tenantId": "tenant-uuid"
}
```

## 电话与信箱 OTP 认证

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | 消耗发送至用户邮箱内的 6 位随机加密码完成激活。 | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | 消耗手机接收到的短讯码完成记录校验。 | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | 触发重发流程（限流极度严苛，限制频繁骚扰发信）。 | None | -- |

#### Verify Email

<!-- POST /user-auth/verify-email -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response (200)
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```

#### Send Verification

<!-- POST /user-auth/send-verification -->
```json
// Request
{
  "email": "user@example.com",
  "type": "email"  // "email" | "phone"
}

// Response (200)
{
  "message": "Verification code sent",
  "expiresIn": 900
}

// Rate limited: max 5 requests per hour per email/phone
```

## 找回与重设密码

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | 无论账号存不存在都会响应“成功”，防止被不法分子探查注册信息；成功会派发重置口令。 | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | 以 OTP 口令为引，重置成新密码以恢复权限。 | None (uses OTP) | -- |

#### Forgot Password

<!-- POST /user-auth/forgot-password -->
```json
// Request
{ "email": "user@example.com" }

// Response (200) — Always returns success (prevent email enumeration)
{ "message": "If an account exists, a reset code has been sent" }
```

#### Reset Password

<!-- POST /user-auth/reset-password -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecureP@ss2!",
  "confirmPassword": "NewSecureP@ss2!"
}

// Response (200)
{ "message": "Password reset successfully" }
```

## 令牌控制

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | 用刷新令牌延长会话活性。 | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | 终止客户端凭证的使用权。 | Bearer Token | -- |

## 消费者 2FA 功能

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | 生成客户端专用的动态口令密钥和 QR 二维码图。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | 第一组验证及打印备用应急码。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | 解锁被 2FA 挡住的常规登录口。 | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | 撤销客户端安全保护。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | 更新客户端安全恢复手段。 | Bearer Token | -- |

## 消费者用户中心

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | 获取终端用户信息档案与验证标杆信息。 | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | 常规档案信息的更新。 | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | 修改自己的当前密码。 | Bearer Token | -- |

## 接口分割要点

| # | Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- | --- |
| 1 | /user-auth/register | POST | None | global |
| 2 | /user-auth/login | POST | None | auth |
| 3 | /user-auth/external-login | POST | None | auth |
| 4 | /user-auth/refresh | POST | Refresh Token | auth |
| 5 | /user-auth/logout | POST | Bearer | global |
| 6 | /user-auth/verify-email | POST | None | otp |
| 7 | /user-auth/verify-phone | POST | None | otp |
| 8 | /user-auth/send-verification | POST | None | otp |
| 9 | /user-auth/forgot-password | POST | None | otp |
| 10 | /user-auth/reset-password | POST | None | otp |
| 11 | /user-auth/2fa/enable | POST | Bearer | global |
| 12 | /user-auth/2fa/confirm | POST | Bearer | global |
| 13 | /user-auth/2fa/verify | POST | 2FA Session | auth |
| 14 | /user-auth/2fa/disable | POST | Bearer | global |
| 15 | /user-auth/2fa/backup-codes | POST | Bearer | global |
| 16 | /user-auth/me | GET | Bearer | global |
| 17 | /user-auth/profile | PUT | Bearer | global |
| 18 | /user-auth/change-password | PUT | Bearer | global |
| 19 | /user-auth/sessions | GET | Bearer | global |

> [!NOTE]
> SCRIPE 前后管接口 (/user-auth vs /auth) 从数据库底层就是绝缘的，互相调用的 Token 会被立即阻截返回 401。

---

## See Also

- [管理端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)



---

# 操作员管理 API (Admin Management)

运维人员的维护与巡查通道：建立删除、批量行动和最高权限的临场借用 (Impersonation)。

该模块管控租户内部的操作员。所有操作需要具备 admins.* 的专门权限。

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## 核心增删改查端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | 针对全租户或跨租户的管理员多维度列表探查与分页。 | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | 获取某个管理员的精确历史、所属角色以及关联标识。 | admins.view | -- |
| `POST` | `/api/v1/admins` | 分配新的管理员席位并入职到指定的租户下。 | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | 管理该人员的状态和所从属的角色指派。 | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | 标记废弃该职员（采用软删除以备复职和记录保留）。 | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## 紧急行动接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | 复苏或解禁账号活动权限。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | 软隔离（禁止其下次使用系统）。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | 高安防禁令：系统管理员手动直接拉黑。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | 取消黑名单属性恢复常态。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | 重置因多次尝试登录触发的锁定计步器。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | 不经当事人许可直接置换其密码并寄送初始密码邮箱。 | admins.update | -- |

## 群体批量处决与管理 (Bulk Operations)

接收海量的管理员 ID 或者搜索条件并在一次网络消耗与 SQL 事务下整体干预。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | 整体激活名单人员。 | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | 整体隔离名单人员。 | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | 批量扫入垃圾桶。 | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | 清场命令：使用已配置好的过滤项（Filter）清空目标，可用 excludeIds 设立白名单避开误伤。 | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## 跨维模拟登录 (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | 使用 SuperAdmin 的名义获取另一级管理者的等效权限去查看和定位他们界面的 BUG。 | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | 强制结束这场高维干涉还原最初的令牌权限。 | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | 最高权力的割让：将所有者皇冠易主他人（此操作由执行方剥夺自己触发，高度受限）。 | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | 将普通账户套上保护光环，使得它不再会受到误删或清场命令的影响。 | SuperAdmin only | -- |

> [!WARNING]
> 开启此模式时，一切操作会在底层的审计记录上签下两层名字，伪装者绝对无法嫁祸或掩盖痕迹，1 小时自动被系统踢出。

## 查询参数格式化指引

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [管理端认证 API](../../technical-docs/05-api-reference)
- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [企业租户控制 API (Tenant Management)](../../technical-docs/05-api-reference)



---

# 企业租户控制 API (Tenant Management)

租户配置与限制、隔离沙盒创建、层级树状图查询、资源限制与 Logo 美化设定。

此 API 主导平台的 SASS 化基础，让租户可以自行开设下级分公司、调节限额和读取统计报表。

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## 公司/租户的 CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | 检索该层级有权限看到的分公司列表。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | 获取一家公司的全局统筹数据及层级网络标识。 | tenants.view | -- |
| `POST` | `/api/v1/tenants` | 在本租户下生成一家全新的隔离机构 (Child Tenant)。 | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | 维护公司的名称等属性和访问标识字符 (slug)。 | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | 深水炸弹：软删除该租户同时剥夺旗下所有层级员工的进入权限。 | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## 架构层级与数据统计

分公司通过递归的 ParentTenantId 相连，以路径和深度形成树状家族。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | 要求服务端组合家族树形 JSON 结构发送。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | 获取目标节点下第一序列的直系子公司。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | 快捷入口：获取自己旗下的直系公司。 | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | 拉取数据库汇总：该公司的总体占用量（人员额度数、存储占用量等）。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | 抽出属于此公司的直接行政人员列表。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | 列出为该公司的员工配置好的角色方案库。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | 列出父级公司允许这家公司享受或执行的系统基础能力名单。 | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## 企业规则设定配置区

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | 完整的策略池：容量拦截、登入策略及外观设定。 | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | 改写配额 (-1 意为无限)、更改基础密码规则或切换基础语系。 | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | 提供修改本体公司参数的短路径（无需明文传入 Tenant Id）。 | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | 为公司的 White-Label 客制化传入视觉徽标资源。 | tenants.update | -- |

> [!NOTE]
> 分公司只能调整不冲突的配置。凡由上级公司锁死的部分，下级必须受制于最高要求。

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [数据保护](../../technical-docs/04-security)



---

# RBAC 角色权限分发 API

配置岗位的访问权限墙、限制接口读写、重设 JSON 数据透视脱敏以及权限同步功能。

权限(Permission)属于机器逻辑不能创造；角色(Role)属于公司的制度可以自由组合。这个 API 控制这套规则。

## 角色档案管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | 提取公司设置的岗位职能并附带各角色已挂靠的员工数量总计。 | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | 展开角色详情，包括了可打开的侧边栏菜单配置以及对应的权限集合。 | roles.view | -- |
| `POST` | `/api/v1/roles` | 编纂新岗位名称、分配权责和菜单能见度。 | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | 修改角色属性或菜单范围。 | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | 销毁废弃的岗位配置。若有人正担任此岗，系统将截断并拦截删除操作。 | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | 将一份已有权限库以新名字原样复制一遍，作为设置同类职位的快捷方式。 | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## 职能特权组合装配

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | 清空并重写整个角色能力表（含字段过滤限制 JSON）。此操作会完全覆写原本的数据行。 | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | 抽出所有配置好功能的详细记录用于界面展示勾选状态。 | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | 使得分公司从母公司拉取、更新同步并覆写权限继承逻辑。 | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## 租户跨级与范围管理

公司无法为自己设立一个系统并未赋予的最高层权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | 请求获取自己权限范围内的角色大库。 | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | 请求获取本租户真实合法可以勾选的核心动作集。 | Bearer Token | -- |

## 绝对能力字典 (仅读)

由于在后端 C# [RequirePermission] 直接编译固化，该体系天然防注入，仅能进行浏览并读取。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | 获取平台已部署具备的全域操作清单。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | 查询当下访问令牌所有效的自身能做之事。 | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | 获取权限的详情描述和标识。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | 以类别为键值（如：users、system），用于构建整齐的权限配置清单界面。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | 超级管理员分配公司时调用：浏览可分发的功能。 | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> 如果需要抹去一个权限，只能从 C# 源码层移除并重发布，系统重启时会自动抹除对应的历史关联。

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [企业租户控制 API (Tenant Management)](../../technical-docs/05-api-reference)
- [数据保护](../../technical-docs/04-security)



---

# 大规模用户群组策略 API (User Groups)

用于调配大型团队阵列的矩阵控制器。批量继承权限、批量设置并合并复杂多级的过滤权限（Nuke-and-Pave 技术实现）。

在管理大规模用户时，逐个挂靠角色是低效的。建立组群之后，你只需增减用户或修改群组参数，成员将在下次会话中自动产生或失去叠加权限。

## 核心群体维护端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | 在超级与区域隔离的情况下获取本分公司群组表。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | 超轻量级的简表（Id 和名字），优化供 Select/下拉组件使用以极速响应。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | 全相映射：提取组内所有已附带人员数组、下放角色列表，以及被限定的过滤规则字段。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | 允许高阶督导人员强制穿越查询某个子机构的群组配比情况。 | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | 为特定租户分配新组，期间会自动验证被附加的角色与该组所处的租户是否处于同一维度以防越权。 | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | 隐式路由，为你的公司本身快速新建群体。 | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | 组的文字设定更替外带完整覆盖、核验并替换对应的角色数组清单（保证状态始终与输入一致）。 | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | 软删除标记。系统会自动断开和里面人员的强制依附关系并遣散他们。 | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## 团队成员编制操作

人员关系调度器（Junction Entities 控制）。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | 幂等式的挂靠方法。安全处理将大批量用户强行关联进入编队。 | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | 将操作者从编制里抹去。 | user_groups.update | -- |

## 集体效能与遮蔽范围配置

管理这个组别在获得权利之余到底有多少字段因为安全原因需要被遮蔽。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | 毁灭重建模式更新该群组下放的所有角色 ID 矩阵。 | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | 将组的隐秘遮罩（如限定组内用户看不到别人的电话等 JSON 数据配置）毁灭重建重写入。 | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## 重型集群管控手段 (Bulk & Cascade)

大规模战争级武器。一键使成千上万的人失去系统进入能力或恢复工作。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | 大规模翻转复原操作。 | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | 一键使得数个组瘫痪。可一并让附属于这个组的所有人被强制限制。  | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | 抹除大批组织构架，带选项直接同时将依附的管理员全数解职送进回收站。 | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> 如果在指令级联中遭遇具有 Protected Flag 的租户拥有者管理员，系统将自动进行规避防删除以庇护整个系统的正常控制权流通。

---

## See Also

- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)



---

# 通讯流、通知及网关订阅 API

将系统发生的变动导出到客户服务器的钩子，统一寄送模板化电子邮件并支持页面内部的小铃铛（Socket 通知）。

处理所有向外扩展（E-mail、外部接口）与向内触达（内部红点消息）的信息发布。

## Webhook 订阅钩子

平台将变成信息推送者。客户只需填入网址，遇到对应的事件即把 HMAC 签名的包裹发出去供三方响应。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | 当前挂载订阅目录。 | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | 分配地址、钩住系统事件列表并产生初始鉴权防伪种子（HMAC Secret）。 | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | 切换钩子有效状态、事件数组修改或目标地址转换。 | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | 中止并消除外部系统对本地事件的嗅探权。 | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | 强制生成一个测试载荷发往指定服务端，验证防火墙是否阻挡了 HTTP 通讯。 | webhooks.update | -- |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/scripe",
  "secret": "whsec_a1b2c3d4e5f6...",
  "events": [
    "admin.created",
    "admin.updated",
    "admin.deleted",
    "user.registered",
    "tenant.settings_changed"
  ],
  "isActive": true,
  "description": "Sync admin changes to external system"
}
```

#### Webhook Payload

<!-- Webhook Delivery Payload -->
```json
// POST to subscriber URL
{
  "id": "event-uuid",
  "type": "admin.created",
  "timestamp": "2026-02-20T15:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "new-admin@acme.com",
    "firstName": "John",
    "role": "Manager"
  },
  "signature": "sha256=abc123..."
}

// Headers:
// X-Webhook-Signature: sha256=HMAC(secret, body)
// X-Webhook-Id: event-uuid
// X-Webhook-Retry: 0
```

| Event Type | Trigger | Data Fields |
| --- | --- | --- |
| admin.created | New admin registered | adminId, email, role, tenantId |
| admin.updated | Admin profile changed | adminId, changedFields |
| admin.deleted | Admin soft-deleted | adminId, deletedBy |
| admin.blocked | Admin account blocked | adminId, blockedBy, reason |
| user.registered | New user registration | userId, email, tenantId |
| user.verified | Email/phone verified | userId, verificationType |
| tenant.created | New tenant created | tenantId, name, parentId |
| tenant.settings_changed | Tenant settings updated | tenantId, changedSettings |
| role.permissions_changed | Role permissions modified | roleId, addedPerms, removedPerms |
| security.login_failed | Failed login attempt | email, ip, attempts |
| security.account_locked | Account locked out | userId, lockoutEnd |

## 全局邮递队列系统

基于 Hangfire 列队运作的安全异步发送中心，处理所有的信件模板拼装、排队延时及补发。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | 查询系统所有的成功、排队或丢包废弃纪录列表。 | emails.view | -- |
| `POST` | `/api/v1/emails/send` | 发送信件方法。指定信件模板和所需拼装的文字数据变量后，由发送端扔入工作序列中。 | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | 群发弹药库：一键输入数个收件人或由筛选条件进行系统通告，防止多次调取堵塞。 | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | 急救拦截：当信件还在 Hangfire 任务列队处于等待（Pending）时将其撤下。 | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | 死信重唤：强行提取投递失败的记录进行重投。 | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | 监控图表指标：退信数、排队数、及总发放量。 | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | 检索系统中可收信的客户/职员并获取他们的邮箱作为填表补全。 | emails.send | -- |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to SCRIPE",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://admin.scripe.dev/activate?token=..."
  },
  "priority": "high",
  "scheduledAt": null
}
```

#### Send Bulk

<!-- POST /emails/send-bulk — Request -->
```json
{
  "templateId": "template-uuid",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": { "name": "User 1" }
    },
    {
      "email": "user2@example.com",
      "variables": { "name": "User 2" }
    }
  ],
  "filter": {
    "roleId": "role-uuid",
    "isActive": true
  }
}
```

## 动态富文本编排系统 (Scriban)

用以配置可反复套用的信件与通知的骨架。具备 HTML 及变量代入系统。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | 检视所有的基础骨架配置。 | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | 调阅预编排的文本源文件与宏定义。 | templates.view | -- |
| `POST` | `/api/v1/message-templates` | 编入新的文字与 HTML 并定义其所需的变量占位符。 | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | 调整邮件主题、模板正文。 | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | 剔除不需要的编排系统。 | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | 安全快照生成：塞入假数据立刻反馈为最终渲染结果以避免正式发出产生排版崩坏。 | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | 调用底层的执行器对模型和数据进行拼合生成纯净的传输内容格式。 | templates.view | -- |

<!-- Message Template Example -->
```json
{
  "id": "template-uuid",
  "name": "welcome-admin",
  "subject": "Welcome to {{companyName}}!",
  "bodyHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{companyName}}...</p>",
  "bodyText": "Hello {{name}}, Welcome to {{companyName}}...",
  "engine": "scriban",
  "variables": ["name", "companyName", "activationUrl"],
  "category": "onboarding",
  "isActive": true
}
// Template engine: Scriban (Liquid-compatible)
// Variables use {{variableName}} syntax
```

## 在线实时站内信系统

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | 查阅存在个人的信箱内已收到之通知（支持分页）。 | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | 毫秒级响应，仅拉取信箱内未阅读数字进行 UI 的角标展现。 | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | 将单条讯息注记并打上消除未读红点的标识。 | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | 快捷式操作：大批量一次消灭该员工身上全部的红点警告状态。 | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | 让一条通知从数据存储中永久灰飞烟灭。 | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | 当你想对系统里某几个活人派发系统讯息时提供的辅助检索工具。 | notifications.send | -- |

> [!TIP]
> 所有投递进入这套系统的警报都将同步经过 SignalR 全双工长链接信道立刻显现在前端用户的视觉盲区并震动提醒（无需刷页）。

---

## See Also

- [系统维护、大屏数据及基础设施 API](../../technical-docs/05-api-reference)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)



---

# 系统维护、大屏数据及基础设施 API

主宰大盘数据透视、管理树状可折叠导航菜单、统管文件上传并对底层核心进行状态切脉。 

该节点覆盖了日常支撑功能的集成。这部分也是 SCRIPE 作为企业级总线的基石。

## 全维数据监视面板 (Dashboard)

提取底层运转记录，在经过租户隔离与授权确认后分发至图形化大屏。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | 生成核心卡片数据，快速聚合使用率、账单容量和人员盘点。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | 抽调时序数据生成登录活跃量变化与攻击拦截曲线。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | 喂给首页流 (Feed)：在数据库级别获取谁改动了哪项核心数据的实况日志列表。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | 按比例抽样，用于支撑页面饼图或甜甜圈图。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | 安全报警台。暴露系统所遭受的密码刺探与网络封禁行动记录。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | 提取速率限制系统在过去一段时间最高防阻的网络请求 IP 来源及频次。 | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## 高层业务月报系统导出

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | 直接将总看板整理印制成 CSV 数据与行政级 PDF 文件用以做为工作证明。 | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | 将趋势曲线制作为不可篡改的高精 PDF 文档。 | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | 向网络安防或审计单位（Blue teams / Compliance）递交合规证明。 | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## 全局可配置菜单树控制器

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | 拉取目前所有的挂载点并编排成深度的树状图结构。 | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | 自动结合 JWT 访问者的身份标签，对系统大目录进行修剪以发还仅可访问的前端左侧滑栏结构。 | Bearer Token | -- |
| `POST` | `/api/v1/menus` | 热插拔菜单新增。不需要去 React 改代码重新打包即可拓展功能菜单。 | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | 修正图标和外链路径。 | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | 消除整根树杈。系统将一并把下面的各个子页面链接隐藏消灭。 | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | 处理前端用户使用拖曳工具整理列表后抛回的矩阵，瞬间回写记录使顺序固定。 | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | 定义了哪个岗位的角色可以显示出此选项（控制菜单墙的根本）。 | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | 支持隔离自定义的覆盖机制，使得子公司 A 能把“产品”叫“车型”而其他公司依然还是显示为“产品”。 | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | 向页面请求属于本公司在配置上的特殊词条篡改列表。 | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## 亡者回收重塑站

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | 打破全局拦截器结界，直接读取打有软删除标记、留有存活时间的被丢弃的尸体记录。 | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | 拔出死者标签！以毫秒级时间还原所有的关系结构并在面板起死回生。 | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | 核爆处理。直接触及硬件存储实行不可复原的实体删除，主要应对法律数据消抹要求。 | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## 资产管理与云空间上载

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | 接收多路二进制流并丢向（Local, AWS S3, MinIO）云空间，随后返还受保护的物理路径。 | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | 下载端点。利用分段响应实现快速下载或媒体文件的边下边播 (Streaming)。 | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | 指令向远端发送彻底粉碎存储于空间文件的指令。 | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## 中控全局平台配置系统

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | 请求读取驱动所有内部发送组件和阈值的机密中心文件内容。 | settings.view | -- |
| `PUT` | `/api/v1/settings` | 支持随时在生产环境中无重启推送配置。 | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | 针对灾难的后手机制：清除一切内存或被人类搞乱的配置，退回默认出厂保护状态。 | settings.update | -- |

## 

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` |  | None | -- |
| `GET` | `/health/ready` | 专门留给 K8s (Kubernetes)、IIS 集群监控用的生命体征探测器，它会在 1 秒内敲击所有依赖核心 (Redis、主 SQL)并宣告服务器处于能承接流量的 200 活体状态。 | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [通讯流、通知及网关订阅 API](../../technical-docs/05-api-reference)



---

# CRUD 系统

useCrudViewModel 钩子、GenericCrudView、数据表格 (DataTable) 以及模态框管理。

CRUD 系统提供了一套完整的、可重用的解决方案，用于构建列表/详情/表单页面。

## 架构概览

**CRUD System Architecture**

```mermaid
graph TD
    view(["GenericCrudView"])
    %% view: Orchestrates table, dialogs, pagination
    datatable(["DataTable"])
    %% datatable: Flexible table with sorting, search, selection
    formDialog(["FormDialog"])
    %% formDialog: Create/Edit form in a dialog
    confirm["ConfirmDialog"]
    %% confirm: Delete/bulk action confirmation
    viewModel{{"useCrudViewModel"}}
    %% viewModel: Hook: all CRUD state & mutations
    repo["ICrudRepository"]
    %% repo: Data access abstraction
    view --> datatable
    view --> formDialog
    view --> confirm
    view -->|"uses"| viewModel
    viewModel -->|"calls"| repo
```

## useCrudViewModel 钩子 (Hook)

泛型钩子，封装了分页、搜索、排序、选择以及 CRUD 状态管理的所有逻辑。

<!-- useCrudViewModel — Configuration -->
```typescript
interface CrudViewModelConfig<T, TCreate, TUpdate> {
  // Data fetching
  queryKey: string;
  fetchFn: (params: PaginationParams) => Promise<PaginatedResult<T>>;
  
  // Mutations (optional)
  createFn?: (data: TCreate) => Promise<T>;
  updateFn?: (id: string, data: TUpdate) => Promise<T>;
  deleteFn?: (id: string) => Promise<void>;
  
  // Bulk operations (optional)
  bulkDeleteFn?: (ids: string[]) => Promise<void>;
  bulkDeleteAllFn?: (filter: FilterParams, excludeIds: string[]) => Promise<void>;
  bulkActionFn?: (ids: string[], action: string) => Promise<void>;
  
  // Configuration
  defaultPageSize?: number;           // Default: 10
  searchDebounceMs?: number;          // Default: 300
  enableSelection?: boolean;          // Default: false
  enableBulkActions?: boolean;        // Default: false
  enableGlobalFilter?: boolean;       // Default: true
  staleTime?: number;                 // Default: 5 min
  
  // Form configuration
  formSchema?: ZodSchema;             // For validation
  defaultFormValues?: Partial<TCreate>;
  
  // Callbacks
  onCreateSuccess?: (item: T) => void;
  onUpdateSuccess?: (item: T) => void;
  onDeleteSuccess?: () => void;
  onError?: (error: Error) => void;
}
```

<!-- useCrudViewModel — Returned Interface -->
```typescript
interface CrudViewModelReturn<T> {
  // Data
  items: T[];
  totalCount: number;
  isLoading: boolean;
  error: Error | null;
  
  // Pagination
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  debouncedSearch: string;
  
  // Sorting
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  setSorting: (field: string, direction: 'asc' | 'desc') => void;
  
  // Selection
  selectedIds: Set<string>;
  selectAll: boolean;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  
  // CRUD operations
  create: UseMutationResult<T, Error, TCreate>;
  update: UseMutationResult<T, Error, { id: string; data: TUpdate }>;
  remove: UseMutationResult<void, Error, string>;
  
  // Dialog state
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  isDeleteDialogOpen: boolean;
  editingItem: T | null;
  deletingItem: T | null;
  openCreateDialog: () => void;
  openEditDialog: (item: T) => void;
  openDeleteDialog: (item: T) => void;
  closeDialogs: () => void;
  
  // Bulk
  bulkDelete: () => void;
  bulkAction: (action: string) => void;
}
```

## GenericCrudView 组件

预置的核心展示组件，仅通过极少的代码即可组合调度数据表格与表单弹窗。

<!-- GenericCrudView — Usage Example -->
```tsx
<GenericCrudView
  crud={vm.table}
  columns={vm.columns}
  title={t("admins.title")}
  
  // Optional customization
  createButtonLabel={t("admins.create")}
  searchPlaceholder={t("admins.searchPlaceholder")}
  emptyMessage={t("admins.noData")}
  
  // Form configuration
  createForm={<AdminForm mode="create" />}
  editForm={<AdminForm mode="edit" item={vm.table.editingItem} />}
  
  // Slot components
  headerSlot={<FilterSection {...vm.filters} />}
  beforeTableSlot={<StatisticsSection {...vm.statistics} />}
/>
```

## 列系统 (Columns)

<!-- Column Helper API — All Builder Methods -->
```typescript
const column = createColumnHelper<Admin>();

// Built-in column types:
column.index("No");                        // Auto-incrementing row number
column.text("firstName", t("name"));       // Simple text rendering
column.date("createdAt", t("date"));       // Formatted date (locale-aware)
column.date("createdAt", t("date"), {      // With custom format
  locale: "en-GB",
  format: "dd/MM/yyyy HH:mm"
});

column.status("isActive", t("status"), {   // Status badge with colors
  true:  { label: t("active"),   color: "success" },
  false: { label: t("inactive"), color: "danger" },
});

column.switch("isBlocked", t("block"), {    // Toggle switch
  getChecked: (row) => row.isBlocked,
  onChange: (row, checked) => vm.toggleBlock(row.id, checked),
  isLoading: vm.isBlockLoading,
});

column.link("email", t("email"), {          // Clickable link
  type: "email",                            // "email" | "phone" | "url"
});

column.image("avatarUrl", t("avatar"), {    // Image thumbnail
  width: 40, height: 40,
  fallback: "/default-avatar.png",
});

column.custom("actions", t("actions"), (row) => (  // Fully custom
  <ActionButtons
    onEdit={() => vm.table.openEditDialog(row)}
    onDelete={() => vm.table.openDeleteDialog(row)}
  />
));
```

## 数据表特性 (DataTable)

### 🔍 全局搜索

针对所有文本列带有防抖 (Debounced) 的后端全局查询支持。

### 🔄 列排序

多字段的正序/倒序排列控制。

### 📄 分页

全服务端分页以支持海量数据呈现。

### ☑️ 行选择

包含全选和反选的复选框逻辑，以对接批量操作 (Bulk)。

### 📱 响应式布局

移动端自动适配优先级折叠和横向滚动。

### 🌐 RTL 支持

语言切换为阿拉伯语时，整个表格镜像翻转排版。

## 表单系统 (Forms)

使用 Zod 驱动验证，将新增/编辑操作接入标准的模态弹窗系统。

<!-- GenericForm + FormDialog — Usage -->
```tsx
// GenericForm provides schema-driven form rendering
<GenericForm
  schema={adminSchema}
  defaultValues={editingAdmin}
  onSubmit={(data) => crud.update.mutate({ id: admin.id, data })}
  isLoading={crud.update.isPending}
  fields={[
    { name: "firstName", label: t("firstName"), type: "text" },
    { name: "email", label: t("email"), type: "email" },
    { name: "roleId", label: t("role"), type: "select",
      options: roles.map(r => ({ value: r.id, label: r.name })) },
    { name: "isActive", label: t("active"), type: "switch" },
  ]}
/>

// FormDialog wraps GenericForm in a dialog
<FormDialog
  open={crud.isEditDialogOpen}
  onClose={crud.closeDialogs}
  title={t("admins.editTitle")}
>
  <GenericForm ... />
</FormDialog>

// ConfirmDialog for destructive actions
<ConfirmDialog
  open={crud.isDeleteDialogOpen}
  onConfirm={() => crud.remove.mutate(crud.deletingItem?.id)}
  onCancel={crud.closeDialogs}
  title={t("admins.deleteTitle")}
  message={t("admins.deleteMessage", { name: crud.deletingItem?.firstName })}
  variant="danger"
  isLoading={crud.remove.isPending}
/>
```

> [!TIP]
> 系统的设计初衷是可扩展而非可修改。通过属性传入或外层包裹 (Wrap) 来拓展功能。

---

## See Also

- [前端状态管理 (State Management)](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)
- [本地化 (i18n)](../../technical-docs/06-frontend)



---

# 前端状态管理 (State Management)

应用 TanStack Query, Zustand 以及局部 useState 的正确边界。

SCRIPE 将前端状态剥离为 3 种完全独立的库以确保最高性能及杜绝数据混乱。

## 状态分类

**State Management Architecture**

```mermaid
graph TD
    server(["Server State (TanStack Query v5)"])
    %% server: API data: admins, users, tenants, roles, etc.
    global{{"Global UI State (Zustand)"}}
    %% global: Auth, sidebar, theme, toasts
    local(["Local Component State (useState)"])
    %% local: Form inputs, modals, toggles
    lang(["Language State (LanguageProvider)"])
    %% lang: Arabic/English, RTL/LTR, translations
```

| State Type | Tool | Location | Persistence |
| --- | --- | --- | --- |
| Server Data | TanStack Query v5 | ViewModels | In-memory cache (configurable staleTime) |
| Auth/Session | Zustand + persist | @core/store | localStorage |
| Theme/Sidebar | Zustand | @core/store | Optional |
| Toasts | Zustand | @core/store | None |
| Language | LanguageProvider | @core/providers | localStorage |
| Form Inputs | useState / React Hook Form | Components | None |
| Modal/Toggle | useState | Components | None |

## TanStack Query (服务端状态)

绝对禁止将 API 返回的数据存入全局状态。由 TanStack Query 专职缓存并同步。

<!-- Query Key Factory Pattern -->
```typescript
// Consistent query key structure for cache management
export const adminKeys = {
  all:     ["admins"] as const,
  lists:   ()           => [...adminKeys.all, "list"] as const,
  list:    (filters: F)  => [...adminKeys.lists(), filters] as const,
  details: ()           => [...adminKeys.all, "detail"] as const,
  detail:  (id: string) => [...adminKeys.details(), id] as const,
};

// Usage in ViewModel
const { data, isLoading } = useQuery({
  queryKey: adminKeys.list({ page, search, sortBy, sortDir }),
  queryFn: () => adminRepo.getAll({ page, search, sortBy, sortDir }),
  staleTime: 5 * 60 * 1000,  // 5 min
});

// Invalidation after mutation
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: adminKeys.all });
```

## 缓存失效与变更 (Mutations)

<!-- Mutation Pattern with Cache Invalidation -->
```typescript
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  const repo = container.adminRepository;
  const { t } = Language();

  return useMutation({
    mutationFn: async (data: CreateAdminInput) => {
      const result = await repo.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      // Invalidate all admin queries to refetch
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      toast.success(t("admins.createSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
```

## Zustand (全局 UI 状态)

轻量化的 Store，仅维护 UI 控制（如明暗主题、菜单开合、用户登录状态）。

| Store | Purpose | Persisted? |
| --- | --- | --- |
| useAuthStore | User session, tokens, permissions, impersonation | Yes (localStorage) |
| useUIStore | Sidebar open/collapsed, theme, mobile state | Optional |
| useToastStore | Toast notification queue (auto-dismiss) | No |

#### Auth Store

<!-- useAuthStore.ts — Key Interface -->
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isImpersonating: boolean;
  originalUser: User | null;
  
  // Actions
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  startImpersonation: (targetUser: User, token: string) => void;
  stopImpersonation: () => void;
}
```

#### UI Store

<!-- useUIStore.ts — Sidebar & Theme -->
```typescript
interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  isMobile: boolean;
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setIsMobile: (isMobile: boolean) => void;
}
```

## 本地化状态

基于 localStorage 持久化的上下文进行维护。

<!-- Language() Hook — API -->
```typescript
const {
  language,      // 'en' | 'ar'
  direction,     // 'ltr' | 'rtl'
  setLanguage,   // (lang: 'en' | 'ar') => void
  t,             // (key: string, vars?: Record<string, string>) => string
} = Language();

// Usage:
t('common.save');                           // "Save"
t('errors.minLength', { min: '8' });        // "Must be at least 8 characters"

// RTL-aware styling:
<div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
```

## 常见反模式 (Anti-Patterns)

|  |  |
| --- | --- |
| ❌ Store API data in Zustand (useEffect + fetch → Zustand setState) | ✅ Use TanStack Query for all server-state (useQuery + useQueryClient) |
| ❌ Prop-drill sidebar/theme state through 5+ components | ✅ Access Zustand directly where needed (useUIStore()) |
| ❌ Use [locale] file-based routing for i18n | ✅ Use LanguageProvider + t() function with localStorage persistence |
| ❌ Create new Zustand stores per module | ✅ Use hooks + TanStack Query per module; Zustand only for global UI |

---

## See Also

- [CRUD 系统](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)
- [本地化 (i18n)](../../technical-docs/06-frontend)



---

# 本地化 (i18n)

LanguageProvider, t() 函数, RTL 自动化与翻译词典架构。

SCRIPE 使用模块范围的本地化系统。共享键（约 1,156 个）存放在 core/locales/ 中。每个模块在其同级的 locales/ 目录中拥有自己的翻译，并在构建时通过 module-registry.ts 预先导入，以实现无闪烁的页面加载。支持阿拉伯语 (RTL) 和英语 (LTR)，具有自动方向切换、字体更改和 localStorage 持久化。

## 系统架构

**Localization Architecture**

```mermaid
graph LR
    provider(["LanguageProvider"])
    %% provider: React Context + localStorage
    hook(["Language() Hook"])
    %% hook: language, direction, t()
    en(["en.ts Dictionary"])
    ar(["ar.ts Dictionary"])
    html{{"<html> Element"}}
    %% html: dir, lang attributes
    body{{"<body> Element"}}
    %% body: font-class
    provider --> hook
    provider --> en
    provider --> ar
    provider -->|"sets dir/lang"| html
    provider -->|"sets font"| body
```

## 词典文件结构

#### English (en.ts)

<!-- src/core/locales/en.ts — Sample -->
```typescript
export const en = {
  common: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    search: "Search",
    noData: "No data available",
    confirm: "Confirm",
    back: "Back",
  },
  auth: {
    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    forgotPassword: "Forgot Password?",
    register: "Register",
  },
  admins: {
    title: "Admin Management",
    create: "Create Admin",
    searchPlaceholder: "Search by name or email...",
    form: {
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email Address",
      role: "Role",
    },
  },
  errors: {
    required: "This field is required",
    minLength: "Must be at least {{min}} characters",
    invalidEmail: "Invalid email address",
    serverError: "An error occurred. Please try again.",
  },
};
```

#### Arabic (ar.ts)

<!-- src/core/locales/ar.ts — Sample -->
```typescript
export const ar = {
  common: {
    loading: "جاري التحميل...",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    create: "إنشاء",
    search: "بحث",
    noData: "لا توجد بيانات",
    confirm: "تأكيد",
    back: "رجوع",
  },
  auth: {
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    register: "تسجيل",
  },
  admins: {
    title: "إدارة المشرفين",
    create: "إنشاء مشرف",
    searchPlaceholder: "البحث بالاسم أو البريد...",
    form: {
      firstName: "الاسم الأول",
      lastName: "الاسم الأخير",
      email: "البريد الإلكتروني",
      role: "الدور",
    },
  },
  errors: {
    required: "هذا الحقل مطلوب",
    minLength: "يجب أن لا يقل عن {{min}} أحرف",
    invalidEmail: "بريد إلكتروني غير صالح",
    serverError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
  },
};
```

## 使用 t() 函数进行多语言读取

<!-- t() Function — Usage Examples -->
```typescript
import { Language } from '@core/providers/LanguageProvider';

export function AdminForm() {
  const { t, language, direction } = Language();

  // Simple key access (dot notation)
  const title = t('admins.title');            // "Admin Management"

  // Nested key access
  const label = t('admins.form.firstName');   // "First Name"

  // With variable interpolation
  const error = t('errors.minLength', { min: '8' });
  // → "Must be at least 8 characters"

  // RTL-aware layout
  const align = direction === 'rtl' ? 'text-right' : 'text-left';

  // Language-specific logic
  const dateLocale = language === 'ar' ? 'ar-EG' : 'en-GB';

  return (
    <form dir={direction}>
      <label className={align}>{label}</label>
      <input placeholder={t('common.search')} />
    </form>
  );
}
```

## RTL / LTR 自动化

引擎会自动接管 HTML 属性，将页面流、间距和排版全面翻转以适配阿拉伯语系。

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## 增加新的多语言词条

### Step 1: 1. 创建或更新模块语言环境

将新键添加到模块的 locales/{module}.en.ts 和 {module}.ar.ts 文件中。仅在键确实是共享的时（验证、导航、公共 UI）才添加到 core/locales/ 中。

### Step 2: 2. 在模块注册表中注册

在 core/locales/module-registry.ts 中注册模块的区域设置。由 CLI 使用 scripe new-module 创建的新模块将自动注册。

### Step 3: 3. 使用模块命名空间的 t()

使用语言环境文件中的命名空间调用 t('moduleName.keyPath')。对于插值，使用 {{variable}} 语法并将变量作为第二个参数传入。

> [!WARNING]
> 为了极致的 SSR (服务端渲染) 性能，我们没有采用基于文件夹的区域路由 ([locale]) 方案。

---

## See Also

- [前端状态管理 (State Management)](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)
- [CRUD 系统](../../technical-docs/06-frontend)



---

# 表单验证

Zod 客户端架构、React Hook Form 集成与服务端错误反馈关联。

双层验证架构保证了输入体验的流畅以及最后一道防线的绝对坚固。

## 验证架构

**Validation Architecture (Frontend + Backend)**

```mermaid
graph TD
    frontend(["Frontend Validation"])
    zod(["Zod Schemas"])
    %% zod: Type-safe schema definitions
    rhf(["React Hook Form"])
    %% rhf: Form state + zodResolver
    backend{{"Backend Validation"}}
    fluent["FluentValidation"]
    %% fluent: Server-side validators
    pipeline["ValidationBehavior (AstraFlow mediator)"]
    frontend --> zod
    zod -->|"zodResolver"| rhf
    rhf -->|"API call"| backend
    backend --> fluent
    fluent --> pipeline
```

## Zod 客户端验证模型

<!-- Domain Entity Schema — Admin -->
```typescript
import { z } from 'zod';

// Domain entity schema (in domain/entities/)
export const AdminSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  phoneNumber: z.string().optional(),
  role: z.object({
    id: z.string().uuid(),
    name: z.string(),
  }),
  isActive: z.boolean(),
  isBlocked: z.boolean(),
  createdAt: z.string().datetime(),
  lastLoginAt: z.string().datetime().optional(),
});

export type Admin = z.infer<typeof AdminSchema>;

// Form-specific schemas (in presentation/viewmodels/)
export const CreateAdminSchema = z.object({
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(2, "Must be at least 2 characters"),
  lastName: z.string().min(2, "Must be at least 2 characters"),
  password: z.string()
    .min(8, "Must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
  confirmPassword: z.string(),
  roleId: z.string().uuid("Please select a role"),
  phoneNumber: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
```

## React Hook Form 高效集成

<!-- Form ViewModel with zodResolver -->
<!-- highlight lines: 5, 6, 27, 28, 29, 30, 31, 32 -->
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function useCreateAdminViewModel() {
  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(CreateAdminSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: '',
      roleId: '',
    },
    mode: 'onBlur',  // Validate on blur for better UX
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateAdminInput) => adminRepo.create(data),
    onSuccess: () => {
      form.reset();
      toast.success(t('admins.createSuccess'));
    },
    onError: (error: ApiError) => {
      // Map server validation errors to form fields
      if (error.type === 'ValidationError') {
        error.errors.forEach(e => {
          form.setError(e.propertyName as any, {
            type: 'server',
            message: e.errorMessage,
          });
        });
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit(data => createMutation.mutate(data)),
    isSubmitting: createMutation.isPending,
  };
}
```

## 服务器拒绝与错误映射

如果后端 FluentValidation 拦截了数据，前端会直接捕获抛出的错误，将其精准对应到红色警告输入框上。

#### Backend Validator

<!-- CreateAdminValidator.cs — FluentValidation -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.ExistsAsync(e => e.Email == email))
            .WithMessage("Email already registered");

        RuleFor(x => x.Password)
            .NotEmpty().MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Uppercase required")
            .Matches("[0-9]").WithMessage("Digit required")
            .Matches("[^a-zA-Z0-9]").WithMessage("Special char required");

        RuleFor(x => x.FirstName)
            .NotEmpty().Length(2, 50);
    }
}
```

#### Frontend Error Mapping

<!-- Error Response → form.setError() -->
```typescript
// Backend returns:
{
  "type": "ValidationError",
  "errors": [
    { "propertyName": "Email", "errorMessage": "Email already registered" },
    { "propertyName": "Password", "errorMessage": "Digit required" }
  ]
}

// Frontend maps to form:
error.errors.forEach(e => {
  const field = e.propertyName.charAt(0).toLowerCase()
              + e.propertyName.slice(1); // PascalCase → camelCase
  form.setError(field, {
    type: 'server',
    message: e.errorMessage,
  });
});
```

## 验证规则字典

| Rule | Zod (Frontend) | FluentValidation (Backend) |
| --- | --- | --- |
| Required | z.string().min(1) | .NotEmpty() |
| Email | z.string().email() | .EmailAddress() |
| Min length | z.string().min(n) | .MinimumLength(n) |
| Max length | z.string().max(n) | .MaximumLength(n) |
| Regex | z.string().regex(r) | .Matches(r) |
| UUID | z.string().uuid() | Custom validator |
| Number range | z.number().min(n).max(m) | .InclusiveBetween(n, m) |
| Enum | z.enum([...]) | .IsInEnum() |
| Custom | z.refine(fn) | .Must(fn) / .MustAsync(fn) |
| Cross-field | z.refine() on parent | .Must() with context |
| Unique (async) | Custom hook | .MustAsync() with repo query |

---

## See Also

- [CRUD 系统](../../technical-docs/06-frontend)
- [CQRS 管道](../../technical-docs/02-architecture)
- [前端状态管理 (State Management)](../../technical-docs/06-frontend)



---

# 组件库 (Component Library)

shadcn/ui 基石，全局样式合成 cn() 与 GenericSelect 的应用。

基于 shadcn/ui 建设企业级平台统一交互体验的核心复用层。

## shadcn/ui 基础

源码级引入的组件，让我们拥有 100% 的样式掌控度。

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## 组件的复用设计

<!-- Component Architecture Pattern — cn() utility -->
```typescript
// @core/ui/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage in any component:
<button className={cn(
  "px-4 py-2 rounded-md font-medium",
  variant === "primary" && "bg-primary text-white",
  variant === "secondary" && "bg-secondary text-secondary-foreground",
  disabled && "opacity-50 cursor-not-allowed",
  className  // Allow consumer overrides
)} />
```

## GenericSelect 复合组件

一个带有搜索、分页防抖拉取的高性能层级树状下拉框，应用于关联租户和角色等复杂场景。

<!-- GenericSelect — Usage Examples -->
```tsx
// Simple flat select
<GenericSelect
  options={roles}
  value={selectedRoleId}
  onChange={setSelectedRoleId}
  getLabel={(r) => r.name}
  getValue={(r) => r.id}
  placeholder={t("selectRole")}
  searchable
/>

// Hierarchical tree select (tenants)
<GenericSelect
  options={tenants}
  value={selectedTenantId}
  onChange={setSelectedTenantId}
  getLabel={(t) => t.name}
  getValue={(t) => t.id}
  getChildren={(t) => t.children}
  getParentId={(t) => t.parentTenantId}
  mode="tree"
  searchable
  placeholder={t("selectTenant")}
/>

// Multi-select (permissions)
<GenericSelect
  options={permissions}
  value={selectedPermIds}
  onChange={setSelectedPermIds}
  getLabel={(p) => p.name}
  getValue={(p) => p.id}
  getGroup={(p) => p.category}
  mode="multi"
  searchable
/>
```

## 主题系统 (Theme)

<!-- CSS Variables — Dark/Light Theme System -->
```css
:root {
  /* Light theme tokens */
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --muted: 240 4.8% 95.9%;
  --accent: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 240 5.9% 90%;
  --ring: 240 5.9% 10%;
  --radius: 0.5rem;
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --primary: 0 0% 98%;
  --primary-foreground: 240 5.9% 10%;
  --muted: 240 3.7% 15.9%;
  --border: 240 3.7% 15.9%;
}
```

## 组件类别

### 📝 表单原子组件



### 📊 统计及图表组件 (Charts)



### 🎨 布局控制组件



### 🔔 反馈及通知组件



### 📱 响应式设计



### ♿ 无障碍访问 (A11y)



## 组件的绝对安放规则

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> 永远不得在 src/app/ (Next.js 路由核心) 内存放独立的业务逻辑或提取的组件代码。

---

## See Also

- [CRUD 系统](../../technical-docs/06-frontend)
- [本地化 (i18n)](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)



---

# 实时通信 (SignalR)

后端 Hub 定义、前端 React Hooks 以及租户安全分组隔离。

SCRIPE 使用 SignalR 建立双向 WebSocket 长连接，实现事件主动下发以取代 HTTP 轮询。

## 实时系统架构

**Real-Time Communication Architecture**

```mermaid
graph LR
    backend(["ASP.NET Core"])
    signalr(["SignalR Hubs"])
    %% signalr: WebSocket + fallback
    provider(["SignalRProvider"])
    %% provider: React Context
    hooks{{"Custom Hooks"}}
    audit(["AuditHub"])
    notif(["NotificationHub"])
    backend --> signalr
    signalr --> audit
    signalr --> notif
    provider -->|"connects"| signalr
    hooks -->|"uses context"| provider
```

## 后端的 SignalR Hubs

| Hub | Path | Purpose | Events |
| --- | --- | --- | --- |
| AuditHub | /hubs/audit | Real-time audit log streaming | AuditLogCreated |
| NotificationHub | /hubs/notification | Push notifications | NotificationReceived, UnreadCountChanged |

## 全局网络提供者 (Provider)

<!-- SignalRProvider — Connection Management -->
<!-- highlight lines: 14, 15, 16, 26, 27 -->
```typescript
// Manages SignalR connections with automatic reconnection
export function SignalRProvider({ children }: { children: ReactNode }) {
  const { token } = useAuthStore();
  const [auditConnection, setAuditConnection] = useState<HubConnection | null>(null);
  const [notifConnection, setNotifConnection] = useState<HubConnection | null>(null);

  useEffect(() => {
    if (!token) return;

    // Create connection with auto-reconnect
    const audit = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/audit`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    const notif = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notification`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    audit.start().catch(console.error);
    notif.start().catch(console.error);

    setAuditConnection(audit);
    setNotifConnection(notif);

    return () => {
      audit.stop();
      notif.stop();
    };
  }, [token]);

  return (
    <SignalRContext.Provider value={{ auditConnection, notifConnection }}>
      {children}
    </SignalRContext.Provider>
  );
}
```

## 前端连接的 React Hooks

#### Audit Stream

<!-- useAuditStream.ts -->
```typescript
export function useAuditStream(maxItems = 100) {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const { auditConnection } = useSignalR();

  useEffect(() => {
    if (!auditConnection) return;

    const handler = (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, maxItems));
    };

    auditConnection.on("AuditLogCreated", handler);
    return () => auditConnection.off("AuditLogCreated", handler);
  }, [auditConnection, maxItems]);

  return { logs, clearLogs: () => setLogs([]) };
}
```

#### Notifications

<!-- useNotifications.ts -->
```typescript
export function useNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { notifConnection } = useSignalR();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!notifConnection) return;

    notifConnection.on("NotificationReceived", (notif) => {
      // Invalidate notifications query to show new ones
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.info(notif.title);
    });

    notifConnection.on("UnreadCountChanged", (count: number) => {
      setUnreadCount(count);
    });

    return () => {
      notifConnection.off("NotificationReceived");
      notifConnection.off("UnreadCountChanged");
    };
  }, [notifConnection, queryClient]);

  return { unreadCount };
}
```

## 连接状态监测与重连

| State | Description | Retry Timing |
| --- | --- | --- |
| Connected | Active WebSocket connection | — |
| Reconnecting | Lost connection, attempting reconnect | 0s → 2s → 5s → 10s → 30s |
| Disconnected | All retry attempts exhausted | Manual reconnect required |
| Connecting | Initial connection in progress | — |

> [!NOTE]
> 由于安全设计，Socket 在服务端便通过 JWT 将各租户分组。A 公司绝无可能收到 B 公司的实时告警通知。

---

## See Also

- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [前端状态管理 (State Management)](../../technical-docs/06-frontend)
- [通讯流、通知及网关订阅 API](../../technical-docs/05-api-reference)



---

# 企业级数据库迁移 (Migrations)

完全适配于 SQL Server、Oracle 以及 PostgreSQL 的多引擎切换架构。

不同数据库拥有独立的方言，SCRIPE 使用“派生 DbContext (Derived DbContext)”结构完美隔离了各自的快照 (ModelSnapshot)。

## 派生上下文体系

业务逻辑书写在基类，各个 SQL 提供者基于此派生出针对自身方言的上下文用于建表。

**Derived DbContext Architecture**

```mermaid
graph TD
    base(["Abstract BaseDbContext"])
    %% base: Contains DbSets & Business Logic
    sqlserver(["SqlServerDbContext"])
    %% sqlserver: ModelSnapshot for SQL Server
    oracle(["OracleDbContext"])
    %% oracle: ModelSnapshot for Oracle
    postgres{{"PostgreSqlDbContext"}}
    %% postgres: ModelSnapshot for PostgreSQL
    sqlserver -->|"inherits"| base
    oracle -->|"inherits"| base
    postgres -->|"inherits"| base
```

## 运行期动态连接

核心基础设施通过读取 appsettings.json 来自动向服务容器中注入当前所选的数据库类。

<!-- DependencyInjection.cs — MultiProvider Registration -->
```csharp
// The AddMultiProviderDatabase extension method handles runtime resolution 
// based automatically on the appsettings.json "DatabaseProvider" flag.

services.AddMultiProviderDatabase<
    IdentityDbContext,                     // Base Abstract Context used by Repositories
    SqlServerIdentityDbContext,            // SQL Server Derived Context
    OracleIdentityDbContext,               // Oracle Derived Context
    PostgreSqlIdentityDbContext            // PostgreSQL Derived Context
>(configuration);
```

## 使用 CLI 同步生成多引擎脚本

CLI 工具 scripe-cli 一键并行派发指令，同时生成 3 个独立数据库引擎的迁移记录。

<!-- scripe db add-migration -->
```bash
# All 3 providers at once (default)
$ scripe db add-migration Initial -m Identity

# Target a specific provider with -p
$ scripe db add-migration Initial -m Identity -p SqlServer

# Behind the scenes (all providers), the CLI executes:
# dotnet ef migrations add Initial -c SqlServerIdentityDbContext -o Migrations/SqlServer
# dotnet ef migrations add Initial -c OracleIdentityDbContext -o Migrations/Oracle
# dotnet ef migrations add Initial -c PostgreSqlIdentityDbContext -o Migrations/PostgreSql
```

> [!WARNING]
> 极其重要：永远不要手动编辑由 ORM 生成的 ModelSnapshot 文件。

### 数据库 Update 智能识别

命令无需人为指定 Provider，它会自己探测配置文件并更新对应的真实数据库。

<!-- scripe db update -->
```bash
# Auto-detect provider from appsettings.json
$ scripe db update -m Identity

# Override with a specific provider
$ scripe db update -m Identity -p Oracle

# Output:
# [INFO] Auto-detected database provider: SqlServer from appsettings.json
# [INFO] > dotnet ef database update --project "..." --context SqlServerIdentityDbContext
```

### 智能回滚 (Force Removal)

当建表模型出错，一条命令即可并行清空 3 大关系型数据库的废弃迁移版本。

<!-- scripe db remove-migration -->
```bash
# Remove from all 3 providers (active first, then force for others)
$ scripe db remove-migration -m Identity

# Remove from a specific provider only (auto-applies --force if non-active)
$ scripe db remove-migration -m Identity -p SqlServer

# Output (all providers):
# [INFO] Auto-detected active provider: Oracle
# [INFO] Removing latest migration for active provider (Oracle)...
# [INFO] Force removing latest migration for SqlServer...
# [INFO] Force removing latest migration for PostgreSql...
```

## 接入全新的数据库提供商

接入轻量级测试库 SQLite 时的 Clean Architecture 扩展范例。

1. 1. 建立密封的派生类。
2. 2. 创建设计期 Factory 接口。
3. 3. 加入注册数组中心。
4. 4. 执行 add-migration Initial 导出。 

<!-- SqliteIdentityDbContextFactory.cs -->
```csharp
public class SqliteIdentityDbContextFactory : BaseIdentityDbContextFactory<SqliteIdentityDbContext>
{
    protected override void ConfigureOptions(DbContextOptionsBuilder optionsBuilder, string connectionString)
    {
        optionsBuilder.UseSqlite(connectionString, o => o.MigrationsAssembly(typeof(SqliteIdentityDbContext).Assembly.GetName().Name));
    }
}
```

---

## See Also

- [依赖注入 (DI)](../../technical-docs/02-architecture)
- [强大的确定性工具](../../commercial-docs/15-developer)
- [模块系统](../../technical-docs/02-architecture)



---

# 后台任务 (Background Jobs)

自动发现、与提供商无关的 (Native, Hangfire, Quartz.NET) 循环任务 — 在 6 个模块中包含 31 个任务，无需手动配置。

SCRIPE 的后台任务系统建立在一个原则之上：一次编写，在任何提供商上运行。每个任务实现 IAutoRegisteredJob 并在启动时被自动发现。在 Native、Hangfire 或 Quartz 之间切换只需在 appsettings.json 中更改配置 — 无需修改任何代码。

## 架构概览

启动时，BackgroundJobsConfiguration 从 appsettings.json 读取活动的提供商，并调用 GetServices<IAutoRegisteredJob>() 来发现 DI 容器中注册的每个任务。对于每个任务，它检查每个任务的 appsettings 覆盖，解析 Enabled 和 CronExpression，然后使用提供商的 API 调度任务。任务本身不包含特定于提供商的代码。

```mermaid
graph TD
    config(["[ZH] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [ZH] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[ZH] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [ZH] Reads provider, discovers all jobs, schedules them
    discovery{{"[ZH] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [ZH] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[ZH] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [ZH] Uses CronExpression from appsettings override or job default
    execute["[ZH] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [ZH] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[ZH] drives"| startup
    startup -->|"[ZH] triggers"| discovery
    discovery -->|"[ZH] for each job"| schedule
    schedule -->|"[ZH] on cron tick"| execute
```

## IAutoRegisteredJob 契约

SCRIPE 中的每个循环后台任务都实现一个接口：IAutoRegisteredJob。这就是整个契约 — 三个属性和一个方法。该接口故意排除了任何特定于提供商的概念（没有 Hangfire 属性，没有 Quartz 注解）。任务不知道是哪个提供商在运行它。

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## DI 注册 — 关键的两行模式

每个任务需要在其模块的 DependencyInjection.cs 中进行精确的两行 DI 注册。缺少第二行会使任务对所有提供商完全不可见 — 它永远不会被发现或调度，并且没有错误或警告。

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **永远不要跳过第 2 行**
> 
> IAutoRegisteredJob 工厂委托（第 2 行）是使自动发现工作的关键。GetServices<IAutoRegisteredJob>() 仅返回作为 IAutoRegisteredJob 注册的任务。仅按其具体类型注册的任务对所有三个提供商都是不可见的。

## 类层次结构 — 选择您的基类

根据您需要的结构有三种选择。轻量级任务直接实现 IAutoRegisteredJob。需要结构化计时日志的任务继承 RecurringJobBase。清理软删除实体的任务继承 SoftDeleteCleanupJob<TContext>。

| 类 | 何时使用 | 你得到了什么 |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | 任务很简单，不需要太多样板代码 | 只有契约 — 完全控制，没有额外内容 |
| RecurringJobBase (abstract) | 你需要结构化的计时和错误日志 | 带有经过时间的自动启动/完成/错误日志 |
| SoftDeleteCleanupJob<TContext> (abstract) | 模块需要一个软删除永久清理任务 | 自动实体发现、FK 有序删除、批处理 |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## 提供商比较

这三个提供商使用完全相同的 IAutoRegisteredJob 接口。唯一的区别是它们如何调度和持久化任务。在 appsettings.json 中配置提供商 — 切换无需更改代码。

| 特性 | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| 任务持久化 | 仅限内存 — 重启后丢失 | 保存到 SQL — 重启后保留 | 内存（可选的数据库存储） |
| 仪表板 | 无 | /hangfire (仅限超级管理员) | 无 (单独提供 Quartz.UI) |
| 自动重试 | 否 | 是 (可配置重试次数) | 是 (通过 misfire 策略) |
| 最适合 | 本地开发，单元测试 | 带有 SQL Server 的生产环境 | 带有 Oracle 或 PostgreSQL 的生产环境 |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## 完整任务清单 — 33 个任务

跨六个模块的全部 33 个循环后台任务。每个任务都实现了 IAutoRegisteredJob。可以在 appsettings.json 中按环境覆盖默认 Cron。

### Core 模块 (5 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | 处理待处理的 outbox 消息并分发给 AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | 删除 7 天前已处理的 outbox 消息 |
| EmailProcessingJob | core-email-processing | * * * * * | 通过 EmailJobProcessor 轮询并发送延迟电子邮件 |
| WebhookRetryJob | webhook-retry | * * * * * | 以 50 批次处理持久化的 Webhook 重试队列 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | 删除 90 天前的 webhook 交付日志 |

### Identity 模块 (2 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Identity 实体 |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | 清理过期的身份验证会话和刷新令牌 |

> [!NOTE]
> EmailProcessingJob 和 WebhookRetryJob/WebhookLogCleanupJob 是基础基础设施任务，注册在 Identity 模块 DI 中，因为它们依赖于 Identity 服务。

### Entitlements 模块 (12 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Entitlements 实体 |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | 使用户试用期满，续订活跃订阅 |
| TrialNotificationJob | trial-notification | 0 9 * * * | 发送试用期在 7、3 或 1 天内到期的提醒 |
| DunningNotificationJob | dunning-notification | 0 10 * * * | 发送越来越紧急的付款失败通知 |
| EditionRolloutJob | edition-rollout | 0 1 * * * | 应用计划的版本升级和降级 |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Tier 2 用户级订阅对账 |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | 每日收入/MRR/ARR 快照聚合 |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | 重新计算所有活跃租户的健康分数 |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | 每周生成分析报告 |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | 每月综合生成佣金发票 |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | 重试失败的佣金自动扣款 |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | 存储的 Paymob 信用卡的定期收费 |

### Compliance 模块 (7 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Compliance 实体 |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | 每 5 分钟执行未决的数据主体请求 (DSR) |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | 警告即将达到 SLA 截止日期的 DSR |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | 删除过期的 DSR 导出文件 |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | 执行数据保留策略 |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | 使过期的用户同意失效 |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | 每 2 分钟轮询并生成未决的合规性报告 |

### Plugins 模块 (3 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | 在保留期过后永久删除软删除的插件、定义和执行日志 |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | 轮询活跃的插件沙箱环境并报告健康状态 |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | 清理插件创建的过期临时数据库存储键 |

### Marketplace 模块 (4 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | 在保留期过后永久删除软删除的商品、提交、个人资料和评论 |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | 将未结收益组装成批次转账，并通过 Stripe Connect 执行付款 |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | 扫描待审核时间超过 7 天的应用提交并向管理员发出提醒 |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | 将临时安装计数聚合到静态应用商品计数器中 |

## 创建新的后台任务

完全按照这四个步骤操作。唯一必需的文件是任务类本身和两行 DI 注册。其他一切都是自动连接的。

### Step 1: 第 1 步 — 创建任务类

在 {Module}.Infrastructure/BackgroundJobs/ 中创建一个新文件。使用 kebab-case JobId 约定：'{module}-{purpose}'。将 ExecuteAsync 实现为幂等操作。

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: 第 2 步 — 注册两行 DI

在模块的 DependencyInjection.cs 中，添加确切的两条注册。第 1 行启用构造函数注入。第 2 行启用自动发现。永远不要跳过第 2 行。

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: 第 3 步 — 添加 appsettings 覆盖 (可选)

要进行特定于环境的计划设置或禁用任务，请在 BackgroundJobs.Jobs 下使用 JobId 作为键添加覆盖。

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: 第 4 步 — 构建并验证

运行后端构建。零错误意味着任务已准备就绪。自动发现会处理其余的一切 — 任何地方都无需手动注册。

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — FK 有序自动删除

SoftDeleteCleanupJob<TContext> 基类是最高级的选项。它自动发现 DbContext 中所有的 ISoftDeletable 实体类型，对其进行拓扑排序，并进行批处理删除。

```mermaid
graph TD
    cron["Cron 滴答 (凌晨 3:00)"]
    %% cron: 软删除作业的默认 Cron
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: 由 DI 容器实例化
    scan["发现 ISoftDeletable"]
    %% scan: 对实现 ISoftDeletable 的实体进行 DbContext 反射扫描
    filter["过滤过期实体"]
    %% filter: 查找 IsDeleted = true 且 DeletedAt < DateTime.UtcNow.AddDays(-30) 的记录
    cascade["FK 感知级联"]
    %% cascade: 以正确的删除顺序处理外键约束
    execute["硬删除"]
    %% execute: 执行原生 SQL 进行批量删除，绕过 EF 更改跟踪
    cron -->|"触发"| init
    init -->|"开始"| scan
    scan -->|"构建查询"| filter
    filter -->|"排序"| cascade
    cascade -->|"移除"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> CLI 命令 'scripe add-bg-service {Module}' 可一步生成作业文件并添加两个 DI 注册。这是添加 SoftDeleteCleanupJob 的推荐方法。

## 规则

| ✅ 必须执行 | ❌ 永远不要 |
| --- | --- |
| ✅ 在 BackgroundJobs/ 文件夹中每个文件一个类 | ❌ 永远不要在任务中导入 Hangfire 或 Quartz 命名空间 |
| ✅ 注册两行 DI（具体类型 + 工厂委托） | ❌ 永远不要使用 [AutomaticRetry] — 全局重试在 BackgroundJobsConfiguration 中配置 |
| ✅ 使用 5 字段 CRON（不要使用 Quartz 6 字段格式） | ❌ 永远不要在模块代码中调用 RecurringJob.AddOrUpdate<T>() |
| ✅ 使 ExecuteAsync 幂等 | ❌ 永远不要将任务放在 Services/ 或其他任何文件夹中 |
| ✅ 每次更改后构建 — scripe build backend | ❌ 永远不要注册为 Singleton — 总是使用 AddScoped |

> [!WARNING]
> 后台任务在 HTTP 上下文之外运行 — 没有可用的租户上下文。处理租户特定数据的任务必须使用 IServiceScopeFactory 创建显式的作用域。

---

## See Also

- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [企业级数据库迁移 (Migrations)](../../technical-docs/07-infrastructure)



---

# SCRIPE CLI 命令行工具

内置 79 套开发模板、支持多库同步及文件自动化编织的脚手架引擎。

为 SCRIPE 模块化单体量身定制的 Node.js 命令行。它不但生成前后端源码，还会执行手术刀般的自动化注册 (Auto-Wiring)。

## 核心工程构建命令

构建模块与业务的核心。 

### 新建模块结构: new-module

建立起符合 DDD 标准的 3 层后端项目以及统一规则的 Next.js 结构。

<!-- New Module Command -->
```bash
$ scripe new-module <name> [options]

# Options:
# --backend-only          Generate only the backend module
# --frontend-only         Generate only the frontend module
# --entity <name>         Custom name for the first entity
# --with-no-entity        Create bare skeleton without initial CRUD entity
# --no-cache              Skip Redis cache integration on queries/commands
# --no-cleaner-bg-service Skip soft-delete cleanup background job generation
```

<!-- Generated Frontend Module Structure -->
```typescript
src/modules/{kebab-name}/
├── di.ts                           # DI container (wires all sub-modules)
├── index.ts                        # Public barrel exports
└── {sub-module-name}/
    ├── index.ts                    # Sub-module barrel
    ├── locales/                    # Sub-module-owned translations
    │   ├── {sub-module-name}.en.ts
    │   ├── {sub-module-name}.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/{Entity}.ts
        │   └── interfaces/
        │       └── I{Entity}Repository.ts
        ├── data/
        │   ├── models/{Entity}Model.ts
        │   ├── mappers/{Entity}Mapper.ts
        │   └── repositories/{Entity}Repository.ts
        └── presentation/
            ├── viewmodels/use{Entity}ViewModel.ts
            └── views/{Entity}ListView.tsx
```

### 新建特征流: new-feature

根据实体属性 DSL (领域特定语言) 产生共 26 个贯穿后端 CQRS 和前端 React 的源文件。

<!-- New Feature Command -->
```bash
$ scripe new-feature <module> <entity> -p <properties> [options]

# Options:
# -p, --properties <props>  (Required) Property definitions string
# --backend-only            Generate only backend files
# --frontend-only           Generate only frontend files
# --no-controller           Skip REST controller generation
# --no-cache                Skip cache integration
# --no-cleaner-bg-service   Skip adding entity to soft-delete cleanup job

# Example: E-commerce Invoice
$ scripe new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

### 毁灭操作 (Destructive Tools)

用于开发调优：通过一键回滚彻底清洗系统生成的配置代码与服务挂载。

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### 生成定时与后台服务

将独立模块快速挂载进 Hangfire 中心。

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Soft-Delete Cleanup Job (provider-agnostic)
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## 属性描述语法 (DSL)

通过 `--properties` (-p) 传递，跨 C# 到 TypeScript 进行双重推导并打通 SQL 及 Zod。

> [!NOTE]
> 格式规范: 属性名称:类型[:约束1][:约束2]

| C# Type | TypeScript | Zod Schema | Form Input |
| --- | --- | --- | --- |
| string | string | z.string() | text |
| int | number | z.number().int() | number |
| decimal | number | z.number() | number |
| bool | boolean | z.boolean() | switch |
| datetime | Date | z.coerce.date() | date |
| guid | string | z.string().uuid() | text |

| Modifier / Special Type | Effect | Example Usage |
| --- | --- | --- |
| Foreign Key (FK) | Generates Guid mapping + selects UI | ClientId:FK:Client:required |
| Enum | Generates C# enum + TS Union | Status:enum(Draft|Paid):required:default(Draft) |
| maxLength(N) | Maximum string length constraint | Code:string:maxLength(10) |
| email | Email validation | Email:string:required:email |
| Type[] | Generates Arrays | Tags:string[]? |

## 79 套铁律模板

CLI 无需手动编写标准架构，而是通过 79 个精准的 Handlebars 模板（涵盖 54 个后端文件和 25 个前端配置）来强制执行纯粹的整洁架构 (Clean Architecture)，从而确保代码质量。

| Backend Templates (54 Files) | Purpose |
| --- | --- |
|  | Domain Object Base Class |
|  | AstraFlow mediator Create/Update/Delete Records |
|  | Create specific handler |
|  | AstraFlow mediator Query Records |
|  | List Handler |
|  | REST API Controller |
|  | Full Database EF Core Context |
| ApplicationDI.cs.hbs / InfrastructureDI.cs.hbs | Dependency Injection Layers |
| en.json.hbs / ar.json.hbs | Localization dictionaries |

| Frontend Templates (25 Files) | Purpose |
| --- | --- |
|  | Frontend Module DI Container |
|  | Next.js App Router Page wrapper |
|  | Comprehensive Zod Entity Schema |
|  | API DTO Typings |
|  | DTO ↔ Entity mapper logic |
|  | TanStack React Query controller payload |
|  | SOLID-compliant Pure UI React Component |

## 默认防御加固

在生成 REST API 的瞬间自动追加拦截策略，防止暴露任何不受保护的接口。

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## 超凡的自动编织技术 (Auto-Wiring)

生成文件很容易，但修改现有工程最容易出错。CLI 全面自动化了以下系统集成节点：

- .sln 工程的注入。
- Program.cs (主机构建注入)。
- appsettings.json (环境连接信息扩展)。
- docker-compose.yml (微服务服务注册)。
- permissions.ts (React 侧常量映射)。
- src/app/ (服务端页面挂载)。
- Proxy 等前端环境修改。

> [!TIP]
> 无损消除上述挂载而不破坏系统自身。

## 数据库与 API 交互体系

消除网络与建库命令的繁琐。

- 自动执行 SqlServer, Oracle 和 PostgreSQL 的交叉运算。
- 捕获远端 OpenAPI/Swagger 文件以更新强类型 Zod 验证和模型。

<!-- Database Migration Commands -->
```bash
# Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql)
$ scripe db add-migration Initial -m CRM

# Generate migration for a specific provider only
$ scripe db add-migration Initial -m CRM -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
$ scripe db update -m CRM

# Override provider for update
$ scripe db update -m CRM -p Oracle

# Remove last migration from all 3 providers
$ scripe db remove-migration -m CRM

# Remove last migration from a specific provider only
$ scripe db remove-migration -m CRM -p SqlServer

# Rebuild frontend schemas to mirror live Backend structure
$ scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m crm
```

## 系统配置文件

解析根目录下的 scripe.config.json 以探寻项目实际文件目录。

<!-- scripe.config.json -->
```json
{
  "backend": {
    "root": "./SCRIPE-Backend",
    "solutionFile": "SCRIPE-Backend.sln",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API",
    "coreDir": "src/Core"
  },
  "frontend": {
    "root": "./SCRIPE-Frontend",
    "modulesDir": "src/modules",
    "appDir": "src/app",
    "coreDir": "src/core",
    "localesDir": "src/core/locales"
  },
  "defaults": {
    "targetFramework": "net10.0",
    "languages": ["en", "ar"]
  }
}
```

## 自动命名变异引擎

输入单数大写驼峰单词，它将在全局产生无数正确大小写、复数与宏常量名称。

| Variant | Example (InvoiceItem) | Usage |
| --- | --- | --- |
| name | InvoiceItem | C# classes, PascalCase structures |
| namePlural | InvoiceItems | Collections, API Controllers |
| camelName | invoiceItem | TypeScript endpoints/variables |
| camelNamePlural | invoiceItems | React Query models |
| kebabName | invoice-item | File names, URLs |
| kebabNamePlural | invoice-items | Browser Route paths |
| snakeName | invoice_item | Database columns |
| snakeNamePlural | invoice_items | Database tables |
| upperSnakeName | INVOICE_ITEM | Environment variables, constants |

### 工程环境支持

包含针对 .NET 与 NPM 构建与运行的统合快捷操作。

<!-- Utility Build Trees -->
```bash
# Fast installation trees targeting specific ecosystems
$ scripe install all        # Both CLI and Frontend via npm/pnpm
$ scripe install frontend   # Only Frontend

# Fast compilation targets
$ scripe build all          # Typescript CLI -> dotnet build -> pnpm build
$ scripe build backend      # dotnet build 

# Local Server Proxies
$ scripe dev frontend       # Next.js Server
$ scripe dev backend        # Kestrel .NET Engine
```

## 完整命令参考 (v4.0)

SCRIPE CLI 拥有 10 个不同类别的 123 个命令，涵盖开发和运维生命周期的每个方面。以下是完整的参考表。

| Category | Key Commands | Scope & Actions |
| --- | --- | --- |
| Scaffolding | new-module, new-feature, new-event, new-spec, new-validator, new-enum, new-middleware, new-hook, new-component, new-page, new-dto, new-mapper, new-repository, new-service, new-seeder, new-test, new-controller, new-job, new-integration-test, scaffold | Generate full-stack domain layers, controllers, viewmodels, database migrations, and clean architecture contracts. |
| Database | db add-migration, db update, db remove-migration, db seed, db reset, db status, db backup | Run migrations across SqlServer/Oracle/PostgreSql, seed development/production data, reset tables, or schedule backups. |
| Development | dev frontend, dev backend, dev all | Start hot-reloaded development hosts for Kestrel and Next.js concurrently. |
| Building | build backend, build frontend, build all, build cli | Compile specific parts of the modular monolith and build the CLI from source. |
| Testing | test, test backend, test frontend, e2e | Execute unit and integration tests, run coverage, or trigger Playwright E2E browser tests. |
| Code Quality | lint, format, validate-locales, arch-check | Enforce linting/formatting rules, sync translations parity, or execute deep architecture audits. |
| Docker | docker up, docker down, docker build, docker logs, docker status | Orchestrate local containerized services (Redis, RabbitMQ, Gateway). |
| Security | env init, env validate, secrets generate, audit | Scaffold environment variables, check appsettings, generate cryptography keys, and audit package vulnerabilities. |
| Diagnostics | info, doctor, list, clean | Analyze system prerequisites, inspect registered modules/routes/permissions, and prune bin/obj/cache folders. |
| Ecosystem | trace, benchmark, changelog, publish, config | Inspect OpenTelemetry logs, execute k6 load tests, generate release changelogs, and manage config options. |

---

## See Also

- [企业级数据库迁移 (Migrations)](../../technical-docs/07-infrastructure)
- [强大的确定性工具](../../commercial-docs/15-developer)



---

# 文件存储系统 (File Storage)

策略模式适配器：支持本地盘、AWS S3、阿里云/Azure 对象存储的无缝切换。

底层接口抹平了物理存放的差异，使得云端与私有化部署仅在配置参数上有别。

## 存储层架构

**File Storage Architecture (Strategy Pattern)**

```mermaid
graph TD
    interface(["IFileStorageService"])
    %% interface: Abstraction interface
    local(["LocalFileStorage"])
    %% local: wwwroot/ filesystem
    azure(["AzureBlobStorage"])
    %% azure: Azure Blob Containers
    aws{{"AwsS3Storage"}}
    %% aws: AWS S3 Buckets
    minio["MinIOStorage"]
    %% minio: Self-hosted S3-compatible
    local -->|"implements"| interface
    azure -->|"implements"| interface
    aws -->|"implements"| interface
    minio -->|"implements"| interface
```

## 

<!-- IFileStorageService — Contract -->
```csharp
public interface IFileStorageService
{
    Task<string> UploadAsync(Stream stream, string fileName,
        string folder, CancellationToken ct = default);

    Task<Stream?> DownloadAsync(string path,
        CancellationToken ct = default);

    Task<bool> DeleteAsync(string path,
        CancellationToken ct = default);

    Task<bool> ExistsAsync(string path,
        CancellationToken ct = default);

    Task<FileMetadata> GetMetadataAsync(string path,
        CancellationToken ct = default);

    string GetPublicUrl(string path);
}
```

## 

#### Local Storage

<!-- appsettings.json — Local -->
```json
{
  "FileStorage": {
    "Provider": "Local",
    "Local": {
      "BasePath": "wwwroot/uploads",
      "RequestPath": "/uploads",
      "MaxFileSizeMB": 10,
      "AllowedExtensions": [".jpg", ".png", ".pdf", ".docx"]
    }
  }
}
```

#### Azure Blob

<!-- appsettings.json — Azure Blob -->
```json
{
  "FileStorage": {
    "Provider": "AzureBlob",
    "AzureBlob": {
      "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=...",
      "ContainerName": "scripe-uploads",
      "MaxFileSizeMB": 50,
      "EnableCDN": true,
      "CDNEndpoint": "https://cdn.scripe.dev"
    }
  }
}
```

#### AWS S3

<!-- appsettings.json — AWS S3 -->
```json
{
  "FileStorage": {
    "Provider": "AwsS3",
    "AwsS3": {
      "BucketName": "scripe-uploads",
      "Region": "us-east-1",
      "AccessKeyId": "AKIA...",
      "SecretAccessKey": "...",
      "MaxFileSizeMB": 50
    }
  }
}
```

#### MinIO

<!-- appsettings.json — MinIO (Self-Hosted) -->
```json
{
  "FileStorage": {
    "Provider": "MinIO",
    "MinIO": {
      "Endpoint": "minio.internal:9000",
      "BucketName": "scripe-uploads",
      "AccessKey": "minioadmin",
      "SecretKey": "minioadmin",
      "UseSSL": false
    }
  }
}
```

## 

<!-- Upload Flow with Validation -->
```csharp
// In Controller
[HttpPost("upload")]
[RequestSizeLimit(10_000_000)] // 10 MB
public async Task<IActionResult> Upload(IFormFile file)
{
    // 1. Validate file
    var validation = _fileValidator.Validate(file);
    if (!validation.IsValid)
        return BadRequest(validation.Errors);

    // 2. Generate safe filename
    var safeFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

    // 3. Upload via storage service
    var path = await _storage.UploadAsync(
        file.OpenReadStream(),
        safeFileName,
        "avatars", // folder
        ct
    );

    // 4. Return public URL
    return Ok(new { url = _storage.GetPublicUrl(path) });
}
```

## 防毒与文件验证

| Validation | Rule | Error Message |
| --- | --- | --- |
| File size | Max 10 MB (configurable) | File exceeds maximum size |
| Image dimensions | Max 4096×4096 px | Image dimensions too large |
| Extension whitelist | .jpg, .png, .gif, .webp, .pdf, .docx | File type not allowed |
| MIME type check | Verify MIME matches extension | File content doesn't match extension |
| Magic bytes | Check file header bytes | Corrupted or fake file detected |
| Filename sanitization | Remove special chars, limit length | Applied automatically |

> [!TIP]
> 

---

## See Also

- [系统维护、大屏数据及基础设施 API](../../technical-docs/05-api-reference)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)
- [数据保护](../../technical-docs/04-security)



---

# 弹性与熔断 (Resilience)

Polly 策略体系对内外部 HTTP 请求的保护机制。

在遭遇外部服务掉线或网络抖动时，防止 SCRIPE 服务器堆积过多死请求导致全面雪崩。

## 弹性架构

**Resilience Policy Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    timeout["Timeout Policy"]
    %% timeout: 30s default
    retry{{"Retry Policy"}}
    %% retry: Exponential backoff
    circuit(["Circuit Breaker"])
    %% circuit: Fail-fast on degraded service
    service(["External Service"])
    req --> timeout
    timeout --> retry
    retry --> circuit
    circuit --> service
```

## 指数退避重试 (Retry Policy)

<!-- Retry Policy Configuration -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15, 16, 17 -->
```csharp
/// <summary>
/// Configures retry with exponential or linear backoff + jitter.
/// Only retries on transient HTTP errors (5xx, 408, network errors).
/// </summary>
services.AddResilientHttpClient("InventoryService", configuration);

// Under the hood:
builder.AddRetry(new HttpRetryStrategyOptions
{
    MaxRetryAttempts = options.Retry.MaxRetryAttempts,        // Default: 3
    BackoffType = options.Retry.BackoffType == "Exponential"
        ? DelayBackoffType.Exponential
        : DelayBackoffType.Linear,
    Delay = TimeSpan.FromMilliseconds(options.Retry.BaseDelayMs), // Default: 500ms
    MaxDelay = TimeSpan.FromMilliseconds(options.Retry.MaxDelayMs), // Default: 30s
    UseJitter = options.Retry.UseJitter,                      // Default: true
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .HandleResult(r => r.StatusCode == HttpStatusCode.RequestTimeout)
        .Handle<HttpRequestException>(),
});
```

| Attempt | Exponential Delay | Linear Delay | With Jitter |
| --- | --- | --- | --- |
| 1st retry | 500ms | 500ms | 500ms ± 250ms |
| 2nd retry | 1,000ms | 1,000ms | 1,000ms ± 500ms |
| 3rd retry | 2,000ms | 1,500ms | 2,000ms ± 1,000ms |
| 4th retry | 4,000ms | 2,000ms | 4,000ms ± 2,000ms |

## 熔断器策略 (Circuit Breaker)

如果外部服务连挂 5 次，直接切断通讯并保持静默 30 秒，不再发起请求。

<!-- Circuit Breaker Configuration -->
```csharp
builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
{
    FailureRatio = options.CircuitBreaker.FailureRatio,      // Default: 0.5 (50%)
    MinimumThroughput = options.CircuitBreaker.MinThroughput, // Default: 10
    SamplingDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.SamplingDurationSeconds),       // Default: 30s
    BreakDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.BreakDurationSeconds),          // Default: 30s
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .Handle<HttpRequestException>(),
});
```

| State | Behavior | Transitions To |
| --- | --- | --- |
| Closed (Normal) | Requests pass through normally | Open (when failure ratio > threshold) |
| Open (Tripped) | Requests fail-fast immediately (no call) | Half-Open (after break duration) |
| Half-Open (Testing) | One test request allowed through | Closed (on success) / Open (on failure) |

## 悲观超时控制 (Timeout Policy)

<!-- Timeout Policy -->
```csharp
builder.AddTimeout(TimeSpan.FromSeconds(
    options.Timeout.TimeoutSeconds       // Default: 30
));

// When timeout triggers:
// - CancellationToken is cancelled
// - TimeoutRejectedException is thrown
// - Retry policy may retry the request
```

## 配置参数调整

<!-- appsettings.json — Resilience Configuration -->
```json
{
  "Resilience": {
    "Retry": {
      "MaxRetryAttempts": 3,
      "BackoffType": "Exponential",
      "BaseDelayMs": 500,
      "MaxDelayMs": 30000,
      "UseJitter": true
    },
    "CircuitBreaker": {
      "FailureRatio": 0.5,
      "MinThroughput": 10,
      "SamplingDurationSeconds": 30,
      "BreakDurationSeconds": 30
    },
    "Timeout": {
      "TimeoutSeconds": 30
    }
  }
}
```

> [!TIP]
> 

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)
- [API 安全](../../technical-docs/04-security)



---

# 网关与部署 (Gateway & Deployment)

YARP 反向代理、模块分离技术、IIS 部署以及 Linux Kestrel 启动指南。

SCRIPE 面向生产环境的灵活部署之道。

## YARP API 网关

路由中心：负责流量分发、SSL 卸载以及针对微服务端口的代理与负载均衡。

**Gateway Architecture**

```mermaid
graph LR
    client(["Frontend / Mobile"])
    gateway(["YARP Gateway"])
    %% gateway: Reverse proxy + load balancing
    identity(["Identity Module"])
    %% identity: Auth, Users, Roles
    inventory{{"Inventory Module"}}
    %% inventory: (Future)
    hr["HR Module"]
    %% hr: (Future)
    client --> gateway
    gateway -->|"/api/v1/auth/*"| identity
    gateway -->|"/api/v1/inventory/*"| inventory
    gateway -->|"/api/v1/hr/*"| hr
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/api/v1/{**catch-all}" },
        "Transforms": [
          { "PathPattern": "/api/v1/{**catch-all}" }
        ]
      },
      "hangfire-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hangfire/{**catch-all}" }
      },
      "hubs-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hubs/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity": {
        "Destinations": {
          "primary": { "Address": "https://localhost:7001" },
          "secondary": { "Address": "https://localhost:7002" }
        },
        "LoadBalancingPolicy": "RoundRobin",
        "HealthCheck": {
          "Active": {
            "Enabled": true,
            "Interval": "00:00:30",
            "Timeout": "00:00:10",
            "Path": "/health"
          }
        }
      }
    }
  }
}
```

## 模块控制系统

环境变量直接控制编译包是否只加载指定业务逻辑以降低内存。

<!-- Conditional Module Loading via Environment Variable -->
<!-- highlight lines: 2, 4, 21, 22, 23, 24 -->
```csharp
// Program.cs — Module registration
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "all";

switch (moduleName.ToLower())
{
    case "identity":
        builder.Services.AddIdentityModule(configuration);
        break;
    case "inventory":
        builder.Services.AddInventoryModule(configuration);
        break;
    case "all":
    default:
        builder.Services.AddIdentityModule(configuration);
        builder.Services.AddInventoryModule(configuration);
        break;
}

// ModuleControllerFeatureProvider filters controllers per module
builder.Services.AddControllers()
    .ConfigureApplicationPartManager(manager =>
        manager.FeatureProviders.Add(
            new ModuleControllerFeatureProvider(moduleName)));
```

## 多形态部署模式

| 单体模式 (Monolith) |  |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) |  MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string |  Per-module database |
| ✅ No YARP gateway needed |  YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) |  Independent scaling per module |
| ✅ Shared appsettings.json |  Per-service configuration |
| ✅ Direct method calls between modules |  HTTP/gRPC between services |

## IIS (Windows Server) 部署指南

### Step 1: 

使用 dotnet publish 产生独立二进制运行库。

### Step 2: 

设定物理目录。

### Step 3: 

挂载 MODULE_NAME 及数据库账号。

### Step 4: 

务必将应用池选择为 'No Managed Code'，交由 .NET Core Module 在独立进程执行。

## Kestrel 宿主服务配置

<!-- Kestrel Production Configuration -->
```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://0.0.0.0:7001",
        "Certificate": {
          "Path": "/certs/scripe.pfx",
          "Password": "cert-password"
        }
      },
      "Http": {
        "Url": "http://0.0.0.0:5001"
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 10485760,
      "RequestHeadersTimeout": "00:00:30"
    }
  }
}
```

> [!NOTE]
> 微服务运行时会在独立的端口唤醒，再由代理接管入口映射。

---

## See Also

- [依赖注入 (DI)](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)



---

# 健康检查与 K8s 探针

企业级健康端点，用于 Kubernetes 存活、就绪和启动探针，包含5项独立检查。

SCRIPE 提供5个企业级健康端点，专为 Kubernetes 编排、负载均衡器集成和运维监控而设计。每个端点验证特定的基础设施依赖关系，并返回结构化的 JSON 响应。

## 健康端点架构

**Health Check Endpoint Architecture**

```mermaid
graph LR
    lb(["Load Balancer / K8s"])
    live(["/health/live"])
    %% live: Always 200
    startup(["/health/startup"])
    %% startup: DB migration + seed
    ready{{"/health/ready"}}
    %% ready: DB + Redis + Modules
    health["/health"]
    %% health: All checks (auth)
    deep["/health/deep"]
    %% deep: Full diagnostic (auth)
    lb --> live
    lb --> startup
    lb --> ready
    lb --> health
    lb --> deep
```

## 健康端点

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## 独立健康检查

每项检查验证特定的基础设施依赖关系。检查并行运行以最小化延迟。失败的检查返回详细的错误信息，但不会泄露敏感的连接字符串。故障状态可按检查配置——数据库和启动故障返回 Unhealthy，而 Redis、SMTP 和存储返回 Degraded。

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## 健康检查注册

健康检查在 HealthCheckExtensions.cs 中集中注册，并带有明确的标签和故障状态。标签决定哪个端点包含每个检查。

<!-- HealthCheckExtensions.cs — Check Registration -->
```csharp
services.AddHealthChecks()
    // Database (primary dependency — Unhealthy = kill pod)
    .AddCheck<DatabaseHealthCheck>("database",
        HealthStatus.Unhealthy,
        tags: ["db", "ready", "startup", "deep"])
    // Redis (conditional — Degraded = keep pod, use fallback)
    .AddCheck<RedisHealthCheck>("redis",
        HealthStatus.Degraded,
        tags: ["cache", "ready", "deep"])
    // SMTP (email sending)
    .AddCheck<SmtpHealthCheck>("smtp",
        HealthStatus.Degraded,
        tags: ["smtp", "deep"])
    // Blob Storage (file uploads)
    .AddCheck<StorageHealthCheck>("storage",
        HealthStatus.Degraded,
        tags: ["storage", "deep"])
    // Startup (DB migrated + seed data present)
    .AddCheck<StartupHealthCheck>("startup",
        HealthStatus.Unhealthy,
        tags: ["startup"])
    // Module Health (monolith: in-process / microservice: HTTP)
    .AddCheck<ModuleHealthCheck>("modules",
        HealthStatus.Degraded,
        tags: ["modules", "ready", "deep"]);
```

## Kubernetes 探针配置

SCRIPE 的健康端点直接映射到 Kubernetes 探针类型。启动探针在首次部署时允许最多5分钟（30次失败 × 10秒间隔）用于数据库迁移。

<!-- Kubernetes Deployment — Health Probes -->
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: scripe-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: scripe
          image: scripe-api:latest
          ports:
            - containerPort: 5001
          # STARTUP: Allow up to 5 minutes for DB migration on first deploy
          startupProbe:
            httpGet:
              path: /health/startup
              port: 5001
            failureThreshold: 30    # 30 × 10s = 5 minutes max
            periodSeconds: 10
          # LIVENESS: Is the process alive? If not, K8s kills the pod
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5001
            initialDelaySeconds: 5
            periodSeconds: 15
            timeoutSeconds: 3
            failureThreshold: 3
          # READINESS: Can this pod handle traffic? If not, remove from LB
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5001
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
```

## Docker Compose 健康检查

对于 Docker Compose 部署，在服务定义中配置健康检查。使用 /health/live 进行基本存活检查，/health/ready 进行就绪检查。设置 start_period 以让数据库迁移有时间完成。

<!-- docker-compose.yml — Health Check Configuration -->
```yaml
services:
  scripe-api:
    image: scripe-api:latest
    ports:
      - "5001:5001"
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/live || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 60s    # Wait for DB migration before checking
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  # Monolith mode: single service with all modules
  # Microservice mode: one service per module with MODULE_NAME env var
  scripe-identity:
    image: scripe-api:latest
    environment:
      - MODULE_NAME=Identity
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/ready || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
```

## 响应格式

SCRIPE 根据端点支持两种响应格式。公共探针端点返回最小化 JSON。认证端点返回详细响应，包括每项检查的持续时间、标签、负载数据和异常详情。

<!-- Minimal Response — /health/live, /health/startup, /health/ready -->
```json
{
  "status": "Healthy",
  "duration": 23.4567,
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": null
    },
    {
      "name": "redis",
      "status": "Healthy",
      "description": "Redis not configured (using in-memory cache)"
    }
  ]
}
```

<!-- Detailed Response — /health, /health/deep (authenticated) -->
```json
{
  "status": "Healthy",
  "duration_ms": 45.789,
  "timestamp": "2026-04-06T21:00:00Z",
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": "SQL Server connected",
      "duration_ms": 12.34,
      "tags": ["db", "ready", "startup", "deep"],
      "data": null,
      "exception": null
    },
    {
      "name": "smtp",
      "status": "Degraded",
      "description": "SMTP server unreachable",
      "duration_ms": 5000.0,
      "tags": ["smtp", "deep"],
      "data": { "host": "smtp.example.com", "port": "587" },
      "exception": {
        "type": "SocketException",
        "message": "Connection refused"
      }
    }
  ]
}
```

## 环境专属指南

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> 对于 IIS 部署：配置 Application Request Routing (ARR) 健康探针使用 /health/ready 作为检查 URL。对于 Azure App Service：配置健康检查路径 = /health/ready。

---

## See Also

- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [网关与部署 (Gateway & Deployment)](../../technical-docs/07-infrastructure)
- [可观测性与监控](../../technical-docs/07-infrastructure)



---

# 可观测性与监控

OpenTelemetry 分布式追踪、Prometheus 指标、Grafana Loki 集中日志和预配置的告警规则。

SCRIPE 实现了基于开放标准的完整可观测性栈：OpenTelemetry 用于分布式追踪，Prometheus 用于指标收集，Grafana Loki 用于集中日志记录，Jaeger 用于追踪可视化。

## 可观测性栈架构

**SCRIPE Observability Stack**

```mermaid
graph TD
    app(["SCRIPE Backend"])
    %% app: OpenTelemetry SDK
    metrics(["Prometheus"])
    %% metrics: Scrapes /metrics
    traces(["Jaeger"])
    %% traces: OTLP gRPC :4317
    logs{{"Loki"}}
    %% logs: Serilog push API
    grafana["Grafana"]
    %% grafana: Unified dashboards
    app --> metrics
    app --> traces
    app --> logs
    metrics --> grafana
    traces --> grafana
    logs --> grafana
```

## 分布式追踪 (OpenTelemetry)

TracingBehavior 为每个命令和查询处理程序创建 OpenTelemetry span，具有自动模块检测、请求类型识别和持续时间测量。

<!-- TracingBehavior.cs — AstraFlow mediator Pipeline Tracing -->
```csharp
/// <summary>
/// Creates an OpenTelemetry span for every SCRIPE request handler.
/// Auto-detects the module from the handler's namespace.
/// Pipeline order: Exception → Validation → Auth → FeatureCheck →
///                 Cache → TRACING → Audit → Handler
/// </summary>
public class TracingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
{
    private static readonly ActivitySource Source = new("SCRIPE.Mediator");

    public async Task<TResponse> Handle(
        TRequest request, RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var kind = requestName.EndsWith("Query")
            ? "Query" : "Command";
        var module = DetectModule(typeof(TRequest).Namespace);

        using var activity = Source.StartActivity(
            $"AstraFlow mediator {kind}: {requestName}",
            ActivityKind.Internal);

        activity?.SetTag("astraflow.request_type", requestName);
        activity?.SetTag("astraflow.kind", kind);
        activity?.SetTag("astraflow.module", module);

        try
        {
            var response = await next();
            activity?.SetStatus(ActivityStatusCode.Ok);
            return response;
        }
        catch (Exception ex)
        {
            activity?.SetStatus(ActivityStatusCode.Error, ex.Message);
            activity?.RecordException(ex);
            throw;
        }
    }
}
```

| Span Tag | Example Value | Purpose |
| --- | --- | --- |
| astraflow.request_type | GetAdminsQuery | Identify the handler being executed |
| astraflow.kind | Query / Command | Distinguish read vs write operations |
| astraflow.module | Identity / Entitlements | Filter traces by module in Jaeger UI |
| astraflow.duration_ms | 45 | Performance profiling and SLA monitoring |
| otel.status_code | OK / ERROR | Error attribution and alert triggering |

## Prometheus 指标

/metrics 端点以 Prometheus 文本格式公开 OpenTelemetry 指标。Prometheus 每15秒抓取此端点。

<!-- prometheus.yml — Scrape Configuration -->
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

# Load alert rules
rule_files:
  - /etc/prometheus/alerts/*.yml

scrape_configs:
  # ── Monolith Mode (single target) ──
  - job_name: 'scripe-backend'
    static_configs:
      - targets: ['host.docker.internal:5001']
    metrics_path: '/metrics'
    scrape_interval: 15s

  # ── Microservice Mode (one target per module) ──
  # Uncomment and configure per deployed module:
  # - job_name: 'scripe-identity'
  #   static_configs:
  #     - targets: ['identity-service:5001']
  # - job_name: 'scripe-entitlements'
  #   static_configs:
  #     - targets: ['entitlements-service:5004']
  # - job_name: 'scripe-gateway'
  #   static_configs:
  #     - targets: ['gateway-service:5010']
```

| Metric | Type | Description |
| --- | --- | --- |
| http_server_request_duration_seconds | Histogram | HTTP request duration broken down by method, path, and status code |
| http_server_active_requests | Gauge | Number of HTTP requests currently being processed |
| dotnet_gc_collections_total | Counter | GC collection count by generation (0, 1, 2) |
| process_cpu_seconds_total | Counter | Total CPU time consumed by the process |
| process_working_set_bytes | Gauge | Current working set memory in bytes |

## 集中日志 (Serilog + Loki)

Serilog 用机器名称、环境、关联ID、租户ID和模块标签丰富每条日志条目。配置 Loki 后，日志实时推送。

<!-- ServiceExtensions.cs — Serilog + Loki Configuration -->
```csharp
builder.Host.UseSerilog((context, loggerConfig) =>
{
    loggerConfig
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithEnvironmentName()
        .Enrich.WithProperty("Application", "SCRIPE");

    // Loki sink — opt-in via configuration
    // Leave Loki:Url empty in dev to disable (logs go to console only)
    // Set Loki:Url in staging/production to enable centralized logging
    var lokiUrl = context.Configuration["Loki:Url"];
    if (!string.IsNullOrEmpty(lokiUrl))
    {
        loggerConfig.WriteTo.GrafanaLoki(lokiUrl,
            labels: [
                new LokiLabel { Key = "app", Value = "scripe" },
                new LokiLabel { Key = "environment",
                    Value = context.HostingEnvironment.EnvironmentName },
            ],
            propertiesAsLabels: [
                "Application", "CorrelationId",
                "TenantId", "ModuleTag"
            ]);
    }
});
```

| Enrichment | Source | Purpose |
| --- | --- | --- |
| MachineName | System.Environment | Identify which server/container/pod emitted the log |
| EnvironmentName | ASPNETCORE_ENVIRONMENT | Distinguish Development/Staging/Production logs |
| CorrelationId | X-Correlation-ID header | Trace a single request across ALL log entries and services |
| TenantId | JWT claims (auto-extracted) | Filter logs by tenant in multi-tenant deployment |
| ModuleTag | Auto-detected from endpoint/namespace | Filter logs by module (Identity, Entitlements, Products, etc.) |
| Application | Static enrichment | Fixed label 'SCRIPE' — distinguish from other apps in shared Loki |

## 告警规则

预配置的 Prometheus 告警规则检测关键和警告条件。关键告警在高错误率、数据库故障和极端延迟时触发。

| Alert | Severity | Condition | Action |
| --- | --- | --- | --- |
| HighErrorRate | Critical | >5% of requests return 5xx for 5 minutes | Page on-call engineer immediately |
| DatabaseDown | Critical | Health check fails for 1 minute | Auto-failover if configured, otherwise escalate |
| HighP99Latency | Critical | P99 response time >5s for 10 minutes | Scale up pods or investigate slow queries |
| ServiceDown | Critical | No metrics received for 2 minutes | Restart container, check deployment |
| HighP95Latency | Warning | P95 response time >2s for 5 minutes | Monitor trend, investigate if persists |
| AuthSpikeAnomaly | Warning | >50 auth failures in 5 minutes | Check for brute force attack, verify IP blocking |
| HighMemoryUsage | Warning | >85% memory utilization for 10 minutes | Investigate memory leak, check GC metrics |
| HighCPUUsage | Warning | >90% CPU usage for 5 minutes | Scale horizontally, profile hot paths |
| DiskSpaceLow | Warning | <10% free disk space | Clean old logs/snapshots, extend volume |

## Docker 监控栈

预构建的 Docker Compose 文件启动完整的监控栈，自动配置数据源、仪表板和告警规则。

<!-- Start Monitoring Stack -->
```bash
# Start the full monitoring stack (from SCRIPE root directory)
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml up -d

# ═══════════════════════════════════════════════════════════
# Access Points:
# ═══════════════════════════════════════════════════════════
# Grafana:    http://localhost:3001  (admin / scripe-admin)
# Prometheus: http://localhost:9090  (metrics store + alerts)
# Jaeger:     http://localhost:16686 (distributed tracing UI)
# Loki:       http://localhost:3100  (log aggregation API only)
#
# Your app exposes:
#   /metrics  → Prometheus scrapes this every 15s
#   OTLP :4317 → Jaeger receives traces via gRPC
#   Serilog   → Pushes logs to Loki (when Loki:Url is set)
# ═══════════════════════════════════════════════════════════

# Verify everything is running
docker ps --filter name=scripe- --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# View Prometheus targets (should show "UP")
curl http://localhost:9090/api/v1/targets | jq '.data.activeTargets[].health'

# Stop the monitoring stack
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml down
```

## 可观测性配置

<!-- appsettings.Development.json — Development (Console only) -->
```json
{
  "Observability": {
    "ExporterType": "Console",
    "ServiceName": "SCRIPE-Dev",
    "OtlpEndpoint": "http://localhost:4317",
    "TraceSampleRatio": 1.0,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": ""
  }
}
```

<!-- appsettings.Production.json — Production (Full stack) -->
```json
{
  "Observability": {
    "ExporterType": "Otlp",
    "ServiceName": "SCRIPE-Production",
    "OtlpEndpoint": "http://jaeger:4317",
    "TraceSampleRatio": 0.1,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": "http://loki:3100"
  }
}
```

| Environment | ExporterType | TraceSampleRatio | Loki:Url | Notes |
| --- | --- | --- | --- | --- |
| Development | Console | 1.0 (100%) | Empty (disabled) | All traces to console, no external deps needed |
| Docker Compose (local) | Otlp | 1.0 (100%) | http://loki:3100 | Full stack via monitoring compose, 100% sampling |
| Staging | Otlp | 0.5 (50%) | http://loki:3100 | Half traces sampled, validates production config |
| Production | Otlp | 0.1 (10%) | http://loki:3100 | 10% sampling to reduce overhead, all logs still pushed |
| IIS (Windows) | Otlp | 0.1 (10%) | http://loki-server:3100 | Point to your Grafana stack server hostname |

> [!WARNING]
> 生产环境中：将 TraceSampleRatio 设置为0.1，更改 Grafana 默认密码，通过反向代理 IP 白名单限制 /metrics 端点访问。

---

## See Also

- [健康检查与 K8s 探针](../../technical-docs/07-infrastructure)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [企业审计追踪](../../technical-docs/07-infrastructure)



---

# 企业审计追踪

完整的审计日志，具有自动模块检测、关联追踪、SignalR 实时广播和45+事件类型。

SCRIPE 的企业审计追踪捕获平台上每个重要操作——从身份验证事件和实体变更到权限修改和安全事件。

## 审计追踪架构

**Audit Trail Data Flow**

```mermaid
graph LR
    action(["User Action"])
    middleware(["RequestLoggingMiddleware"])
    %% middleware: HTTP request capture
    interceptor(["AuditableEntityInterceptor"])
    %% interceptor: Entity change tracking
    service{{"AuditService"}}
    %% service: Common audit handler
    db(["AuditLogs Table"])
    %% db: Persistent storage
    signalr["SignalR Hub"]
    %% signalr: Real-time broadcast
    action --> middleware
    middleware --> service
    interceptor --> service
    service --> db
    service --> signalr
```

## AuditLog 实体模式

AuditLog 实体为每个可审计事件捕获全面的上下文。旧值和新值存储为 JSON 快照。

| Column | Type | Nullable | Purpose |
| --- | --- | --- | --- |
| Id | Guid | No | Unique audit entry identifier (auto-generated) |
| EventType | string(50) | No | Event classification — see Event Types table below |
| HttpMethod | string(10) | Yes | HTTP verb (GET, POST, PUT, DELETE) |
| Endpoint | string(500) | Yes | API path that was called (e.g., /api/admins/123) |
| EntityType | string(100) | Yes | Entity affected (Admin, Role, Tenant, Edition, etc.) |
| EntityId | string(100) | Yes | Encrypted entity ID (AES-256 encrypted) |
| OldValues | JSON (nvarchar max) | Yes | Previous state snapshot — stored for update/delete operations |
| NewValues | JSON (nvarchar max) | Yes | New state snapshot — stored for create/update operations |
| ChangedProperties | string(1000) | Yes | Comma-separated list of changed field names |
| UserId | Guid | Yes | Who performed the action (null for anonymous/system) |
| TenantId | Guid | Yes | Tenant context — used for scoping in tenant dashboards |
| Username | string(100) | Yes | Display name of the user who performed the action |
| IsAdmin | bool | No | Whether the user is an admin (for client-user distinction) |
| IpAddress | string(50) | Yes | Client IP address (IPv4 or IPv6) |
| UserAgent | string(500) | Yes | Browser/device user agent string |
| CorrelationId | string(50) | Yes | Links all audit entries from the same HTTP request |
| ModuleTag | string(50) | Yes | Auto-detected module (Identity, Entitlements, System, etc.) |
| StatusCode | int | Yes | HTTP response status code (200, 400, 401, 403, 500, etc.) |
| DurationMs | long | Yes | Request processing time in milliseconds |
| IsSuccess | bool | No | Whether the operation succeeded (default: true) |
| ErrorMessage | string(max) | Yes | Error details if operation failed |
| Metadata | JSON (nvarchar max) | Yes | Additional context data as JSON (e.g., batch counts, custom data) |
| Timestamp | DateTime | No | UTC timestamp of the event (default: DateTime.UtcNow) |

## 自动模块检测

AuditService 通过分析 API 端点路径或实体类型名称自动确定哪个模块生成了每个审计事件。

| Detection Source | Example Input | Detected Module | Priority |
| --- | --- | --- | --- |
| Event Type (hardcoded) | Login, LoginFailed, Logout | Identity | Highest — event-based override |
| Endpoint path | /api/admins/123 | Identity | Primary — URL-based detection |
| Endpoint path | /api/roles | Identity | Primary |
| Endpoint path | /api/tenants | Identity | Primary |
| Endpoint path | /api/editions | Entitlements | Primary |
| Endpoint path | /api/features | Entitlements | Primary |
| Endpoint path | /api/subscriptions | Entitlements | Primary |
| Endpoint path | /api/audit-logs | System | Primary |
| Endpoint path | /api/products | Products (auto-capitalized) | Fallback — unknown modules auto-mapped |
| Entity Type name | Admin, Role, Tenant | Identity | Secondary — entity-based detection |
| Entity Type name | Edition, Feature | Entitlements | Secondary |

<!-- AuditService.cs — Module Detection Logic -->
```csharp
private string DetectModule(AuditLog log)
{
    // Priority 1: Event-type hardcoded mapping
    if (log.EventType is AuditEventTypes.Login
        or AuditEventTypes.LoginFailed
        or AuditEventTypes.Logout
        or AuditEventTypes.TokenRefresh)
        return "Identity";

    // Priority 2: Endpoint path-based mapping
    if (!string.IsNullOrEmpty(log.Endpoint))
    {
        var segment = ExtractFirstSegment(log.Endpoint);
        return _endpointModuleMap.GetValueOrDefault(
            segment, Capitalize(segment));
    }

    // Priority 3: Entity type-based mapping
    if (!string.IsNullOrEmpty(log.EntityType))
        return _entityModuleMap.GetValueOrDefault(
            log.EntityType, "System");

    return "System"; // Fallback
}
```

## 审计事件类型 (45+)

| Category | Event Types | Description |
| --- | --- | --- |
| Authentication | Login, LoginFailed, Logout, TokenRefresh | User session lifecycle events |
| CRUD Operations | Create, Update, Delete | Entity data mutations with old/new value snapshots |
| Security | AccessDenied, PrivilegeEscalationAttempt, AdminImpersonation | Security-sensitive or blocked actions |
| Password | PasswordChange, PasswordReset, PasswordChanged | Credential management events |
| Account | AccountLocked, AccountUnlocked, AdminStatusChanged | Account state changes |
| 2FA | TwoFactorEnabled, TwoFactorDisabled, TwoFactorVerified, BackupCodeUsed, BackupCodesRegenerated | Multi-factor authentication lifecycle |
| Session | SessionRevoked, AllSessionsRevoked | Session management and forced logout |
| RBAC | RoleAssigned, RoleUnassigned, PermissionGranted, PermissionRevoked, ScopeChanged | Access control changes |
| Tenant | TenantAccess, HierarchyAccess, TenantPermissionsUpdated, BulkTenantCascadeDelete | Tenant hierarchy and cross-tenant operations |
| Bulk Operations | BulkAdminDelete, BulkAdminStatusUpdate | Batch mutations affecting multiple entities |
| Profile | ProfileUpdated | User self-service profile changes |
| Guardian | GuardianAdminDeleteBlocked, GuardianAdminTransferBlocked, GuardianAdminDemoteBlocked, GuardianAdminDeactivateBlocked, GuardianRoleDeleteBlocked, GuardianRolePermissionBlocked, GuardianTenantCreated | Protection system enforcement — prevents destruction of critical resources |
| System | Request, Error | HTTP request logging and unhandled error tracking |

## 实时广播

审计事件（排除常规 HTTP 请求日志）通过 SignalR 广播给已连接的客户端。事件通过租户特定组进行范围限定。

<!-- SignalR Audit Broadcasting -->
```csharp
// Audit events are broadcast to connected dashboards in real-time.
// Routine HTTP request logs (EventType == "Request") are excluded
// to avoid flooding the WebSocket channel.

if (log.EventType != AuditEventTypes.Request)
{
    var dto = MapToSignalRDto(log);

    // 1. Tenant-specific group (tenant admins see their own events)
    if (log.TenantId.HasValue)
    {
        await _hubContext.Clients
            .Group(HubGroupNames.ForTenant(log.TenantId.Value))
            .AuditEvent(dto);
    }

    // 2. Global group (super admins see everything)
    await _hubContext.Clients
        .Group(HubGroupNames.Global)
        .AuditEvent(dto);
}
```

## 审计日志查询 API

审计日志查询端点支持12个参数的综合过滤。所有过滤器均为可选并可组合。结果分页（默认：20条，最大：100条）并按时间戳降序排序。

<!-- AuditLog Query Examples -->
```bash
# Get all audit logs (paginated)
GET /api/audit-logs?page=1&pageSize=20

# Filter by event type
GET /api/audit-logs?eventType=Login&page=1&pageSize=50

# Filter by module
GET /api/audit-logs?moduleTag=Identity

# Filter by date range
GET /api/audit-logs?dateFrom=2026-04-01&dateTo=2026-04-06

# Filter by user
GET /api/audit-logs?userId=<encrypted-id>

# Trace a request (find all logs from one HTTP request)
GET /api/audit-logs?correlationId=abc-123-def

# Combined filters
GET /api/audit-logs?eventType=Create&entityType=Admin&moduleTag=Identity&dateFrom=2026-04-01
```

| Filter Parameter | Type | Description |
| --- | --- | --- |
| eventType | string | Filter by AuditEventType (Login, Create, Update, Delete, etc.) |
| entityType | string | Filter by entity name (Admin, Role, Tenant, Edition) |
| userId | string (encrypted) | Filter by the user who performed the action |
| tenantId | string (encrypted) | Filter by tenant context |
| moduleTag | string | Filter by module (Identity, Entitlements, System) |
| dateFrom | datetime | Start of date range (ISO 8601 format) |
| dateTo | datetime | End of date range (ISO 8601 format) |
| correlationId | string | Trace all entries from a single HTTP request |
| isSuccess | bool | Filter by success/failure status |
| search | string | Full-text search across Endpoint, EntityType, Username |
| page | int | Page number (default: 1) |
| pageSize | int | Items per page (default: 20, max: 100) |

> [!TIP]
> 专业提示：使用 CorrelationId 跟踪单个 HTTP 请求在所有审计条目中的完整生命周期。

---

## See Also

- [审计系统 (Audit System)](../../technical-docs/03-features)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [可观测性与监控](../../technical-docs/07-infrastructure)



---

# 负载测试与备份

k6 性能测试套件，包含 SLA 阈值、CI/CD 集成和多提供商备份策略。

SCRIPE 包含 k6 负载测试脚本以验证性能 SLA，配合全面的备份和灾难恢复策略。

## k6 测试套件

两个预构建的 k6 测试套件覆盖关键用户旅程：身份验证流程和 CRUD 操作。

| Test Suite | File | Stages | What It Tests |
| --- | --- | --- | --- |
| Auth Flow | tests/load/auth-flow.js | 2m ramp → 50 VUs × 5m → 1m ramp-down | Login → JWT retrieval → protected endpoints → health check → concurrent sessions |
| CRUD Operations | tests/load/crud-operations.js | 2m ramp → 30 VUs × 5m → 1m ramp-down | Create → Read (paginated) → Update → Delete with spike scenarios |

## SLA 阈值

| Metric | Threshold | Description | SLA Impact |
| --- | --- | --- | --- |
| http_req_duration (P95) | < 2000ms | 95% of requests must complete within 2 seconds | Pipeline FAILS if breached |
| http_req_duration (P99) | < 5000ms | 99% of requests must complete within 5 seconds | Pipeline FAILS if breached |
| http_req_failed | < 1% | Less than 1% of requests may return errors | Pipeline FAILS if breached |
| http_req_duration (avg) | < 500ms | Average response time under 500ms | Pipeline FAILS if breached |
| scr_login_duration (P95) | < 3000ms | 95% of login requests complete in 3 seconds | Auth-specific SLA |
| scr_login_fail_rate | < 5% | Less than 5% of login attempts may fail | Auth reliability SLA |

## 身份验证流程测试脚本

auth-flow.js 测试模拟真实的用户身份验证模式：使用凭据登录、使用 JWT 令牌访问受保护端点和验证健康检查端点。自定义指标（scr_login_duration、scr_login_fail_rate）独立跟踪身份验证 SLA。

<!-- tests/load/auth-flow.js — Key Sections -->
```javascript
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// ── Custom Metrics (visible in k6 output + Grafana) ──
const loginDuration = new Trend('scr_login_duration', true);
const loginFailRate = new Rate('scr_login_fail_rate');
const tokenRefreshDuration = new Trend('scr_token_refresh_duration', true);

// ── Environment Configuration ──
const BASE_URL = __ENV.BASE_URL || 'http://localhost:5001';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'superadmin@scripe.org';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'P@ssw0rd';

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up to 50 concurrent users
    { duration: '5m', target: 50 },   // Sustain load for 5 minutes
    { duration: '1m', target: 0 },    // Ramp down gracefully
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'],
    'scr_login_duration': ['p(95)<3000'],
    'scr_login_fail_rate': ['rate<0.05'],
    'http_req_failed': ['rate<0.01'],
  },
};

// Test Flow: Login → Protected Endpoint → Health Check
export default function () {
  group('1. Login', () => { /* POST /api/auth/login */ });
  group('2. Access Protected Endpoint', () => { /* GET /api/admins/current */ });
  group('3. Health Check', () => { /* GET /health/ready */ });
  sleep(Math.random() * 2 + 1); // Random 1-3s think time
}
```

## 运行负载测试

<!-- Running k6 Load Tests -->
```bash
# ═══════════════════════════════════════════════════════════
# INSTALL k6
# ═══════════════════════════════════════════════════════════
# Windows:  winget install k6  (or choco install k6)
# macOS:    brew install k6
# Linux:    sudo apt install k6
# Docker:   docker run --rm -i grafana/k6 run - <script.js

# ═══════════════════════════════════════════════════════════
# DEVELOPMENT (local backend)
# ═══════════════════════════════════════════════════════════
# Start your backend first: dotnet run (or scripe dev backend)
k6 run tests/load/auth-flow.js
k6 run tests/load/crud-operations.js

# ═══════════════════════════════════════════════════════════
# DOCKER COMPOSE (containerized backend)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=http://host.docker.internal:5001

# ═══════════════════════════════════════════════════════════
# STAGING / PRODUCTION (remote server)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=https://api.staging.scripe.org \
  --env ADMIN_EMAIL=staging-admin@scripe.org \
  --env ADMIN_PASSWORD=StrongP@ss123

# ═══════════════════════════════════════════════════════════
# CUSTOM PARAMETERS
# ═══════════════════════════════════════════════════════════
# Override VUs and duration for quick smoke tests
k6 run tests/load/auth-flow.js -u 10 --duration 30s

# Heavy load test (100 concurrent users, 10 minutes)
k6 run tests/load/auth-flow.js -u 100 --duration 10m

# Output to JSON for CI/CD analysis
k6 run tests/load/auth-flow.js --out json=results.json

# Output to Prometheus for Grafana dashboards
k6 run tests/load/auth-flow.js \
  --out experimental-prometheus-rw \
  --env K6_PROMETHEUS_RW_SERVER_URL=http://localhost:9090/api/v1/write
```

## CI/CD 集成

k6 与 GitHub Actions、GitLab CI 和 Azure Pipelines 集成。测试在容器化的后端实例上运行，并等待健康就绪后执行。当任何 SLA 阈值被突破时，管道自动失败。

<!-- GitHub Actions — Load Test Job -->
```yaml
name: Load Tests
on:
  schedule:
    - cron: '0 3 * * 1'    # Every Monday at 3 AM
  workflow_dispatch:         # Manual trigger

jobs:
  load-test:
    runs-on: ubuntu-latest
    services:
      api:
        image: scripe-api:latest
        ports: ['5001:5001']
        env:
          ASPNETCORE_ENVIRONMENT: Staging
          Database__Provider: SqlServer
          Database__ConnectionString: ${{ secrets.TEST_DB_CONNECTION }}
    steps:
      - uses: actions/checkout@v4

      - name: Wait for API readiness
        run: |
          for i in {1..30}; do
            curl -sf http://localhost:5001/health/ready && break
            sleep 5
          done

      - name: Run Auth Flow Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/auth-flow.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}
            --out json=auth-results.json

      - name: Run CRUD Operations Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/crud-operations.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}

      - name: Upload Results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: k6-results
          path: auth-results.json
```

## 备份与灾难恢复

SCRIPE 支持多提供商备份策略，为每个数据库引擎提供特定的工具和频率。

| Component | Strategy | Frequency | Retention | Recovery Tool |
| --- | --- | --- | --- | --- |
| SQL Server | Full + Differential + Transaction Log | Daily / Hourly / 15min | 30 days | SSMS Restore or T-SQL RESTORE DATABASE |
| Oracle | RMAN Full + Incremental + Archive Log | Weekly / Daily / Continuous | 30 days | RMAN RECOVER + RESTORE |
| PostgreSQL | pg_dump + WAL archiving | Daily + Continuous | 30 days | pg_restore + Point-in-Time Recovery |
| Redis | RDB snapshots + AOF persistence | Hourly + Real-time | 7 days | redis-cli --rdb / AOF replay |
| File Storage | Cloud provider snapshots or rsync | Daily | 90 days | Cloud console restore or rsync reverse |
| Audit Logs | Separate backup (compliance requirement) | Daily | 1 year minimum | SQL restore to read-only replica |

<!-- Backup & Recovery Commands -->
```bash
# ═══════════════════════════════════════════════════════════
# SQL SERVER BACKUP (Windows / Docker)
# ═══════════════════════════════════════════════════════════
# Full backup
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "BACKUP DATABASE Scripe TO DISK='/backups/scr_full.bak'"

# Point-in-time restore
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "RESTORE DATABASE Scripe FROM DISK='/backups/scr_full.bak' \
   WITH STOPAT='2026-04-06T20:00:00'"

# ═══════════════════════════════════════════════════════════
# POSTGRESQL BACKUP (Linux / Docker)
# ═══════════════════════════════════════════════════════════
# Full dump
pg_dump -h localhost -U scripe -d scr_db -F c > scr_backup.dump

# Restore
pg_restore -h localhost -U scripe -d scr_db scr_backup.dump

# ═══════════════════════════════════════════════════════════
# REDIS BACKUP
# ═══════════════════════════════════════════════════════════
# Trigger RDB snapshot
redis-cli BGSAVE

# Copy RDB file
cp /var/lib/redis/dump.rdb /backups/redis_$(date +%Y%m%d).rdb
```

> [!WARNING]
> 重要提醒：每季度测试一次灾难恢复程序。从未恢复过的备份不是备份——而是一种希望。

---

## See Also

- [可观测性与监控](../../technical-docs/07-infrastructure)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [健康检查与 K8s 探针](../../technical-docs/07-infrastructure)



---

# SCRIPE Studio

可视化开发者仪表板，提供实时模块管理、代码生成器、开发服务器控制和嵌入式终端。

SCRIPE Studio 是一个功能完整的可视化开发者仪表板，提供实时 Web 界面用于管理模块、运行代码生成器、控制开发服务器、执行数据库操作、管理 Docker 容器等 —— 全部在一个浏览器标签页中完成。

## Studio 架构

Studio 由两个组件组成：引擎（Express + Socket.io + SQLite，端口 4201）处理 API 请求、命令执行和实时流。UI（Next.js，端口 4200）提供 19 个页面，涵盖开发工作流的所有方面。

## 安全模型

纵深防御安全：令牌认证（每次启动生成）、命令白名单验证、集中式输入净化、速率限制（每 IP 200 req/min）、CORS 白名单（仅 localhost）和 URL 验证。

## Studio 功能

- 仪表板 — 健康评分、活动动态、模块统计和系统概览。
- 模块管理器 — 通过可视化界面和实时反馈创建、删除、检查和浏览模块。
- 代码生成器 — 通过表单界面生成事件、规范、验证器、枚举、Hooks、组件和页面。
- 开发服务器 — 一键启动、停止和重启后端和前端服务器。
- 数据库 — 运行迁移、填充数据、检查迁移状态、备份数据库和重置模块。
- Docker — 管理 Docker Compose 服务、查看日志、检查容器健康状态。
- 终端 — 嵌入式终端，支持命令历史、ANSI 输出渲染和 WebSocket 流式传输。
- 配置编辑器 — 查看和编辑 .env、appsettings.json 和 scripe.config.json 中的环境变量。
- 包管理器 — 为前端和后端添加、删除和更新 npm 和 NuGet 包。
- 安全工具 — 生成 JWT/AES 密钥、运行漏洞审计和验证环境完整性。

## Studio CLI 命令

Studio 完全通过 SCRIPE CLI 启动和管理。scripe studio 命令支持开发模式 (--dev)、生产模式、仅构建模式 (studio build)、自定义端口 (--port, --engine-port) 和无头模式 (--no-browser)。

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [SCRIPE CLI 命令行工具](../../technical-docs/07-infrastructure)
- [概述](../../technical-docs/01-get-started)



---

# 新增前端业务模块

基于 SOLID View/ViewModel 模式向工程内挂载前端模块的详尽步骤。

本教程指导您从零搭建一个业务功能完备的前端微模块，并将其完美拼接到整体平台中。

## 前置条件

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## 实战步骤

### Step 1: 1. 组建物理目录

分离领域层 (Domain)、数据层 (Data) 与展示层 (Presentation)。

### Step 2: 2. 定义数据模型

起草强类型声明和 Zod 验证规则。

### Step 3: 3. 创建仓储 (Repository)

编写网络请求获取逻辑及 TanStack 更新。

### Step 4: 4. 映射依赖注入

在前端 DI 提供者中注册仓储接口。

### Step 5: 5. 构建 ViewModel 引擎

将获取、分页、编辑逻辑统合在核心的 Hook 中。

### Step 6: 6. 绘制纯净视图 (View)

创建轻量化的 UI 画布，不夹杂任何逻辑 (保持约 60 行以内)。

### Step 7: 7. 建立路由与导览

编写 page.tsx 使其能被 URL 解析并编入平台侧边栏。

## 标准目录拓扑

<!-- Module Directory Structure -->
```text
src/modules/inventory/
├── di.ts                        # Module DI container (wires sub-modules)
├── index.ts                     # Public exports (barrel file)
└── products/                    # Products sub-module folder
    ├── index.ts                 # Sub-module barrel
    ├── locales/                 # Translations owned by sub-module
    │   ├── products.en.ts
    │   ├── products.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/
        │   │   └── Product.ts   # Rich domain entity class
        │   └── interfaces/
        │       ├── IProductService.ts
        │       └── IProductRepository.ts
        ├── data/
        │   ├── models/
        │   │   └── ProductModel.ts  # API DTO (ProductModel)
        │   ├── services/
        │   │   └── ProductService.ts # Service layer
        │   ├── mappers/
        │   │   └── ProductMapper.ts # DTO ↔ Domain Entity Mapper
        │   └── repositories/
        │       └── ProductRepository.ts # Repository implementation
        └── presentation/
            ├── viewmodels/
            │   └── useProductListViewModel.ts # UI-Logic ViewModel
            ├── views/
            │   └── ProductListView.tsx        # Pure presentation view
            └── components/
                ├── ProductStats.tsx
                └── ProductFilters.tsx
```

## 模型声明

<!-- products/src/domain/entities/Product.ts -->
```typescript
export interface ProductData {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category: string;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt?: string;
}

export class Product {
  constructor(private readonly data: ProductData) {}

  get id() { return this.data.id; }
  get name() { return this.data.name; }
  get sku() { return this.data.sku; }
  get price() { return this.data.price; }
  get quantity() { return this.data.quantity; }
  get category() { return this.data.category; }
  get isActive() { return this.data.isActive; }
  get tenantId() { return this.data.tenantId; }
  get createdAt() { return this.data.createdAt; }
  get updatedAt() { return this.data.updatedAt; }

  // Computed properties
  get displayName() { return this.data.name || "Unnamed"; }

  // Immutable update helper
  copyWith(updates: Partial<ProductData>): Product {
    return new Product({ ...this.data, ...updates });
  }
}
```

## 接口仓储

#### Domain Repository Interface

<!-- products/src/domain/interfaces/IProductRepository.ts -->
```typescript
import { PagedResult, ListParams } from '@core/common/types';
import { Product } from '../entities/Product';

export interface IProductRepository {
  getAll(params: ListParams): Promise<PagedResult<Product>>;
  getById(id: string): Promise<Product>;
  create(data: CreateProductRequest): Promise<Product>;
  update(id: string, data: Partial<CreateProductRequest>): Promise<Product>;
  delete(id: string): Promise<void>;
}
```

#### Data Service

<!-- products/src/data/services/ProductService.ts -->
```typescript
import type { IApiService } from '@core/interfaces/api.interface';
import { API_ENDPOINTS, buildUrl } from '@core/config/api-endpoints';
import type { ProductModel } from '../models/ProductModel';

export class ProductService {
  constructor(private readonly api: IApiService) {}

  async getAll(params: ListParams): Promise<PagedResult<ProductModel>> {
    const url = buildUrl(API_ENDPOINTS.INVENTORY.LIST, params);
    return this.api.get<PagedResult<ProductModel>>(url);
  }

  async getById(id: string): Promise<ProductModel> {
    return this.api.get<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }

  async create(data: CreateProductRequest): Promise<ProductModel> {
    return this.api.post<ProductModel>(API_ENDPOINTS.INVENTORY.BASE, data);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<ProductModel> {
    return this.api.put<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`, data);
  }

  async delete(id: string): Promise<void> {
    await this.api.delete<void>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }
}
```

#### Data Mapper

<!-- products/src/data/mappers/ProductMapper.ts -->
```typescript
import { Product } from '../../domain/entities/Product';
import type { ProductModel } from '../models/ProductModel';

export class ProductMapper {
  static toEntity(dto: ProductModel): Product {
    // ALWAYS null-coalesce DTO fields in mappers to ensure type safety
    return new Product({
      id: dto.id ?? '',
      name: dto.name ?? '',
      sku: dto.sku ?? '',
      price: dto.price ?? 0,
      quantity: dto.quantity ?? 0,
      category: dto.category ?? '',
      isActive: dto.isActive ?? false,
      tenantId: dto.tenantId ?? '',
      createdAt: dto.createdAt ?? '',
      updatedAt: dto.updatedAt,
    });
  }
}
```

#### Data Repository

<!-- products/src/data/repositories/ProductRepository.ts -->
```typescript
import type { IProductRepository } from '../../domain/interfaces/IProductRepository';
import type { ProductService } from '../services/ProductService';
import { Product } from '../../domain/entities/Product';
import { ProductMapper } from '../mappers/ProductMapper';

export class ProductRepository implements IProductRepository {
  constructor(private readonly service: ProductService) {}

  async getAll(params: ListParams): Promise<PagedResult<Product>> {
    const result = await this.service.getAll(params);
    return {
      items: result.items.map(ProductMapper.toEntity),
      totalCount: result.totalCount,
    };
  }

  async getById(id: string): Promise<Product> {
    const model = await this.service.getById(id);
    return ProductMapper.toEntity(model);
  }

  async create(data: CreateProductRequest): Promise<Product> {
    const model = await this.service.create(data);
    return ProductMapper.toEntity(model);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<Product> {
    const model = await this.service.update(id, data);
    return ProductMapper.toEntity(model);
  }

  async delete(id: string): Promise<void> {
    await this.service.delete(id);
  }
}
```

## 控制反转容器

<!-- di.ts — Module DI Container -->
```typescript
import { getModuleApiService } from '@core/services/api-factory';
import { ProductService } from './products/src/data/services/ProductService';
import { ProductRepository } from './products/src/data/repositories/ProductRepository';
import type { IProductRepository } from './products/src/domain/interfaces/IProductRepository';

export interface InventoryContainer {
  productRepository: IProductRepository;
}

let _container: InventoryContainer | null = null;

function getInventoryContainer(): InventoryContainer {
  if (!_container) {
    const apiService = getModuleApiService('INVENTORY');
    const productService = new ProductService(apiService);
    _container = {
      productRepository: new ProductRepository(productService),
    };
  }
  return _container;
}

export const inventoryContainer = {
  get productRepository() {
    return getInventoryContainer().productRepository;
  },
};
```

## ViewModel 控制器

<!-- useProductListViewModel.ts — Orchestrator -->
```typescript
'use client';
import { useCrudViewModel } from '@core/crud';
import { inventoryContainer } from '../../../di';
import { Product } from '../../domain/entities/Product';
import { column } from '@core/crud/helpers/column-helper';
import { useI18n } from '@core/providers/LanguageProvider';

export function useProductListViewModel() {
  const repo = inventoryContainer.productRepository;
  const { t } = useI18n();

  const table = useCrudViewModel<Product, CreateProductRequest, Partial<CreateProductRequest>>(['products'], {
    getAll: async (params) => {
      const res = await repo.getAll(params);
      return { items: res.items, pagination: { totalCount: res.totalCount } };
    },
    create: async (data) => {
      await repo.create(data);
    },
    update: async (id, data) => {
      await repo.update(id, data);
    },
    delete: async (id) => {
      await repo.delete(id);
    },
  });

  const columns = [
    column.index('No'),
    column.text('name', t('products.name')),
    column.text('sku', t('products.sku')),
    column.text('price', t('products.price')),
    column.status('isActive', t('status'), {
      true: { label: t('active'), variant: 'success' },
      false: { label: t('inactive'), variant: 'danger' }
    }),
  ];

  return { table, columns };
}
```

## 视图展现层

<!-- views/ProductListView.tsx — Pure UI (~60 lines max) -->
```tsx
'use client';
import { GenericCrudView } from '@core/crud';
import { useProductListViewModel } from '../viewmodels/useProductListViewModel';
import { useI18n } from '@core/providers/LanguageProvider';

export function ProductListView() {
  const { table, columns } = useProductListViewModel();
  const { t } = useI18n();

  return (
    <GenericCrudView
      crud={table}
      columns={columns}
      title={t('products.title')}
      createButtonLabel={t('products.create')}
    />
  );
}
```

## 路由配置

<!-- src/app/(modules)/inventory/page.tsx — Server Connector -->
```tsx
import { Metadata } from 'next';
import { ProductListView } from '@modules/inventory';

export const metadata: Metadata = {
  title: 'Inventory | SCRIPE',
  description: 'Manage products and inventory',
};

export default function InventoryPage() {
  return <ProductListView />;
}
```

> [!TIP]
> 在提交 PR 前务必检查：禁止私自跨模块 Import、保证语言包补充、检查视图代码量是否符合 SOLID 标准。

---

## See Also

- [前端架构](../../technical-docs/02-architecture)
- [CRUD 系统](../../technical-docs/06-frontend)
- [新增后端服务模块](../../technical-docs/08-tutorials)



---

# 新增后端服务模块

在微服务拆分基础下的 C# Clean Architecture 与 CQRS 开发指南。

指导建立可被微服务网关切离、受到严格审计追踪管控的 .NET API 控制器。

## 前置条件

- .NET 8 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## 实战步骤

### Step 1: 1. 创建项目层级

利用类库 (Class Library) 构建领域、应用及基础设施分离的结构。

### Step 2: 2. 确立审计化领域实体

模型继承 AuditableEntity 后填充业务属性。

### Step 3: 3. 建立操作命令 (Commands)

编写增、删、改并绑定 FluentValidation 管线。

### Step 4: 4. 构建极速查询 (Queries)

使用只读投影 (AsNoTracking) 实现查询对象。

### Step 5: 5. 适配仓储与上下文

针对 EF Core 构建接口落地与配置文。

### Step 6: 6. 曝光至依赖注入

挂载服务生命周期以便让宿主系统能收集到 Handler。

### Step 7: 7. 提供 API 控制器

设立 RESTful 边界、安全角色及 Swagger 描述。

### Step 8: 8. 系统注册与建表

将模块标识添加进系统并实施 Database Migration 建表。

## 核心工程解剖

<!-- Backend Module — Project Structure -->
```text
src/Modules/Inventory/
├── Inventory.Application/
│   ├── Commands/
│   │   ├── CreateProduct/
│   │   │   ├── CreateProductCommand.cs
│   │   │   ├── CreateProductHandler.cs
│   │   │   └── CreateProductValidator.cs
│   │   └── UpdateProduct/
│   │       ├── UpdateProductCommand.cs
│   │       ├── UpdateProductHandler.cs
│   │       └── UpdateProductValidator.cs
│   ├── Queries/
│   │   ├── GetProducts/
│   │   │   ├── GetProductsQuery.cs
│   │   │   └── GetProductsHandler.cs
│   │   └── GetProductById/
│   │       ├── GetProductByIdQuery.cs
│   │       └── GetProductByIdHandler.cs
│   ├── DTOs/
│   │   ├── ProductDto.cs
│   │   └── CreateProductDto.cs
│   └── Mappings/
│       └── ProductMappingRule.cs
│
├── Inventory.Domain/
│   ├── Entities/
│   │   └── Product.cs
│   ├── Events/
│   │   ├── ProductCreatedEvent.cs
│   │   └── ProductUpdatedEvent.cs
│   └── Interfaces/
│       └── IProductRepository.cs
│
├── Inventory.Infrastructure/
│   ├── Data/
│   │   ├── InventoryDbContext.cs
│   │   └── Configurations/
│   │       └── ProductConfiguration.cs
│   ├── Repositories/
│   │   └── ProductRepository.cs
│   └── DependencyInjection.cs
│
└── Inventory.API/
    └── Controllers/
        └── ProductsController.cs
```

## 实体及 Fluent API

<!-- Domain/Entities/Product.cs -->
<!-- highlight lines: 5, 6, 16, 17, 20, 21, 22 -->
```csharp
/// <summary>
/// Product entity — inherits from AuditableEntity for automatic
/// CreatedAt/UpdatedAt/DeletedAt tracking and tenant awareness.
/// </summary>
public class Product : AuditableEntity, ITenantAwareEntity
{
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    
    // ITenantAwareEntity
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    
    // Domain Events
    public void MarkCreated()
    {
        AddDomainEvent(new ProductCreatedEvent(Id, Name, SKU));
    }
}
```

## 分离式的命令执行

#### Command

<!-- Commands/CreateProduct/CreateProductCommand.cs -->
```csharp
public record CreateProductCommand(
    string Name,
    string SKU,
    decimal Price,
    int Quantity,
    string Category
) : ICommand<ProductDto>;
```

#### Handler

<!-- Commands/CreateProduct/CreateProductHandler.cs -->
```csharp
public class CreateProductHandler
    : ICommandHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly IDataScopeService _scope;

    public async Task<Result<ProductDto>> Handle(
        CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name,
            SKU = request.SKU,
            Price = request.Price,
            Quantity = request.Quantity,
            Category = request.Category,
            TenantId = _scope.TenantId, // Auto tenant-scoped
        };

        product.MarkCreated(); // Raises domain event
        await _repo.AddAsync(product, ct);

        return Result.Success(_mapper.Map<ProductDto>(product));
    }
}
```

#### Validator

<!-- Commands/CreateProduct/CreateProductValidator.cs -->
```csharp
public class CreateProductValidator
    : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator(IProductRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty().MaximumLength(200);
        
        RuleFor(x => x.SKU)
            .NotEmpty().MaximumLength(50)
            .MustAsync(async (sku, ct) =>
                !await repo.ExistsAsync(p => p.SKU == sku))
            .WithMessage("SKU already exists");
        
        RuleFor(x => x.Price)
            .GreaterThan(0);
        
        RuleFor(x => x.Quantity)
            .GreaterThanOrEqualTo(0);
    }
}
```

## 服务挂接

<!-- Infrastructure/DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddInventoryModule(
        this IServiceCollection services, IConfiguration config)
    {
        // DbContext
        services.AddDbContext<InventoryDbContext>(options =>
            options.UseOracle(config.GetConnectionString("DefaultConnection")));

        // Repositories
        services.AddScoped<IProductRepository, ProductRepository>();

        // Request handlers and validators are scanned centrally by AddCoreApplication
        // from the module marker types collected in API ModuleRegistration.

        return services;
    }
}
```

## 请求拦截层

<!-- API/Controllers/ProductsController.cs -->
<!-- highlight lines: 4, 15, 21, 27 -->
```csharp
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[PermissionRequired("products.view")]
public class ProductsController : ControllerBase
{
    private readonly ISender _sender;

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] GetProductsQuery query)
        => HandleResult(await _sender.Send(query));

    [HttpPost]
    [PermissionRequired("products.create")]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductCommand command)
        => HandleResult(await _sender.Send(command));

    [HttpPut("{id}")]
    [PermissionRequired("products.update")]
    public async Task<IActionResult> UpdateProduct(
        Guid id, [FromBody] UpdateProductCommand command)
        => HandleResult(await _sender.Send(command with { Id = id }));

    [HttpDelete("{id}")]
    [PermissionRequired("products.delete")]
    public async Task<IActionResult> DeleteProduct(Guid id)
        => HandleResult(await _sender.Send(new DeleteProductCommand(id)));
}
```

## 整体登记

<!-- Program.cs — Add Module -->
<!-- highlight lines: 2, 3, 8 -->
```csharp
// Add to the module switch in Program.cs:
case "inventory":
    builder.Services.AddInventoryModule(configuration);
    break;
case "all":
default:
    builder.Services.AddIdentityModule(configuration);
    builder.Services.AddInventoryModule(configuration); // NEW
    break;
```

> [!WARNING]
> 每次变动表结构，务必确认能够平滑通过 'dotnet ef database update'。

---

## See Also

- [CQRS 管道](../../technical-docs/02-architecture)
- [依赖注入 (DI)](../../technical-docs/02-architecture)
- [新增前端业务模块](../../technical-docs/08-tutorials)



---

# 合规模块

GDPR、CCPA和PDPA合规自动化——法规、DSR处理、同意管理、数据保留、清单和报告生成。

合规模块是SCRIPE内置的监管合规引擎。它通过提供自动化工具管理数据主体请求、同意记录、保留政策并生成支持审计的合规报告，帮助平台运营商及其租户遵守主要的数据保护法（GDPR、CCPA、PDPA）。

> [!NOTE]
> **合规注意事项**
> 
> 合规模块对于维持监管遵循和避免罚款至关重要。请确保所有功能都正确映射到数据处理政策。

## 什么是合规模块？

合规模块提供了涵盖完整合规生命周期的六个相互关联的子系统。SCRIPE租户无需从头开始构建合规工具，即可获得一个支持生产环境的系统，用于跟踪、自动化和报告其数据保护义务。

### FileText 



### Shield 



### Clock 



### Database 



### BarChart 



### Bell 



## 六个子系统

每个子系统负责特定的合规领域：

```mermaid
graph TD
    dsr["数据主体请求 (DSR) — 管理数据主体的权利请求（导出、删除、纠正、限制）。"]
    %% dsr: 处理主体请求（导出、删除、纠正）
    consent["同意管理 — 记录、跟踪并审计用户同意的授予和撤销。"]
    %% consent: 对同意状态和快照的不可变跟踪
    retention["数据保留政策 — 定义数据的保留时间以及过期后的处理方式（删除或匿名化）。"]
    %% retention: 根据时长执行数据销毁政策
    inventory["数据清单 — 平台处理的所有个人数据类别的注册表。"]
    %% inventory: 映射跨模块的敏感个人可识别信息位置
    reports["合规报告 — 生成异步的审计就绪报告（GDPR概览、DSR摘要、同意审计等）。"]
    %% reports: 生成RoPA和DPIA合规报告
    identity["身份模块"]
    %% identity: 提供用户/管理员上下文和授权
    entitlements["权益模块"]
    %% entitlements: 使用功能门控控制合规能力
    identity -->|"发起请求"| dsr
    identity -->|"授予/撤销"| consent
    entitlements -->|"门控政策"| retention
    inventory -->|"引导删除"| dsr
    inventory -->|"目标数据"| retention
    dsr -->|"审计跟踪"| reports
    consent -->|"审计跟踪"| reports
```

## 



|  |  |  |  |
| --- | --- | --- | --- |
| GDPR |  | 30 days | €20M / 4% revenue |
| CCPA / CPRA |  | 45 days | $7,500 / violation |
| LGPD |  | 15 days | 2% revenue (R$50M cap) |
| POPIA |  | 30 days | R10M / imprisonment |
| PDPA |  | 30 days | SGD 1M |

## 后端架构

合规后端遵循标准的SCRIPE 3项目模块布局（领域 / 应用 / 基础设施），并拥有专用的ComplianceDbContext和ComplianceController。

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

### 



|  |  |  |
| --- | --- | --- |
| Command | SubmitDsrCommand |  |
| Command | ReviewDsrCommand |  |
| Command | RecordConsentCommand |  |
| Command | UpdateRetentionPolicyCommand |  |
| Query | GetDsrListQuery |  |
| Query | GetConsentAnalyticsQuery |  |
| Query | GetComplianceDashboardQuery |  |

## 前端架构

前端被组织为src/modules/compliance/下的六个独立子模块，每个子模块都遵循View/ViewModel模式拥有自己的领域、数据和展示层。

| 组件 | 责任 |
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

## API端点概览

所有端点都在/api/v1/compliances/下，需要拥有compliance.view权限的身份验证。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` |  | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` |  | AdminOnly | `compliance_dashboard.view` |

## 



|  |  |  |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR |  |
| compliance.dsr_status_changed | Compliance DSR |  |
| compliance.dsr_completed | Compliance DSR |  |
| compliance.dsr_erasure_confirmed | Compliance DSR |  |
| compliance.dsr_cancelled | Compliance DSR |  |
| compliance.consent_granted | Compliance Consent |  |
| compliance.consent_withdrawn | Compliance Consent |  |
| compliance.retention_policy_updated | Compliance Retention |  |
| compliance.retention_execution_completed | Compliance Retention |  |
| compliance.report_generated | Compliance Reports |  |
| compliance.report_failed | Compliance Reports |  |

## 

### Step 1: 



```bash
scripe db seed --dev -m Compliance
```

### Step 2: 



### Step 3: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: 



### Step 5: 



```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [数据主体请求 (DSR)](../../technical-docs/09-modules/compliance)
- [同意管理](../../technical-docs/09-modules/compliance)
- [数据保留政策](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)



---

# 数据主体请求 (DSR)

管理GDPR/CCPA权利请求——导出、删除、纠正和限制——并提供完整的生命周期跟踪。

数据主体请求（DSR）是个人行使数据保护法规定权利的正式请求。合规模块提供完整的DSR工作流：提交、分配、处理和关闭——带有完整的审计跟踪和SLA跟踪。

> [!NOTE]
> ****
> 
> 

## 请求类型

系统支持GDPR第17条和CCPA定义的四种DSR类型：

|  |  |  |
| --- | --- | --- |
| Access |  | Article 15 |
| Export |  | Article 20 |
| Erasure |  | Article 17 |
| Rectification |  | Article 16 |
| Restriction |  | Article 18 |

## 请求生命周期

DSR从提交到关闭经历一组定义的状态：

```mermaid
graph TD
    create(["提交请求"])
    %% create: 主体请求导出、删除或纠正
    pending(["状态：待处理"])
    %% pending: 记录请求，计算SLA截止日期
    processing{{"状态：处理中"}}
    %% processing: DsrExecutionJob通过ISuspendableModule开始处理模块
    approval["等待管理员"]
    %% approval: 核心操作（删除）需要管理员手动确认
    completed(["状态：已完成"])
    %% completed: 已生成导出或数据已删除；SLA已满足
    rejected["状态：已拒绝"]
    %% rejected: 管理员拒绝请求并附带解决说明
    create -->|"发起"| pending
    pending -->|"后台作业接管"| processing
    processing -->|"如果是自动处理（导出）"| completed
    processing -->|"如果是核心操作（删除）"| approval
    approval -->|"管理员确认"| completed
    approval -->|"管理员拒绝"| rejected
```

## 



> [!WARNING]
> ****
> 
> 

## 实体



|  |  | 管理GDPR/CCPA权利请求——导出、删除、纠正和限制——并提供完整的生命周期跟踪。 |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectEmail | String |  |
| RequestType | Enum |  |
| Status | Enum |  |
| Deadline | DateTime |  |
| ErasureConfirmed | Boolean |  |
| ExportFileUrl | String |  |
| AssignedTo | Guid? |  |

## 



<!-- SubmitDsrCommandHandler.cs -->
<!-- highlight lines: 9, 13, 20 -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## 



> [!TIP]
> ****
> 
> 

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` |  | AdminOnly | `compliance_dsr.manage` |

## 

### Step 1: 



### Step 2: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: 



---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)



---

# 同意管理

记录、跟踪和审计用户同意的授予和撤销，以遵守GDPR第6条和CCPA。

同意管理记录用户每次为特定目的（例如营销电子邮件、分析跟踪）授予或撤销同意的操作。SCRIPE存储完整的同意审计跟踪，包括时间戳、IP地址、用户代理和显示的确切同意版本。

> [!NOTE]
> ****
> 
> 

## 同意状态流



```mermaid
graph TD
    purpose(["同意目的"])
    %% purpose: 定义正在同意的内容（例如营销）
    record(["同意记录"])
    %% record: 用户的当前状态（授予/撤销）按目的
    snapshot{{"同意快照"}}
    %% snapshot: 不可变的单点同意授予/撤销捕获
    job["同意过期作业"]
    %% job: 每日作业撤销过期同意
    purpose -->|"模板"| record
    record -->|"更改时生成"| snapshot
    job -->|"过期则自动撤销"| record
```

## 同意目的

每项同意记录都与特定目的绑定。常见目的包括：

|  |  |  |
| --- | --- | --- |
| Marketing |  |  |
| Analytics |  |  |
| ThirdParty |  |  |
| Essential |  |  |

## 不可变性

同意记录是不可变的且可跟踪完整性。

<!-- ConsentSnapshot.cs -->
```csharp
public class ConsentSnapshot : BaseEntity<Guid>
{
    public Guid ConsentRecordId { get; set; }
    public ConsentState State { get; set; } // Granted/Revoked
    public DateTime Timestamp { get; set; }
    
    // Hash of (RecordId + State + Timestamp + PreviousHash) for tampering detection
    [MaxLength(256)]
    public string IntegrityHash { get; set; } = null!;
}
```

## 



|  |  | 记录、跟踪和审计用户同意的授予和撤销，以遵守GDPR第6条和CCPA。 |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectId | String |  |
| PurposeCode | String |  |
| State | Enum |  |
| IpAddress | String |  |
| UserAgent | String |  |
| PolicyVersion | String |  |

## 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)



---

# 数据保留政策

定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。

数据保留政策定义必须将特定类别的数据保留多长时间，以及保留期满后会发生什么。SCRIPE通过后台作业自动执行这些政策，消除了管理数据生命周期的手动开销。

> [!WARNING]
> ****
> 
> 

## 



```mermaid
graph TD
    policy(["保留政策"])
    %% policy: 定义实体类型、寿命限制和销毁策略
    enforcement(["保留执行作业"])
    %% enforcement: 每周作业以评估政策
    execution{{"保留执行"}}
    %% execution: 销毁操作的审计跟踪
    action(["数据销毁"])
    %% action: 通过ISuspendableModule硬删除或匿名化
    policy -->|"扫描者"| enforcement
    enforcement -->|"触发"| action
    action -->|"记录"| execution
```

## 过期操作

当保留期满时，SCRIPE应用两种操作之一：

|  |  |  |
| --- | --- | --- |
| Hard Delete |  |  |
| Soft Delete |  |  |
| Anonymize |  |  |

## 



<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## 



|  |  | 定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。 |
| --- | --- | --- |
| EntityName | String |  |
| RetentionDays | Int32 |  |
| ActionType | Enum |  |
| IsActive | Boolean |  |
| LastExecutedAt | DateTime? |  |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` |  | AdminOnly | `compliance_retention.view` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)



---

# 数据清单

平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。

数据清单是平台处理的所有个人数据类别的结构化注册表。根据GDPR第30条，控制者必须维护处理活动记录（RoPA）——数据清单即是SCRIPE对此要求的实现。

> [!NOTE]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| Public |  |  |
| Internal |  |  |
| Confidential |  |  |
| Restricted |  |  |

## 



<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    
    // E.g., "Users", "Invoices", "AuditLogs"
    [MaxLength(200)]
    public string EntityName { get; set; } = null!;
    
    // E.g., "Email", "IP Address"
    [MaxLength(200)]
    public string FieldName { get; set; } = null!;
    
    public SensitivityLevel Sensitivity { get; set; }
    
    // Identifies the system or module that owns this data
    [MaxLength(200)]
    public string StorageSystem { get; set; } = null!;
}
```

## 

|  |  | 平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。 |
| --- | --- | --- |
| EntityName | String |  |
| FieldName | String |  |
| Sensitivity | Enum |  |
| StorageSystem | String |  |
| LegalBasis | String |  |
| RetentionPolicyId | Guid? |  |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` |  | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)



---

# 合规报告

生成异步的支持审计的合规报告（GDPR概览、DSR摘要、同意审计、保留分析、数据清单导出）。

合规报告是异步生成的文档，可提供合规状态的审计就绪摘要。报告在后台生成，准备好后即存储供下载，支持监管检查、内部审计和高管汇报。

> [!TIP]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| GDPR Overview |  |  |
| DSR Summary |  |  |
| Consent Audit |  |  |
| Retention Log |  |  |
| Data Inventory |  |  |

## 异步生成

报告是异步生成的，以避免阻塞大型数据集的HTTP请求。当您请求一份报告时，系统立即创建IsReady=false的ComplianceReport记录并对生成作业进行排队。轮询报告列表以检查IsReady何时变为true。

> [!NOTE]
> ****
> 
> 

```mermaid
graph LR
    queue([""])
    job{{""}}
    ready([""])
    download([""])
    queue --> job
    job --> ready
    ready --> download
```

## 



<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)



---

# 权益总览 (Entitlements Overview)

基于版本的功能门控，包含功能、版本、订阅以及基于租户的自定义覆盖。

权益模块是 SCRIPE 的计划与功能管理引擎。它定义了每个租户 (tenant) 能获得哪些能力，计划（版本）如何打包这些能力，以及订阅如何将租户与计划关联起来。

## 什么是权益 (Entitlements)？

权益模块负责根据租户订阅的版本（计划）控制其可访问的功能。它提供了一个三级解析链：功能默认值 → 版本值 → 租户自定义覆盖，从而确保为平台运营商和经销商租户提供最大的灵活性。

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## 架构

权益系统由四个相互关联的领域 (Domains) 组成，它们协同工作以提供完整的功能门控 (feature-gating) 解决方案。

```mermaid
graph TD
    feat["Features"]
    %% feat: Boolean / Numeric / String capabilities
    ed["Editions"]
    %% ed: Named plans (Basic, Pro, Enterprise)
    sub["Subscriptions"]
    %% sub: Tenant ↔ Edition binding
    ovr["Overrides"]
    %% ovr: Per-tenant custom values
    cache["FeatureCache"]
    %% cache: In-memory resolved values
    pipe["FeatureCheckBehavior"]
    %% pipe: AstraFlow mediator pipeline gate
    feat -->|"bundled into"| ed
    ed -->|"linked via"| sub
    sub -->|"resolved into"| cache
    ovr -->|"overrides"| cache
    cache -->|"checked by"| pipe
```

## 四大领域

每个领域负责处理权益生命周期中的特定方面：

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## 功能值解析链

当系统需要确定某个租户的功能值时，它会遵循严格的优先级链。提供值的最高优先级来源将胜出。

<!-- Feature Value Resolution Chain -->
```text
Priority (highest → lowest):

┌─────────────────────────────────────────────────────────────────────────┐
│  1. TenantFeatureOverride  →  Custom value set for THIS specific tenant │
│     Example: "MaxAdmins" = 500 (override for Acme Corp)                 │
├─────────────────────────────────────────────────────────────────────────┤
│  2. EditionFeature         →  Value set in the tenant's active edition  │
│     Example: "MaxAdmins" = 50 (Pro plan default)                        │
├─────────────────────────────────────────────────────────────────────────┤
│  3. Feature.DefaultValue   →  Global fallback for the feature           │
│     Example: "MaxAdmins" = 5 (platform default)                         │
└─────────────────────────────────────────────────────────────────────────┘

Resolution Order:
  Check Override → exists? use it : Check Edition → exists? use it : use Default
```

> [!TIP]
> 解析链采用延迟评估 (lazy evaluation) —— 值在首次解析后会被缓存，并在订阅、版本或覆盖发生变化时失效。

## 管道集成 (Pipeline Integration)

SCRIPE 通过 FeatureCheckBehavior 将权益直接集成到 AstraFlow mediator CQRS 管道中。实现 IRequireFeature 的命令和查询会自动受到门控保护 —— 如果解析出的租户功能值为禁用状态，请求将在到达处理程序之前被拒绝。

<!-- IRequireFeature Interface -->
```csharp
// Mark a command to require a feature
public class CreateChatRoomCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "Chat.Enabled";
    
    // ... command properties
    public string Name { get; set; }
    public string Description { get; set; }
}
```

<!-- FeatureCheckBehavior Pipeline -->
```csharp
public class FeatureCheckBehavior<TRequest, TResponse> 
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequireFeature
{
    private readonly IFeatureCache _cache;
    private readonly ICurrentTenantAccessor _tenant;

    public async Task<TResponse> Handle(
        TRequest request, 
        RequestHandlerDelegate<TResponse> next, 
        CancellationToken ct)
    {
        var tenantId = _tenant.TenantId;
        var featureName = request.RequiredFeatureName;
        
        // Resolve: Override → Edition → Default
        var resolved = await _cache.GetResolvedValue(tenantId, featureName);
        
        if (resolved.ValueType == FeatureValueType.Boolean && resolved.Value == "false")
            return Result.Forbidden("Feature is disabled for your plan");
            
        if (resolved.ValueType == FeatureValueType.Numeric)
        {
            var limit = int.Parse(resolved.Value);
            if (limit != -1) // -1 = unlimited
            {
                var usage = await _cache.GetCurrentUsage(tenantId, featureName);
                if (usage >= limit)
                    return Result.Forbidden("Quota exceeded for your plan");
            }
        }
        
        return await next(); // Feature check passed
    }
}
```

> [!TIP]
> 要将命令隐藏在功能门控之后，只需实现 IRequireFeature 并将 RequiredFeatureName 设置为该功能的稳定系统键（例如 'Chat.Enabled'）。无需编写额外代码。

## CQRS 命令与查询映射

权益模块注册了跨越四个领域的 31 个 AstraFlow mediator 处理程序。每个命令都有一个对应的 FluentValidation 验证器用于输入验证。

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## 依赖注入 (DI) 注册

所有权益服务均通过 DependencyInjection.cs 中的 AddEntitlementsModule 扩展方法进行注册。该模块遵循 SCRIPE 的标准注册模式。

<!-- DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddEntitlementsModule(
        this IServiceCollection services, IConfiguration config)
    {
        // Domain repositories
        services.AddScoped<IFeatureRepository, FeatureRepository>();
        services.AddScoped<IEditionRepository, EditionRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<IFeatureOverrideRepository, FeatureOverrideRepository>();
        
        // Application services
        services.AddScoped<IFeatureCache, FeatureCache>();
        services.AddScoped<IEditionConstraintValidator, EditionConstraintValidator>();
        services.AddScoped<IDowngradeImpactValidator, DowngradeImpactValidator>();
        services.AddScoped<IOverflowPolicyExecutor, OverflowPolicyExecutor>();
        services.AddScoped<IQuotaCounterProvisioner, QuotaCounterProvisioner>();
        
        // AstraFlow mediator pipeline behavior
        services.AddTransient(typeof(IPipelineBehavior<,>), 
            typeof(FeatureCheckBehavior<,>));
        
        // Startup seeder (seeds system features)
        services.AddTransient<IStartupSeeder, EntitlementsStartupSeeder>();
        
        return services;
    }
}
```

## 后端结构

权益后端遵循 SCRIPE 标准的整洁架构 (Clean Architecture) 模块布局，包含领域层 (Domain)、应用层 (Application) 和基础设施层 (Infrastructure)。

<!-- Backend Module Structure -->
```text
Entitlements/
├── Entitlements.Domain/
│   ├── Entities/
│   │   ├── Feature.cs                  # Controllable capability
│   │   ├── Edition.cs                  # Named plan (Basic, Pro, Enterprise)
│   │   ├── EditionFeature.cs           # Feature value within an edition
│   │   ├── EditionVersion.cs           # Versioned snapshot of edition features
│   │   ├── TenantSubscription.cs       # Tenant ↔ Edition binding
│   │   ├── TenantFeatureOverride.cs    # Per-tenant custom value
│   │   └── QuotaCounter.cs            # Usage tracking for numeric features
│   ├── Interfaces/
│   │   ├── IFeatureRepository.cs
│   │   ├── IEditionRepository.cs
│   │   ├── ISubscriptionRepository.cs
│   │   └── IFeatureOverrideRepository.cs
│   ├── Enums/
│   │   ├── FeatureValueType.cs         # Boolean, Numeric, String
│   │   ├── OverflowPolicy.cs           # Block, Warn, Allow
│   │   ├── SubscriptionType.cs         # Monthly, Annual, Lifetime, Trial
│   │   ├── SubscriptionStatus.cs       # Active, Suspended, Cancelled, Expired
│   │   ├── RolloutStrategy.cs          # Immediate, Gradual, Manual
│   │   └── ExpiryBehavior.cs           # Downgrade, Suspend, Grace
│   └── Specifications/
│       └── FeatureSearchSpec.cs
├── Entitlements.Application/
│   ├── Commands/
│   │   ├── Features/     # CreateFeature, UpdateFeature, DeleteFeature
│   │   ├── Editions/     # CRUD + SetFeatures + DirectApply + Versions
│   │   ├── Subscriptions/ # Assign, Upgrade, Downgrade, Suspend, Resume, Cancel
│   │   └── Overrides/    # SetOverride, RemoveOverride
│   ├── Queries/
│   │   ├── Features/     # GetFeatures, GetFeatureById
│   │   ├── Editions/     # GetEditions, GetById, GetFeatures, GetVersions
│   │   ├── Subscriptions/ # GetSubscriptions, GetById, GetDowngradeImpact
│   │   └── Overrides/    # GetOverrides, GetResolvedFeatures
│   ├── DTOs/             # Request/Response DTOs
│   ├── Mapping/          # explicit DTO mapping rules
│   ├── Services/
│   │   └── EditionConstraintValidator.cs
│   └── Abstractions/
│       ├── IFeatureCache.cs
│       ├── IDowngradeImpactValidator.cs
│       ├── IOverflowPolicyExecutor.cs
│       └── IQuotaCounterProvisioner.cs
└── Entitlements.Infrastructure/
    ├── EntitlementsDbContextFactory.cs
    ├── EntitlementsStartupSeeder.cs
    ├── Persistence/
    │   ├── FeatureRepository.cs
    │   ├── EditionRepository.cs
    │   ├── SubscriptionRepository.cs
    │   └── FeatureOverrideRepository.cs
    ├── Caching/
    │   ├── FeatureCache.cs
    │   └── NoOpFeatureCache.cs
    └── DependencyInjection.cs
```

## 前端结构

前端与后端相呼应，包含四个子模块（版本、功能、订阅、覆盖），每个模块都遵循 SOLID 视图/视图模型 (View/ViewModel) 模式。

<!-- Frontend Module Structure -->
```text
src/modules/entitlements/
├── editions/                    # Edition management
│   └── src/
│       ├── domain/
│       │   ├── entities/        # Edition.ts, EditionFeature.ts, EditionVersion.ts
│       │   └── interfaces/      # IEditionRepository.ts
│       ├── data/
│       │   ├── models/          # EditionDto.ts, EditionFeatureDto.ts
│       │   ├── mappers/         # EditionMapper.ts
│       │   └── repositories/    # EditionRepository.ts
│       └── presentation/
│           ├── viewmodels/      # useEditionsViewModel.ts, useEditionDetailViewModel.ts
│           ├── views/           # EditionsView.tsx, EditionDetailView.tsx
│           └── components/      # EditionFeaturesTable.tsx, VersionHistory.tsx
├── features/                    # Feature registry
│   └── src/ { domain, data, presentation }
├── subscriptions/               # Subscription lifecycle
│   └── src/ { domain, data, presentation }
└── overrides/                   # Per-tenant overrides
    └── src/ { domain, data, presentation }
```

## API 控制器

权益模块跨 4 个控制器暴露了 31 个 API 端点 (endpoints)，所有端点均经过 JWT 身份验证，并受基于权限的授权保护。

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## 启用与禁用权益的对比

下表展示了启用权益模块与在没有该模块的情况下运行时的功能差异：

| Capability | Without Entitlements | With Entitlements |
| --- | --- | --- |
| Feature Gating | Manual if/else checks scattered in code | Automatic pipeline-level gating via IRequireFeature |
| Plan Management | Hard-coded tier logic | Dynamic editions with feature bundles |
| Quota Enforcement | No enforcement | Automatic quota tracking with QuotaCounter |
| Plan Changes | Manual DB updates | Safe upgrade/downgrade with impact analysis |
| Custom Deals | Code changes required | Override via API without touching code |
| Version Control | No versioning | Edition versions with rollout strategies |
| Audit Trail | No tracking | Every change audited automatically |
| Reseller Support | Not possible | Tenant-scoped retail editions |

## NoOp 后备机制 (Fallback)

当未加载权益模块时（例如在不包含权益的微服务中），SCRIPE 会注册一个 NoOpFeatureCache。这允许 IRequireFeature 命令无错误地通过 —— 所有功能默认被视为已启用。

<!-- NoOpFeatureCache.cs -->
```csharp
/// <summary>
/// Registered when the Entitlements module is not loaded.
/// All features are treated as enabled with unlimited quotas.
/// </summary>
public class NoOpFeatureCache : IFeatureCache
{
    public Task<ResolvedFeature> GetResolvedValue(
        Guid tenantId, string featureName)
    {
        return Task.FromResult(new ResolvedFeature
        {
            Name = featureName,
            Value = "true",          // Always enabled
            ValueType = FeatureValueType.Boolean,
            Source = ResolutionSource.Default,
        });
    }

    public Task<int> GetCurrentUsage(Guid tenantId, string featureName)
        => Task.FromResult(0); // No usage tracked
}
```

> [!NOTE]
> NoOp 后备机制确保模块可以使用 IRequireFeature 而无需硬依赖权益模块。在生产环境的单体模式下，真实的 FeatureCache 始终可用。

## 快速入门

按照以下 5 个步骤为您的平台设置权益系统。每个步骤都建立在前一个步骤的基础之上：

<!-- Quick Start Steps -->
```text
Step 1: Define Features
  → POST /api/v1/features
  → Create features like "Chat.Enabled" (Boolean), "MaxAdmins" (Numeric)

Step 2: Create Editions
  → POST /api/v1/editions
  → Create plans like "Basic", "Pro", "Enterprise"
  → Set feature values per edition

Step 3: Assign Subscriptions
  → POST /api/v1/subscriptions
  → Link each tenant to an edition

Step 4: Gate Commands (Optional)
  → Implement IRequireFeature on commands
  → FeatureCheckBehavior automatically enforces

Step 5: Apply Overrides (Optional)
  → POST /api/v1/tenants/{id}/features/overrides
  → Give specific tenants custom values
```

---

## See Also

- [版本 (Editions)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)
- [功能覆盖 (Feature Overrides)](../../technical-docs/09-modules/entitlements)
- [CQRS 管道](../../technical-docs/02-architecture)



---

# Stripe Connect 与平台佣金

租户入驻、自定义账户、拆分付款和平台佣金管理的详细文档。

Stripe Connect 模块提供多租户计费能力。它允许租户连接他们自己的 Stripe 账户以接收其客户的付款，并支持自动平台佣金引擎来收取交易费用。

## 租户入驻工作流

租户使用自助服务 OAuth 或自定义入驻工作流接入付款中心。

### Step 1: 触发入驻

租户管理员在付款仪表板中单击“连接 Stripe”，这将发送一个命令以获取单次使用的入驻 URL。

### Step 2: Stripe 验证

租户被重定向到 Stripe 的入驻门户，以验证其业务详情、银行账户和合规性状态。

### Step 3: 账户激活

完成后，Stripe 重定向回 SCRIPE。Webhook 接收账户更新并激活租户的付款网关状态。

## 平台佣金引擎

通过基于账本的交易记账系统，动态收取租户销售的交易费用。

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## 付款中心端点

Stripe Connect 和平台佣金的端点由 StripeConnectController、TenantStripeConnectController 和 CommissionsController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | 为租户发起 Stripe Connect 入驻会话 | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | 获取租户 Connected Account 的当前状态和付款状态 | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | 获取平台佣金的全局统计数据、趋势和总计 | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | 列出系统佣金发票并提供状态筛选 | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | 豁免租户的特定佣金发票（标记为已支付） | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | 为租户佣金发票触发手动的即时扣款重试 | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)



---

# 版本 (Editions)

具有功能包、溢出策略、版本控制和发布策略的命名订阅计划。

版本是命名的计划（如基础版、专业版、企业版），用于将功能值捆绑在一起。每个租户都会订阅一个版本，以决定其功能访问权限。版本支持通过受控的发布策略进行版本控制，以便安全地部署更改。

## 版本实体

版本是一个包含功能值的命名计划。系统版本由平台管理员创建；零售版由经销商租户为其子租户创建。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Display name (e.g. 'Pro', 'Enterprise') |
| Description | string? | Human-readable description of the plan |
| IsSystemEdition | bool | true = created by platform admin, false = retail edition |
| CreatedByTenantId | Guid? | If retail edition, the tenant that created it |
| OverflowPolicy | enum | What happens on downgrade: Block, Warn, Allow |
| IsActive | bool | Whether the edition can be subscribed to |
| Price | decimal? | Optional pricing for display purposes |
| BillingCycle | string? | Monthly, Annual, Lifetime, Custom |
| MaxTenants | int? | Maximum tenants that can subscribe (-1 = unlimited) |
| SortOrder | int | Display order in edition list |
| CreatedAt | DateTime | When the edition was created |
| UpdatedAt | DateTime? | When the edition was last modified |

<!-- Edition Entity -->
```csharp
public class Edition : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemEdition { get; set; } = true;
    public Guid? CreatedByTenantId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Warn;
    public bool IsActive { get; set; } = true;
    public decimal? Price { get; set; }
    public string? BillingCycle { get; set; }
    public int? MaxTenants { get; set; }
    public int SortOrder { get; set; }

    // Navigation properties
    public ICollection<EditionFeature> Features { get; set; } = [];
    public ICollection<EditionVersion> Versions { get; set; } = [];
    public ICollection<TenantSubscription> Subscriptions { get; set; } = [];
}
```

## 系统版本 vs 零售版本

SCRIPE 支持两种类型的版本：平台管理员创建对所有租户可见的系统版本，以及经销商租户仅为其子租户创建的零售版本。

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> 租户管理员只能看到系统版本及其自己的零售版本。这确保了经销商租户之间的版本隔离。

## 溢出策略 (Overflow Policy)

当租户降级到具有较低限制的版本时，其现有资源可能会超出新限制。溢出策略决定了此时会发生什么：

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## 版本功能

每个版本包含一组 EditionFeature 记录，用于将功能映射到该计划内的值。未在版本中显式设置的功能将回退到 Feature.DefaultValue。

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> 未在版本中显式设置的功能将回退到 Feature.DefaultValue。您只需配置与全局默认值不同的功能。

## 版本控制 (Edition Versions)

版本控制为功能更改提供了发布系统。管理员无需直接修改功能，而是可以创建一个新版本（快照），选择发布策略并进行发布。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## 发布策略 (Rollout Strategies)

发布版本时，管理员可以选择如何将更改部署给已订阅的租户：

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## 立即应用 vs 另存为版本

SCRIPE 提供了两种更新版本功能的方法，各自适用于不同的场景：

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> 使用“立即应用”进行紧急修复和较小更改。使用“另存为版本”进行需要阶段性发布和审计跟踪的重大计划更新。

## API 端点 (Endpoints)

版本控制器暴露了 11 个端点，用于管理版本、其功能及版本生命周期：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | 列出所有版本（支持分页和过滤） | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | 通过 ID 获取版本详情 | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | 创建一个新版本 | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | 更新版本元数据 | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | 软删除一个版本 | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | 列出为此版本配置的功能 | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | 为此版本设置/更新功能 | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | 立即应用功能更改（无版本控制） | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | 列出此版本的所有历史版本 | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | 创建一个带有功能快照的新草稿版本 | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | 使用所选的发布策略发布草稿版本 | JWT | `editions.update` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)



---

# 订阅 (Subscriptions)

具有完整生命周期管理、多币种定价、促销活动、试用、降级、过期行为和高级分析导出的租户-版本绑定。

订阅将租户与版本（计划）连接起来。每个租户都有一个决定其版本的基础订阅，也可以选择附加订阅以获得额外功能。订阅系统负责处理从分配到续订、降级、挂起和取消的完整生命周期——内置多币种定价和促销折扣追踪支持。

## 订阅实体

TenantSubscription（租户订阅）通过生命周期跟踪将租户绑定到版本。它支持多种订阅类型和状态，以实现全面的生命周期管理。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| SubscriptionType | enum | Monthly, Annual, Lifetime, Trial |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for lifetime) |
| TrialEndDate | DateTime? | Trial expiration (if trial subscription) |
| IsTrialConverted | bool | Whether the trial was converted to a paid plan |
| ExpiryBehavior | enum | What happens on expiry: Downgrade, Suspend, Grace |
| GracePeriodDays | int? | Days after expiry before enforcement (if Grace behavior) |
| SuspendedAt | DateTime? | When the subscription was suspended |
| SuspendedReason | string? | Reason for suspension |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Reason for cancellation |
| LastBillingDate | DateTime? | Last successful billing date |
| NextBillingDate | DateTime? | Next billing date |
| AutoRenew | bool | Whether to auto-renew on expiry |
| AssignedBy | Guid | Admin who assigned the subscription |
| EditionVersionId | Guid? | Pinned edition version (null = latest) |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## 状态生命周期

订阅在其生命周期中会经历一系列状态：

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## 订阅类型

每个订阅都有一个类型，它决定了计费周期和行为：

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## 过期行为

当订阅过期时，ExpiryBehavior 设置决定了接下来会发生什么：

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## 订阅操作

订阅模块支持一套全面的生命周期操作。每个操作都会使订阅转换到新状态，并带有完整的审计跟踪。

### 分配订阅

创建新的订阅以将租户链接到版本。如果租户已有活动订阅，先前的订阅将被自动取消。支持可选的货币、促销代码和过期行为参数。

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### 升级与降级 (Upgrade & Downgrade)

租户可以在不同版本之间移动。升级会立即应用，新版本的功能立即生效。降级会首先检查 OverflowPolicy，以处理超出新限制的资源。

> [!WARNING]
> 降级时，目标版本的溢出策略 (OverflowPolicy) 决定了对超出新限制的资源的处理方式。在进行更改之前，请始终使用'降级影响'端点预览效果。

### 降级影响分析

在更改租户的版本之前，请使用'降级影响'端点预览哪些资源会发生溢出。响应会列出将超出新版本限制的所有功能，以及当前使用量与新限制的对比。

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### 试用转换 (Trial Conversion)

试用订阅具有 TrialEndDate（试用结束日期）。当试用版升级为付费计划时，IsTrialConverted 将设置为 true，并且订阅将转换为新类型。如果试用在未转换的情况下过期，ExpiryBehavior 将决定接下来的操作。

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## 续订 — 新行模式 (B2)

续订会创建新的 TenantSubscription 行，而不是覆盖现有记录（Stripe 模式）。旧订阅标记为已过期（IsActive=false），同时创建新行，包含新的 Id、StartDate=UtcNow、重新计算的定价和转移的促销详情。这为每个计费周期保留了完整的收入审计跟踪。

### 收入审计跟踪

每个计费周期在数据库中生成自己的不可变行，包含续订时锁定的定价。这实现了精确的财务报告：MRR 趋势、按周期的流失分析和每个周期的退款跟踪。

## 促销到期跟踪 (A1)

当应用 DurationDays > 0 的促销时，系统计算 PromotionExpiresAt 时间戳。每次续订时，处理程序检查 UtcNow > PromotionExpiresAt — 如果促销已过期，折扣将被移除且不会转移到新的订阅行。

## 乐观并发 (E1)

每个 TenantSubscription 都有标记为 [ConcurrencyCheck] 的 ConcurrencyStamp (Guid)。该戳在每次写操作时刷新。这防止了竞态条件 — 例如并发取消 + 对账任务 — 通过在冲突时抛出 DbUpdateConcurrencyException。

## 输入验证 (G1)

所有 8 个订阅命令都有专用的 FluentValidation 验证器。验证器使用 ILocalizer 提供本地化错误消息（EN + AR）。业务规则包括：不能以试用方式续订、正数退款金额、字符串长度限制。

## 跨模块集成 (H1)

订阅生命周期事件发布由身份模块消费的领域事件。当订阅被暂停时，所有租户管理员以 DeactivationReason='SubscriptionSuspended' 被停用。恢复时，只有因暂停而停用的管理员被重新激活。

> [!TIP]
> 三个停用原因：'Manual'（永不自动重新激活）、'SubscriptionSuspended'（恢复时重新激活）、'SubscriptionExpired'（到期时停用）。

## API 端点 (Endpoints)

订阅控制器提供了涵盖完整订阅生命周期的 13 个端点：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | 列出所有订阅（支持分页，可按状态/类型/租户过滤） | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | 通过 ID 获取订阅详情 | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | 创建新订阅（将租户分配给版本，含货币/促销） | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | 升级到更高的版本 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | 降级到较低的版本（会检查 OverflowPolicy） | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | 在执行前预览降级影响 | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | 挂起订阅（阻止租户访问） | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | 恢复已挂起的订阅 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | 永久取消订阅 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | 续订即将过期的订阅 | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | 获取特定租户的活动订阅 | JWT | `subscriptions.view` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [版本 (Editions)](../../technical-docs/09-modules/entitlements)
- [功能覆盖 (Feature Overrides)](../../technical-docs/09-modules/entitlements)



---

# 功能 (Features)

具有布尔、数字和字符串值类型的可控平台能力。

功能是权益系统的原子构建块。每个功能代表一种可控的能力——布尔开关、数字配额或字符串配置。功能拥有一个永不改变的稳定系统键 (Name)，确保在代码中引用的安全性。

## 功能实体

功能 (Feature) 定义了一种可控的平台能力。Name 字段是用于代码的稳定系统键；DisplayNameEn/DisplayNameAr 是面向用户的标签。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Unique system key (e.g. 'Chat.Enabled', 'MaxAdmins') |
| DisplayName | string | Human-readable name for UI display |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g. 'Communication', 'Security', 'Limits') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted) |
| IsVisible | bool | Whether to show this feature in the admin UI |
| MinValue | string? | Minimum allowed value (for Numeric type) |
| MaxValue | string? | Maximum allowed value (for Numeric type, -1 = unlimited) |
| AllowedValues | string? | Comma-separated valid values (for String type) |
| SortOrder | int | Display order in feature list |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## 值类型

功能值以字符串形式存储，但会根据其 ValueType 进行解析。系统在创建和更新时会针对预期类型验证值。

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> 对于数字 (Numeric) 功能，使用 -1 表示“无限制”。FeatureCheckBehavior 将 -1 视为特殊值，绝不会拦截具有无限配额的请求。

## 系统功能 vs 自定义功能

SCRIPE 区分了系统功能（启动时自动植入，只读）和自定义功能（由管理员通过 API 创建）：

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## 功能数据植入 (Seeding)

系统功能在应用程序启动时由 EntitlementsStartupSeeder 自动植入。植入程序会检查每个系统功能是否已存在（通过名称），仅创建缺失的功能 —— 绝不会覆盖已存在的功能。

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## 配额跟踪 (QuotaCounter)

数字功能通过 QuotaCounter 实体支持自动配额执行。针对每个面向数字功能的 IRequireFeature 命令，FeatureCheckBehavior 会将当前使用量与解析后的限制进行对比检查。

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| FeatureName | string | The numeric feature being tracked |
| CurrentUsage | int | Current resource count |
| LastUpdated | DateTime | When usage was last updated |

<!-- Quota Enforcement Flow -->
```csharp
// Inside FeatureCheckBehavior for Numeric features:
if (resolved.ValueType == FeatureValueType.Numeric)
{
    var limit = int.Parse(resolved.Value);
    
    if (limit == -1) 
        return await next(); // -1 = unlimited, skip check
    
    var counter = await _quotaCounterProvider.GetCounter(tenantId, featureName);
    
    if (counter.CurrentUsage >= limit)
    {
        return Result.Forbidden(
            $"Quota exceeded: {featureName} " +
            $"(usage: {counter.CurrentUsage}, limit: {limit})");
    }
    
    // Increment counter after successful operation
    await _quotaCounterProvider.Increment(tenantId, featureName);
    
    return await next();
}
```

## 功能缓存 (Feature Cache)

解析后的功能值缓存在 IFeatureCache 中，以避免每次请求都查询数据库。每当版本功能发生更改、订阅被修改或覆盖被设置/移除时，缓存就会失效。在没有权益模块的微服务部署中，NoOpFeatureCache 会将所有功能视为已启用。

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> 缓存会在以下情况自动失效：(1) 修改了版本功能；(2) 分配/更改了订阅；(3) 设置/移除了自定义覆盖。不需要手动清除缓存。

## IRequireFeature 模式

要将任何 CQRS 命令置于功能检查之后，只需实现 IRequireFeature 标记接口。FeatureCheckBehavior 会自动拦截请求，解析租户的功能值，如果禁用或超出配额则拒绝请求。

<!-- Using IRequireFeature -->
```csharp
// Step 1: Mark your command
public class SendBulkEmailCommand : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is false for the tenant → 403 Forbidden
// If "BulkEmail.Enabled" is true → command proceeds normally

// For numeric features with quotas:
public class CreateProjectCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "MaxProjects";
    
    // FeatureCheckBehavior checks: current_projects < MaxProjects limit
    // If over limit → 403 "Quota exceeded"
    // If under limit → auto-increment QuotaCounter + proceed
}
```

## API 端点 (Endpoints)

功能控制器暴露了 5 个 CRUD 端点。系统功能无法被删除：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | 列出所有功能（支持分页，可按类别/类型过滤） | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | 通过 ID 获取功能详情 | JWT | `features.view` |
| `POST` | `/api/v1/features` | 创建新的自定义功能 | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | 更新功能元数据（系统功能：仅限更新 DefaultValue/Description） | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | 软删除自定义功能（系统功能无法被删除） | JWT | `features.delete` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [版本 (Editions)](../../technical-docs/09-modules/entitlements)
- [功能覆盖 (Feature Overrides)](../../technical-docs/09-modules/entitlements)



---

# 功能覆盖 (Feature Overrides)

基于每个租户的功能值定制，绕过版本的默认值。

功能覆盖允许平台管理员为单个租户定制功能值，无论其订阅了哪个版本。覆盖在解析链中具有最高优先级，非常适合定制销售交易、特别促销或一次性例外情况。

## 覆盖实体

TenantFeatureOverride 为特定租户的特定功能设置自定义值。它包含一个可选的 Reason（原因）字段以供审计使用。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this override applies to |
| FeatureId | Guid | The feature being overridden |
| Value | string | Custom value (must match Feature.ValueType) |
| Reason | string? | Why this override was applied (audit trail) |
| ExpiresAt | DateTime? | Optional expiration (null = permanent) |
| IsActive | bool | Whether the override is currently active |
| AppliedBy | Guid | Admin who set this override |
| CreatedAt | DateTime | When the override was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- TenantFeatureOverride Entity -->
```csharp
public class TenantFeatureOverride : AuditableEntity
{
    public Guid TenantId { get; set; }
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Must match Feature.ValueType:
    //   Boolean → "true" / "false"
    //   Numeric → integer string (e.g. "500")
    //   String  → arbitrary string
    
    public string? Reason { get; set; }                // Audit trail
    public DateTime? ExpiresAt { get; set; }           // null = permanent
    public bool IsActive { get; set; } = true;
    public Guid AppliedBy { get; set; }                // Who set it
}
```

## 解析优先级

覆盖位于解析链的顶端。当系统解析某个租户的功能值时，会首先检查是否存在覆盖记录：

```mermaid
graph TD
    check["Feature Check"]
    %% check: FeatureCheckBehavior triggered
    ovr["1. Check Override"]
    %% ovr: TenantFeatureOverride exists + active + not expired?
    ed["2. Check Edition"]
    %% ed: EditionFeature value for tenant's subscribed edition?
    def["3. Use Default"]
    %% def: Feature.DefaultValue (global fallback)
    result["Resolved Value"]
    %% result: Applied to the request
    check -->|"highest priority"| ovr
    ovr -->|"not found"| ed
    ed -->|"not found"| def
    ovr -->|"found ✓"| result
    ed -->|"found ✓"| result
    def -->|"always exists"| result
```

## 使用场景

以下实际场景展示了覆盖功能何时能提供最大价值：

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## 设置覆盖

要设置覆盖，请向租户功能端点发送 POST 请求，并附带功能 ID、自定义值以及可选的审计原因。

<!-- POST /api/v1/tenants/{tenantId}/features/overrides -->
```json
{
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "value": "500",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null
}

// Response 200:
{
  "id": "770e8400-e29b-41d4-a716-446655440099",
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "featureName": "MaxAdmins",
  "value": "500",
  "previousValue": "50",
  "source": "Override",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null,
  "isActive": true,
  "appliedBy": "admin-user-id",
  "createdAt": "2026-03-02T10:00:00Z"
}
```

> [!TIP]
> 在设置覆盖时，请始终提供原因 —— 这会使审计跟踪更有意义，并帮助未来的管理员理解应用该覆盖的原因。

## 已解析功能端点 (Resolved Features)

GET /api/v1/tenants/{tenantId}/features/resolved 端点返回给定租户每个功能的最终生效值。它会显示每个条目的解析来源（覆盖/版本/默认值），使调试和审计变得非常简单。

<!-- GET /api/v1/tenants/{tenantId}/features/resolved -->
```json
{
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "editionName": "Pro",
  "resolvedFeatures": [
    {
      "featureId": "...",
      "name": "Chat.Enabled",
      "displayName": "Chat",
      "valueType": "Boolean",
      "value": "true",
      "source": "Edition",
      "editionDefault": "true",
      "overrideValue": null,
      "featureDefault": "false"
    },
    {
      "featureId": "...",
      "name": "MaxAdmins",
      "displayName": "Maximum Administrators",
      "valueType": "Numeric",
      "value": "500",
      "source": "Override",
      "editionDefault": "50",
      "overrideValue": "500",
      "featureDefault": "5",
      "currentUsage": 12,
      "overrideReason": "Enterprise deal",
      "overrideExpiresAt": null
    },
    {
      "featureId": "...",
      "name": "SSO.Enabled",
      "displayName": "Single Sign-On",
      "valueType": "Boolean",
      "value": "false",
      "source": "Default",
      "editionDefault": null,
      "overrideValue": null,
      "featureDefault": "false"
    }
  ]
}
```

## 过期的覆盖

覆盖可以有一个可选的 ExpiresAt（过期时间）日期。当过期日期过去后，覆盖会自动停用，该功能将回退到版本值（或全局默认值）。

<!-- Temporary Override (30-day trial) -->
```json
{
  "featureId": "...")
  "value": "true",
  "reason": "30-day trial of Advanced Reporting feature",
  "expiresAt": "2026-04-02T00:00:00Z"
}

// After expiry:
// - Override is automatically marked isActive = false
// - Feature falls back to edition value (or default)
// - No manual intervention needed
```

> [!NOTE]
> 过期的覆盖将被软停用（IsActive = false），而不是被删除。这保留了审计跟踪，并在需要时允许重新激活。

## 审计跟踪

每一个覆盖操作都会被记录，并附带完整的审计信息。每个覆盖上的 Reason（原因）字段提供了应用自定义值的上下文背景。

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## API 端点 (Endpoints)

TenantFeatures 控制器暴露了 4 个端点，用于管理按租户自定义覆盖和解析后的值：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | 列出特定租户的所有覆盖 | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | 为租户设置或更新功能覆盖 | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | 移除（停用）功能覆盖 | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | 获取租户所有已解析的功能值（显示来源：覆盖/版本/默认值） | JWT | `features.view` |

## 最佳实践

遵循以下准则，以保持您的覆盖系统易于维护且可审计。

> [!WARNING]
> 应谨慎使用覆盖。如果许多租户需要相同的覆盖，请考虑直接创建一个新版本。过度使用覆盖会使系统管理变得困难，并产生维护债务。

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [功能 (Features)](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)



---

# Billing Engine

Multi-gateway payment processing supporting Stripe, PayPal, and Paymob with self-service checkout, payment links, customer portal, and webhook-driven state synchronization.

The Billing Engine powers SCRIPE's subscription lifecycle with a provider-agnostic payment architecture. It supports three payment gateways (Stripe, PayPal, Paymob) and three subscription modes: Self-Service (tenant picks a plan and pays via the configured gateway), Contact Sales (admin generates a payment link for enterprise deals), and Manual Assignment (admin assigns a plan without payment). All payment events are synchronized via gateway-specific webhooks.

## IPaymentGateway Abstraction

The payment system is built on an IPaymentGateway interface in Core.Application with an IPaymentGatewayResolver that dynamically selects the correct provider per tenant. Three implementations are active: StripePaymentGateway (global, recurring, billing portal), PayPalPaymentGateway (international, OAuth2-based), and PaymobPaymentGateway (MENA region, card tokenization). Gateways are registered as Keyed DI services and resolved at runtime.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## Three Subscription Modes

Every tenant onboarding follows one of three paths. The mode is chosen by whether the edition has IsSelfServiceEnabled or IsContactSalesOnly set.

### Self-Service (Automated)

The tenant selects an edition and billing cycle in the admin panel. SCRIPE resolves the correct payment gateway (via tenant override or global default), creates a checkout session, sets TenantSubscription to PendingPayment, and redirects the tenant to the gateway's hosted checkout page. On successful payment, the gateway webhook fires and SCRIPE activates the subscription automatically.

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B(["POST /billing/checkout-session"])
    C(["Stripe Checkout Session created"])
    D{{"TenantSubscription → PendingPayment"}}
    E["Tenant redirected to Stripe Checkout"]
    F(["checkout.session.completed webhook"])
    G["HMAC signature verified"]
    H(["TenantSubscription → Active ✅"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### Contact Sales (Admin-Assisted)

For enterprise or custom-priced deals, the admin creates a subscription with a payment link via the resolved gateway. SCRIPE generates a reusable payment link URL, which the admin sends to the client. The same webhook flow activates the subscription once the client pays.

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B(["POST /billing/payment-link"])
    C(["Stripe Payment Link created"])
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F(["Same webhook flow as self-service"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### Manual Assignment (Skip Payment)

For partners, internal accounts, or free trials, the admin assigns an edition directly. No gateway interaction occurs — the subscription is set to Active immediately. Use this for Free editions, internal tenants, or manually negotiated deals.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## Webhook Handlers

Each gateway has its own webhook endpoint with provider-specific signature verification. Stripe uses HMAC-SHA256 at POST /api/stripe-webhooks, PayPal uses transmission signature verification at POST /api/paypal-webhooks, and Paymob uses HMAC-SHA512 at POST /api/paymob-webhooks. All handlers dispatch to AstraFlow mediator commands for processing.

| Event Type | Handler Action |
| --- | --- |
|  | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
|  | Sync status (active/past_due/canceled/unpaid) |
|  | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> All webhook handlers are idempotent — processing the same event twice has no side effects. Gateway transaction IDs are checked before creating new records. This protects against at-least-once delivery guarantees from all providers.

## Idempotency

All webhook handlers are idempotent — processing the same event twice has no side effects. Gateway transaction IDs are checked before creating new records. This protects against at-least-once delivery guarantees from all providers.

## Configuration

Each gateway is configured in appsettings.json under its own section (Stripe, PayPal, Paymob). The PaymentGateways section controls which gateways are enabled, which is the global default, and whether tenants can override the gateway selection. Use sandbox/test keys for development.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://admin.scripe.org/billing/success",
    "CancelUrl": "https://admin.scripe.org/billing/cancel"
  }
}
```

## Billing Portal (Stripe Only)

Once a tenant has an active Stripe subscription, they can manage billing via Stripe's hosted Customer Portal. This feature is Stripe-exclusive — PayPal and Paymob subscriptions show gateway-specific management guidance instead. The UI automatically hides the portal button for non-Stripe gateways.

## Edition Self-Service Fields

Two fields on the Edition entity control which payment mode is available: IsSelfServiceEnabled (tenant can check out without contacting sales) and IsContactSalesOnly (the Checkout button shows 'Contact Sales' and triggers the payment link flow instead).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## Zero-Decimal Currency Handling

SCRIPE includes a CurrencyHelper that correctly converts amounts for zero-decimal currencies (JPY, KWD, BHD, etc.). Regular currencies (USD, EUR, SAR, etc.) are multiplied by 100 to convert to smallest units. Zero-decimal currencies are passed as-is. This applies across all gateways.

## API Endpoints

The BillingController exposes 5 endpoints under /api/v1/billing, plus gateway management at /api/v1/payment-gateways:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | Create checkout session via the resolved payment gateway (supports GatewayOverride parameter) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | Generate payment link via the resolved gateway (Contact Sales flow) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | Create Stripe Customer Portal session (Stripe-only, returns error for other gateways) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | Cancel gateway subscription (resolves the correct gateway from the subscription's PaymentGateway field) | JWT | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends — aggregated across all gateways) | JWT | `billing.view` |
| `POST` | `/api/stripe-webhooks` | [Stripe webhook receiver — no auth, HMAC-verified] | HMAC | -- |

---

## See Also

- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [Webhook 系统](../../technical-docs/03-features)



---

# Invoices & Revenue

Invoice entity lifecycle, PaymentTransaction tracking, revenue dashboard (MRR/ARR/Churn), multi-currency support, and export formats.

The invoicing system tracks every payment event as an immutable Invoice record with one or more InvoiceLineItems and a corresponding PaymentTransaction. Invoices are created automatically by the Stripe webhook handler on successful payments. The revenue dashboard aggregates invoice data into MRR, ARR, churn rate, and edition-level analytics.

## Invoice Entity

An Invoice represents a billing event for a tenant. It is created by the Stripe webhook handler when a payment succeeds or a subscription renews.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | Tenant this invoice belongs to |
| SubscriptionId | Guid? | Linked TenantSubscription (nullable for manual invoices) |
| InvoiceNumber | string | Auto-incremented: INV-YYYY-NNNNN |
| Currency | Currency | ISO currency code (USD, EUR, SAR, etc.) |
| SubTotal | decimal(18,2) | Pre-discount amount |
| DiscountAmount | decimal(18,2) | Promotion discount applied |
| TaxAmount | decimal(18,2) | Tax charged (if applicable) |
| Total | decimal(18,2) | Final amount billed |
| ExchangeRateToUsd | decimal(18,6) | Exchange rate at billing time |
| TotalAmountUsd | decimal(18,2) | Total normalized to USD |
| Status | InvoiceStatus | Draft | Pending | Paid | Void | Refunded |
| DueDate | DateTime | Payment due date |
| PaidAt | DateTime? | When the invoice was paid |
| StripeInvoiceId | string? | Stripe invoice ID for idempotency |
| PdfUrl | string? | Generated PDF file path |
| Notes | string? | Optional admin notes |

> [!NOTE]
> StripeInvoiceId is used for idempotency — the webhook handler checks this field before creating a new invoice. InvoiceNumber follows the pattern INV-YYYY-NNNNN (auto-incremented per tenant).

## Invoice Line Items

Each Invoice contains one or more InvoiceLineItems. A line item represents a single billable unit — typically the subscription price for a billing cycle, a promo discount, or a manual adjustment.

| Field | Type | Description |
| --- | --- | --- |
| Description | string | Human-readable line item label |
| Quantity | int | Number of units (usually 1) |
| UnitPrice | decimal(18,2) | Price per unit |
| Total | decimal(18,2) | Quantity × UnitPrice |
| Type | LineItemType | Subscription | Discount | Tax | Adjustment |

## PaymentTransaction Entity

A PaymentTransaction records the raw payment event from the gateway. It is linked to an Invoice and captures the gateway-specific transaction ID, the exact amount charged, the currency, and the processing status.

| Field | Type | Description |
| --- | --- | --- |
| InvoiceId | Guid | Linked invoice |
| TenantId | Guid | Tenant that was charged |
| Gateway | PaymentGateway | Stripe | PayPal | Paymob | Manual |
| GatewayTransactionId | string | Stripe Payment Intent ID or Charge ID |
| Amount | decimal(18,2) | Amount charged |
| Currency | Currency | Currency of the charge |
| Status | TransactionStatus | Pending | Succeeded | Failed | Refunded |
| FailureReason | string? | Gateway failure message |
| GatewayResponse | string? | Full JSON response (for debugging) |
| ProcessedAt | DateTime? | When the payment was processed |
| RefundedAt | DateTime? | When the refund was processed |

## Invoice Status Lifecycle

Invoices move through a linear lifecycle from creation to settlement or cancellation.

```mermaid
graph LR
    draft["Draft"]
    pending{{"Pending"}}
    paid(["Paid"])
    void["Void"]
    refunded["Refunded"]
    draft -->|"issued"| pending
    pending -->|"payment succeeds"| paid
    pending -->|"cancelled"| void
    paid -->|"charge.refunded"| refunded
```

## Invoice Numbering

Invoice numbers follow the pattern INV-YYYY-NNNNN. The sequence is maintained per-tenant using IgnoreQueryFilters() to ensure soft-deleted invoices are included in the sequence count, preventing gaps in numbering for audit purposes.

## Revenue Dashboard

The billing dashboard aggregates invoice data into 8 key performance indicators. It is accessible at GET /api/v1/billing/dashboard and requires the billing.view permission.

### Dashboard KPIs

The dashboard provides the following metrics, all computed from the Invoice and TenantSubscription tables:

- MRR (Monthly Recurring Revenue) — Sum of all active monthly subscriptions
- ARR (Annual Recurring Revenue) — MRR × 12
- Total Revenue — All-time sum of paid invoices
- Churn Rate — Percentage of subscriptions cancelled in the last 30 days
- Active Subscriptions — Count of currently active tenants
- Trial Subscriptions — Count of tenants in trial phase
- Cancelled This Month — Count of cancellations in current month
- Platform Health Score — Composite score based on MRR trend, churn, and trial conversion

## Multi-Currency Support

SCRIPE supports 28 Stripe-supported currencies. Each Invoice stores the Currency (ISO code), SubTotal, DiscountAmount, TaxAmount, and Total in the original currency. ExchangeRateToUsd and TotalAmountUsd fields normalize amounts for consistent USD-based reporting across all currencies.

| Currency Group | Examples | Stripe Handling |
| --- | --- | --- |
| Standard (×100 to cents) | USD, EUR, GBP, SAR, AED, EGP | Amount multiplied by 100 |
| Zero-decimal | JPY, KWD, BHD | Amount passed as-is |
| 3-decimal | OMR, TND | Amount multiplied by 1000 |

## Export Formats

The subscription export system (GET /api/v1/subscriptions/export) generates comprehensive reports in three formats.

- CSV — Lightweight, importable into any spreadsheet or BI tool
- XLSX — Professional Excel workbook with styled headers, filter metadata sheet, conditional formatting, and auto-sized columns (ClosedXML)
- PDF — Print-ready document with branded cover page, statistical summary, and paginated data tables (QuestPDF)

## API Endpoints

Invoice endpoints are exposed through the InvoicesController and the BillingController:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/invoices` | List invoices with pagination and filters (status, tenant, date range) | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}` | Get invoice details including line items | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}/pdf` | Download invoice as PDF | JWT | `billing.view` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends) | JWT | `billing.view` |
| `GET` | `/api/v1/subscriptions/export` | Export subscriptions as CSV, Excel, or PDF | JWT | `billing.export` |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)



---

# Dunning System

4-stage failed payment recovery pipeline: warning emails, grace periods, suspension, cancellation, and auto-fallback to free edition.

The dunning system is SCRIPE's automated failed-payment recovery pipeline. When a payment fails, the system does not immediately suspend the tenant — instead, it moves through 4 graduated stages over 10-14 days, giving tenants ample opportunity to update their payment method before access is restricted. Each stage sends a targeted email and escalates the urgency.

## 4-Stage Dunning Pipeline

Dunning stages are managed by two background jobs: SubscriptionReconciliationJob (daily at 3:00 AM UTC) and DunningNotificationJob (daily at 4:00 AM UTC).

```mermaid
graph TD
    A["Payment fails"]
    B{{"Stage 1: PaymentFailed email (Day 0)"}}
    C(["Stripe Smart Retry (Days 1-3)"])
    D{{"Still failing? → Stage 2: GraceWarning email"}}
    E{{"PastDue status, yellow banner shown"}}
    F["≤2 days left → Stage 3: GraceFinalWarning email"]
    G["Grace expires → Stage 4: Suspend subscription"]
    H["All tenant admins deactivated"]
    I["Extended grace expires → Cancel + Fallback edition"]
    J(["Payment recovered? → Reactivate"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    G -.->|"if payment recovered"| J
```

### Stage 1: Payment Failed (Day 0)

Triggered immediately when the invoice.payment_failed webhook arrives. Stripe's Smart Retry system attempts the payment again over days 1-3. SCRIPE sends the PaymentFailed email with a link to update the payment method via the Customer Portal.

### Stage 2: Grace Warning (Mid-Grace)

If the payment is still failing at mid-grace period, DunningNotificationJob sends the GraceWarning email. The subscription enters PastDue status. The tenant retains access but sees a colored GracePeriodBanner in the admin panel (yellow warning).

### Stage 3: Final Warning (≤2 Days Left)

When less than 2 days remain in the grace period, DunningNotificationJob sends the GraceFinalWarning email. The banner turns orange/red. This is the last chance before suspension.

### Stage 4: Suspend or Cancel

On grace period expiry, SubscriptionReconciliationJob suspends the subscription (Suspended status) and deactivates all tenant admins. If suspension continues past an extended grace period, the subscription is Cancelled and the tenant falls back to the FallbackEdition (typically the Free edition).

## Background Jobs

Two jobs handle the dunning lifecycle. Both are fault-isolated — a failure for one tenant does not prevent processing of other tenants.

| Job | Schedule | Responsibility |
| --- | --- | --- |
| SubscriptionReconciliationJob | Daily 3:00 AM UTC | Expiry detection, suspension, fallback edition assignment |
| DunningNotificationJob | Daily 4:00 AM UTC | Grace warning and final warning emails for PastDue subscriptions |

<!-- appsettings.json -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "entitlements-subscription-reconciliation": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"
      },
      "entitlements-dunning-notification": {
        "Enabled": true,
        "CronExpression": "0 4 * * *"
      }
    }
  }
}
```

## Email Deduplication

A DunningNotification entity tracks which emails have been sent per subscription per stage. The jobs check this table before sending to prevent duplicate emails if the job runs multiple times.

## Cross-Module Integration

When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

> [!WARNING]
> **Cross-Module Integration**
> 
> When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

## Auto-Fallback Edition

Each Edition has an optional FallbackEditionId. When a subscription is cancelled due to non-payment, the tenant is automatically moved to the FallbackEdition (usually the Free tier). This keeps the tenant's data intact while restricting premium features.

## Promo Codes & Proration

Promo codes are validated against the EditionPromotion entity before being passed to Stripe during checkout. Stripe handles proration automatically on upgrades/downgrades — the amount is calculated by Stripe and synchronized back via the customer.subscription.updated webhook.

### Promotion Expiry on Renewal

When a promotion has DurationDays > 0, the system calculates a PromotionExpiresAt timestamp. On each renewal (New Row Pattern), the handler checks if the promotion has expired. Expired promotions are NOT carried forward to the new subscription row — the tenant pays full price from the next billing cycle.

## Dunning Email Templates

SCRIPE includes 4 HTML email templates for the dunning pipeline, all with subdomain-aware CTA links and bilingual support (EN + AR).

- payment-failed — Sent immediately on invoice.payment_failed. Links to Stripe Customer Portal.
- grace-warning — Sent at mid-grace. Shows days remaining and links to update payment.
- grace-final-warning — Sent ≤2 days before suspension. Maximum urgency.
- subscription-expired — Sent after grace expires. Informs tenant of downgrade to free tier.

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [通知系统](../../technical-docs/03-features)



---

# Tenant Plans

B2B2C plan builder allowing tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management.

Tenant Plans enable SCRIPE's B2B2C model — the platform operator sells subscriptions to tenants (B2B), and those tenants can in turn create their own subscription plans for their end-users (B2C). This is the 'Tier 2' subscription system. Each tenant can define multiple plans with different features, pricing, and billing cycles.

## B2B2C Subscription Model

The standard SCRIPE Entitlements module manages Tenant → Platform subscriptions (Tier 1). The Tenant Plans module adds Tier 2: User → Tenant subscriptions. This two-tier model enables SaaS resellers, multi-sided marketplaces, and platform operators who want to monetize their end-users.

```mermaid
graph TD
    A(["SCRIPE Platform (Operator)"])
    B(["Tier 1: Editions → Tenants"])
    C["Tenant Admin"]
    D(["Tier 2: TenantPlans → Users"])
    E(["End Users (UserSubscription)"])
    A --> B
    B --> C
    C --> D
    D --> E
```

## TenantPlan Entity

A TenantPlan is created by a tenant admin and defines a subscription offering for their end-users. Plans are scoped to the creating tenant and are not visible to other tenants.

| Field | Type | Description |
| --- | --- | --- |
| Name | string(200) | Plan display name (e.g. 'Basic', 'Pro', 'Enterprise') |
| Description | string? | Human-readable plan description |
| Price | decimal(18,2) | Monthly or annual price |
| Currency | Currency | ISO currency code |
| BillingCycle | BillingCycle | Monthly | Yearly | Lifetime | Free |
| MaxUsers | int? | Max subscribers (-1 = unlimited) |
| TrialDays | int | Trial period length in days (0 = no trial) |
| IsActive | bool | Whether new subscribers can join this plan |
| TenantId | Guid | Owning tenant — rows are isolated per tenant |

## TenantPlanFeature Entity

Each TenantPlan can include a set of TenantPlanFeature records — key/value pairs that define what capabilities this plan provides to subscribers. These are free-form key/value strings defined by the tenant, not tied to the Entitlements feature catalog.

```json
// Example TenantPlanFeature records for a "Pro" plan
[
  { "Key": "maxProjects", "Value": "50" },
  { "Key": "apiAccess", "Value": "true" },
  { "Key": "supportLevel", "Value": "priority" },
  { "Key": "storageGb", "Value": "100" }
]
```

## Plan Lifecycle

Plans are activated by setting IsActive = true. Deactivated plans prevent new subscribers but do not cancel existing subscriptions. Plans can be updated at any time — changes do not retroactively affect existing subscribers.

## Tenant Context Required

The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

> [!WARNING]
> The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

## API Endpoints

The TenantPlansController exposes 5 endpoints. All require the tenant_plans.* permission and a valid TenantId in the JWT context:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenant-plans` | List plans for the current tenant (paginated) | JWT | `tenant_plans.view` |
| `GET` | `/api/v1/tenant-plans/{id}` | Get plan details including features | JWT | `tenant_plans.view` |
| `POST` | `/api/v1/tenant-plans` | Create a new tenant plan | JWT | `tenant_plans.create` |
| `PUT` | `/api/v1/tenant-plans/{id}` | Update plan metadata or features | JWT | `tenant_plans.update` |
| `DELETE` | `/api/v1/tenant-plans/{id}` | Soft-delete a plan | JWT | `tenant_plans.delete` |

## Permissions

Tenant Plans use the following permission constants: tenant_plans.view, tenant_plans.create, tenant_plans.update, tenant_plans.delete. These must be granted to the tenant admin's role to allow plan management.

| Permission | Action |
| --- | --- |
| tenant_plans.view | View plan list and details |
| tenant_plans.create | Create new plans |
| tenant_plans.update | Edit plan name, price, features |
| tenant_plans.delete | Soft-delete a plan |

---

## See Also

- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# User Subscriptions

Tier 2 user-to-plan binding with full lifecycle management, feature resolution, reconciliation job, and self-service /me endpoint.

User Subscriptions bind end-users to TenantPlans. Each user can have one active subscription at a time. The system handles the full lifecycle from assignment through trial, active billing, past-due recovery, cancellation, expiry, and auto-renewal — mirroring the Tier 1 TenantSubscription lifecycle.

## UserSubscription Entity

A UserSubscription links a User to a TenantPlan. It captures the full lifecycle with optional billing fields, trial tracking, and auto-renewal configuration.

| Field | Type | Description |
| --- | --- | --- |
| UserId | Guid | The subscribing user |
| PlanId | Guid | The TenantPlan being subscribed to |
| TenantId | Guid | Tenant owning this subscription |
| Status | UserSubscriptionStatus | Free | Trial | Active | PastDue | Cancelled | Expired |
| StartDate | DateTime | When the subscription period starts |
| EndDate | DateTime? | When the subscription period ends (null = lifetime) |
| TrialEndsAt | DateTime? | When the trial period expires |
| AutoRenew | bool | Whether to auto-renew when the period ends |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Optional reason for cancellation |
| StripeSubscriptionId | string? | Stripe subscription ID (if using Stripe Connect) |

## Subscription Status Lifecycle

User subscriptions move through 6 states. Terminal states (Cancelled, Expired) cannot be reactivated — a new subscription must be created instead.

```mermaid
graph LR
    free["Free"]
    trial(["Trial"])
    active(["Active"])
    pastdue{{"PastDue"}}
    cancelled["Cancelled"]
    expired["Expired"]
    free -->|"assign trial plan"| trial
    free -->|"assign paid plan"| active
    trial -->|"trial ends + auto-renew"| active
    trial -->|"trial ends, no renew"| expired
    active -->|"payment fails"| pastdue
    active -->|"manual cancel"| cancelled
    active -->|"period ends, no renew"| expired
    pastdue -.->|"payment recovered"| active
    pastdue -->|"grace expires"| expired
```

| Status | Description | Terminal? |
| --- | --- | --- |
| Free | User is on a free plan with no billing | No |
| Trial | User is in a trial period (expires at TrialEndsAt) | No |
| Active | User has a paid, active subscription | No |
| PastDue | Payment has failed, grace period in progress | No |
| Cancelled | Subscription was manually cancelled | Yes |
| Expired | Subscription period ended without renewal | Yes |

## UserFeatureCheckerService

The UserFeatureCheckerService resolves which features a user can access based on their active UserSubscription. For Active and Trial subscribers, features come from the TenantPlan's TenantPlanFeature records. For Free subscribers, features come from the Free plan if one exists.

<!-- UserFeatureCheckerService.cs -->
```csharp
// Resolve features for a user
var features = await _userFeatureChecker.GetFeaturesAsync(userId);
// Returns key/value dict from the user's active TenantPlanFeature records

// Check a specific feature
bool hasApiAccess = features.ContainsKey("apiAccess") && features["apiAccess"] == "true";
int maxProjects = int.Parse(features.GetValueOrDefault("maxProjects", "-1"));
```

## UserSubscriptionReconciliationJob

A daily background job (5:00 AM UTC) handles automatic subscription transitions: Trial → Active (when trial ends and auto-renew is on), Active → Expired (when subscription period ends and auto-renew is off), and Auto-Renew (create a new subscription row for the next period). This mirrors the SubscriptionReconciliationJob for Tier 1.

| Transition | Condition | Action |
| --- | --- | --- |
| Trial → Active | TrialEndsAt ≤ now, AutoRenew = true | Create new Active row for next period |
| Trial → Expired | TrialEndsAt ≤ now, AutoRenew = false | Mark current row as Expired |
| Active → Expired | EndDate ≤ now, AutoRenew = false | Mark current row as Expired |
| Auto-Renew | EndDate ≤ now, AutoRenew = true | Create new Active row for next period |

## Immutable Design (Cancel + Replace)

Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

> [!NOTE]
> Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

## Self-Service /me Endpoint

Users can view their own subscription status via GET /api/v1/user-subscriptions/me. This endpoint resolves the current user's active subscription without needing an explicit subscription ID, making it suitable for client-facing applications.

```http
GET /api/v1/user-subscriptions/me
Authorization: Bearer <user-jwt>

// Response
{
  "id": "encrypted-id",
  "planId": "encrypted-id",
  "planName": "Pro",
  "status": "Active",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2026-05-01T00:00:00Z",
  "autoRenew": true
}
```

## Domain Events

The following domain events are fired by user subscription commands and can be consumed by webhook handlers or notification systems:

- UserSubscriptionCreatedEvent — Fired when a new subscription is assigned
- UserSubscriptionCancelledEvent — Fired when a subscription is cancelled
- UserSubscriptionRenewedEvent — Fired when a subscription is renewed

## Tenant Context Required

User Subscriptions require a valid tenant context. The menu item is gated by RequiresTenantContext = true. System admins must drill down into a tenant or use impersonation to access this page.

## API Endpoints

The UserSubscriptionsController exposes 11 endpoints. All require the user_subscriptions.* permission:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-subscriptions` | List subscriptions (paginated, filterable by status/plan/user) | JWT | `user_subscriptions.view` |
| `GET` | `/api/v1/user-subscriptions/{id}` | Get subscription details by ID | JWT | `user_subscriptions.view` |
| `POST` | `/api/v1/user-subscriptions` | Assign a user to a plan (create subscription) | JWT | `user_subscriptions.create` |
| `POST` | `/api/v1/user-subscriptions/{id}/cancel` | Cancel a subscription | JWT | `user_subscriptions.update` |
| `POST` | `/api/v1/user-subscriptions/{id}/renew` | Renew a cancelled subscription (creates new row) | JWT | `user_subscriptions.update` |
| `GET` | `/api/v1/user-subscriptions/me` | Get the current user's active subscription (self-service) | JWT (User) | -- |

---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# 收入分析引擎

BI级别的收入情报，包含7标签仪表板、实时KPI、群组分析、LTV建模、收入预测、租户健康评分和自动PDF报告投递。

收入分析引擎为您的SaaS平台提供全面的财务情报。它将所有租户的订阅数据汇总为可操作的KPI、趋势可视化和预测模型。夜间后台作业快照所有指标，计算租户健康评分，并生成定期报告——无需外部工具即可提供完整的BI级分析套件。

## KPI概览

八个核心KPI从订阅和支付数据中实时计算。每个KPI支持日期范围筛选、周期对比和按版本或租户的下钻分析。

| KPI | Formula | Description |
| --- | --- | --- |
| MRR | Sum of active monthly-normalized revenue | Monthly Recurring Revenue |
| ARR | MRR × 12 | Annual Recurring Revenue |
| NRR | (Start MRR + Expansion − Contraction − Churn) / Start MRR × 100 | Net Revenue Retention % |
| ARPU | MRR / Active Subscriptions | Average Revenue Per User |
| Churn Rate | Cancelled Subs / Total Subs × 100 | Monthly subscription churn % |
| Trial→Paid | Converted Trials / Total Trials × 100 | Trial conversion rate |
| Active Subs | Count of Status=Active | Total active subscriptions |
| New Subs | Count of subs created in period | New subscriptions this period |

## 7标签仪表板

分析仪表板组织为7个延迟加载的标签，每个标签专注于特定的分析维度。标签通过React.lazy和Suspense回退进行渲染，以实现最佳的包拆分。

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## AnalyticsSnapshot实体

AnalyticsSnapshot实体存储每日指标快照。每晚，AnalyticsSnapshotJob创建一个聚合行（TenantId = null）和每个活跃租户一行。这使得无需查询实时订阅表即可进行历史趋势分析。

| Field | Type | Description |
| --- | --- | --- |
| SnapshotDate | DateTime | UTC date of the snapshot |
| TenantId | Guid? | Null = aggregate row, non-null = tenant-specific |
| Mrr | decimal(18,2) | Monthly Recurring Revenue at snapshot time |
| Arr | decimal(18,2) | Annual Recurring Revenue (MRR × 12) |
| ActiveSubscriptions | int | Count of active subscriptions |
| NewSubscriptions | int | New subscriptions in the period |
| ChurnedSubscriptions | int | Cancelled subscriptions in the period |
| TrialSubscriptions | int | Active trial subscriptions |
| ConvertedTrials | int | Trials that converted to paid |
| TotalRevenue | decimal(18,2) | Cumulative revenue collected |

## 租户健康评分

TenantHealthScoreJob使用加权公式为每个活跃租户计算综合健康评分（0-100），该公式结合了支付可靠性、平台活跃度和订阅增长信号。

```text
Health Score = (Payment × 0.40) + (Activity × 0.30) + (Growth × 0.30)

Payment Score (0-100):
  - 100 if no failed payments
  - Deduct 25 per failed payment in last 30 days
  - Minimum 0

Activity Score (0-100):
  - Based on admin login frequency in last 30 days
  - 100 = daily, 75 = weekly, 50 = biweekly, 25 = monthly, 0 = inactive

Growth Score (0-100):
  - 100 if user count grew > 20%
  - 75 if grew 10-20%
  - 50 if stable (±10%)
  - 25 if declined 10-20%
  - 0 if declined > 20%

Risk Classification:
  ≥ 70 → Healthy (green)
  40-69 → At-Risk (amber)
  < 40 → Critical (red)
```

## 后台作业管道

三个后台作业每晚按严格顺序运行。它们完全与提供者无关——可通过appsettings.json配置为在Native、Hangfire或Quartz下运行。每个作业实现IAutoRegisteredJob接口以进行统一管理。

```mermaid
graph LR
    snap(["AnalyticsSnapshotJob
3:00 AM UTC"])
    health(["TenantHealthScoreJob
4:00 AM UTC"])
    report(["AnalyticsReportJob
6:00 AM UTC"])
    snap -->|"Snapshots ready"| health
    health -->|"Scores updated"| report
```

| Job | Schedule | Purpose | Provider |
| --- | --- | --- | --- |
| AnalyticsSnapshotJob | Daily 3:00 AM | Captures MRR/ARR/churn/trial metrics per tenant + aggregate | Native / Hangfire / Quartz |
| TenantHealthScoreJob | Daily 4:00 AM | Computes weighted health score for every active tenant | Native / Hangfire / Quartz |
| AnalyticsReportJob | Daily 6:00 AM | Generates and emails scheduled PDF reports | Native / Hangfire / Quartz |

> [!NOTE]
> 所有三个作业均可通过appsettings.json中的BackgroundJobs:Jobs进行配置。您可以覆盖CRON计划、启用/禁用单个作业或切换提供者（Native/Hangfire/Quartz），无需更改代码。

## API端点

AnalyticsController在/api/v1/analytics下公开12个端点。所有端点需要SuperAdmin角色和相应的分析权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | 获取分析摘要（KPI卡片 + 周期对比） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | 获取MRR瀑布变动（新增/扩展/收缩/流失/重新激活） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | 按月度群组获取群组留存热图数据 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | 按版本等级获取生命周期价值细分 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | 获取6个月收入预测（线性回归 + 置信区间） | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | 获取租户健康评分及风险分类 | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | 获取历史每日快照用于趋势图表 | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | 以指定格式（csv/excel/pdf）导出分析数据 | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | 列出所有定期报告 | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | 创建新的定期报告配置 | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | 更新定期报告设置 | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | 删除定期报告 | JWT | `analytics.manage_reports` |

## 导出系统

分析数据可以导出为三种格式。每次导出包括当前KPI摘要、MRR趋势和订阅细分。PDF导出包括品牌标头和图表。

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## 定期报告

管理员可以配置自动报告投递。报告由AnalyticsReportJob在UTC时间早上6:00生成，并以选定的格式通过电子邮件发送给配置的收件人。

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## 权限

收入分析使用四个细粒度权限，可通过标准RBAC系统分配给角色。

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [订阅 (Subscriptions)](../../technical-docs/09-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [仪表板中心 (Hub-and-Spoke)](../../technical-docs/03-features)



---

# 应用目录

应用目录浏览、分类、安装和用户评级。

目录子系统显示活动的应用列表。它支持分类分组、文本搜索、安装/卸载任务和用户评价。

## 目录端点

目录端点由 AppCatalogController、AppCategoryController 和 AppReviewController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | 获取包含分页、搜索和分类筛选的活动目录 | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | 获取应用的完整元数据、定价、截图和评价 | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | 列出用于目录筛选的活动分类 | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | 发起应用安装并更新租户权益 | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | 发起应用卸载并清理依赖项 | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | 为特定应用添加评级和评价 | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | 允许开发者回复用户评价 | AdminOnly | `marketplace.reviews.reply` |

## 安装工作流

应用安装遵循多步验证序列。

### Step 1: 权益守卫

系统检查租户订阅版本，以验证是否允许自定义集成且未超出配额。

### Step 2: 付款验证

如果应用是付费的，系统会在将应用标记为已购买之前验证活动许可或重定向到结账页面。

### Step 3: 租户激活

应用被标记为对租户活动，触发 Webhook 事件处理程序以配置环境变量。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)



---

# 应用市场财务

应用市场购买处理、余额计算和开发者付款。

财务子系统跟踪应用购买、管理开发者余额、收取平台佣金并安排付款。

## 财务端点

应用市场财务由 AppFinancialsController 和自动后台任务处理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | 获取开发者余额、总收益和未结余额 | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | 列出已登录开发者的付款历史记录 | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | 为未结收益发起手动付款请求 | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | 管理员端点，用于运行批量付款处理 | AdminOnly | `marketplace.financials.process_payouts` |

## 付款处理工作流

付款处理安全地结算收益和付款。

### Step 1: 交易记录

当租户购买应用时，会创建购买账本记录。平台佣金被分流，剩余部分计入开发者余额。

### Step 2: 付款分批

PayoutBatchJob 按计划运行，收集所有已批准的付款请求并汇总到结算批次中。

### Step 3: 资金结算

通过 Stripe Connect 处理付款，将结算余额转入开发者的银行账户，并重置未结余额。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)



---

# 应用市场概述

SCRIPE 插件与应用市场系统概述。

应用市场模块允许租户发现、安装和购买第三方集成与扩展。它还为开发者提供了一个包含个人资料设置、应用上架申请、审核周期和付款处理的开发者门户。

> [!NOTE]
> **多租户隔离**
> 
> 尽管应用市场目录是全球共享的，但安装、配置状态和购买行为在租户级别是严格隔离的。

## 核心能力

应用市场引擎协调目录浏览、开发者入驻、评价和付款结算。

### ShoppingBag 应用目录

搜索、浏览和筛选全球上架的集成应用。

### Send 应用上架申请

开发者入驻、资料创建以及上架申请的生命周期管理。

### CreditCard 收益与付款

定价定义、结账会话和批量付款结算。

### Star 评价与评级

租户反馈、星级评级以及开发者对评价的回复。

## 子模块架构

应用市场模块由多个相互通信以及与权益系统通信的子模块组成。

```mermaid
graph TD
    catalog["应用列表与目录"]
    %% catalog: 管理全局应用详情、标签和分类结构。
    submissions["上架申请生命周期"]
    %% submissions: 协调沙箱测试审核、版本控制和状态转换。
    financials["财务结算"]
    %% financials: 计算平台佣金、开发者余额和付款。
    reviews["评价与评级"]
    %% reviews: 处理用户评价、滥用举报和开发者回复。
    entitlements["权益网关"]
    %% entitlements: 在安装过程中验证租户版本限制和许可。
    submissions -->|"发布已批准的应用"| catalog
    catalog -->|"结算付款"| financials
    catalog -->|"为上架应用评级"| reviews
    entitlements -->|"检查配额"| catalog
```

## 后端架构

应用市场功能由专用的 DbContext 和实体支持。

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### CQRS 命令与查询

该模块对所有操作使用标准的命令与查询。

| 类型 | AstraFlow 请求 | 操作描述 |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | 注册包含公司详情的开发者个人资料 |
| Command | SubmitAppListingCommand | 提交应用列表以供沙箱审核 |
| Command | PurchaseAppCommand | 为付费集成发起结账 |
| Command | SubmitAppReviewCommand | 提交应用的评级和评论 |
| Query | GetAppCatalogQuery | 获取分页和筛选后的目录列表 |
| Query | GetAppDetailsQuery | 获取详细的列表元数据和评价 |
| Query | GetDeveloperEarningsQuery | 计算开发者未结余额和历史记录 |

---

## See Also

- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)



---

# 应用上架申请

开发者资料设置、列表创建和审核工作流。

第三方开发者可以入驻、注册资料并提交应用列表以进行沙箱验证。

## 申请端点

开发者入驻和申请由 DeveloperProfileController 和 AppSubmissionController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | 创建或更新开发者账户详情 | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | 创建新的应用申请记录并上传资源 | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | 获取已登录开发者的活动申请历史记录 | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | 管理员端点，用于批准申请并发布到目录 | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | 管理员端点，用于拒绝申请并提供反馈建议 | AdminOnly | `marketplace.listings.approve` |

## 申请生命周期

所有列表申请都通过一个受保护的审核管道进行。

### Step 1: 入驻流程

开发者注册个人资料、设置付款条款并配置沙箱环境。

### Step 2: 列表创建

开发者定义应用名称、描述、标签、定价、截图和安全详情。

### Step 3: 沙箱验证

SCRIPE 管理员在安全的租户沙箱中测试集成，以验证安全合规性。

### Step 4: 发布到目录

批准后，系统生成列表、设置价格引用并发布到全局目录。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)



---

# 



> [!NOTE]
> ****
> 
> 

## 



### Puzzle 



### Shield 



### Monitor 



### Key 



### Activity 



### Bell 



## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## 



```mermaid
graph TD
    catalog[""]
    %% catalog: 
    install[""]
    %% install: 
    tier1host[""]
    %% tier1host: 
    tier2gateway[""]
    %% tier2gateway: 
    sandbox[""]
    %% sandbox: 
    logs[""]
    %% logs: 
    catalog -->|""| install
    install -->|""| tier1host
    install -->|""| tier2gateway
    tier2gateway -->|""| sandbox
    tier2gateway -->|""| logs
```

## 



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

### 



|  |  |  |
| --- | --- | --- |
| Command | InstallPluginCommand |  |
| Command | UninstallPluginCommand |  |
| Command | ActivatePluginCommand |  |
| Command | DeactivatePluginCommand |  |
| Command | UpgradePluginCommand |  |
| Command | UpdatePluginSettingsCommand |  |
| Command | RegisterPluginDefinitionCommand |  |
| Command | SetPluginDataCommand |  |
| Command | GrantPluginPermissionCommand |  |
| Command | SubscribePluginWebhookCommand |  |
| Query | GetPluginCatalogQuery |  |
| Query | GetInstalledPluginsQuery |  |
| Query | GetPluginDetailsQuery |  |
| Query | GetPluginDataQuery |  |
| Query | GetPluginExecutionLogsQuery |  |

## 



|  |  |  |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> |  |
| PluginVersion | AuditableEntity<Guid> |  |
| PluginInstallation | AuditableEntity<Guid> |  |
| PluginPermissionGrant | AuditableEntity<Guid> |  |
| PluginDataStore | AuditableEntity<Guid> |  |
| PluginApiKey | AuditableEntity<Guid> |  |
| PluginWebhookSubscription | AuditableEntity<Guid> |  |
| PluginExecutionLog | Entity<Guid> |  |

## 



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

## 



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

## 



| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` |  | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` |  | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` |  | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` |  | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` |  | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` |  | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` |  | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` |  | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` |  | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` |  | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` |  | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` |  | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |

## 



|  |  |  |
| --- | --- | --- |
| plugin.installed |  |  |
| plugin.uninstalled |  |  |
| plugin.activated |  |  |
| plugin.deactivated |  |  |
| plugin.upgraded |  |  |
| plugin.health_failed |  |  |
| plugin.rate_limit_exceeded |  |  |

## 



|  |  |  |
| --- | --- | --- |
| plugins-soft-delete-cleanup |  |  |
| plugins-health-check |  |  |
| plugins-data-cleanup |  |  |

## 



|  |  |
| --- | --- |
| plugins_catalog.view |  |
| plugins_catalog.install |  |
| plugins_catalog.uninstall |  |
| plugins_installed.view |  |
| plugins_installed.manage |  |
| plugins_execution_logs.view |  |
| plugins_definition.create |  |
| plugins_permissions.manage |  |
| plugins_webhooks.manage |  |

## 

### Step 1: 



```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: 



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

### Step 3: 



```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: 



```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: 



## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)
- [CQRS 模式](../../technical-docs/02-architecture)



---

# 



> [!NOTE]
> ****
> 
> 

## 



<!-- types.ts -->
<!-- highlight lines: 2, 9 -->
```typescript
// Messages the HOST sends TO the plugin iframe
type HostToPluginMessage =
  | { type: "THEME_UPDATE";     payload: { mode: "dark"|"light"; accent: string; direction: "ltr"|"rtl" } }
  | { type: "AUTH_TOKEN";       payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE";  payload: { language: "en"|"ar"; direction: "ltr"|"rtl" } }
  | { type: "TENANT_CONTEXT";   payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT";     payload: { eventType: string; data: unknown } };

// Messages the PLUGIN sends TO the host
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST";            payload: { variant: "success"|"error"|"warning"|"info"; title: string; message?: string } }
  | { type: "RESIZE";           payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG";      payload: { title: string; content: string } }
  | { type: "CLOSE";            payload?: { reason?: string } };
```

## 



<!-- PluginBridge usage -->
```typescript
const iframeRef = useRef<HTMLIFrameElement>(null);
const bridge = new PluginBridge("https://plugin.example.com", iframeRef);

bridge.mount(); // starts listening to window messages

const unsub = bridge.onMessage((msg) => {
  if (msg.type === "READY") console.log("Plugin loaded!");
  if (msg.type === "TOAST") showToast(msg.payload);
});

bridge.send({ type: "THEME_UPDATE", payload: { mode: "dark", accent: "#6366f1", direction: "ltr" } });

// Cleanup
bridge.unmount();
unsub();
```

## 



<!-- PluginFrame usage -->
```tsx
import { PluginFrame } from "@core/plugins/plugin-sdk/PluginFrame";

<PluginFrame
  pluginKey="my-tier2-plugin"
  frontendUrl="https://plugin.example.com/ui"
  installationId={installationId}
  className="min-h-[500px]"
/>
```

## 



|  |  |  |
| --- | --- | --- |
| PluginThemeSync |  | THEME_UPDATE |
| PluginAuthRelay |  | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge |  | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge |  | TOAST |

<!-- Mounting all relays -->
```typescript
const navBridge   = new PluginNavigationBridge(bridge, (path) => router.push(path));
const toastBridge = new PluginToastBridge(bridge, { success, error, info, warning });
const authRelay   = new PluginAuthRelay(bridge, () => fetchScopedToken(installationId));

navBridge.mount();
toastBridge.mount();
authRelay.mount();

// On unmount:
return () => { navBridge.unmount(); toastBridge.unmount(); authRelay.unmount(); };
```

## 



<!-- PluginHostProvider setup -->
```tsx
import { PluginHostProvider } from "@core/plugins/plugin-host/PluginHostProvider";

// In your root layout or plugin page:
<PluginHostProvider getPluginToken={(installationId) => fetchPluginToken(installationId)}>
  <PluginFrame ... />
</PluginHostProvider>

// Inside a child component:
const { createBridgeFor, syncTheme, mountRelays } = usePluginHostContext();
```

## 



<!-- PluginEventBus -->
```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe anywhere
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from lifecycle handlers
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

## 



#### modules.plugins.sdk.tab1Backend

```csharp
// Implement IPluginStartup in your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware
    }
}
```

#### modules.plugins.sdk.tab1Frontend

```tsx
// Expose your component via Module Federation
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}

// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",           // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: { "./Plugin": "./src/Plugin" },
  shared: { react: { singleton: true, requiredVersion: "^19.0.0" } },
})
```

#### modules.plugins.sdk.tab1Host

```tsx
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

## 



<!-- Tier 2 iframe contract -->
<!-- highlight lines: 1, 4, 7, 20, 23, 26 -->
```typescript
// 1. Announce readiness (required — host shows skeleton until received)
window.parent.postMessage({ type: "READY" }, "*");

// 2. Request a scoped auth token
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// 3. Listen for host messages (ALWAYS validate origin)
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-scripe-host.com") return;

  const msg = event.data;
  if (msg.type === "AUTH_TOKEN") {
    myApiClient.setToken(msg.payload.accessToken);
  }
  if (msg.type === "THEME_UPDATE") {
    document.documentElement.dataset.theme = msg.payload.mode;
    document.dir = msg.payload.direction;
  }
});

// 4. Trigger host notifications
window.parent.postMessage({ type: "TOAST", payload: { variant: "success", title: "Saved!" } }, "*");

// 5. Request internal navigation (only "/" prefix allowed)
window.parent.postMessage({ type: "NAVIGATE_REQUEST", payload: { path: "/plugins/installed" } }, "*");

// 6. Resize the container
window.parent.postMessage({ type: "RESIZE", payload: { height: 800 } }, "*");
```

## 



> [!WARNING]
> ****
> 
> 

<!-- Data Store API -->
```http
# Upsert a key (max 64KB value)
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"language\":\"en\"}" }

# Read all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [前端架构](../../technical-docs/02-architecture)



---

## Part II -- Commercial

---

# 为何选择 SCRIPE？

一份决定性的、高管级别的摘要，准确地说明了选择 SCRIPE 框架为何从根本上消除了您整个企业软件开发之旅的风险。

SCRIPE 赋予有远见的组织一个经过实战考验、可无限扩展的架构基础，从而保证了巨大的性能、完美的多租户安全性以及无与伦比的工程开发速度。

## 无限扩展的地平线

我们不仅提供代码；我们积极参与您的规模扩展。我们的愿景是通过提供一个具有内在结构且逻辑完美的框架来优雅地吸收数十年的激进功能开发，从而彻底消除“技术债务”的概念。

## 定制实施带来的摩擦

传统的软件实现会耗费大量资金在架构上的犹豫不决、脆弱的安全态势和脱节的扩展模型上进行斗争。SCRIPE 完全绕过了这些瓶颈。

| 面临的挑战 | 传统方法 | 真实成本 |
| --- | --- | --- |
| 多租户 SaaS 架构 | 为每个租户构建独立的应用程序 | 维护成本增加 5 倍，客户间的功能容易产生偏差 |
| 企业级扩展 | 过早地转向微服务 | DevOps 复杂度增加 10 倍，每月基础设施成本 $50K+ |
| 数据库供应商锁定 | 重写整个数据访问层 | 长达 6-12 个月的迁移期，高功能回退 (regression) 风险 |
| 安全性合规 | 在发布后拼凑式地添加安全补丁 | 审计失败，数据泄露责任，巨额的监管罚款 |
| 双语操作环境 (阿拉伯语/英语) | 将国际化 (i18n) 作为事后的想法加入 | RTL 布局破损，不一致的用户体验，代价高昂的重新设计 |
| 团队入职培训 | 每位开发人员都要学习自己的设计模式 | 需要 3-6 个月的适应期，代码库风格极不一致 |

## 权威的解决方案提供商

通过利用纯净、生产就绪的企业基础，超越传统的开发瓶颈。SCRIPE 为您的工程团队开箱即用地配备了纯正的整洁架构后端、极其快速的 Next.js 前端以及分布式可观测性工具。

<!-- SCRIPE — One Codebase, Three Deployment Modes -->
```text
┌──────────────────────────────────────────────────────────────┐
│                    SCRIPE Platform                            │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Identity │  │    HR    │  │ Inventory│  │  Finance │    │
│  │  Module  │  │  Module  │  │  Module  │  │  Module  │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       └──────────────┴──────────────┴──────────────┘         │
│                           │                                   │
│            ┌──────────────┴──────────────┐                   │
│            │      Shared Core Layer      │                   │
│            │  Security · Audit · Events  │                   │
│            │  Caching · Saga · Storage   │                   │
│            └──────────────┬──────────────┘                   │
│                           │                                   │
│        ┌──────────────────┼──────────────────┐               │
│        ▼                  ▼                  ▼               │
│    Monolith           Gateway          Microservice          │
│   (mvp/startup)    (growing team)    (enterprise scale)      │
└──────────────────────────────────────────────────────────────┘
```

## 架构概览

| 指标 | 数值 |
| --- | --- |
| API 端点数量 | ~400 个，分布在 18 个控制器中 |
| 安全层级 | 8 层 (从网络传输到审计跟踪) |
| 数据库提供商 | 4 种 (SQL Server, Oracle, PostgreSQL, SQLite) |
| 存储后端 | 4 种 (本地, Azure Blob, AWS S3, MinIO) |
| 部署模式 | 3 种 (单体架构, API 网关, 微服务) |
| 支持的语言 | 7 种 (中、英、阿、法、德、西、日) + 全面 RTL 支持 |
| 模块架构 | 整洁架构 (Clean Architecture) + DDD + CQRS |
| 实时通信 (Real-Time) | SignalR WebSockets (通知、审计、仪表板) |
| 模板引擎 | 带有双语支持的 Scriban (类似 Liquid) |
| 后台处理 | 基于 Channel 的内存队列 + Hangfire |
| CLI 工具 | 用于模块/实体脚手架生成的 scripe-cli |

## 战略部署档案

### building 成熟的企业基础架构

将混乱的遗留大型机迁移到严格有序、高度可扩展的现代应用程序架构。

### shield 高度受监管的环境

严格的审计跟踪、数学上的数据隔离以及原生的本地 (On-premise) 部署能力基础设施。

### globe 爆炸性增长的 B2B 创始人

跳过构建用户权限和计费集成所需的两年时间。从第一天就开始编写您的专有功能。

### zap 精益、高速发展的初创公司

仅凭 3 名全栈开发人员即可实现 20 人团队的工程吞吐量。

## 可证明的工程指标

| 未使用 SCRIPE 时 | 使用 SCRIPE 时 | 节省的成果 |
| --- | --- | --- |
| 花费 6 个月构建身份验证 + RBAC | 第 1 天即拥有：完整的身份验证、角色、权限 | 省下 6 个月的开发时间 |
| 构建定制的审计系统 | 第 1 天即拥有：4 源法证审计管道 | 省下 3 个月的开发时间 |
| 多租户架构设计 | 第 1 天即拥有：物理级别的行级租户隔离 | 省下 4 个月的开发时间 |
| 电子邮件/通知基础设施 | 第 1 天即拥有：基于队列的邮件发送 + SignalR | 省下 2 个月的开发时间 |
| 数据库迁移非常复杂 | 只需更改配置即可切换提供商 | 实现供应商自由 (Vendor freedom) |
| 安全审计准备 | 第 1 天即拥有：内置 8 层安全防护 | 零修补、零额外工作 |

> [!TIP]
> 架构行动：不要只是猜测。立即克隆代码库，在 15 分钟内初始化系统，体验绝对的架构清晰度。

---

## See Also

- [竞争优势](../../commercial-docs/10-why-scripe)
- [平台成功指标](../../commercial-docs/10-why-scripe)



---

# 竞争优势

专为有远见的企业设计，通过毫不妥协的设计、军用级的安全性和无摩擦的扩展性来主导其市场。

SCRIPE 旨在彻底摧毁企业软件开发的传统限制：供应商依赖、架构熵和缓慢的发布周期。以下是有远见的组织如何倍增其工程资本的方式。

## 毫不妥协的架构

我们拒绝妥协。SCRIPE 严格遵循领域驱动设计 (DDD) 和整洁架构 (Clean Architecture) 原则。与在企业规模下容易崩溃的扁平 MVC 模板不同，我们的架构保证了表现层和基础设施层永远不会泄漏到您的核心业务逻辑中。

| SCRIPE 优势 | 传统困境 |
| --- | --- |
| ✅ 模块化单体 → API 网关 → 微服务演进式架构 | ❌ 被迫预先选择单体架构或微服务架构 |
| ✅ 单一代码库，三种动态部署模式 | ❌ 需要完全重写才能更改部署拓扑 |
| ✅ 在编译时以数学方式强制执行模块功能 | ❌ 高度耦合的服务之间存在意大利面条式的依赖关系 |
| ✅ 将任何模块提取到独立服务中，无需任何重写 | ❌ 每个服务都在昂贵地重新实现共用关注点 |
| ✅ 纯净的共享核心基础架构在所有模块间产生复利效应 | ❌ 开发团队之间的模式不一致、不可扩展 |

## 零数据库锁定

锁定在单一供应商是一个巨大的隐患。使用 SCRIPE，您只需一个配置标志即可在 SQL Server、Oracle 和 PostgreSQL 之间无缝迁移。此外，Database.Mode 切换开关允许您将所有模块合并到一个共享数据库中（Single 模式）或将每个模块隔离到其自己的数据库中（Multi 模式）——而无需重写任何一行数据访问代码。

| 数据库 | 使用场景 | 切换成本 |
| --- | --- | --- |
| SQL Server | 企业级 Windows 环境，Azure 原生部署 | 更改配置切换 |
| PostgreSQL | 成本敏感型扩展，偏好开源，Linux 环境 | 更改配置切换 |
| Oracle | 银行业、政府合规性、遗留系统集成 | 更改配置切换 |
| SQLite | 快速开发、CI/CD 测试、边缘部署 | 更改配置切换 |

## 军用级安全

开箱即用的 8 层纵深防御安全模型。我们提供行级租户隔离、速率限制、JWT 撤销、细粒度 RBAC 和不可变的审计日志——这些通常需要数百万研发资金的功能。

**8 层安全管道**

```mermaid
graph TD
    l1["第 1 层：TLS/HTTPS 传输"]
    l2(["第 2 层：速率限制和 IP 过滤"])
    l3(["第 3 层：JWT 身份验证 + 2FA"])
    l4(["第 4 层：RBAC 授权"])
    l5{{"第 5 层：CSRF 防护"}}
    l6{{"第 6 层：防重放攻击 (Nonce + 时间戳)"}}
    l7(["第 7 层：字段级数据投影"])
    l8["第 8 层：全面审计跟踪"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
```

## 加密级的租户隔离

大多数 SaaS 启动模板使用“软”隔离，其中一个错误就会暴露另一个租户的数据。SCRIPE 具有与 EF Core 查询管道深度绑定的基于鉴别器 (discriminator) 的严格行级租户隔离，使得跨租户数据泄漏在数学上成为不可能。

### shield 绝对隔离

保证全球合规性。用户的身份 JWT 以密码学方式绑定到其租户，防止横向越权移动。

### building 无限层级

使用父子组织结构和继承的权限对复杂的 B2B 关系进行建模。

### globe 白标 (White-Label) 就绪

提供深度的品牌定制。每个租户都可以透明地映射自定义域名、CSS 主题和本地化重写。

## 史无前例的生产力

初创公司和大型企业都使用 SCRIPE 来绕过 6-12 个月的基础开发工作。通过在第一天就提供生产就绪的身份验证、多租户和审计日志，团队能够立即开始交付独特的商业价值。

| 能力 | 企业影响 |
| --- | --- |
| SCRIPE CLI 脚手架 | 在不到一秒的时间内生成完整的垂直切片 (Domain → API → React UI) |
| SOLID View/ViewModel 模式 | 在数百个页面上保持数学上一致的 UI 架构 |
| GenericCrudView + DataTable | 在约 60 行代码中部署功能齐全、可排序、可分页的 CRUD 界面 |
| 标准化的错误处理 | Result<T> 模式永久消除了 try/catch 样板代码 |
| 自动生成架构 | 数据库状态演进，零手动编写 SQL 脚本 |
| 热重载 (Hot reload) 协同 | 在编译期间即时观察复杂的全栈更改 |

## SCRIPE 范式

| 能力 | SCRIPE | 传统框架 | 从零定制 |
| --- | --- | --- | --- |
| 部署模式 | 3 (单体/网关/微服务) | 2 (单体/微服务) | 1 (架构锁定) |
| 数据库提供商 | 4 (SQL/Oracle/PG/SQLite) | 3 (SQL/PG/MySQL) | 1 (架构锁定) |
| 安全管道 | 8 层纵深防御 | 基本身份验证 | 从零构建 (高风险) |
| 多租户架构 | 层级化 + 加密级隔离 | 基于 Tenant ID 的基础过滤 | 从零构建 |
| RTL / 国际化 | 全面 RTL + 7 种原生语言 | 社区外挂 i18n 插件 | 从零构建 |
| CLI 工具 | 智能领域脚手架 | 基础文件生成器 | 无 |
| 实时拓扑 | 全球分布的 SignalR | 原始 Socket 实现 | 从零构建 |
| 审计管道 | 四源法证跟踪 | 基础事件记录 | 从零构建 |
| 首个功能的交付时间 | 第 1 天 | 第 2 周 | 第 6 个月 |

> [!TIP]
> 重要提示：进行概念验证 (PoC)。SCRIPE 的 30 天试用版允许您的首席工程师直接针对您最困难的技术挑战验证我们的架构声明。

---

## See Also

- [为何选择 SCRIPE？](../../commercial-docs/10-why-scripe)
- [垂直行业应用场景](../../commercial-docs/10-why-scripe)



---

# 垂直行业应用场景

深入了解特定高合规性要求的行业如何利用 SCRIPE 构建安全、可扩展且彻底隔离的应用程序。

SCRIPE 不仅仅是一个通用的应用程序框架。其严格执行的架构边界、加密多租户技术以及法证级审计功能，使其成为受到严格监管、高风险运营环境的绝对首选。

## 高增长的 B2B SaaS

软件即服务 (SaaS) 是我们的核心 DNA。借助我们庞大的预建身份验证、计费和组织管理模块，在几周（而非几年）内发布新的专有产品。

### users 可证明的加密隔离

B2B 客户需要数据安全。通过全局查询过滤器，确保他们的数据行对其他租户完全不可见。

### zap 无摩擦的演进式扩展

从低成本的单体架构起步。当您拿下第一家财富 500 强客户时，无需重写代码即可演变为高度分布式的微服务。

### globe 完全的品牌流动性

允许您的庞大企业客户在全球范围内动态注入他们自己的徽标、排版系统和电子邮件域名。

### bar-chart 法证级应用遥测

即时分析哪些 B2B 租户带来了最多的流量，从而实现精准的定价模型优化。

## 政府与市政机构

将应用快速部署到强化的本地 (On-premise) 政府大型机上，使其与公共网络完全断开，并使用严格的基于角色的能力边界。

| 需求 | SCRIPE 的能力 |
| --- | --- |
| 数据主权 (Data sovereignty) | 本地部署 (On-premise)，无需依赖任何云服务 |
| 审计合规性 | 包含实时监控的 4 源审计跟踪 |
| 基于角色的访问控制 | 带有字段级限制的分层 RBAC |
| 阿拉伯语/RTL 支持 | 带有完整 RTL 布局系统的全双语 UI |
| 安全认证 | 8 层安全管道，防 CSRF，防重放攻击 |
| 多部门隔离 | 按部门划分的分层多租户架构 |

## 金融科技与银行基础设施

利用严格的命令查询职责分离 (CQRS) 来保证财务账本在读取数据时永远不会被锁定，而绝对的审计跟踪机制能满足监管机构的严格审查。

- 用于满足监管合规性（如 SOX、PCI-DSS）的全面审计跟踪
- 字段级安全性可保护敏感的财务数据（例如薪水、社保号）
- 防重放 (Anti-replay) 保护可防止重复提交交易
- 支持 Oracle 数据库，以融入现有的银行基础设施
- 加密的 ID 参数可防止参数篡改 (Tampering)
- 支持设备跟踪和强制登出的会话管理

## 医疗保健与远程医疗

当数据泄露意味着灾难性的法律责任时，医疗保健提供商求助于 SCRIPE 的 EF Core 全局查询过滤器，以在数学层面保证患者数据永远不会在不同的隔离医疗机构之间被意外混合。

### shield 符合 HIPAA 规范的基础设施

原生支持静态数据的 AES-256 数据库加密，并强制实行传输中的 TLS 1.3 协议。

### building 跨诊所数据隔离

确保诊所 B 的医生如果没有跨多租户边界的明确授权，从物理层面就无法查询到诊所 A 的患者信息。

## 中东和北非地区 (MENA) 总部

SCRIPE 开箱即用地提供完美无瑕、格式美观的从右向左 (RTL) 阿拉伯语支持，确保无需复杂的 CSS hacking 即可立即获得区域用户的采用。

| 原生本地化支持 | 残缺的替代方案 |
| --- | --- |
| ✅ 完整的 RTL 布局系统——而非事后补充 | ❌ RTL 仅作为 CSS 补丁加入——这会破坏原有布局 |
| ✅ 阿拉伯语/英语双语实体 (nameEn + nameAr) | ❌ 单一语言的实体，需进行繁琐的手动翻译 |
| ✅ 带有双语渲染支持的 Scriban 模板 | ❌ 电子邮件模板仅支持单一语言 |
| ✅ 为阿拉伯语优化的字体加载 (Noto Sans Arabic) | ❌ 默认系统字体导致阿拉伯语渲染出现破损 |
| ✅ 按语言环境设置的日期/数字格式 | ❌ 硬编码了西方的日期和数字格式 |

## 高等教育与教育科技 (EdTech)

管理庞大的大学目录，并严格地在不同校区和相关区域部门之间分层隔离学生的个人身份信息 (PII) 数据。

## 企业级电子商务与零售

使用由 RabbitMQ 提供支持的弹性电子邮件系统和高并发的分布式缓存算法，优雅地应对“黑色星期五”爆炸性的交易高峰。

## 行业适用性矩阵

| 所属行业 | 使用的核心 SCRIPE 功能 | 契合度评分 |
| --- | --- | --- |
| 企业级 SaaS | 多租户架构、白标定制 (White-labeling)、可扩展的部署 | ★★★★★ |
| 政府机构 | 审计系统、RBAC、本地部署、阿拉伯语 RTL、高安全性 | ★★★★★ |
| 金融服务 | 审计系统、字段级安全、Oracle、防重放攻击 | ★★★★★ |
| 医疗保健 | 数据隔离、审计合规性、基于角色的访问控制 | ★★★★☆ |
| 教育 | 多租户架构（学校/学区层级）、实时通知 | ★★★★☆ |
| 零售行业 | 多门店租户隔离、Webhook 集成、文件管理 | ★★★☆☆ |
| 初创企业 | 快速脚手架生成、CLI 工具、单体优先扩展策略 | ★★★★★ |

---

## See Also

- [为何选择 SCRIPE？](../../commercial-docs/10-why-scripe)
- [竞争优势](../../commercial-docs/10-why-scripe)



---

# 平台成功指标

对采用后即可立即获得的工程吞吐量、安全增强和横向扩展能力的量化细分。

SCRIPE 的真正价值不仅在于代码，而在于研发速度 (Velocity)。我们提供了在向技术利益相关者证明采纳该架构是否合理所需的量化工程指标。

## 无限的水平扩展能力

| 指标 | 数值 | 说明 |
| --- | --- | --- |
| API 端点总数 | ~400 | 分布在 18 个 REST 控制器中 |
| 后端代码规模 | ~45,000 行 | C# .NET 10, 整洁架构 (Clean Architecture) |
| 前端代码规模 | ~35,000 行 | Next.js 16, TypeScript |
| 模块总数 | 15+ | 身份认证、HR、库存、财务... |
| 数据库实体 (Entities) | 30+ | 领域驱动设计，支持全面审计 |
| 安全防护层级 | 8 | 从传输层直至审计追踪 |
| CLI 命令 | 12+ | 模块、实体与 CQRS 的脚手架生成 |
| 文档页面 | 100+ | 技术文档 + 商业手册 |

## 极高的持续吞吐量

借助分布式缓存、高度优化的 EF Core 查询投影和并发 WebSockets，其核心 API 可以在中端基础设施上轻松处理每秒超过 10,000+ 个并发请求。

| 基准测试项目 | 目标值 | 已实现值 |
| --- | --- | --- |
| API 响应时间 (p50) | < 50 毫秒 | 平均 ~35 毫秒 |
| API 响应时间 (p99) | < 200 毫秒 | ~150 毫秒 (启用缓存时) |
| 并发用户数 | 1,000+ | 针对每个单体应用实例 |
| 数据库查询时间 | < 20 毫秒 | 使用 EF Core 优化后的查询 |
| SignalR 消息交付 | < 100 毫秒 | 实时推送延迟 |
| 冷启动时间 | < 3 秒 | 应用程序启动 |
| 构建时间 (后端) | < 30 秒 | 增量构建 (Incremental build) |
| 构建时间 (前端) | < 15 秒 | Next.js turbopack |

## 爆炸性的工程开发速度

凭借预建的业务模块、自动化的 CI/CD 管道和即刻生成的 Swagger 文档，企业经常反馈在其关键的第一个季度，功能的交付速度提高了 400%。

| 任务 | 不使用 SCRIPE | 使用 SCRIPE |
| --- | --- | --- |
| 新建模块 (全栈) | 2-4 周 | 1 条 CLI 命令 (< 1 分钟) |
| 身份验证系统 | 4-8 周 | 已内置 (第 1 天) |
| 多租户架构 | 8-16 周 | 已内置 (第 1 天) |
| 审计系统 | 4-6 周 | 已内置 (第 1 天) |
| CRUD 页面 (全栈) | 3-5 天 | 2-4 小时 |
| 切换数据库提供商 | 3-6 个月 | 修改 1 处配置 (5 分钟) |
| 添加新的 API 端点 | 一整天 | 2-3 小时 |
| 准备安全审计 | 4-8 周 | 默认已合规 |

## 可证明的系统质量

### layers 绝对的整洁架构

零领域逻辑泄漏。UI 元素永远不会接触到 EF Core。

### shield 端到端的类型安全

从 SQL 表结构到 React 的 Props，数据的完整性在编译时得到了彻底保证。

### zap 久经考验的 CQRS 模式

读写操作的隔离防止了灾难性的数据库死锁。

## 集成生态系统优势

| 组件 | 技术栈 | 成熟度 |
| --- | --- | --- |
| 后端框架 | .NET 10 (LTS) | 生产就绪 |
| 前端框架 | Next.js 16 (App Router) | 生产就绪 |
| ORM (对象关系映射) | EF Core 10 | 生产就绪 |
| 状态管理 | TanStack Query v5 + Zustand | 生产就绪 |
| 实时通信 | SignalR | 生产就绪 |
| 后台任务 | Native / Hangfire / Quartz.NET | 生产就绪 |
| 模板引擎 | Scriban | 生产就绪 |
| 缓存 | Redis + 内存缓存 | 生产就绪 |

---

## See Also

- [为何选择 SCRIPE？](../../commercial-docs/10-why-scripe)
- [性能基准测试](../../commercial-docs/14-technical)



---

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



---

# 企业模块目录

SCRIPE 平台中包含的预构建、生产就绪的企业级限界上下文目录的全面汇总。

SCRIPE 自带庞大的、经过预先测试的企业级限界上下文库。从第一天起，您就拥有了一款已有 5 年历史的 SaaS 应用程序的运维成熟度。

## 核心基石

基础架构 (Foundation) 层提供绝对不可协商的基础设施：身份提供商、多租户解析策略、EF Core 上下文抽象以及集中式的 AstraFlow mediator 调度器。它是您的整个应用程序得以扩展的坚如夯实的基石。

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
> 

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

目录中的每个模块都严格隔离。通知模块与用户管理模块绝对不共享 any 状态。它们纯粹通过异步事件进行通信，保证一个领域的灾难性故障绝不会级联到另一个领域。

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

- [平台架构](../../commercial-docs/11-platform)
- [企业级技术栈](../../commercial-docs/11-platform)



---

# 企业级技术栈

完全透明地细分驱动 SCRIPE 核心引擎的确切框架、依赖库和开源包。

我们不重新发明轮子。SCRIPE 充当终极的架构粘合剂，无缝地将绝对同类最佳的、经过实战检验的现代框架（.NET 9、Next.js 15、React 19）整合为一个单一且凝聚的企业级愿景。

## 后端架构矩阵

| 技术 | 版本 | 主要用途 | 选择原因 |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | 运行时与框架 | 企业级，跨平台，极高性能 |
| ASP.NET Core | 10 | Web API 框架 | 经过实战检验，原生支持 OpenAPI，强大的中间件管道 |
| EF Core | 10 | ORM 与数据访问 | 多数据库提供商支持，优雅的迁移机制，LINQ 查询 |
| AstraFlow mediator | 12+ | CQRS 中介者 | 干净的处理程序 (Handler) 分离，支持管道行为 |
| FluentValidation | 11+ | 请求验证 | 强类型，可轻松测试的验证规则 |
| SignalR | 10 | 实时 WebSockets | 自动重连，按功能划分 Hub，细粒度的组管理 |
| Native / Hangfire / Quartz.NET | 1.8+ | 后台任务处理 | 内置仪表板，支持重试，定时任务，状态持久化 |
| Scriban | 5+ | 模板引擎 | 兼容 Liquid，极快，沙盒式隔离执行 |
| Serilog | 4+ | 结构化日志记录 | 支持多个 Sinks，上下文自动丰富，精细的日志级别 |
| Polly | 8+ | 弹性恢复模式 (Resilience) | 断路器，重试机制，超时控制，舱壁隔离 |

## 前端架构矩阵

| 技术 | 版本 | 主要用途 | 选择原因 |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | React 框架 | SSR，基于文件的路由，中间件，流式渲染 |
| React | 19 | UI 库 | 服务器组件 (RSC)，并发特性，Hooks |
| TypeScript | 5.8+ | 类型安全 | 编译时错误检测，更出色的开发体验 (DX) |
| TanStack Query | v5 | 服务器状态管理 | 自动缓存，后台重新获取数据，乐观更新 |
| Zustand | 5+ | 客户端状态管理 | 样板代码极少，无需 Provider 包裹，自带持久化中间件 |
| React Hook Form | 7+ | 表单管理 | 非受控组件性能优势，与 Zod 完美集成 |
| Zod | 3+ | 架构验证 (Schema validation) | TypeScript 优先，极易编写领域实体架构 |
| Recharts | 2+ | 图表与数据可视化 | React 原生，高度可组合，响应式设计 |
| Framer Motion | 11+ | 动画库 | 声明式 API，强大的手势支持，布局动画 |

## DevOps 与部署基础架构

| 技术 | 主要用途 | 支持的替代方案 |
| --- | --- | --- |
| SQL Server | 主数据库 | PostgreSQL, Oracle, SQLite |
| Redis | 分布式缓存 | 内存缓存 (In-memory cache fallback) |
| Azure Blob Storage | 文件存储 | AWS S3, MinIO, 本地磁盘 |
| Docker | 容器化 | 直接部署到主机, IIS |
| Nginx / IIS | 反向代理 | Traefik, Caddy |
| GitHub Actions | CI/CD 管道 | Azure DevOps, Jenkins |

## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## 严格的依赖锁定 (Dependency Locking)

| 运行环境 (Runtime) | 最低版本要求 | 推荐版本 |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (最新的 LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (随 Node.js 一起打包) |
| Docker | 24+ | 最新稳定版 |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> 架构说明：SCRIPE 刻意避开了处于“Alpha”阶段的激进前沿框架。所选择的每项技术背后都有庞大的企业级支持，从而确保未来 15 年的可用性。

---

## See Also

- [平台架构](../../commercial-docs/11-platform)
- [基础设施与系统要求](../../commercial-docs/11-platform)



---

# 部署架构

从单一代码库提供三种部署拓扑：单体架构、分布式网关和独立的微服务架构。

SCRIPE 的设计初衷是为了解决分布式系统中最棘手的问题：决定何时进行拆分。我们的架构原生支持来自完全相同代码库的三种部署模式，允许您从简单起步，并进行无限扩展，而无需承担大规模重构的成本。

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
│  │ Identity │  │    HR    │  ...    │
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
│          Route /api/hr       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   HR   │ │Inventory│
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
    │Identity │ │   HR   │ │Inventory│ │ Finance │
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

- [平台架构](../../commercial-docs/11-platform)
- [基础设施与系统要求](../../commercial-docs/11-platform)



---

# 基础设施与系统要求

在各种部署规模下托管 SCRIPE 所需的基准硬件配置文件、必要的软件工具链和确切的网络配置。

SCRIPE 的设计极其注重资源效率。尽管它可以动态扩展以消费庞大的云集群，但它也可以在标准开发人员笔记本电脑上舒适地启动并执行其整个测试套件。

## 本地开发工作站

| 组件 | 最低配置 | 推荐配置 |
| --- | --- | --- |
| CPU | 4 核 (Intel i5 / AMD Ryzen 5) | 8 核 (Intel i7+ / AMD Ryzen 7+) |
| 内存 (RAM) | 8 GB | 16 GB+ |
| 磁盘 | 20 GB 可用空间 (SSD) | 50 GB 可用空间 (NVMe SSD) |
| 操作系统 (OS) | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| .NET SDK | 10.0+ | 最新的 10.x 版本 |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (可选) | 最新稳定版 |
| IDE 开发工具 | VS Code + 相关插件 | Rider / VS 2022 + VS Code |

## 生产环境单体服务器

| 组件 | 最低配置 | 推荐配置 (100+ 用户) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| 内存 (RAM) | 4 GB | 8-16 GB |
| 磁盘 | 40 GB SSD | 100 GB SSD |
| 数据库 | 同一台服务器 (小型) | 专用的 DB 服务器 |
| 网络带宽 | 100 Mbps | 1 Gbps |
| 操作系统 (OS) | Windows Server 2022 / Ubuntu 22.04 | 同左 |
| SSL 证书 | 必需 (支持 Let's Encrypt) | CA 颁发的正式证书 |

## 全球微服务拓扑

| 组件 | 每个服务 | 共享服务 (Shared) |
| --- | --- | --- |
| 每个容器的 CPU | 1-2 vCPUs | N/A |
| 每个容器的内存 | 512 MB - 2 GB | N/A |
| 数据库 | 共享或专用 | 集群架构 (高可用 HA) |
| Redis | N/A | 2+ GB RAM，集群 |
| 负载均衡器 | N/A | 应用负载均衡 (YARP / Nginx) |
| 容器编排 | N/A | Docker Compose / Kubernetes |
| 监控系统 | N/A | Prometheus + Grafana / App Insights |

## 数据库硬件基准线

| 数据库系统 | 最低 RAM | 最低磁盘 | 备注 |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 GB | 50 GB | 数据量小于 10GB 时可免费使用 Express 版 |
| PostgreSQL 16 | 2 GB | 30 GB | 开源，拥有最佳的性价比 |
| Oracle 21c | 8 GB | 100 GB | 需要企业级许可 |
| SQLite | N/A | 1 GB | 仅限开发/测试环境，基于文件存储 |

## 网络拓扑与端口

- 端口 443 (HTTPS) — 所有的生产环境部署都必须启用
- 端口 80 (HTTP) — 仅用于重定向到 HTTPS
- 端口 5000/5001 — Kestrel 后端 (位于反向代理之后)
- 端口 3000 — Next.js 前端 (位于反向代理之后)
- 端口 6379 — Redis (仅限内部网络)
- 端口 1433/5432/1521 — 数据库 (仅限内部网络)
- WebSocket 支持 — 对于 SignalR 实时功能是必须的

> [!TIP]
> 云迁移提示：SCRIPE 完全不受云平台的限制 (Cloud-agnostic)。使用我们提供的基础设施即代码 (IaC) 模板部署到 AWS ECS、Azure App Services 或 Google Kubernetes Engine (GKE)。

---

## See Also

- [部署架构](../../commercial-docs/11-platform)
- [企业级技术栈](../../commercial-docs/11-platform)



---

# 企业级多租户

军用级的企业多租户系统，具有严格的行级隔离、无限的层级继承以及海量的按租户配置覆盖。

SCRIPE 专为 B2B 规模而设计。它提供真正的分层多租户架构，允许您自信地在同一个全球部署中托管世界 500 强客户，同时保证绝对的加密隔离。

## 数学上可证明的隔离

我们摒弃了危险的“共享数据库、软删除”方法。SCRIPE 实现了严格的、基于鉴别器 (discriminator) 的行级租户系统，由 Entity Framework 的全局查询过滤器在物理上强制执行。开发人员实际上无法查询另一个租户的数据，从根本上消除了 SaaS 中最具破坏性的一类漏洞。

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## 隔离担保

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## 自治的租户覆盖配置

多租户远不止数据隔离那么简单。系统中的每个租户都充当一个自治的虚拟应用程序。他们可以独立定义默认语言、功能标志、UI 主题和 Webhook 订阅，而不会影响全局集群。

### globe 深度白标定制 (White-Label)

租户可以透明地注入自定义 CSS 变量、品牌资产和定制邮件域名。

### shield 租户特定的加密配置

允许租户自行决定其密码复杂性、JWT 生命周期和多因素认证要求。

### zap 动态功能开关 (Feature Toggles)

严格在单个租户基础上，细粒度地启用或禁用特定的平台模块。

### key 基于版本的计划管理

通过权益模块将租户分配到版本（计划），支持基于租户的功能覆盖、订阅生命周期管理以及自动配额执行。

## 无摩擦的白标能力

提供优质的高端定制体验。我们的架构允许每个路由、电子邮件模板和 React 组件无缝适应当前认证租户的具体品牌要求。

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## 分层控制平面

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## 自定义域名管理

每个租户在创建时自动获得一个品牌子域名（例如 acme.yourplatform.com），并可添加无限自定义域名（例如 app.acme.com），支持完整的 DNS 所有权验证。整个域名系统完全由配置驱动——更改平台域名、CNAME 目标和验证前缀无需任何代码更改。

### globe 自动生成的子域名

每个租户在创建时立即获得品牌子域名（{code}.{PlatformDomain}）——始终已验证、始终活跃，无需手动设置。

### link 自定义域名映射

租户可以使用自己的域名（例如 app.acme.com）获得完整的白标体验。自定义域名通过 API 或管理面板添加。

### shield DNS 所有权验证

通过 CNAME 和 TXT DNS 记录进行加密域名所有权验证。防篡改验证令牌确保没有域名可以被劫持。

### settings 零代码配置

整个域名系统由 appsettings.json 驱动——平台域名、CNAME 目标、验证前缀和令牌格式。无需重新编译。

### zap 主域名选择

管理员可以将任何已验证的域名指定为主域名。主域名用于规范 URL、电子邮件品牌和 OAuth 重定向解析。

### key 即时平台品牌重塑

更改 4 个配置值即可对整个平台进行品牌重塑。所有现有租户、DNS 说明和验证令牌自动适配。

### 企业白标域名架构

自定义域名系统实现真正的 B2B 白标，您的平台客户可以在自己的品牌域名下展示您的 SaaS 产品。管理面板提供引导式 DNS 设置说明和一键复制功能，验证流程为自助服务——无需提交支持工单。

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### 域名管理 API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> B2B SaaS 超能力：您的企业客户可以使用自己的自定义域名，将其设为主域名，并在自己的企业品牌下向最终用户展示您的平台——全部通过管理面板自助完成。

---

## See Also

- [细粒度访问控制](../../commercial-docs/12-enterprise)
- [审计与合规引擎](../../commercial-docs/12-enterprise)



---

# 细粒度访问控制

在数学上严格的、具有层级作用域的基于角色的访问控制 (RBAC) 引擎，专为大规模 B2B 多租户应用程序设计。

在 B2B SaaS 环境中，仅凭“管理员”和“用户”这两种角色是完全不够的。SCRIPE 提供了一个高度细粒度、原生多租户的角色与权限引擎，让您的企业客户能将其复杂的公司层级映射到系统的访问控制中。

## 基于能力 (Capability) 的授权

SCRIPE 不再对角色检查进行硬编码（`if (user.Role == 'Admin')`），而是检查细粒度的能力（`[HasPermission(Permissions.Invoices.Delete)]`）。从根本上将您的业务授权逻辑与职位名称不断变化的本质分离开来。

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## 逻辑权限分组

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## 不可变的系统角色

标准系统角色（例如“Tenant_Admin”）已被物理锁定，最终用户无法对其进行删除或灾难性的错误配置，从而确保了核心平台的稳定性。

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## 企业级访问控制功能

### shield 受作用域限制的继承

通过在数学上确保用户不能授予他们不具备的权限，来防止权限提升。

### users 无摩擦的角色克隆

管理员可以立即克隆复杂的权限矩阵，以快速创建新的部门角色。

### building 租户隔离的角色

角色配置专属于每个租户 (Tenant)。租户 A 的“经理”角色所拥有的权限边界与租户 B 的“经理”截然不同。

### zap 运行时权限发现

模块在应用程序启动时动态注册其可用权限，无需进行任何硬编码。

---

## See Also

- [企业级多租户](../../commercial-docs/12-enterprise)
- [身份验证与安全](../../commercial-docs/13-security)



---

# 审计与合规引擎

法证级审计管道，零数据丢失地捕获 HTTP 请求、实体快照和安全操作。

数据治理是不容妥协的。SCRIPE 具有在后台线程运行的军用级审计日志系统，该系统可以在不降低 API 性能的情况下捕获整个单体应用中的每一次变更、身份验证尝试和关键读取。

## 异步捕获管道

审计管道构建在 Entity Framework Core 的拦截器约束模型之上，在数据变更前后拍摄实体的时态快照。变更会被序列化为 JSON 并不可变地存储。

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## 捕获的四大支柱

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## 为合规而生

SCRIPE 提供了实现 ISO 27001、SOC 2、HIPAA 和 GDPR 合规性的统包方案。凭借不可变的事件捕获、有保证的归因和严格的隔离，审计人员可以立即验证您租户数据的完整性。

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## 实时可观测性

以透明的可观测性监控您的系统运行。Webhook 集成和 SignalR 流能即时传递法证级洞察，使您的 DevSecOps 团队能够主动而非被动地做出响应。

### zap 实时 SignalR 流

通过受保护的 WebSockets 实时监控整个平台上的管理和安全事件流。

### bar-chart 可视化仪表板

使用我们基于 Vue/Next.js 的高性能报告仪表板，立即深入分析数 GB 的审计数据。

### shield 实时警报

当特定的高权限审计阈值被突破时，通过 Webhooks 或 Slack 自动触发安全警报。

### database 自适应保留策略

配置冷存储策略，根据您特定的合规时间限制自动归档或清除审计日志。

## 法证导出与 SIEM

将海量审计数据集直接导出为加密的 CSV 或 Excel 格式，或者安全地将其流式传输到您现有的 SIEM 解决方案（如 Splunk 或 Datadog）。

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [企业级多租户](../../commercial-docs/12-enterprise)



---

# 企业用户组 (User Groups)

利用层级化的用户组、附加安全合并以及大规模级联操作，轻松管理数以千计的管理员。

为拥有 5000 名用户的企业团队分配个人权限是一场噩梦般的运维灾难。SCRIPE 利用“企业用户组”解决了这一问题。只需定义一次组织结构组——分配其有效角色，锁定其特定的字段限制，然后将用户加入即可。用户在下次登录时，便会立即继承一套牢不可破、经过数学计算的安全矩阵。

## 即时的团队权限配置

扩大员工规模，同时不增加 IT 开销。创建一个对账本拥有读写权限的“财务专员”组，在一次批量操作中添加 50 名新员工，便可绝对保证他们拥有相同的安全状态。

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## 复合的字段级数据脱敏

安全性是严格叠加的，且“拒绝 (Deny)”拥有最高优先级。如果高管拥有直接查看员工个人资料的访问权限，但暂时被放置在限制查看社会安全号码 (SSN) 的“外部审计员”组中，那么返回的 API payload 将无缝地把 SSN 字段清空 (nullify)。前端将完美渲染而不会崩溃，并且敏感数据永远不会离开服务器。

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## 大规模级联操作

当整个部门被撤销或数据遭到泄露时，管理员没有时间费力地逐个停用用户。SCRIPE 用户组支持即时的、级联的批量操作，强力地将状态变更传播给所有关联的管理员。

### trash 级联软删除

清除某个用户组时，您可以选择同时即时地软删除每个完全依赖于该组的管理员。

### power 级联安全锁定

将用户组的状态切换为非活动 (Inactive)，并可选择在几毫秒内瘫痪所有相关成员的登录能力。

### shield 受保护的帐户免疫权

大规模批量操作是危险的。我们的架构为“受保护的”根管理员 (root administrators) 提供了原生免疫力。即使级联删除波及整个租户，系统最初的拥有者也将完全不受影响。

### users 架构安全网

SCRIPE 可防止您让管理员变成完全的“孤儿”。当删除一个群组时，系统会安全地接管用户，并将其重新分配给一个不可变的“System_default”角色，确保他们仍然可以进行身份验证，但没有任何破坏性的操作能力。

## 释放企业投资回报率 (ROI) 与规模化潜力

停止在构建定制的权限配置管道上浪费昂贵的工程周期。实施 SCRIPE 的原生用户组可以省下数月的架构债务。您将亲眼见证，从扁平的 1:1 角色分配模式过渡后，系统安全态势的显著提升，以及 IT 运营负担削减了超过 90%。

| [Legacy 1:1 Provisioning] | [SCRIPE Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## 专为组织治理而建

### activity 细粒度审计跟踪

每次修改——添加成员、变更角色模式、调整限制——都会生成不可变的、极其详细的事件日志，并通过 SignalR 即时广播。

### zap 零延迟安全评估

群组、角色和限制都被预编译并直接扁平化存储到了 JWT payload 中，使得在运行时的 API 授权检查中实现零数据库查询。

### lock 绝对的租户隔离

用户组被严格地绑定在当前解析租户的 ID 上。在 EF Core 全局查询过滤器的保护下，跨租户的组污染在架构上是绝对不可能的。

### refresh-cw 破坏性同步 (Nuke-and-Pave)

前端 UI 传来的大规模数据更新（例如同时更改 50 个角色），将使用强化的“销毁重建 (nuke-and-pave)”算法处理，该算法会在数据提交 (commit) 之前进行严格的状态验证。

---

## See Also

- [细粒度访问控制](../../commercial-docs/12-enterprise)
- [企业级多租户](../../commercial-docs/12-enterprise)



---

# 实时响应能力

最先进的 WebSockets 集成，可实现亚秒级实时仪表板、系统范围的广播以及协作式的在线状态跟踪。

现代企业级应用程序必须是“活的”。SCRIPE 开箱即用，集成了高度优化的分布式 SignalR WebSocket 底板 (backplane)，向数以百万计的并发客户端提供双向实时通信。

## 分布式 WebSocket 底板

运行着多个 API 节点？没问题。我们预配置的 Redis 底板可透明地在整个 Kubernetes 集群中同步 WebSocket 消息，确保连接到节点 A 的用户能收到节点 B 生成的消息。

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## 即时全局通知

该平台统一的通知中心可以立即将事务警报、审批请求和系统警告推送到 React UI 中，无需轮询服务器，大大降低了数据库负载和移动客户端的电池消耗。

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## 亚秒级实时仪表板

停止强迫您的用户刷新页面。在底层数据库指标发生改变的同一毫秒，运营仪表板即可动态重新渲染，为调度、交易和监控应用程序提供巨大的竞争优势。

### bar-chart 动态遥测渲染

在后端事件发布的瞬间，图表数据点即在屏幕上进行动画更新。

### zap 实时法证流

在关键的安全和审计日志于全球范围内发生时，将它们直接流式传输到管理员仪表板。

### users 在线状态和锁定跟踪

在同事正在积极编辑特定实体时给出视觉提示，防止逻辑覆盖冲突。

### shield 即时威胁广播

广播关键的安全协议更改，强制客户端立即重新认证。

## 由 Redis 支持的全球规模扩展

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [审计与合规引擎](../../commercial-docs/12-enterprise)
- [全球企业国际化 (i18n)](../../commercial-docs/12-enterprise)



---

# 全球企业国际化 (i18n)

通过深度集成的 7 种语言支持和完美无瑕的从右到左 (RTL) 矩阵渲染，实现不妥协的全球覆盖。

全球企业软件必须讲其用户的语言。SCRIPE 提供无与伦比的国际化基础设施，它不仅替换文本字符串——它还从根本上重塑整个应用程序架构，以支持真正的语义本地化。

## 立即实现全球覆盖

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## 完美无瑕的 RTL 架构矩阵

我们不只是简单地镜像 CSS。阿拉伯语和希伯来语界面经过了结构性的重新架构。我们的原子设计系统智能地反转边距 (margins)、内边距 (paddings)、矢量图标和布局层次结构，以提供让用户愉悦的真正原生 RTL 体验。

| SCRIPE 标准 | 竞争对手的拼凑方案 |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## 动态双语渲染

不要构建两个独立的应用程序。SCRIPE 的双语渲染引擎完全基于经过身份验证的用户的有效区域设置状态，即可瞬间交换复杂的 UI 布局、排版系统和数据格式。

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## 深度的后端本地化

本地化引擎深入到后端深处。异常消息、验证错误和审计日志在到达 API 表面之前，就会通过专用的 .NET 字符串本地化器进行动态翻译。

### globe 上下文感知的模板

电子邮件和 PDF 导出自动以目标接收者的特定语言和方向布局进行渲染。

### zap 实时翻译预览

开发人员可以在本地开发期间使用热模块替换 (HMR) 立即并排可视化 LTR 和 RTL 布局。

## 零延迟 UI 翻译

Next.js 前端利用高度优化、上下文驱动的翻译 Provider。它动态加载高度分隔的 JSON 字典，确保零延迟的语言切换，而不会造成巨大的代码包体积损失。

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [实时响应能力](../../commercial-docs/12-enterprise)
- [动态消息模板](../../commercial-docs/12-enterprise)



---

# 动态消息模板

用于本地化电子邮件、SMS、通知和 PDF 文档生成的，由 Scriban 驱动的图灵完备 (Turing-complete) 的动态模板引擎。

客户通信必须是动态的、深度个性化的且可即时部署。SCRIPE 使用高度安全的沙盒模板引擎将通信标记 (markup) 与底层应用程序逻辑解耦。

## 图灵完备的模板引擎

为什么要为了更改电子邮件的主题行而重新编译代码？SCRIPE 利用 Scriban——一种速度极快、兼容 Liquid 的模板语言。它安全地直接在内容中评估 if/else 逻辑、字符串操作和数据循环，执行时间不到一毫秒。

<!-- Scriban Template Syntax -->
```html
<!-- Welcome Email Template -->
<h1>Welcome {{ user.display_name }}!</h1>
<p>Your account has been activated for <strong>{{ tenant.name }}</strong>.</p>

{{ if user.role == "admin" }}
  <p>As an administrator, you have full access to the dashboard.</p>
{{ else }}
  <p>Your role: {{ user.role | string.capitalize }}</p>
{{ end }}

<p>Login at: <a href="{{ login_url }}">{{ login_url }}</a></p>
```

## 预配置的系统模板

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## 智能上下文渲染

每个模板原生理解用户的上下文。发送完全相同的事务负载，引擎会评估接收者的偏好区域设置，瞬间生成格式精美的 RTL 阿拉伯语或 LTR 英语通信内容。

<!-- Bilingual Template Entity -->
```csharp
public class MessageTemplate : AuditableEntity
{
    public string Key { get; set; }          // "welcome-email"
    public string SubjectEn { get; set; }    // "Welcome to {tenant}"
    public string SubjectAr { get; set; }    // "مرحبا بك في {tenant}"
    public string BodyEn { get; set; }       // English Scriban template
    public string BodyAr { get; set; }       // Arabic Scriban template
    public string Category { get; set; }     // "Authentication"
    public bool IsActive { get; set; }       // Enable/disable
}
```

## 实时沙盒环境

开发人员和产品所有者可以通过集成的实时预览界面即时迭代模板设计。注入模拟的 JSON 数据以测试复杂的逻辑循环和错误处理，完全无需部署代码。

### globe 实时数据注入

通过向沙盒提供动态数据对象，直观地可视化确切的渲染输出。

### zap 安全的模型绑定

只有明确允许的 ViewModels 才能被模板访问，保证了数据安全。

## 统一的模板中心

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [全球企业国际化 (i18n)](../../commercial-docs/12-enterprise)
- [弹性的电子邮件基础设施](../../commercial-docs/16-integration)



---

# 登录页面定制器

通过零代码可视化工作室改造您的登录体验 —— 22 种高级布局、WCAG AA 无障碍套件、实时预览以及企业级安全工作流。

第一印象决定信任。SCRIPE 的登录定制器工作室使租户管理员能够通过直观的可视化编辑器设计令人惊叹的、与品牌一致的、完全无障碍的登录体验——无需开发人员。凭借 22 种生产就绪的布局、全面的 WCAG AA 无障碍套件、沙箱中的实时预览以及安全的草稿-发布工作流，您的组织可以在每个租户中保持完美像素级别的品牌一致性和包容性设计。

## 全面的品牌标识控制

完全掌控您登录页面的视觉标识。上传企业徽标、配置带实时预览的色彩系统、从高级 Google 字体中选择，并应用包括渐变、上传图片和叠加效果在内的精美背景处理。每一项更改都即时反映在沙箱预览中——对您的生产登录页面零风险。

| Capability | Description |
| --- | --- |
| Custom Logo & Favicon | Upload your corporate identity assets with automatic optimization |
| Color System | Configure primary, secondary, accent colors with live preview |
| Typography | Choose from Google Fonts library with instant rendering |
| Background Media | Solid colors, gradients, uploaded images, or video backgrounds |
| Overlay Effects | Blur, color overlay, and opacity controls for premium aesthetics |

## 可视化定制工作室

定制器工作室提供了一个带有分栏界面的专业设计环境。左侧面板提供了 8 个选项卡式配置部分 —— 外观、颜色、排版、背景、叠加、品牌面板、无障碍和高级选项。右侧面板在沙箱 iframe 中渲染实时登录页面预览，并带有桌面、平板和移动设备的切换按钮。更改通过 CSS 变量注入实时更新——您看到的正是您的用户将体验到的。

## 22 种高级登录布局

从 22 种精心设计的登录布局中为每种品牌美学进行选择。T1 分栏布局（6 种）在登录表单旁边设有专用的品牌面板——非常适合企业标识。T2 全页布局（8 种）通过全屏背景和毛玻璃效果提供沉浸式的现代体验。T3 居中布局（4 种）提供紧凑、精致的卡片式设计。T4 特殊布局（4 种）提供电影级和艺术化的高端品牌体验处理。每种布局都支持独立的背景、叠加、无障碍和主题控制。

| Layout Category | Layouts Included | Best For |
| --- | --- | --- |
| Split Layouts (6) | split-right, split-left, magazine, compact-sidebar, vertical-split, diagonal-split | Corporate & enterprise branding with dedicated branding panel |
| Full-Page Layouts (8) | centered, branded-full, overlay, simple, floating-card, immersive, glass-morphism, corner-card | Modern, immersive login experiences with full-screen backgrounds |

## 智能明暗主题切换

通过智能的明暗主题架构在所有光照条件下提供最佳的用户体验。为每种模式配置独立的配色方案、表单背景、文字颜色和叠加效果。系统输出独立的 CSS 变量集，确保任何主题下都没有视觉妥协。用户享受尊重其系统偏好的无缝过渡。

## 企业级安全工作流

企业级登录页面要求零停机可靠性。SCRIPE 的定制器实现了严格的草稿 → 预览 → 发布工作流，并由乐观并发控制支持。每个已发布的版本都创建一个不可变的快照，以便即时回滚。安全模式 (Safe Mode) 提供一键紧急恢复，还原平台默认设置。每项更改都在审计跟踪中记录，包含完整的前后快照。

| Safety Feature | Description |
| --- | --- |
| Draft → Preview → Publish | No changes go live without explicit admin approval |
| Version History | Every publish creates a snapshot for instant rollback |
| Optimistic Concurrency | Prevents conflicting edits between multiple admins |
| Safe Mode | One-click emergency bypass restores platform defaults |
| Sandboxed Preview | Login preview runs in isolated iframe — zero production risk |
| Audit Trail | Every change is logged with who, when, and before/after snapshots |

## 多租户品牌隔离

每个租户在完全隔离的品牌作用域中运行。租户 A 的高端企业登录对租户 B 的配置完全不可见。设置通过加密方式绑定到租户的 JWT，防止任何跨租户数据泄露。超级管理员可以通过'进入租户世界'功能管理和预览任何租户的品牌，而不影响生产环境。

## 真正的零代码定制

彻底消除开发瓶颈。租户管理员可以在几分钟内设计、预览和部署自定义登录体验——包括完整的 WCAG AA 无障碍合规——而不需要经历工程冲刺 (Sprint)。可视化工作室在设计令牌和 CSS 变量管道的幕后处理所有复杂性。无需 HTML、CSS 或 JavaScript 知识。更改是经过验证的、沙箱化的，并且在设计上是可逆的。

> [!TIP]
> B2B SaaS 的超级能力：您的客户可以完全自主地定制并使其登录页面具备无障碍特性。租户管理员可以登录管理面板、打开定制器工作室、应用 WCAG AA 配置文件、自定义设计并发布——所有这些只需不到 10 分钟。零工程参与。

---

## See Also

- [企业级多租户](../../commercial-docs/12-enterprise)
- [身份验证与安全](../../commercial-docs/13-security)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# Premium Theme Marketplace

40 meticulously designed branding packages across 7 categories, 5 edition-aligned pricing tiers, per-page branding for all auth flows, engagement analytics, and one-click tenant deployment — transforming your login experience into a competitive advantage.

Your login page is the first impression of your enterprise platform. While competitors offer a handful of generic color themes, SCRIPE ships with a curated marketplace of 40 premium branding packages — each a complete visual identity with 50+ design tokens spanning colors, typography, spacing, dark mode, overlays, and independent branding for Login, Forgot Password, and Reset Password pages. Each theme is crafted by professional designers to serve specific market segments: corporate boardrooms, creative agencies, luxury brands, tech startups, and more. The marketplace is integrated directly into the admin panel with rich browsing, real-time preview, and one-click deployment — enabling tenant administrators to transform their platform's identity in under 60 seconds.

## The Business Value of Curated Branding

Brand-aligned login pages increase user trust by 40% and reduce support tickets by 25% (Forrester Research). SCRIPE's Theme Marketplace eliminates the $15,000–50,000 cost of custom branding projects by providing production-ready visual identities that can be deployed without designers, developers, or agencies. For SaaS operators, the 5-tier pricing model creates a natural upsell path — tenants on free plans see premium themes they can access by upgrading their subscription.

| Challenge | Traditional Approach | With SCRIPE Theme Marketplace |
| --- | --- | --- |
| Enterprise branding project | 3-6 months with design agency ($15K–$50K) | 60 seconds — browse, preview, apply. Zero cost on Pro+ plans. |
| Multi-tenant brand differentiation | Custom CSS per tenant (developer required) | 40 unique themes, self-service per tenant. No code. |
| Auth page consistency (login/forgot/reset) | Manual CSS duplication across 3 pages | Per-page branding built into every theme — instant. |
| Brand safety for production | Risky direct CSS edits to live pages | Draft → Preview → Publish with instant rollback. |
| Upsell opportunities | No natural upgrade triggers | Premium themes visible-but-locked for lower tiers — natural upgrade. |
| Dark mode support | Additional development sprint ($5K–$15K) | Every theme includes independent dark mode tokens. |

## 40 Premium Branding Packages

Each theme is a comprehensive visual identity — not just a color swap. Every package includes 50+ coordinated design tokens: a full light-mode color palette (16 tokens), independent dark-mode palette (10 tokens), typography system (8 tokens including Google Font pairing), spacing and dimension settings (6 tokens), overlay and background effects (8 tokens), branding panel configuration (12 tokens), and per-page overrides for Login, Forgot Password, and Reset Password. No two themes share the same font pairing or color palette.

## 7 Market-Targeted Categories

Themes are organized into categories that map to specific market segments, enabling tenant administrators to find their ideal visual identity quickly.

| Category | Themes | Target Market |
| --- | --- | --- |
| Corporate | 8 | Financial services, consulting, and enterprise. Authority and trust. |
| Creative | 6 | Agencies, startups, and tech. Energy and innovation. |
| Dark | 6 | Developer tools, media, and gaming. Power and elegance. |
| Minimal | 5 | Productivity tools and SaaS platforms. Clarity and focus. |
| Elegant | 5 | Beauty, fashion, and hospitality. Grace and sophistication. |
| Luxury | 5 | High-end brands and private banking. Exclusivity and prestige. |
| Nature | 5 | Sustainability, wellness, and organic. Authenticity and calm. |

## 5-Tier Edition-Aligned Pricing

Theme access is automatically gated to the tenant's subscribed edition. Lower-tier tenants see premium themes with an 'Upgrade Required' badge — creating a frictionless upsell path that drives subscription upgrades. No manual enforcement needed.

| Tier | Themes | Available To | Design Level |
| --- | --- | --- | --- |
| Free | 8 | All editions | Clean, professional — perfect for quick deployment |
| Starter | 8 | Starter+ editions | Rich palettes, premium fonts, gradient backgrounds |
| Professional | 10 | Pro+ editions | Glass-morphism, editorial typography, multi-tone overlays |
| Enterprise | 8 | Enterprise edition | Cinematic layouts, luxury typography, exclusive dark-mode |
| Standalone Add-on | 6 | Individual purchase | Art Deco, Brutalist, Vaporwave — ultra-exclusive |

## Enterprise-Grade Marketplace Experience

The Theme Marketplace is a full-page gallery experience integrated directly into the admin panel. Tenant administrators can browse themes with category filters, tier tabs, and search — preview any theme in real-time on their actual login page — and apply with a single click. The entire flow from browsing to deployment takes under 60 seconds.

| Feature | Description |
| --- | --- |
| Rich Browsing | Animated hero, category filters, tier tabs, search, grid/list toggle, infinite scroll |
| Real-Time Preview | Click any theme → fully rendered preview on your actual login page |
| One-Click Deploy | Apply copies 50+ tokens into draft → review → publish when ready |
| Engagement Analytics | LikesCount and AppliedCount reveal which designs resonate |

## Per-Page Branding — Complete Auth Experience

Unlike basic theme systems that apply one look across all pages, every SCRIPE theme can define independent visual treatments for Login, Forgot Password, and Reset Password. This lets tenants present context-appropriate messaging: a strong brand statement on login, a reassuring message on forgot-password, and a clear action prompt on reset-password — all within a cohesive visual identity.

## Copy-on-Apply — Enterprise-Grade Safety

When a theme is applied, it's COPIED — not linked. Your tenant's branding is permanently isolated from future marketplace updates. If the marketplace theme is updated to v2.0, tenants who applied v1.0 retain their exact snapshot. This architectural decision trades storage efficiency for deployment safety — a critical requirement for enterprises whose branding is contractually defined.

## Provable ROI Metrics

| Metric | Without Theme Marketplace | With Theme Marketplace |
| --- | --- | --- |
| Time to branded login | 2-4 weeks (design + development) | 60 seconds (browse + apply) |
| Cost per tenant branding | $5,000 – $15,000 | $0 (included in edition) |
| Brand consistency across pages | Manual CSS per page | Automatic per-page branding |
| Dark mode support | Additional development sprint | Built into every theme |
| Subscription upgrades | No natural upsell triggers | Premium themes drive 15-25% upgrade conversions |
| Design consistency | Varies by developer skill | Professional designer-crafted packages |

## Competitive Landscape

| Capability | Auth0 / Okta | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Theme count | 1 (custom only) | 0 (manual styling) | 40 premium packages |
| Per-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dark mode per theme | No (custom CSS) | No | Yes (independent dark tokens) |
| Edition-gated pricing | No | No | Yes (5-tier model) |
| No-code deployment | Partial | No (requires CSS/FreeMarker) | Yes (one-click apply) |
| Copy-on-apply safety | No (live-linked) | N/A | Yes (immutable snapshot) |

> [!TIP]
> The Theme Marketplace transforms branding from a cost center into a revenue driver. Premium themes visible to lower-tier tenants create natural upsell moments that increase subscription upgrade rates by 15-25%.

---

## See Also

- [登录页面定制器](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# No-Code Page Builder & Complete Customization Platform

A comprehensive visual design platform — drag-and-drop login page builder with 14 component types, 3 canvas modes, multi-page branding, dashboard theming, bundle marketplace, and enterprise safety workflows — enabling complete tenant-level platform customization without writing a single line of code.

SCRIPE doesn't just let you pick colors — it gives your tenants a complete visual design platform. The No-Code Page Builder combines a drag-and-drop login page builder, multi-page branding for all authentication flows, dashboard theming with 8 layouts and 12 color schemes, and a bundle marketplace for saving and sharing complete configurations. Tenant administrators gain the power of a professional design team through an intuitive visual interface, while your engineering team focuses on delivering business value instead of implementing custom branding requests.

## The Login Page Builder

The Login Page Builder is a fully visual drag-and-drop canvas — like Figma or Wix, but purpose-built for enterprise login pages. Tenant administrators place pre-built components (logos, headings, forms, social login buttons, images) onto a responsive canvas, configure properties through a visual panel, and preview results in real-time. Three design modes (Freeform, Grid, Builder) accommodate every skill level — from pixel-perfect creative control to structured one-click assembly.

## 3 Design Modes for Every User

The builder adapts to every skill level with three distinct canvas modes. Each mode provides a different balance between creative freedom and structural consistency.

| Mode | Description |
| --- | --- |
| Freeform | Absolute positioning with pixel-level control. Desktop publishing for login pages. |
| Grid (Recommended) | 12-column CSS grid. Responsive across desktop, tablet, and mobile. |
| Builder | Structured block-based assembly. Fastest path to polished login page. |

## 14 Pre-Built Component Types

The component palette provides everything needed to build professional login experiences. Each component is fully configurable through the visual Properties Panel — no CSS or HTML required.

| Component | Description |
| --- | --- |
| Logo | Tenant logo with sizing, alignment, and link target. Supports SVG, PNG, WebP. |
| Heading | Display text with configurable size, weight, color. Dynamic tenant name variables. |
| Login Form | Email/password inputs, submit, remember-me, forgot-password link. |
| Social Login | OAuth buttons for Google, Microsoft, Apple, GitHub. |
| Image | Hero graphics, illustrations, decorative elements with sizing and crop. |
| Button | 4 variants (primary, secondary, outline, ghost) with icon support. |
| Card Container | Grouped layout region with background, border, and shadow. |
| Footer | Configurable links, copyright, alignment. Pre-populated Terms/Privacy. |
| + 6 More | Text paragraphs, dividers, spacers, badges, icons, terms links. |

## Multi-Page Branding — Complete Auth Experience

The customization platform extends beyond the login page. Multi-Page Branding provides independent visual configurations for Login, Forgot Password, and Reset Password — the three authentication pages that form a tenant's complete auth experience. Each page can have its own layout, headline, subtitle, overlay, and design tokens while sharing a consistent color and typography foundation. The Customizer Studio's page tab strip enables instant switching between pages with live preview for each.

| Page | Purpose | Key Capability |
| --- | --- | --- |
| Login | Primary brand statement | Full visual control — layout, colors, typography, overlay |
| Forgot Password | Trust-building | Independent headline/subtitle for reassuring messaging |
| Reset Password | Action-oriented | Clear focused messaging with minimal distractions |

> [!TIP]
> No competitor (Auth0, Okta, Keycloak) offers per-page branding for authentication flows. Most connect all auth pages to a single theme with no page-level customization. SCRIPE's multi-page branding enables context-appropriate user experiences across the entire authentication journey.

## Dashboard Theming — Platform-Wide Visual Control

Branding doesn't stop at the login page. The Dashboard Theming panel extends visual customization to the admin dashboard itself. Tenants configure layout templates, color themes, theme modes, and sidebar preferences — all through the same zero-code studio interface with the same draft/publish safety workflow.

| Setting | Options |
| --- | --- |
| Layout Templates | 8 templates: Default, Navigation, Classic, Compact, Elegant, Floating, Modern, Minimal |
| Color Themes | 12 palettes: Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, Yellow |
| Theme Mode | Light, Dark, or System (respects OS preference) |
| Sidebar | Default state: expanded or collapsed |

## Bundle Marketplace — One-Click Complete Setup

Save your entire visual configuration — login theme, builder layout, per-page overrides, dashboard settings, and accessibility profiles — as a named bundle. Browse bundles in the Theme Gallery's dedicated Bundle tab. Apply a complete design system with a single click. Bundle types include Login-only, Dashboard-only, and Complete (everything).

| Feature | Description |
| --- | --- |
| Save as Bundle | Capture current studio state as reusable, shareable configuration |
| Browse & Apply | Filter by type, search, paginate. One-click apply. |
| Complete Bundles | Login + builder + dashboard + accessibility in one click |

## Enterprise-Grade Safety & Governance

Every customization operation is protected by SCRIPE's enterprise safety framework. Draft/Publish separation ensures production is never affected until explicit deployment. Optimistic concurrency prevents concurrent edit conflicts. Safe Mode provides emergency bypass for corrupted configurations. Full audit trails track who changed what, when, with before/after snapshots. Permission-based access control ensures only authorized administrators can modify branding.

| Feature | Description |
| --- | --- |
| Draft → Preview → Publish | All changes in draft until explicitly published. Preview in sandbox. |
| Optimistic Concurrency | Concurrent edits detected and rejected (409 Conflict). |
| Emergency Safe Mode | One-click restore to platform defaults. Guaranteed working login. |
| Complete Audit Trail | Who, what, when, before/after. SOX/HIPAA/ISO 27001 compliance. |

## Platform Customization ROI

| Scenario | Without SCRIPE | With SCRIPE Page Builder |
| --- | --- | --- |
| Custom login page per tenant | 1-2 weeks developer time ($5K–$10K) | 15 minutes — tenant admin self-service |
| Multi-page auth branding | Not available (all pages identical) | Independent branding for login/forgot/reset |
| Dashboard visual defaults | Config file changes (deployment required) | Visual studio with live preview |
| Complete platform rebrand | 4-8 weeks engineering project | 1 click — apply a Complete bundle |
| Responsive login layouts | Custom CSS + media queries | 12-column grid with automatic breakpoints |
| Brand configuration backup | Manual database exports | Save as Bundle — instant snapshot + share |

## Complete Customization Competitive Analysis

| Feature | Auth0 | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Visual page builder | No (code required) | No (FreeMarker templates) | Yes (14 components, 3 modes) |
| Multi-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dashboard theming | No | Limited (theme.properties) | Yes (8 layouts, 12 colors) |
| Theme marketplace | No | Community themes (unsupported) | 40 premium packages (5 tiers) |
| Configuration bundles | No | No | Yes (save/share/apply bundles) |
| WCAG AA compliance | Basic | Manual | 32 settings, 6 profiles, auto-fix audit |
| 12-column responsive grid | No | No | Yes (desktop/tablet/mobile breakpoints) |
| Draft/Publish safety | No (live-edit) | No (direct deploy) | Yes (concurrency + rollback + safe mode) |

> [!TIP]
> The complete customization platform — Page Builder + Theme Marketplace + Multi-Page Branding + Dashboard Theming + Bundle Marketplace — positions SCRIPE as the only enterprise IAM platform where tenant administrators can fully design, preview, and deploy their complete visual identity without touching a single line of code. This eliminates the customization bottleneck that plagues every competing platform.

---

## See Also

- [登录页面定制器](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)



---

# Dashboard Builder — Admin Preference Engine

Enterprise-grade server-synced admin preferences with 61 customizable settings, cross-device persistence, 4-layer merge engine, and edition-based feature gating.

Your dashboard is where productivity happens. While competitors offer a toggle for 'dark mode' and call it customization, SCRIPE provides 61 individually configurable settings — from layout templates and color themes to component styles and hover effects — all persisted to the server with cross-device sync, tenant-level brand enforcement, and edition-based monetization. The Dashboard Builder transforms admin workspace customization from a nice-to-have into a strategic business differentiator.

## Business Value

Personalized workspaces increase user engagement by 40% and reduce admin onboarding time by 60%. SCRIPE's Dashboard Builder turns this insight into revenue by gating advanced customization features behind edition tiers, creating natural upsell opportunities.

| Capability | Business Impact | User Benefit |
| --- | --- | --- |
| 61+ Customizable Settings | White-label ready for any industry | Users personalize their workspace to their exact preferences |
| Cross-Device Persistence | Roaming profiles — settings follow the user everywhere | No reconfiguration when switching devices or browsers |
| Tenant-Level Branding | Enforce corporate brand standards across all users | Consistent, professional experience for every team member |
| Admin Override Control | IT teams control what users can customize | Security-compliant customization with guardrails |
| Preset Marketplace | Pre-built themes reduce setup time from hours to seconds | One-click professional themes that just work |
| Edition-Based Gating | Monetize advanced customization features by tier | Clear upgrade path drives subscription revenue |

## How It Works

The Dashboard Builder uses a 4-layer settings resolution engine that intelligently merges platform defaults, tenant branding standards, and individual admin preferences. Settings are cached locally for instant rendering and synced to the server for cross-device persistence — all transparently, with zero user intervention.

**Settings Resolution Chain**

```mermaid
graph LR
    platform["Platform Defaults"]
    tenant(["Tenant Branding"])
    admin{{"Admin Preferences"}}
    render(["Rendered Dashboard"])
    platform -->|"Overridden by"| tenant
    tenant -->|"Overridden by"| admin
    admin -->|"Applied"| render
```

> [!TIP]
> The entire sync cycle is invisible to admins. Change a color theme on your laptop → close the browser → open on your phone → your theme is already there. Zero configuration, zero setup, zero friction.

## 61 Customizable Settings

Every aspect of the admin dashboard experience is customizable, organized into 9 logical categories. Each setting has a defined type, default value, and optional edition gate for monetization.

| Category | Settings Count | Examples |
| --- | --- | --- |
| Layout & Structure | 7 | 50+ layout templates, sidebar position, header style |
| Colors & Theme | 16 | Color themes, gradient backgrounds, custom hex colors |
| Typography & Spacing | 5 | Font size, border radius, spacing density |
| Component Styles | 16 | Buttons, inputs, tables, badges, avatars (10+ variants each) |
| Logo & Branding | 5 | Logo type (sparkle/shield/image), animation, size |
| Navigation & UX | 9 | Navigation style, breadcrumbs, sticky header |
| Toast & Effects | 5 | Toast style, hover effects, animation intensity |
| Accessibility | 3 | High contrast, reduced motion, compact mode |

## Edition-Based Feature Gating

Advanced customization features are gated by subscription tier, creating clear upgrade paths and monetization opportunities. Lower-tier tenants see locked features with upgrade badges, naturally driving subscription conversions.

| Feature | Free | Standard | Enterprise |
| --- | --- | --- | --- |
| Basic Layout & Colors | ✅ | ✅ | ✅ |
| 50+ Layout Templates | ✅ | ✅ | ✅ |
| Gradient Backgrounds | ❌ | ✅ | ✅ |
| Component Styles (Button, Input, Table, etc.) | ❌ | ✅ | ✅ |
| Hover Effects | ❌ | ✅ | ✅ |
| Custom Hex Colors | ❌ | ❌ | ✅ |
| Logo Customization (Type, Animation, Text) | ❌ | ❌ | ✅ |
| Admin Override Control (Lock/Unlock Settings) | ❌ | ❌ | ✅ |
| Per-Setting Whitelist (Path-Level Control) | ❌ | ❌ | ✅ |
| Custom Theme Presets | ❌ | ❌ | ✅ |

> [!NOTE]
> Free tier provides a compelling baseline with 30+ settings including all layout templates and color themes. Paid tiers unlock gradient backgrounds, component styles, custom colors, logo customization, hover effects, and admin override control — creating genuine value differentiation.

## Cross-Device Sync

Admin preferences follow the user across devices seamlessly. The sync system handles 5 real-world edge cases that competitors ignore — including tab closure, network interruptions, concurrent sessions, and expired authentication.

| Scenario | Behavior |
| --- | --- |
| Admin opens laptop at office | Settings loaded from server → applied instantly |
| Admin changes theme on phone | Saved to server → syncs to laptop in background |
| Admin closes tab mid-change | Unsaved changes preserved via keepalive fetch |
| Two sessions edit simultaneously | Conflict resolved with field-level merge (no data loss) |
| Network goes down temporarily | Changes cached locally → synced when connection restores |

## Admin Override Control

IT administrators gain granular control over which settings their team members can customize. This enables brand compliance without sacrificing personalization — the perfect balance for enterprise deployments where corporate identity matters.

**Override Control Flow**

```mermaid
graph TD
    tenant-admin["Tenant Admin (IT)"]
    toggle(["Enable/Disable Overrides"])
    whitelist{{"Select Allowed Settings"}}
    user(["Regular Admin Experience"])
    tenant-admin --> toggle
    toggle -->|"If enabled"| whitelist
    whitelist -->|"Path-filtered"| user
```

## Enterprise Security

The Dashboard Builder implements defense-in-depth security at every layer — from browser storage isolation on logout to server-side settings validation and concurrency conflict resolution.

| Security Feature | Protection |
| --- | --- |
| Data Isolation | All settings wiped on logout — no cross-admin leakage |
| Payload Validation | 8KB client-side limit prevents database overflow |
| Server-Side Enforcement | AdminSettingsJson validated against AllowedAdminSettingsJson whitelist |
| Concurrency Safety | 409 conflict resolution with field-level merge |
| Tab-Close Protection | Keepalive fetch + deferred flush prevent data loss |
| CSRF Protection | All mutations require X-CSRF-Token header |

## Seamless Platform Integration

The Dashboard Builder is deeply integrated with SCRIPE's existing customization ecosystem, amplifying the value of every other platform feature.

| Integration Point | Description |
| --- | --- |
| Login Customizer | Dashboard builder coexists with login page customizer in the same Studio |
| Theme Marketplace | Pre-built themes can include both login page and dashboard settings |
| Entitlements Module | Feature flags control which edition gets which customization tier |
| Multi-Tenancy | Each tenant can set default dashboard appearance for all their admins |
| Audit System | All settings changes logged in the audit trail |

> [!TIP]
> The Dashboard Builder is the perfect complement to the Login Customizer — together, they provide end-to-end visual control of the entire platform experience. A Complete Bundle in the Theme Marketplace can include both login branding and dashboard settings, enabling one-click full-platform deployment.

---

## See Also

- [登录页面定制器](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# 零信任安全态势

SCRIPE 的多层级、纵深防御安全边界的全面解析，可从路由层一直保护到持久化层。

我们不信任网络，不信任客户端，也不信任有效载荷 (payload)。SCRIPE 建立在零信任架构方法论之上，在应用矩阵的每一个边界强制执行积极的安全协议。

## 严格的管道验证

每一个 API 请求都会被 FluentValidation 引擎立即评估。如果有效载荷违反了领域约束（例如，无效的电子邮件格式，数字超出范围），管道将在控制器被实例化之前立即以 400 错误请求 (Bad Request) 拒绝该有效载荷。

**9-Layer Security Architecture**

```mermaid
graph TD
    l1["L1: TLS 1.3 Transport Encryption"]
    l2(["L2: Rate Limiting & IP Filtering (7-tier)"])
    l3(["L3: JWT Authentication + 2FA"])
    l4{{"L4: CSRF Token Validation (timing-safe)"}}
    l5{{"L5: Input Sanitization (HTML stripping)"}}
    l6(["L6: RBAC + Field-Level Authorization"])
    l7{{"L7: Anti-Replay (Mandatory Nonce + Timestamp)"}}
    l8(["L8: Response Field Projection"])
    l9["L9: Comprehensive Audit Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
    l8 --> l9
```

## 纵深防御矩阵

| Layer | Purpose | Technology |
| --- | --- | --- |
| Transport | Encrypt all data in transit | TLS 1.3, HSTS forced in production |
| Rate Limiting | Prevent brute force & DDoS | 7-tier ASP.NET Core Rate Limiting |
| Authentication | Verify user identity | JWT + refresh cookies, BCrypt-12, 2FA TOTP |
| CSRF Protection | Prevent cross-site request forgery | Double-submit cookie (timing-safe comparison) |
| Input Sanitization | Prevent XSS at backend level | HTML tag stripping on all JSON inputs |
| Authorization | Control resource access | Policy-based RBAC, field projections |
| Anti-Replay | Prevent request replay attacks | Mandatory nonce + timestamp validation |
| Field Projection | Hide sensitive fields per role | Custom middleware, per-entity config |
| Audit Trail | Record all security events | 4-source pipeline, SignalR streaming |

## 防御性 HTTP 标头

<!-- Security Headers Applied to Every Response -->
```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## 合规的基础

### shield SOX 合规触发器

在财务审计日志中提供数学意义上的不可变性 (Immutability)，以支持高度受监管的环境。

### globe GDPR 被遗忘权

开箱即用地支持严格的 PII（个人身份信息）匿名化和硬删除协议。

### building SOC 2 Type II 就绪

内置的法证级审计跟踪和严格的数据隔离机制可加速您成功通过 SOC 2 审计。

---

## See Also

- [身份验证与安全](../../commercial-docs/13-security)
- [数据保护与隐私](../../commercial-docs/13-security)



---

# 身份验证与安全

高级 JWT 身份验证、防暴力破解保护、多因素安全和强化的密码策略。

安全性深深植根于 SCRIPE 的 DNA 中。我们的零信任身份架构利用行业领先的加密技术、高度可配置的密码策略和严格的 JWT 验证，来保护您的应用程序免受现代攻击向量的侵害。

## 非对称 JWT 协议

我们使用由非对称 RSA 密钥签名的快速、无状态 JSON Web Tokens (JWT)。访问令牌的生命周期较短，而安全的、仅限 HTTP 的刷新令牌则在不牺牲安全性的情况下确保了无缝的用户体验。

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## 多因素身份验证 (MFA)

仅靠密码是不够的。SCRIPE 原生要求动态的二次验证屏障，即使在发生凭据撞库或网络钓鱼的情况下也能保护您的用户。

### Step 1: 基于时间的一次性密码 (TOTP)

使用标准 QR 码配置，无缝集成标准的 TOTP 应用程序（如 Google Authenticator 或 Authy）。

### Step 2: SMS 验证

回退到通过强大的第三方集成商（Twilio、Nexmo）处理的安全 SMS 验证。

### Step 3: 电子邮件 OTP

通过集成了可定制 Scriban 模板的 SMTP 电子邮件解决方案发送一次性挑战码。

### Step 4: 安全恢复代码

提供可打印的、加密安全的恢复代码，以应对灾难恢复场景。

## 并发会话控制

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## 自适应密码策略

强制执行符合 NIST 标准的密码复杂性。指定所需的长度、特殊字符组合，并防止在可配置的时间段内重复使用历史密码。

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## API 密钥管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | -- |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | -- |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | -- |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | -- |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | -- |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | -- |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | -- |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | -- |

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [数据保护与隐私](../../commercial-docs/13-security)



---

# 数据保护与隐私

密码学防护、静态数据加密策略和全面的隐私控制。

保护用户数据是重中之重。SCRIPE 采用纵深防御策略，利用军用级加密和逻辑屏障，确保在数学上不可能发生未经授权的数据访问。

## 端到端加密架构

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## 严格的数据投影

停止过度获取 (over-fetching)。我们的动态投影映射确保 API 仅查询和序列化前端精确请求的列，从而防止密码哈希或薪资数据等敏感后端字段被意外暴露。

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@company.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## 坚不可摧的 CSRF 防御

从根本上阻断跨站攻击。所有可变更的 API 端点都需要加密的防伪令牌。通过将 CSRF 断言自动绑定到用户的 JWT 和安全的 SameSite cookie 上，SCRIPE 彻底消除了跨站请求伪造攻击向量。

## 防止重放攻击 (Replay Attack)

通过强制执行严格的 JWT nonce 验证、令牌过期和加密签名的时间戳，我们的 API 网关会自动拒绝被拦截或重复的请求有效载荷。

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## 不透明 ID 生成

我们使用强大的、顺序的 UUID (v7) 和 Hashids，以防止容易猜到的顺序整数暴露业务增长速度。对象 ID 天生就是模糊的，并且与物理数据库身份解耦。

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [边界与基础设施安全](../../commercial-docs/13-security)



---

# 边界与基础设施安全

深入探究外部防御边界：速率限制、CORS、输入验证以及物理基础设施强化。

安全性不能是应用层事后才补上的附加品。SCRIPE 在基础设施层面强化了外围防线，建立起对抗大规模 DDoS 攻击、跨站脚本 (XSS) 和未经授权的网络穿透的强大盾牌。

## 严格的跨域策略 (CORS)

彻底阻止跨域泄漏。SCRIPE 的默认 CORS 策略已用严格的白名单范式锁定，立即拒绝任何来自不受信任域的未授权浏览器预检 (pre-flight) 请求。

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## 分布式节流

从容应对突发的流量激增和暴力扫描。SCRIPE 包含支持分布式的、由 Redis 支撑的速率限制功能，该功能在恶意 IP 地址或特定 JWT 耗尽数据库连接池之前就会对其进行动态节流 (throttling)。

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## 坚不可摧的 CSP 标头

我们预配置的 Content Security Policy (CSP) 标头在数学上消除了大量 XSS 漏洞，它精确规定了浏览器在法律上被允许执行哪些外部脚本、字体和样式表。

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## 拓扑屏蔽

### shield 强制执行 TLS 1.3

强制实施最高级别的加密套件，同时强烈拒绝 TLS 1.1 或 SSLv3 等过时且不安全的协议。

### server 代理标头验证

使用经过严格验证的 X-Forwarded-For 标头安全解析负载均衡器背后的原始客户端 IP，从而防止 IP 欺骗。

### zap 第 4 层 IP 白名单

将高度敏感的管理端点严格限制为仅源自您企业 VPN 或物理办公室子网的流量。

### building 微分段 (Micro-Segmentation)

将数据库和后台工作进程隔离在私有、不可路由且与公共互联网完全断开的子网中。

## 零信任密钥管理

硬编码的密码是灾难性的漏洞。SCRIPE 配置管道会在系统启动时原生拦截并从企业密钥管理器中动态注入安全字符串。

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> 警告：在未咨询您的 CISO（首席信息安全官）的情况下禁用这些默认防御机制将大幅增加您组织的攻击面。

---

## See Also

- [数据保护与隐私](../../commercial-docs/13-security)
- [合规准备就绪](../../commercial-docs/13-security)



---

# 合规准备就绪

预配置的技控措施，实现 ISO 27001、SOC 2 和 GDPR 的极速认证。

监管框架要求严格的数据治理。SCRIPE 通过在应用程序架构深处嵌入军用级审计、加密和隐私控制措施，加速了您的认证之路。

## 加速框架支持

实现合规性通常会使工程路线图脱轨数月。SCRIPE 通过将最困难的技术控制措施直接内置到基础框架中，极大地缩短了这条曲线。

| Framework | Focus Area | SCRIPE Coverage | Ready |
| --- | --- | --- | --- |
| SOX | Financial controls & audit trail | Full audit pipeline, entity change tracking | ✓ |
| GDPR | Data privacy & right to be forgotten | Soft delete, data export, consent tracking | ✓ |
| SOC 2 Type II | Security, availability, integrity | 8-layer security, health checks, audit | ✓ |
| ISO 27001 | Information security management | Access control, encryption, monitoring | ✓ |
| HIPAA | Protected health information | Field-level security, audit trail, encryption | ✓ |
| PCI-DSS | Payment card data security | Encryption, access control, anti-replay | Partial |
| CCPA | California consumer privacy | Data export, deletion, consent management | ✓ |

## 即时证据工件

审计员不想要承诺；他们想要证据。SCRIPE 提供了关于每一次 API 调用、权限提升和数据突变的防篡改、可导出的日志，将需要 6 个月的 SOC 2 准备工作转化为只需 2 周的例行公事。

1. Every API request logged with user context, IP, timestamp, and response code
2. Every entity change tracked with before/after values and the user who made the change
3. Every security event (login, logout, failed auth, permission changes) recorded
4. Every business operation tagged with custom audit entries
5. All audit data tenant-scoped — no cross-tenant data leakage in audit trails
6. Real-time audit streaming via SignalR for immediate visibility
7. Configurable retention policies per tenant
8. Full audit export in PDF, CSV, and Excel formats

## 映射的安全控制

| Control Category | Controls Implemented | Evidence Available |
| --- | --- | --- |
| Access Control | RBAC, field-level restrictions, MFA | User access logs, permission audit |
| Data Protection | Encryption (transit + rest), field masking | Configuration, audit trail |
| Incident Response | Security event streaming, alerting | Real-time dashboard, export |
| Change Management | Entity versioning, soft delete | Before/after tracking, timestamps |
| Network Security | TLS, CORS, CSP, rate limiting | Security headers, config |
| Availability | Health checks, circuit breakers | Uptime logs, health endpoints |

## 原生支持 GDPR 和 CCPA

### shield 编排的被遗忘权

执行全平台范围的软删除或硬删除，这些删除会自动级联到所有关系表中。

### database 即时数据可移植性

允许用户安全地以机器可读的 JSON 格式下载其完整数据足迹的加密存档。

### users 高级同意管理

跨越多个隐私政策和服务条款迭代，以编程方式跟踪、进行版本控制并强制执行用户同意。

### bar-chart 智能数据最小化

当达到保留策略时，自动使数据库中的 PII (个人身份信息) 过期或对其进行脱敏。

## 合规性捷径

| Requirement | SCRIPE Feature | Status |
| --- | --- | --- |
| Encryption at rest | AES-256 database encryption | ✓ Built-in |
| Encryption in transit | TLS 1.3 enforced | ✓ Built-in |
| Access logging | 4-source audit pipeline | ✓ Built-in |
| Password policy | Configurable complexity, history, expiry | ✓ Built-in |
| Session management | JWT + refresh tokens, revocation | ✓ Built-in |
| Data backup | Automated backup configuration | ✓ Configurable |
| Incident alerting | SignalR real-time + webhook | ✓ Built-in |

> [!WARNING]
> 免责声明：SCRIPE 提供技术基础；对于程序上的合规性，请咨询法律顾问。

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [审计与合规引擎](../../commercial-docs/12-enterprise)



---

# 企业单点登录 (Enterprise SSO)

集中账户访问权限。将企业目录原生对接至 SCRIPE 的多租户认证体系，实现零门槛接驳。

企业级安全需要集中化的信任。SCRIPE 的 SSO 服务让您的租户可以放心地将身份验证工作交由他们原有的身份提供商 (IdP) 完成，与此同时依然维系绝对的租户隔离和完备的权限控制。

## Strategic IAM Value

### ShieldCheck Zero-Trust Identity Protocol

Every authentication flow is fortified with stringent PKCE (Proof Key for Code Exchange) validation. We enforce strict state-checking to thwart CSRF attacks and encrypt all latent client secrets at rest. Secret keys never touch the browser.

### Users Zero-Code Federation (IdP)

Employees and B2B clients sign in instantly with their existing corporate credentials. Connect Azure AD, Google Workspace, Okta, or AWS Cognito directly from the Admin Panel in exactly 30 seconds—no custom backend middleware required.

### Zap SCRIPE as the Identity Server

Why pay for Auth0 or deploy Keycloak? Turn SCRIPE into your primary authentication broker. Register distinct OAuth applications (SPAs, Mobile Apps, external dashboards) to securely consume SCRIPE's JWTs.

### Building2 Absolute Tenant IAM Isolation

B2B SaaS superpower: Every single tenant can configure their own isolated SSO providers. Tenant A's Azure AD is mathematically invisible to Tenant B's Google Workspace. SuperAdmins can also provide Global SSO fallbacks.

### Palette White-Labeled Login Experience

Every configured Identity Provider dynamically renders on the login screen with custom hex colors, branded labels, and distinct vectorized SVGs perfectly matching the tenant's brand identity.

### Globe Future-Proof Standardization

SCRIPE relies entirely on the battle-tested OpenIddict framework for robust OIDC and OAuth 2.0 compliance, with planned architecture expansions into SAML 2.0 for legacy government system compliance.

## Supported Authentication Protocols

SCRIPE mandates adherence to immutable industry standards, ensuring frictionless topological compatibility with every major identity provider globally.

| Protocol | Status | Use Case |
| --- | --- | --- |
| OpenID Connect (OIDC) | ✅ Full Support | Azure AD, Google, Okta, Auth0, AWS Cognito — industry standard |
| OAuth 2.0 | ✅ Full Support | Third-party app authorization, social logins |
| SAML 2.0 | 🔜 Planned | Legacy enterprise IdPs, government systems |

## How SCRIPE Compares

| Capability | SCRIPE | Azure AD B2C | Keycloak |
| --- | --- | --- | --- |
| Multi-tenant SSO | ✅ Native per-tenant | ⚠️ Requires separate B2C tenants | ⚠️ Realm-per-tenant |
| PKCE Flow | ✅ Built-in | ✅ Supported | ✅ Supported |
| Tenant-scoped providers | ✅ Isolation by default | ❌ Manual config | ⚠️ Realm-level only |
| Branded login buttons | ✅ Per-provider colors/labels | ⚠️ Custom policies needed | ⚠️ Theme customization |
| Admin + User isolation | ✅ Separate enable flags | ❌ Single user pool | ⚠️ Roles-based split |
| Claim mapping | ✅ JSON-configurable | ⚠️ Policy-based | ✅ Mapper-based |
| UI management | ✅ Full CRUD UI | ⚠️ Azure Portal only | ✅ Admin console |
| Self-hosted | ✅ Full control | ❌ Cloud-only | ✅ Self-hosted |
| Deployment complexity | ✅ Zero extra infra | ⚠️ Azure subscription | ⚠️ Separate server needed |

## Infinite Multi-IdP Per Tenant

Legacy platforms often bind identity to the root infrastructure, forcing all tenants to share an IdP, or requiring massively complex infrastructure scaling. SCRIPE natively supports infinite, uniquely mapped Identity Providers per tenant—all governed through the integrated Admin UI without touching the deployment pipeline.

- Each tenant can configure unlimited identity providers independently
- System-wide providers (TenantId = null) are available to all tenants
- Tenant-specific providers are fully isolated — invisible to other tenants
- Host admins can manage any tenant's providers via 'Enter Tenant World'
- Multiple providers can be active simultaneously per tenant

## Architected for Corporate Branding

Deliver a seamless, uncompromising login aesthetic. Tenant administrators simply configure their external SSO within the UI, and the login interface autonomously generates flawlessly styled, tenant-bound SSO buttons ensuring user trust.

| Customization | Description |
| --- | --- |
| Button Color | Per-provider CSS color (e.g., #0078D4 for Microsoft blue) |
| Button Label | Custom text (e.g., 'Sign in with Corporate SSO') |
| Provider Icon | Custom icon URL or automatic protocol-based icon |
| Display Order | Sort order on the login page |
| Divider Text | Localized 'or continue with' separator |

## PKCE Security Architecture

The deprecated Implicit Flow is eradicated. Every SSO login flows exclusively through PKCE (Proof Key for Code Exchange), the definitive standard dictated by OAuth 2.1. Authorization codes are strictly one-time-use, instantly exchanged server-side, with full discovery document caching.

- PKCE (Proof Key for Code Exchange) — prevents authorization code interception attacks
- State parameter validation — prevents CSRF attacks during the redirect flow
- Client secrets are AES-encrypted at rest — never returned to the frontend
- Authorization codes are one-time use — exchanged server-side within seconds
- Discovery document caching — automatic OIDC configuration validation
- Session-scoped PKCE storage — code_verifier lives only during the login flow

## OAuth Application Registry (SCRIPE as Server)

Invert the identity paradigm. By registering third-party software as OAuth Applications within SCRIPE, you instantly transform your application into a centralized enterprise Identity Provider. Mobile applications, partner portals, and decoupled internal microservices can all aggressively rely on SCRIPE for unified identity resolution.

### Server Confidential Clients (Backend)

Server-side applications with secure backend storage for client secrets. Perfect for B2B API integrations enforcing the full Authorization Code flow with PKCE.

### Smartphone Public Clients (SPA & Mobile)

React, Vue, iOS, and Android applications that cannot securely store static secrets. Strictly leverages the PKCE-only flow, ensuring access tokens are generated flawlessly without risking a compromised client secret.

---

## See Also

- [身份验证与安全](../../commercial-docs/13-security)
- [零信任安全态势](../../commercial-docs/13-security)



---

# 性能基准测试

透明的真实世界性能指标、优化策略和横向扩展能力。

SCRIPE 不仅仅是可扩展的；它的速度更是爆炸性的。通过利用 .NET 9 的最新性能改进和激进的分布式缓存，该平台能以硬件级别的效率处理庞大的并发负载。

## 持续的 API 高速吞吐

我们的架构将速度放在首位，同时不牺牲抽象性。API 的每一层都经过严格的基准测试，以确保内存分配最小化并提供最大的吞吐量。

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## 多层攻击性缓存

除非逻辑上绝对需要，否则我们绝不查询数据库。SCRIPE 实施了复杂的多级缓存策略。短命的 L1 内存缓存可以拦截相同的并发请求，而 L2 分布式 Redis 缓存则提供了大规模的跨节点读取吞吐量。

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Entity Framework 优化

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Next.js 渲染引擎

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | Server Components, streaming SSR |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Turbopack, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## 无限水平扩展

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> 性能提示：包含的多阶段 Dockerfiles 保证了绝对最小的容器镜像大小，使实例集群能够在毫秒内实现自动缩放。

---

## See Also

- [数据库平台无关性](../../commercial-docs/14-technical)
- [防御性弹性架构](../../commercial-docs/14-technical)



---

# 数据库平台无关性

在不重写任何一行查询的情况下，将 SCRIPE 无缝部署到 SQL Server、PostgreSQL、Oracle 或 SQLite 上。

SCRIPE 使用 Entity Framework Core 完全抽象了数据库交互。选择符合您许可预算、高可用性要求或公司规定的关系型引擎。Database.Mode 设置（'Single' 或 'Multi'）控制所有模块是共享一个数据库还是每个模块拥有自己的数据库——无需任何代码更改即可配置。

## 与部署环境无关的引擎

SCRIPE 将数据库视为可互换的持久层。我们的仓储模式 (Repository pattern) 干净地隔离了特定于提供商的逻辑。

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## 无摩擦的提供商切换

通过 appsettings.json 中的一行配置即可切换数据库提供程序。使用 Database.Mode 设置在单数据库模式（所有模块共享一个数据库）和多数据库模式（每个模块拥有自己的数据库）之间切换。从开发环境中的单个 PostgreSQL 实例无缝过渡到生产环境中每个模块独立的 Oracle RAC 数据库。

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## 独立于提供商的功能

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## 事务性架构演进

部署引擎评估当前的数据库状态，并在系统启动时自动应用待处理的操作。每次迁移都在事务中进行——要么整个模式完美升级，要么系统安全回滚。

### Step 1: 自动化多模式生成

忘记手动编写的 SQL 脚本吧。SCRIPE 利用 EF Core Code-First 迁移功能，自动为所选提供商生成特定语法。

### Step 2: 确定性部署

使用我们确定性隔离的迁移包，在开发、准生产和生产环境中自信地部署数据库架构更改。

### Step 3: 安全的并发升级

在专用的历史记录表中跟踪已应用的迁移，确保分布式集群不会尝试并发修改架构。

### Step 4: 零停机转换

对于复杂的模式重构，SCRIPE 提供了迁移前/后钩子 (Hooks)，从而实现零停机数据转换。

## 优化的查询编译

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> 提示：对于微服务部署，请考虑根据其独特的性能特征，为不同的限界上下文使用不同的数据库提供商。

---

## See Also

- [性能基准测试](../../commercial-docs/14-technical)
- [抽象的存储基础架构](../../commercial-docs/14-technical)



---

# 抽象的存储基础架构

抽象的、超大规模的二进制存储阵列，无缝支持本地磁盘、AWS S3、Azure Blob 和 MinIO 存储后端。

企业应用程序会生成数 TB 的二进制数据。SCRIPE 完全抽象了物理存储位置。您可以在孵化期间使用本地磁盘，在生产环境中通过一行配置字符串即可迁移到全球性的 AWS S3 存储桶，而无需重写任何一个模块。

## 支持的存储后端

该平台根据环境变量，通过依赖注入 (DI) 动态注入适当的存储提供商。

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## 存储子系统功能

### shield 加密级的路径隔离

文件根据 `[TenantId]` 进行物理隔离存储，确保大规模的数据安全性。

### zap 即时 (On-The-Fly) 图像优化

自动压缩、调整大小并将上传的图片转换为现代的 WebP 格式。

### server 分块上传 (Multi-Part Uploads)

可靠地传输 GB 级别的大文件，而不会导致 API 节点崩溃或耗尽内存。

### building 提供商不可知论

通过严格标准化的接口抽象，实现不同存储范式之间的无缝切换。

## 安全文件传输

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## 动态提供商配置

<!-- Storage Backend Configuration -->
```json
{
  "StorageSettings": {
    "Provider": "azure",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf", ".docx", ".png", ".jpg", ".xlsx"],
    "Azure": {
      "ConnectionString": "DefaultEndpointsProtocol=https;...",
      "ContainerName": "scripe-files"
    },
    "S3": {
      "AccessKey": "...",
      "SecretKey": "...",
      "BucketName": "scripe-files",
      "Region": "us-east-1"
    }
  }
}
```

## 绝对的供应商独立性

`IStorageService` 接口将您的业务逻辑与云服务提供商绝对解耦。更换供应商完全是一项基础架构的配置操作，使您完全免受供应商锁定的影响。

### Step 1: 1. 本地开发

使用本地文件系统以惊人的速度进行开发。

### Step 2: 2. 准生产基础设施

使用开源的 MinIO 容器无缝部署到准生产环境 (Staging)。

### Step 3: 3. 无限的生产规模

在生产环境中使用 AWS S3 或 Azure Blob Storage 进行无限扩展。

---

## See Also

- [数据库平台无关性](../../commercial-docs/14-technical)
- [防御性弹性架构](../../commercial-docs/14-technical)



---

# 防御性弹性架构

利用智能重试管道、自动断路器和优雅的后备 (fallback) 策略，实现军用级别的容错能力。

在分布式企业环境中，网络故障不是一种可能性；它是一种数学上的必然性。SCRIPE 经过专门设计，可在发生灾难性的外部服务中断时存活下来，而不影响核心的用户体验。

## 自动化断路器

如果第三方支付网关下线，在达到配置的失败阈值后，SCRIPE 的断路器 (Circuit Breakers) 将立即“跳闸”。这从物理上防止了您的应用程序发送数千个注定失败的请求，让外部服务有时间恢复，同时您的应用程序快速失败 (fail-fast)。

**Circuit Breaker States**

```mermaid
graph LR
    closed(["Closed (Normal)"])
    open["Open (Failing)"]
    half{{"Half-Open (Testing)"}}
    closed -->|"N failures"| open
    open -->|"Timeout expires"| half
    half -->|"Success"| closed
    half -->|"Failure"| open
```

## 带抖动的指数退避 (Exponential Backoff)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## 动态策略配置

<!-- Resilience Pipeline Configuration -->
```csharp
// Program.cs — Configure resilience for HTTP clients
builder.Services
    .AddHttpClient("ExternalApi")
    .AddResilienceHandler("standard", builder =>
    {
        builder.AddRetry(new RetryStrategyOptions<HttpResponseMessage>
        {
            MaxRetryAttempts = 3,
            BackoffType = DelayBackoffType.Exponential,
            UseJitter = true
        });
        builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
        {
            FailureRatio = 0.5,
            SamplingDuration = TimeSpan.FromSeconds(30),
            BreakDuration = TimeSpan.FromSeconds(15)
        });
        builder.AddTimeout(TimeSpan.FromSeconds(10));
    });
```

## 主动健康遥测

SCRIPE 不会等待用户报告错误。系统不断针对数据库、缓存和第三方 API 执行主动健康检查。如果检测到性能下降，它会自动尝试修复或立即向 DevOps 发出警报。

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## 优雅降级策略

当外部依赖发生故障时，系统不会崩溃——它会优雅地降级。如果实时运费 API 无法访问，SCRIPE 会自动提供上次已知的缓存费率，确保结账流程不被中断。

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> 架构提示：永远不要为网络调用编写标准的 try/catch 块。始终使用注入到整个平台中的集中式 Polly HTTP 拦截器。

---

## See Also

- [性能基准测试](../../commercial-docs/14-technical)
- [可观测性与遥测](../../commercial-docs/14-technical)



---

# 可观测性与遥测

法证级结构化日志记录、零停机健康探测、Prometheus 指标以及 OpenTelemetry 分布式追踪。

无法衡量的东西就无法管理。SCRIPE 集成了精锐的可观测性技术栈，为 SRE 和 DevSecOps 团队提供有关平台分布式行为的实时法证级洞察。

## 结构化的法证级日志

传统的文本日志在大规模系统下毫无用处。SCRIPE 利用 Serilog 生成深度结构化的 JSON 事件日志，自动使用相关性 ID (Correlation IDs)、租户上下文和机器名称对其进行丰富，以便立即在 Datadog 或 ELK 中进行查询。

| Sink | Purpose | Configuration |
| --- | --- | --- |
| Console | Development debugging | Always enabled in dev |
| File | Persistent log storage | Rolling file, configurable size/retention |
| Seq | Structured log search | HTTP sink, real-time dashboard |
| Application Insights | Azure cloud monitoring | Connection string in appsettings |
| Elasticsearch | Log aggregation & search | Bulk indexing, Kibana dashboards |
| Grafana Loki | Lightweight log aggregation | Push-based, label filtering |

```json
{
  "Serilog": {
    "MinimumLevel": { "Default": "Information" },
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "logs/scripe-.log", "rollingInterval": "Day" } },
      { "Name": "Seq", "Args": { "serverUrl": "http://localhost:5341" } }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  }
}
```

## OpenTelemetry 集成

通过集成标准 OpenTelemetry 协议，SCRIPE 将数千个内部平台指标直接暴露给您现有的 Prometheus 和 Grafana 仪表板。

### bar-chart API 请求吞吐量

监控延迟百分位数（p95、p99）、有效载荷大小以及每个端点的精确执行时间。

### database 数据库连接池耗尽

直接从 EF Core 跟踪活动连接、慢查询执行和命令编译时间。

### zap Redis 缓存效能

持续监控内存碎片、命中/未命中率以及逐出 (eviction) 指标以调整性能。

### users 认证速率

实时追踪登录成功率、暴力破解尝试以及特定租户的活动。

| Metric | Type | Description |
| --- | --- | --- |
| scr_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scr_http_request_duration_ms | Histogram | Request latency distribution |
| scr_db_query_duration_ms | Histogram | Database query execution time |
| scr_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scr_active_sessions | Gauge | Currently active user sessions |
| scr_background_jobs_total | Counter | Background job executions by type |

## 跨服务的分布式追踪

在微服务部署中，一次单击可能会穿过五个孤立的服务。分布式追踪通过 HTTP 标头注入并传播关联 ID (Correlation IDs)，让您直观地绘制出复杂的请求旅程图，并立即识别出瓶颈服务。

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Kubernetes 原生探针

开箱即用的 Kubernetes 原生存活 (liveness) 和就绪 (readiness) 探针。API 不断自我报告 SQL 数据库、Redis 缓存和外部依赖项的运行状态。如果某个节点发生故障，编排器会立即将其从负载均衡器的轮询中移除。

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## 基于阈值的警报

如果没有人查看，可视化的仪表板便毫无意义。配置严格的基准阈值——例如，如果 500 错误激增，或者数据库 CPU 使用率超过 80%——系统将自动触发通过 Slack 或 PagerDuty 的事件响应协议。

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> 高管提示：实施分布式追踪，以跨越所有部署的微服务无缝跟踪单个用户的请求轨迹。

---

## See Also

- [防御性弹性架构](../../commercial-docs/14-technical)
- [性能基准测试](../../commercial-docs/14-technical)



---

# 强大的确定性工具

将工程吞吐量提高一个数量级。专有的 SCRIPE CLI 通过按需确定性地生成完美无瑕的整洁架构拓扑，根除了架构摩擦。

SCRIPE 不仅仅是一个应用程序框架；它是一个工业级的开发者倍增器。我们定制的跨平台 CLI 彻底废除了样板代码。通过瞬间连接复杂的多层依赖关系，您的工程师将立即从繁琐的基础搭建转向积极的领域业务功能交付。

## 生成词典

| 执行语法 | 企业概念 | 命令示例 |
| --- | --- | --- |
| Module | 瞬间搭建完整的端到端限界上下文 (Bounded Context)。 | pnpm run cli module new HR |
| Entity | 生成在数学上合理的 DDD 实体及其配置。 | pnpm run cli entity new HR Employee |
| Command | 启动隔离的 CQRS 创建/更新/删除突变处理程序。 | pnpm run cli command new HR CreateEmployee |
| Query | 透明地构建读优化的 CQRS 搜索处理程序。 | pnpm run cli query new HR GetEmployees |
| Migration | 自主编译抽象的跨提供商数据库迁移。 | pnpm run cli db migrations add HR Initial |
| Dev | 执行整个本地容器化微基础设施。 | pnpm run dev |

## 确定性脚手架引擎

从源头消除架构衰退。SCRIPE CLI 确定性地执行复杂的全栈脚手架操作——从隔离的 Entity Framework 聚合到类型极其严格的 Next.js Zustand 状态库，所有内容的编译都在物理上绝对符合严格的整洁架构设计原语。

### Step 1: 1. 定义领域目标

仅向 CLI 提供限界上下文的名称。它将立即计算容纳新功能所需的多层结构拓扑。

### Step 2: 2. Handlebars 执行阶段

引擎按顺序计算 66 个嵌入的 Handlebars 布局。它在无需人工干预的情况下动态解析命名空间、实体关联和 React 组件树结构。

### Step 3: 3. 绝对的依赖关系连接

每个生成的 C# 仓储和 TypeScript Zod 模式都在全局依赖注入 (DI) 容器内自动注册，彻底消除了配置漂移和运行时的 `NullReference` 异常。

### Step 4: 4. 立即具备部署就绪性

在 0.8 秒内，CLI 执行完毕。整个端到端限界上下文已完成、已编译并处于活跃的安全保护中。您的工程师可以立即开始编写原生业务逻辑。

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 66 Handlebars Execution Matrices...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Next.js Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## 可证明的架构完美性

| 架构边界 | 生成的拓扑 | 包含的功能性产物 |
| --- | --- | --- |
| 领域引擎 (Domain) | 2 个核心文件 | 富实体类，与框架无关的仓储 (Repository) 规范接口。 |
| 应用管道 (Application) | 4 个管道文件 | 创建命令 + 处理程序，列表查询 + 处理程序，严格的 Fluent Validation。 |
| 基础设施层 (Infrastructure) | 4 个具体文件 | 仓储实现，EF Core 映射，DI 解析，权限数据播种。 |
| 表现层 (Presentation) | 5 个模块化文件 | Zod Schema，TanStack Query 集成，视图 (View)，ViewModel 编排器，DI 注册表。 |
| 连接路由 | 1 个入口点 | Next.js App Router 布局和动态数据连接器。 |

## 不受限制的模板扩展性

SCRIPE 坚决拒绝僵化的生成限制。整个内部架构由 66 个高度可配置的 Handlebars 模板驱动，使您的首席架构师能够在细粒度级别覆盖渲染行为。生成的每个字节都完全由您掌控。

- 66 个独立的 Handlebars 文件规定了精确的语法布局。
- 在数学上强制执行整洁架构，从物理上消除开发人员的偏离。
- 完全消除编写样板代码的认知负荷。
- REST 端点立即被注入严格的租户级加密。
- 通过严格的 scripe.config.json 架构进行细粒度控制。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/15-developer)
- [API 设计与架构](../../commercial-docs/15-developer)



---

# 整洁架构 (Clean Architecture)

深入探讨驱动 SCRIPE 核心引擎的数学隔离依赖关系、DDD 原语和 SOLID 模式。

将混乱的依赖关系转化为深刻的组织清晰度。SCRIPE 的整洁架构实现在物理层面上防止了结构衰退，确保您的代码库在数十年持续迭代中保持纯净、可读且可无限扩展。

## 严格的架构分层

| 层级 | 职责 | 依赖 |
| --- | --- | --- |
| 领域层 (Domain) | 实体，值对象，领域事件，规范 (Specifications) | 无 (纯 C#) |
| 应用层 (Application) | 命令，查询，验证器，管道行为 (Behaviors) | 仅领域层 |
| 基础设施层 (Infrastructure) | 仓储 (Repositories)，EF Core，外部服务 | 领域层 + 应用层 |
| 表现层 (Presentation) | 控制器 (Controllers)，中间件，API 端点 | 应用层 |

## 高性能 CQRS 操作

打破事务瓶颈。通过 AstraFlow mediator 管道明确分离命令 (写) 和查询 (读) 职责，SCRIPE 允许您独立扩展、缓存和优化大量数据摄入流，而不会影响亚秒级的读取延迟。

| 组件 | 目的 | 示例 |
| --- | --- | --- |
| 命令 (Command) | 写操作 (创建、更新、删除) | CreateUserCommand |
| 查询 (Query) | 读操作 (列表、详情、搜索) | GetUsersQuery |
| 处理程序 (Handler) | 业务逻辑执行 | CreateUserCommandHandler |
| 验证器 (Validator) | 输入验证 (FluentValidation) | CreateUserValidator |
| 行为 (Behavior) | 横切关注点 (日志、验证、缓存) | ValidationBehavior<T> |

## 数学上可证明的 SOLID 设计

### layers 单一职责 (Single Responsibility)

每个类精确地编排一项操作，彻底消除了全能类 (god-classes) 和合并冲突。

### zap 开闭原则 (Open/Closed)

不断通过接口注入新的企业功能，而永远不必修改经过实战考验的核心引擎。

### shield 依赖倒置 (Dependency Inversion)

高级策略决定低级细节。基础设施服务于领域层，绝非相反。

### building 接口隔离 (Interface Segregation)

高度聚焦的契约确保组件仅依赖于它们运行绝对需要的精确方法。

## 领域驱动设计 (DDD) 对等

弥合技术实施和业务战略之间的鸿沟。我们强大的 DDD 原语——富实体 (Rich Entities)、值对象 (Value Objects) 和领域事件 (Domain Events)——确保您的代码库物理上镜像您企业的复杂运营现实，使系统能够立即被领域专家和工程师理解。

## 通过 SOLID 实现前端确定性

SCRIPE 将后端纪律直接延伸到了 React 生态系统中。通过严格分离无状态、快速迭代的 UI 视图 (Views) 和逻辑繁重的 ViewModels，我们保证了绝对的 UI 可预测性，并永久消除了不稳定的渲染行为。

<!-- SOLID View/ViewModel Pattern -->
```typescript
// View — Pure UI (~60 lines, zero logic)
export function EmployeeListView() {
  const vm = useEmployeeListViewModel();
  return (
    <div>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}

// ViewModel — All Logic (composing section ViewModels)
export function useEmployeeListViewModel() {
  const filters = useFilterViewModel();
  const statistics = useStatisticsViewModel();
  const table = useCrudViewModel(config);
  const columns = [...]; // Defined here, not in View
  return { filters, statistics, table, columns };
}
```

## 整洁设计的指数级投资回报率

| 优势 | 影响 |
| --- | --- |
| 可测试性 | 每一层都可以隔离测试，可实现 80%+ 的覆盖率 |
| 可维护性 | 对某一层的更改不会级联到其他层 |
| 可扩展性 | 轻松将模块提取到微服务中 |
| 入职培训 (Onboarding) | 新开发人员能立即理解结构 |
| 灵活性 | 可以独立更换数据库、框架或 UI |

---

## See Also

- [强大的确定性工具](../../commercial-docs/15-developer)
- [API 设计与架构](../../commercial-docs/15-developer)



---

# API 设计与架构

探索驱动 SCRIPE 的严格 RESTful API 设计原则、强制版本控制和可预测的命名约定。

SCRIPE 的 API 接口专为规模化和可预测性而设计。从一致的命名约定到标准化的分页，再到用于错误处理的 RFC 7807 问题详细信息，我们的无状态 RESTful 架构确保了下游消费者的无缝集成。

## 企业级约定

| Convention | Pattern | Example |
| --- | --- | --- |
| Resource naming | Plural nouns | /api/employees, /api/tenants |
| HTTP methods | Standard CRUD mapping | GET=Read, POST=Create, PUT=Update, DELETE=Remove |
| Pagination | page + pageSize query params | /api/employees?page=1&pageSize=20 |
| Filtering | Query parameters | /api/employees?department=eng&status=active |
| Sorting | orderBy query param | /api/employees?orderBy=name:asc |
| Search | search query param | /api/employees?search=john |
| Versioning | URL prefix (future) | /api/v1/employees |
| Nesting | Sub-resources | /api/tenants/{id}/users |

## 可预测的 Result 模式

SCRIPE 通过统一的 Result 模式消除了 try-catch 嵌套地狱。每个 API 响应都有严格的类型约束并在数学上可预测，确保无论访问哪个模块，消费者都能收到包装了相同 JSON 响应结构的标准 HTTP 状态码。

<!-- Result Pattern — No Exceptions for Business Errors -->
```csharp
// Every handler returns Result<T>
public async Task<Result<EmployeeDto>> Handle(CreateEmployeeCommand cmd)
{
    // Validation happens in pipeline behavior (FluentValidation)
    
    var employee = Employee.Create(cmd.Name, cmd.Email);
    await _repository.AddAsync(employee);
    await _unitOfWork.SaveChangesAsync();
    
    return Result<EmployeeDto>.Success(_mapper.Map(employee));
}

// Controller auto-maps Result to HTTP response
// Result.Success → 200 OK
// Result.Failure → 400 Bad Request  
// Result.NotFound → 404 Not Found
// Result.Forbidden → 403 Forbidden
```

## 语义化状态码

| Status Code | Meaning | When Used |
| --- | --- | --- |
| 200 OK | Success | GET, PUT, PATCH operations |
| 201 Created | Resource created | POST operations |
| 204 No Content | Success, no body | DELETE operations |
| 400 Bad Request | Validation error | Invalid input data |
| 401 Unauthorized | Not authenticated | Missing or invalid JWT |
| 403 Forbidden | Not authorized | Insufficient permissions |
| 404 Not Found | Resource missing | Non-existent entity |
| 409 Conflict | Duplicate resource | Unique constraint violation |
| 429 Too Many Requests | Rate limited | Exceeds rate limit |
| 500 Internal Error | Server error | Unhandled exceptions |

## 标准化的错误处理

<!-- Consistent Error Response Format -->
```json
{
  "isSuccess": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already in use" },
    { "field": "name", "message": "Name must be at least 2 characters" }
  ],
  "traceId": "abc-123-def"
}
```

## 强大的请求管道

API 管道利用了高度优化的 AstraFlow mediator 请求生命周期。每个端点在执行任何业务逻辑之前，都会自动继承验证、性能跟踪、缓存和审计日志记录功能。

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## 交互式 Swagger UI

探索实时 Swagger/OpenAPI 3.0 文档，即刻与 400 个以上的预配置端点进行交互。我们生成严格的 OpenAPI 规范，从而为前端和移动平台实现无缝的 SDK 生成。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/15-developer)
- [RESTful API 表面](../../commercial-docs/16-integration)



---

# 自动化弹性与测试

深入分析 SCRIPE 测试金字塔：极速的 CQRS 单元断言、临时的 Docker 数据库集成，以及无情的 Playwright UI 自动化测试。

一个级联的企业级错误会导致数十万美元的系统停机损失。SCRIPE 强制执行一种无情的、数学上严密的测试策略。从孤立的整洁架构逻辑测试到破坏性的无头浏览器自动化，每一个字节的代码在合并前都受到积极的审查和认证。

## 分层代码认证金字塔

### Step 1: 端到端 (E2E) 模拟

完整的流程验证 (从 UI 到数据库)

### Step 2: 临时集成测试

API 端点 & 物理 SQL 数据库

### Step 3: 纯业务逻辑

领域层 (Domain) + 应用层 (Application)

### Step 4: 静态代码分析

语法、规则与类型

## 极速隔离单元测试执行

通过严格遵守整洁架构原则，SCRIPE 的业务逻辑在物理层面上隔绝于 HTTP 上下文和 SQL 架构。您的工程团队可以在短短几毫秒内，针对核心处理程序和领域实体即时执行数千个 xUnit 测试套件，从而最大化开发人员的效率和部署信心。

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## 临时基础设施测试

广泛模拟数据库会导致危险的假阳性。SCRIPE 部署了 Testcontainers，专门为每个测试套件动态配置、执行并销毁 PostgreSQL 和 Redis 的真实物理实例。这确保您的 EF Core 架构是在真正的基础设施上进行测试的，而不是在脆弱的内存模拟对象上。

- 用于现实 HTTP 管道测试的 WebApplicationFactory
- 用于一次性数据库实例的 TestContainers
- 自动化的测试数据播种 (Seeding) 和清理
- 使用隔离数据库进行并行测试执行
- 使用测试 JWT 令牌进行身份验证模拟

## 无情的端到端浏览器自动化

用户验收测试 (UAT) 绝不能依赖人为错误。我们集成了 Playwright 来启动无头 Chromium 执行集群。这些集群模拟大规模、高度复杂的用户交互——执行完整的多租户入职流程、验证 React 组件状态，并确保 UI 在人工 QA 接触它之前，在激进的混乱条件下仍能保持完美的弹性。

## 基于数学的测试确定性

| 测试类型 | 框架 | 覆盖目标 | 运行频率 |
| --- | --- | --- | --- |
| 单元测试 (后端) | xUnit + FluentAssertions | 领域层 + 应用层 | 每次 commit |
| 单元测试 (前端) | Vitest + Testing Library | ViewModels + 实用工具 (Utilities) | 每次 commit |
| 集成测试 | WebApplicationFactory | API 端点 + 数据库 | PR 合并时 |
| 端到端测试 (E2E) | Playwright | 关键用户流程 | 每晚 (Nightly) / 发布前 |
| 静态分析 | ESLint + TypeScript + Roslyn | 100% 的代码库 | 每次保存时 |
| 性能测试 | k6 / Artillery | 对端点进行负载测试 | 发布前 |

## 持续安全与完整性管道

没有绝对自动化的测试就是一种债务。附带的代码库原生附带了一个大规模并行的 GitHub Actions / GitLab CI 管道。它会在 `main` 分支上积极设卡，在物理上拒绝任何违反领域边界、数学断言失败或触发功能回退 (regression) 的代码。

### Step 1: 1. 纯净环境初始化

绝对的执行环境隔离。在每次发起 Pull Request 时，CI 管道都会在一个密封的、无菌的 Linux 容器内确定性地恢复编译器工具链——从而从数学上根除了“在我的机器上能运行”的借口。

### Step 2: 2. 纯逻辑验证

使用智能模拟 (mocked) 的仓储来执行速度极快的 xUnit 套件。这保证了应用层纯粹的 CQRS 业务逻辑在毫秒内得到审查和认证，而无需建立任何物理数据库连接。

### Step 3: 3. 临时集成遥测

使用 Testcontainers 注入临时的 Docker 数据库。这保证了 EF Core 的 LINQ 投影、全局查询过滤器和物理数据库迁移在自我销毁之前，都能在真实的 SQL 引擎上完美执行。

### Step 4: 4. 自动化的跨浏览器测试

触发海量的 Playwright 浏览器集群。无头 (Headless) Chromium 工作进程无情地蹂躏编译好的 Next.js UI，积极地与每个 React 组件进行交互，以最终验证端到端的用户旅程。

> [!TIP]
> 架构指令：不要追求虚荣的指标。对核心领域实体和 CQRS 处理程序强制执行绝对 100% 的覆盖率基准，并利用 Playwright UI 集群来覆盖表现层。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/15-developer)
- [CI/CD 与 DevOps 自动化](../../commercial-docs/16-integration)



---

# RESTful API 表面

一个完美无瑕、有完整文档支持的 RESTful API 表面，支持动态过滤、基于游标的分页，以及丰富的 HATEOAS 响应。

后端不仅仅是数据库的包装器；它是一个精心设计的 HTTP 交互面。SCRIPE 暴露了一个纯净的 RESTful API，严格遵守标准的 HTTP 谓词、状态码和超媒体约定。

## 严谨的控制器拓扑

| 控制器 | 端点数 | 描述 |
| --- | --- | --- |
| AuthController | 8 | 登录、注册、2FA、密码重置、会话管理 |
| UserController | 27 | CRUD、批量操作、企业级管理 |
| RoleController | 12 | 角色管理、权限分配 |
| TenantController | 10 | 租户生命周期、配置、激活 |
| AuditController | 6 | 审计日志查询、导出、数据流传输 |
| NotificationController | 5 | 推送通知、标记已读、偏好设置 |
| FileController | 4 | 文件上传、下载、删除、元数据获取 |
| TemplateController | 5 | 邮件/消息模板的 CRUD 操作及预览 |
| MenuController | 6 | 动态菜单管理及覆盖设置 |
| SettingsController | 4 | 系统全局设置与租户专用设置 |
| DashboardController | 3 | KPI 数据、图表数据及数据汇总 |
| WebhookController | 5 | 订阅管理与事件目录 |
| RecycleBinController | 4 | 软删除项的管理、恢复与彻底清除 (Purge) |
| EditionsController | 11 | 版本 CRUD、功能、版本控制、发布 |
| FeaturesController | 5 | 功能 CRUD、值类型、系统功能 |
| SubscriptionsController | 12 | 分配、升级、降级、生命周期、影响分析 |
| TenantFeaturesController | 4 | 基于租户的覆盖、已解析功能 |

## 标准化且可预测的有效载荷

无需再解析随机错误字符串了。每一个 API 响应——无论是成功还是灾难性失败——都被封装在我们标准化的 `Result<T>` Problem Details 结构中，确保前端和第三方消费者拥有绝对的可预测性。

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## 游标 (Cursor) 与偏移量 (Offset) 分页

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## 严格的加密授权

每一个控制器在默认情况下都是被锁定的。SCRIPE 采用强健的 JWT 令牌验证，在返回哪怕一个字节的 JSON 数据之前，都需要精确的细粒度权限和经过验证的租户声明 (claims)。

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## 交互式 OpenAPI 门户

我们在运行时直接从 C# 源代码生成全面、带有深度注释的 Swagger (OpenAPI 3.0) 文档。在系统启动的瞬间，开发人员就可以在浏览器中交互式地测试经过身份验证的负载请求。

- 自动从控制器特性 (Attributes) 和 XML 文档生成
- “Try-it-out” 模式，用于直接测试端点
- 在 Swagger UI 中支持 JWT 身份验证
- 带有示例的请求/响应模式文档
- 按控制器分组，方便快速导航
- 在开发模式下通过 /swagger 访问

---

## See Also

- [高容量 Webhook 调度](../../commercial-docs/16-integration)
- [API 设计与架构](../../commercial-docs/15-developer)



---

# 高容量 Webhook 调度

一个具有超高弹性的、异步的、事件驱动的 Webhook 调度程序，可实现与庞大外部 API 的安全、即时的数据同步。

现代企业系统必须能够相互通信。SCRIPE 包含一个原生、极其高效的传出 Webhook 调度程序，而不是强迫客户端积极地轮询 (polling) 您的 REST API。通过 HTTPS 将关键领域事件安全、即时地推送到任何外部系统。

## 全局广播的受支持事件

| Event | Trigger | Payload |
| --- | --- | --- |
| user.created | New user registration | User details, tenant, role |
| user.updated | User profile change | Changed fields, before/after |
| user.deleted | User soft-deleted | User ID, tenant, timestamp |
| tenant.created | New tenant provisioned | Tenant settings, parent |
| tenant.deactivated | Tenant suspended | Tenant ID, reason, timestamp |
|  | Permission assignment | Role, added/removed permissions |
| entity.created/updated/deleted | Any entity CRUD | Entity type, ID, changes |
|  | Failed login attempt | Email, IP, attempt count |

## HMAC 加密签名

每个发出的有效载荷都使用从租户密钥生成的 HMAC-SHA256 签名进行安全签名。第三方集成平台可以确切验证 Webhook 确实源自您的 SCRIPE 服务器，并且有效载荷在全局范围内未被拦截或更改。

<!-- Webhook Delivery Security -->
```text
POST /your-webhook-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Signature: sha256=abc123...
X-Webhook-Id: evt_abc123
X-Webhook-Timestamp: 2026-02-20T12:00:00Z

{
  "event": "user.created",
  "timestamp": "2026-02-20T12:00:00Z",
  "tenantId": "tenant_123",
  "data": { ... }
}

// Verify: HMAC-SHA256(secret, body) == X-Webhook-Signature
```

## 持久的指数退避

如果订阅者的服务器离线，SCRIPE 不会丢弃有效载荷。它利用智能的、带指数退避的持久性发件箱 (outbox) 模式，在数学层面自动重试请求（例如，5 秒，1 分钟，1 小时，1 天），直到通过 HTTP 2xx 状态确认收到为止。

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## 法证级调度审计

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## 动态订阅管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/webhooks` | [List subscriptions] | Required | `Webhooks.View` |
| `POST` | `/api/webhooks` | [Create subscription] | Required | `Webhooks.Create` |
| `PUT` | `/api/webhooks/{id}` | [Update subscription] | Required | `Webhooks.Update` |
| `DELETE` | `/api/webhooks/{id}` | [Delete subscription] | Required | `Webhooks.Delete` |
| `POST` | `/api/webhooks/{id}/test` | [Send test event] | Required | `Webhooks.View` |
| `GET` | `/api/webhooks/{id}/logs` | [View delivery logs] | Required | `Webhooks.View` |

---

## See Also

- [RESTful API 表面](../../commercial-docs/16-integration)
- [弹性的电子邮件基础设施](../../commercial-docs/16-integration)



---

# 弹性的电子邮件基础设施

基于队列的异步事务性电子邮件分发，配备丰富且可定制的 Scriban 模板引擎。

事务性通信绝不应该阻塞 API 请求。SCRIPE 包含一个基于发件箱模式 (Outbox-pattern) 和队列的调度系统，利用后台工作进程，通过标准 SMTP 或 SendGrid、Mailgun 等直接 REST API，保证超高速、可靠的电子邮件交付。

## 事务性管道

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## 与传输提供商无关

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## 智能 Scriban 模板

直接在电子邮件布局中编写逻辑。使用极其快速的 Scriban 模板语言，您可以在内容中安全地执行 if/else 条件块、遍历项目并完美地格式化日期，而不会将业务逻辑泄漏到应用层中。

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## 企业级交付功能

### zap 后台调度

API 严格在 50 毫秒内响应，繁重的字符串操作和外部网络调用则委托给持久性的后台服务。

### globe 双语模板路由

自动检测租户语言环境，并从严格分类的模板中分发高度个性化的阿拉伯语 (RTL) 或英语 (LTR) HTML 电子邮件。

### shield 指数退避 (Exponential Backoff)

利用内置的、可配置的弹性重试策略，优雅地处理临时网络分区或外部提供商的速率限制。

### bar-chart 审计与交付跟踪

记录发送的每封电子邮件的调度 ID、精确时间戳和提供商响应，创建不可否认的审计跟踪。

## 动态 SMTP 配置

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.org",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [高容量 Webhook 调度](../../commercial-docs/16-integration)
- [动态消息模板](../../commercial-docs/12-enterprise)



---

# CI/CD 与 DevOps 自动化

统包的、经过实战检验的持续集成和部署管道配置。

SCRIPE 消除了“在我的机器上能运行”综合症。从第一天起，您就能获得企业级的 CI/CD 管道定义，该定义自动完成测试、容器化并部署到 AWS、Azure、GCP 或裸机。

## 自动化工作流

**CI/CD Pipeline**

```mermaid
graph LR
    push["Git Push"]
    lint(["Lint + Type Check"])
    test(["Unit Tests"])
    build{{"Build"}}
    int(["Integration Tests"])
    deploy["Deploy"]
    push --> lint
    lint --> test
    test --> build
    build --> int
    int --> deploy
```

## 环境一致性

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## 多阶段 Docker 化

生成后立即包含生产就绪的 Dockerfiles。它们采用多阶段的 Alpine Linux 构建，从而大幅减少攻击面并生成极其小巧、启动极快的容器有效载荷。

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## 平台无关托管

| Platform | Support Level | Notes |
| --- | --- | --- |
| Azure App Service | Full | Recommended for Azure shops |
| AWS ECS / Fargate | Full | Container-based deployment |
| IIS (Windows) | Full | Traditional Windows hosting |
| Linux (systemd) | Full | Direct Kestrel hosting |
| Docker / Kubernetes | Full | Container orchestration |
| On-Premise | Full | Air-gapped environments |

---

## See Also

- [部署架构](../../commercial-docs/11-platform)
- [自动化弹性与测试](../../commercial-docs/15-developer)



---

# 商业许可与投资回报

为技术创始人以及庞大的企业实体量身设计的透明、可预测和可扩展的许可结构。

与 SaaS 模型使用按席位 (per-seat) 计费来惩罚您的业务增长不同，SCRIPE 提供了绝对的财务可预测性。您购买的是核心架构知识产权的永久权利，使您可以不受限制地构建和扩展。

## 运行时所有权与许可证独立性

SCRIPE 后端请求分发和 DTO 投影现在由 SCRIPE 自有代码实现。生产构建在中介器和映射路径上不依赖 Lucky Penny 许可证密钥，也不依赖运行时许可证校验。

| 领域 | SCRIPE 自有替代 | 生产影响 |
| --- | --- | --- |
| 请求分发 | 带缓存委托和有序行为的 ScripeMediator | 没有第三方中介器许可证密钥或包策略风险 |
| DTO 映射 | 显式映射规则加 EncryptedIdMapper | 响应形状可审计，并保留加密 ID |
| CLI 脚手架 | 模板输出 SCRIPE 中介器命名空间和映射规则 | 新模块不会重新引入已移除的包 |
| 运维 | 这些核心路径没有 phone-home 检查 | 更安全地支持离线、隔离和企业部署 |

## 战略部署层级

选择与您当前的运营周期和预计的企业规模完全匹配的层级。

| 许可证 | 描述 | 包含内容 |
| --- | --- | --- |
| 开发者版 (Developer) | 单一开发人员，无限项目 | 源代码，1 年更新，社区支持 |
| 团队版 (Team) | 最多 10 名开发人员，单一组织 | 包含开发者版所有内容 + 优先级邮件支持 |
| 企业版 (Enterprise) | 无限开发人员，无限组织 | 包含团队版所有内容 + 定制 SLA，现场培训 |
| OEM | 作为您产品的一部分重新分发 | 包含企业版所有内容 + 白标 (White-label) 权利 |

## 许可证层级对比

| 特性 | 开发者版 | 团队版 | 企业版 | OEM |
| --- | --- | --- | --- | --- |
| 源代码访问 | ✓ | ✓ | ✓ | ✓ |
| 商业用途 | ✓ | ✓ | ✓ | ✓ |
| 更新 & 补丁 | 1 年 | 1 年 | 永久 | 永久 |
| 支持渠道 | 社区 | 邮件 (24h) | 专属 (4h) | 定制 SLA |
| 定制开发 | ✗ | ✗ | 可用 | 已包含 |
| 白标权利 | ✗ | ✗ | ✗ | ✓ |
| 部署协助 | 仅限文档 | 1 次会议 | 无限次 | 无限次 |
| 培训 | 仅限文档 | 2 次会议 | 现场服务 | 定制项目 |
| SLA 保证 | ✗ | 99.5% | 99.9% | 99.99% |
| 租户限制 | 3 | 无限制 | 无限制 | 无限制 |

## 绝对的代码所有权

您不是在租赁 SCRIPE；您拥有它。您将收到完整且未被混淆的 TypeScript 和 C# 源代码。在法律上，您可以自由地审计、修改、分支 (fork) 并将该框架直接嵌入到您专有的商业 SaaS 产品中。

- 后端 (.NET 10) 和前端 (Next.js 16) 的完整源代码
- 无代码混淆，无仅编译的底层库
- 完整的 Git 历史记录以了解设计决策
- 可自由修改、扩展并定制一切
- 无运行时许可证检查或暗中外呼 (phone-home) 机制
- 可部署在任何地方，不依赖于许可证服务器

## 持续架构交付

每个许可证都包含整整 12 个月的私有 GitHub 存储库直接访问权限。在此期间，您可以完全免费获得持续的架构改进、每周漏洞修复以及大规模版本升级（例如迁移到 .NET 10）。

| 操作 | 处理方式 | 时间表 |
| --- | --- | --- |
| 年度续订 | 通过门户自动或手动 | 到期前 30 天 |
| 层级升级 | 适用按比例分配的抵扣额 | 立即激活 |
| 增加开发人员 | 按增加的席位调整 | 同个工作日 |
| 批量折扣 | 25+ 席位 | 联系销售部门获取报价 |

## 清晰的商业条款

- 享有续订到期时版本的永久备用许可证
- 首次购买享有 30 天退款保证
- 没有供应商锁定——您拥有您的数据和定制开发代码
- 支持公司收购的转让权
- 提供教育和非营利组织折扣

## 基于权益的计划差异化

SCRIPE 内置的权益模块为每个许可证层级背后的实际计划差异化提供动力。版本定义了每个计划包含的功能，订阅将租户与计划联系起来，而覆盖则支持自定义交易 —— 所有这些都在 API 级别自动强制执行。

### layers 基于版本的功能捆绑

定义命名的计划（基础版、专业版、企业版），用于捆绑布尔、数字和字符串功能值。每个租户订阅的版本将自动决定其功能访问权限。

### refresh-cw 完整的订阅生命周期

分配、升级、降级、挂起和续订租户订阅，并具有完整的审计跟踪。支持试用、附加组件和自动过期行为。

### sliders 基于租户的覆盖

无论租户的计划如何，都可以为单个租户自定义功能值。非常适合企业交易、促销或 Beta 测试 —— 并具有完整的审计跟踪。

### git-branch 版本与发布控制

创建带有功能快照的发布版本，并通过立即、灰度 (canary) 或计划发布策略进行部署，而不会中断现有租户的服务。

> [!TIP]
> 权益模块直接集成到 AstraFlow mediator 管道中 —— 实现 IRequireFeature 的命令会自动受到租户已解析功能值的门控保护。无需自定义中间件。

> [!TIP]
> 高管行动：如果您不确定哪个层级符合您 3 年的路线图规划，请联系我们的销售工程团队以获取定制的架构风险评估。

---

## See Also

- [管理层 ROI 与 TCO 分析](../../commercial-docs/17-pricing)
- [企业 SLA 与支持服务](../../commercial-docs/17-pricing)



---

# 管理层 ROI 与 TCO 分析

深入的财务细分，比较采用 SCRIPE 的总拥有成本 (TCO) 与从零开始构建同等企业架构的成本。

企业架构可能是技术创始人承担的最昂贵风险。SCRIPE 完全消除了这一风险，在您编写第一行代码之前，就保证了巨大的、数学上可证明的投资回报率 (ROI)。

## 可预测的资本支出 (CapEx)

通过购买永久许可证，您能够避免 PaaS/SaaS 订阅模式随着您的业务成功而带来的不断复利累积的惩罚性成本。

| 组件 | 从零构建成本 | 使用 SCRIPE | 节省资金 |
| --- | --- | --- | --- |
| 身份认证 + RBAC | $50,000 - $80,000 | $0 (已包含) | $50-80K |
| 多租户架构 | $60,000 - $120,000 | $0 (已包含) | $60-120K |
| 审计系统 | $30,000 - $50,000 | $0 (已包含) | $30-50K |
| 邮件基础设施 | $15,000 - $25,000 | $0 (已包含) | $15-25K |
| 实时通信 (WebSockets) | $20,000 - $40,000 | $0 (已包含) | $20-40K |
| 文件管理系统 | $15,000 - $20,000 | $0 (已包含) | $15-20K |
| 国际化 (i18n) + RTL | $25,000 - $40,000 | $0 (已包含) | $25-40K |
| CI/CD + DevOps 搭建 | $10,000 - $20,000 | $0 (已包含) | $10-20K |
| **基础设施总计** | **$225K - $395K** | **许可费用** | **省 $200K+** |

## 加速上市时间 (Time-To-Market)

| 阶段 | 未使用 SCRIPE | 使用 SCRIPE |
| --- | --- | --- |
| 基础设施 (身份认证, 租户, 审计) | 3-6 个月 | 0 (第一天即有) |
| 首个业务模块 | 1-2 个月 | 1-2 周 |
| MVP 上线 | 6-12 个月 | 1-3 个月 |
| 生产环境就绪 | 12-18 个月 | 3-6 个月 |
| **到生产环境的总时间** | **12-18 个月** | **3-6 个月** |

## 工程师人效倍增器

SCRIPE 让一个只有 3 名工程师的精干团队，能够交付传统 15 人企业部门的吞吐量、稳定性和规模，从而最大化了员工效率。

| 角色 | 未使用 SCRIPE | 使用 SCRIPE |
| --- | --- | --- |
| 高级后端开发工程师 | 3-4 | 1-2 |
| 高级前端开发工程师 | 2-3 | 1-2 |
| DevOps 工程师 | 1-2 | 0-1 |
| 安全专家 | 1 | 0 |
| 基础设施架构师 | 1 | 0 |
| **团队总规模** | **8-11** | **2-5** |

## 大幅降低的维护成本

| 类别 | 未使用时的年成本 | 使用时的年成本 | 年度节省 |
| --- | --- | --- | --- |
| 安全补丁与更新 | $30-50K | 已包含 | $30-50K |
| 基础设施维护 | $40-60K | 极低 | $35-55K |
| 合规审计准备 | $20-40K | $5-10K | $15-30K |
| 开发人员入职培训 | 每位员工 $10-20K | 每位员工 $2-5K | 每位员工 $8-15K |
| 错误修复 (基础架构) | $20-30K | 由支持服务覆盖 | $20-30K |

## 经验证的财务影响

最近，一家企业客户在经历了长达 18 个月与灾难性的定制基础设施的斗争后，迁移到了 SCRIPE。在短短 30 天内，他们完全消除了认证服务的开销，将基础设施运营支出 (OpEx) 永久削减了 60%，并让 4 名高级工程师重新专注于激进的业务功能开发。得益于新架构基础那可证明的无限可扩展性，他们成功获得了随后的 B 轮融资。

> [!TIP]
> ROI 提示：将数千小时从基础基础设施建设转移到独有功能开发和市场差异化上。

---

## See Also

- [商业许可与投资回报](../../commercial-docs/17-pricing)
- [平台成功指标](../../commercial-docs/10-why-scripe)



---

# 企业 SLA 与支持服务

专用的服务等级协议 (SLA)、架构审查，以及专为企业客户量身定制的优先工程支持。

企业级软件需要企业级的保障。我们提供专门的、高度专业化的支持层级，确保您的关键系统由构建它们的架构师直接提供后盾。

## 技术支持层级

选择与您的部署威胁模型和组织规模完美匹配的特定技术支持层级。

| 特性 | 社区版 (Community) | 标准版 (Standard) | 高级版 (Premium) | 企业版 (Enterprise) |
| --- | --- | --- | --- | --- |
| 响应时间 | 尽力而为 (Best effort) | 24 小时 | 4 小时 | 1 小时 |
| 沟通渠道 | GitHub Issues | 邮件 | Slack + 邮件 | 专用频道 |
| 支持覆盖时间 | 周一至周五 | 周一至周五 | 周一至周六 | 7×24 小时 |
| 漏洞修复 | 下一版本修复 | 热修复 (Hotfix) | 热修复 (Hotfix) | 热修复 + 补丁 |
| 功能请求 | 待办事项 (Backlog) | 优先处理 | 快速通道 | 定制开发 |
| 培训服务 | 仅提供文档 | 2 次课程 | 每月课程 | 定制计划 |
| 部署协助 | 仅提供文档 | 1 次支持会议 | 无限制 | 提供现场服务 |
| 架构审查 | ✗ | ✗ | 每季度 | 每月 |
| 专属工程师 | ✗ | ✗ | ✗ | 分配 1 名全职工程师 |
| 定制 SLA | ✗ | ✗ | 可选 | 已包含 |
| 源代码访问权 | 公开代码库 | 公开代码库 | 完整源代码 | 完整源码 + 优先级 |

## 具有约束力的服务等级协议 (SLA)

我们为自己的代码提供坚实的后盾。我们的 SLA 具有法律约束力，明确保证了我们对关键架构阻塞问题 (Blockers) 的响应速度。

| 严重程度 (Severity) | P1 (危急) | P2 (重大) | P3 (轻微) | P4 (低级别) |
| --- | --- | --- | --- | --- |
| 定义 | 系统宕机，无变通方案 | 核心功能损坏 | 存在变通方案 | 外观缺陷 / 功能增强 |
| 企业版响应速度 | 1 小时 | 4 小时 | 1 个工作日 | 2 个工作日 |
| 高级版响应速度 | 4 小时 | 8 小时 | 2 个工作日 | 5 个工作日 |
| 标准版响应速度 | 24 小时 | 48 小时 | 5 个工作日 | 下一个发布版本 |
| 升级路径 | 工程副总裁 (VP) | 团队主管 (Team Lead) | 支持队列 | 产品待办事项 (Backlog) |

## 标准包含矩阵

### zap 紧急补丁通道

绕过标准的发布周期，以获得即时的安全和稳定性补丁 (Hotfixes)。

### terminal 动手远程调试

我们直接加入您的屏幕，在实时中以法证级别的方式拆解复杂的集成瓶颈。

### book 庞大的知识库

深度的架构蓝图、已知的迁移路径以及具体的教程。

### users 全球 Discord 与 GitHub 访问权限

与基于 SCRIPE 构建系统的数百名精英软件工程师直接合作。

## 孵化与入职 (Onboarding)

### Step 1: 1. 社区支持

一般的架构问题，通过标准化的社区渠道以异步方式处理。

### Step 2: 2. 专业级 SLA (Professional)

直接来自核心工程团队、保证 24 小时的响应渠道。

### Step 3: 3. 企业级 SLA (Enterprise)

即时紧急路由、专用 Slack 频道，以及指派的主要架构师。

### Step 4: 4. 定制的白金级支持 (White-Glove)

现场孵化 (On-site) 以及高度专业化的定制模块开发。

## 主版本迁移协助

向 .NET 或 Next.js 的新主版本过渡可能存在风险。Professional 和 Enterprise 层级包括专属的技术审查时间，以确保您的主版本升级得到完美执行，且不会造成停机 (Downtime)。

> [!TIP]
> 请确保您的组织选择了与其部署的操作关键性 (Operational criticality) 匹配的层级。

---

## See Also

- [商业许可与投资回报](../../commercial-docs/17-pricing)
- [文档与技术培训](../../commercial-docs/18-support)



---

# 企业生态系统能力

高级功能模块、专属的服务等级协议 (SLA) 以及白金级的迁移协助。

尽管 SCRIPE 开箱即用，功能已经极其强大，但大型组织通常需要白金级的定制服务。我们的企业层提供专门的工程师时间、对偏门数据库的支持以及专用的业务模块。

## 专属的定制工程

有非常具体的监管要求吗？SCRIPE 工程团队可以作为您自己团队的延伸，直接在您的租户层级中快速交付量身定制的模块。

### building 定制模块工程开发

我们构建、记录并测试高度特定的、完全针对您独特工作流程量身定制的限界上下文。

### zap 优先访问路线图

免排队插队。提交关键的功能请求，我们的首席工程师将直接将其集成到核心代码库中。

### users 架构孵化

将我们的高级架构师嵌入到您组织的工作流中，以确保实现最快的技术采纳速度。

### shield 渗透测试协助

在技术审计期间，我们直接与您的第三方安全审计员交涉，以立即修补漏洞或证明误报。

## 白金级 (White-Glove) 迁移服务

从单体遗留系统过渡是现代化过程中风险最高的阶段。我们的团队提供经过实战检验的 ETLA（提取、转换、加载、审计）脚本和手动映射协助。

| 服务 | 描述 | 交付物 |
| --- | --- | --- |
| 遗留系统迁移 | 从现有系统迁移到 SCRIPE | 数据迁移脚本，并行运行计划 |
| 架构审查 | 评估当前系统，设计迁移方案 | 架构文档，风险分析报告 |
| 性能调优 | 针对您的特定工作负载进行优化 | 基准测试，配置建议 |
| 安全强化 | 超越默认设置的附加安全措施 | 安全报告，实施方案 |
| 定制集成 | 连接到您现有的业务系统 | 集成适配器，对接文档 |
| 数据清洗 | 在迁移前清洗和规范化遗留数据 | 数据质量报告，转换脚本 |

## 遗留系统集成

需要将数据与 Salesforce、SAP 或旧有的 AS400 主机同步吗？我们提供开箱即用的、高弹性的集成适配器，利用 Apache Kafka 或 Azure Service Bus 来无缝弥合这一鸿沟。

| 集成项 | 类型 | 复杂度 |
| --- | --- | --- |
| SAP ERP | 双向数据同步 | 高 |
| Salesforce CRM | API 对接集成 | 中 |
| LDAP / Active Directory | SSO + 用户同步 | 中 |
| 定制 ERP 系统 | 数据迁移适配器 | 高 |
| BI 工具 (Power BI, Tableau) | 只读数据连接器 | 低 |
| 支付网关 | 交易处理流 | 中 |

## 集成路线图

### Step 1: 1. 架构发现

确定定制集成的确切架构边界和数据合规性要求。

### Step 2: 2. SLA 最终确定

制定明确的服务等级协议和预期的交付节奏。

### Step 3: 3. 领域建模

协作细化领域模型和限界上下文定义。

### Step 4: 4. 敏捷实施

与您的内部团队并行执行，以加快上市时间。

### Step 5: 5. 分阶段割接协议

严格的用户验收测试和分阶段的生产发布。

## 透明的附加组件定价

企业级附加组件的价格是单独评估的，以保证投资回报率 (ROI) 最大化。联系我们的架构团队以获取全面的技术发现会议。

| 附加组件 | 定价模式 | 典型范围 |
| --- | --- | --- |
| 定制模块 | 固定价格 | 根据复杂度评估而定 |
| 数据迁移 | 按工时及材料 (Time & materials) | 在发现阶段确定范围 |
| 系统集成 | 按连接器收费 | 取决于系统的复杂程度 |
| 培训服务 | 按课时 / 套餐 | 时间安排灵活 |
| 安全审计 | 固定价格 | 年度审查或一次性 |

## 权益与计划管理

利用 SCRIPE 内置的权益模块，将您的平台转化为真正的 SaaS 强力引擎。定义版本（计划）、管理订阅生命周期，并自定义每个租户的功能访问权限 —— 所有这些都在 CQRS 管道级别自动强制执行。

### layers 经销商版本隔离

经销商租户可以为其子租户创建自己的零售版本，从而实现白标 (white-label) 计划管理，并与其他经销商完全隔离。

### git-branch 版本化的发布控制

创建带有功能快照的发布版本，并通过立即、灰度 (canary) 或计划发布策略部署更改 —— 而不会中断现有已订阅租户的服务。

### sliders 细粒度的租户覆盖

无论租户订阅了什么计划，都可以为单个租户自定义功能值。非常适合定制的企业级交易、促销优惠和 Beta 测试。

### bar-chart 自动配额执行

带有 QuotaCounter 实体的数字功能将通过 FeatureCheckBehavior 管道自动执行。无需手动检查 —— 当超出配额时，命令将被拒绝。

### eye 上下文感知的管理范围

功能、版本和权限页面会自动适应管理员的上下文。系统管理员可以看到完整的目录并拥有 CRUD 操作权限；租户管理员仅能看到其生效数据；深入查看 (drill-down) 会话会限定到所选定的租户 —— 所有这些都由后端驱动，而非客户端过滤。

### refresh-cw 完整的订阅生命周期

从分配到续订、暂停、恢复、降级和取消——整个订阅生命周期通过企业级审计跟踪进行管理。每个计费周期在数据库中生成不可变的行（Stripe 模式）。

### file-text 不可变的收入审计跟踪

续订创建新的订阅行而不是覆盖现有记录。每个周期保留锁定的定价，使 MRR 趋势和财务审计精确可靠。

### clock 智能促销到期

限时促销通过 PromotionExpiresAt 自动跟踪。续订时，过期的促销被移除——新定价无缝生效。

### shield 竞态条件保护

每个订阅上的乐观并发戳防止并行操作之间的冲突。企业级数据完整性，无性能损失。

### check-circle 管道级输入验证

所有 8 个订阅命令都受到 FluentValidation 验证器的保护，具有完全本地化的英语和阿拉伯语错误消息。

### link 跨模块管理员集成

订阅生命周期事件自动级联到身份管理。当订阅被暂停时，所有租户管理员被安全停用。恢复时，只有因暂停而停用的管理员被重新激活。

> [!TIP]
> 需要此处未列出的附加组件？我们的企业解决方案团队随时可以快速开发专业集成的原型。

---

## See Also

- [企业 SLA 与支持服务](../../commercial-docs/17-pricing)
- [商业许可与投资回报](../../commercial-docs/17-pricing)



---

# 文档与技术培训

全面的架构蓝图、交互式教程和嵌入式培训跟踪。

采用速度决定了投资回报率 (ROI)。SCRIPE 提供世界一流的文档、即时可操作的教程和结构化的培训轨道，旨在将初级开发人员在极短的时间内过渡为企业架构师。

## 架构圣经

我们的文档站点不仅仅是 API 参考。它包含对整洁架构理论、CQRS 模式的深入探讨，以及扩展平台的逐步指南。每一个架构决策都由可公开访问的决策记录 (ADR) 作为后盾。

| Documentation Type | Coverage | Format |
| --- | --- | --- |
| Technical docs | 100+ pages, full architecture guide | Interactive web portal |
| API reference | All 400+ endpoints documented | Swagger/OpenAPI + web portal |
| Commercial docs | 40+ pages, platform overview | Interactive web portal |
| Inline code docs | JSDoc + XML comments on all public APIs | IDE tooltips |
| Architecture diagrams | Module dependencies, data flow, deployment | Mermaid + ASCII |
| Changelog | Every release documented with migration guides | Markdown |
| Video tutorials | Key workflows and setup guides | MP4 / YouTube |

## 企业培训研讨会

### book 自定进度认证

通过我们全面的在线学习管理系统，为您的团队成员提供 SCRIPE 架构师认证。

### users 讲师指导的实时培训

参加由高级 .NET 和 Next.js 工程师带领的现场、实践性质的架构研讨会。

### building 现场孵化 (On-Site)

派我们的专家工程师飞往您的总部，进行为期一周的专门冲刺加速。

### zap 定制咨询

聘请 SCRIPE 核心架构团队进行深度的架构审查、定制模块开发和高可用性系统设计。

## 开发人员能力路线

| Track | Audience | Duration | Topics |
| --- | --- | --- | --- |
| Developer Essentials | Backend / Frontend devs | 2 days | Architecture, module creation, CQRS, testing |
| Admin Operations | System administrators | 1 day | Deployment, configuration, monitoring, backups |
| Security Deep Dive | Security engineers | 1 day | Auth pipeline, RBAC, audit, compliance |
| Business User | End users / managers | Half day | Navigation, reports, workflows |
| Architecture Workshop | Tech leads / architects | 1 day | Design patterns, scalability, microservice readiness |

## 结构化入职加速器

### Step 1: 路线 1：架构基础

开发人员在第一周内通过自定进度的视频课程，了解精确的实体、仓储和 UI 元素的映射关系。

### Step 2: 路线 2：快速 UI 开发

掌握前端 SOLID View/ViewModel 模式，以快速构建复杂的状态驱动界面，避免出现杂乱无章的 React 意大利面条代码。

### Step 3: 路线 3：微服务扩展性

学习如何使用 CAP 和 RabbitMQ 在不同的限界上下文之间建立分布式事件驱动边界。

### Step 4: 路线 4：企业级 DevOps 与 CI/CD

了解如何安全地应用实体迁移、实施蓝绿部署并管理零停机时间升级。

## 广泛的知识库

探索数以千计的分类知识库文章，涵盖了从配置分布式缓存失效到使用 Testcontainers 编写复杂的集成测试的方方面面。

- Searchable FAQ database with 100+ common questions
- Troubleshooting guides for common deployment issues
- Best practices library for performance and security
- Community forum with expert moderation
- Monthly newsletter with tips and new features

---

## See Also

- [企业部署指南](../../commercial-docs/18-support)
- [企业 SLA 与支持服务](../../commercial-docs/17-pricing)



---

# 企业部署指南

从克隆到生产。逐步部署 SCRIPE 架构基础的终极权威指南。

实现价值的时间 (Time to value) 是唯一重要的指标。这份详尽的指南能在 15 分钟内，将您的工程团队从拉取代码库加速引导到使用完全初始化的数据库成功执行他们的第一次认证 API 调用。

## 系统前置要求

| 工具 | 版本 | 用途 |
| --- | --- | --- |
| .NET SDK | 10.0+ | 后端开发 |
| Node.js | 20 LTS+ | 前端开发 |
| Git | 2.40+ | 版本控制 + 子模块 |
| IDE | VS Code / Rider / VS 2022 | 代码编辑与调试 |
| Docker (可选) | 24+ | 容器化开发与部署 |
| 数据库 | SQL Server / PostgreSQL / Oracle | 数据持久化 (SQLite 供开发用) |

## 15 分钟快速入门

### Step 1: 1. 工具链验证

确保您的开发机器上已安装并可全局访问 .NET 9 SDK、Node.js 20+ 以及您首选的 Docker 引擎。

### Step 2: 2. 自动化引导启动

执行专有的 SCRIPE 初始化脚本。这会自动配置本地开发证书、执行初始的 EF Core 迁移并生成根超级管理员 (SuperAdmin) 租户。

### Step 3: 3. 并发服务启动

使用提供的 Docker Compose 拓扑或原生的 IDE 启动配置文件，并发启动后端 API 和 Next.js 前端。

### Step 4: 4. 密码学身份验证

使用生成的超级管理员凭据向 Swagger UI 或 Postman 集合进行身份验证，以获取您的第一个 JWT。

### Step 5: 5. 模块生成

利用 SCRIPE CLI 立即生成您的第一个自定义业务模块，无缝扩展核心架构。

## 生成您的第一个限界上下文

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## 解决方案拓扑结构

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Next.js 16 frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # Next.js routing
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## 环境初始化

| 字段 | 值 |
| --- | --- |
| 管理员邮箱 | admin@scripe.org |
| 密码 | P@ssw0rd |
| 默认租户 | 根租户 (Root Tenant) |
| API URL | http://localhost:5000 |
| 前端 URL | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> 重要提示：永远不要将敏感的连接字符串或 JWT 密钥提交到源代码控制中。在生产部署中始终使用 Azure Key Vault、AWS Secrets Manager 或 HashiCorp Vault。

## 接下来的架构步骤

1. 在 appsettings.json 中配置您的数据库提供商
2. 设置用于发送通知的电子邮件设置
3. 通过管理面板创建您的第一个租户
4. 添加自定义角色和权限
5. 使用 CLI 构建您的第一个业务模块
6. 探索完整的技术文档以进行深入研究

---

## See Also

- [文档与技术培训](../../commercial-docs/18-support)
- [常见问题 (FAQ)](../../commercial-docs/18-support)



---

# 常见问题 (FAQ)

关于 SCRIPE 的常见问题解答。

关于 SCRIPE 架构、许可、部署和功能最常见问题的解答。

## 常规问题

### 什么是 SCRIPE？

SCRIPE 是一套构建在 .NET 9 和 Next.js 15 之上的企业级模块化 ERP 平台。它提供了一个生产就绪的基础，包含整洁架构 (Clean Architecture)、多租户支持、基于角色的访问控制 (RBAC)、实时通信能力以及一个不断增长的业务模块目录——所有这些都来自单一的代码库，且同时支持单体、网关和微服务部署模式。

### SCRIPE 是为谁设计的？

SCRIPE 专为那些需要在不牺牲架构质量的前提下快速发布企业应用程序的开发团队和组织而设计。无论您是寻求可扩展基础的初创公司，是交付客户项目的软件外包公司，还是对遗留系统进行现代化的企业，SCRIPE 都可以消除数月的基础样板代码编写工作，使您能将精力集中在业务逻辑上。

### SCRIPE 与其他 ERP 平台有何不同？

与将您锁定在僵化工作流中的传统 ERP 系统不同，SCRIPE 采用整洁架构原理，为您提供完整的源代码访问权限。您将获得真正的模块隔离（每个模块都可以提取到自己的微服务中）、内置的行级数据隔离多租户功能、4 种数据库提供商支持、带有全面 RTL 支持的 7 语言国际化 (i18n)，以及 8 层安全模型等企业级安全特性——所有这些被设计成用来“扩展”，而不仅仅是“配置”。

### SCRIPE 适用于哪些行业？

SCRIPE 在设计上是与行业无关的。其模块化架构允许您为医疗保健、金融、制造、物流、教育、政府、零售、房地产等领域构建解决方案。核心平台提供通用基础架构（身份验证、租户、审计、权限），而特定业务模块可以按照既定模式进行添加或定制开发。

### 上手需要多长时间？

您可以在不到 15 分钟内在本地运行 SCRIPE。克隆代码库，配置您的数据库连接（SQL Server、Oracle、PostgreSQL 或 SQLite），运行迁移，然后启动开发服务器。scripe-cli 工具通过在几秒钟内生成新模块、实体和样板代码来进一步加速开发。大多数团队在第一天就能投入生产开发。

## 技术相关

### SCRIPE 使用什么技术栈？

后端构建在 ASP.NET Core (.NET 9) 之上，搭配 Entity Framework Core、AstraFlow mediator (用于 CQRS) 和 FluentValidation。前端使用 Next.js 15，结合 TypeScript、TanStack Query、Zustand 以及基于 Radix UI 构建的定制设计系统。实时功能由 SignalR WebSockets 提供支持，平台支持使用 Docker 容器化进行部署。

### SCRIPE 能从单体架构扩展到微服务吗？

是的——这是核心设计原则。SCRIPE 使用严格的模块边界，没有跨模块的直接导入。每个模块都遵循整洁架构，拥有自己的领域层、数据层和表现层。为了简单起见，您可以从单体架构开始，随时转移到网关拓扑以分离前端/后端，并最终将各个模块提取到独立的微服务中——这一切都无需重构您的代码。

### 支持哪些数据库？

SCRIPE 通过 Entity Framework Core 支持 3 种数据库提供程序：SQL Server、Oracle 和 PostgreSQL。切换提供程序只需更改配置。此外，Database.Mode 设置控制数据库隔离：'Single' 模式将所有模块表放在一个共享数据库中，而 'Multi' 模式（默认）允许每个模块拥有自己的数据库，并具有单独的连接字符串甚至不同的提供程序。每个提供程序都有自己的迁移集，平台透明地处理提供程序特定的差异。

### 我们可以定制和扩展 SCRIPE 的模块吗？

绝对可以。您将获得完整的源代码访问权限，并且每个模块都遵循 SOLID View/ViewModel 模式，具有清晰的关注点分离。您可以修改现有模块，利用新功能扩展它们，或者使用 scripe-cli 脚手架工具构建全新的模块。开闭原则 (Open/Closed) 确保您可以通过组合扩展行为，而无需修改核心框架。

### SCRIPE 如何跨不同的数据库提供商处理数据库迁移？

每个数据库提供商都有由 EF Core 管理的专用迁移文件夹。在添加或修改实体时，您将生成特定于提供商的迁移，以适应每个数据库的数据类型和约束。平台包含迁移实用程序，CLI 可以同时为所有配置的提供商生成迁移，以确保在所有环境中的一致性。

| 数据库 | 状态 | 说明 |
| --- | --- | --- |
| Oracle | ✅ 完全支持 | 首要目标，生产环境就绪 |
| PostgreSQL | ✅ 完全支持 | 完整的 EF Core Provider 支持 |
| SQL Server | ✅ 完全支持 | 功能完全对等 |
| MySQL | 🔄 计划中 | 社区请求，已在路线图中 |
| SQLite | ⚙️ 仅开发用 | 适用于本地开发和测试 |

## 许可与授权

### 有哪些可用的许可选项？

SCRIPE 提供灵活的许可层级，旨在与您的组织共同扩展。选项包括适用于小型团队和个人项目的 Starter 许可证，适用于具有高级功能的成长型公司的 Professional 许可证，以及具有无限部署、优先支持和定制 SLA 的 Enterprise 许可证。所有许可证均包括完整的源代码访问权限以及在生产环境中使用 SCRIPE 的权利。

### 是否按席位 (per-seat) 或按用户收费？

不。SCRIPE 使用的是按项目计费的模式，而不是按席位。这意味着您的开发团队和最终用户都不受数量限制。您只需根据功能和支持级别为对应的许可证付费，而不是根据开发人员或应用程序用户的数量付费。这使得 SCRIPE 对于拥有大型团队或高用户数量的组织而言，性价比极高。

### 我们能将 SCRIPE 用于多个客户的项目吗？

这取决于您的许可证层级。Starter 许可证涵盖单个项目，而 Professional 和 Enterprise 许可证支持多个部署。Enterprise 层提供无限项目部署，因此它是为多个客户构建解决方案的软件公司和咨询公司的理想选择。每个部署的实例都可以独立定制。

### 有试用或评估期吗？

有的。SCRIPE 提供 30 天的评估期，在此期间可以完全访问平台的所有功能、文档以及社区支持。在试用期间，您可以构建概念验证 (PoC)，探索架构，并评估 SCRIPE 是否适合您的技术需求。开始评估无需绑定信用卡。

### 在不同的许可证层级之间有什么升级途径？

您可以随时通过支付当前层级和新层级之间的差价来升级您的许可证。升级会立即生效——处理完升级后，您将立刻获得访问其他功能、支持渠道和部署权限的资格。没有惩罚或锁定期。降级操作将在续订时处理。

## 安全性

### SCRIPE 如何处理数据驻留 (Data Residency) 要求？

SCRIPE 是自托管 (Self-hosted) 的，这意味着您可以完全控制数据的存储位置。您可以将其部署在自己的基础设施上——即本地部署 (On-premises)，或部署在您首选的云区域 (AWS、Azure、GCP) 中，又或是部署在私有数据中心。多租户系统支持按租户进行配置，因此您甚至可以将不同的租户托管在不同的地区，以符合 GDPR、HIPAA 或本地数据主权法规。

### SCRIPE 提供哪些审计功能？

SCRIPE 会从 4 个来源捕获审计事件：HTTP 请求日志（记录每个 API 调用的时间安排和响应代码）、实体更改跟踪（记录谁在何时更改了什么，并包含更改前后的快照）、安全事件（记录登录尝试、密码更改、权限修改）以及业务操作日志。所有审计数据均可通过 SignalR 实时流式传输、导出到 CSV/Excel，并支持配置保留策略。

### SCRIPE 是否支持 SSO 和外部身份提供商？

SCRIPE 包含一个内置的基于 JWT 的身份验证系统，支持双重身份验证 (2FA)、会话管理和可配置的密码策略。该架构设计可通过标准 ASP.NET Core 身份验证中间件集成外部身份提供商 (OAuth2、OIDC、SAML)。企业客户还可以将系统与 Active Directory、Azure AD 或 Okta 集成以实现单点登录 (SSO)。

## 技术支持

### SCRIPE 多久更新一次？

SCRIPE 遵循定期的发布节奏：每 2-4 周发布一次次要更新，主要版本的发布则与 .NET 和 Next.js 的版本周期保持一致。每个版本都包含详细的更新日志、迁移指南和向后兼容性说明。安全补丁会根据需要发布，通常在漏洞披露后的 48 小时内完成。企业级客户能提前访问候选版本 (Release candidates)。

### SCRIPE 如何处理破坏性变更 (Breaking changes)？

得益于 SCRIPE 坚持开闭原则 (Open/Closed) ——新功能通过扩展而非修改来添加，从而将破坏性变更降至最低。当破坏性变更是不可避免的（例如重大框架升级），我们会提供清晰的说明、逐步迁移指南、并在可能的情况下提供自动化迁移脚本，并设有至少一个主要版本周期的弃用期 (Deprecation period)。企业客户可获得专门的迁移协助。

### 我们可以获得从现有系统迁移的帮助吗？

可以。Professional 和 Enterprise 许可证持有者可以访问迁移咨询服务。SCRIPE 团队可以协助进行数据迁移规划、架构映射、ETL 脚本编写和分阶段割接策略。对于复杂的迁移，可提供专门的工程支持，以加速过渡并最大程度地减少停机时间。我们也提供社区资源和迁移指南以供自助迁移参考。

> [!TIP]
> 有未在此处涵盖的问题吗？请通过 support@scripe.dev 联系我们的团队，或加入社区 Discord 获取实时帮助。

---

## See Also

- [企业部署指南](../../commercial-docs/18-support)
- [工程开发路线图](../../commercial-docs/18-support)



---

# 工程开发路线图

透明地概述我们的战略架构计划、即将推出的功能模块以及工程里程碑。

SCRIPE 正在持续演进中。我们的工程路线图是公开的、可预测的，并致力于为庞大的企业开发团队消灭样板代码 (boilerplate)。

## 当前阶段 (Current Epoch)

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## 活跃开发中

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## 下一阶段展望

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## 可预测的发布节奏

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## 长期架构愿景

我们从不追逐转瞬即逝的趋势。我们的路线图完全专注于通过自动化解决架构复杂性和扩展预置的业务领域目录，为企业合作伙伴带来复利级的投资回报 (ROI)。

### zap 生成式 AI (Gen-AI) 模块生成

仅用自然语言描述领域需求，即可生成完整的全栈限界上下文。

### globe 双活多区域部署 (Active-Active Multi-Region)

原生支持全球分布的无主 (masterless) 数据库拓扑架构。

### layers 动态插件架构

无需重启宿主进程，即可在运行时加载预编译的 C# DLL 和 React 组件。

> [!TIP]
> 有关键需求吗？企业许可证持有者决定我们的待办事项优先级。请联系架构团队。

---

## See Also

- [常见问题 (FAQ)](../../commercial-docs/18-support)
- [为何选择 SCRIPE？](../../commercial-docs/10-why-scripe)



---

# 合规模块

内置 GDPR、CCPA 和 PDPA 合规自动化 — 保护您客户的数据权利，而无需聘请法律工程师团队。

SCRIPE 的合规模块默认为您平台上的每个租户提供企业级的数据保护合规性。从自动化的 DSR 处理到实时的同意跟踪和审计就绪的报告，您的客户无需进行任何开发即可保持合规。

## 

### zap 



### shield-check 



### trash-2 





---

# GDPR 合规性

SCRIPE 如何帮助您的平台和租户在所有六个合规领域满足 GDPR 义务。

通用数据保护条例 (GDPR) 适用于任何处理欧盟/欧洲经济区居民个人数据的组织。SCRIPE 的合规模块通过内置工具解决所有关键的 GDPR 义务，减少您和您租户的合规负担。

## 

|  |  |
| --- | --- |
| Article 15: Right of Access |  |
| Article 17: Right to Erasure |  |
| Article 30: Records of Processing |  |



---

# 数据主体请求

SCRIPE 如何端到端处理 DSR 请求，使您的客户符合 GDPR 第 15-22 条和 CCPA 权利的要求。

数据 subject 请求 (DSR) 是来自个人的正式权利请求。根据 GDPR，控制者必须在 30 天内做出回应。SCRIPE 自动化了整个 DSR 工作流 — 从提交到分配再到履行 — 并内置了 SLA 跟踪功能。

## 





---

# 合规投资回报率 (ROI)

内置合规性的商业案例 — 成本节省、风险降低和竞争优势。

合规性不再是可选的 — 从头开始构建它的成本是昂贵的。SCRIPE 内置的合规模块将法规要求转化为竞争优势。

## 成本节省

|  |  |
| --- | --- |
|  |  |
|  |  |



---

# 权益总览 (Entitlements Overview)

一个完整的企业级权益引擎，通过版本、订阅和基于租户的功能控制，将您的平台转化为具有差异化竞争力的 SaaS 产品。

停止在代码库中硬编码计划检查。SCRIPE 的权益模块提供了一个全栈式的、API 级别的功能门控 (feature gating) 引擎。它基于租户订阅的版本、活动中的自定义覆盖以及实时的配额计数器，自动强制执行每个租户能做和不能做的事情。

## 为什么选择内置的权益系统？

大多数 SaaS 平台只是将功能开关 (feature flags) 作为事后的补救措施。SCRIPE 通过 IRequireFeature 接口将权益直接集成到 CQRS 管道中，这意味着您可以自动对每个命令进行门控保护，而无需编写任何一行自定义中间件代码。

### layers 版本 (计划)

命名的功能包，如基础版、专业版、企业版，用于定义每个计划包含的内容。

### refresh-cw 订阅生命周期

分配、升级、降级、挂起和续订租户订阅，并提供完整的审计跟踪。

### key 功能目录

布尔型、数字型和字符串型功能类型，具有系统预设的默认值和自定义扩展能力。

### sliders 基于租户的覆盖

为单个租户自定义任何功能值 —— 非常适合企业级交易或 Beta 测试访问。

### bar-chart 配额执行

带有 QuotaCounter 实体的数字功能将在管道级别被自动强制执行。

### git-branch 版本化与发布控制

通过立即、灰度 (canary) 或计划发布策略部署版本变更。

## 工作原理

每个实现了 IRequireFeature 的 API 命令都会被 FeatureCheckBehavior 管道拦截。系统会解析该租户的有效功能值（覆盖 → 版本 → 默认值），然后决定是允许执行，还是返回清晰的“功能已禁用”响应。

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## 解析优先级

当系统解析某个租户的功能值时，它会按照严格的优先级顺序检查数据源。最先提供值的数据源胜出。

| 优先级 | 数据源 | 使用场景 |
| --- | --- | --- |
| 1 (最高) | 租户覆盖 (Tenant Override) | 定制企业交易、促销、Beta 测试 |
| 2 | 活动订阅 → 版本 | 标准的基于计划的功能访问 |
| 3 | 附加订阅 (Add-ons) | 单独购买的可选功能包 |
| 4 (最低) | 功能默认值 | 没有其他数据源适用时的后备选项 (Fallback) |

## 商业价值

| 面临挑战 | 没有 SCRIPE | 使用 SCRIPE 权益模块 |
| --- | --- | --- |
| 计划差异化 | 硬编码的 if/else 检查散布在代码各处 | 每个版本的自动化管道级别门控 |
| 企业级定制交易 | 需要为每个特殊情况部署代码 | 几秒钟内通过 API 实现基于租户的覆盖 |
| 使用限制 | 手动计数和验证 | QuotaCounter 自动执行 |
| 计划变更 | 风险极高的数据库迁移 | 实时升级/降级以及影响分析 |
| 功能发布 | 大规模部署会危及所有租户 | 灰度发布 (Canary) 和计划发布策略 |

> [!TIP]
> 权益模块已完全集成到 AstraFlow mediator 管道中。实现了 IRequireFeature 的命令将被自动进行门控检查 —— 您的业务逻辑将保持纯粹和聚焦。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/19-modules/entitlements)
- [功能管理 (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [商业许可与投资回报](../../commercial-docs/17-pricing)



---

# Stripe Connect 与平台佣金

租户入驻、自定义账户、拆分付款和平台佣金管理的详细文档。

通过由 Stripe Connect 提供支持的内置分成付款和佣金收取网关，即时将您的平台交易货币化。

## 为什么使用拆分付款？

通过 Stripe Connect 启用拆分付款具有巨大的商业价值。

### Globally 无摩擦计费

让您的租户接受全球客户付款，同时您自动保留您的分成。

### Shield 降低财务风险

资金流经 Stripe，避免了复杂的金融监管合规或第三方托管要求。

### TrendingUp 自动佣金

按交易收取百分比或固定费用，打造强大的持续性收入来源。

## 平台费拆分

租户处理的每笔交易都可以在网关级别进行拆分。例如，如果租户以 100 美元的价格售出服务，佣金为 5%，Stripe Connect 会将 95 美元分配给租户，并将 5 美元直接存入您的公司账户。

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [财务与货币化](../../commercial-docs/19-modules/marketplace)



---

# 版本与计划 (Editions & Plans)

使用 SCRIPE 强大的版本引擎来定义、管理和版本化您的 SaaS 产品计划。

版本是您的 SaaS 定价策略的构建块。每个版本将特定的一组功能值（布尔开关、数字限制、字符串配置）捆绑到一个命名的计划中，该计划可以通过订阅分配给租户。

## 什么是版本 (Editions)？

版本是一个命名的计划（例如“基础版”、“专业版”、“企业版”），它定义了功能值的特定组合。当租户订阅某个版本时，他们会自动获得该版本定义的精准功能访问权限 —— 不多也不少。

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## 系统版本 vs 零售版本 (Retail)

| 作用域 | 创建者 | 使用场景 |
| --- | --- | --- |
| 系统 (System) | 平台所有者（根租户） | 对所有租户可用的全局计划（基础、专业、企业版） |
| 零售 (Retail) | 经销商租户 | 为其子租户提供的定制计划（白标转售） |

## 溢出策略 (Overflow Policies)

当租户超出其版本限制时，溢出策略决定了后续行为。这可以在不破坏用户体验的情况下，创造自然的向上销售 (upsell) 路径。

### arrow-up 建议升级 (Suggest Upgrade)

当达到限制时，系统会返回指向溢出版本的升级建议 —— 从而创建无缝的向上销售路径。

### alert-triangle 硬性拦截 (Hard Block)

严格执行限制。命令将被拒绝，并带有明确的错误消息，指示当前计划的功能已达到容量上限。

## 版本控制与发布

版本控制允许您修改计划功能，而不会中断现有订阅者。创建具有更新功能值的新版本，然后选择您的发布策略。

| 策略 | 行为 | 最佳适用场景 |
| --- | --- | --- |
| 立即 (Immediate) | 所有已订阅租户立即更新 | Bug 修复，安全补丁 |
| 灰度 (Canary) | 基于百分比的逐步发布 | 功能实验，降低风险 |
| 计划 (Scheduled) | 在特定日期/时间部署 | 对齐产品发布节奏，计费周期 |

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> 版本永远不会从数据库中被真实删除 —— 它们被软删除 (soft-delete) 以保留订阅历史记录和审计跟踪。活动状态的订阅会完全阻止版本的删除。

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [订阅管理](../../commercial-docs/19-modules/entitlements)
- [商业许可与投资回报](../../commercial-docs/17-pricing)



---

# 订阅管理

租户订阅的完整生命周期管理，提供多币种定价、促销折扣、升级/降级影响分析、试用机制、过期处理以及全面的分析导出。

订阅是租户和版本之间的桥梁。它们定义了租户当前所在的计划、开始和过期时间，以及订阅生命周期发生变化时系统应如何表现。凭借内置的多币种定价和促销折扣跟踪，SCRIPE 提供了货币化所需的一切。

## 订阅生命周期

每个订阅都遵循一个明确定义的状态机。系统会自动强制执行有效的状态转换，并在每个阶段发出领域事件，以用于审计和集成目的。

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## 订阅类型

| 类型 | 持续时间 | 使用场景 |
| --- | --- | --- |
| 标准 (Standard) | 带有过期时间的固定期限 | 常规商业订阅 |
| 试用 (Trial) | 短期评估期 | 自动转换或过期的免费试用 |
| 附加 (Add-on) | 主订阅的补充 | 额外的功能包（例如：额外存储空间） |

## 关键操作

### plus-circle 分配订阅

将租户链接到具有开始日期、持续时间、货币、可选促销代码和自动续订配置的版本。

### arrow-up 计划升级 (Upgrade)

将租户移动到更高级别的版本。新功能立即可用，且可以调整订阅周期。

### arrow-down 计划降级 (Downgrade)

移动到较低级别的版本。系统提供完整的影响分析，在确认之前显示将丢失哪些功能。

### alert-triangle 影响分析

在任何降级操作之前，API 会返回受影响功能及当前使用量的详细分析 —— 防止意外的数据丢失。

## 过期行为

| 策略 | 行为 | 使用场景 |
| --- | --- | --- |
| 宽限期 (Grace Period) | 过期后 N 天内功能保持活动状态 | 给客户时间进行续订 |
| 立即拦截 (Immediate Block) | 订阅过期后立刻禁用功能 | 严格的配额执行 |
| 后备版本 (Fallback Edition) | 自动降级到默认（免费）版本 | 带有付费升级的免费增值 (Freemium) 模式 |

## 企业订阅管理

### file-text 不可变的收入审计跟踪

续订会创建新的订阅行，而不是覆盖现有记录。每个计费周期都保留锁定的价格，以确保精确的 MRR 趋势和财务审计。

### clock 智能促销过期管理

限时促销通过 PromotionExpiresAt 自动跟踪。续订时，过期的促销将被移除——新价格无缝生效。

### shield 竞态条件防护

每个订阅上的乐观并发戳可防止并行操作之间的冲突。企业级的数据完整性，无性能损失。

### check-circle 管道级别输入验证

所有 8 个订阅命令均受 FluentValidation 验证器保护，提供完全本地化的英语和阿拉伯语错误消息。

### link 跨模块管理员集成

订阅生命周期事件自动级联到身份管理。挂起时，所有租户管理员均被安全停用。恢复时，仅重新激活因挂起而停用的管理员。

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> 降级影响分析 API 是一款强大的销售留存工具。在客户进行降级前，准确向他们展示他们将失去什么 —— 从而创造自然的客户留存契机。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/19-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [企业级多租户](../../commercial-docs/12-enterprise)



---

# 功能管理 (Feature Management)

定义、分类和执行布尔、数字和字符串功能，具有自动配额跟踪和高性能缓存。

功能是权益系统的原子构建块。每个可以按计划进行开关、限制或配置的能力都被定义为一个“功能”。系统支持三种值类型、自动数据植入 (seeding) 以及实时配额执行。

## 功能值类型

每个功能都有一个特定的值类型，它决定了如何在版本和覆盖中对其进行评估、存储和执行。

| 类型 | 值 | 示例 | 执行机制 (Enforcement) |
| --- | --- | --- | --- |
| 布尔型 (Boolean) | true / false | ApiAccess, CustomDomain, SSO | 功能门控：允许或拦截 |
| 数字型 (Numeric) | 整数值 | MaxUsers: 50, StorageGB: 100 | QuotaCounter：超出时自动拒绝 |
| 字符串型 (String) | 自由文本 | SupportTier: 'Priority', Theme: 'dark' | 配置值，无强制执行机制 |

## 系统功能 vs 自定义功能

### lock 系统功能

在应用启动时预先植入。不可变且始终存在。定义平台的核心能力（例如 MaxUsers, ApiAccess）。

### edit 自定义功能

由管理员在运行时通过 API 创建。非常适合随着产品迭代而发展的模块专属功能。

## 自动配额执行

数字功能可以关联 QuotaCounter 实体以跟踪实时使用情况。当命令为数字功能实现 IRequireFeature 时，FeatureCheckBehavior 管道会自动将当前计数与允许的限制进行对比。

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## 高性能功能缓存

解析后的功能值按租户被积极地缓存，以确保零延迟的授权检查。每当版本、订阅或覆盖发生变化时，缓存都会自动失效。

### zap 亚毫秒级查询

解析的功能按租户缓存在内存中。管道检查只需几微秒即可完成，而不是几毫秒。

### refresh-cw 自动失效机制

对版本、订阅或覆盖的任何更改都会立即使受影响租户的功能缓存失效。

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> 系统功能在每次应用启动时会自动从代码中植入。这意味着您的功能目录与实际的代码库保持完美同步 —— 无需手动管理数据库。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/19-modules/entitlements)
- [基于租户的覆盖 (Overrides)](../../commercial-docs/19-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)



---

# 基于租户的覆盖 (Overrides)

无论租户订阅了何种计划，都可以为单个租户自定义功能值，提供完整的审计跟踪和可选的过期设置。

覆盖功能是一个“逃生舱”，它让您的权益系统足够灵活，以适应真实商业世界。企业交易、促销优惠、Beta 测试以及合规例外，都需要能够在不改变底层计划的情况下，按租户自定义功能。

## 解析优先级链

覆盖位于解析优先级链的顶端。当系统解析某个租户的功能值时，覆盖值始终胜出 —— 无论版本或默认值如何设置。

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## 真实商业场景

### briefcase 定制企业交易

一位世界 500 强客户的 Pro 计划需要 10,000 个用户，而通常上限是 500 个。设置一个覆盖即可 —— 无需更改代码，也无需定制版本。

### gift 促销升级

作为促销活动，为租户提供 30 天的 Premium 功能。设置一个带有过期时间的覆盖，在促销期结束后会自动还原。

### code Beta 功能访问

在向所有计划推出一项实验性功能之前，先为选定的租户启用它。在 Beta 测试期间，为特定租户覆盖该功能。

### clock 限时例外

监管合规要求可能需要临时开放功能权限。设置一个带有过期日期的覆盖 —— 系统会在过期后自动还原。

## 设置覆盖

通过一个简单的 API 调用即可设置覆盖。每个覆盖都包含功能、自定义值、可选的过期日期，以及用于审计的原因。

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## 审计跟踪

每一次的覆盖操作都会被全面审计。系统会跟踪谁设置了覆盖、设置的时间、之前的值以及提供的原因。

| 事件 | 追踪的数据 | 目的 |
| --- | --- | --- |
| 已创建覆盖 | 功能、租户、值、原因、操作者、时间戳 | 合规与问责 |
| 已更新覆盖 | 旧值、新值、原因、操作者 | 更改历史追踪 |
| 覆盖已过期/已移除 | 功能、租户、最终值、操作者 | 还原验证 |

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> 覆盖是您销售武器库中最强大的工具。它们让您的销售团队在几分钟内达成企业级交易 —— 而不需要等待工程团队的开发冲刺 (Sprint)。

---

## See Also

- [功能管理 (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [订阅管理](../../commercial-docs/19-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)



---

# [Billing & Payments]

### 💳 [Self-Service Checkout]

[Tenants subscribe and pay instantly via Stripe-hosted checkout — no manual invoice steps.]

### 📄 [Automated Invoicing]

[Every payment generates a numbered, downloadable invoice with line items and tax detail.]

### 🔁 [Smart Dunning]

[4-stage failed payment recovery with graduated emails, grace periods, and auto-fallback.]

### 📊 [Revenue Dashboard]

[Real-time MRR, ARR, churn rate, and platform health score from your billing data.]

### 🌍 [Multi-Currency]

[28 Stripe-supported currencies with zero-decimal and 3-decimal handling built in.]

### 🔗 [Payment Links]

[Enterprise sales? Generate Stripe Payment Links for custom deals without a checkout session.]

## [Three Checkout Modes]

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## [Automated Invoice Management]

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## [4-Stage Dunning Recovery]

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## [Revenue Analytics]

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## [Export Options]

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [订阅管理](../../commercial-docs/19-modules/entitlements)



---

# [Tenant Plans]

### 🏗️ [Visual Plan Builder]

[Tenant admins build subscription plans through a clean UI — no code required.]

### 🔑 [Feature Bundling]

[Attach unlimited key/value feature flags to each plan to control user capabilities.]

### 💰 [Flexible Pricing]

[Monthly, Yearly, Lifetime, and Free billing cycles with per-plan currency control.]

### 👥 [User Limits]

[Set maximum subscribers per plan or allow unlimited growth with -1 configuration.]

### ⏳ [Free Trials]

[Configure trial periods per plan — users get a trial before committing to a paid plan.]

### 🔒 [Tenant-Scoped]

[Plans are fully isolated per tenant — no visibility across tenants.]

## [What are Tenant Plans?]

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## [Plan Configuration]

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [[User Subscriptions]](../../commercial-docs/19-modules/entitlements)



---

# [User Subscriptions]

### 🔄 [Full Lifecycle]

[Free → Trial → Active → PastDue → Cancelled → Expired with automatic transitions.]

### 🤖 [Auto-Reconciliation]

[Daily background job handles trial expiry, auto-renewal, and expiration automatically.]

### 🎛️ [Feature Gating]

[UserFeatureCheckerService resolves which features each user can access based on their plan.]

### 👤 [Self-Service]

[Users can view their own subscription status via the /me endpoint.]

### 📋 [Audit Trail]

[Immutable Cancel+Replace pattern keeps a complete history per billing cycle.]

### 🔔 [Domain Events]

[Created, Cancelled, and Renewed events feed into webhook and notification systems.]

## [Subscription Lifecycle]

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## [Automatic Reconciliation]

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [[Tenant Plans]](../../commercial-docs/19-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)



---

# 财务与货币化

通过灵活的定价模型将第三方开发者集成货币化。

应用市场通过佣金、灵活的开发者定价和自动付款绑定实现货币化。

## 收益模型

选择符合您生态系统策略的商业条件。

| 佣金分成 | 定价灵活性 |
| --- | --- |
| ✅ 为所有付费列表配置百分比佣金。 | ✅ 支持免费、固定月费或按使用付费的模式。 |
| ✅ 对每笔购买交易应用固定交易费。 | ✅ 原生支持多货币开票。 |
| ✅ 在客户结账期间自动收取佣金。 | ✅ 完全托管的结账会话和自动开票。 |

## 分成付款与结算

使用 Stripe Connect，交易收益会立即拆分。平台佣金直接转入您的公司账户，剩余部分存入开发者余额，无需手动会计处理。

---

## See Also

- [应用市场](../../commercial-docs/19-modules/marketplace)
- [Stripe Connect 与平台佣金](../../commercial-docs/19-modules/entitlements)



---

# 应用市场

通过集成扩展商店发展您的平台生态系统。

SCRIPE 应用市场使您能够推出集成的扩展商店。客户可以发现、安装和购买第三方集成，从而提高平台效用。

## 核心商业优势

推出应用市场带来了显著的商业利益。

### TrendingUp 生态系统扩展

允许第三方开发者构建集成，增加您平台的价值。

### ShieldCheck 新的收入来源

通过对付费应用收取平台佣金来对开发者生态系统进行货币化。

### Zap 客户留存

客户将关键工具集成到其工作流中，从而提高平台粘性。

### Users 自动化入驻

自助服务开发者入驻和沙箱审核减少了管理开销。

---

## See Also

- [财务与货币化](../../commercial-docs/19-modules/marketplace)
- [企业模块目录](../../commercial-docs/11-platform)



---

# 插件系统

企业级可扩展性 — 安装经过认证的内部插件或具有完整生命周期管理的沙盒化应用市场插件。

SCRIPE 的插件系统在不损害安全性的情况下为您提供无限的可扩展性。平台团队可以发布经过认证的 Tier 1 插件，这些插件与进程内运行且具有完整的底层访问权限。第三方供应商可以发布运行在安全沙盒中的 Tier 2 插件 — 与您的核心数据隔离、具有限流并受审计。

## 商业价值

### puzzle 无限可扩展性

为 SCRIPE 扩展任何功能 — CRM 集成、AI 助手、分析仪表板 — 无需分叉核心代码库。

### shield-check 安全沙盒

Tier 2 插件被隔离在 REST 网关中。它们无法访问您的数据库、内部服务或其他租户。

### store 应用市场就绪

内置插件目录、安装/卸载生命周期以及为商业应用市场准备好的同意流。

### zap 快速集成

插件可以注入导航项、设置 UI 和后端服务，而无需对宿主应用程序进行任何更改。

### bar-chart 完整可审计性

Tier 2 插件进行的每一次 API 调用都会被记录，包含端点、耗时、状态码和时间戳。

### globe 支持 RTL 和多语言

插件 SDK 会自动将宿主的语言方向 (LTR/RTL) 和主题色推送给所有插件 iframe。

## Tier 1 对比 Tier 2

为每个用例选择合适的层级。Tier 1 用于您自己的认证插件；Tier 2 用于第三方应用市场集成。

| Tier 1 — 认证插件 | Tier 2 — 应用市场 |
| --- | --- |
| ✅ 进程内运行 — 零网络开销 | ✅ 沙盒隔离 — 无法访问宿主内部细节 |
| ✅ 完全访问 DI、数据库和事件 | ✅ 限流（每个安装 60 次请求/分钟） |
| ✅ 模块联邦前端（共享 React 包） | ✅ 带有 postMessage SDK 的 iframe 前端 |
| ✅ 提供干净注册的 IPluginStartup 契约 | ✅ 每个安装具有隔离的键值数据存储 |

## 谁能受益

插件系统为 SCRIPE 生态系统中的每个利益相关者创造价值。

| 角色 | 收益 |
| --- | --- |
| 平台运营商 | 在不修改核心的前提下扩展平台。为您的团队发布经过认证的 Tier 1 插件。 |
| 租户管理员 | 数分钟内安装并配置应用市场插件。控制为您的团队激活哪些插件。 |
| 第三方供应商 | 将您的产品发布为 Tier 2 插件。免费获得分发、生命周期管理和 Webhook 事件。 |
| 平台开发者 | 构建具有明确契约的插件 — Tier 1 使用 IPluginStartup，Tier 2 使用 postMessage SDK。没有未记录的钩子。 |

## 安全架构

插件系统在每一层都强制执行严格的安全边界 — 来源验证、API 密钥哈希、租户隔离和限流。

> [!NOTE]
> **默认安全**
> 
> Tier 2 插件绝不触碰您的数据库。所有 API 密钥均以 SHA-256 哈希形式存储。iframe 的 sandbox 属性可防止脚本注入。每次 postMessage 上的来源验证可防止欺骗。



---

