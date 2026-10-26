# Documentación de Loc Engine

Referencia arquitectónica y manual operativo completo para locEngine dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para locEngine, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    en(["Nodo En"])
    ast(["Nodo Ast"])
    matrix{{"Nodo Matrix"}}
    sync(["Nodo Sync"])
    en -->|"Transición Extract"| ast
    ast -->|"Transición Compare"| matrix
    matrix -->|"Transición Backfill"| sync
```

**Simulación Interactiva de CLI y Terminal**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
Motor SCRIPE: Ejecutado exitosamente para [Validate]. Artefactos generados verificados sin advertencias.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
Motor SCRIPE: Ejecutado exitosamente para [Sync]. Artefactos generados verificados sin advertencias.
```

#### Language Coverage

```bash
$ scripe locale stats --json
Motor SCRIPE: Ejecutado exitosamente para [Stats]. Artefactos generados verificados sin advertencias.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
Motor SCRIPE: Ejecutado exitosamente para [Fix]. Artefactos generados verificados sin advertencias.
```

## Documentación de Loc Engine

### Comando ValidateLocales

Ejecuta el comando empresarial ValidateLocales con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando LocaleAdd

Ejecuta el comando empresarial LocaleAdd con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando LocaleSync

Ejecuta el comando empresarial LocaleSync con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando LocaleStats

Ejecuta el comando empresarial LocaleStats con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### Comando LocaleFixUndef

Ejecuta el comando empresarial LocaleFixUndef con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### Comando LocaleExport

Ejecuta el comando empresarial LocaleExport con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Loc Engine**
> 
> Referencia arquitectónica y manual operativo completo para locEngine dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

