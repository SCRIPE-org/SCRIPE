# Documentation Loc Engine

Référence architecturale et manuel opérationnel complet pour locEngine au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour locEngine, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    en(["Nœud En"])
    ast(["Nœud Ast"])
    matrix{{"Nœud Matrix"}}
    sync(["Nœud Sync"])
    en -->|"Transition Extract"| ast
    ast -->|"Transition Compare"| matrix
    matrix -->|"Transition Backfill"| sync
```

**Simulation Interactive de CLI & Terminal**

#### Key Parity Gate

```bash
$ scripe validate-locales --strict
Moteur SCRIPE : Exécution réussie pour [Validate]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Sync Missing Keys

```bash
$ scripe locale sync ar -m Invoicing
Moteur SCRIPE : Exécution réussie pour [Sync]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Language Coverage

```bash
$ scripe locale stats --json
Moteur SCRIPE : Exécution réussie pour [Stats]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Fix Undefined Values

```bash
$ scripe locale fix-undefined --dry-run
Moteur SCRIPE : Exécution réussie pour [Fix]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Loc Engine

### Commande ValidateLocales

Exécute la commande d'entreprise ValidateLocales avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande LocaleAdd

Exécute la commande d'entreprise LocaleAdd avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande LocaleSync

Exécute la commande d'entreprise LocaleSync avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande LocaleStats

Exécute la commande d'entreprise LocaleStats avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe locale stats [--json]

# Real-world usage:
$ scripe locale stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output completion percentages across all 7 official platform locales |

### Commande LocaleFixUndef

Exécute la commande d'entreprise LocaleFixUndef avec des paramètres typés, des contrôles de sécurité et un aperçu.

<!-- Syntax & Example -->
```bash
$ scripe locale fix-undefined [--dry-run]

# Real-world usage:
$ scripe locale fix-undefined
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Report undefined/null dictionary entries without modifying files |

### Commande LocaleExport

Exécute la commande d'entreprise LocaleExport avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Loc Engine**
> 
> Référence architecturale et manuel opérationnel complet pour locEngine au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

