# Db Migrations Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für dbMigrations im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für dbMigrations mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    model(["Model-Knoten"])
    pg(["Pg-Knoten"])
    sql{{"Sql-Knoten"}}
    ora(["Ora-Knoten"])
    model -->|"Pg-Übergang"| pg
    model -->|"Sql-Übergang"| sql
    model -->|"Ora-Übergang"| ora
```

**Interaktive CLI- & Terminal-Simulation**

#### Add Tri-Provider Migration

```bash
$ scripe db add-migration AddInvoiceLineItems -m Billing
SCRIPE Engine: Erfolgreich ausgeführt für [Add]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Update All Modules

```bash
$ scripe db update --all
SCRIPE Engine: Erfolgreich ausgeführt für [Upd]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Migration Status

```bash
$ scripe db status --all
SCRIPE Engine: Erfolgreich ausgeführt für [Status]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Schema Diff

```bash
$ scripe db diff -m Billing
SCRIPE Engine: Erfolgreich ausgeführt für [Diff]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Db Migrations Dokumentation

### AddMigration-Befehl

Führt den Enterprise-Befehl AddMigration mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Update-Befehl

Führt den Enterprise-Befehl Update mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### RemoveMigration-Befehl

Führt den Enterprise-Befehl RemoveMigration mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Status-Befehl

Führt den Enterprise-Befehl Status mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

<!-- Syntax & Example -->
```bash
$ scripe db status --all

# Real-world usage:
$ scripe db status --all
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all | boolean | true | Inspect applied vs pending migrations across all registered modules |

### Diff-Befehl

Führt den Enterprise-Befehl Diff mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

Multi-DB Row-Level Security-Richtlinien und Least-Privilege-Laufzeitrollen (scripe_app / scripe_migrator) für SQL Server, PostgreSQL und Oracle prüfen, anwenden und verifizieren.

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

### Reset-Befehl

Führt den Enterprise-Befehl Reset mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Db Migrations Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für dbMigrations im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

