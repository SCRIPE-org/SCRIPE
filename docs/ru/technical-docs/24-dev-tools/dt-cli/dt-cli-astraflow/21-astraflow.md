# AstraFlow CLI

Установка, вызов и автоматизация dotnet-инструмента AstraFlow.Cli через scripe astraflow: inspect, validate, report, diff, graph, scan, базовые линии, CI-шлюз compare, пакет экспорта и doctor.

AstraFlow поставляет dotnet-инструмент AstraFlow.Cli (команда astraflow, версия 2.3.0), который статически ищет в коде обработчики, уведомления, правила маппинга и проекции AstraFlow. SCRIPE оборачивает его как scripe astraflow: версия инструмента закреплена вместе с бэкендом, каждая команда по умолчанию работает с SCRIPE-Backend, а результаты можно сохранять, сравнивать и экспортировать.

Существует три семейства команд: жизненный цикл (install, update, uninstall, status, versions), passthrough (inspect, validate, report, diff, graph, scan, run) и рабочие процессы SCRIPE (baseline, baselines, compare, export, doctor). Всё это также доступно визуально в SCRIPE Studio на странице AstraFlow.

## Карта команд

| Команда | Вид | Назначение |
| --- | --- | --- |
| scripe astraflow install | Жизненный цикл | Устанавливает AstraFlow.Cli как глобальный dotnet-инструмент. Без --tool-version ставится версия, закреплённая в SCRIPE-Backend/Directory.Packages.props. |
| scripe astraflow update | Жизненный цикл | Обновляет AstraFlow.Cli до закреплённой версии или до версии из --tool-version. |
| scripe astraflow uninstall | Жизненный цикл | Удаляет dotnet-инструмент AstraFlow.Cli. |
| scripe astraflow status | Жизненный цикл | Показывает установленную версию AstraFlow CLI рядом с закреплённой. |
| scripe astraflow versions | Жизненный цикл | Перечисляет закреплённые версии семейства пакетов AstraFlow. |
| scripe astraflow inspect | Passthrough | Анализирует обработчики, уведомления, маппинги или проекции. Передайте один из четырёх видов и/или путь; без вида выводятся все разделы. |
| scripe astraflow validate | Passthrough | Проверяет регистрации AstraFlow и планы маппинга. Код завершения равен 1 только если путь не существует или цель .json содержит некорректный JSON. |
| scripe astraflow report | Passthrough | Формирует полный отчёт AstraFlow: обработчики, уведомления, маппинги, проекции и замечания. |
| scripe astraflow diff | Passthrough | Сравнивает два JSON-отчёта по наборам section:id и перечисляет добавленное и удалённое. |
| scripe astraflow graph | Passthrough | Экспортирует граф обработчиков и маппингов в Mermaid (по умолчанию) или DOT. |
| scripe astraflow scan | Passthrough | Сканирует файлы .cs и .csproj на использование MediatR и AutoMapper, которое можно перенести на AstraFlow. |
| scripe astraflow run | Passthrough | Выполняет любую «сырую» команду AstraFlow CLI. Всё после -- передаётся astraflow без изменений. |
| scripe astraflow baseline | Рабочий процесс | Формирует JSON-отчёт и сохраняет его как именованную базовую линию в .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | Рабочий процесс | Показывает сохранённые базовые линии. |
| scripe astraflow compare | Рабочий процесс | Формирует новый отчёт и сравнивает его с сохранённой базовой линией. С --fail-on-change становится CI-шлюзом и завершается с кодом 1 при любом добавлении или удалении. |
| scripe astraflow export | Рабочий процесс | Записывает все форматы отчёта (json, md, sarif, txt), оба формата графа (mmd, dot), scan.json и validate.json в одну папку, по умолчанию reports/astraflow/<timestamp>. |
| scripe astraflow doctor | Рабочий процесс | Проверяет .NET SDK, установлена ли CLI и синхронизирована ли она, согласованность семейства пакетов, централизованное управление пакетами без жёстко прописанных версий, изоляцию генераторов (PrivateAssets=all) и устаревшие ссылки на MediatR/AutoMapper. |

## Команды жизненного цикла

### scripe astraflow install

Устанавливает AstraFlow.Cli как глобальный dotnet-инструмент. Без --tool-version ставится версия, закреплённая в SCRIPE-Backend/Directory.Packages.props.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Устанавливает или обновляет именно до этой версии вместо закреплённой. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow update

Обновляет AstraFlow.Cli до закреплённой версии или до версии из --tool-version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Устанавливает или обновляет именно до этой версии вместо закреплённой. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow uninstall

Удаляет dotnet-инструмент AstraFlow.Cli.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow status

Показывает установленную версию AstraFlow CLI рядом с закреплённой.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --json | boolean | false | Выводит JSON для машинной обработки. |

### scripe astraflow versions

Перечисляет закреплённые версии семейства пакетов AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --json | boolean | false | Выводит JSON для машинной обработки. |

## Команды анализа (passthrough)

### scripe astraflow inspect

Анализирует обработчики, уведомления, маппинги или проекции. Передайте один из четырёх видов и/или путь; без вида выводятся все разделы.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers, notifications, mappings или projections, при желании за ними путь. |
| --detail | boolean | false | Добавляет подробные строки в вывод инспекции. |
| -o, --output <fmt> | enum | json | Формат вывода: json, markdown, sarif или text. По умолчанию в AstraFlow: json. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow validate

Проверяет регистрации AstraFlow и планы маппинга. Код завершения равен 1 только если путь не существует или цель .json содержит некорректный JSON.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Формат вывода: json, markdown, sarif или text. По умолчанию в AstraFlow: json. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow report

Формирует полный отчёт AstraFlow: обработчики, уведомления, маппинги, проекции и замечания.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Формат вывода: json, markdown, sarif или text. По умолчанию в AstraFlow: json. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow diff

Сравнивает два JSON-отчёта по наборам section:id и перечисляет добавленное и удалённое.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| <before> | path | - | Более ранний JSON-отчёт (обязательно). |
| <after> | path | - | Более поздний JSON-отчёт (обязательно). |
| -o, --output <fmt> | enum | json | Формат вывода: json, markdown или text. По умолчанию в AstraFlow: json. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow graph

Экспортирует граф обработчиков и маппингов в Mermaid (по умолчанию) или DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | Формат графа: mermaid или dot. По умолчанию в AstraFlow: mermaid. |
| --direction <dir> | enum | - | Направление раскладки: TB (сверху вниз) или LR (слева направо). |
| --cluster | boolean | false | Группирует узлы графа в кластеры по модулям. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow scan

Сканирует файлы .cs и .csproj на использование MediatR и AutoMapper, которое можно перенести на AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Формат вывода: json, markdown или text. По умолчанию в AstraFlow: json. |
| --out <file> | path | - | Сохраняет вывод в этот файл. |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

### scripe astraflow run

Выполняет любую «сырую» команду AstraFlow CLI. Всё после -- передаётся astraflow без изменений.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| <args...> | string[] | - | «Сырые» аргументы, передаваемые astraflow (обязательны, после --). |
| --dry-run | boolean | false | Выводит исходную команду вместо её выполнения. |

## Команды рабочих процессов SCRIPE

### scripe astraflow baseline

Формирует JSON-отчёт и сохраняет его как именованную базовую линию в .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [name] | string | baseline | Имя базовой линии. Буквы, цифры, точка, дефис или подчёркивание (до 64). По умолчанию: baseline. |
| [path] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| --json | boolean | false | Выводит JSON для машинной обработки. |

### scripe astraflow baselines

Показывает сохранённые базовые линии.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --json | boolean | false | Выводит JSON для машинной обработки. |

### scripe astraflow compare

Формирует новый отчёт и сравнивает его с сохранённой базовой линией. С --fail-on-change становится CI-шлюзом и завершается с кодом 1 при любом добавлении или удалении.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [name] | string | baseline | Имя базовой линии. Буквы, цифры, точка, дефис или подчёркивание (до 64). По умолчанию: baseline. |
| [path] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | Формат вывода: json, markdown или text. Без него выводится краткая сводка. |
| --fail-on-change | boolean | false | Завершается с кодом 1, если по сравнению с базовой линией что-то добавлено или удалено (CI-шлюз). |
| --json | boolean | false | Выводит JSON для машинной обработки. |

### scripe astraflow export

Записывает все форматы отчёта (json, md, sarif, txt), оба формата графа (mmd, dot), scan.json и validate.json в одну папку, по умолчанию reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | Папка или файл для анализа. По умолчанию: SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | Папка вывода. По умолчанию: reports/astraflow/<timestamp>. |
| --json | boolean | false | Выводит JSON для машинной обработки. |

### scripe astraflow doctor

Проверяет .NET SDK, установлена ли CLI и синхронизирована ли она, согласованность семейства пакетов, централизованное управление пакетами без жёстко прописанных версий, изоляцию генераторов (PrivateAssets=all) и устаревшие ссылки на MediatR/AutoMapper.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| Параметр / флаг | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| --json | boolean | false | Выводит JSON для машинной обработки. |

## Рекомендуемый рабочий процесс

Установите один раз, сохраните базовую линию перед рефакторингом, измените код, сравните — и увидите, какие обработчики, уведомления, маппинги или проекции добавлены или удалены, затем экспортируйте полный пакет доказательств.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"Изменение кода"}}
    compare(["compare"])
    export(["export"])
    install -->|"Закреплённая версия"| baseline
    baseline -->|"Снимок сохранён"| change
    change -->|"Добавлено / удалено"| compare
    compare -->|"Пакет доказательств"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## Коды завершения

| Код завершения | Когда |
| --- | --- |
| 0 | Успех. |
| 1 | Любая passthrough-команда: код завершения astraflow передаётся без изменений. |
| 1 | validate: только если путь не существует или цель .json некорректна. |
| 1 | compare --fail-on-change: отчёт отличается от базовой линии. Также при неверном имени или отсутствии файла базовой линии. |
| 1 | export: хотя бы один элемент экспорта завершился ошибкой. |
| 1 | doctor: хотя бы одна проверка имеет статус fail. Предупреждения не влияют на код завершения. |
| 1 | baseline / compare: неверное имя базовой линии или сбой базового отчёта. |

## Структура JSON-отчёта

Все JSON-отчёты AstraFlow CLI имеют одинаковую структуру, на ней построены baseline, compare и просмотр результатов в Studio. diff сравнивает идентификаторы элементов как наборы <section>:<id>.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## Рецепты для CI

Два типичных шлюза: проваливать конвейер при неожиданном изменении набора обработчиков и публиковать SARIF, чтобы замечания появлялись в code scanning.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **Рецепты для CI**
> 
> Файл базовой линии лежит в .scripe/astraflow/baselines/. Закоммитьте его (или восстанавливайте как артефакт CI), чтобы compare было с чем сравнивать.

## Попробуйте

**Сессия AstraFlow CLI**

#### Status

```bash
$ scripe astraflow status --json
# Сравнивает установленный инструмент с версией, закреплённой в SCRIPE-Backend/Directory.Packages.props.
# --json выводит те же данные для скриптов.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# Измерено на SCRIPE-Backend/src (около 6 секунд):
#   952 обработчика, 5 уведомлений, 6 маппингов, 3 проекции
# Вывод в JSON, если не указан -o; --out сохраняет его в файл.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) Формирует отчёт сейчас. 2) Сравнивает с .scripe/astraflow/baselines/before-refactor.json.
# С --fail-on-change код завершения равен 1, если что-то добавлено или удалено.
# В идентификаторах есть номера строк: вставка строки над обработчиком выглядит как удалено + добавлено.
```

#### Doctor

```bash
$ scripe astraflow doctor
# В этом репозитории все проверки проходят, кроме одного предупреждения:
#   WARN  1 file(s) still reference MediatR or AutoMapper
# Проверки: .NET SDK, CLI установлена и синхронизирована, согласованность семейства пакетов,
# централизованное управление пакетами, изоляция генераторов, устаревшие ссылки на MediatR/AutoMapper.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# Находит использование MediatR / AutoMapper в файлах .cs и .csproj.
# Измерено на SCRIPE-Backend/src: около 25 секунд, 1 кандидат на миграцию.
```

## Особенности и устранение неполадок

> [!WARNING]
> **Идентификаторы элементов содержат номера строк**
> 
> Идентификаторы выглядят как File.cs:42:request-handler. Вставка или удаление строки над обработчиком меняет его идентификатор, поэтому diff и compare показывают его как удалённый плюс добавленный, хотя обработчик не менялся. Небольшие парные добавления/удаления в одном файле считайте шумом, а после крупных правок обновляйте базовую линию.

> [!WARNING]
> **Инспекция — текстовый поиск, а не Roslyn**
> 
> AstraFlow CLI ищет токены IRequestHandler<, IStreamRequestHandler<, INotificationHandler<, IObjectMappingRule и IProjection<. Семантического анализа нет: динамически зарегистрированные обработчики, сгенерированный код и токены в комментариях и строках не распознаются как таковые.

> [!NOTE]
> **Семантика кода завершения validate**
> 
> validate завершается с кодом 1 только если целевой путь отсутствует или цель .json содержит некорректный JSON. Замечания в отчёте код завершения не меняют, поэтому читайте массив findings (или используйте SARIF), а не полагайтесь на код выхода как на шлюз качества.

> [!NOTE]
> **Долгое сканирование всего бэкенда**
> 
> На SCRIPE-Backend/src отчёт занимает около 6 секунд, graph — около 4 секунд (972 строки), scan — около 25 секунд. При итерациях сужайте путь до папки модуля, а в CI предпочитайте export или report повторным запускам scan.

> [!NOTE]
> **Пути по умолчанию различаются**
> 
> Команды scripe astraflow по умолчанию работают с SCRIPE-Backend, а «сырой» инструмент astraflow (и scripe astraflow run) — с текущей папкой. Указывайте путь явно, если вызываете run из другой рабочей папки.

> [!TIP]
> **Предпросмотр перед запуском**
> 
> Команды жизненного цикла и passthrough принимают --dry-run и выводят точную исходную команду. Используйте это, чтобы скопировать строку в скрипты или проверить версию, которую выберут install или update.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Документация Arch Intel](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Документация Quality Check](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

