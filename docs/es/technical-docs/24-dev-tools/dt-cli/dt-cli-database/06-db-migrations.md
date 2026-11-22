# Documentación de Db Migrations

Referencia arquitectónica y manual operativo completo para dbMigrations dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para dbMigrations, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    model(["Nodo Model"])
    pg(["Nodo Pg"])
    sql{{"Nodo Sql"}}
    ora(["Nodo Ora"])
    model -->|"Transición Pg"| pg
    model -->|"Transición Sql"| sql
    model -->|"Transición Ora"| ora
```

**Simulación Interactiva de CLI y Terminal**

#### Add Tri-Provider Migration

```bash
$ scripe db add-migration AddInvoiceLineItems -m Billing
Motor SCRIPE: Ejecutado exitosamente para [Add]. Artefactos generados verificados sin advertencias.
```

#### Update All Modules

```bash
$ scripe db update --all
Motor SCRIPE: Ejecutado exitosamente para [Upd]. Artefactos generados verificados sin advertencias.
```

#### Migration Status

```bash
$ scripe db status --all
Motor SCRIPE: Ejecutado exitosamente para [Status]. Artefactos generados verificados sin advertencias.
```

#### Schema Diff

```bash
$ scripe db diff -m Billing
Motor SCRIPE: Ejecutado exitosamente para [Diff]. Artefactos generados verificados sin advertencias.
```

## Documentación de Db Migrations

### Comando AddMigration

Ejecuta el comando empresarial AddMigration con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db add-migration <name> -m <module> [options]

# Real-world usage:
$ scripe db add-migration AddEncryptedTaxId -m Billing -p PostgreSql
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Migration name in PascalCase |
| -m, --module <module> | string (required) | - | Target backend module name |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | All | Generate for a specific provider only (default: all 3 simultaneously) |
| -e, --env <environment> | production | development | local | local | Target environment configuration |
| --no-build | boolean | false | Use existing build outputs and skip EF Core's solution compilation |

### Comando Update

Ejecuta el comando empresarial Update con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db update [-m <module> | --all] [options]

# Real-world usage:
$ scripe db update --all --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string | - | Target backend module name |
| --all | boolean | false | Update all modules across active database provider |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | Configured | Specific database provider |
| -e, --env <environment> | production | development | local | local | Target environment |
| --confirm | boolean | false | Required when applying migrations to Production environment |
| --no-build | boolean | false | Use existing build outputs to accelerate execution |
| --show-errors | boolean | false | Display detailed diagnostic cards and stack traces on failure |
| -v, --verbose | boolean | false | Enable verbose error logs and connection telemetry |

### Comando RemoveMigration

Ejecuta el comando empresarial RemoveMigration con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db remove-migration -m <module> [options]

# Real-world usage:
$ scripe db remove-migration -m Billing -p PostgreSql --force
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Target backend module name |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | - | Specific provider to revert |
| -e, --env <environment> | string | local | Target environment |
| --force | boolean | false | Force removal and roll back an applied migration in database |
| --no-build | boolean | false | Skip EF Core project compilation |

### Comando Status

Ejecuta el comando empresarial Status con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db status --all

# Real-world usage:
$ scripe db status --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Inspect applied vs pending migrations across all registered modules |

### Comando Diff

Ejecuta el comando empresarial Diff con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db diff -m <module>

# Real-world usage:
$ scripe db diff -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string (required) | - | Target backend module name |

### Comando Reset

Ejecuta el comando empresarial Reset con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe db reset [-m <name> | --all] [--confirm]

# Real-world usage:
$ scripe db reset -m Billing --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | - | Single module to roll back and reapply |
| --all | boolean | false | Reset all modules in database (destructive) |
| --confirm | boolean | false | Bypass confirmation prompt |
| --dry-run | boolean | false | Preview rollback sequence |

> [!NOTE]
> **Documentación de Db Migrations**
> 
> Referencia arquitectónica y manual operativo completo para dbMigrations dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

