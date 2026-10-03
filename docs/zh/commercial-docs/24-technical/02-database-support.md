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

- [性能基准测试](../../commercial-docs/24-technical)
- [抽象的存储基础架构](../../commercial-docs/24-technical)

