# Arch Intel

Audit 99 Clean Architecture & security rules (arch-check), visualize dependency graphs, measure complexity, find dead code, and manage 13 docs CLI workflows.

Deep architectural dive and developer guide for archIntel, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    ast(["Ast Node"])
    rules{{"Rules Node"}}
    matrix(["Matrix Node"])
    gate(["Gate Node"])
    ast -->|"Parse Transition"| rules
    rules -->|"Evaluate Transition"| matrix
    matrix -->|"Enforce Transition"| gate
```

**Interactive CLI & Terminal Simulation**

#### Clean Arch Verification

```bash
$ scripe arch-check --changed --base origin/development
SCRIPE Engine: Executed successfully for [Arch]. Generated artifacts verified with 0 warnings.
```

#### Module Dependency Graph

```bash
$ scripe graph --format mermaid
SCRIPE Engine: Executed successfully for [Graph]. Generated artifacts verified with 0 warnings.
```

#### Dead Code Detection

```bash
$ scripe unused --all
SCRIPE Engine: Executed successfully for [Unused]. Generated artifacts verified with 0 warnings.
```

#### CQRS Benchmarks

```bash
$ scripe benchmark --iterations 5000
SCRIPE Engine: Executed successfully for [Bench]. Generated artifacts verified with 0 warnings.
```

## Arch Intel

### ArchCheck Command

Scans the monorepo against Clean Architecture boundary invariants, verifying zero illegal inward dependencies from Domain to outer layers.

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

### Search Command

Performs an AST-aware semantic search across all entities, CQRS handlers, and endpoints without noise from generated files.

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

### Graph Command

Generates an interactive visual dependency graph of all C# assemblies and Vite + TanStack Router frontend submodules in Mermaid, text, or JSON format.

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

### Unused Command

Scans the monorepo for dead code, unused exports, orphaned DTOs, and unreferenced database repositories.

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

### Benchmark Command

Executes micro-benchmarks on critical Hot Paths (e.g., AstraFlow mediator, JSON serialization, L2 cache lookups) to detect memory regressions.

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

### DocsSync Command

Synchronizes markdown documentation and OpenAPI contracts with TypeScript client models and Zod validation schemas.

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
> **Arch Intel**
> 
> Audit 99 Clean Architecture & security rules (arch-check), visualize dependency graphs, measure complexity, find dead code, and manage 13 docs CLI workflows.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

