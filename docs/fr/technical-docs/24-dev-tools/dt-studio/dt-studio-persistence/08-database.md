# Documentation Database

Référence architecturale et manuel opérationnel complet pour database au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour database, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Moteur SCRIPE : Exécution réussie pour [Mig]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Moteur SCRIPE : Exécution réussie pour [Seed]. Artefacts générés vérifiés avec 0 avertissement.
```

```mermaid
graph TD
    node1(["Nœud Ui"])
    node2(["Nœud Ef"])
    node3{{"Nœud Pg"}}
    node4(["Nœud SqlServer"])
    node1 -->|"Transition Plan"| node2
    node2 -->|"Transition Migrate"| node3
    node3 -->|"Transition Plan"| node4
```

## Documentation Database

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Provider Selector | Toggle PG / MSSQL / Oracle | PostgreSQL | Switches target EF Core database engine and schema dialect |
| Migration Stepper Timeline | Scroll / Inspect | Chronological | Displays historical migrations with status (Applied green / Pending yellow) |
| Add Migration CTA | Click Button | Modal Open | Prompts for PascalCase migration name and runs dotnet ef migrations add |
| Update Database Button | Click 'Update Database' | Safety Armed | Executes scripe db update applying pending migrations with zero-downtime |
| Run Seeders Drawer | Click 'Seed Data' | Drawer Open | Triggers production system seeders, dev sample data seeders, or reset seeders |
| Backup / Restore Modal | Click 'Backup Manager' | Modal Open | Creates compressed SQL dump archive or restores snapshot with one click |

### Documentation Database

### Step 1: Documentation Database

Référence architecturale et manuel opérationnel complet pour database au sein de l'écosystème SCRIPE.

<!-- Step 1: Scaffold Migration -->
```bash
scripe db add-migration AddInvoiceLineItems -m Billing
```

### Step 2: Documentation Database

Référence architecturale et manuel opérationnel complet pour database au sein de l'écosystème SCRIPE.

<!-- Step 2: Apply Pending Migration -->
```bash
scripe db update -m Billing --no-build
```

### Step 3: Documentation Database

Référence architecturale et manuel opérationnel complet pour database au sein de l'écosystème SCRIPE.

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
> **Documentation Database**
> 
> Référence architecturale et manuel opérationnel complet pour database au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentation Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

