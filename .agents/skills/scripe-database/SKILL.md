---
name: scripe-database
description: Manages multi-database migrations, schema updates, seeders, backups, and Outbox queue operations across SQL Server, Oracle, and PostgreSQL.
---

# SCRIPE Database Lifecycle & Multi-DB Management Skill

> **MANDATORY POLICY:** Never modify raw migration files or write provider-specific SQL scripts manually. All migration and database operations MUST run through `scripe db <cmd>`.

---

## 1. Quick Command Dispatch

```bash
# 1. Add a Multi-DB Migration
scripe db add-migration <MigrationName> -m <ModuleName> [-p SqlServer|Oracle|PostgreSql]

# 2. Check Migration Status (Applied vs Pending)
scripe db status --all
scripe db status -m <ModuleName>

# 3. Apply Pending Migrations
scripe db update -m <ModuleName>
scripe db update --all

# 4. Roll Back Latest Migration
scripe db remove-migration -m <ModuleName>

# 5. Run Seeders
scripe db seed -m <ModuleName> --dev

# 6. Outbox Engine Supervision
scripe db outbox status -m <ModuleName>
scripe db outbox replay -m <ModuleName>

# 7. Backup and Restore
scripe db backup -m <ModuleName>
scripe db restore <backupFile.sql> -e local
```

For provider differences and schema isolation rules, see [multi-db-cheatsheet.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-database/references/multi-db-cheatsheet.md).

---

## 2. Standard Database Evolution Workflow

Whenever modifying entity properties or relationships:

1. **Update Entity & Config:** Apply code changes to `Domain/Entities/` and `Infrastructure/Persistence/EntityConfigurations/`.
2. **Generate Migration:**
   ```bash
   scripe db add-migration AddRatingToCourt -m Venue
   ```
3. **Verify Status:**
   ```bash
   scripe db status -m Venue
   ```
4. **Apply Migration:**
   ```bash
   scripe db update -m Venue
   ```
5. **Run Integration Verification:** Run backend tests to verify database mapping.

---

## 3. Destructive Database Operations (Safety Law)

The following commands are strictly **`DESTRUCTIVE`**:
- `scripe db reset -m <Mod> --confirm`
- `scripe db prune-backups`
- `scripe db outbox purge`

> ⚠️ **STRICT ENFORCEMENT:**  
> Agents are strictly prohibited from running `scripe db reset` or modifying live databases without prior, explicit user authorization.  
> `scripe db reset` is disabled by default in production and CI environments.
