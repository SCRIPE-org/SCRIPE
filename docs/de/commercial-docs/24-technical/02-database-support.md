# Datenbank-Agnostizismus

Stellen Sie SCRIPE nahtlos auf SQL Server, PostgreSQL, Oracle oder SQLite bereit, ohne eine einzige Abfrage neu zu schreiben.

SCRIPE nutzt Entity Framework Core, um Datenbankinteraktionen vollständig zu abstrahieren. Wählen Sie die relationale Engine, die zu Ihrem Lizenzbudget, Ihren High-Availability-Anforderungen oder Ihren Unternehmensvorgaben passt. Die Einstellung Database.Mode ('Single' oder 'Multi') steuert, ob alle Module eine gemeinsame Datenbank nutzen oder jedes seine eigene erhält — konfigurierbar ohne Code-Änderungen.

## Agnostische Deployment-Engines

SCRIPE behandelt die Datenbank als austauschbare Persistenzschicht. Unser Repository-Pattern isoliert providerspezifische Logik sauber.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Reibungsloser Providerwechsel

Wechseln Sie den Datenbankanbieter über eine einzige Zeile in der appsettings.json. Schalten Sie zwischen Single-Datenbank-Modus (alle Module teilen eine DB) und Multi-Datenbank-Modus (jedes Modul hat seine eigene DB) mit der Database.Mode-Einstellung um. Wechseln Sie nahtlos von einer einzelnen PostgreSQL-Instanz in der Entwicklung zu isolierten Oracle-RAC-Datenbanken pro Modul in der Produktion.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Provider-unabhängige Fähigkeiten

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## Transaktionale Schema-Evolutionen

Die Deployment-Engine wertet den aktuellen Datenbankstatus aus und wendet ausstehende Operationen beim Booten automatisch an. Jede Migration wird als Transaktion ausgeführt – entweder das gesamte Schema wird perfekt aktualisiert oder das System macht einen sicheren Rollback.

### Step 1: Automatisierte Multi-Schema-Generierung

Vergessen Sie manuelle SQL-Skripte. SCRIPE nutzt EF Core Code-First Migrations und generiert automatisch spezifische Syntax für Ihren gewählten Provider.

### Step 2: Deterministische Deployments

Stellen Sie Schemaänderungen sicher über Entwicklungs-, Staging- und Produktionsumgebungen hinweg bereit, indem Sie unsere deterministisch isolierten Migrations-Bundles verwenden.

### Step 3: Sichere gleichzeitige Upgrades

Verfolgen Sie angewendete Migrationen in einer dedizierten Historientabelle, um sicherzustellen, dass verteilte Cluster nicht versuchen, das Schema gleichzeitig zu ändern.

### Step 4: Transformationen ohne Ausfallzeiten

Für komplexe Schema-Refaktorierungen bietet SCRIPE Pre/Post-Migrations-Hooks, die Datentransformationen ohne Ausfallzeiten (Zero-Downtime) ermöglichen.

## Optimierte Abfragekompilierung

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Tipp: Bei Microservice-Deployments sollten Sie erwägen, je nach den spezifischen Leistungsprofilen unterschiedliche Datenbankanbieter für verschiedene Bounded Contexts zu verwenden.

---

## See Also

- [Performance Benchmarks](../../commercial-docs/24-technical)
- [Abstrahierte Speicherinfrastruktur](../../commercial-docs/24-technical)

