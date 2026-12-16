# Db Migrations

Author and apply Multi-DB EF Core migrations across SQL Server, Oracle, and PostgreSQL, inspect schema drift (db diff), and manage Multi-DB RLS policies.

Deep architectural dive and developer guide for dbMigrations, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    model(["Model Node"])
    pg(["Pg Node"])
    sql{{"Sql Node"}}
    ora(["Ora Node"])
    model -->|"Pg Transition"| pg
    model -->|"Sql Transition"| sql
    model -->|"Ora Transition"| ora
```

**Interactive CLI & Terminal Simulation**

#### Add Tri-Provider Migration

```bash
$ scripe db add-migration AddInvoiceLineItems -m Billing
SCRIPE Engine: Executed successfully for [Add]. Generated artifacts verified with 0 warnings.
```

#### Update All Modules

```bash
$ scripe db update --all
SCRIPE Engine: Executed successfully for [Upd]. Generated artifacts verified with 0 warnings.
```

#### Migration Status

```bash
$ scripe db status --all
SCRIPE Engine: Executed successfully for [Status]. Generated artifacts verified with 0 warnings.
```

#### Schema Diff

```bash
$ scripe db diff -m Billing
SCRIPE Engine: Executed successfully for [Diff]. Generated artifacts verified with 0 warnings.
```

## Db Migrations

### AddMigration Command

Executes platform operational workflow for AddMigration with type-safe parameters, verification gates, and dry-run preview support.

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

### Update Command

Executes platform operational workflow for Update with type-safe parameters, verification gates, and dry-run preview support.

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

### RemoveMigration Command

Executes platform operational workflow for RemoveMigration with type-safe parameters, verification gates, and dry-run preview support.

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

### Status Command

Executes platform operational workflow for Status with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe db status --all

# Real-world usage:
$ scripe db status --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Inspect applied vs pending migrations across all registered modules |

### Diff Command

Executes platform operational workflow for Diff with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe db diff [-m <module>] [-p <provider>] [--all-providers] [-e <env>] [--no-build]

# Real-world usage:
$ scripe db diff --all-providers -m Billing
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <module> | string | - | Target backend module name |
| -p, --provider <provider> | SqlServer | Oracle | PostgreSql | Configured | Inspect a single provider |
| --all-providers | boolean | false | Check EF Core model parity across SqlServer, Oracle, and PostgreSql |
| -e, --env <environment> | production | development | local | local | Target environment |
| --no-build | boolean | false | Skip Host API pre-build before running dotnet ef diff |

### scripe db rls

Inspect, apply, verify, and provision Multi-DB Row-Level Security policies and least-privilege runtime roles (scripe_app / scripe_migrator) across SQL Server, PostgreSQL, and Oracle.

<!-- Syntax & Example -->
```bash
$ scripe db rls <status|apply|verify|setup-dev-role> [-m <module> | --all] [-e <env>]

# Inspect role privileges & table policy coverage:
$ scripe db rls status --all

# Idempotently apply RLS policies & FORCE ROW LEVEL SECURITY:
$ scripe db rls apply --all --mode enforce

# Verify NOSUPERUSER / NOBYPASSRLS role & fail-closed canary isolation:
$ scripe db rls verify --all

# Provision local dev scripe_app + scripe_migrator roles (blocked in Production):
$ scripe db rls setup-dev-role
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| status | apply | verify | setup-dev-role | subcommand | - | RLS inspection, policy application, canary verification, or dev role provisioning |
| -m, --module <name> / --all | string / boolean | - | Target one module or all 22 EF Core DbContext schemas |
| --mode <off|audit|enforce> | string | enforce | RLS enforcement mode for `db rls apply` |
| -e, --env <environment> | string | local | Target environment; Production requires `--confirm` (`setup-dev-role` is permanently blocked) |
| --dry-run / --json | boolean | false | Preview DDL without mutating or emit JSON report |

### Reset Command

Executes platform operational workflow for Reset with type-safe parameters, verification gates, and dry-run preview support.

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
> **Db Migrations**
> 
> Author and apply Multi-DB EF Core migrations across SQL Server, Oracle, and PostgreSQL, inspect schema drift (db diff), and manage Multi-DB RLS policies.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

