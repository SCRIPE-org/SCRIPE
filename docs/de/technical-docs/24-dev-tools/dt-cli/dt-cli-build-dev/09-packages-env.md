# Packages Env Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für packagesEnv im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für packagesEnv mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    root(["Root-Knoten"])
    nuget(["Nuget-Knoten"])
    pnpm{{"Pnpm-Knoten"}}
    cache(["Cache-Knoten"])
    root -->|"RestoreBe-Übergang"| nuget
    root -->|"RestoreFe-Übergang"| pnpm
    pnpm -->|"Cache-Übergang"| cache
```

**Interaktive CLI- & Terminal-Simulation**

#### Restore Monorepo

```bash
$ scripe restore --frozen
SCRIPE Engine: Erfolgreich ausgeführt für [Restore]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
SCRIPE Engine: Erfolgreich ausgeführt für [Clean]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
SCRIPE Engine: Erfolgreich ausgeführt für [Add]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Outdated Audit

```bash
$ scripe outdated --json
SCRIPE Engine: Erfolgreich ausgeführt für [Outdated]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Packages Env Dokumentation

### Restore-Befehl

Führt den Enterprise-Befehl Restore mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe install [target] / $ scripe restore [target] [--frozen]

# Real-world usage:
$ scripe restore --frozen
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Subsystem to restore |
| --frozen | boolean | false | Enforce frozen lockfile check in CI pipeline |

### Clean-Befehl

Führt den Enterprise-Befehl Clean mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe clean [target] [--deep] [--dry-run]

# Real-world usage:
$ scripe clean --deep
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | backend | frontend | docs | docker | all | Target cleanup area |
| --deep | boolean | false | Also purge node_modules and global NuGet caches |
| --dry-run | boolean | false | Preview directories and total megabytes that would be deleted |

### AddPkg-Befehl

Führt den Enterprise-Befehl AddPkg mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe add <target> <packages...> [options] / $ scripe remove-pkg <target> <packages...>

# Real-world usage:
$ scripe add backend Polly -m Billing -l Infrastructure
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | cli | - | Target platform subsystem |
| <packages...> | string (space-separated) | - | Package names to add or remove |
| -D, --dev | boolean | false | Install as devDependency (frontend only) |
| -m, --module <name> | string | - | Target backend module (required for backend) |
| -l, --layer <layer> | Domain | Application | Infrastructure | Application | Specific Clean Architecture layer csproj to mutate |
| --dry-run | boolean | false | Preview dependency mutations |

### Outdated-Befehl

Führt den Enterprise-Befehl Outdated mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe outdated [target] [--json] / $ scripe deps [target] [--tree]

# Real-world usage:
$ scripe deps backend -m Billing --tree
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | cli | docs | all | Target scope |
| --json | boolean | false | Machine-readable JSON output for CI pipeline |
| --tree | boolean | false | Render hierarchical visual dependency tree in terminal |

> [!NOTE]
> **Packages Env Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für packagesEnv im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

