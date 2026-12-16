# Scaff Blueprint Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für scaffBlueprint im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für scaffBlueprint mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    bp(["Bp-Knoten"])
    schema{{"Schema-Knoten"}}
    ast(["Ast-Knoten"])
    disk(["Disk-Knoten"])
    bp -->|"Validate-Übergang"| schema
    schema -->|"Compile-Übergang"| ast
    ast -->|"Emit-Übergang"| disk
```

**Interaktive CLI- & Terminal-Simulation**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
SCRIPE Engine: Erfolgreich ausgeführt für [Val]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
SCRIPE Engine: Erfolgreich ausgeführt für [Init]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
SCRIPE Engine: Erfolgreich ausgeführt für [Rebrand]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
SCRIPE Engine: Erfolgreich ausgeführt für [Verify]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Scaff Blueprint Dokumentation

### Validate-Befehl

Führt den Enterprise-Befehl Validate mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe blueprint validate [file] [--all]

# Real-world usage:
$ scripe blueprint validate .scripe/blueprints/venue.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [file] | string (filepath) | - | Path to .scripe-blueprint.json file to validate |
| --all | boolean | false | Scan and validate all blueprints inside .scripe/blueprints/ |

### Init-Befehl

Führt den Enterprise-Befehl Init mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Rebrand-Befehl

Führt den Enterprise-Befehl Rebrand mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe rebrand -n <Name> [options]

# Real-world usage:
$ scripe rebrand -n "SCRIPE" --prefix "scripe" --domain "scripe.io" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -n, --name <name> | string (required) | - | New enterprise brand name (e.g., SCRIPE) |
| --prefix <prefix> | string | lowercase name | Cookie, local-storage, and Redis key prefix |
| --domain <domain> | string | <name>.com | Default platform domain |
| --skip-rename | boolean | false | Skip renaming physical directories and .sln files |
| --dry-run | boolean | false | Preview replacement matches across all files |
| --confirm | boolean | false | Execute irreversible in-place replacement without prompt |

### Verify-Befehl

Führt den Enterprise-Befehl Verify mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]
$ scripe catalog <discover|diff|sync> [-e <env>] [--dry-run]

# Real-world usage (powered by @scripe/codegen v5.0.0):
$ scripe verify-codegen --quick
$ scripe catalog diff -e development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run @scripe/codegen BlueprintV1 validation and golden checks without slow builds |
| catalog discover | diff | sync | subcommand | - | Reconcile code-defined permissions, roles, features, editions, workspaces, and menus against DB |

> [!NOTE]
> **Scaff Blueprint Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für scaffBlueprint im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Code App Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

