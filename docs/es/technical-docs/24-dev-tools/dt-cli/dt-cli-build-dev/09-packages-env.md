# Documentación de Packages Env

Referencia arquitectónica y manual operativo completo para packagesEnv dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para packagesEnv, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    root(["Nodo Root"])
    nuget(["Nodo Nuget"])
    pnpm{{"Nodo Pnpm"}}
    cache(["Nodo Cache"])
    root -->|"Transición RestoreBe"| nuget
    root -->|"Transición RestoreFe"| pnpm
    pnpm -->|"Transición Cache"| cache
```

**Simulación Interactiva de CLI y Terminal**

#### Restore Monorepo

```bash
$ scripe restore --frozen
Motor SCRIPE: Ejecutado exitosamente para [Restore]. Artefactos generados verificados sin advertencias.
```

#### Deep Cleanup

```bash
$ scripe clean --deep
Motor SCRIPE: Ejecutado exitosamente para [Clean]. Artefactos generados verificados sin advertencias.
```

#### Layered Package Add

```bash
$ scripe add backend FluentValidation -m Billing -l Application
Motor SCRIPE: Ejecutado exitosamente para [Add]. Artefactos generados verificados sin advertencias.
```

#### Outdated Audit

```bash
$ scripe outdated --json
Motor SCRIPE: Ejecutado exitosamente para [Outdated]. Artefactos generados verificados sin advertencias.
```

## Documentación de Packages Env

### Comando Restore

Ejecuta el comando empresarial Restore con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Clean

Ejecuta el comando empresarial Clean con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando AddPkg

Ejecuta el comando empresarial AddPkg con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando Outdated

Ejecuta el comando empresarial Outdated con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Packages Env**
> 
> Referencia arquitectónica y manual operativo completo para packagesEnv dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

