# Loc Engine Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für locEngine im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für locEngine mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    en(["En-Knoten"])
    ast(["Ast-Knoten"])
    matrix{{"Matrix-Knoten"}}
    sync(["Sync-Knoten"])
    en -->|"Extract-Übergang"| ast
    ast -->|"Compare-Übergang"| matrix
    matrix -->|"Backfill-Übergang"| sync
```

**Interaktive CLI- & Terminal-Simulation**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
SCRIPE Engine: Erfolgreich ausgeführt für [Validate]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
SCRIPE Engine: Erfolgreich ausgeführt für [Sync]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Language Coverage

```bash
$ scripe locale stats --json
SCRIPE Engine: Erfolgreich ausgeführt für [Stats]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
SCRIPE Engine: Erfolgreich ausgeführt für [Fix]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Loc Engine Dokumentation

### ValidateLocales-Befehl

Führt den Enterprise-Befehl ValidateLocales mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### LocaleAdd-Befehl

Führt den Enterprise-Befehl LocaleAdd mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### LocaleSync-Befehl

Führt den Enterprise-Befehl LocaleSync mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### LocaleStats-Befehl

Führt den Enterprise-Befehl LocaleStats mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### LocaleFixUndef-Befehl

Führt den Enterprise-Befehl LocaleFixUndef mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### LocaleExport-Befehl

Führt den Enterprise-Befehl LocaleExport mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Loc Engine Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für locEngine im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

