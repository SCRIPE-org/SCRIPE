# Руководство по развертыванию Enterprise

От git clone до продакшена. Исчерпывающий, пошаговый мастер-класс по развертыванию архитектурной базы SCRIPE.

Time-to-value (время до получения ценности) — это единственная метрика, которая имеет значение. Это исчерпывающее руководство ускорит вашу инженерную команду от пулла репозитория до успешного выполнения первого аутентифицированного API-вызова к полностью заполненной (seeded) базе данных менее чем за 15 минут.

## Системные требования (Prerequisites)

| Инструмент | Версия | Назначение |
| --- | --- | --- |
| .NET SDK | 10.0+ | Backend разработка |
| Node.js | 20 LTS+ | Frontend разработка |
| Git | 2.40+ | Контроль версий + подмодули |
| IDE | VS Code / Rider / VS 2022 | Написание кода и отладка |
| Docker (опционально) | 24+ | Контейнеризированная разработка и развертывание |
| База данных | SQL Server / PostgreSQL / Oracle | Хранение данных (SQLite для dev) |

## 15-минутный Quick Start

### Step 1: 1. Проверка Toolchain (набора инструментов)

Убедитесь, что .NET 10 SDK, Node.js 20+ и ваш предпочитаемый Docker engine установлены и глобально доступны на вашей машине разработки.

### Step 2: 2. Автоматизированный Bootstrapping

Выполните проприетарный скрипт инициализации SCRIPE. Он автоматически сгенерирует локальные сертификаты разработчика, выполнит первичные EF Core миграции и посеет (seed) корневого SuperAdmin тенанта.

### Step 3: 3. Конкурентный запуск сервисов

Запустите backend API и Vite + TanStack Router frontend одновременно, используя предоставленную топологию Docker Compose или нативные профили запуска в вашей IDE.

### Step 4: 4. Криптографическая аутентификация

Пройдите аутентификацию через Swagger UI или коллекцию Postman, используя сгенерированные учетные данные SuperAdmin, чтобы получить ваш первый JWT.

### Step 5: 5. Генерация модуля

Используйте SCRIPE CLI, чтобы немедленно сгенерировать ваш первый кастомный бизнес-модуль, бесшовно расширяя базовую архитектуру.

## Скаффолдинг вашего первого Bounded Context

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## Топология решения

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

## Инициализация окружения

| Поле | Значение |
| --- | --- |
| Admin Email | admin@scripe.com |
| Пароль | Admin@123 |
| Дефолтный тенант | Root Tenant |
| API URL | http://localhost:5000 |
| Frontend URL | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> Важно: Никогда не коммитьте чувствительные строки подключения (connection strings) или JWT-секреты в систему контроля версий. Всегда используйте Azure Key Vault, AWS Secrets Manager или HashiCorp Vault для продакшен-развертываний.

## Архитектурные следующие шаги

1. Настройте вашего провайдера БД в appsettings.json
2. Настройте параметры email для доставки уведомлений
3. Создайте своего первого тенанта через панель администратора
4. Добавьте кастомные роли и разрешения
5. Создайте свой первый бизнес-модуль с помощью CLI
6. Изучите полную техническую документацию для глубокого погружения

---

## See Also

- [Документация и техническое обучение](../../commercial-docs/28-support)
- [FAQ](../../commercial-docs/28-support)

