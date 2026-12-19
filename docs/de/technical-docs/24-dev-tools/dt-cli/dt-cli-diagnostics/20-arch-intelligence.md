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
$ scripe arch-check --changed --base origin/development
SCRIPE Engine: Erfolgreich ausgeführt für [Arch]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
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
$ scripe arch-check [--target all|frontend|backend|mobile] [--depth quick|standard|deep] [--rules <ids...>] [--changed] [--base <ref>] [--export html|docx|json] [--fix] [--json]

# Real-world usage (99 active rules: 50 BE, 44 FE, 5 MO):
$ scripe arch-check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | all | frontend | backend | mobile | all | Scope audit to backend (BE-000..051), frontend (FE-001..047), or mobile (MO-001..005) |
| --depth <depth> | quick | standard | deep | deep | Scan depth from structural checks to full AST/security rules |
| --rules <rules...> | string[] | all | Run specific rules (e.g. BE-043,BE-044,BE-045,FE-037) |
| --changed / --base <ref> | boolean / string | false | Scope reported violations to PR-changed files against git base ref |
| --export <fmt> / -o <dir> | docx | html | json | - | Export compliance report or emit JSON to stdout (--json) |
| --fix | boolean | false | Auto-remediate supported frontend barrel/import findings |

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

Generiert einen interaktiven visuellen Abhängigkeitsgraphen aller C#-Assemblys und Vite + TanStack Router-Frontend-Submodule im Mermaid-, Text- oder JSON-Format.

<!-- Syntax & Example -->
```bash
$ scripe graph [--format mermaid|text|json] [--json]

# Real-world usage:
$ scripe graph --format mermaid
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --format <fmt> | mermaid | text | json | mermaid | Output dependency graph diagram format |
| --json | boolean | false | Emit machine-readable adjacency graph JSON |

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
$ scripe docs <sync|validate|coverage|health|stats|list|search|diff|open|new|export|clean|ci> [options]

# Sync dev-tools across all 7 languages & run CI drift gate:
$ scripe docs sync --category dev-tools --lang all
$ scripe docs export --format pdf --book --toc --lang en
$ scripe docs ci --fail-on-drift --fail-on-orphans
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| sync / validate / coverage / health | subcommand | - | Compile Portal TS sources to 7-language Markdown, audit quality, and score pages (0–100) |
| export --format <md|html|pdf|docx> | subcommand | - | Export single pages or full --book bundles with --toc, --cover, and --theme |
| list / search / diff / open / new / clean | subcommand | - | Browse, full-text search, diff, scaffold, or prune generated docs |
| ci --fail-on-drift | subcommand | - | CI gate exiting 1 on drift, orphans, missing coverage, or low health |

> [!NOTE]
> **Arch Intel Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für archIntel im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

