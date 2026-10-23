# Arch Intel

Comprehensive architectural reference and operational manual for archIntel within the SCRIPE ecosystem.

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
$ scripe arch-check --strict
SCRIPE Engine: Executed successfully for [Arch]. Generated artifacts verified with 0 warnings.
```

#### Module Dependency Graph

```bash
$ scripe graph --svg ./dist/graph.svg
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

Executes enterprise command ArchCheck with type-safe parameters, safety gates, and dry-run preview support.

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

### Search Command

Executes enterprise command Search with type-safe parameters, safety gates, and dry-run preview support.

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

Executes enterprise command Graph with type-safe parameters, safety gates, and dry-run preview support.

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

### Unused Command

Executes enterprise command Unused with type-safe parameters, safety gates, and dry-run preview support.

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

Executes enterprise command Benchmark with type-safe parameters, safety gates, and dry-run preview support.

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

Executes enterprise command DocsSync with type-safe parameters, safety gates, and dry-run preview support.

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
> **Arch Intel**
> 
> Comprehensive architectural reference and operational manual for archIntel within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

