# `/migrate` Slash Command — EF Core Multi-DB Migration Runner

Manage and apply EF Core database migrations across all three supported database engines: SQL Server, Oracle, and PostgreSQL. Follows `.agents/workflows/run-migrations.md`.

## Usage & Arguments
- `add <Module> <MigrationName>`: Create a new migration for a specific module across providers.
- `update <Module>`: Apply pending migrations for a module to the configured database.
- `update --all`: Apply pending migrations across all registered backend modules.
- `status`: Check migration state across databases.

## Execution Steps

1. **Adding a New Migration:**
   When domain entities or EF configurations change:
   ```powershell
   node SCRIPE-Dev-Tools/scripe.js db add-migration <MigrationName> -m <ModuleName>
   ```
   *Note: This generates migration snapshots in `Migrations/SqlServer/`, `Migrations/Oracle/`, and `Migrations/PostgreSql/` within `Scripe.Module.{Name}.Infrastructure`.*

2. **Applying Migrations:**
   - Single module:
     ```powershell
     node SCRIPE-Dev-Tools/scripe.js db update -m <ModuleName>
     ```
   - Specific provider:
     ```powershell
     node SCRIPE-Dev-Tools/scripe.js db update -m <ModuleName> -p SqlServer
     node SCRIPE-Dev-Tools/scripe.js db update -m <ModuleName> -p Oracle
     node SCRIPE-Dev-Tools/scripe.js db update -m <ModuleName> -p PostgreSql
     ```
   - All modules:
     ```powershell
     node SCRIPE-Dev-Tools/scripe.js db update --all
     ```

3. **Multi-DB Agnosticism Guardrails:**
   - Verify that column types are provider-agnostic.
   - Do not write raw SQL migrations using engine-specific dialects (T-SQL / PL-SQL / PL-pgSQL).
   - Ensure `AuditableEntity` properties (`CreatedAt`, `RowVersion`, `IsDeleted`) are properly mapped across all provider snapshots.
