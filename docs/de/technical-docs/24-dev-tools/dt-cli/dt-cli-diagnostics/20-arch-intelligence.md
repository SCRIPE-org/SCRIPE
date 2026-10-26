# Arch Intel Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für archIntel im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für archIntel mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    ast(["Ast-Knoten"])
    rules{{"Rules-Knoten"}}
    matrix(["Matrix-Knoten"])
    gate(["Gate-Knoten"])
    ast -->|"Parse-Übergang"| rules
    rules -->|"Evaluate-Übergang"| matrix
    matrix -->|"Enforce-Übergang"| gate
```

**Interaktive CLI- & Terminal-Simulation**

#### Clean Arch Verification

```bash
$ scripe arch-check --strict
SCRIPE Engine: Erfolgreich ausgeführt für [Arch]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
SCRIPE Engine: Erfolgreich ausgeführt für [Graph]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Dead Code Detection

```bash
$ scripe unused --all
SCRIPE Engine: Erfolgreich ausgeführt für [Unused]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
SCRIPE Engine: Erfolgreich ausgeführt für [Bench]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Arch Intel Dokumentation

### ArchCheck-Befehl

Überprüft das Monorepo auf Clean Architecture-Grenz-Invarianten und verifiziert, dass keine unzulässigen Inward-Abhängigkeiten von Domain zu äußeren Schichten bestehen.

<!-- Syntax & Example -->
```bash
$ scripe arch-check [--target frontend|backend] [--json] [--strict]

# Real-world usage:
$ scripe arch-check --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | frontend | backend | all | all | Scope architecture enforcement to specific layer |
| --json | boolean | false | Output dependency graph violations as structured JSON |
| --strict | boolean | false | Fail immediately if Domain imports Application, or View imports IApiService |

### Search-Befehl

Führt eine AST-bewusste semantische Suche über alle Entitäten, CQRS-Handler und Endpunkte ohne Rauschen aus generierten Dateien durch.

<!-- Syntax & Example -->
```bash
$ scripe search <query> [--type entity|handler|hook|route]

# Real-world usage:
$ scripe search Invoice --type entity
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <query> | string (required) | - | Symbol or term to locate across monorepo AST index |
| --type <type> | entity | handler | hook | route | all | all | Filter results by semantic architectural symbol type |

### Graph-Befehl

Generiert einen interaktiven visuellen Abhängigkeitsgraphen aller C#-Assemblys und Next.js-Frontend-Submodule im DOT- oder JSON-Format.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format dot|json|svg] [--out <path>]

# Real-world usage:
$ scripe graph --format svg --out ./dist/modules.svg
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | dot | json | svg | dot | Output diagram format for visual graph visualization |
| --out <path> | string (filepath) | - | Destination file path for generated module dependency diagram |

### Unused-Befehl

Scannt das Monorepo nach totem Code, unbenutzten Exporten, verwaisten DTOs und unreferenzierten Datenbank-Repositories.

<!-- Syntax & Example -->
```bash
$ scripe unused [--all] [--fix]

# Real-world usage:
$ scripe unused --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Detect unused DTOs, mappers, domain events, and React hooks |
| --fix | boolean | false | Safely unregister or delete unreferenced boilerplate files |

### Benchmark-Befehl

Führt Mikro-Benchmarks auf kritischen Hot Paths aus, um Speicher-Regressionen zu erkennen.

<!-- Syntax & Example -->
```bash
$ scripe benchmark [--iterations <n>] [--profile memory|throughput]

# Real-world usage:
$ scripe benchmark --iterations 10000
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --iterations <n> | integer | 1000 | Number of operations to benchmark in tight loop execution |
| --profile <type> | memory | throughput | all | all | Performance profiling focus: allocations or RPS |

### DocsSync-Befehl

Synchronisiert Markdown-Dokumentation und OpenAPI-Verträge mit TypeScript-Client-Modellen und Zod-Validierungsschemata.

<!-- Syntax & Example -->
```bash
$ scripe docs sync [--validate] [--coverage]

# Real-world usage:
$ scripe docs sync --validate
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --validate | boolean | false | Assert all TypeScript symbols and API routes match documentation specs |
| --coverage | boolean | false | Calculate documentation coverage percentage across all platform modules |

> [!NOTE]
> **Arch Intel Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für archIntel im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

