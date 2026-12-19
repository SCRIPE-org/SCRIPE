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

在 https://localhost:5035 启动后端 API 服务器。

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> API 服务器默认在 https://localhost:5035 启动。在开发模式下，可通过 /swagger 访问 Swagger UI。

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
VITE_API_URL=http://localhost:5035/api
VITE_APP_NAME=SCRIPE
```

### Step 3: 启动开发服务器

在 http://localhost:3000 启动 Vite + TanStack Router 开发服务器。

```bash
pnpm dev
```

## 默认凭据

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@scripe.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> 请在生产环境中立即更改这些密码！默认凭据由数据库迁移种子数据生成，仅应用于本地开发。

## 验证安装

一旦两个服务器都在运行，请使用以下检查验证安装是否成功。

#### Health Check

```bash
curl https://localhost:5035/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5035/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5035/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@scripe.com","password":"Admin@123"}'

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
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [环境要求](../../technical-docs/01-get-started)
- [项目结构](../../technical-docs/01-get-started)

