# От Настройки Разработчика до Запуска Предприятия

Полное пошаговое руководство от запуска SCRIPE CLI и инструментов разработчика до первой конфигурации тенанта и корпоративного брендинга.

Добро пожаловать в руководство SCRIPE по развертыванию от разработки до продакшена. Мы пройдем шаги локальной настройки, изучения OpenAPI и запуска тенанта.

> [!TIP]
> **Стек Разработчика Enterprise**
> 
> Все сервисы SCRIPE изначально поддерживают строгую мультиарендность, авторизацию Zero-Trust и неизменяемый аудит.

## Шаг 1: CLI Разработчика и Локальный Запуск

Инициализируйте локальную инфраструктуру в Docker, загрузите начальные данные и запустите фронтенд и бэкенд.

<!-- Terminal -->
```bash
# 1. Clone the repository and initialize environment configurations
git clone https://github.com/scripe/scripe.git && cd scripe

# 2. Run developer bootstrap to spin up PostgreSQL, Redis, MinIO & RabbitMQ
scripe dev init --with-infrastructure

# 3. Apply baseline database schema migrations across all modular monolith layers
scripe dev db migrate

# 4. Start frontend and backend concurrently with hot reloading
scripe dev start
```

## Шаг 2: Swagger, API Playground и Утилиты CLI

Используйте документацию Swagger UI, спецификации OpenAPI и эндпоинты проверки жизнеспособности сервисов.

### Terminal CLI для Разработчиков

Консольная утилита для выполнения миграций, сидирования данных и инспекции тенантов.

### Code Интерфейс Swagger UI

Интерактивная документация OpenAPI 3.0 по всем REST эндпоинтам системы.

### Activity Проверки Здоровья Системы

Глубокая диагностика доступности баз данных PostgreSQL, Redis и очередей RabbitMQ.

<!-- Health Verification Probe -->
```bash
# Inspect cluster readiness and individual component health
curl -X GET http://localhost:5000/health/ready

# Response:
# {
#   "status": "Healthy",
#   "totalDuration": "00:00:00.0124",
#   "entries": {
#     "postgres": { "status": "Healthy", "duration": "00:00:00.003" },
#     "redis": { "status": "Healthy", "duration": "00:00:00.001" },
#     "rabbitmq": { "status": "Healthy", "duration": "00:00:00.002" },
#     "minio": { "status": "Healthy", "duration": "00:00:00.004" }
#   }
# }
```

## Шаг 3: Первый Вход Супер-Администратора и MFA

Авторизуйтесь с учетными данными по умолчанию и настройте обязательную двухфакторную аутентификацию.

> [!WARNING]
> **Требование Безопасности**
> 
> Учетные записи супер-администраторов требуют обязательной привязки TOTP перед доступом к настройкам тенанта.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Предварительное Условие: Создание Коммерческих Планов и Матрицы Функций

Перед созданием любого тенанта модуль Entitlements требует наличия хотя бы одного тарифного Плана (Edition). План задает функциональные флаги, квоты ресурсов и стоимость подписки. Тенант не может существовать без привязки к тарифному плану.

<!-- Create Commercial Edition (POST /api/v1/entitlements/editions) -->
```json
{
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "description": "Full access to multi-campus venue operations, dynamic surge pricing, double-entry ledger, and workforce HRMS.",
  "monthlyPrice": 599.00,
  "annualPrice": 5990.00,
  "currency": "USD",
  "features": [
    { "key": "venue.operations", "isEnabled": true },
    { "key": "catalog.pricing", "isEnabled": true },
    { "key": "finance.ledger", "isEnabled": true },
    { "key": "hrms.workforce", "isEnabled": true },
    { "key": "customfields.encrypted", "isEnabled": true },
    { "key": "compliance.dsr", "isEnabled": true }
  ],
  "quotas": {
    "maxVenues": 50,
    "maxCoaches": 500,
    "maxMonthlyBookings": 50000,
    "storageGb": 500
  }
}
```

<!-- Edition Response Output (Copy editionId for Step 4) -->
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "status": "Active",
  "createdAt": "2026-10-03T12:00:00Z"
}
```

## Шаг 4: Инициализация Организации и Тенанта

Создайте корневой тенант, настройте адреса slug, персональные домены и границы изоляции данных.

<!-- Tenant Provisioning Payload (POST /api/v1/tenancy/tenants) -->
```json
{
  "name": "Acme Athletics Worldwide",
  "identifier": "acme-athletics",
  "customDomain": "portal.acmeathletics.com",
  "editionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "adminEmail": "director@acmeathletics.com",
  "timeZone": "America/New_York",
  "currency": "USD",
  "isolationMode": "SharedDatabaseTenantSchema"
}
```

## Шаг 5: Построение 5-Уровневой Организационной Иерархии

Организуйте корпоративную структуру тенанта: Организация, Бизнес-подразделения, Департаменты, Центры затрат и Команды с помощью модуля Organization Core.

<!-- Organization Core Topology (POST /api/v1/organization-core/topology) -->
```json
{
  "organization": {
    "name": "Acme Global Sports Corporation",
    "businessUnits": [
      {
        "name": "North American Athletics",
        "code": "BU-NA",
        "departments": [
          {
            "name": "East Coast Facilities",
            "costCenters": [
              {
                "code": "CC-NY-ARENA",
                "budgetAmount": 1500000.00,
                "teams": [
                  { "name": "Facility Maintenance Team", "leadEmail": "ops.lead@acmeathletics.com" },
                  { "name": "Coaching & Training Staff", "leadEmail": "coaching.head@acmeathletics.com" }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## Шаг 6: Корпоративный Брендинг и Настройка Страницы Входа

Загрузите логотипы, настройте цветовую палитру и опубликуйте кастомный макет страницы входа через встроенный Studio Theme Builder.

<!-- Tenant Studio Branding (PUT /api/v1/tenancy/branding) -->
```json
{
  "primaryColorHex": "#0ea5e9",
  "accentColorHex": "#f59e0b",
  "logoLightUrl": "https://assets.acmeathletics.com/brand/logo-light.svg",
  "logoDarkUrl": "https://assets.acmeathletics.com/brand/logo-dark.svg",
  "fontFamily": "Inter, system-ui, sans-serif",
  "borderRadius": "0.5rem",
  "loginLayout": "SplitPanelWithHeroImage",
  "customCssTokens": {
    "--brand-gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)"
  }
}
```

---

## See Also

- [Быстрый старт](../../technical-docs/01-get-started)
- [Аутентификация](../../technical-docs/03-module-identity)
- [Мультитенантность (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Конфигурация корпоративной платформы (appsettings.json)](../../technical-docs/23-infrastructure)

