# Documentation Arch Intel

Référence architecturale et manuel opérationnel complet pour archIntel au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour archIntel, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    ast(["Nœud Ast"])
    rules{{"Nœud Rules"}}
    matrix(["Nœud Matrix"])
    gate(["Nœud Gate"])
    ast -->|"Transition Parse"| rules
    rules -->|"Transition Evaluate"| matrix
    matrix -->|"Transition Enforce"| gate
```

**Simulation Interactive de CLI & Terminal**

#### Clean Arch Verification

```bash
$ scripe arch-check --changed --base origin/development
Moteur SCRIPE : Exécution réussie pour [Arch]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
Moteur SCRIPE : Exécution réussie pour [Graph]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Dead Code Detection

```bash
$ scripe unused --all
Moteur SCRIPE : Exécution réussie pour [Unused]. Artefacts générés vérifiés avec 0 avertissement.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
Moteur SCRIPE : Exécution réussie pour [Bench]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Arch Intel

### Commande ArchCheck

Analyse le monorepo par rapport aux invariants de frontière de Clean Architecture, vérifiant zéro dépendance interne illégale du Domaine vers les couches externes.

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

### Commande Search

Effectue une recherche sémantique basée sur l'AST sur toutes les entités, gestionnaires CQRS et points de terminaison.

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

### Commande Graph

Génère un graphe visuel interactif de dépendances de tous les assemblys C# et sous-modules frontend Vite + TanStack Router.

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

### Commande Unused

Analyse le monorepo pour détecter le code mort, les exports inutilisés, les DTO orphelins et les dépôts de base de données non référencés.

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

### Commande Benchmark

Exécute des micro-benchmarks sur les chemins critiques pour détecter les régressions de mémoire.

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

### Commande DocsSync

Synchronise la documentation markdown et les contrats OpenAPI avec les modèles clients TypeScript et les schémas Zod.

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
> **Documentation Arch Intel**
> 
> Référence architecturale et manuel opérationnel complet pour archIntel au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

