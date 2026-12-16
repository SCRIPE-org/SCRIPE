# Documentación de Scaff Blueprint

Referencia arquitectónica y manual operativo completo para scaffBlueprint dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para scaffBlueprint, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    bp(["Nodo Bp"])
    schema{{"Nodo Schema"}}
    ast(["Nodo Ast"])
    disk(["Nodo Disk"])
    bp -->|"Transición Validate"| schema
    schema -->|"Transición Compile"| ast
    ast -->|"Transición Emit"| disk
```

**Simulación Interactiva de CLI y Terminal**

#### Validate Blueprint

```bash
$ scripe blueprint validate ./blueprints/billing.json
Motor SCRIPE: Ejecutado exitosamente para [Val]. Artefactos generados verificados sin advertencias.
```

#### Reverse Engineer

```bash
$ scripe blueprint init -m Logistics
Motor SCRIPE: Ejecutado exitosamente para [Init]. Artefactos generados verificados sin advertencias.
```

#### Monorepo Rebrand

```bash
$ scripe rebrand --name "SCRIPE" --confirm
Motor SCRIPE: Ejecutado exitosamente para [Rebrand]. Artefactos generados verificados sin advertencias.
```

#### Codegen Gate

```bash
$ scripe verify-codegen --quick
Motor SCRIPE: Ejecutado exitosamente para [Verify]. Artefactos generados verificados sin advertencias.
```

## Documentación de Scaff Blueprint

### Comando Validate

Ejecuta el comando empresarial Validate con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Init

Ejecuta el comando empresarial Init con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe blueprint init -m <Module>

# Real-world usage:
$ scripe blueprint init -m Logistics
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Existing module to inspect and reverse-engineer into a blueprint manifest |

### Comando Rebrand

Ejecuta el comando empresarial Rebrand con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Verify

Ejecuta el comando empresarial Verify con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Scaff Blueprint**
> 
> Referencia arquitectónica y manual operativo completo para scaffBlueprint dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Documentación de Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

