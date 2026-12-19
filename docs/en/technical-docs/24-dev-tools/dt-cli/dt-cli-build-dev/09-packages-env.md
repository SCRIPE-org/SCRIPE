# Packages Env

Add, remove, audit, and inspect dependencies across NuGet (.NET 10) and pnpm (Vite + TanStack Router / CLI) packages.

Deep architectural dive and developer guide for packagesEnv, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    root(["Root Node"])
    nuget(["Nuget Node"])
    pnpm{{"Pnpm Node"}}
    cache(["Cache Node"])
    root -->|"RestoreBe Transition"| nuget
    root -->|"RestoreFe Transition"| pnpm
    pnpm -->|"Cache Transition"| cache
```

**Interactive CLI & Terminal Simulation**

#### Restore Monorepo

```bash
$ scripe restore --frozen
SCRIPE Engine: Executed successfully for [Restore]. Generated artifacts verified with 0 warnings.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
SCRIPE Engine: Executed successfully for [Clean]. Generated artifacts verified with 0 warnings.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
SCRIPE Engine: Executed successfully for [Add]. Generated artifacts verified with 0 warnings.
```

#### Outdated Audit

```bash
$ scripe outdated --json
SCRIPE Engine: Executed successfully for [Outdated]. Generated artifacts verified with 0 warnings.
```

## Packages Env

### Restore Command

Executes platform operational workflow for Restore with type-safe parameters, verification gates, and dry-run preview support.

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

### Clean Command

Executes platform operational workflow for Clean with type-safe parameters, verification gates, and dry-run preview support.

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

### AddPkg Command

Executes platform operational workflow for AddPkg with type-safe parameters, verification gates, and dry-run preview support.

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

### Outdated Command

Executes platform operational workflow for Outdated with type-safe parameters, verification gates, and dry-run preview support.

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
> **Packages Env**
> 
> Add, remove, audit, and inspect dependencies across NuGet (.NET 10) and pnpm (Vite + TanStack Router / CLI) packages.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

