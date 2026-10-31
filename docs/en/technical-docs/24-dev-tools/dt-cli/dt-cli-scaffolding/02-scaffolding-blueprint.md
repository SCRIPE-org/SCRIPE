# Scaff Blueprint

Comprehensive architectural reference and operational manual for scaffBlueprint within the SCRIPE ecosystem.

Deep architectural dive and developer guide for scaffBlueprint, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    bp(["Bp Node"])
    schema{{"Schema Node"}}
    ast(["Ast Node"])
    disk(["Disk Node"])
    bp -->|"Validate Transition"| schema
    schema -->|"Compile Transition"| ast
    ast -->|"Emit Transition"| disk
```

**Interactive CLI & Terminal Simulation**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
SCRIPE Engine: Executed successfully for [Val]. Generated artifacts verified with 0 warnings.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
SCRIPE Engine: Executed successfully for [Init]. Generated artifacts verified with 0 warnings.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
SCRIPE Engine: Executed successfully for [Rebrand]. Generated artifacts verified with 0 warnings.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
SCRIPE Engine: Executed successfully for [Verify]. Generated artifacts verified with 0 warnings.
```

## Scaff Blueprint

### Validate Command

Executes platform operational workflow for Validate with type-safe parameters, verification gates, and dry-run preview support.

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

### Init Command

Executes platform operational workflow for Init with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Rebrand Command

Executes platform operational workflow for Rebrand with type-safe parameters, verification gates, and dry-run preview support.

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

### Verify Command

Executes platform operational workflow for Verify with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe verify-codegen [--quick]

# Real-world usage:
$ scripe verify-codegen --quick
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Run in-memory AST validation and skip slow compilation passes |

> [!NOTE]
> **Scaff Blueprint**
> 
> Comprehensive architectural reference and operational manual for scaffBlueprint within the SCRIPE ecosystem.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

