# Обзор системы плагинов

Двухуровневая корпоративная платформа плагинов с сертифицированными модулями внутри процесса и изолированными модулями маркетплейса.

Система плагинов — это движок расширяемости SCRIPE. Она позволяет администраторам подключать сертифицированные плагины Tier 1 внутри процесса с полным доступом к инфраструктуре, а также сторонние плагины Tier 2 через изолированный REST-шлюз.

> [!NOTE]
> **Корпоративная платформа плагинов**
> 
> Охватывает полный цикл: объявление, установку, включение, обновление версий, контроль работоспособности, аудит вызовов и фронтенд-SDK на базе postMessage.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## Что представляет собой система плагинов?

Архитектура разделена на два уровня. Плагины Tier 1 встраиваются напрямую в среду выполнения .NET через интерфейс IPluginStartup. Плагины Tier 2 взаимодействуют через безопасный REST-шлюз и SDK на postMessage.

### Puzzle Tier 1 — Сертифицированные плагины

Выполнение внутри процесса с доступом к DI, Module Federation во фронтенде и контракту IPluginStartup.

### Shield Tier 2 — Изолированные плагины

Внешние плагины через REST-шлюз с ограничением частоты запросов, токенами с ограниченной областью и собственным хранилищем ключ-значение.

### Monitor SDK плагинов

Протокол на базе postMessage с типизированными классами-мостами для тем оформления, авторизации и уведомлений.

### Key Шлюз API

Защищенный шлюз с контролем лимитов на арендатора, логированием обращений и управлением API-ключами.

### Activity Журналы выполнения

Неизменяемый журнал каждой установки: вызываемый метод, длительность, HTTP-код и признак успешности.

### Bell События вебхуков

7 системных событий жизненного цикла (установка, удаление, включение, выключение, сбой здоровья, троттлинг).

## Сравнение уровней архитектуры

Модель четко разграничивает доверенные внутренние расширения и сторонние внешние модули.

| Критерий | Tier 1 (Сертифицированные) | Tier 2 (Маркетплейс) |
| --- | --- | --- |
| Разработчик | Внутренняя команда / Партнеры | Сторонние авторы / Сообщество |
| Среда выполнения | Внутри процесса (.NET runtime) | Изолированная REST-песочница |
| Интерфейс | Module Federation (общий React) | iframe + postMessage SDK |
| Доступ к данным | Полный доступ к контексту данных | Только изолированное хранилище ключ-значение |
| Авторизация | JWT основного приложения | Ограниченный токен плагина |
| Квота запросов | Без ограничений (доверенные) | 60 вызовов в минуту на установку |

## Архитектура системы

Управляет всеми этапами — от каталога определений до непрерывного аудита выполнения.

```mermaid
graph TD
    catalog["Каталог плагинов"]
    %% catalog: Реестр всех доступных определений плагинов с указанием уровня, статуса и манифеста.
    install["Установка"]
    %% install: Запись об установке для конкретного тенанта с JSON-настройками и статусом работоспособности.
    tier1host["Хост уровня 1"]
    %% tier1host: IPluginHost — обнаруживает IPluginStartup и активирует расширения внутри процесса.
    tier2gateway["Шлюз уровня 2"]
    %% tier2gateway: IPluginGateway — перенаправляет HTTP-запросы к BaseUrl плагина с авторизацией.
    sandbox["Ограничитель частоты"]
    %% sandbox: PluginSandbox — скользящее окно на 60 запросов/мин для связки тенант+установка.
    logs["Журналы выполнения"]
    %% logs: Неизменяемые записи PluginExecutionLog для каждого вызова через шлюз.
    catalog -->|"установить"| install
    install -->|"Уровень 1"| tier1host
    install -->|"Уровень 2"| tier2gateway
    tier2gateway -->|"проверка лимита"| sandbox
    tier2gateway -->|"запись в журнал"| logs
```

## Жизненный Цикл Регистрации Плагинов

Плагины проходят регламентированные этапы: валидацию манифеста, проверку в песочнице и допуск в эксплуатацию.

```mermaid
graph TD
    register["Регистрация Плагина"]
    %% register: Отправка манифеста плагина, схемы пакета и декларации разрешений.
    publish(["Публикация в Реестре"])
    %% publish: Проверка цифровых подписей и публикация в каталоге приложений.
    version(["Версионирование SemVer"])
    %% version: Неизменяемые теги релизов со скриптами миграций базы данных.
    install(["Установка Арендатором"])
    %% install: Выделение изолированной песочницы, квот хранилища и вебхуков.
    upgrade{{"Бесшовное Обновление"}}
    %% upgrade: Автоматическая миграция схемы данных и мгновенная замена iframe.
    uninstall["Корректное Удаление"]
    %% uninstall: Архивация хранилища данных плагина и отзыв выданных прав доступа.
    register -->|"Черновик к Проверке"| publish
    publish -->|"Проверка к Публикации"| version
    version -->|"Публикация к Версионированию"| install
    install -->|"Версия к Активной Установке"| upgrade
    install -->|"Активный к Обновлению"| uninstall
```

## Архитектура бэкенда

Построена по стандарту Clean Architecture в 3 проектах: Plugins.Domain → Plugins.Application → Plugins.Infrastructure.

<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### Команды и запросы CQRS

Регистрирует обработчики MediatR с валидаторами FluentValidation для каждого действия жизненного цикла.

| Тип | Обработчик | Описание |
| --- | --- | --- |
| Command | InstallPluginCommand | Установить определение плагина для тенанта |
| Command | UninstallPluginCommand | Удалить установку плагина и очистить связанные данные |
| Command | ActivatePluginCommand | Установить статус установки в 'Активен' |
| Command | DeactivatePluginCommand | Установить статус установки в 'Отключен' |
| Command | UpgradePluginCommand | Обновить до новой версии плагина |
| Command | UpdatePluginSettingsCommand | Обновить конфигурационный JSON установки |
| Command | RegisterPluginDefinitionCommand | Зарегистрировать новое определение плагина в каталоге |
| Command | SetPluginDataCommand | Создать или обновить запись в хранилище данных плагина |
| Command | GrantPluginPermissionCommand | Предоставить разрешение установке плагина |
| Command | SubscribePluginWebhookCommand | Подписаться на событие вебхука платформы |
| Query | GetPluginCatalogQuery | Список всех опубликованных плагинов в каталоге |
| Query | GetInstalledPluginsQuery | Список всех установок для тенанта |
| Query | GetPluginDetailsQuery | Получить полную информацию об определении плагина |
| Query | GetPluginDataQuery | Чтение записей хранилища данных для пространства имен |
| Query | GetPluginExecutionLogsQuery | Получить постраничные журналы выполнения установки |

## Сущности Домена Плагинов

Содержит 8 сущностей; журнал выполнения пишется в режиме append-only, остальные поддерживают мягкое удаление и аудит.

| Сущность | Базовый класс | Назначение |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | Запись каталога плагинов — глобальная, вне контекста тенанта |
| PluginVersion | AuditableEntity<Guid> | История версий для каждого определения плагина |
| PluginInstallation | AuditableEntity<Guid> | Запись установки тенанта с JSON-настройками |
| PluginPermissionGrant | AuditableEntity<Guid> | Запись согласия на предоставленное плагину разрешение |
| PluginDataStore | AuditableEntity<Guid> | Песочница ключ-значение уровня 2 (пространство имен + ключ + JSON-значение) |
| PluginApiKey | AuditableEntity<Guid> | Хешированный SHA-256 API-ключ для аутентификации на шлюзе |
| PluginWebhookSubscription | AuditableEntity<Guid> | Подписка на события вебхуков платформы |
| PluginExecutionLog | Entity<Guid> | Неизменяемый журнал вызовов шлюза (без мягкого удаления) |

## Архитектура Пользовательского Интерфейса Плагинов

Строгое следование шаблону MVVM с изоляцией состояния и мутаций через TanStack Query.

<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## Комплект Разработки Плагинов (SDK)

Расположен в src/core/plugins/ и обеспечивает взаимодействие хоста с плагинами через postMessage или Module Federation.

<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## Интерфейсы API Плагинов

Управление под /api/v1/plugins/ и шлюз изолированной песочницы под /api/v1/plugin-api/v1/ для Tier 2.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | Просмотр опубликованных плагинов в каталоге | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | Полные сведения о конкретном определении плагина | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | Список всех установленных плагинов для тенанта | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | Установить плагин для тенанта | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | Удалить плагин и запустить очистку данных | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | Активировать отключенную установку плагина | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | Деактивировать активную установку плагина | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | Обновить установку до новой версии | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | Обновить JSON-настройки установки | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | Получить постраничные логи выполнения (page + pageSize) | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | Зарегистрировать новое определение плагина (только суперадминистратор) | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | Получить профиль тенанта и включенные функции для контекста плагина | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | Подписать установку на событие вебхука платформы | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | Отписаться от события вебхука | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | Обменять API-ключ на временный токен с ограниченными правами | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | Список всех записей ключ-значение в пространстве имен | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Создать или обновить значение в хранилище данных (до 64 КБ) | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Удалить запись ключ-значение из хранилища данных | ApiKey | -- |

## События Webhook

Система плагинов отправляет 7 типов webhook-сообщений для синхронизации со сторонними решениями.

| Событие | Триггер | Описание |
| --- | --- | --- |
| plugin.installed | Успешное выполнение InstallPluginCommandHandler | Срабатывает после успешной установки плагина для тенанта |
| plugin.uninstalled | UninstallPluginCommandHandler + очистка | Срабатывает после завершения деинсталляции и очистки хранилища |
| plugin.activated | Успешное выполнение ActivatePluginCommand | Срабатывает при смене статуса установки на 'Активен' |
| plugin.deactivated | Успешное выполнение DeactivatePluginCommand | Срабатывает при смене статуса установки на 'Отключен' |
| plugin.upgraded | Успешное выполнение UpgradePluginCommand | Срабатывает при обновлении установки до новой версии |
| plugin.health_failed | PluginHealthCheckJob | Срабатывает, если проверка доступности активного плагина вернула статус не 2xx |
| plugin.rate_limit_exceeded | PluginSandbox.IsAllowed() = false | Срабатывает при превышении плагином уровня 2 квоты в 60 запросов/мин |

## Фоновые Задачи Мониторинга

Три фоновые задачи отслеживают состояние плагинов, удаляют временные файлы и очищают корзину.

| Идентификатор задачи | Расписание | Описание |
| --- | --- | --- |
| plugins-soft-delete-cleanup | Ежедневно в 03:00 | Окончательно удаляет мягко удаленные сущности плагинов старше 30 дней |
| plugins-health-check | Каждые 5 минут | Вызывает GET {baseUrl}/health для каждой активной установки уровня 2 |
| plugins-data-cleanup | Ежедневно в 02:00 | Удаляет потерянные записи хранилища данных для деинсталлированных плагинов |

## Справочник Прав Доступа к Плагинам

Все действия защищены ролевыми разрешениями, инициализируемыми при запуске системы.

| Ключ разрешения | Предоставляет доступ к |
| --- | --- |
| plugins_catalog.view | Просмотр опубликованного каталога плагинов |
| plugins_catalog.install | Установка плагинов для тенанта |
| plugins_catalog.uninstall | Удаление плагинов у тенанта |
| plugins_installed.view | Просмотр списка установленных плагинов |
| plugins_installed.manage | Активация, деактивация, обновление и редактирование параметров |
| plugins_execution_logs.view | Просмотр журналов выполнения для установки |
| plugins_definition.create | Регистрация новых определений плагинов (администратор платформы) |
| plugins_permissions.manage | Назначение и отзыв разрешений для плагинов |
| plugins_webhooks.manage | Подписка и отписка от событий вебхуков |

## Руководство по Быстрому Старту

### Step 1: Выполнить миграцию базы данных

Создайте базу данных модуля плагинов и примените миграции через SCRIPE CLI.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Зарегистрировать определение плагина

Зарегистрируйте плагин в каталоге через эндпоинт определений под учетной записью суперадминистратора.

```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: Установить для тенанта

Установите плагин для конкретного тенанта с помощью эндпоинта установки.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Активировать установку

Активируйте установку, чтобы сделать ее функционал доступным пользователям.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Открыть интерфейс плагина

Перейдите в /plugins/installed в веб-интерфейсе. Отобразится карточка плагина со статусом здоровья и кнопками настроек и логов.

## Безопасность и Изоляция Плагинов

Многоуровневый периметр защиты организаций от нестабильных или вредоносных модулей.

> [!WARNING]
> **Плагины Tier 1 Выполняются в Основном Процессе**
> 
> Плагины Tier 1 имеют полный доступ к DI-контейнеру и БД; подключайте только сертифицированный код.

| Рекомендуемые Практики | Запрещенные Подходы |
| --- | --- |
| ✅ [modules.plugins.overview.secDo1] | ❌ [modules.plugins.overview.secDont1] |
| ✅ [modules.plugins.overview.secDo2] | ❌ [modules.plugins.overview.secDont2] |
| ✅ [modules.plugins.overview.secDo3] | ❌ [modules.plugins.overview.secDont3] |
| ✅ [modules.plugins.overview.secDo4] | ❌ [modules.plugins.overview.secDont4] |

---

## See Also

- [Справочник Plugin SDK](../../technical-docs/19-module-plugins)
- [Фоновые задачи (Background Jobs)](../../technical-docs/23-infrastructure)
- [Паттерн CQRS](../../technical-docs/02-architecture)

