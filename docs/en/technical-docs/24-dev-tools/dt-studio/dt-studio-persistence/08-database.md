# Database

Visual Multi-DB migration manager, seeding, backups, schema comparison, snapshots, migration history, and SQL export.

Deep architectural dive and developer guide for database, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Mig]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Seed]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Ui Node"])
    node2(["Ef Node"])
    node3{{"Pg Node"}}
    node4(["SqlServer Node"])
    node1 -->|"Plan Transition"| node2
    node2 -->|"Migrate Transition"| node3
    node3 -->|"Plan Transition"| node4
```

## Database

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Provider Selector | Toggle PG / MSSQL / Oracle | PostgreSQL | Switches target EF Core database engine and schema dialect |
| Migration Stepper Timeline | Scroll / Inspect | Chronological | Displays historical migrations with status (Applied green / Pending yellow) |
| Add Migration CTA | Click Button | Modal Open | Prompts for PascalCase migration name and runs dotnet ef migrations add |
| Update Database Button | Click 'Update Database' | Safety Armed | Executes scripe db update applying pending migrations with zero-downtime |
| Run Seeders Drawer | Click 'Seed Data' | Drawer Open | Triggers production system seeders, dev sample data seeders, or reset seeders |
| Backup / Restore Modal | Click 'Backup Manager' | Modal Open | Creates compressed SQL dump archive or restores snapshot with one click |

### Database

### Step 1: Database

Visual Multi-DB migration manager, seeding, backups, schema comparison, snapshots, migration history, and SQL export.

<!-- Step 1: Scaffold Migration -->
```bash
scripe db add-migration AddInvoiceLineItems -m Billing
```

### Step 2: Database

Visual Multi-DB migration manager, seeding, backups, schema comparison, snapshots, migration history, and SQL export.

<!-- Step 2: Apply Pending Migration -->
```bash
scripe db update -m Billing --no-build
```

### Step 3: Database

Visual Multi-DB migration manager, seeding, backups, schema comparison, snapshots, migration history, and SQL export.

<!-- Step 3: Seed Development Fixtures -->
```bash
scripe db seed --dev -m Billing
```

<!-- Domain/Entities/DATABASESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DATABASE.Domain.Entities;

public class SampleDatabaseEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Database**
> 
> Visual Multi-DB migration manager, seeding, backups, schema comparison, snapshots, migration history, and SQL export.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

