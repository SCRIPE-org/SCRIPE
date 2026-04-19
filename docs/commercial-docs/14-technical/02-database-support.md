---
title: "Database Agnosticism"
description: "Seamlessly deploy NEXORA on SQL Server, PostgreSQL, Oracle, or SQLite without rewriting a single query."
category: "commercial-technical"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/database-support"
health_score: 60
health_grade: "Good"
---

# Database Agnosticism

Seamlessly deploy NEXORA on SQL Server, PostgreSQL, Oracle, or SQLite without rewriting a single query.

NEXORA uses Entity Framework Core to completely abstract database interactions. Choose the relational engine that fits your licensing budget, high-availability requirements, or corporate mandates. The Database.Mode setting ('Single' or 'Multi') controls whether all modules share one database or each gets its own—configurable with zero code changes.

## Agnostic Deployment Engines

NEXORA treats the database as an interchangeable persistence layer. Our repository pattern cleanly isolates provider-specific logic.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Frictionless Provider Switching

Switch database providers via a single line in appsettings.json. Toggle between Single-database mode (all modules share one DB) and Multi-database mode (each module gets its own DB) with the Database.Mode setting. Move from a single PostgreSQL instance in development to isolated Oracle RAC databases per module in production—seamlessly.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=nexora;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Provider-Independent Capabilities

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

## Transacted Schema Evolutions

The deployment engine evaluates the current database state and applies pending operations automatically upon boot. Every migration is transacted—either the entire schema upgrades perfectly, or the system safely rolls back.

### Step 1: Automated Multi-Schema Generatiom

Forget manual SQL scripts. NEXORA utilizes EF Core Code-First Migrations, automatically generating specific syntax for your chosen provider.

### Step 2: Deterministic Deployments

Deploy schema changes confidently across development, staging, and production environments using our deterministically isolated migration bundles.

### Step 3: Safe Concurrent Upgrades

Track applied migrations in a dedicated history table, ensuring distributed clusters don't attempt to modify the schema concurrently.

### Step 4: Zero-Downtime Transformations

For complex schema refactors, NEXORA provides pre/post migration hooks allowing for zero-downtime data transformations.

## Optimized Query Compilation

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Tip: For microservice deployments, consider utilizing different database providers for different bounded contexts based on their unique performance profiles.

---

## See Also

- [Performance Benchmarks](../../commercial-docs/14-technical)
- [Abstracted Storage Infrastructure](../../commercial-docs/14-technical)

