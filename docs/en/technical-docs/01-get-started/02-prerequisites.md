# Prerequisites

Required tools, database setup, and environment configuration for development.

Before you begin developing with SCRIPE, ensure your development machine has the required tools installed. This page covers exact version requirements, database support, step-by-step setup, and Docker quickstart.

## Required Tools

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## Database Support

SCRIPE supports three database providers out of the box: SQL Server, PostgreSQL, and Oracle. The provider is configured via Database.Provider in appsettings.json. Additionally, the Database.Mode setting controls database isolation: 'Single' puts all module tables in one shared database, while 'Multi' (default) allows each module to have its own database with separate connection strings.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

> [!TIP]
> For local development, SQL Server with Docker is the fastest setup. Use the Docker Compose file below to spin up SQL Server and Redis in seconds.

## Environment Setup

### Step 1: Verify Tool Versions

Ensure all required tools are installed and meet the minimum version requirements.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: Clone the Repository

Clone the monorepo with Git submodules for both backend and frontend.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: Configure Connection String

Update the database connection string to point to your local database instance.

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

### Step 4: Backend Setup

Restore NuGet packages and apply Entity Framework migrations to create the database schema.

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Frontend Setup

Install npm dependencies and create your local environment configuration file.

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## Docker Quickstart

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
> The Docker Compose file above sets up SQL Server 2022 and Redis 7 for local development. The scripe-api service builds from the backend Dockerfile and connects to both services automatically.

---

## See Also

- [Overview](../../technical-docs/01-get-started)
- [Quick Start](../../technical-docs/01-get-started)

