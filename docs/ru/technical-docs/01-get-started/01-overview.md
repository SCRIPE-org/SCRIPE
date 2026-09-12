# Обзор

Введение в архитектуру, возможности и технологический стек платформы SCRIPE Enterprise.

SCRIPE — это готовая к продакшену Enterprise-платформа, построенная на архитектуре модульного монолита. Она предоставляет всё необходимое для создания масштабируемых бизнес-приложений: аутентификацию, авторизацию, мультитенантность, аудит, события в реальном времени и комплексную панель администратора — всё «из коробки». Платформа работает как единый бинарный файл, который можно развернуть как монолит или декомпозировать на микросервисы без изменения кода.

### layers Модульный монолит

Изолированные модули с четкими границами: разрабатывайте, тестируйте и развертывайте независимо. Один бинарник, гибкое развертывание.

### zap CQRS + SCRIPE mediator

Разделение команд и запросов с 4-этапным пайплайном: валидация, проверка функций (feature gating), кэширование и мониторинг производительности.

### shield Безопасность Enterprise-уровня

Единый механизм контроля доступа на основе политик (PBAC), объединяющий RBAC, GBAC и ABAC. Включает 2FA, ограничения на уровне полей, лимитирование запросов (rate limiting) и неизменяемые журналы аудита.

### users Мультитенантность

Изоляция данных тенантов на уровне строк с помощью глобальных фильтров запросов EF Core. Настройки для каждого тенанта, брендирование и области видимости данных.

### database Гибкая база данных

Переключайтесь между SQL Server, PostgreSQL или Oracle. Запускайте все модули в одной общей базе данных (режим Single) или предоставьте каждому модулю собственную базу данных (режим Multi) — управляется одним параметром конфигурации.

### rocket Гибкое развертывание

Развертывание в виде монолита, микросервисов или гибридной архитектуры через одну переменную среды MODULE_NAME.

### key Корпоративный SSO и Поставщик Идентификации

Нативный поставщик идентификации OIDC/OAuth2, обеспечивающий единый вход в систему (SSO) во всей вашей экосистеме. Выступайте в качестве основного IDP (как Keycloak), бесшовно управляя внешними клиентскими приложениями.

## Топология архитектуры

SCRIPE работает в трех режимах развертывания, полностью управляемых одной переменной среды. Один и тот же скомпилированный бинарный файл может работать как монолит (все модули), микросервис (один модуль) или API-шлюз (обратный прокси YARP).

**System Architecture**

```mermaid
graph TD
    client(["Client (Next.js 16)"])
    gateway(["API Gateway (YARP)"])
    host["Host Layer — Program.cs"]
    middleware{{"10 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 3 Behaviors"])
    domain(["Domain Layer — 15 Entities"])
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## Режимы развертывания

Переменная среды MODULE_NAME определяет, какие модули загружаются при запуске. Если она пуста, регистрируются все модули (режим монолита). Если указано имя модуля, загружается только он (режим микросервиса). Значение 'Gateway' активирует обратный прокси YARP.

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway role | YARP proxy only, no business controllers | Edge routing when ServiceDiscovery is configured |
| MODULE_NAME=Identity | Composite server role | Identity + Entitlements services, Auth/signup controllers | Auth and self-service signup host |
| MODULE_NAME=Entitlements | Server role | Entitlements services and controllers | Platform billing and feature control |
| MODULE_NAME=Compliance | Server role | Compliance services and controllers | Compliance API host |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// MODULE_NAME is resolved as a server role.
// Identity/Auth roles intentionally load Identity + Entitlements for signup.
// Gateway loads no business modules and only maps YARP when ServiceDiscovery exists.
```

## Технологический стек

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | AstraFlow mediator | 12+ | Command/Query separation |
| Validation | FluentValidation | 11+ | Request validation pipeline |
| ORM | Entity Framework Core | 10 | Multi-database O/R mapping |
| Caching | IMemoryCache + Redis | — | L1/L2 cache layers |
| Real-time | SignalR | 10 | WebSocket hubs for live data |
| Background Jobs | Hangfire | 1.8+ | Recurring and fire-and-forget jobs |
| Frontend Framework | Next.js | 16 (App Router) | Server/Client hybrid rendering |
| UI Library | Shadcn/ui + Radix | — | Accessible component primitives |
| State Management | TanStack Query + Zustand | v5 / v5 | Server state + client state |
| Styling | Tailwind CSS + CSS Modules | 4 | Utility-first with scoped styles |
| Localization | Custom LanguageProvider | — | 7-language RTL/LTR support |

## Порядок регистрации сервисов

Порядок регистрации сервисов в Program.cs имеет важное архитектурное значение. Изменение порядка может вызвать ошибки во время выполнения. Базовая инфраструктура должна регистрироваться до модулей, а SCRIPE mediator требует предварительного сбора сборок модулей.

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddScripeObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | AstraFlow mediator + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> НЕ меняйте порядок регистрации сервисов в Program.cs. AddCoreInfrastructure должен идти перед модулями (они зависят от ICurrentUser), а AddCoreApplication — после модулей (SCRIPE mediator нужны их сборки).

## Профили окружения

| Environment | Config File | Features |
| --- | --- | --- |
| Development | [appsettings.Development.json] | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle | [appsettings.Oracle.example.json] | Oracle provider configuration |
| PostgreSQL | [appsettings.PostgreSQL.example.json] | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: SCRIPE_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> Загружаются только переменные среды, начинающиеся с SCRIPE_. Например, SCRIPE_ConnectionStrings__DefaultConnection переопределяет строку подключения. Двойное подчеркивание (__) представляет вложенность в JSON.

---

## See Also

- [Предварительные требования](../../technical-docs/01-get-started)
- [Быстрый старт](../../technical-docs/01-get-started)
- [Обзор архитектуры](../../technical-docs/02-architecture)

