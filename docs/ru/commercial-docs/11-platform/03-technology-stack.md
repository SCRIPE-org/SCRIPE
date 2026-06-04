# Корпоративный технологический стек (Tech Stack)

Полностью прозрачный разбор (breakdown) точных фреймворков, библиотек и open-source пакетов, на которых работает ядро SCRIPE.

Мы не изобретаем колесо. SCRIPE действует как идеальный архитектурный клей, бесшовно интегрируя абсолютно лучшие в своем классе, проверенные в боях современные фреймворки (.NET 9, Next.js 15, React 19) в единое, целостное корпоративное видение.

## Архитектурная матрица бэкенда

| Технология | Версия | Назначение | Почему выбрано |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | Runtime и Фреймворк | Enterprise-уровень, кроссплатформенность, высокая производительность |
| ASP.NET Core | 10 | Web API фреймворк | Проверено в боях, поддержка OpenAPI, middleware пайплайн |
| EF Core | 10 | ORM и доступ к данным | Поддержка мульти-провайдеров, миграции, LINQ-запросы |
| AstraFlow mediator | 12+ | CQRS медиатор | Чистое разделение обработчиков (handlers), pipeline behaviors |
| FluentValidation | 11+ | Валидация запросов | Строгая типизация, тестируемые правила валидации |
| SignalR | 10 | Real-time WebSockets | Авто-реконнект, hub-per-feature, управление группами |
| Native / Hangfire / Quartz.NET | 1.8+ | Обработка фоновых задач (Background jobs) | Дашборд, retry, задачи по расписанию, персистентность |
| Scriban | 5+ | Движок шаблонов | Liquid-совместимый, быстрый, sandbox выполнение |
| Serilog | 4+ | Структурированное логирование | Множественные sinks, обогащение контекста (enrichment), уровни логов |
| Polly | 8+ | Паттерны отказоустойчивости (Resilience) | Circuit breaker, retry, timeout, bulkhead |

## Архитектурная матрица фронтенда

| Технология | Версия | Назначение | Почему выбрано |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | React фреймворк | SSR, file-based роутинг, middleware, streaming |
| React | 19 | UI библиотека | Серверные компоненты (RSC), конкурентные фичи, хуки (hooks) |
| TypeScript | 5.8+ | Типобезопасность (Type safety) | Обнаружение ошибок при компиляции, лучший DX |
| TanStack Query | v5 | Управление состоянием сервера (Server state) | Авто-кэширование, фоновый refetch, оптимистичные апдейты |
| Zustand | 5+ | Управление состоянием клиента (Client state) | Минимум бойлерплейта, без провайдеров, persist middleware |
| React Hook Form | 7+ | Управление формами | Неконтролируемые компоненты, интеграция с Zod |
| Zod | 3+ | Валидация схем | TypeScript-first, схемы для доменных сущностей |
| Recharts | 2+ | Графики и визуализация | React-native, композируемые, адаптивные |
| Framer Motion | 11+ | Анимации | Декларативные, поддержка жестов, layout-анимации |

## DevOps и инфраструктура развертывания

| Технология | Назначение | Поддерживаемые альтернативы |
| --- | --- | --- |
| SQL Server | Основная база данных | PostgreSQL, Oracle, SQLite |
| Redis | Распределенное кэширование | In-memory кэш (fallback) |
| Azure Blob Storage | Файловое хранилище | AWS S3, MinIO, Локальный диск |
| Docker | Контейнеризация | Прямой деплой, IIS |
| Nginx / IIS | Reverse proxy | Traefik, Caddy |
| GitHub Actions | CI/CD пайплайн | Azure DevOps, Jenkins |

## [commercial.technologyStack.multiDbTitle]

[commercial.technologyStack.multiDbContent]

| [commercial.technologyStack.tblMultiDbHeader1] | [commercial.technologyStack.tblMultiDbHeader2] | [commercial.technologyStack.tblMultiDbHeader3] |
| --- | --- | --- |
| [commercial.technologyStack.tblMultiDbR1C1] | [commercial.technologyStack.tblMultiDbR1C2] | [commercial.technologyStack.tblMultiDbR1C3] |
| [commercial.technologyStack.tblMultiDbR2C1] | [commercial.technologyStack.tblMultiDbR2C2] | [commercial.technologyStack.tblMultiDbR2C3] |
| [commercial.technologyStack.tblMultiDbR3C1] | [commercial.technologyStack.tblMultiDbR3C2] | [commercial.technologyStack.tblMultiDbR3C3] |

## Строгая блокировка (Locking) зависимостей

| Runtime | Минимальная версия | Рекомендуемая |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (последняя LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (в комплекте с Node) |
| Docker | 24+ | Последняя стабильная (stable) |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> Архитектурная заметка: SCRIPE намеренно избегает bleeding-edge «альфа» фреймворков. Каждая выбранная технология имеет массивную enterprise-поддержку, гарантирующую саппорт на следующие 15 лет.

---

## See Also

- [Архитектура Платформы](../../commercial-docs/11-platform)
- [Инфраструктура и системные требования](../../commercial-docs/11-platform)

