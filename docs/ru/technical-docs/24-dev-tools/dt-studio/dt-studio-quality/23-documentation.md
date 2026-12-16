# Центр документации

Просмотр, поиск, оценка качества, проверка и экспорт документации SCRIPE на 7 языках (/documentation).

Страница (/documentation) объединяет команды `scripe docs` в Studio: статистика слов, оценка здоровья (0–100), устаревшие страницы, дерево файлов и полнотекстовый поиск.

```mermaid
graph LR
    portal(["Исходник портала"])
    sync(["Docs Sync"])
    health{{"Оценка качества"}}
    export(["Книга / PDF / DOCX"])
    portal -->|"Сборка"| sync
    sync -->|"Аудит"| health
    health -->|"Экспорт"| export
```

## Вкладки и процессы

| Элемент | Поведение |
| --- | --- |
| Вкладка Обзор | Показывает количество страниц, слов, средний балл и статус языков. |
| Здоровье и устаревание | Ранжирует страницы по шкале 0–100 с советами и помечает устаревшие. |
| Дерево и Markdown | Интерактивное дерево файлов с подсветкой GFM Markdown. |
| Полнотекстовый поиск | Поиск по Markdown-файлам с номером строки и контекстом. |
| Действия движка Docs | Запуск `docs sync`, `validate`, `coverage`, `diff`, `export` и `ci`. |

## API движка

| Метод | Эндпоинт | Поведение |
| --- | --- | --- |
| GET | /api/docs/tree, /file, /stats, /search | Чтение дерева, файлов, статистики и поиск. |
| GET | /api/docs/coverage, /stale, /health, /health-detail, /languages | Проверка покрытия, устаревания, здоровья и паритета 7 языков. |
| POST | /api/docs/reconcile, /ingest | Индексация метаданных в SQLite (`docs_pages`). |
| POST | /api/actions/docs-* (sync, validate, export, new, clean, coverage, diff, list, ci) | Запуск CLI-команд документации с выводом в терминал. |

<!-- Equivalent CLI Commands -->
```bash
$ scripe docs sync --category dev-tools --lang all
$ scripe docs validate --strict
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

> [!TIP]
> **Единый источник истины**
> 
> Редактируйте контент в `SCRIPE-Docs-Portal` и выполняйте `scripe docs sync --lang all`.

---

## See Also

- [Документация Localization](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Документация Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Документация Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)

