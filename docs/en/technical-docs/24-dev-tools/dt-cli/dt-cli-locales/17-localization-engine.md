# Loc Engine

Audit EN/AR and 7-language Docs Portal locale parity, scaffold new languages, sync missing keys, and export localization reports.

Deep architectural dive and developer guide for locEngine, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    en(["En Node"])
    ast(["Ast Node"])
    matrix{{"Matrix Node"}}
    sync(["Sync Node"])
    en -->|"Extract Transition"| ast
    ast -->|"Compare Transition"| matrix
    matrix -->|"Backfill Transition"| sync
```

**Interactive CLI & Terminal Simulation**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
SCRIPE Engine: Executed successfully for [Validate]. Generated artifacts verified with 0 warnings.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
SCRIPE Engine: Executed successfully for [Sync]. Generated artifacts verified with 0 warnings.
```

#### Language Coverage

```bash
$ scripe locale stats --json
SCRIPE Engine: Executed successfully for [Stats]. Generated artifacts verified with 0 warnings.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
SCRIPE Engine: Executed successfully for [Fix]. Generated artifacts verified with 0 warnings.
```

## Loc Engine

### ValidateLocales Command

Executes platform operational workflow for ValidateLocales with type-safe parameters, verification gates, and dry-run preview support.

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

### LocaleAdd Command

Executes platform operational workflow for LocaleAdd with type-safe parameters, verification gates, and dry-run preview support.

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

### LocaleSync Command

Executes platform operational workflow for LocaleSync with type-safe parameters, verification gates, and dry-run preview support.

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

### LocaleStats Command

Executes platform operational workflow for LocaleStats with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### LocaleFixUndef Command

Executes platform operational workflow for LocaleFixUndef with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### LocaleExport Command

Executes platform operational workflow for LocaleExport with type-safe parameters, verification gates, and dry-run preview support.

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
> **Loc Engine**
> 
> Audit EN/AR and 7-language Docs Portal locale parity, scaffold new languages, sync missing keys, and export localization reports.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

