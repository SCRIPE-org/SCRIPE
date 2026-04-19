---
title: "Prerequisites"
description: "Required tools, database setup, and environment configuration for development."
category: "get-started"
order: 2
last_updated: "2026-02-19"
lang: "en"
slug: "get-started/prerequisites"
health_score: 60
health_grade: "Good"
---

# Prerequisites

Required tools, database setup, and environment configuration for development.

Before you begin developing with NEXORA, ensure your development machine has the required tools installed. This page covers exact version requirements, database support, step-by-step setup, and Docker quickstart.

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

NEXORA supports three database providers out of the box: SQL Server, PostgreSQL, and Oracle. The provider is configured via Database.Provider in appsettings.json. Additionally, the Database.Mode setting controls database isolation: 'Single' puts all module tables in one shared database, while 'Multi' (default) allows each module to have its own database with separate connection strings.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | Microsoft.EntityFrameworkCore.SqlServer |
| PostgreSQL | 14+ | DefaultConnection | Npgsql.EntityFrameworkCore.PostgreSQL |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | Microsoft.EntityFrameworkCore.Sqlite |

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
git clone https://github.com/seifmoustafa/NEXORA.git
cd NEXORA
git submodule update --init --recursive
```

### Step 3: Configure Connection String

Update the database connection string to point to your local database instance.

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=NEXORA;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: Backend Setup

Restore NuGet packages and apply Entity Framework migrations to create the database schema.

<!-- Backend setup -->
```bash
cd NEXORA-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Frontend Setup

Install npm dependencies and create your local environment configuration file.

<!-- Frontend setup -->
```bash
cd NEXORA-Frontend
pnpm install
cp .env.example .env.local
```

## Docker Quickstart

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  nexora-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - nexora-data:/var/opt/mssql

  nexora-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  nexora-api:
    build:
      context: ./NEXORA-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=nexora-db;Database=NEXORA;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - nexora-db
      - nexora-redis

volumes:
  nexora-data:
```

> [!NOTE]
> The Docker Compose file above sets up SQL Server 2022 and Redis 7 for local development. The nexora-api service builds from the backend Dockerfile and connects to both services automatically.

---

## See Also

- [Overview](../../technical-docs/01-get-started)
- [Quick Start](../../technical-docs/01-get-started)

