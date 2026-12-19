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

从源头消除架构衰退。SCRIPE CLI 确定性地执行复杂的全栈脚手架操作——从隔离的 Entity Framework 聚合到类型极其严格的 Vite + TanStack Router Zustand 状态库，所有内容的编译都在物理上绝对符合严格的整洁架构设计原语。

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
[SYS] Compiling 111 Handlebars Execution Matrices (@scripe/codegen)...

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
  
✓ Created Vite + TanStack Router Frontend [EnterpriseBilling.UI]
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
| 连接路由 | 1 个入口点 | TanStack Router 布局和动态数据连接器。 |

## 不受限制的模板扩展性

SCRIPE 坚决拒绝僵化的生成限制。整个内部架构由 66 个高度可配置的 Handlebars 模板驱动，使您的首席架构师能够在细粒度级别覆盖渲染行为。生成的每个字节都完全由您掌控。

- 66 个独立的 Handlebars 文件规定了精确的语法布局。
- 在数学上强制执行整洁架构，从物理上消除开发人员的偏离。
- 完全消除编写样板代码的认知负荷。
- REST 端点立即被注入严格的租户级加密。
- 通过严格的 scripe.config.json 架构进行细粒度控制。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/25-developer)
- [API 设计与架构](../../commercial-docs/25-developer)

