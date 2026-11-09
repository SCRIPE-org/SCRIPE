# Документация Code App

Полное архитектурное руководство и руководство по эксплуатации для codeApp в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для codeApp с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    ctrl(["Узел Ctrl"])
    handler(["Узел Handler"])
    repo{{"Узел Repo"}}
    db(["Узел Db"])
    ctrl -->|"Переход Send"| handler
    handler -->|"Переход Query"| repo
    repo -->|"Переход Persist"| db
```

**Интерактивная симуляция CLI и терминала**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
Движок SCRIPE: Успешно выполнено для [Dto]. Сгенерированные артефакты проверены без предупреждений.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
Движок SCRIPE: Успешно выполнено для [Repo]. Сгенерированные артефакты проверены без предупреждений.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
Движок SCRIPE: Успешно выполнено для [Ctrl]. Сгенерированные артефакты проверены без предупреждений.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
Движок SCRIPE: Успешно выполнено для [Job]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Code App

### Команда NewDto

Генерирует записи DTO запросов и ответов с атрибутами System.Text.Json и гарантией неизменяемости.

<!-- Syntax & Example -->
```bash
$ scripe new-dto <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-dto Billing Invoice -p "Title:string,Amount:decimal,DueDate:datetime"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type pairs |
| --dry-run | boolean | false | Preview DTO files |

### Команда NewMapper

Генерирует функции маппинга с нулевым выделением памяти, преобразующие DTO в сущности домена и обратно.

<!-- Syntax & Example -->
```bash
$ scripe new-mapper <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-mapper Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity to map between DTO and Domain Entity |
| --dry-run | boolean | false | Preview mapping rules |

### Команда NewRepo

Реализует интерфейс репозитория с использованием EF Core DbSet с кэшированием запросов и фильтрами мягкого удаления.

<!-- Syntax & Example -->
```bash
$ scripe new-repository <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-repository Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for repository interface and EF implementation |
| --dry-run | boolean | false | Preview repository files |

### Команда NewService

Создает службу приложений домена, реализующую бизнес-оркестрацию между сущностями и Outbox.

<!-- Syntax & Example -->
```bash
$ scripe new-service <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-service Billing TaxCalculatorService
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Application service class name |
| --dry-run | boolean | false | Preview service implementation |

### Команда NewCtrl

Генерирует API-контроллер ASP.NET Core с REST CRUD глаголами, атрибутами авторизации PBAC и диспетчеризацией AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe new-controller <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-controller Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for RESTful CRUD controller |
| --dry-run | boolean | false | Preview controller code |

### Команда NewJob

Генерирует фоновый воркер IAutoRegisteredJob с настраиваемым расписанием cron и поддержкой токена отмены.

<!-- Syntax & Example -->
```bash
$ scripe new-job <module> <name> -s "<cron>" [--dry-run]

# Real-world usage:
$ scripe new-job Billing InactiveInvoicePruner -s "0 3 * * *"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Job name implementing IAutoRegisteredJob |
| -s, --schedule <cron> | string (cron) | 0 3 * * * | Standard 5-part cron expression for execution timing |
| --dry-run | boolean | false | Preview job class and DI registration |

### Команда NewSeeder

Создает сидеры базы данных для эталонных данных продакшена, тестовых выборок или фикстур.

<!-- Syntax & Example -->
```bash
$ scripe new-seeder <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-seeder Billing DefaultTaxRatesSeeder
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Database seeder class name implementing ICustomSeeder |
| --dry-run | boolean | false | Preview seeder class |

### Команда NewMiddleware

Создает промежуточное ПО конвейера ASP.NET Core с автоматической регистрацией в контейнере DI в Program.cs.

<!-- Syntax & Example -->
```bash
$ scripe new-middleware <name> [--wire] [--stage <stage>] [--dry-run]

# Real-world usage:
$ scripe new-middleware RateLimitEnforcer --wire --stage security
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Middleware class name (e.g., RateLimitEnforcer) |
| --wire | boolean | false | Automatically inject middleware into ASP.NET Core MiddlewarePipeline.cs |
| --stage <stage> | early | security | tenant | ratelimiting | routing | routing | Pipeline execution order stage |
| --dry-run | boolean | false | Preview middleware and pipeline modifications |

> [!NOTE]
> **Документация Code App**
> 
> Полное архитектурное руководство и руководство по эксплуатации для codeApp в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

