# Быстрый старт

Запустите SCRIPE локально менее чем за 5 минут: бэкенд, фронтенд и проверка работоспособности.

В этом руководстве показано, как запустить API-сервер бэкенда и сервер разработки фронтенда, а затем проверить их работу с помощью health-чеков и API-тестов.

## Запуск бэкенда

### Step 1: Восстановление зависимостей

Восстановите все пакеты NuGet для решения.

```bash
cd SCRIPE-Backend
dotnet restore
```

### Step 2: Применение миграций

Выполните миграции Entity Framework для создания или обновления схемы базы данных.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: Запуск API-сервера

Запустите API-сервер бэкенда на https://localhost:5035.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> API-сервер запустится на https://localhost:5035 по умолчанию. Интерфейс Swagger доступен по адресу /swagger в режиме разработки.

## Запуск фронтенда

### Step 1: Установка зависимостей

Установите все зависимости npm, используя pnpm для более быстрой установки.

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: Настройка окружения

Создайте файл .env.local с URL-адресом API и именем приложения.

<!-- .env.local -->
```bash
# .env.local
VITE_API_URL=http://localhost:5035/api
VITE_APP_NAME=SCRIPE
```

### Step 3: Запуск Dev-сервера

Запустите сервер разработки Vite + TanStack Router на http://localhost:3000.

```bash
pnpm dev
```

## Учетные данные по умолчанию

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@scripe.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> Немедленно измените эти пароли в продакшене! Учетные данные по умолчанию добавляются при миграции базы данных и должны использоваться только для локальной разработки.

## Проверка установки

После запуска обоих серверов проверьте установку с помощью этих проверок.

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

## SCRIPE CLI

Инструмент интерфейса командной строки SCRIPE (scripe-cli) предоставляет команды скаффолдинга для генерации модулей, сущностей, команд, запросов и многого другого. Он автоматически следует конвенциям архитектуры проекта.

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

- [Предварительные требования](../../technical-docs/01-get-started)
- [Структура проекта](../../technical-docs/01-get-started)

