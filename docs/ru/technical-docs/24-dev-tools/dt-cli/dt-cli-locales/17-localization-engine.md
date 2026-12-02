# Документация Loc Engine

Полное архитектурное руководство и руководство по эксплуатации для locEngine в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для locEngine с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    en(["Узел En"])
    ast(["Узел Ast"])
    matrix{{"Узел Matrix"}}
    sync(["Узел Sync"])
    en -->|"Переход Extract"| ast
    ast -->|"Переход Compare"| matrix
    matrix -->|"Переход Backfill"| sync
```

**Интерактивная симуляция CLI и терминала**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
Движок SCRIPE: Успешно выполнено для [Validate]. Сгенерированные артефакты проверены без предупреждений.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
Движок SCRIPE: Успешно выполнено для [Sync]. Сгенерированные артефакты проверены без предупреждений.
```

#### Language Coverage

```bash
$ scripe locale stats --json
Движок SCRIPE: Успешно выполнено для [Stats]. Сгенерированные артефакты проверены без предупреждений.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
Движок SCRIPE: Успешно выполнено для [Fix]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Loc Engine

### Команда ValidateLocales

Выполняет корпоративную команду ValidateLocales с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe validate-locales [--strict] [--docs] [--fix]

# Real-world usage:
$ scripe validate-locales --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --strict | boolean | false | Fail verification gate if any language has missing keys or empty strings |
| --docs | boolean | false | Audit documentation portal translations across all 7 supported locales |
| --fix | boolean | false | Automatically backfill missing keys from English baseline with TODO placeholder |

### Команда LocaleAdd

Выполняет корпоративную команду LocaleAdd с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe locale add <langCode> [-m <module>]

# Real-world usage:
$ scripe locale add ja -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (ISO-639-1) | - | Two-letter language code to scaffold (e.g. ja, it, pt) |
| -m, --module <name> | string | all | Target module to receive new locale dictionary structure |

### Команда LocaleSync

Выполняет корпоративную команду LocaleSync с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe locale sync <langCode> [-m <module>] [--dry-run]

# Real-world usage:
$ scripe locale sync ar -m Invoicing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <langCode> | string (required) | - | Target language to synchronize with English baseline |
| -m, --module <name> | string | all | Target module to synchronize |
| --dry-run | boolean | false | Preview keys to add without modifying filesystem dictionary files |

### Команда LocaleStats

Выполняет корпоративную команду LocaleStats с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### Команда LocaleFixUndef

Выполняет корпоративную команду LocaleFixUndef с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### Команда LocaleExport

Выполняет корпоративную команду LocaleExport с типобезопасными параметрами, проверками безопасности и режимом симуляции.

<!-- Syntax & Example -->
```bash
$ scripe locale export [--format csv|xliff] [--out <dir>]

# Real-world usage:
$ scripe locale export --format xliff --out ./translations
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | csv | xliff | xliff | Export translation files for professional localization agencies |
| --out <dir> | string (filepath) | ./i18n-exports | Destination folder path for translation bundles |

> [!NOTE]
> **Документация Loc Engine**
> 
> Полное архитектурное руководство и руководство по эксплуатации для locEngine в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

