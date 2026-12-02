# SCRIPE Multi-Database Architecture Cheatsheet

Persistence guidelines and schema management for SQL Server, Oracle, and PostgreSQL.

---

## 1. Multi-Database Provider Matrix

SCRIPE persistence is strictly provider-agnostic. The physical provider is configured via `Database:Provider` in `appsettings.json`:

| Feature | SQL Server | Oracle | PostgreSQL |
|---|---|---|---|
| Provider Key | `SqlServer` | `Oracle` | `PostgreSql` |
| Boolean Type | `bit` | `NUMBER(1)` | `boolean` |
| GUID / UUID | `uniqueidentifier` | `RAW(16)` | `uuid` |
| DateTime (UTC) | `datetime2` | `TIMESTAMP` | `timestamp with time zone` |
| Concurrency Stamp | `rowversion` (`byte[]`) | `RAW(8)` | `xmin` / `bytea` |
| Schema Creation | `CREATE SCHEMA [schema]` | Users / Namespaces | `CREATE SCHEMA IF NOT EXISTS "schema"` |
| Migration Directory | `Migrations/SqlServer/` | `Migrations/Oracle/` | `Migrations/PostgreSql/` |

---

## 2. Dual-Mode Persistence Architecture

### Single Database Mode (Modular Monolith)
All modules point to one physical database (`Database:ConnectionString`).  
**STRICT ENFORCEMENT:** Every module isolates its tables in its own schema (`identity.*`, `venue.*`, `analytics.*`).
- Tables must NEVER be placed in `dbo` or `public`.
- Cross-module foreign key constraints are prohibited. Use logical `Guid` IDs.
- Outbox and Inbox tables are per-module (`identity.outbox_messages`, `venue.outbox_messages`).

### Multi Database Mode (Distributed Microservices)
Each module points to its own physical database via `Database:Modules:{Name}:ConnectionString`.
Zero code changes are required to transition between Single and Multi mode.

---

## 3. Safe Outbox & Inbox Management

Every module uses the Outbox Pattern for reliable asynchronous event delivery:
- `scripe db outbox status`: Checks pending, dispatched, and failed outbox records.
- `scripe db outbox replay`: Re-enqueues failed messages after transient errors are resolved.
- `scripe db outbox purge`: Purges dispatched messages past the retention window.
