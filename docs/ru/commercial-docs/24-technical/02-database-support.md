# Агностичность баз данных

Бесшовно развертывайте SCRIPE на SQL Server, PostgreSQL, Oracle или SQLite без переписывания единого запроса.

SCRIPE использует Entity Framework Core для полной абстракции взаимодействия с базами данных. Выберите реляционный движок, который соответствует вашему бюджету на лицензии, требованиям к высокой доступности (HA) или корпоративным стандартам. Параметр Database.Mode ('Single' или 'Multi') определяет, используют ли все модули одну общую базу данных или каждый получает свою собственную — настраивается без изменений кода.

## Агностичные движки развертывания

SCRIPE рассматривает базу данных как взаимозаменяемый слой персистентности. Наш паттерн репозитория чисто изолирует специфичную для провайдера логику.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Бесшовное переключение провайдеров

Переключайте провайдеров баз данных с помощью одной строки в appsettings.json. Переключайтесь между режимом единой базы данных (все модули разделяют одну БД) и режимом множественных баз данных (каждый модуль получает свою БД) с помощью настройки Database.Mode. Переходите от одного экземпляра PostgreSQL в разработке к изолированным базам данных Oracle RAC для каждого модуля в продакшене — бесшовно.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Независимые от провайдера возможности

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## Транзакционные эволюции схемы

Механизм развертывания оценивает текущее состояние БД и автоматически применяет ожидающие операции при загрузке. Каждая миграция выполняется в транзакции — либо вся схема обновляется идеально, либо система безопасно откатывается (rollback).

### Step 1: Автоматизированная генерация мульти-схем

Забудьте о ручных SQL-скриптах. SCRIPE использует Code-First миграции EF Core, автоматически генерируя специфичный синтаксис для выбранного вами провайдера.

### Step 2: Детерминированные развертывания

Уверенно развертывайте изменения схемы в средах разработки, стейджинга и продакшена, используя наши детерминированно изолированные пакеты миграций.

### Step 3: Безопасные конкурентные обновления

Отслеживайте примененные миграции в специальной таблице истории, гарантируя, что распределенные кластеры не будут пытаться изменить схему одновременно.

### Step 4: Трансформации без даунтайма

Для сложных рефакторингов схемы SCRIPE предоставляет хуки до/после миграции, позволяющие осуществлять трансформацию данных без даунтайма (Zero-Downtime).

## Оптимизированная компиляция запросов

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Совет: Для развертывания микросервисов рассмотрите возможность использования разных провайдеров баз данных для разных Bounded Contexts в зависимости от их уникальных профилей производительности.

---

## See Also

- [Бенчмарки производительности](../../commercial-docs/24-technical)
- [Абстрагированная инфраструктура хранилищ](../../commercial-docs/24-technical)

