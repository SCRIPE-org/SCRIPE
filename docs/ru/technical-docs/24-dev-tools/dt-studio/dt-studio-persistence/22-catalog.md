# Синхронизация каталогов

Визуальная сверка (/catalog) разрешений, ролей, фич, редакций, рабочих пространств и меню с базой данных.

Страница Catalog Sync (/catalog) предоставляет интерфейс для `scripe catalog discover`, `diff` и `sync`, выявляя отсутствующие, изменённые и устаревшие записи.

```mermaid
graph LR
    discover(["Поиск в коде"])
    diff(["Сверка с БД"])
    review{{"Фильтр доменов"}}
    sync(["Синхронизация"])
    discover -->|"Сравнить"| diff
    diff -->|"Отобрать"| review
    review -->|"Применить"| sync
```

## Элементы управления

| Элемент | Поведение |
| --- | --- |
| Выбор окружения | Переключение между development, local и production. |
| Вкладки доменов | Проверка Permissions, Roles, Features, Editions, Workspaces, Menus и внутреннего тенанта. |
| Фильтр расхождений | Фильтрация по all, missing, modified, renamed и orphaned. |
| Защита удаления | Защищено критическим диалогом подтверждения в production. |
| Dry-Run и Sync | Предпросмотр изменений до записи в БД. |

## API движка

| Метод | Эндпоинт | Поведение |
| --- | --- | --- |
| GET | /api/catalog/discover | Обнаружение определений каталогов в коде. |
| GET | /api/catalog/diff?env=development | Вычисление расхождений между кодом и БД. |
| POST | /api/catalog/sync | Запуск `scripe catalog sync` с `--prune-orphans` и `--dry-run`. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe catalog discover
$ scripe catalog diff -e development --fail-on-drift
$ scripe catalog sync -e development --dry-run
$ scripe catalog sync -e development --confirm
```

> [!WARNING]
> **Безопасность в Production**
> 
> Удаление устаревших записей в production требует явного подтверждения и `--confirm`.

---

## See Also

- [Документация Database](../../technical-docs/24-dev-tools/dt-studio/dt-studio-persistence)
- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)

