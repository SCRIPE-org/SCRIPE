# Фоновые задачи (Background Jobs)

Автоматически обнаруживаемые, независимые от провайдера (Native, Hangfire, Quartz.NET) повторяющиеся задачи — 31 задача в 6 модулях, без ручного связывания.

Система фоновых задач SCRIPE построена на принципе: написать один раз, запустить на любом провайдере. Каждая задача реализует интерфейс IAutoRegisteredJob и автоматически обнаруживается при запуске. Переключение между Native, Hangfire или Quartz — это просто изменение конфигурации в appsettings.json, без необходимости изменения кода.

## Обзор архитектуры

При запуске BackgroundJobsConfiguration считывает активный провайдер из appsettings.json и вызывает GetServices<IAutoRegisteredJob>() для обнаружения каждой зарегистрированной задачи из DI-контейнера. Для каждой задачи проверяется переопределение настроек (appsettings), разрешаются Enabled и CronExpression, затем задача планируется с использованием API провайдера. Сама задача не содержит кода, специфичного для провайдера.

```mermaid
graph TD
    config(["[RU] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [RU] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[RU] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [RU] Reads provider, discovers all jobs, schedules them
    discovery{{"[RU] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [RU] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[RU] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [RU] Uses CronExpression from appsettings override or job default
    execute["[RU] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [RU] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[RU] drives"| startup
    startup -->|"[RU] triggers"| discovery
    discovery -->|"[RU] for each job"| schedule
    schedule -->|"[RU] on cron tick"| execute
```

## Контракт IAutoRegisteredJob

Каждая повторяющаяся фоновая задача в SCRIPE реализует один интерфейс: IAutoRegisteredJob. Это весь контракт — три свойства и один метод. Интерфейс намеренно исключает любые концепции, специфичные для провайдера (никаких атрибутов Hangfire или аннотаций Quartz). Задача ничего не знает о провайдере, который ее запускает.

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## Регистрация DI — критический шаблон из двух строк

Каждая задача требует ровно двух регистраций DI в файле DependencyInjection.cs ее модуля. Отсутствие второй строки делает задачу полностью невидимой для всех провайдеров — она никогда не будет обнаружена или запланирована, и при этом не будет никаких ошибок или предупреждений.

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **Никогда не пропускайте строку 2**
> 
> Делегат фабрики IAutoRegisteredJob (Строка 2) — это то, что обеспечивает автоматическое обнаружение. GetServices<IAutoRegisteredJob>() возвращает только задачи, зарегистрированные КАК IAutoRegisteredJob. Задача, зарегистрированная только по ее конкретному типу, невидима для всех трех провайдеров.

## Иерархия классов — Выберите свою базу

В зависимости от необходимой структуры существуют три варианта. Легковесные задачи реализуют IAutoRegisteredJob напрямую. Задачи, которым нужны структурированные журналы тайминга, расширяют RecurringJobBase. Задачи, очищающие мягко удаленные сущности, расширяют SoftDeleteCleanupJob<TContext>.

| Класс | Использовать когда | Что вы получаете |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | Задача проста, не требует много шаблонного кода | Только контракт — полный контроль, никаких дополнений |
| RecurringJobBase (abstract) | Нужны структурированные журналы времени и ошибок | Автоматические журналы запуска/завершения/ошибок с указанием затраченного времени |
| SoftDeleteCleanupJob<TContext> (abstract) | Модулю нужна задача окончательной очистки мягко удаленных записей | Автоматическое обнаружение сущностей, удаление с учетом внешних ключей, пакетная обработка |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## Сравнение провайдеров

Все три провайдера используют один и тот же интерфейс IAutoRegisteredJob. Единственное отличие заключается в том, как они планируют и сохраняют задачи. Настройте провайдера в appsettings.json — для переключения не требуется никаких изменений кода.

| Функция | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| Сохранение задач | Только в памяти — теряется при перезапуске | Сохраняется в SQL — сохраняется при перезапусках | В памяти (дополнительно хранилище БД) |
| Панель управления | Нет | /hangfire (только для SuperAdmin) | Нет (Quartz.UI доступен отдельно) |
| Автоматические повторные попытки | Нет | Да (настраиваемые попытки) | Да (через политику misfire) |
| Лучше всего для | Локальная разработка, модульные тесты | Продакшн с SQL Server | Продакшн с Oracle или PostgreSQL |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## Полный реестр задач — 33 задачи

Все 33 повторяющаяся фоновая задача в шести модулях. Каждая задача реализует IAutoRegisteredJob. Cron по умолчанию можно переопределить для каждого окружения в appsettings.json.

### Модуль Core (5 задач)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | Обрабатывает входящую очередь (outbox) сообщений и отправляет их в AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | Удаляет обработанные сообщения outbox старше 7 дней |
| EmailProcessingJob | core-email-processing | * * * * * | Опрашивает и отправляет отложенные email через EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | Обрабатывает постоянную очередь повторных попыток вебхуков порциями по 50 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | Удаляет журналы доставки вебхуков старше 90 дней |

### Модуль Identity (2 задачи)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | Навсегда удаляет мягко удаленные сущности Identity |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | Очищает просроченные сессии аутентификации и токены обновления |

> [!NOTE]
> EmailProcessingJob и WebhookRetryJob/WebhookLogCleanupJob являются базовыми инфраструктурными задачами, зарегистрированными в DI-контейнере модуля Identity, так как они зависят от сервисов Identity.

### Модуль Entitlements (12 задач)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | Навсегда удаляет мягко удаленные сущности Entitlements |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | Завершает пробные периоды, продлевает активные подписки |
| TrialNotificationJob | trial-notification | 0 9 * * * | Отправляет напоминания о пробных периодах, истекающих через 7, 3 или 1 день |
| DunningNotificationJob | dunning-notification | 0 10 * * * | Уведомления об ошибках платежей с нарастающей срочностью |
| EditionRolloutJob | edition-rollout | 0 1 * * * | Применяет запланированные обновления и понижения редакций |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Сверка пользовательских подписок уровня 2 |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | Ежедневная агрегация снимков дохода/MRR/ARR |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | Пересчитывает оценку здоровья (health score) для всех активных арендаторов |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | Еженедельная генерация аналитических отчетов |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | Ежемесячная консолидация счетов по комиссиям |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | Повторные попытки списания неудачных автоматических платежей по комиссиям |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | Регулярные платежи по сохраненным картам Paymob |

### Модуль Compliance (7 задач)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | Навсегда удаляет мягко удаленные сущности Compliance |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | Выполняет ожидающие запросы субъектов данных (DSR) каждые 5 минут |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | Создает оповещения для DSR, приближающихся к крайнему сроку SLA |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | Удаляет просроченные файлы экспорта DSR |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | Обеспечивает соблюдение политик хранения данных |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | Завершает срок действия просроченных согласий пользователей |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | Опрашивает и генерирует ожидающие отчеты соответствия каждые 2 минуты |

### Модуль Plugins (3 задачи)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | Навсегда удаляет мягко удаленные плагины, определения и журналы выполнения после периода хранения |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | Опрашивает активные среды песочниц плагинов и сообщает об их состоянии |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | Очищает просроченные временные ключи хранения базы данных, созданные плагинами |

### Модуль Marketplace (4 задачи)

| Job Class | JobId | Default Cron | Назначение |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | Навсегда удаляет мягко удаленные объявления, заявки, профили и отзывы после периода хранения |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | Собирает ожидающие доходы в пакетные переводы и выполняет выплаты через Stripe Connect |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | Сканирует заявки на приложения, ожидающие проверки более 7 дней, и предупреждает администраторов |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | Агрегирует временные показатели установок в статические счетчики объявлений приложений |

## Создание новой фоновой задачи

Выполните ровно эти четыре шага. Единственные обязательные файлы — это сам класс задачи и две строки регистрации DI. Все остальное подключается автоматически.

### Step 1: Шаг 1 — Создание класса задачи

Создайте новый файл в {Module}.Infrastructure/BackgroundJobs/. Используйте соглашение об именовании JobId: '{module}-{purpose}' (kebab-case). Реализуйте ExecuteAsync как идемпотентный метод.

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: Шаг 2 — Регистрация ДВУХ строк DI

В DependencyInjection.cs модуля добавьте ровно две регистрации. Строка 1 обеспечивает внедрение зависимостей через конструктор. Строка 2 обеспечивает автоматическое обнаружение. Никогда не пропускайте строку 2.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: Шаг 3 — Добавление переопределения appsettings (Необязательно)

Для расписания, зависящего от окружения, или для отключения задачи, добавьте переопределение в раздел BackgroundJobs.Jobs, используя JobId в качестве ключа.

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: Шаг 4 — Сборка и проверка

Выполните сборку бэкенда. Отсутствие ошибок означает, что задача готова. Автоматическое обнаружение позаботится обо всем остальном — никакой ручной регистрации нигде не требуется.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — Автоматическое удаление с учетом внешних ключей

Базовый класс SoftDeleteCleanupJob<TContext> — это наиболее продвинутый вариант. Он автоматически обнаруживает все типы сущностей ISoftDeletable в DbContext, выполняет топологическую сортировку и пакетное удаление.

```mermaid
graph TD
    cron["Тик Cron (3:00)"]
    %% cron: Cron по умолчанию для задач мягкого удаления
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: Создается контейнером DI
    scan["Обнаружение ISoftDeletable"]
    %% scan: Рефлексивное сканирование DbContext для сущностей, реализующих ISoftDeletable
    filter["Фильтрация просроченных сущностей"]
    %% filter: Поиск записей, где IsDeleted = true И DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["Каскадирование с учетом FK"]
    %% cascade: Обрабатывает ограничения внешних ключей в правильном порядке удаления
    execute["Жесткое удаление"]
    %% execute: Выполнение нативного SQL для массового удаления в обход отслеживания изменений EF
    cron -->|"запускает"| init
    init -->|"начинает"| scan
    scan -->|"строит запрос"| filter
    filter -->|"упорядочивает"| cascade
    cascade -->|"удаляет"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> Команда CLI 'scripe add-bg-service {Module}' генерирует файл задачи и добавляет обе регистрации DI за один шаг. Это рекомендуемый способ добавления SoftDeleteCleanupJob.

## Правила

| ✅ Обязательно к выполнению | ❌ Никогда не делать |
| --- | --- |
| ✅ Один класс на файл в папке BackgroundJobs/ | ❌ Никогда не импортировать пространства имен Hangfire или Quartz в задачи |
| ✅ Регистрировать ОБЕ строки DI (конкретный тип + делегат фабрики) | ❌ Никогда не использовать [AutomaticRetry] — глобальные повторные попытки находятся в BackgroundJobsConfiguration |
| ✅ Использовать 5-полевой CRON (не 6-полевой формат Quartz) | ❌ Никогда не вызывать RecurringJob.AddOrUpdate<T>() в коде модуля |
| ✅ Сделать ExecuteAsync идемпотентным | ❌ Никогда не размещать задачи в Services/ или любой другой папке |
| ✅ Выполнять сборку после каждого изменения — scripe build backend | ❌ Никогда не регистрировать как Singleton — всегда AddScoped |

> [!WARNING]
> Фоновые задачи выполняются вне контекста HTTP — контекст арендатора (tenant context) недоступен. Задачи, обрабатывающие данные арендаторов, должны создавать явную область действия (scope) с использованием IServiceScopeFactory.

---

## See Also

- [События домена (Domain Events)](../../technical-docs/02-architecture)
- [Аудит и комплаенс (Compliance)](../../technical-docs/04-security)
- [Паттерны отказоустойчивости (Resilience)](../../technical-docs/07-infrastructure)
- [Миграции баз данных Enterprise-уровня](../../technical-docs/07-infrastructure)

