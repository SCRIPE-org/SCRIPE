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
$ scripe arch-check --strict
Moteur SCRIPE : Exécution réussie pour [Arch]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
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
$ scripe arch-check [--target frontend|backend] [--json] [--strict]

# Real-world usage:
$ scripe arch-check --strict
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --target <target> | frontend | backend | all | all | Scope architecture enforcement to specific layer |
| --json | boolean | false | Output dependency graph violations as structured JSON |
| --strict | boolean | false | Fail immediately if Domain imports Application, or View imports IApiService |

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

Génère un graphe visuel interactif de dépendances de tous les assemblys C# et sous-modules frontend Next.js.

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
$ scripe docs sync [--validate] [--coverage]

# Real-world usage:
$ scripe docs sync --validate
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --validate | boolean | false | Assert all TypeScript symbols and API routes match documentation specs |
| --coverage | boolean | false | Calculate documentation coverage percentage across all platform modules |

> [!NOTE]
> **Documentation Arch Intel**
> 
> Référence architecturale et manuel opérationnel complet pour archIntel au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

