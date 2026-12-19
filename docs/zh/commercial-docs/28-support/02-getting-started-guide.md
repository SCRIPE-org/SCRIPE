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

确保您的开发机器上已安装并可全局访问 .NET 10 SDK、Node.js 20+ 以及您首选的 Docker 引擎。

### Step 2: 2. 自动化引导启动

执行专有的 SCRIPE 初始化脚本。这会自动配置本地开发证书、执行初始的 EF Core 迁移并生成根超级管理员 (SuperAdmin) 租户。

### Step 3: 3. 并发服务启动

使用提供的 Docker Compose 拓扑或原生的 IDE 启动配置文件，并发启动后端 API 和 Vite + TanStack Router 前端。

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
├── SCRIPE-Frontend/         # Vite + TanStack Router frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # TanStack Router
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## 环境初始化

| 字段 | 值 |
| --- | --- |
| 管理员邮箱 | admin@scripe.com |
| 密码 | Admin@123 |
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

- [文档与技术培训](../../commercial-docs/28-support)
- [常见问题 (FAQ)](../../commercial-docs/28-support)

