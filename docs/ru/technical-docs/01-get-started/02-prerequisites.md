# Предварительные требования

Необходимые инструменты, настройка базы данных и конфигурация среды для разработки.

Перед началом разработки с NEXORA убедитесь, что на вашем компьютере установлены необходимые инструменты. Эта страница охватывает точные требования к версиям, поддержку баз данных, пошаговую настройку и быстрый старт через Docker.

## Необходимые инструменты

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## Поддержка баз данных

NEXORA «из коробки» поддерживает три провайдера баз данных: SQL Server, PostgreSQL и Oracle. Провайдер настраивается через Database.Provider в appsettings.json. Кроме того, параметр Database.Mode управляет изоляцией баз данных: 'Single' размещает все таблицы модулей в одной общей базе, а 'Multi' (по умолчанию) позволяет каждому модулю иметь собственную базу данных с отдельными строками подключения.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

> [!TIP]
> Для локальной разработки SQL Server с Docker — самая быстрая настройка. Используйте файл Docker Compose ниже, чтобы развернуть SQL Server и Redis за считанные секунды.

## Настройка среды

### Step 1: Проверка версий инструментов

Убедитесь, что все необходимые инструменты установлены и соответствуют минимальным требованиям к версиям.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: Клонирование репозитория

Клонируйте монорепозиторий с Git-подмодулями для бэкенда и фронтенда.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/NEXORA.git
cd NEXORA
git submodule update --init --recursive
```

### Step 3: Настройка строки подключения

Обновите строку подключения к базе данных, чтобы она указывала на вашу локальную БД.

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

### Step 4: Настройка бэкенда

Восстановите пакеты NuGet и примените миграции Entity Framework для создания схемы базы данных.

<!-- Backend setup -->
```bash
cd NEXORA-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Настройка фронтенда

Установите зависимости npm и создайте файл локальной конфигурации окружения.

<!-- Frontend setup -->
```bash
cd NEXORA-Frontend
pnpm install
cp .env.example .env.local
```

## Быстрый старт с Docker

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
> Файл Docker Compose настраивает SQL Server 2022 и Redis 7 для локальной разработки. Сервис nexora-api собирается из Dockerfile бэкенда и автоматически подключается к обоим сервисам.

---

## See Also

- [Обзор](../../technical-docs/01-get-started)
- [Быстрый старт](../../technical-docs/01-get-started)

