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
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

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

