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

## [commercial.technologyStack.multiDbTitle]

[commercial.technologyStack.multiDbContent]

| [commercial.technologyStack.tblMultiDbHeader1] | [commercial.technologyStack.tblMultiDbHeader2] | [commercial.technologyStack.tblMultiDbHeader3] |
| --- | --- | --- |
| [commercial.technologyStack.tblMultiDbR1C1] | [commercial.technologyStack.tblMultiDbR1C2] | [commercial.technologyStack.tblMultiDbR1C3] |
| [commercial.technologyStack.tblMultiDbR2C1] | [commercial.technologyStack.tblMultiDbR2C2] | [commercial.technologyStack.tblMultiDbR2C3] |
| [commercial.technologyStack.tblMultiDbR3C1] | [commercial.technologyStack.tblMultiDbR3C2] | [commercial.technologyStack.tblMultiDbR3C3] |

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

