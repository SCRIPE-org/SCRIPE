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
| 单元测试 (后端) | xUnit + AwesomeAssertions | 领域层 + 应用层 | 每次 commit |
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

触发海量的 Playwright 浏览器集群。无头 (Headless) Chromium 工作进程无情地蹂躏编译好的 Vite + TanStack Router UI，积极地与每个 React 组件进行交互，以最终验证端到端的用户旅程。

> [!TIP]
> 架构指令：不要追求虚荣的指标。对核心领域实体和 CQRS 处理程序强制执行绝对 100% 的覆盖率基准，并利用 Playwright UI 集群来覆盖表现层。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/25-developer)
- [CI/CD 与 DevOps 自动化](../../commercial-docs/26-integration)

